/**
 * CoolCloud 27 (2027 beta) shell.
 *
 * One docked sidebar, one autohiding topbar, one app space at a time and Cody.
 * The 26 shell lives on at /; this entry only ever paints the 27 chrome and
 * mounts the same app modules into it.
 */

import {
  api,
  applyBranding,
  applyDefaultWallpaper,
  applyTheme,
  applyUserPrefs,
  defaultWallpaperId,
  esc,
  initials,
  parseRoute,
  readTheme,
  state,
  toast,
  WALLPAPERS
} from '../core.js';
import { renderLogin } from '../apps/login.js';
import { setShellHost } from '../shell.js';
import { MODULES, FULL_BLEED, titleFor } from './modules.js';
import {
  BASIC_APPS,
  HIDDEN_APPS,
  SPACES,
  accentFor,
  iconFor,
  isHidden,
  resolvePin,
  spaceForApp
} from './registry.js';
import { codyAvailable, loadCody, openCody, closeCody, toggleCody } from './cody.js';
import mountSetup, { setupComplete, setupProgress } from './setup.js';

const LOCK_ACTIVITY = 'cc:v27:active';
const LOCK_STATE = 'cc:v27:locked';
const PIN_KEY = 'cc:v27:pins';
const RAIL_KEY = 'cc:v27:rail';
const TOP_KEY = 'cc:v27:topbar';
const TOP_DEFAULT = ['cc:files', 'cc:mail', 'cc:calendar', 'cc:tasks', 'cc:connect', 'meet'];
const TOP_LIMIT = 8;

let rootEl = null;
let viewEl = null;
let cleanup = null;
let menuEl = null;
let accountEl = null;
let notifyEl = null;
let lockEl = null;
let lastActivity = Date.now();
let lastTouch = 0;
let pollTimer = 0;
let currentSpace = null;

const ui = {
  app: 'home',
  route: 'home',
  params: new URLSearchParams(),
  navId: 'nav-home',
  /* Which row of a space with several views on one route is open; Mail's
     inbox/sent/drafts all load cc:mail, so the route alone cannot say. */
  section: ''
};

let pinned = [];
let topApps = [];
let sheetEl = null;

/* ------------------------------ topbar apps ------------------------------ */

/**
 * The dock is a short list of shortcuts, not a copy of the sidebar. It is kept
 * on the account so 27 on another machine shows the same six buttons, and the
 * same list can be replaced app by app from the editor.
 */
function loadTopApps() {
  const read = (value) => (Array.isArray(value) ? value.filter((id) => typeof id === 'string') : []);
  let local = [];
  try {
    local = read(JSON.parse(localStorage.getItem(TOP_KEY) || '[]'));
  } catch {
    local = [];
  }
  const saved = read(state.user?.prefs?.topbarApps);
  const source = saved.length ? saved : local.length ? local : TOP_DEFAULT;
  const seen = new Set();
  return source
    .filter((id) => {
      if (seen.has(id) || !pinAllowed(id)) return false;
      seen.add(id);
      return true;
    })
    .slice(0, TOP_LIMIT);
}

async function saveTopApps(next) {
  topApps = next.slice(0, TOP_LIMIT);
  try {
    localStorage.setItem(TOP_KEY, JSON.stringify(topApps));
  } catch {
    /* private mode */
  }
  paintTopApps();
  try {
    const { user } = await api('/api/me', { method: 'PATCH', body: { prefs: { topbarApps: topApps } } });
    state.user = user;
  } catch {
    toast('The dock changed here but could not be saved to your account', 'error');
  }
}

function topLabel(id) {
  if (id === 'cc:assistant') return 'Cody';
  return appMeta(id)?.name || spaceForApp(id)?.name || String(id).replace(/^cc:/, '');
}

function paintTopApps() {
  const dock = document.getElementById('v27-dock');
  if (!dock) return;
  dock.innerHTML = topApps
    .map(
      (id) =>
        `<button class="v27-dock-item" data-dock="${esc(id)}" title="${esc(topLabel(id))}" aria-label="${esc(topLabel(id))}"><i class="${esc(iconFor(id))}"></i></button>`
    )
    .join('');
  dock.querySelectorAll('[data-dock]').forEach((node) => node.addEventListener('click', () => openDockApp(node.dataset.dock)));
}

function openDockApp(id) {
  if (id === 'cc:assistant') {
    if (codyAvailable()) openCody();
    else toast('Enable AI in Setup to use Cody', 'error');
    return;
  }
  if (id === 'apps') return go('apps');
  if (id === 'me') return go('me');
  if (id === 'admin') return go('admin');
  go(id);
}

/* --------------------------------- helpers ------------------------------- */

function appMeta(id) {
  return state.apps.find((app) => app.id === id) || null;
}

function initialsOf(user) {
  return initials(user?.name || user?.username || '?');
}

function lockMinutes() {
  const stored = Number(localStorage.getItem('cc:lockAfter'));
  return Number.isFinite(stored) && stored >= 1 ? stored : 15;
}

const PIN_LIMIT = 12;
const DEFAULT_PINS = ['space:files', 'cc:mail', 'cc:calendar', 'cc:tasks', 'cc:connect'];

/** A pin is valid when it names an installed app or one of the eight spaces. */
function pinAllowed(id) {
  if (!id || HIDDEN_APPS.has(id)) return false;
  const pin = resolvePin(id);
  if (!pin) return false;
  if (pin.space) return true;
  return state.apps.some((app) => app.id === id);
}

function loadPins() {
  const read = (value) => (Array.isArray(value) ? value.filter((id) => typeof id === 'string') : []);
  let local = [];
  try {
    local = read(JSON.parse(localStorage.getItem(PIN_KEY) || '[]'));
  } catch {
    local = [];
  }
  const saved = read(state.user?.prefs?.pinnedApps);
  const source = saved.length ? saved : local.length ? local : DEFAULT_PINS;
  const seen = new Set();
  const result = source
    .filter((id) => {
      if (seen.has(id) || !pinAllowed(id)) return false;
      seen.add(id);
      return true;
    })
    .slice(0, PIN_LIMIT);
  /* Keep the local fallback equal to the account list: a pin removed in 26
     must not come back from a stale local copy if prefs are ever empty. */
  try {
    localStorage.setItem(PIN_KEY, JSON.stringify(result));
  } catch {
    /* private mode */
  }
  return result;
}

async function savePins() {
  try {
    localStorage.setItem(PIN_KEY, JSON.stringify(pinned));
  } catch {
    /* private mode */
  }
  try {
    const { user } = await api('/api/me', { method: 'PATCH', body: { prefs: { pinnedApps: pinned } } });
    state.user = user;
  } catch {
    /* the local pin still applies */
  }
}

function paintPins() {
  document.querySelectorAll('[data-pin-id]').forEach((node) => {
    const id = node.dataset.pinId;
    const on = pinned.includes(id);
    node.classList.toggle('on', on);
    node.setAttribute('aria-pressed', String(on));
    const label = node.dataset.pinLabel || 'app';
    node.title = on ? `Unpin ${label}` : `Pin ${label}`;
    node.setAttribute('aria-label', node.title);
    node.innerHTML = `<i class="${on ? 'ri-pushpin-2-fill' : 'ri-pushpin-2-line'}"></i>`;
  });
}

async function togglePin(id) {
  if (!pinAllowed(id)) return;
  const next = new Set(pinned);
  if (next.has(id)) next.delete(id);
  else {
    if (next.size >= PIN_LIMIT) {
      toast(`The drawer holds ${PIN_LIMIT} pinned items. Unpin one first.`, 'error');
      return;
    }
    /* A space and one of its own apps would be two pinned rows to the same
       place, so pinning one drops the other. */
    if (id.startsWith('space:')) {
      const space = SPACES.find((entry) => entry.id === id.slice(6));
      /* Only drop apps that live in this space and do not lead another one,
         so pinning Work never silently removes a Calendar pin. */
      const entryOf = new Set(SPACES.filter((entry) => entry.id !== space?.id).map((entry) => entry.apps[0]));
      for (const app of space?.apps || []) {
        if (!entryOf.has(app) && spaceForApp(app)?.id === space?.id) next.delete(app);
      }
    } else {
      const space = spaceForApp(id);
      if (space) next.delete(`space:${space.id}`);
    }
    next.add(id);
  }
  pinned = [...next];
  renderSidebar();
  paintPins();
  if (ui.app === 'home') paintPinnedStrip();
  await savePins();
}

function closeOverlays() {
  menuEl?.remove();
  menuEl = null;
  accountEl?.remove();
  accountEl = null;
  notifyEl?.remove();
  notifyEl = null;
  closeSheet();
  document.getElementById('v27')?.classList.remove('mobile-nav');
}

/* --------------------------------- sheets -------------------------------- */

function closeSheet() {
  sheetEl?.remove();
  sheetEl = null;
}

function openSheet(title, body, wire) {
  closeOverlays();
  sheetEl = document.createElement('div');
  sheetEl.className = 'v27-sheet-wrap';
  sheetEl.innerHTML = `<div class="v27-sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}">
      <header class="v27-sheet-head"><b>${esc(title)}</b>
        <button class="v27-iconbtn" data-sheet-close aria-label="Close"><i class="ri-close-line"></i></button>
      </header>
      <div class="v27-sheet-body">${body}</div>
    </div>`;
  document.body.appendChild(sheetEl);
  sheetEl.addEventListener('click', (event) => {
    if (event.target === sheetEl || event.target.closest('[data-sheet-close]')) closeSheet();
  });
  document.addEventListener(
    'keydown',
    function esc(event) {
      if (event.key !== 'Escape') return;
      document.removeEventListener('keydown', esc);
      closeSheet();
    }
  );
  if (wire) wire(sheetEl);
  return sheetEl;
}

