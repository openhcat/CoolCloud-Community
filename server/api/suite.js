import crypto from 'node:crypto';
import dns from 'node:dns/promises';
import net from 'node:net';
import { sendJson } from '../http.js';
import { nowISO } from '../util.js';
import { appendLog } from '../config.js';

/**
 * Enterprise shared app data plus the public status page.
 *
 * CRM, Finance and the Community apps keep data per account. The operations
 * apps (Wiki, Helpdesk, Inventory, Uptime & Status) work on data the whole
 * team can see, so they use suite_docs: one row per document, sealed with the
 * vault when this edition has one.
 */

const APP = /^[a-z0-9]{2,24}:[a-z0-9-]{1,32}$/;
const COLLECTION = /^[a-z0-9-]{2,32}$/;
const ADMIN_APPS = new Set(['cc:uptime', 'cc:status']);
const MAX_BYTES = 256 * 1024;
const HISTORY = 60;

let vault = null;
try {
  vault = await import('../vault.js');
} catch {
  vault = null;
}
const readValue = (value) => (vault && value ? vault.open(value) : String(value ?? ''));
const writeValue = (value) => (vault ? vault.seal(value) : value);

const ready = new WeakSet();
function ensure(db) {
  if (ready.has(db)) return;
  db.exec(`
    CREATE TABLE IF NOT EXISTS suite_docs (
      app_id TEXT NOT NULL,
      collection TEXT NOT NULL,
      id TEXT NOT NULL,
      owner_id TEXT,
      data TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      PRIMARY KEY (app_id, collection, id)
    );
    CREATE INDEX IF NOT EXISTS suite_docs_updated ON suite_docs (app_id, collection, updated_at);
  `);
  ready.add(db);
}

function requireUser(ctx) {
  if (!ctx.user) throw Object.assign(new Error('Sign in first'), { status: 401 });
  return ctx.user;
}

function requireAdmin(ctx) {
  const user = requireUser(ctx);
  if (user.role !== 'admin') throw Object.assign(new Error('Only an administrator can change this'), { status: 403 });
  return user;
}

function place(ctx) {
  const app = String(ctx.params.app || '');
  const collection = String(ctx.params.collection || '');
  if (!APP.test(app) || !COLLECTION.test(collection)) {
    throw Object.assign(new Error('Unknown collection'), { status: 404 });
  }
  ensure(ctx.db);
  return { app, collection };
}

function rowToItem(row) {
  let data = {};
  try {
    data = JSON.parse(readValue(row.data) || '{}');
  } catch {
    data = {};
  }
  return { id: row.id, ownerId: row.owner_id, createdAt: row.created_at, updatedAt: row.updated_at, data };
}

function getRow(db, app, collection, id) {
  return db
    .prepare('SELECT * FROM suite_docs WHERE app_id = ? AND collection = ? AND id = ?')
    .get(app, collection, id);
}

function stripBody(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw Object.assign(new Error('A data object is required'), { status: 400 });
  }
  const text = JSON.stringify(value);
  if (Buffer.byteLength(text) > MAX_BYTES) {
    throw Object.assign(new Error('That document is too large'), { status: 413 });
  }
  return text;
}

function isPrivateAddress(address) {
  const value = String(address || '').toLowerCase();
  if (net.isIPv4(value)) {
    const [a, b] = value.split('.').map(Number);
    return (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127) ||
      a >= 224
    );
  }
  if (net.isIPv6(value)) {
    return value === '::1' || value.startsWith('fc') || value.startsWith('fd') || value.startsWith('fe80');
  }
  return false;
}

async function publicUrl(raw) {
  let url;
  try {
    url = new URL(String(raw || ''));
  } catch {
    throw Object.assign(new Error('Enter a full http:// or https:// URL'), { status: 400 });
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw Object.assign(new Error('Only http:// and https:// URLs can be checked'), { status: 400 });
  }
  if (url.username || url.password) throw Object.assign(new Error('Do not put credentials in the URL'), { status: 400 });
  const host = url.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (host === 'localhost' || host.endsWith('.local') || host === 'metadata.google.internal') {
    throw Object.assign(new Error('That host is not reachable from the server'), { status: 400 });
  }
  if (net.isIP(host)) {
    if (isPrivateAddress(host)) throw Object.assign(new Error('Private addresses cannot be monitored'), { status: 400 });
  } else {
    let addresses = [];
    try {
      addresses = await dns.lookup(host, { all: true });
    } catch {
      throw Object.assign(new Error('That host name does not resolve'), { status: 400 });
    }
    if (!addresses.length || addresses.some((entry) => isPrivateAddress(entry.address))) {
      throw Object.assign(new Error('That host resolves to a private address'), { status: 400 });
    }
  }
  return url;
}

async function checkMonitor(url) {
  const started = Date.now();
  try {
    const response = await fetch(url, {
      method: 'GET',
      redirect: 'manual',
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
      headers: { 'User-Agent': 'CoolCloud-Uptime/1.0' }
    });
    return {
      ok: response.status < 500,
      statusCode: response.status,
      latency: Date.now() - started,
      error: response.status < 500 ? '' : `HTTP ${response.status}`
    };
  } catch (error) {
    return {
      ok: false,
      statusCode: 0,
      latency: Date.now() - started,
      error: String(error?.cause?.code || error?.message || 'Request failed').slice(0, 200)
    };
  }
}

const escapeHtml = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

function statusLabel(status) {
  return (
    {
      operational: 'Operational',
      maintenance: 'Maintenance',
      degraded: 'Degraded performance',
      outage: 'Outage',
      investigating: 'Investigating',
      identified: 'Identified',
      monitoring: 'Monitoring',
      resolved: 'Resolved'
    }[status] || 'Operational'
  );
}

function readCollection(db, app, collection) {
  ensure(db);
  try {
    return db
      .prepare('SELECT * FROM suite_docs WHERE app_id = ? AND collection = ? ORDER BY updated_at DESC')
      .all(app, collection)
      .map(rowToItem);
  } catch {
    return [];
  }
}

export function registerSuite(router) {
  router.get('/api/suite/:app/:collection', async (ctx) => {
    requireUser(ctx);
    const { app, collection } = place(ctx);
    const items = ctx.db
      .prepare('SELECT * FROM suite_docs WHERE app_id = ? AND collection = ? ORDER BY updated_at DESC')
      .all(app, collection)
      .map(rowToItem);
    sendJson(ctx.res, 200, { items });
  });

  router.post('/api/suite/:app/:collection', async (ctx) => {
    const { app, collection } = place(ctx);
    const user = ADMIN_APPS.has(app) ? requireAdmin(ctx) : requireUser(ctx);
    const body = await ctx.json(MAX_BYTES);
    const data = stripBody(body.data);
    const id = crypto.randomUUID();
    const now = nowISO();
    ctx.db
      .prepare(
        'INSERT INTO suite_docs (app_id, collection, id, owner_id, data, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
      )
      .run(app, collection, id, String(user.id), writeValue(data), now, now);
    sendJson(ctx.res, 200, { item: rowToItem(getRow(ctx.db, app, collection, id)) });
  });

  router.put('/api/suite/:app/:collection/:id', async (ctx) => {
    const { app, collection } = place(ctx);
    ADMIN_APPS.has(app) ? requireAdmin(ctx) : requireUser(ctx);
    const row = getRow(ctx.db, app, collection, String(ctx.params.id || ''));
    if (!row) return sendJson(ctx.res, 404, { error: 'That item no longer exists' });
    const body = await ctx.json(MAX_BYTES);
    const data = stripBody(body.data);
    ctx.db
      .prepare('UPDATE suite_docs SET data = ?, updated_at = ? WHERE app_id = ? AND collection = ? AND id = ?')
      .run(writeValue(data), nowISO(), app, collection, row.id);
    sendJson(ctx.res, 200, { item: rowToItem(getRow(ctx.db, app, collection, row.id)) });
  });

  router.delete('/api/suite/:app/:collection/:id', async (ctx) => {
    const { app, collection } = place(ctx);
    ADMIN_APPS.has(app) ? requireAdmin(ctx) : requireUser(ctx);
    ctx.db
      .prepare('DELETE FROM suite_docs WHERE app_id = ? AND collection = ? AND id = ?')
      .run(app, collection, String(ctx.params.id || ''));
    sendJson(ctx.res, 200, { ok: true });
  });

  /* Check a saved monitor. Admins only: the request is made by the server, so
     an arbitrary URL here would be a request-forgery hole. */
  router.post('/api/suite/cc:uptime/check/:id', async (ctx) => {
    requireAdmin(ctx);
    const row = getRow(ctx.db, 'cc:uptime', 'monitors', String(ctx.params.id || ''));
    if (!row) return sendJson(ctx.res, 404, { error: 'That monitor no longer exists' });
    const item = rowToItem(row);
    let result;
    try {
      const url = await publicUrl(item.data.url);
      result = await checkMonitor(url);
    } catch (error) {
      if (error.status === 400) return sendJson(ctx.res, 400, { error: error.message });
      result = { ok: false, statusCode: 0, latency: 0, error: String(error.message || 'Check failed').slice(0, 200) };
    }
    const history = Array.isArray(item.data.history) ? item.data.history : [];
    history.unshift({
      at: nowISO(),
      ok: result.ok,
      statusCode: result.statusCode,
      latency: result.latency
    });
    const data = {
      ...item.data,
      lastStatus: result.ok ? 'up' : 'down',
      lastStatusCode: result.statusCode,
      lastLatency: result.latency,
      lastChecked: nowISO(),
      lastError: result.error || '',
      history: history.slice(0, HISTORY)
    };
    ctx.db
      .prepare('UPDATE suite_docs SET data = ?, updated_at = ? WHERE app_id = ? AND collection = ? AND id = ?')
      .run(writeValue(JSON.stringify(data)), nowISO(), 'cc:uptime', 'monitors', row.id);
    appendLog(ctx.paths.accessLog, `uptime: ${item.data.name || row.id} ${result.ok ? 'up' : 'down'}`);
    sendJson(ctx.res, 200, { item: rowToItem(getRow(ctx.db, 'cc:uptime', 'monitors', row.id)) });
  });
}