/** Pick and replace the six buttons in the dock, or pin a new app there. */
function openTopbarEditor() {
  let draft = [...topApps];
  const available = () =>
    state.apps
      .filter((app) => app.type !== 'widget' && !isHidden(app.id) && !draft.includes(app.id))
      .sort((a, b) => a.name.localeCompare(b.name));

  const chip = (id) =>
    `<span class="v27-topchip" data-chip="${esc(id)}"><i class="${esc(iconFor(id))}"></i>${esc(topLabel(id))}<button type="button" data-remove="${esc(id)}" aria-label="Remove ${esc(topLabel(id))}"><i class="ri-close-line"></i></button></span>`;

  const body = () => `<p class="v27-sheet-lead">These buttons sit in the top bar. Replace any of them with another app, or clear one to make room.</p>
    <div class="v27-topchips" id="tb-chips">${draft.map(chip).join('') || '<span class="v27-sub">The dock is empty.</span>'}</div>
    <label class="v27-label" for="tb-add">Add an app</label>
    <div class="v27-sheet-row">
      <select class="select grow" id="tb-add">${available().map((app) => `<option value="${esc(app.id)}">${esc(app.name)}</option>`).join('')}</select>
      <button class="btn primary sm" id="tb-pin" ${draft.length >= TOP_LIMIT ? 'disabled' : ''}>Pin to top bar</button>
    </div>
    <p class="v27-sub">${draft.length}/${TOP_LIMIT} slots used. Saved to your account, so every 27 tab matches.</p>
    <footer class="v27-sheet-foot">
      <button class="btn quiet sm" id="tb-reset">Restore defaults</button>
      <span class="grow"></span>
      <button class="btn primary sm" id="tb-save">Save top bar</button>
    </footer>`;

  const paint = (host) => {
    const chips = host.querySelector('#tb-chips');
    if (chips) chips.innerHTML = draft.map(chip).join('') || '<span class="v27-sub">The dock is empty.</span>';
    const select = host.querySelector('#tb-add');
    if (select) select.innerHTML = available().map((app) => `<option value="${esc(app.id)}">${esc(app.name)}</option>`).join('');
    const pin = host.querySelector('#tb-pin');
    if (pin) pin.disabled = draft.length >= TOP_LIMIT || !available().length;
  };

  openSheet('Edit the top bar', body(), (host) => {
    host.addEventListener('click', async (event) => {
      const remove = event.target.closest('[data-remove]');
      if (remove) {
        draft = draft.filter((id) => id !== remove.dataset.remove);
        paint(host);
        return;
      }
      if (event.target.closest('#tb-pin')) {
        const value = host.querySelector('#tb-add')?.value;
        if (value && !draft.includes(value) && draft.length < TOP_LIMIT) {
          draft.push(value);
          paint(host);
        }
        return;
      }
      if (event.target.closest('#tb-reset')) {
        draft = [...TOP_DEFAULT];
        paint(host);
        return;
      }
      if (event.target.closest('#tb-save')) {
        await saveTopApps(draft);
        closeSheet();
        toast('Top bar updated');
      }
    });
  });
}

/** Wallpaper, how much of it shows through the chrome, and the theme. */
function openAppearance() {
  const prefs = state.user?.prefs || {};
  let picked = prefs.wallpaper === undefined ? defaultWallpaperId() : prefs.wallpaper;
  let opacity = Math.round((Number(prefs.wallpaperOpacity) || 0.75) * 100);

  const tile = (id, name, paint) =>
    `<button type="button" class="v27-wall ${id === picked ? 'on' : ''}" data-wall="${esc(id)}">
      <span class="v27-wall-swatch" style="background-image:${esc(paint || 'none')}"></span>
      <span>${esc(name)}</span>
    </button>`;

  const wallpapers = WALLPAPERS.map((paper) => tile(paper.id, paper.name, paper.css || `url("${paper.src}")`)).join('');

  openSheet(
    'Appearance',
    `<p class="v27-sheet-lead">The room behind the workspace. Lower the strength to make the chrome more solid; raise it to let the wallpaper through.</p>
    <div class="v27-wallgrid">
      ${tile('', 'None', '')}
      ${wallpapers}
    </div>
    <label class="v27-label" for="wall-opacity">Wallpaper strength <b id="wall-opacity-value">${opacity}%</b></label>
    <input type="range" id="wall-opacity" min="20" max="100" step="5" value="${opacity}" class="v27-range" />
    <div class="v27-sheet-row" style="margin-top:14px">
      <button type="button" class="btn quiet sm" data-theme-set="light">Light</button>
      <button type="button" class="btn quiet sm" data-theme-set="dark">Dark</button>
      <button type="button" class="btn quiet sm" data-theme-set="system">Match system</button>
    </div>
    <footer class="v27-sheet-foot">
      <span class="grow"></span>
      <button class="btn primary sm" id="wall-save">Save appearance</button>
    </footer>`,
    (host) => {
      const preview = () => {
        const paper = WALLPAPERS.find((item) => item.id === picked);
        const paint = picked ? paper?.css || `url("${paper?.src || ''}")` : '';
        document.documentElement.dataset.wallpaper = paint ? 'on' : 'off';
        if (paint) document.documentElement.style.setProperty('--cc-wallpaper', paint);
        else document.documentElement.style.removeProperty('--cc-wallpaper');
        document.documentElement.style.setProperty('--cc-wallpaper-opacity', String(opacity / 100));
      };
      host.addEventListener('click', async (event) => {
        const wall = event.target.closest('[data-wall]');
        if (wall) {
          picked = wall.dataset.wall;
          host.querySelectorAll('[data-wall]').forEach((node) => node.classList.toggle('on', node.dataset.wall === picked));
          preview();
          return;
        }
        const themeBtn = event.target.closest('[data-theme-set]');
        if (themeBtn) {
          applyTheme(themeBtn.dataset.themeSet);
          return;
        }
        if (event.target.closest('#wall-save')) {
          try {
            const { user } = await api('/api/me', {
              method: 'PATCH',
              body: { prefs: { wallpaper: picked, wallpaperOpacity: opacity / 100 } }
            });
            state.user = user;
            applyUserPrefs(user);
            toast('Appearance saved');
          } catch {
            toast('Could not save the wallpaper', 'error');
          }
          closeSheet();
        }
      });
      host.querySelector('#wall-opacity')?.addEventListener('input', (event) => {
        opacity = Number(event.target.value) || 75;
        host.querySelector('#wall-opacity-value').textContent = `${opacity}%`;
        preview();
      });
    }
  );
}

/* -------------------------------- topbar --------------------------------- */

function showTop() {
  document.getElementById('v27-top')?.classList.remove('is-hidden');
}

function wireAutohide() {
  const top = document.getElementById('v27-top');
  const zone = document.getElementById('v27-topzone');
  let previous = 0;
  viewEl?.addEventListener(
    'scroll',
    () => {
      const top_ = viewEl.scrollTop;
      if (top_ > previous + 6 && top_ > 90) top.classList.add('is-hidden');
      else if (top_ < previous - 4) top.classList.remove('is-hidden');
      previous = top_;
    },
    { passive: true }
  );
  zone?.addEventListener('pointerenter', showTop);
  top?.addEventListener('focusin', showTop);
  document.addEventListener('pointermove', (event) => {
    if (event.clientY < 58) showTop();
  });
}

/* ------------------------------- sidebar --------------------------------- */

function globalNav() {
  const rows = [
    { id: 'home', label: 'Home', icon: 'ri-home-5-line', route: 'home' },
    { id: 'apps', label: 'All apps', icon: 'ri-apps-2-line', route: 'apps' }
  ];
  const pinnedRows = pinned
    .map((id) => {
      const pin = resolvePin(id);
      if (!pin) return null;
      const label = pin.space ? pin.label : appMeta(pin.route)?.name || pin.label;
      return { id: `pin-${id}`, label, icon: pin.icon, route: pin.route, pinned: true };
    })
    .filter(Boolean);
  return { heading: 'Workspace', rows, pinned: pinnedRows };
}

function spaceNav(space, app) {
  const rows = space.nav.map((entry) => ({
    id: entry.id,
    label: entry.label,
    icon: entry.icon,
    route: entry.route || app,
    click: entry.click || '',
    action: entry.action || ''
  }));
  if (!rows.some((row) => row.route === app)) {
    rows.unshift({ id: 'overview', label: space.name, icon: iconFor(app), route: app });
  }
  return { heading: space.name, rows, pinned: [] };
}

function sidebarModel() {
  if (ui.app === 'home' || ui.app === 'apps' || ui.app === 'setup') return globalNav();
  if (ui.app === 'search') return globalNav();
  if (ui.app === 'admin' || ui.app === 'store' || ui.app === 'me') {
    return {
      heading: 'Administration',
      rows: [
        { id: 'admin', label: 'Admin', icon: 'ri-settings-5-line', route: 'admin' },
        { id: 'store', label: 'App Store', icon: 'ri-store-3-line', route: 'store' },
        { id: 'defender', label: 'Defender', icon: 'ri-shield-check-line', route: 'advisor' },
        { id: 'setup', label: 'Setup guide', icon: 'ri-route-line', route: 'setup' },
        { id: 'me', label: 'Account', icon: 'ri-user-settings-line', route: 'me' }
      ],
      pinned: []
    };
  }
  const space = spaceForApp(ui.app);
  if (space) return spaceNav(space, ui.app);
  return globalNav();
}

function navRow(row) {
  const active = row.route === ui.app && (!row.click || row.id === ui.section);
  return `<button class="v27-nav-item ${active ? 'active' : ''}" data-route="${esc(row.route)}" data-nav-id="${esc(
    row.id
  )}" data-click="${esc(row.click || '')}" data-action="${esc(row.action || '')}" title="${esc(row.label)}">
      <i class="${esc(row.icon)}"></i><span>${esc(row.label)}</span>
      ${row.badge ? `<span class="v27-badge">${esc(row.badge)}</span>` : ''}
    </button>`;
}

function renderSidebar() {
  const nav = document.getElementById('v27-nav');
  if (!nav) return;
  const model = sidebarModel();
  nav.innerHTML = `<div class="v27-nav-label">${esc(model.heading)}</div>
    ${model.rows.map(navRow).join('')}
    ${model.pinned.length ? `<div class="v27-nav-label">Pinned</div>${model.pinned.map(navRow).join('')}` : ''}`;
  const foot = document.getElementById('v27-foot');
  if (foot) {
    const storage = state.server?.storage || {};
    const cap = storage.mode === 'unlimited' || !storage.totalGb ? 'Unlimited storage' : `${storage.totalGb} GB plan`;
    foot.innerHTML = `${ui.app !== 'apps' ? navRow({ id: 'apps', label: 'All apps', icon: 'ri-apps-2-line', route: 'apps' }) : ''}
      ${navRow({ id: 'setup', label: 'Setup guide', icon: 'ri-route-line', route: 'setup' })}
      ${state.user?.role === 'admin' ? navRow({ id: 'admin', label: 'Admin', icon: 'ri-settings-5-line', route: 'admin' }) : ''}
      <div class="v27-storage"><div>${esc(cap)}</div><div class="v27-storage-bar"><i></i></div></div>
      <div class="v27-version">${esc(state.server?.name || 'CoolCloud')} <b>27 beta</b></div>`;
  }
  nav.querySelectorAll('[data-route]').forEach((node) => node.addEventListener('click', () => onNav(node)));
  foot?.querySelectorAll('[data-route]').forEach((node) => node.addEventListener('click', () => onNav(node)));
  paintSpaceChip();
}

function onNav(node) {
  document.getElementById('v27')?.classList.remove('mobile-nav');
  const route = node.dataset.route;
  const click = node.dataset.click;
  const action = node.dataset.action;
  if (action) {
    runAction(action);
    return;
  }
  go(route, { click, section: click ? node.dataset.navId || '' : '' });
}

function paintSpaceChip() {
  const chip = document.getElementById('v27-space');
  if (!chip) return;
  const space = spaceForApp(ui.app);
  const name =
    ui.app === 'home'
      ? 'Home'
      : ui.app === 'apps'
        ? 'All apps'
        : ui.app === 'setup'
          ? 'Setup'
          : space?.name || appMeta(ui.app)?.name || titleFor(ui.app, ui.params, state.apps);
  const icon = space?.icon || iconFor(ui.app);
  const accent = space?.accent || accentFor(ui.app);
  chip.style.setProperty('--v27-space-accent', accent);
  chip.innerHTML = `<span class="v27-space-icon"><i class="${esc(icon)}"></i></span>
    <span class="v27-space-name">${esc(name)}</span>
    <i class="ri-arrow-down-s-line v27-caret"></i>`;
}

/* -------------------------------- crumbs --------------------------------- */

function renderCrumbs() {
  const host = document.getElementById('v27-crumbs');
  if (!host) return;
  const space = spaceForApp(ui.app);
  const spaceName =
    ui.app === 'home'
      ? 'CoolCloud'
      : ui.app === 'apps'
        ? 'CoolCloud'
        : ui.app === 'setup'
          ? 'CoolCloud'
          : space?.name || appMeta(ui.app)?.name || titleFor(ui.app, ui.params, state.apps);
  let section = 'Home';
  if (ui.app === 'apps') section = 'All apps';
  else if (ui.app === 'setup') section = 'Setup';
  else if (ui.app === 'home') section = 'Home';
  else {
    const model = sidebarModel();
    const row = model.rows.find((entry) => entry.route === ui.app);
    section = row?.label || titleFor(ui.app, ui.params, state.apps);
  }
  host.innerHTML = `<button class="v27-crumb" data-crumb-home>${esc(spaceName)}</button>
    <i class="ri-arrow-right-s-line"></i><b>${esc(section)}</b>`;
  host.querySelector('[data-crumb-home]')?.addEventListener('click', () => openAppMenu());
}

/* ------------------------------- app menu -------------------------------- */

function basicRoute(id) {
  if (id === 'cc:assistant') return 'cody';
  return id;
}

function openAppMenu() {
  const opening = !menuEl;
  closeOverlays();
  if (!opening) return;
  showTop();
  const rect = document.getElementById('v27-mark')?.getBoundingClientRect() || { left: 12, bottom: 52 };
  menuEl = document.createElement('div');
  menuEl.className = 'v27-menu';
  menuEl.setAttribute('role', 'dialog');
  menuEl.setAttribute('aria-label', 'Apps');
  menuEl.innerHTML = `<div class="v27-menu-head">
      <img src="${esc(state.branding?.logo || '/brand/mark.webp')}" alt="" />
      <div class="grow" style="min-width:0"><b>${esc(state.server?.name || 'CoolCloud')}</b><span>27 beta · ${state.apps.length} apps installed</span></div>
      <span class="v27-tag new">2027</span>
    </div>
    <div class="v27-menu-label">Basic apps</div>
    <div class="v27-menu-grid">
      ${BASIC_APPS.map((id) => {
        const meta = appMeta(id);
        const space = spaceForApp(id);
        const name = id === 'cc:assistant' ? 'Cody' : meta?.name || space?.name || String(id).replace(/^cc:/, '');
        const accent = space?.accent || accentFor(id);
        const disabled = id === 'cc:assistant' && !codyAvailable();
        return `<button class="v27-menu-app" data-app="${esc(id)}" ${disabled ? 'data-needs-ai="1"' : ''} style="--v27-app-accent:${accent}">
            <span class="ico soft"><i class="${esc(iconFor(id))}"></i></span><span>${esc(name)}</span>
          </button>`;
      }).join('')}
    </div>
    ${pinned.length ? `<div class="v27-menu-label">Pinned</div>
      <div class="v27-menu-rows">${pinned
        .map((id) => {
          const meta = appMeta(id);
          return `<button class="v27-menu-row" data-app="${esc(id)}"><i class="${esc(iconFor(id))}"></i><span class="grow">${esc(meta?.name || String(id).replace(/^cc:/, ''))}</span><i class="ri-arrow-right-s-line"></i></button>`;
        })
        .join('')}</div>` : ''}
    <div class="v27-menu-rows">
      <button class="v27-menu-row" data-app="apps"><i class="ri-apps-2-line"></i><span class="grow">All apps</span><span class="v27-kbd">Pin anything</span></button>
      <button class="v27-menu-row" data-app="setup"><i class="ri-route-line"></i><span class="grow">Setup guide</span></button>
    </div>
    <div class="v27-menu-foot">
      <button class="v27-btn" data-menu-act="store"><i class="ri-store-3-line"></i> App Store</button>
      <button class="v27-btn" data-menu-act="lock"><i class="ri-lock-2-line"></i> Lock</button>
    </div>`;
  menuEl.style.left = `${Math.max(8, rect.left)}px`;
  menuEl.style.top = `${Math.max(52, Math.min(window.innerHeight - 480, rect.bottom + 8))}px`;
  document.body.appendChild(menuEl);
  menuEl.querySelectorAll('[data-app]').forEach((node) =>
    node.addEventListener('click', () => {
      const id = node.dataset.app;
      closeOverlays();
      if (id === 'cody') {
        if (codyAvailable()) openCody();
        else toast('Enable AI in Setup to use Cody', 'error');
        return;
      }
      if (id === 'apps') return go('apps');
      if (id === 'setup') return go('setup');
      if (node.dataset.needsAi) return go('setup');
      go(basicRoute(id));
    })
  );
  menuEl.querySelector('[data-menu-act="store"]')?.addEventListener('click', () => {
    closeOverlays();
    go('store');
  });
  menuEl.querySelector('[data-menu-act="lock"]')?.addEventListener('click', () => {
    closeOverlays();
    lockScreen();
  });
  document.addEventListener('pointerdown', outsideMenu, true);
}

function outsideMenu(event) {
  if (menuEl && !menuEl.contains(event.target) && !event.target.closest('#v27-mark') && !event.target.closest('#v27-space')) {
    menuEl.remove();
    menuEl = null;
    document.removeEventListener('pointerdown', outsideMenu, true);
  }
}

/* -------------------------------- plus menu ------------------------------ */

function openPlusMenu() {
  const opening = !menuEl;
  closeOverlays();
  if (!opening) return;
  showTop();
  const rect = document.getElementById('v27-plus')?.getBoundingClientRect() || { left: window.innerWidth - 120, bottom: 52 };
  menuEl = document.createElement('div');
  menuEl.className = 'v27-menu';
  menuEl.style.width = '260px';
  menuEl.innerHTML = `<div class="v27-menu-head"><div class="grow" style="min-width:0"><b>Create</b><span>Start something new</span></div></div>
    <div class="v27-menu-rows">
      <button class="v27-menu-row" data-plus="whiteboard"><i class="ri-artboard-line"></i><span class="grow">Whiteboard</span></button>
      <button class="v27-menu-row" data-plus="sprint"><i class="ri-run-line"></i><span class="grow">Sprint</span></button>
      <button class="v27-menu-row" data-plus="goal"><i class="ri-focus-3-line"></i><span class="grow">Goal</span></button>
      <button class="v27-menu-row" data-plus="presentation"><i class="ri-slideshow-3-line"></i><span class="grow">Presentation</span></button>
      <button class="v27-menu-row" data-plus="cody"><i class="ri-sparkling-2-line"></i><span class="grow">Ask Cody</span></button>
    </div>`;
  menuEl.style.left = `${Math.max(8, rect.left - 180)}px`;
  menuEl.style.top = `${Math.max(52, rect.bottom + 8)}px`;
  document.body.appendChild(menuEl);
  menuEl.querySelectorAll('[data-plus]').forEach((node) =>
    node.addEventListener('click', () => {
      const kind = node.dataset.plus;
      closeOverlays();
      if (kind === 'whiteboard') go('cc:whiteboards');
      else if (kind === 'sprint') go('cc:sprints');
      else if (kind === 'goal') go('cc:goals');
      else if (kind === 'presentation') go('cc:docs');
      else if (kind === 'cody') openCody();
    })
  );
  document.addEventListener('pointerdown', outsideMenu, true);
}