/* ------------------------------ status page ------------------------------ */

function renderStatus(db, cfg) {
  const components = readCollection(db, 'cc:status', 'components');
  const incidents = readCollection(db, 'cc:status', 'incidents').sort((a, b) =>
    String(b.data.at || b.updatedAt).localeCompare(String(a.data.at || a.updatedAt))
  );
  const monitors = readCollection(db, 'cc:uptime', 'monitors');

  const rank = { operational: 0, maintenance: 1, degraded: 2, outage: 3 };
  let top = 0;
  for (const component of components) top = Math.max(top, rank[component.data.status] ?? 0);
  if (monitors.some((monitor) => monitor.data.lastStatus === 'down')) top = 3;
  const overall = ['operational', 'maintenance', 'degraded', 'outage'][top];
  const headline =
    overall === 'operational'
      ? 'All systems operational'
      : overall === 'maintenance'
        ? 'Scheduled maintenance in progress'
        : overall === 'degraded'
          ? 'Some systems are degraded'
          : 'A system is down';

  const componentRows = components.length
    ? components
        .map(
          (component) => `<li class="row">
            <span>${escapeHtml(component.data.name || 'Component')}${component.data.description ? `<small>${escapeHtml(component.data.description)}</small>` : ''}</span>
            <span class="pill ${escapeHtml(component.data.status || 'operational')}">${escapeHtml(statusLabel(component.data.status))}</span>
          </li>`
        )
        .join('')
    : '<li class="muted">No components have been published yet.</li>';

  const monitorRows = monitors.length
    ? `<h2>Uptime monitors</h2><ul class="rows">${monitors
        .map(
          (monitor) => `<li class="row">
            <span>${escapeHtml(monitor.data.name || monitor.data.url || 'Monitor')}<small>${escapeHtml(monitor.data.url || '')}</small></span>
            <span class="pill ${monitor.data.lastStatus === 'up' ? 'operational' : monitor.data.lastStatus === 'down' ? 'outage' : 'maintenance'}">${
              monitor.data.lastChecked
                ? monitor.data.lastStatus === 'up'
                  ? `Up · ${Number(monitor.data.lastLatency || 0)} ms`
                  : 'Down'
                : 'Not checked'
            }</span>
          </li>`
        )
        .join('')}</ul>`
    : '';

  const incidentRows = incidents.length
    ? incidents
        .slice(0, 20)
        .map(
          (incident) => `<article class="incident">
            <div class="incident-head"><b>${escapeHtml(incident.data.title || 'Incident')}</b>
            <span class="pill ${escapeHtml(incident.data.status || 'investigating')}">${escapeHtml(statusLabel(incident.data.status))}</span></div>
            <small>${escapeHtml(new Date(incident.data.at || incident.updatedAt).toLocaleString())}</small>
            <p>${escapeHtml(incident.data.message || '')}</p>
          </article>`
        )
        .join('')
    : '<p class="muted">No incidents have been reported.</p>';

  return `<!doctype html>
<html lang="en" data-theme="light">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(cfg.name || 'CoolCloud')} status</title>
    <link rel="stylesheet" href="/vendor/fa/css/all.min.css" />
    <link rel="stylesheet" href="/vendor/fonts/inter.css" />
    <link rel="stylesheet" href="/css/tokens.css" />
    <link rel="stylesheet" href="/css/base.css" />
    <link rel="stylesheet" href="/css/components.css" />
    <style>
      body { background: var(--bg); }
      .wrap { max-width: 720px; margin: 0 auto; padding: 40px 20px 56px; }
      .brand { display: flex; align-items: center; gap: 10px; font-weight: 650; font-size: 15px; margin-bottom: 22px; }
      .brand i { color: var(--accent); }
      h1 { font-size: 24px; margin: 0 0 6px; letter-spacing: -0.02em; }
      h2 { font-size: 12px; text-transform: uppercase; letter-spacing: 0.06em; color: var(--text-3); margin: 26px 0 8px; }
      .banner { border: 1px solid var(--border); border-left: 4px solid var(--ok); border-radius: 12px; background: var(--surface); padding: 16px 18px; margin: 16px 0 4px; }
      .banner.degraded { border-left-color: var(--warn, #c98a00); }
      .banner.outage { border-left-color: var(--danger); }
      .banner.maintenance { border-left-color: var(--accent); }
      .banner b { font-size: 15px; }
      .banner p { margin: 4px 0 0; color: var(--text-3); font-size: 12.5px; }
      .rows { list-style: none; margin: 0; padding: 0; border: 1px solid var(--border); border-radius: 12px; background: var(--surface); overflow: hidden; }
      .row { display: flex; justify-content: space-between; gap: 12px; align-items: center; padding: 12px 14px; border-bottom: 1px solid var(--border); font-size: 13px; }
      .row:last-child { border-bottom: 0; }
      .row small { display: block; color: var(--text-3); font-size: 11px; margin-top: 2px; }
      .muted { color: var(--text-3); font-size: 12.5px; }
      .pill { font-size: 11px; border-radius: 999px; padding: 3px 9px; background: var(--surface-3); color: var(--text-2); white-space: nowrap; }
      .pill.operational, .pill.resolved, .pill.up { background: var(--ok-soft, rgba(26, 160, 90, 0.12)); color: var(--ok); }
      .pill.degraded, .pill.monitoring, .pill.maintenance { background: rgba(201, 138, 0, 0.14); color: #8a5f00; }
      .pill.outage, .pill.investigating, .pill.identified { background: var(--danger-soft, rgba(200, 40, 40, 0.12)); color: var(--danger); }
      .incident { border: 1px solid var(--border); border-radius: 12px; background: var(--surface); padding: 14px; margin-bottom: 10px; }
      .incident-head { display: flex; justify-content: space-between; gap: 10px; align-items: center; font-size: 13.5px; }
      .incident small { color: var(--text-3); font-size: 11px; }
      .incident p { margin: 6px 0 0; font-size: 12.5px; color: var(--text-2); white-space: pre-wrap; }
      .foot { margin-top: 30px; color: var(--text-3); font-size: 11px; display: flex; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
    </style>
  </head>
  <body>
    <main class="wrap">
      <div class="brand"><i class="fa-solid fa-heart-pulse"></i> ${escapeHtml(cfg.name || 'CoolCloud')} status</div>
      <h1>${escapeHtml(headline)}</h1>
      <div class="banner ${escapeHtml(overall)}"><b>${escapeHtml(headline)}</b><p>Updated ${escapeHtml(new Date().toLocaleString())}${components.length ? ` · ${components.length} component${components.length === 1 ? '' : 's'}` : ''}</p></div>
      <h2>Components</h2>
      <ul class="rows">${componentRows}</ul>
      ${monitorRows}
      <h2>Incident history</h2>
      ${incidentRows}
      <div class="foot"><span>This page refreshes when you reload it.</span><span>Powered by CoolCloud</span></div>
    </main>
  </body>
</html>`;
}

export async function serveStatusPage({ req, res, db, cfg }) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }
  const html = renderStatus(db, cfg);
  res.writeHead(200, {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'no-store',
    'Referrer-Policy': 'no-referrer'
  });
  res.end(html);
}