/* ------------------------------ account menu ----------------------------- */

function openAccount() {
  const opening = !accountEl;
  closeOverlays();
  if (!opening) return;
  showTop();
  const rect = document.getElementById('v27-avatar')?.getBoundingClientRect() || { right: window.innerWidth - 12, bottom: 52 };
  const user = state.user || {};
  const dark = (document.documentElement.dataset.theme || 'light') === 'dark';
  accountEl = document.createElement('div');
  accountEl.className = 'v27-account';
  accountEl.setAttribute('role', 'menu');
  accountEl.innerHTML = `<div class="v27-account-head">
      <span class="avatar">${esc(initialsOf(user))}</span>
      <div class="grow" style="min-width:0"><b>${esc(user.name || user.username || 'Signed in')}</b><span>${esc(user.role === 'admin' ? 'Administrator' : 'Member')} · ${esc(user.username || '')}</span></div>
    </div>
    <button class="v27-account-item" data-acc="me"><i class="ri-user-settings-line"></i> Account settings</button>
    <button class="v27-account-item" data-acc="setup"><i class="ri-route-line"></i> Setup guide</button>
    ${user.role === 'admin' ? '<button class="v27-account-item" data-acc="admin"><i class="ri-settings-5-line"></i> Admin</button>' : ''}
    <button class="v27-account-item" data-acc="appearance"><i class="ri-image-2-line"></i> Appearance & wallpaper</button>
    <button class="v27-account-item" data-acc="topbar"><i class="ri-equalizer-line"></i> Edit the top bar</button>
    <button class="v27-account-item" data-acc="theme"><i class="${dark ? 'ri-sun-line' : 'ri-moon-line'}"></i> ${dark ? 'Light' : 'Dark'} theme</button>
    <div class="v27-account-sep"></div>
    <button class="v27-account-item" data-acc="classic"><i class="ri-history-line"></i> Switch to CoolCloud 26</button>
    <button class="v27-account-item" data-acc="lock"><i class="ri-lock-2-line"></i> Lock now</button>
    <button class="v27-account-item danger" data-acc="signout"><i class="ri-logout-box-r-line"></i> Sign out</button>`;
  accountEl.style.right = `${Math.max(8, window.innerWidth - rect.right)}px`;
  accountEl.style.top = `${Math.max(52, rect.bottom + 8)}px`;
  document.body.appendChild(accountEl);
  accountEl.querySelectorAll('[data-acc]').forEach((node) =>
    node.addEventListener('click', () => {
      const acc = node.dataset.acc;
      closeOverlays();
      if (acc === 'me') go('me');
      else if (acc === 'setup') go('setup');
      else if (acc === 'admin') go('admin');
      else if (acc === 'classic') location.href = '/';
      else if (acc === 'lock') lockScreen();
      else if (acc === 'signout') signOut();
      else if (acc === 'appearance') openAppearance();
      else if (acc === 'topbar') openTopbarEditor();
      else if (acc === 'theme') {
        applyTheme(dark ? 'light' : 'dark');
        showTop();
      }
    })
  );
  document.addEventListener('pointerdown', closeAccountOutside, true);
}

function closeAccountOutside(event) {
  if (accountEl && !accountEl.contains(event.target) && !event.target.closest('#v27-avatar')) {
    accountEl.remove();
    accountEl = null;
    document.removeEventListener('pointerdown', closeAccountOutside, true);
  }
}

/* ----------------------------- notifications ----------------------------- */

async function openNotifications() {
  const opening = !notifyEl;
  closeOverlays();
  if (!opening) return;
  showTop();
  const rect = document.getElementById('v27-bell')?.getBoundingClientRect() || { right: window.innerWidth - 60, bottom: 52 };
  notifyEl = document.createElement('div');
  notifyEl.className = 'v27-account';
  notifyEl.style.width = '320px';
  notifyEl.innerHTML = `<div class="v27-nav-label" style="padding:8px 10px 6px">Activity</div><div id="v27-notify-list"><div class="v27-empty" style="border:0">Loading…</div></div>`;
  notifyEl.style.right = `${Math.max(8, window.innerWidth - rect.right)}px`;
  notifyEl.style.top = `${Math.max(52, rect.bottom + 8)}px`;
  document.body.appendChild(notifyEl);
  try {
    const data = await api('/api/notifications?limit=20');
    const list = notifyEl.querySelector('#v27-notify-list');
    list.innerHTML = (data.items || []).length
      ? data.items
          .map(
            (item) => `<button class="v27-account-item" data-note="${esc(item.link || '')}" style="align-items:flex-start">
              <i class="${item.read ? 'ri-notification-3-line' : 'ri-notification-badge-line'}"></i>
              <span class="grow" style="min-width:0"><b style="display:block;font-size:12px">${esc(item.title || 'Activity')}</b>
              <span style="display:block;font-size:11px;color:var(--v27-ink-3);line-height:1.45">${esc(item.body || '')}</span></span>
            </button>`
          )
          .join('')
      : '<div class="v27-empty" style="border:0">Nothing new.</div>';
    list.querySelectorAll('[data-note]').forEach((node) =>
      node.addEventListener('click', () => {
        const link = node.dataset.note;
        closeOverlays();
        if (link) location.hash = link.startsWith('#') ? link : `#/${link}`;
      })
    );
    api('/api/notifications/read', { method: 'POST', body: {} }).then(refreshBadge).catch(() => {});
  } catch {
    notifyEl.querySelector('#v27-notify-list').innerHTML = '<div class="v27-empty" style="border:0">Activity is unavailable.</div>';
  }
  document.addEventListener('pointerdown', closeNotifyOutside, true);
}

function closeNotifyOutside(event) {
  if (notifyEl && !notifyEl.contains(event.target) && !event.target.closest('#v27-bell')) {
    notifyEl.remove();
    notifyEl = null;
    document.removeEventListener('pointerdown', closeNotifyOutside, true);
  }
}

async function refreshBadge() {
  try {
    const data = await api('/api/notifications?limit=1');
    const dot = document.getElementById('v27-bell-dot');
    if (!dot) return;
    dot.textContent = String(data.unread || 0);
    dot.classList.toggle('hidden', !data.unread);
  } catch {
    /* no badge without a server answer */
  }
}

/* ------------------------------- navigation ------------------------------ */

function runAction(action) {
  if (action === 'blocked') {
    openBlocked();
    return;
  }
  if (action === 'files:trash') {
    go('cc:files');
    setTimeout(() => window.dispatchEvent(new CustomEvent('cc:v27-files', { detail: { action: 'trash' } })), 500);
  }
}

async function openBlocked() {
  const { openModal } = await import('../core.js');
  openModal({
    title: 'Blocked traffic',
    sub: 'CC Defender',
    body: `<p class="small" style="line-height:1.65">Addresses and countries that Defender refuses are listed in Admin → Security. Loopback stays allowed for the local desktop client.</p>
      <p class="small" style="line-height:1.65">Every block is logged with the address, the reason and the window that triggered it. Nothing on this page can lift a block: that needs an administrator.</p>`,
    actions: [{ label: 'Open Defender', kind: 'primary', onClick: () => go('advisor') }, { label: 'Close', kind: 'ghost' }]
  });
}

function setActive(app, params, route) {
  ui.app = app;
  ui.params = params;
  ui.route = route;
  const nav = document.getElementById('v27-nav');
  nav?.querySelectorAll('[data-route]').forEach((node) => {
    node.classList.toggle('active', node.dataset.route === app && !node.dataset.click);
    node.setAttribute('aria-current', node.dataset.route === app ? 'page' : 'false');
  });
  renderSidebar();
  renderCrumbs();
}

function go(route, { click = '', replace = false, section = '' } = {}) {
  const { app, params } = parseRoute(route);
  if (!app) return;
  /* Keep the open view when re-opening the same app; Mail starts on Inbox. */
  const staying = app === ui.app;
  ui.section = click ? section : staying ? ui.section : app === 'cc:mail' ? 'inbox' : '';
  if (app === 'store' && state.user?.role !== 'admin') {
    go('apps');
    return;
  }
  closeOverlays();
  if (cleanup) {
    try {
      cleanup();
    } catch {
      /* a broken cleanup must not strand the shell */
    }
    cleanup = null;
  }
  state.active = 'v27';
  setActive(app, params, route);
  if (!replace) history.replaceState(null, '', `#/${route}`);
  try {
    sessionStorage.setItem('cc:lastRoute', route);
  } catch {
    /* private mode */
  }
  viewEl.scrollTop = 0;
  showTop();

  if (app === 'home') {
    paintHome();
    return;
  }
  if (app === 'apps') {
    paintAllApps();
    return;
  }
  if (app === 'setup') {
    cleanup = mountSetup(viewEl, {
      server: state.server,
      user: state.user,
      openTab: (target) => go(target),
      openHome: () => go('home'),
      refreshCody: () => loadCody().then(paintCodyButton)
    });
    return;
  }
  mountApp(app, params, click);
}

function appContext(route, params) {
  return {
    user: state.user,
    server: state.server,
    apps: state.apps,
    route,
    params,
    tabId: 'v27',
    openTab: (target) => go(target),
    closeTab: () => {},
    setTabTitle: () => {},
    setTabDirty: () => {},
    openDrawer: openAppMenu,
    openActivity: openNotifications
  };
}

async function mountApp(app, params, click) {
  viewEl = document.getElementById('v27-view');
  const meta = appMeta(app);
  viewEl.classList.toggle('flush', FULL_BLEED.has(app) || Boolean(meta && meta.kind === 'external'));
  viewEl.innerHTML = '';
  document.getElementById('v27-railhost')?.replaceChildren();

  if (MODULES[app]) {
    try {
      const module = await MODULES[app]();
      if (ui.app !== app) return;
      cleanup = await module.default(viewEl, appContext(ui.route, params));
      if (typeof cleanup !== 'function') cleanup = null;
      if (click) runClick(click);
      if (app === 'cc:mail') watchMailRail();
    } catch (err) {
      console.error(err);
      viewEl.classList.remove('flush');
      viewEl.innerHTML = `<div class="page"><div class="empty"><i class="ri-error-warning-line"></i><p>${esc(
        err.message || 'This app failed to load'
      )}</p></div></div>`;
    }
    return;
  }

  if (meta && meta.kind === 'external') {
    const frame = document.createElement('iframe');
    frame.className = 'ext-app';
    frame.src = `/app-assets/${encodeURIComponent(meta.developer)}/${encodeURIComponent(meta.shortName || meta.id.split(':')[1])}/${meta.entry || 'web/index.html'}`;
    frame.title = meta.name;
    viewEl.appendChild(frame);
    return;
  }

  viewEl.innerHTML = `<div class="page"><div class="empty"><i class="ri-cube-line"></i><p>This app is not available on this server.</p></div></div>`;
}

/** The Mail rail is hidden in 27, but the app still owns the open view: mirror
    its current folder in the shell sidebar so the two never disagree. */
function watchMailRail() {
  const rail = viewEl.querySelector('#mail-nav');
  if (!rail) return;
  const sync = () => {
    const current = rail.querySelector('[aria-current="true"]')?.dataset.view;
    if (current && current !== ui.section) {
      ui.section = current;
      renderSidebar();
    }
  };
  const observer = new MutationObserver(sync);
  observer.observe(rail, { attributes: true, subtree: true, attributeFilter: ['aria-current'] });
  sync();
  const prior = cleanup;
  cleanup = () => {
    observer.disconnect();
    if (prior) prior();
  };
}

function runClick(selector) {
  let tries = 0;
  const timer = setInterval(() => {
    tries += 1;
    const node = viewEl?.querySelector(selector);
    if (node) {
      node.click();
      clearInterval(timer);
    } else if (tries > 24) clearInterval(timer);
  }, 120);
}

function pinnedTileMarkup() {
  const tiles = pinned
    .map((id) => {
      const pin = resolvePin(id);
      if (!pin) return '';
      const name = pin.space ? pin.label : appMeta(pin.route)?.name || pin.label;
      return `<div class="v27-home-cell" style="--v27-app-accent:${esc(pin.accent)}">
          <button class="v27-home-app" type="button" data-open-app="${esc(pin.route)}" aria-label="Open ${esc(name)}">
            <span class="ico"><i class="${esc(pin.icon)}"></i></span><span class="truncate">${esc(name)}</span>
          </button>
          <button class="v27-home-pin on" type="button" data-pin-id="${esc(id)}" data-pin-label="${esc(name)}" aria-label="Unpin ${esc(name)}"><i class="ri-pushpin-2-fill"></i></button>
        </div>`;
    })
    .join('');
  return tiles || '<div class="v27-empty" style="border:0;padding:10px 0">Nothing pinned yet. Open All apps and tap a pin.</div>';
}

/** Repaint just the home strip after a pin changes. */
function paintPinnedStrip() {
  const host = document.getElementById('home-pins');
  if (!host) return;
  host.innerHTML = pinnedTileMarkup();
  wirePinButtons(host);
  host.querySelectorAll('[data-open-app]').forEach((node) => wireTileOpen(node));
}

function wirePinButtons(scope = viewEl) {
  scope?.querySelectorAll('[data-pin-id]').forEach((node) =>
    node.addEventListener('click', (event) => {
      event.stopPropagation();
      event.preventDefault();
      togglePin(node.dataset.pinId);
    })
  );
}

function wireTileOpen(node) {
  /* Every open target is a real button now, so Enter and Space come for free
     and the pin beside it is not nested inside another interactive element. */
  node.addEventListener('click', (event) => {
    if (event.target.closest('[data-pin-id]')) return;
    go(node.dataset.openApp);
  });
}

/* -------------------------------- home ----------------------------------- */

function greeting() {
  const hour = new Date().getHours();
  if (hour < 5) return 'Still up';
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

function paintHome() {
  ui.app = 'home';
  viewEl = document.getElementById('v27-view');
  viewEl.classList.remove('flush');
  const user = state.user || {};
  const first = String(user.name || user.username || '').split(/\s+/)[0] || 'there';
  const progress = setupProgress();
  const today = new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });

  viewEl.innerHTML = `<div class="page v27-home">
    <header class="v27-home-head">
      <div>
        <p class="v27-date">${esc(today)} · CoolCloud 27 beta</p>
        <h1>${esc(greeting())}, ${esc(first)}.</h1>
        <p class="v27-sub">Hello — your files, people, Cody and every app, at a glance.</p>
      </div>
      <div class="row" style="gap:8px;flex-wrap:wrap">
        ${codyAvailable() ? `<button class="v27-btn primary" id="home-cody"><i class="ri-sparkling-2-fill"></i> Ask Cody</button>` : `<button class="v27-btn" id="home-setup"><i class="ri-sparkling-2-fill"></i> Enable Cody</button>`}
        <button class="v27-btn" id="home-apps"><i class="ri-apps-2-line"></i> All apps</button>
        <button class="v27-btn quiet" id="home-edit"><i class="ri-edit-2-line"></i> Edit home</button>
      </div>
    </header>
    <nav class="v27-home-spaces" aria-label="Spaces">
      ${SPACES.map(
        (space) => `<button class="v27-home-space" data-space="${esc(space.id)}" style="--v27-app-accent:${space.accent}" title="${esc(space.name)}">
            <span class="ico"><i class="${esc(space.icon)}"></i></span>
            <span class="truncate">${esc(space.name)}</span>
          </button>`
      ).join('')}
    </nav>

    <div class="v27-home-widgets">
      <div class="v27-home-col">
      <section class="v27-panel">
        <div class="v27-panel-head"><b>Pinned</b><button class="v27-btn quiet" id="home-manage-pins">Manage pins</button></div>
        <div class="v27-home-apps" id="home-pins">${pinnedTileMarkup()}</div>
        <p class="v27-sub" style="margin:0">${pinned.length ? 'Pinned apps follow you in the drawer.' : 'Pin a space or an app and it lands here.'}</p>
      </section>
      <section class="v27-panel">
        <div class="v27-panel-head"><b>Message bar</b><span class="v27-tag">Connect</span></div>
        <div class="v27-home-ask">
          <i class="ri-chat-3-line"></i>
          <input id="home-message" placeholder="Message the team — opens Connect" autocomplete="off" />
          <button id="home-message-go" aria-label="Send"><i class="ri-send-plane-line"></i></button>
        </div>
        <p class="v27-sub" style="margin:0">Say hello without leaving home.</p>
      </section>

      <section class="v27-panel">
        <div class="v27-panel-head"><b>Cody</b><button class="v27-btn quiet" id="home-cody-open">Open Cody</button></div>
        <div class="row" style="gap:6px;flex-wrap:wrap">
          ${['Summarise my week', 'Draft a reply', 'Find a file']
            .map(
              (prompt) => `<button class="v27-btn quiet" data-ask="${esc(prompt)}"><i class="ri-sparkling-2-line"></i> ${esc(prompt)}</button>`
            )
            .join('')}
        </div>
      </section>

      <section class="v27-panel">
        <div class="v27-panel-head"><b>Recent files</b><button class="v27-btn quiet" data-open="files">Open Files</button></div>
        <div id="home-files" class="v27-list"><div class="v27-skeleton"></div><div class="v27-skeleton"></div></div>
      </section>
      </div>
      <div class="v27-home-col">
      <section class="v27-panel">
        <div class="v27-panel-head"><b>${progress.complete ? 'Workspace health' : 'Finish setup'}</b><button class="v27-btn quiet" data-open="setup">${progress.count}/${progress.total}</button></div>
        <div class="v27-progress"><i style="width:${Math.round((progress.count / progress.total) * 100)}%"></i></div>
        <ul class="v27-checks">
          ${['identity', 'apps', 'storage', 'security', 'ai']
            .map(
              (key) => `<li class="${progress.done[key] ? 'ok' : ''}"><i class="${progress.done[key] ? 'ri-checkbox-circle-fill' : 'ri-checkbox-blank-circle-line'}"></i> ${
                { identity: 'Workspace identity', apps: 'Starter apps', storage: 'Storage and backups', security: 'Lock and two-factor', ai: 'Cody' }[key]
              }</li>`
            )
            .join('')}
        </ul>
      </section>

      <section class="v27-panel">
        <div class="v27-panel-head"><b>Apps</b><button class="v27-btn quiet" id="home-all-apps">All apps</button></div>
        <div class="v27-home-apps" id="home-apps-grid">
          ${BASIC_APPS.map((id) => {
            const space = SPACES.find((entry) => entry.apps[0] === id) || spaceForApp(id);
            // Name the app, not its space: Tasks and Projects both live in Work.
            const name = id === 'cc:assistant' ? 'Cody' : appMeta(id)?.name || space?.name || String(id).replace(/^cc:/, '');
            const on = pinned.includes(id);
            return `<div class="v27-home-cell" style="--v27-app-accent:${esc(space?.accent || accentFor(id))}">
                <button class="v27-home-app" type="button" data-open-app="${esc(id)}" aria-label="Open ${esc(name)}">
                  <span class="ico"><i class="${esc(iconFor(id))}"></i></span><span class="truncate">${esc(name)}</span>
                </button>
                <button class="v27-home-pin ${on ? 'on' : ''}" type="button" data-pin-id="${esc(id)}" data-pin-label="${esc(name)}" aria-label="${on ? 'Unpin' : 'Pin'} ${esc(name)}"><i class="${on ? 'ri-pushpin-2-fill' : 'ri-pushpin-2-line'}"></i></button>
              </div>`;
          }).join('')}
        </div>
      </section>

      <section class="v27-panel">
        <div class="v27-panel-head"><b>Everything else</b><button class="v27-btn quiet" data-open-app="apps">All apps</button></div>
        <div class="v27-list">
          ${state.apps
            .filter((app) => !isHidden(app) && !BASIC_APPS.includes(app.id))
            .slice(0, 5)
            .map(
              (app) => `<button class="v27-list-row" data-open-app="${esc(app.id)}"><i class="${esc(iconFor(app.id))}"></i><span class="grow">${esc(
                app.name || String(app.id).replace(/^cc:/, '')
              )}</span><i class="ri-arrow-right-s-line"></i></button>`
            )
            .join('') || '<div class="v27-empty" style="border:0">Every app you have is already on this home screen.</div>'}
        </div>
      </section>
      </div>
    </div>
  </div>`;

  viewEl.querySelectorAll('[data-space]').forEach((node) =>
    node.addEventListener('click', () => {
      const space = SPACES.find((entry) => entry.id === node.dataset.space);
      if (!space) return;
      const target = space.nav.find((entry) => entry.route && !entry.action)?.route || space.apps[0];
      go(target);
    })
  );
  viewEl.querySelector('#home-apps')?.addEventListener('click', () => go('apps'));
  viewEl.querySelector('#home-cody')?.addEventListener('click', () => openCody());
  viewEl.querySelector('#home-cody-open')?.addEventListener('click', () => openCody());
  viewEl.querySelector('#home-all-apps')?.addEventListener('click', () => go('apps'));
  viewEl.querySelectorAll('[data-open-app]').forEach((node) => {
    if (node.dataset.openApp === 'apps') node.addEventListener('click', () => go('apps'));
    else wireTileOpen(node);
  });
  wirePinButtons(viewEl);
  viewEl.querySelector('#home-manage-pins')?.addEventListener('click', () => go('apps'));
  viewEl.querySelectorAll('[data-ask]').forEach((node) =>
    node.addEventListener('click', () => openCody(node.dataset.ask))
  );
  const messageInput = viewEl.querySelector('#home-message');
  const sendToConnect = () => {
    const text = messageInput?.value.trim() || '';
    if (!text) return go('cc:connect');
    try {
      sessionStorage.setItem('cc:connect:draft', text);
    } catch {
      /* private mode */
    }
    go('cc:connect');
  };
  viewEl.querySelector('#home-message-go')?.addEventListener('click', sendToConnect);
  messageInput?.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    sendToConnect();
  });
  const editBtn = viewEl.querySelector('#home-edit');
  editBtn?.addEventListener('click', () => {
    const on = viewEl.classList.toggle('editing');
    editBtn.innerHTML = on ? '<i class="ri-check-line"></i> Done editing' : '<i class="ri-edit-2-line"></i> Edit home';
    paintPins();
    toast(on ? 'Tap a pin to keep an app on your home screen' : 'Home saved');
    try { localStorage.setItem('cc:v27:home-edit', on ? '1' : '0'); } catch {}
  });
  if (localStorage.getItem('cc:v27:home-edit') === '1') { viewEl.classList.add('editing'); if (editBtn) editBtn.innerHTML = '<i class="ri-check-line"></i> Done editing'; }
  viewEl.querySelector('#home-setup')?.addEventListener('click', () => go('setup'));
  const askInput = viewEl.querySelector('#home-ask');
  const askGo = () => { const q = askInput?.value.trim(); if (q) { openCody(q); if (askInput) askInput.value = ''; } };
  viewEl.querySelector('#home-ask-go')?.addEventListener('click', askGo);
  askInput?.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); askGo(); } });
  viewEl.querySelectorAll('[data-open]').forEach((node) =>
    node.addEventListener('click', () => go(node.dataset.open === 'files' ? 'cc:files' : 'setup'))
  );

  api('/api/assistant/context')
    .then((data) => {
      const host = viewEl.querySelector('#home-files');
      if (!host) return;
      const files = (data.recentFiles || []).slice(0, 7);
      host.innerHTML = files.length
        ? files
            .map(
              (file) => `<button class="v27-list-row" data-file="${esc(file.path)}">
                <i class="ri-file-3-line"></i>
                <span class="grow"><b>${esc(file.path.split('/').pop())}</b><small>${esc(file.path.split('/').slice(0, -1).join('/') || 'Files')}</small></span>
                <i class="ri-arrow-right-s-line"></i>
              </button>`
            )
            .join('')
        : '<div class="v27-empty" style="border:0">No files yet. Drop one into Files.</div>';
      host.querySelectorAll('[data-file]').forEach((node) =>
        node.addEventListener('click', () => go(`viewer?path=${encodeURIComponent(node.dataset.file)}`))
      );
    })
    .catch(() => {
      const host = viewEl.querySelector('#home-files');
      if (host) host.innerHTML = '<div class="v27-empty" style="border:0">Recent files are unavailable.</div>';
    });
  renderSidebar();
  renderCrumbs();
}

/* ------------------------------- all apps -------------------------------- */

let catalogue = null;
let appsQuery = '';
let appsFilter = 'All';

function spaceCard(space) {
  const appId = space.apps[0];
  const pinId = `space:${space.id}`;
  const pinnedOn = pinned.includes(pinId);
  /* The pin lives on the space itself, not on whichever app happens to open
     it, so pinning Work does not quietly pin Tasks. */
  return `<div class="v27-app-card-wrap" style="--v27-app-accent:${space.accent}">
      <button class="v27-app-card space" type="button" data-open-app="${esc(appId)}" aria-label="Open ${esc(space.name)}">
        <span class="ico soft"><i class="${esc(space.icon)}"></i></span>
        <span class="body">
          <b>${esc(space.name)} ${BASIC_APPS.includes(space.apps[0]) ? '<span class="v27-tag new">Starter</span>' : ''}</b>
          <p>${esc(space.blurb)}</p>
          <span class="meta"><span class="v27-tag">${space.apps.length} apps</span><span class="v27-tag">Space</span></span>
        </span>
      </button>
      <button class="v27-pin ${pinnedOn ? 'on' : ''}" type="button" data-pin-id="${esc(pinId)}" data-pin-label="${esc(space.name)}" aria-pressed="${pinnedOn}" aria-label="${pinnedOn ? 'Unpin' : 'Pin'} ${esc(space.name)}"><i class="${pinnedOn ? 'ri-pushpin-2-fill' : 'ri-pushpin-2-line'}"></i></button>
    </div>`;
}

function appCard(app) {
  const name = app.name || String(app.id).replace(/^cc:/, '');
  const pinnedOn = pinned.includes(app.id);
  return `<div class="v27-app-card-wrap" style="--v27-app-accent:${accentFor(app.id)}">
      <button class="v27-app-card" type="button" data-open-app="${esc(app.id)}" aria-label="Open ${esc(name)}">
        <span class="ico soft"><i class="${esc(iconFor(app.id))}"></i></span>
        <span class="body">
          <b>${esc(name)}</b>
          <p>${esc(app.description || 'Installed on this workspace.')}</p>
          <span class="meta">${app.category ? `<span class="v27-tag">${esc(app.category)}</span>` : ''}${app.version ? `<span class="v27-tag">v${esc(app.version)}</span>` : ''}</span>
        </span>
      </button>
      <button class="v27-pin ${pinnedOn ? 'on' : ''}" type="button" data-pin-id="${esc(app.id)}" data-pin-label="${esc(name)}" aria-pressed="${pinnedOn}" aria-label="${pinnedOn ? 'Unpin' : 'Pin'} ${esc(name)}"><i class="${pinnedOn ? 'ri-pushpin-2-fill' : 'ri-pushpin-2-line'}"></i></button>
    </div>`;
}

function paintAllApps() {
  ui.app = 'apps';
  viewEl = document.getElementById('v27-view');
  viewEl.classList.remove('flush');
  /* Every app on the server is installed here. All apps means all of them, not
     just the ones outside a starter space. */
  const installed = state.apps;
  const planned = (catalogue || []).filter((app) => !app.installed && !isHidden(app));
  const query = appsQuery.trim().toLowerCase();
  const matches = (name, blurb) => !query || `${name} ${blurb}`.toLowerCase().includes(query);
  const inFilter = (app) => {
    if (appsFilter === 'All') return true;
    const space = SPACES.find((entry) => entry.name === appsFilter);
    return !space || space.apps.includes(app.id);
  };
  const spaces = SPACES.filter(
    (space) => (appsFilter === 'All' || space.name === appsFilter) && matches(space.name, space.blurb)
  );
  const allInstalled = installed.filter((app) => inFilter(app) && matches(app.name || app.id, app.description || ''));

  viewEl.innerHTML = `<div class="v27-apps">
    <header class="v27-apps-head">
      <div><h1>All apps</h1><p>${state.apps.length} installed · ${SPACES.length} spaces · pin what you use to the drawer.</p></div>
      <div class="v27-apps-tools">
        <label class="v27-apps-search"><i class="ri-search-line"></i><input id="apps-q" placeholder="Search apps" value="${esc(appsQuery)}" autocomplete="off" /></label>
        ${state.user?.role === 'admin' ? '<button class="v27-btn" data-apps-store><i class="ri-store-3-line"></i> App Store</button>' : ''}
      </div>
    </header>
    <div class="v27-chips">
      ${['All', ...SPACES.map((space) => space.name)].map(
        (name) => `<button class="v27-chip ${appsFilter === name ? 'active' : ''}" data-filter-apps="${esc(name)}">${esc(name)}</button>`
      ).join('')}
    </div>
    <section class="v27-app-section">
      <h2>Starter apps <span>${SPACES.length} spaces that combine the catalogue</span></h2>
      <div class="v27-app-grid">${spaces.map(spaceCard).join('') || '<div class="v27-empty">No spaces match.</div>'}</div>
    </section>
    <section class="v27-app-section"><h2>All installed <span>${allInstalled.length} of ${installed.length}</span></h2><div class="v27-app-grid">${allInstalled.map(appCard).join('') || '<div class="v27-empty">No app matches.</div>'}</div></section>
    ${planned.length ? `<section class="v27-app-section"><h2>From the registry <span>${planned.length} available</span></h2><div class="v27-app-grid">${planned
      .slice(0, 12)
      .map(
        (app) => `<button class="v27-app-card" data-planned="${esc(app.id)}" style="--v27-app-accent:#7a5b3f">
          <span class="ico soft"><i class="ri-cloud-line"></i></span>
          <span class="body"><b>${esc(app.name || app.id)} ${app.enterpriseOnly ? '<span class="v27-tag ent">Enterprise only</span>' : ''}</b>
          <p>${esc(app.description || 'Available from the registry.')}</p>
          <span class="meta"><span class="v27-tag">${esc(app.category || 'Registry')}</span></span></span>
        </button>`
      )
      .join('')}</div></section>` : ''}
  </div>`;

  const input = viewEl.querySelector('#apps-q');
  input?.addEventListener('input', () => {
    appsQuery = input.value;
    const position = input.selectionStart;
    paintAllApps();
    const next = viewEl.querySelector('#apps-q');
    if (next) {
      next.focus();
      next.setSelectionRange(position, position);
    }
  });
  viewEl.querySelectorAll('[data-filter-apps]').forEach((node) =>
    node.addEventListener('click', () => {
      appsFilter = node.dataset.filterApps;
      paintAllApps();
    })
  );
  viewEl.querySelectorAll('[data-open-app]').forEach((node) => wireTileOpen(node));
  wirePinButtons(viewEl);
  viewEl.querySelector('[data-apps-store]')?.addEventListener('click', () => go('store'));
  viewEl.querySelectorAll('[data-planned]').forEach((node) => node.addEventListener('click', () => go('store')));

  if (state.user?.role === 'admin' && !catalogue) {
    api('/api/admin/store')
      .then((data) => {
        const seen = new Set();
        const rows = [];
        for (const registry of data.registries || []) {
          for (const app of registry.apps || []) {
            if (seen.has(app.id) || app.installed) continue;
            seen.add(app.id);
            rows.push({ ...app, category: app.category || registry.name });
          }
        }
        catalogue = rows;
        if (ui.app === 'apps') paintAllApps();
      })
      .catch(() => {
        catalogue = [];
      });
  }
}

/* --------------------------------- lock ---------------------------------- */

function touchActivity() {
  const now = Date.now();
  lastActivity = now;
  if (now - lastTouch < 4000) return;
  lastTouch = now;
  try {
    localStorage.setItem(LOCK_ACTIVITY, String(now));
  } catch {
    /* private mode */
  }
}

function idleCheck() {
  if (lockEl || !state.user) return;
  let shared = lastActivity;
  try {
    shared = Math.max(shared, Number(localStorage.getItem(LOCK_ACTIVITY)) || 0);
  } catch {
    /* private mode */
  }
  if (Date.now() - shared >= lockMinutes() * 60_000) lockScreen();
}

function rememberLock(on) {
  try {
    if (on) localStorage.setItem(LOCK_STATE, '1');
    else localStorage.removeItem(LOCK_STATE);
  } catch {
    /* private mode */
  }
}

function lockScreen() {
  if (lockEl) return;
  closeOverlays();
  closeCody();
  /* The lock belongs to the session, not the page: writing it down means a
     reload shows the lock again instead of handing back the workspace. */
  rememberLock(true);
  const user = state.user || {};
  lockEl = document.createElement('div');
  lockEl.className = 'v27-lock';
  lockEl.setAttribute('role', 'dialog');
  lockEl.setAttribute('aria-modal', 'true');
  lockEl.setAttribute('aria-label', 'Locked');
  lockEl.innerHTML = `<form class="v27-lock-card" id="v27-lock-form" autocomplete="off">
      <div class="v27-lock-avatar">${esc(initialsOf(user))}</div>
      <h2>Locked</h2>
      <p>${esc(user.name || user.username || 'Signed in')} · re-enter your password. Sessions lock after ${lockMinutes()} minutes, in any tab.</p>
      <input id="v27-lock-pass" type="password" placeholder="Password" autocomplete="current-password" required />
      <input id="v27-lock-totp" placeholder="6-digit code" inputmode="numeric" autocomplete="one-time-code" hidden />
      <div class="v27-lock-err" id="v27-lock-err" role="alert"></div>
      <button class="v27-btn primary" type="submit"><i class="ri-lock-unlock-line"></i> Unlock</button>
      <button class="v27-btn quiet" type="button" data-lock-signout>Sign out</button>
      <p class="v27-lock-hint">The lock is a re-authentication, not a curtain: the server checks your password again.</p>
    </form>`;
  document.body.appendChild(lockEl);
  const input = lockEl.querySelector('#v27-lock-pass');
  setTimeout(() => input.focus(), 60);
  lockEl.querySelector('[data-lock-signout]')?.addEventListener('click', signOut);
  lockEl.querySelector('#v27-lock-form')?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const error = lockEl.querySelector('#v27-lock-err');
    const button = event.target.querySelector('button[type=submit]');
    error.textContent = '';
    button.disabled = true;
    try {
      const body = { username: user.username, password: input.value };
      const totp = lockEl.querySelector('#v27-lock-totp');
      if (totp && !totp.hidden && totp.value.trim()) body.totp = totp.value.trim();
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        credentials: 'same-origin',
        cache: 'no-store',
        headers: { 'Content-Type': 'application/json', accept: 'application/json' },
        body: JSON.stringify(body)
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        const failure = new Error(payload?.error || (response.status === 401 ? 'Wrong password' : 'Could not unlock'));
        failure.code = payload?.code || '';
        throw failure;
      }
      lockEl.remove();
      lockEl = null;
      rememberLock(false);
      touchActivity();
      toast('Unlocked');
    } catch (err) {
      if (/code|totp|two-factor/i.test(err.message || '')) {
        const totp = lockEl?.querySelector('#v27-lock-totp');
        if (totp) {
          totp.hidden = false;
          totp.focus();
        }
      }
      error.textContent = err.message || 'Could not unlock';
      input.select();
    } finally {
      button.disabled = false;
    }
  });
}

/** On boot, honour a lock from before the reload and the stored idle clock. */
function bootLock() {
  let locked = false;
  let shared = 0;
  try {
    locked = localStorage.getItem(LOCK_STATE) === '1';
    shared = Number(localStorage.getItem(LOCK_ACTIVITY)) || 0;
  } catch {
    /* private mode */
  }
  const stale = shared > 0 && Date.now() - shared >= lockMinutes() * 60_000;
  if (locked || stale) {
    lastActivity = shared;
    lockScreen();
    return;
  }
  touchActivity();
}

function watchIdle() {
  ['pointerdown', 'keydown', 'wheel', 'touchstart', 'pointermove'].forEach((name) =>
    window.addEventListener(name, touchActivity, { passive: true, capture: true })
  );
  pollTimer = window.setInterval(idleCheck, 5000);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      touchActivity();
      idleCheck();
    }
  });
  window.addEventListener('storage', (event) => {
    if (event.key === LOCK_STATE) {
      if (event.newValue === '1') lockScreen();
      return;
    }
    if (event.key !== LOCK_ACTIVITY) return;
    const value = Number(event.newValue);
    if (Number.isFinite(value) && value > lastActivity) lastActivity = value;
  });
}

/* ------------------------------- sign out -------------------------------- */

async function signOut() {
  try {
    await api('/api/auth/logout', { method: 'POST' });
  } catch {
    /* the session is going away either way */
  }
  state.user = null;
  state.tabs = [];
  state.active = null;
  lockEl?.remove();
  lockEl = null;
  rememberLock(false);
  window.clearInterval(pollTimer);
  try {
    sessionStorage.removeItem('cc:lastRoute');
  } catch {
    /* private mode */
  }
  renderLogin(rootEl, start);
}

/* --------------------------------- shell --------------------------------- */

function shellMarkup() {
  const user = state.user || {};
  const logo = state.branding?.logo || '/brand/mark.webp';
  const dockApps = topApps.length ? topApps : TOP_DEFAULT;
  return `<div class="v27" id="v27">
    <aside class="v27-side" aria-label="App navigation">
      <div class="v27-side-head">
        <button class="v27-side-toggle" id="v27-collapse" title="Toggle sidebar" aria-label="Toggle sidebar"><i class="ri-menu-fold-line"></i></button>
        <span class="v27-side-label">Menu</span>
      </div>
      <div class="v27-railhost" id="v27-railhost"></div>
      <nav class="v27-nav" id="v27-nav" aria-label="This app"></nav>
      <div class="v27-side-foot" id="v27-foot"></div>
    </aside>
    <div class="v27-main">
      <div class="v27-topzone" id="v27-topzone" aria-hidden="true"></div>
      <header class="v27-top" id="v27-top">
        <button class="v27-iconbtn v27-menu-btn" id="v27-menu-btn" aria-label="Open navigation" title="Navigation"><i class="ri-menu-line"></i></button>
        <div class="v27-brand">
          <button class="v27-grid-btn" id="v27-mark" aria-label="${esc(state.server?.name || 'CoolCloud')} apps" aria-haspopup="dialog"><i class="ri-apps-2-fill"></i></button>
          <span class="v27-brand-div" aria-hidden="true"></span>
          <button class="v27-logo" id="v27-home-logo" type="button" title="Hello — start page" aria-label="Hello — go to the start page"><img src="${esc(logo)}" alt="" width="22" height="22" /></button>
        </div>
        <div class="v27-dock" id="v27-dock">
          ${dockApps.map((id) => `<button class="v27-dock-item" data-dock="${esc(id)}" title="${esc(topLabel(id))}" aria-label="${esc(topLabel(id))}"><i class="${esc(iconFor(id))}"></i></button>`).join('')}
          <button class="v27-dock-item v27-dock-edit" id="v27-dock-edit" title="Edit top bar" aria-label="Edit top bar"><i class="ri-equalizer-line"></i></button>
        </div>
        <div class="v27-actions">
          <label class="v27-search" title="Search">
            <i class="ri-search-line"></i>
            <input id="v27-search-input" placeholder="Search files, mail, people…" autocomplete="off" aria-label="Search CoolCloud" />
            <span class="v27-kbd">Ctrl K</span>
          </label>
          <button class="v27-iconbtn" id="v27-plus" title="Create" aria-label="Create"><i class="ri-add-line"></i></button>
          <button class="v27-iconbtn" id="v27-theme" title="Toggle theme" aria-label="Toggle theme"><i class="ri-moon-line"></i></button>
          <span id="v27-cody-slot"></span>
          <button class="v27-iconbtn" id="v27-bell" title="Activity" aria-label="Activity">
            <i class="ri-notification-3-line"></i>
            <span class="dot hidden" id="v27-bell-dot">0</span>
          </button>
          <button class="v27-avatar" id="v27-avatar" title="Account settings" aria-label="Account settings">${esc(initialsOf(user))}</button>
        </div>
      </header>
      <main class="content v27-view" id="v27-view"></main>
    </div>
  </div>`;
}

function paintCodyButton() {
  const slot = document.getElementById('v27-cody-slot');
  if (!slot) return;
  slot.innerHTML = `<button class="v27-cody-btn" id="v27-cody" title="Cody — one assistant for the whole workspace" aria-label="Cody"><span class="v27-cody-disc"><i class="ri-sparkling-2-fill"></i></span><span class="v27-cody-label">Cody</span></button>`;
  document.getElementById('v27-cody')?.addEventListener('click', toggleCody);
}

function wireShell() {
  document.getElementById('v27-mark')?.addEventListener('click', openAppMenu);
  document.getElementById('v27-home-logo')?.addEventListener('click', () => go('home'));
  document.querySelectorAll('[data-dock]').forEach((node) => node.addEventListener('click', () => openDockApp(node.dataset.dock)));
  document.getElementById('v27-dock-edit')?.addEventListener('click', openTopbarEditor);
  document.querySelectorAll('[data-bottom]').forEach((node) => node.addEventListener('click', () => {
    const id = node.dataset.bottom;
    if (id === 'me') go('me');
    else if (id === 'setup') go('setup');
    else if (id === 'admin') go('admin');
  }));
  document.getElementById('v27-avatar')?.addEventListener('click', openAccount);
  document.getElementById('v27-bell')?.addEventListener('click', openNotifications);
  document.getElementById('v27-menu-btn')?.addEventListener('click', (event) => {
    event.stopPropagation();
    document.getElementById('v27')?.classList.toggle('mobile-nav');
  });

  // plus menu
  document.getElementById('v27-plus')?.addEventListener('click', (event) => {
    event.stopPropagation();
    openPlusMenu();
  });
  // theme toggle
  const themeBtn = document.getElementById('v27-theme');
  const applyThemeIcon = () => {
    const dark = (document.documentElement.dataset.theme || 'light') === 'dark';
    if (themeBtn) themeBtn.innerHTML = `<i class="${dark ? 'ri-sun-line' : 'ri-moon-line'}"></i>`;
  };
  applyThemeIcon();
  themeBtn?.addEventListener('click', () => {
    const dark = (document.documentElement.dataset.theme || 'light') === 'dark';
    applyTheme(dark ? 'light' : 'dark');
    applyThemeIcon();
    showTop();
  });
  window.addEventListener('cc:theme', applyThemeIcon);

  /* Narrow screens get the sidebar as an overlay, so the same control opens
     the sheet there instead of shrinking an already narrow column. */
  document.getElementById('v27-collapse')?.addEventListener('click', () => {
    const shell = document.getElementById('v27');
    if (window.innerWidth <= 640) {
      shell.classList.toggle('mobile-nav');
      return;
    }
    const rail = !shell.classList.contains('rail');
    shell.classList.toggle('rail', rail);
    try {
      localStorage.setItem(RAIL_KEY, rail ? '1' : '0');
    } catch {
      /* private mode */
    }
  });
  viewEl?.addEventListener('pointerdown', () => {
    if (window.innerWidth <= 640) document.getElementById('v27')?.classList.remove('mobile-nav');
  });

  const search = document.getElementById('v27-search-input');
  const submitSearch = () => {
    const query = String(search.value || '').trim();
    go(query ? `search?q=${encodeURIComponent(query)}` : 'search');
  };
  search?.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      submitSearch();
    }
  });
  search?.addEventListener('click', () => {
    if (window.innerWidth <= 900) go('search');
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeOverlays();
      closeCody();
      return;
    }
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      showTop();
      search?.focus();
    }
  });

  window.addEventListener('click', (event) => {
    const cody = event.target.closest('#v27-cody');
    if (cody) toggleCody();
  });

  wireAutohide();
}

/* --------------------------------- boot ---------------------------------- */

function start(session) {
  state.user = session.user;
  const all = session.apps || [];
  state.allApps = all;
  state.apps = all.filter((app) => app.type !== 'widget');
  state.widgets = all.filter((app) => app.type === 'widget');
  state.server = session.server || {};
  applyBranding(state.server.branding, state.server.name);
  applyUserPrefs(session.user);
  pinned = loadPins();
  topApps = loadTopApps();

  rootEl = document.getElementById('root');
  rootEl.innerHTML = shellMarkup();
  viewEl = document.getElementById('v27-view');

  try {
    if (localStorage.getItem(RAIL_KEY) === '1') document.getElementById('v27')?.classList.add('rail');
  } catch {
    /* private mode */
  }

  renderSidebar();
  renderCrumbs();
  paintPins();
  paintCodyButton();
  wireShell();
  watchIdle();
  bootLock();
  window.addEventListener('cc-lock', () => lockScreen());
  refreshBadge();
  loadCody().then(paintCodyButton);

  setShellHost({
    openTab: (route) => {
      go(route);
      return 'v27';
    },
    openActivity: openNotifications
  });

  let initial = 'home';
  try {
    initial = decodeURIComponent(location.hash.replace(/^#\/?/, '')) || sessionStorage.getItem('cc:lastRoute') || 'home';
  } catch {
    initial = 'home';
  }
  go(initial === 'store' ? 'apps' : initial, { replace: true });

  if (!setupComplete() && !sessionStorage.getItem('cc:v27:setup-offer')) {
    try {
      sessionStorage.setItem('cc:v27:setup-offer', '1');
    } catch {
      /* private mode */
    }
    setTimeout(() => toast('Setup guide is ready in the sidebar'), 900);
  }
}

async function boot() {
  applyTheme(readTheme());
  rootEl = document.getElementById('root');
  window.addEventListener('cc:unauthorized', () => {
    if (rootEl) renderLogin(rootEl, start);
  });
  window.addEventListener('hashchange', () => {
    const route = decodeURIComponent(location.hash.replace(/^#\/?/, ''));
    if (route && state.user) go(route, { replace: true });
  });
  ['pointerdown', 'keydown'].forEach((name) => window.addEventListener(name, () => {}, { once: true }));
  try {
    const identity = await api('/api/branding');
    state.server = {
      name: identity.name,
      organization: identity.organization || {},
      website: identity.website,
      edition: identity.edition,
      release: identity.release || '',
      sso: identity.sso || {}
    };
    applyBranding(identity.branding, identity.name);
    applyDefaultWallpaper();
  } catch {
    /* an older server still works */
  }
  try {
    const session = await api('/api/auth/session');
    start(session);
  } catch {
    renderLogin(rootEl, start);
  }
}

boot().catch((err) => {
  console.error(err);
  const root = document.getElementById('root');
  if (root) {
    root.innerHTML = `<div class="empty" style="min-height:100vh"><i class="ri-error-warning-line"></i><p>CoolCloud 27 could not start: ${String(
      err.message || err
    ).replace(/</g, '&lt;')}</p></div>`;
  }
});
