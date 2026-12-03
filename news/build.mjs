/**
 * CC NEWS build.
 *
 *   node news/build.mjs
 *
 * Writes the static site next to this file. The output is what GitHub Pages
 * publishes, so no build step runs on the server: commit the generated HTML.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const APPS = JSON.parse(fs.readFileSync(path.join(here, 'data/apps.json'), 'utf8'));
const UPDATED = '3 December 2026';
const REPO = 'https://github.com/openhcat/CoolCloud-Community';
const SITE = 'https://openhcat.github.io/CoolCloud-Community/';
const SITE_NAME = 'CC NEWS';
const PUBLISHED_ISO = '2026-12-03';
const abs = (file) => new URL(file, SITE).href;
const PUBLISHER = { '@type': 'Organization', name: 'CoolCloud', url: REPO };
const isoDate = (label) => {
  const parsed = new Date(`${label} UTC`);
  return Number.isNaN(parsed.getTime()) ? PUBLISHED_ISO : parsed.toISOString().slice(0, 10);
};

/* ------------------------------------------------------------------ data -- */

const BENCH = {
  Files: {
    leaders: ['Google Drive', 'Dropbox', 'SharePoint'],
    strength: 'Shared drives, version history, link permissions with expiry, instant previews, content search.',
    complaint: 'Storage pricing, sharing links that quietly stay public, and admin consoles nobody understands.',
    target: 'Local-first storage, links that expire by default, and a share page that says in one sentence who can do what.'
  },
  Customers: {
    leaders: ['Salesforce', 'Zendesk', 'Intercom'],
    strength: 'Pipeline and accounts, SLA timers, macros, CSAT, omnichannel inboxes, workflow automation.',
    complaint: 'Salesforce is expensive and slow to set up; Zendesk pricing climbs per agent; both need a consultant.',
    target: 'The Salesforce objects (lead, account, contact, opportunity) with none of the setup, plus support SLAs and CSAT in the same database.'
  },
  Media: {
    leaders: ['Plex', 'Jellyfin', 'Letterboxd'],
    strength: 'Metadata, ratings, watch history, playlists, recommendations, sharing with the household.',
    complaint: 'Closed libraries, ads and telemetry, and recommendations that ignore what you actually own.',
    target: 'One library across films, music, books and games, recommendations that only use your own shelf.'
  },
  'Personal & home': {
    leaders: ['Notion', 'Google Keep', 'Cozi'],
    strength: 'Templates, reminders, shared lists, quick entry from a phone.',
    complaint: 'Notion is a blank page that becomes a mess; Keep has no structure; Cozi is a silo.',
    target: 'Structured household records with recurring dates, receipts and a shared calendar that already exists here.'
  },
  'Community & groups': {
    leaders: ['Eventbrite', 'Meetup', 'Nextdoor'],
    strength: 'RSVPs, ticketing, volunteer shifts, member directories, local announcements.',
    complaint: 'Ticket fees, visibility paywalls, and data you cannot export.',
    target: 'Free RSVPs and rosters, dues tracking, and every record exportable as CSV.'
  },
  'Business operations': {
    leaders: ['SafetyCulture', 'Monday.com', 'Jira'],
    strength: 'Checklists, inspections with evidence, corrective actions, audit trails.',
    complaint: 'Per-seat pricing for what is a form and a photo, and reports locked behind a plan.',
    target: 'Inspection runs with evidence, assigned corrective actions and a printable audit trail.'
  },
  'Self-hosting': {
    leaders: ['Uptime Kuma', 'Portainer', 'Home Assistant'],
    strength: 'Service inventory, reachability checks, change logs, alerting.',
    complaint: 'Tools that watch but do not record why something changed, or split across five dashboards.',
    target: 'Inventory, checks, changes and backup proof in one place, with Cody able to read the trail.'
  }
};

/** Per-app revamp: wave, the specific upgrade, optional benchmark override. */
/** Batch 1 of ten: the five apps exercised end to end with the power layer. */
const BATCH1 = new Set(['file-hub', 'secure-sharing', 'support-portal', 'service-dashboard', 'quality-checks']);

/** Batch 2: the support stack, with signals and per-app KPIs. */
const BATCH2 = new Set(['help-center', 'feedback-board', 'status-page', 'resource-booking', 'backup-checklist']);

/** Batch 3: documents that review themselves. */
const BATCH3 = new Set(['version-compare', 'pdf-tools', 'templates-library', 'media-library', 'file-activity']);

/** Batch 4: the membership layer. */
const BATCH4 = new Set(['customer-training', 'customer-community', 'surveys', 'volunteer-coordinator', 'club-hub']);

/** Batch 5: community operations. */
const BATCH5 = new Set(['event-operations', 'neighborhood-requests', 'nonprofit-ops', 'home-inventory', 'home-maintenance']);

const PLAN = {
  'file-hub': { w: 1, f: 'Unified index with saved sources, per-source health and a quick "open in" for Collabora and drives.' },
  'pdf-tools': { w: 3, f: 'Background job queue with retry, page thumbnails and a before/after diff of the output.' },
  'version-compare': { w: 3, f: 'Side-by-side and inline diff, reviewers per change, and an accepted/rejected audit trail.' },
  'media-library': { w: 3, f: 'Renditions, alt text and licence fields, plus usage search across documents.' },
  'secure-sharing': { w: 1, f: 'Expiry and download limits by default, access log per link and one-click revoke everywhere.' },
  'templates-library': { w: 3, f: 'Versioned templates, an approval state, and usage counters so stale ones can be retired.' },
  'backup-restore': { w: 2, f: 'Recovery drills with pass/fail history, RPO/RTO targets and restore-in-place.' },
  'file-activity': { w: 2, f: 'Filter by person, file and event, export the trail, and pin an investigation to a case.' },
  'help-center': { w: 1, f: 'Public articles with review dates, search analytics and a "was this useful" signal per article.' },
  'support-portal': { w: 1, f: 'SLA timers, priority queues, macros, CSAT on close and a customer-visible timeline.' },
  'feedback-board': { w: 1, f: 'Vote weighting by account size, duplicate merge, and a public roadmap status per idea.' },
  'customer-training': { w: 4, f: 'Course paths, quizzes with pass marks, certificates and expiry reminders.' },
  'customer-community': { w: 4, f: 'Spaces by product, moderation queue, accepted answers and digest emails.' },
  'status-page': { w: 1, f: 'Component health, incident templates, scheduled maintenance and subscriber notices.' },
  surveys: { w: 2, f: 'Question banks, NPS/CSAT scoring, response funnels and account-level rollups.' },
  'personal-media': { w: 5, f: 'Import from Plex/Jellyfin, merged watch history and a single rating scale.' },
  watchlist: { w: 5, f: 'Mood, runtime and company filters that only suggest what the household owns.' },
  'photos-memories': { w: 5, f: 'Timeline by event and person, favourites, and a share page with no account needed.' },
  'music-library': { w: 5, f: 'Playlists with rules, scrobbling import and a "rediscover" shelf based on ratings.' },
  'podcast-shelf': { w: 5, f: 'Queue across shows, playback speed memory and per-episode notes.' },
  'reading-library': { w: 5, f: 'Highlights per book, reading streaks and a "next up" shelf from saved articles.' },
  'game-library': { w: 5, f: 'Backlog by platform, playtime import and achievement summaries.' },
  'media-diary': { w: 5, f: 'One entry per day with rating, format and mood, plus a yearly recap.' },
  'family-media': { w: 5, f: 'Profiles with age gates, shared lists and recommendations per profile.' },
  'media-inbox': { w: 5, f: 'Share-target capture, link metadata fetch and one-tap sorting into a shelf.' },
  'service-directory': { w: 2, f: 'Purpose-based directory with reachability badges and deep links into each service.' },
  'home-inventory': { w: 4, f: 'Warranty and receipt attachments, replacement cost totals and service history per item.' },
  'home-maintenance': { w: 4, f: 'Recurring schedules with seasons, last-done proof and a due-soon queue.' },
  'household-chores': { w: 4, f: 'Rotation fairness, streaks and a shared "today" list for the household.' },
  'meal-planner': { w: 4, f: 'Week planner, pantry stock with low-stock alerts and a shopping list grouped by aisle.' },
  'personal-admin': { w: 4, f: 'Renewal calendar with lead times, document links and completion proof.' },
  'trip-organizer': { w: 4, f: 'Itinerary by day, bookings with references, packing list and shared cost split.' },
  'pet-care': { w: 4, f: 'Feeding and medication schedules, vet visits with records, and supply reorder dates.' },
  'vehicle-manager': { w: 4, f: 'Service intervals by mileage, document expiry and cost per year.' },
  'family-calendar': { w: 4, f: 'Shared events with per-person colours, school-term dates and task hand-offs.' },
  'emergency-info': { w: 4, f: 'Sealed household pack with contacts, instructions and a verified printout.' },
  'volunteer-coordinator': { w: 2, f: 'Shift rosters with availability, role requirements and a day-of check-in list.' },
  'club-hub': { w: 2, f: 'Membership renewals, dues status, announcements and a shared document shelf.' },
  'event-operations': { w: 2, f: 'Runbook by time, equipment and vendor checklists, and a live incident log for the day.' },
  'resource-booking': { w: 1, f: 'Availability calendar, approval rules and handover notes per booking.' },
  'neighborhood-requests': { w: 2, f: 'Report with photo and location, status the reporter can see, and category routing.' },
  'nonprofit-ops': { w: 2, f: 'Donor and grant pipeline, restricted funds and reporting deadlines with reminders.' },
  'quality-checks': { w: 1, f: 'Inspection runs with evidence, corrective actions assigned and a printable audit trail.' },
  'service-dashboard': { w: 1, f: 'Reachability checks with history, grouped by purpose, with a one-click open.' },
  'maintenance-calendar': { w: 2, f: 'Renewal dates for certificates and backups, lead-time reminders and owner per task.' },
  'backup-checklist': { w: 2, f: 'Per-service backup proof, last restore test and a "not protected" count that has to reach zero.' },
  'home-lab-changelog': { w: 2, f: 'Changes with rollback notes, linked services and a diff-style before/after.' },
  'home-lab-inventory': { w: 3, f: 'Servers, drives and network gear with warranty, serial and where-it-runs links.' },
  'service-request': { w: 3, f: 'Household reports with photo, priority and the fix recorded back on the asset.' },
  'automation-library': { w: 3, f: 'Automations with owner, trigger, last run and an enable/disable switch that is audited.' }
};

const CATEGORY_ORDER = ['Files', 'Customers', 'Business operations', 'Community & groups', 'Personal & home', 'Media', 'Self-hosting'];

const UPDATES = [
  {
    date: '2026-12-03',
    dateLabel: '3 December 2026',
    type: 'Feature',
    title: 'Batch 5: community operations, and separate cc26 and cc27 repositories',
    body: [
      'Five more apps now carry their own signals and KPIs: **Event operations** flags an event past its date that is still Planning or Ready, and spending above budget; **Neighborhood requests** flags an urgent report that is still unrouted, and a report past its response target; **Nonprofit operations** flags an overdue funder report, spending over the award and a program with no evidence location; **Home inventory** flags an overdue service interval and a warranty closing within 30 days; **Home maintenance** escalates an overdue safety task and warns when a task has no next date.',
      'The 26 client and the 27 beta are now also published as their own repositories: **cc26** carries the stable 2026 client, **cc27** carries the beta client, and **CoolCloud-SecureConnect** carries the desktop VPN client with its enrollment and PIN gate.',
      'Repository screenshots were regenerated from the running clients, and the README now links the version repositories and the SecureConnect client.',
      'No existing record changed shape; the new fields are optional and the five apps keep their old data.'
    ]
  },
  {
    date: '2026-12-03',
    dateLabel: '3 December 2026',
    type: 'Feature',
    title: 'Batch 4: the membership layer ships, and the 50 apps enter the repository',
    body: [
      'Five apps now carry their own signals and KPIs: **Training & certification** flags a certificate that has lapsed against its valid window and a certification with no pass mark; **Customer community** flags a space with no host and one that has gone silent for 30 days; **Customer surveys** flags a close date that passed, a closed survey with no responses and a response rate under 10%; **Volunteer coordinator** refuses to let a Scheduled or Checked-in record carry Pending or Expired checks; **Club hub** flags dues that expired and a member with no recorded communication consent.',
      'The suite is no longer an instance-only folder. `web/js/apps/suite.js`, the fifty configs in `web/js/apps/suite-phase1/` and `server/api/suite.js` are tracked in the repository, registered in `web/js/shell.js` and `server/index.js`, and guarded by `node scripts/check-suite.mjs`, which fails if the suite and `news/data/apps.json` disagree or an app loses its pair of hooks.',
      'CC NEWS now ships `sitemap.xml` and `robots.txt`, canonical URLs, Open Graph and Twitter cards, and NewsArticle structured data for every article, all generated by `node news/build.mjs` so a new article cannot ship invisible.',
      'No record format, account or file changed. Existing records keep their fields; the five apps only add optional fields and display hooks.'
    ]
  },
  {
    date: '2026-12-03',
    dateLabel: '3 December 2026',
    type: 'Security',
    title: 'Security update: keep a self-hosted instance out of search results',
    body: [
      'New: `/api/*` and the public status page at `/status` now send `X-Robots-Tag: noindex, nofollow`. A self-hosted instance is not a public publication, and an API path or a status page that ends up in an index tells the world what software is running and when it was last unhealthy.',
      'The public status page still works for customers and still sends `Cache-Control: no-store` and `Referrer-Policy: no-referrer`; only crawler indexing changes.',
      'Verified on the wire with `curl -I`: the header appears on `/api/...` and `/status`, and neither `/` nor `/v27/` gains it, so a site an administrator does publish stays indexable.',
      'No account, app or file data changed.'
    ]
  },
  {
    date: '2026-12-03',
    dateLabel: '3 December 2026',
    type: 'Security',
    title: 'Security update: frame and form lockdown, and an ad-tracking opt-out',
    body: [
      'New: every response now carries `Content-Security-Policy: frame-ancestors \'self\'; base-uri \'self\'; object-src \'none\'; form-action \'self\'`. Only CoolCloud itself can frame a page, an injected `<base>` tag can no longer re-point relative scripts, plugin objects are refused, and a form cannot post credentials to another origin.',
      '`script-src` and `style-src` are deliberately not restricted yet: both clients use inline handlers and styles, so a nonce-based policy is the next step rather than a half-policy that breaks the app.',
      'New: `Permissions-Policy` now also sends `browsing-topics=(), interest-cohort=(), display-capture=()`, so the browser exposes no Topics or cohort signal to this origin and screen capture cannot start without an explicit call.',
      'Verified on the wire with `curl -I`: the headers appear on `/`, `/v27/`, `/26/` and API responses, and `X-Frame-Options: SAMEORIGIN` still covers older browsers.',
      'No account data, app or file format changed.'
    ]
  },
  {
    date: '2026-12-03',
    dateLabel: '3 December 2026',
    type: 'Feature',
    title: 'Batch 3: documents that review themselves',
    body: [
      'Version comparison now records a named reviewer, line counts and a decision deadline: the card says when a high-risk change is sitting with no decision, and the KPIs count pending documents, high-risk contracts and the net line change.',
      'PDF tools records attempts and the size before and after compression: a job that failed twice needs a person, and compression that made the file bigger is a warning rather than a success.',
      'Templates library tracks approval, usage and the next review date: a stale template stays visible but is flagged, and a template approved without a named approver gets called out.',
      'Media library now has alt text, renditions and a licence end date: an expired or unknown licence is blocked on the card before it reaches a campaign.',
      'File activity gains severity and a case reference: suspicious activity that nobody has reviewed is the loudest signal in the batch, and external shares without a case are nudged into one.',
      'Backup checklist counts a service as Protected only when its restore was actually proven: a backup marked Protected but never restored is counted once, as Unproven.',
      'Read the batch article: [Documents that review themselves](article-documents-review-themselves.html).'
    ]
  },
  {
    date: '2026-12-03',
    dateLabel: '3 December 2026',
    type: 'Security',
    title: 'Security update: resource policy, cross-domain policy and TLS-aware cookies',
    body: [
      'New: every response now sends `Cross-Origin-Resource-Policy: same-origin` and `X-Permitted-Cross-Domain-Policies: none`, so no other origin can embed or fetch workspace responses and legacy plugins get no cross-domain policy file.',
      'Session cookies are now marked `Secure` when the server itself is serving TLS, not only when a proxy reported `X-Forwarded-Proto: https` — a direct-TLS deployment can no longer issue a cookie without the flag.',
      'Unchanged and re-verified: `HttpOnly`, `SameSite=Strict`, `Cache-Control: no-store` on API responses, origin checks on every mutation, and per-address sign-in throttling.',
      'No account data, app or file format changed.'
    ]
  },
  {
    date: '2026-12-03',
    dateLabel: '3 December 2026',
    type: 'Feature',
    title: 'Batch 2: the support stack gets signals and real numbers',
    body: [
      'Help center, Feedback board, Service status page, Resource booking and Backup checklist now carry per-app `signal` and `kpis` hooks: an overdue article review, a critical unplanned request, a published outage, a double booking and a restore that has never been tested all show on the card itself.',
      'The KPI panel is per app: published and needing review for the help center, votes and shipped for feedback, components and incidents for status, conflicts for bookings, and unproven restores for backups.',
      'Read the batch article: [The support stack without the per-seat tax](article-support-stack.html).'
    ]
  },
  {
    date: '2026-12-03',
    dateLabel: '3 December 2026',
    type: 'Security',
    title: 'Security update: stricter responses, safer sessions, clearer policy',
    body: [
      'New: every response now sends `Permissions-Policy` (camera and microphone only for this origin, no geolocation, payment or USB) and `Cross-Origin-Opener-Policy: same-origin`, and `Strict-Transport-Security` whenever the request arrived over HTTPS.',
      'Verified on the wire: `/api` responses are `Cache-Control: no-store`, so a shared or kiosk browser cannot replay another account\'s data from disk.',
      'Verified on the wire: session cookies are `HttpOnly`, `SameSite=Strict`, and `Secure` whenever the request came over HTTPS.',
      'Verified on the server: repeated failed sign-ins are counted per address and the address is locked for the configured window before the password is checked.',
      'No account data, app or file format changed in this update.'
    ]
  },
  {
    date: '2026-12-03',
    dateLabel: '3 December 2026',
    type: 'Feature',
    title: 'Batch 1: the power layer lands in the 50 Phase 1 apps',
    body: [
      'Every Phase 1 app now has a sort control (newest, needs attention first, A–Z), a persisted status filter and a **CSV export** of exactly what is on screen — the export people usually have to pay a plan upgrade for.',
      'Quick keys: `n` for a new record, `/` focuses the filter, `e` exports, `p` opens the playbook. They are ignored while typing or while a dialog is open.',
      'Batch 1 covers Central file hub, Secure sharing, Support portal, Service dashboard and Quality checks; the surface they share is the one all fifty apps use, so the layer arrives everywhere at once.',
      'Next updates deepen five apps each: parity features first, then the benchmark row on the tracker is marked shipped.'
    ]
  },
  {
    date: '2026-12-03',
    dateLabel: '3 December 2026',
    type: 'Feature',
    title: 'CoolCloud 27 beta is open, with a banner and an admin card in 26',
    body: [
      'CoolCloud 27 runs at `/v27/`: eight app spaces, a docked sidebar that never moves, an autohiding topbar, an app menu behind the logo, All apps with pinning, and Cody.',
      'The 26 workspace now shows a dismissible beta banner above the content, and Admin → CoolCloud 27 explains the beta and can show or hide that banner on the current browser.',
      '26 stays the default client at `/`; `/26/` also serves it. Switching back from 27 is one click in the account menu.',
      'The service worker is `cc-v53` and caches both shells.'
    ]
  },
  {
    date: '2026-12-03',
    dateLabel: '3 December 2026',
    type: 'Fix',
    title: 'Fixes: the sidebar stopped moving, and the idle lock now works across tabs',
    body: [
      'Hovering the sidebar edge no longer pushes the page: the duplicate hover padding is gone and the rail is docked at 64px.',
      'The 15-minute idle lock uses a shared activity timestamp, checks while the tab is hidden, and locks the moment you return to a stale tab.',
      'The A shortcut and the spotlight overlay are removed; search is a normal app page reached from the sidebar, Ctrl K or the topbar.',
      'The in-app App Developer Terms gate is removed from the App Store publish tab.'
    ]
  },
  {
    date: '2026-12-03',
    dateLabel: '3 December 2026',
    type: 'Platform',
    title: 'CC NEWS is live, and the 50-app revamp program starts',
    body: [
      'This site is the home for guides, updates, the changelog and the plan through 2029.',
      'The revamp program covers the 50 Phase 1 apps, each benchmarked against the tools people actually compare them to — Salesforce, Zendesk, Google Drive, Plex, Eventbrite, Uptime Kuma and the rest.',
      'Every app gets the same power layer: saved views, CSV export everywhere, bulk actions, keyboard shortcuts and an audit trail Cody can read.'
    ]
  }
];

const ARTICLES = [
  {
    slug: 'support-stack',
    title: 'The support stack without the per-seat tax',
    kicker: 'Batch 2 · The support stack',
    date: '3 December 2026',
    summary:
      'Zendesk sells knowledge next to tickets, Canny bills every voter, Statuspage sells the page but not the monitoring. Five apps in this batch are built to close those gaps without a per-seat meter.',
    body: `
      <p>Support software is sold in pieces. A knowledge base here, a feedback board there, a status page that tells customers what is broken, a booking calendar for the things people share, and somewhere a spreadsheet proving the backups restore. Each piece is reasonable. Together they are five invoices, five data models and five places where a customer record can disagree with itself.</p>

      <h2>What the leaders actually charge for</h2>
      <p><strong>Knowledge.</strong> Zendesk keeps its knowledge product inside the service platform, so a team that only wants documentation pays for service infrastructure it does not use; that trade-off is the first thing reviewers mention (<a href="https://better-design.com/blog/knowledge-base-software" rel="noopener">Better Design, 2026</a>). What the product does well is the loop: article, ticket, agent reply, self-service deflection.</p>
      <p><strong>Feedback.</strong> Canny&rsquo;s portal is the reference: public boards, votes, statuses that notify everyone who voted, a public roadmap and a changelog in the same tool (<a href="https://canny.io/features/portal" rel="noopener">Canny</a>). It also prices by <em>tracked users</em> &mdash; everyone who posts, votes or comments &mdash; so the bill grows with the audience you were trying to listen to.</p>
      <p><strong>Status.</strong> Atlassian Statuspage is a communication layer: it does not monitor anything itself, and uptime checks, on-call and incident management are separate products or integrations (<a href="https://betterstack.com/community/comparisons/statuspage-vs-instatus/" rel="noopener">Better Stack, 2026</a>). Instatus bundles checks and on-call at a flat rate, which is why smaller teams keep switching.</p>
      <p><strong>Proof.</strong> Backup vendors have quietly agreed on the real feature: a restore test, not a backup job. AWS Backup schedules restore testing and validates the result, Veeam boots machines from backup in an isolated lab, and the checklists that security teams actually use rotate the sample, record RPO and RTO, and re-test the systems that failed (<a href="https://enterprisetechie.com/backup-restore-testing" rel="noopener">Enterprise Techie, 2026</a>, <a href="https://checkflow.io/templates/information-technology/backup-verification-checklist" rel="noopener">CheckFlow</a>).</p>

      <h2>What batch 2 ships</h2>
      <ul class="bullets">
        <li><strong>Help center</strong> &mdash; articles with type, product area, owner and a review date. Every card says out loud when a review is overdue; the KPIs count published, needing review and draft answers instead of four generic totals.</li>
        <li><strong>Feedback board</strong> &mdash; votes, impact, theme and a status that includes Shipped. A critical request that is still unplanned is flagged on the card, and the KPIs total votes, new, planned and shipped. No voter billing.</li>
        <li><strong>Service status page</strong> &mdash; components with state, audience, linked incident and the next customer update. A major outage is called a major outage on the card, and an overdue next-update is flagged before a customer notices.</li>
        <li><strong>Resource booking</strong> &mdash; rooms, tools, vehicles and community spaces. The card detects a double booking on the same resource and date, and the KPI panel counts conflicts so they get fixed before the day.</li>
        <li><strong>Backup checklist</strong> &mdash; per-service backup target, last backup and <em>last restore test</em>. Anything unproven for 90 days is flagged, and the register reports how many services have never been restored.</li>
      </ul>

      <h2>What they share</h2>
      <p>All five run on the same record surface as the other forty-five apps: sort, saved status filter, CSV export of exactly the filtered rows, quick keys, a playbook, and now two hooks &mdash; <code>signal</code> for what needs attention and <code>kpis</code> for the four numbers that matter to that app. That is the difference between fifty apps and fifty <em>useful</em> apps: each one has to know what is wrong with its own data.</p>

      <h2>What we deliberately do not do</h2>
      <p>No AI capture that reads your support inbox without asking, no per-voter pricing, no subscriber list rented to an email vendor, no monitoring agent phoning home. Cody can read a record &mdash; and asks Defender for permission every single time.</p>

      <h2>Sources</h2>
      <ul class="bullets tiny">
        <li><a href="https://better-design.com/blog/knowledge-base-software" rel="noopener">Better Design &mdash; knowledge base software compared (2026)</a></li>
        <li><a href="https://canny.io/features/portal" rel="noopener">Canny &mdash; customer feedback portal features</a></li>
        <li><a href="https://betterstack.com/community/comparisons/statuspage-vs-instatus/" rel="noopener">Better Stack &mdash; Statuspage vs Instatus (2026)</a></li>
        <li><a href="https://enterprisetechie.com/backup-restore-testing" rel="noopener">Enterprise Techie &mdash; backup restore testing checklist (2026)</a></li>
        <li><a href="https://checkflow.io/templates/information-technology/backup-verification-checklist" rel="noopener">CheckFlow &mdash; backup verification and restore test checklist</a></li>
      </ul>`
  },
  {
    slug: 'documents-review-themselves',
    title: 'Documents that review themselves',
    kicker: 'Batch 3 · Documents that review themselves',
    date: '3 December 2026',
    summary:
      'Document comparison, PDF jobs, template approval, asset rights and the file trail are sold as five separate products, each billed per seat. The work is one loop: a change, a decision, proof, and a record that outlives the meeting.',
    body: `
      <p>Every document that matters is reviewed at least once. A contract is redlined, a board pack is assembled from six PDFs, a proposal is built from an approved template, a campaign image is cleared for use, and someone later asks who shared the signed copy. Those are not five products. They are five moments in one loop, and most suites sell them separately because each one can carry its own per-seat price.</p>

      <h2>What the leaders actually charge for</h2>
      <p><strong>Comparison.</strong> Draftable sells Basic at US$129 per user per year and legal-grade Compare at US$261, with side-by-side review across 300+ formats, OCR for scanned PDFs, and &mdash; on the legal plan &mdash; a Departures Table and integrations into iManage, NetDocuments and SharePoint (<a href="https://www.draftable.com/pricing" rel="noopener">Draftable pricing</a>). The output is excellent. The unit is still a seat, and the Mac client is still listed as forthcoming on the same page.</p>
      <p><strong>Transformation.</strong> Adobe&rsquo;s online Compress PDF is &ldquo;available for free with limited use&rdquo; and accepts files up to 2 GB; unlimited and batch processing need a paid plan (<a href="https://helpx.adobe.com/acrobat/web/manage-cloud-storage/manage-adobe-cloud-files/file-size-storage-limitations.html" rel="noopener">Adobe</a>). Smallpdf&rsquo;s free tier caps daily downloads without publishing the number, with Pro around $9&ndash;12 a month and Team priced per user (<a href="https://techpresso.co/reviews/smallpdf-review" rel="noopener">Techpresso, 2026</a>). Nobody sells you the queue &mdash; only the operation.</p>
      <p><strong>Governance.</strong> Templafy is the clearest statement of the real problem: templates and assets update from one centrally managed library, compliance text is inserted automatically, and audit trails and version history are produced as a side effect of people using Word and PowerPoint normally (<a href="https://www.templafy.com/home/platform/document-compliance" rel="noopener">Templafy</a>). That is template governance, and it is enterprise-priced.</p>
      <p><strong>Rights and retrieval.</strong> Digital asset management is the most opaque market of the four. Bynder publishes no prices at all; reported contracts run from roughly $20,000 to $100,000+ a year, with a median near $41,000, professional services on top, and renewal escalations averaging 20&ndash;23% (<a href="https://baseline.is/guides/bynder-vs-brandfolder" rel="noopener">Baseline, 2026</a>). Brandfolder is reported around $500 a month at entry and a median near $25,000, still quoted rather than listed (<a href="https://brault.app/blog/digital-asset-management/bynder-vs-brandfolder" rel="noopener">Brault, 2026</a>).</p>

      <h2>The audit trail has an expiry date</h2>
      <p>The detail that decides most of these arguments is not a feature comparison. Google Workspace keeps Drive log events for <strong>six months</strong>, and its own documentation warns that not all activities are logged and that most Drive events are recorded only for files owned by users on supported editions (<a href="https://knowledge.workspace.google.com/admin/reports/drive-log-events" rel="noopener">Google Workspace Help</a>, <a href="https://knowledge.workspace.google.com/admin/reports/data-retention-and-lag-times" rel="noopener">retention table</a>). If the question is &ldquo;who shared this in March&rdquo; and it is now October, the tool that was supposed to know has already forgotten. A file trail you own is not a nicer audit log; it is the only one that survives the retention window.</p>

      <h2>What batch 3 ships</h2>
      <ul class="bullets">
        <li><strong>Version comparison</strong> &mdash; a named reviewer, line counts and a decision deadline. A high-risk change with no decision is flagged on the card; the KPIs count pending documents, high-risk contracts and the net line change, so the register can be read in ten seconds.</li>
        <li><strong>PDF tools</strong> &mdash; attempts and the size before and after. A job that failed twice says it needs a person, compression that made the file bigger is a warning, and the panel totals the megabytes actually reclaimed.</li>
        <li><strong>Templates library</strong> &mdash; approval, usage count and review date. A stale template stays visible but is flagged, and an &ldquo;approved&rdquo; template with no named approver is called out instead of being trusted by default.</li>
        <li><strong>Media library</strong> &mdash; alt text, renditions and a licence end date. An expired or unknown licence blocks on the card before the asset reaches a campaign, and a licence expiring inside thirty days is a warning, not a surprise.</li>
        <li><strong>File activity</strong> &mdash; severity and a case reference. Suspicious activity nobody has reviewed is the loudest signal in the batch; an external share without a case gets nudged into one, and closing a case is a visible outcome.</li>
      </ul>

      <h2>Why metadata beats the diff</h2>
      <p>A diff tells you what changed. It does not tell you whether anyone accepted it, whether the approver was allowed to, whether the template was current, or whether the image was still licensed when it shipped. Those are four small pieces of metadata, and together they let a document report its own state: <em>in review, high risk, decision due Friday, reviewer named, licence valid until June</em>. That sentence is what a reviewer actually needs, and it costs nothing to store next to the record.</p>
      <p>That is also the difference between an app with four counters and an app that knows what is wrong with its own data. The signal hook on each card is deliberately blunt: one sentence, one tone, one thing to do next.</p>

      <h2>What we deliberately do not do</h2>
      <p>No silent OCR of your contracts, no AI summary of a legal change that nobody signed off, no asset library that phones a CDN to check a licence, and no per-seat meter on the review queue. Records stay in your database, export as CSV, and the original file is never overwritten by an operation. Cody can read a record &mdash; and asks Defender for permission on every read.</p>

      <h2>Sources</h2>
      <ul class="bullets tiny">
        <li><a href="https://www.draftable.com/pricing" rel="noopener">Draftable &mdash; Compare pricing (Basic and Legal)</a></li>
        <li><a href="https://helpx.adobe.com/acrobat/web/manage-cloud-storage/manage-adobe-cloud-files/file-size-storage-limitations.html" rel="noopener">Adobe &mdash; Acrobat web file size and compress limits</a></li>
        <li><a href="https://techpresso.co/reviews/smallpdf-review" rel="noopener">Techpresso &mdash; Smallpdf review and 2026 pricing</a></li>
        <li><a href="https://baseline.is/guides/bynder-vs-brandfolder" rel="noopener">Baseline &mdash; Bynder vs Brandfolder contract data (2026)</a></li>
        <li><a href="https://brault.app/blog/digital-asset-management/bynder-vs-brandfolder" rel="noopener">Brault &mdash; Bynder vs Brandfolder, 2026</a></li>
        <li><a href="https://www.templafy.com/home/platform/document-compliance" rel="noopener">Templafy &mdash; document compliance and template governance</a></li>
        <li><a href="https://knowledge.workspace.google.com/admin/reports/drive-log-events" rel="noopener">Google Workspace Help &mdash; Drive log events and what is not logged</a></li>
        <li><a href="https://knowledge.workspace.google.com/admin/reports/data-retention-and-lag-times" rel="noopener">Google Workspace Help &mdash; data retention and lag times</a></li>
      </ul>`
  },
  {
    slug: 'membership-layer',
    title: 'The membership layer is billed by the member',
    kicker: 'Batch 4 · The membership layer',
    date: '3 December 2026',
    summary:
      'Community platforms charge for the team, clubs charge for every member, volunteer tools charge for every profile. Five apps in this batch take the member list back to the organisation that owns it.',
    body: `
      <p>Five apps in this batch look unrelated: training, a customer community, surveys, a volunteer roster and a club membership register. They are the same shape. Each one is a list of people the organisation is responsible for, and each one is sold by a vendor whose price depends on how long that list gets.</p>

      <h2>The community plans</h2>
      <p><strong>Discourse</strong> is the clearest version of the model: Pro is $100 a month and Business is $500, both with unlimited members, and what changes is the number of staff seats (5 to 15) and the plugins (<a href="https://www.discourse.org/pricing" rel="noopener">Discourse pricing</a>). The member is free; the team is not. <strong>Circle</strong> publishes $89, $199 and $419 a month billed annually, unlimited members on every plan, with a 2% transaction fee on Professional and 1% above it (<a href="https://flat.social/blog/best-online-community-platforms" rel="noopener">Flat, November 2026</a>). <strong>Mighty Networks</strong> sits within $10 of it on the first three tiers: $79, $209 and $419, with a 2% revenue share on Starter falling to 1% and then 0.5% (<a href="https://www.mightynetworks.com/pricing" rel="noopener">Mighty pricing</a>).</p>
      <p>That is a reasonable business. It is also a business where the platform takes a cut of every membership you sell, and where the cheapest way to grow the team is to stop growing the team. A club that adds a second moderator is choosing between a plan upgrade and a shared login.</p>

      <h2>Courses ride inside the community bill</h2>
      <p>Training used to be a separate purchase. Now courses, events and live sessions are checkboxes inside the community plan: Circle and Mighty both include courses on every tier, and the limits land on admins, spaces and livestream attendees rather than on learners (<a href="https://www.mightynetworks.com/pricing" rel="noopener">Mighty pricing</a>, <a href="https://aitoolsforme.com/compare/circle-vs-mighty-networks/" rel="noopener">AI Tools For Me, 2026</a>). The learner is not metered. The certificate, the pass mark and the renewal date usually are not modelled at all, which is why a course can be &ldquo;live&rdquo; for two years after the product it teaches has changed.</p>

      <h2>Clubs: growth is the invoice</h2>
      <p><strong>ClubExpress</strong> prices per active primary member: 42 cents a month up to 200 members, 38 cents for 201&ndash;300, 34 cents for 301&ndash;500, with 20 cents for each secondary member and a $24 minimum monthly hosting fee (<a href="https://www.clubexpress.com/pricing" rel="noopener">ClubExpress pricing</a>). <strong>WildApricot</strong> prices by contact band instead: $66 a month for 100 contacts, $59.40 on annual prepayment, rising with the contact count (<a href="https://www.wildapricot.com/pricing" rel="noopener">WildApricot pricing</a>). Both are honest about the trade. Both make a successful membership drive into a bigger bill, and the band model makes a dormant contact as expensive as an active one.</p>

      <h2>Volunteers are priced as profiles</h2>
      <p>Volunteer management is the least transparent corner. <strong>Better Impact</strong> publishes no price and charges by volunteer count, counting accepted and inactive profiles but not applicants, in-process or archived ones (<a href="https://www.betterimpact.com/features" rel="noopener">Better Impact features and FAQ</a>). <strong>SignUpGenius</strong> publishes Silver at $8.99, Gold at $22.49 and Platinum at $44.99 a month billed annually, takes 5% plus 50 cents on paid sign-ups, and its free plan carries ads (<a href="https://getzelos.com/signupgenius-betterimpact" rel="noopener">Zelos comparison, 2026</a>). <strong>Volgistics</strong> starts at $9 a month for 50 volunteers and reaches $40 for 1,000; <strong>VolunteerHub</strong> starts around $143 a month billed annually plus a setup fee (<a href="https://donewithember.com/resources/volunteer-management-software-pricing" rel="noopener">Ember, 17 vendors priced, October 2026</a>). The roster is the billing unit, so a coordinator has a reason not to record the volunteer who helped once.</p>

      <h2>Surveys: a 10% return is normal</h2>
      <p>The survey vendors are not the problem; the arithmetic is. Across 4,332 surveys from 460 companies the median response rate was 9.98%, with a lower quartile of 3.75% and an upper quartile of 21.69% (<a href="https://survicate.com/reports/survey-response-rate-benchmarks" rel="noopener">Survicate benchmark report, 2025</a>). SaaS sits at 7.74% in the same dataset. So a survey that reaches 300 customers can expect roughly 23 replies. A team that reads a 23-person sample as the voice of the customer, and does not record how many people were asked, is not measuring anything.</p>
      <p>NPS benchmarks are worse, because publishers disagree: Survicate puts the all-sector median at 45 with SaaS at 33 (<a href="https://survicate.com/nps-benchmarks" rel="noopener">Survicate NPS benchmarks 2026</a>), while Simplesat reports an average NPS of 52 and CSAT of 87.8% from 3.5 million responses (<a href="https://www.simplesat.io/blog/what-is-a-good-csat-and-nps-score" rel="noopener">Simplesat 2026 benchmarks</a>). A score is only comparable to your own trend, from the same method, with the same question. The app should make that method visible: the metric, the invitations sent, the responses and the date.</p>

      <h2>What batch 4 ships</h2>
      <ul class="bullets">
        <li><strong>Training &amp; certification</strong> &mdash; learning path, minutes, pass mark, certificate validity and last pass. A certificate that lapsed against its own window is a warning, and a certification with no pass mark is called out before it is sold to a customer.</li>
        <li><strong>Customer community</strong> &mdash; last activity, 30-day post count, moderation model, backup host and visibility. A space with no host, or one that has been silent for 30 days, is not described as healthy.</li>
        <li><strong>Customer surveys</strong> &mdash; metric, latest score, invitations sent, last response and response handling. Closed with no responses and a live survey past its close date are both visible; the KPI panel reports the response rate rather than a raw count.</li>
        <li><strong>Volunteer coordinator</strong> &mdash; shift date, hours committed, safeguarding check state, induction date and shift history. A Scheduled or Checked-in volunteer with Pending or Expired checks is a blocking signal, not a footnote.</li>
        <li><strong>Club hub</strong> &mdash; household size, dues state and amount, communication consent and last contact. Dues that expired, a missing consent record and a renewal inside 30 days each read differently on the card.</li>
      </ul>

      <h2>One record, one export</h2>
      <p>All five run on the same record surface as the other forty-five: sort, a saved status filter, CSV export of exactly the filtered rows, quick keys and a playbook. There is no per-member meter, no plan gate on the export and no &ldquo;upgrade to see who is lapsing&rdquo;. The membership list belongs to the organisation that collected it; the software&rsquo;s job is to say what needs attention and then get out of the way.</p>

      <h2>Sources</h2>
      <ul class="bullets tiny">
        <li><a href="https://www.discourse.org/pricing" rel="noopener">Discourse &mdash; hosting plans and staff seats</a></li>
        <li><a href="https://www.mightynetworks.com/pricing" rel="noopener">Mighty &mdash; Starter, Momentum and Path to Pro pricing</a></li>
        <li><a href="https://flat.social/blog/best-online-community-platforms" rel="noopener">Flat &mdash; online community platforms compared (November 2026)</a></li>
        <li><a href="https://aitoolsforme.com/compare/circle-vs-mighty-networks/" rel="noopener">AI Tools For Me &mdash; Circle vs Mighty Networks pricing and limits (2026)</a></li>
        <li><a href="https://www.clubexpress.com/pricing" rel="noopener">ClubExpress &mdash; per-member pricing tiers</a></li>
        <li><a href="https://www.wildapricot.com/pricing" rel="noopener">WildApricot &mdash; contact-band pricing</a></li>
        <li><a href="https://www.betterimpact.com/features" rel="noopener">Better Impact &mdash; plans and what counts toward pricing</a></li>
        <li><a href="https://getzelos.com/signupgenius-betterimpact" rel="noopener">Zelos &mdash; SignUpGenius vs Better Impact pricing (2026)</a></li>
        <li><a href="https://donewithember.com/resources/volunteer-management-software-pricing" rel="noopener">Ember &mdash; what 17 volunteer tools charge (October 2026)</a></li>
        <li><a href="https://survicate.com/reports/survey-response-rate-benchmarks" rel="noopener">Survicate &mdash; survey response rate benchmarks (2025)</a></li>
        <li><a href="https://survicate.com/nps-benchmarks" rel="noopener">Survicate &mdash; NPS benchmarks 2026</a></li>
        <li><a href="https://www.simplesat.io/blog/what-is-a-good-csat-and-nps-score" rel="noopener">Simplesat &mdash; CSAT and NPS benchmarks 2026</a></li>
      </ul>`
  },
  {
    slug: 'community-operations',
    title: 'Community operations run on volunteers and receipts',
    kicker: 'Batch 5 · Community operations',
    date: '3 December 2026',
    summary:
      'Events take a cut of every ticket, grant tools charge per award, and home inventory apps charge a subscription to remember what you own. Five apps in this batch keep the record and drop the meter.',
    body: `
      <p>Community work has a particular shape. A volunteer organises an event, a neighbour reports a broken streetlight, a small nonprofit chases a funder report, and a household tries to remember when the boiler was last serviced. None of that is a full-time job, which is exactly why the software that serves it is priced in a way that assumes it is.</p>

      <h2>Events: the fee is on the ticket</h2>
      <p>Eventbrite is free to publish and free for free events, then takes 3.7% plus $1.79 per paid ticket and 2.9% payment processing per order, paid by the buyer by default (<a href="https://eventbrite.com/pricing" rel="noopener">Eventbrite pricing</a>). For a community fair with 400 tickets at $10, that is roughly $215 in service fees, or a decision to pass the cost to the people the event exists to serve. The record of who is coming, what it costs and who leads the day should not depend on that transaction.</p>

      <h2>Neighbourhood: there is no rate card</h2>
      <p>Nextdoor publishes no rate card at all. Its help centre describes pay-as-you-go impressions against a daily budget, or a monthly subscription of the daily budget times 30 with 10% off, and its own guidance suggests $3, $5 or $10 a day &mdash; roughly $90&ndash;$300 a month for a small campaign (<a href="https://skillmammoth.com/blog/nextdoor-ads-cost" rel="noopener">SkillMammoth, 2026</a>). The business page and neighbour recommendations are free. The lesson is not that local reach is expensive; it is that a request tracker should exist outside the advertising product, with a named owner and a response target.</p>

      <h2>Grants: priced per award</h2>
      <p>Grant management is the clearest per-obligation market. FundMesa lists $129, $499 and $999 a month billed annually, with budget-versus-actual on three active awards at the entry tier (<a href="https://fundmesa.com/pricing" rel="noopener">FundMesa pricing</a>). Instrumentl lists $299, $499 and $999 a month billed annually (<a href="https://www.grantcue.com/blog/grant-management-software-for-nonprofits" rel="noopener">GrantCue comparison, 2026</a>), and GrantCue itself starts free for one user and ten tracked grants, then $49, $109 and $229 a month. A small charity running two grants is paying for capacity it does not have; the alternative is a spreadsheet that nobody reviews until the report is due.</p>

      <h2>Households: a subscription to remember</h2>
      <p>Home inventory pricing ranges from a one-time $5.99 unlock to HomeZada at $118 a year and Sortly at $49 a month for its Advanced tier; Under My Roof is $34.99 a year and Manifest is $39 a year (<a href="https://manifestme.me/blog/home-inventory-app-tracker" rel="noopener">Manifest comparison, October 2026</a>). The value is real when a pipe bursts and the insurer asks for a model and a receipt. The problem is that the subscription is usually cancelled before that day arrives, and the record goes with it.</p>

      <h2>What batch 5 ships</h2>
      <ul class="bullets">
        <li><strong>Event operations</strong> &mdash; expected attendees, venue capacity, budget and spend, permit and plan review. Spending above budget and an event past its date that is still Planning are both called out.</li>
        <li><strong>Neighborhood requests</strong> &mdash; reported and resolved dates, the responsible authority, a response target and a count of updates sent. An urgent report still sitting in New is a blocking warning.</li>
        <li><strong>Nonprofit operations</strong> &mdash; funded period, spend against the award, last accepted report and evidence location. An overdue report, an overspend and a program with nowhere to keep its evidence each read differently.</li>
        <li><strong>Home inventory</strong> &mdash; install date, service interval, last service and receipt link. An overdue service and a warranty closing within 30 days surface before they are urgent.</li>
        <li><strong>Home maintenance</strong> &mdash; priority, last cost and the next date. Overdue safety work escalates to a blocking signal, and a task with no next date is flagged rather than silently disappearing.</li>
      </ul>

      <h2>The same rules as the other forty-five</h2>
      <p>Every one of the fifty apps exports CSV without a plan gate, sorts and remembers its filter, and carries a playbook that says what the fields mean. None of them meters members, tickets, volunteers, grants or household items. The record is small, local and yours; the software's job is to say what needs attention this week and then stop asking for money.</p>

      <h2>Sources</h2>
      <ul class="bullets tiny">
        <li><a href="https://eventbrite.com/pricing" rel="noopener">Eventbrite &mdash; organizer pricing and per-ticket fees</a></li>
        <li><a href="https://skillmammoth.com/blog/nextdoor-ads-cost" rel="noopener">SkillMammoth &mdash; Nextdoor ads cost (2026)</a></li>
        <li><a href="https://fundmesa.com/pricing" rel="noopener">FundMesa &mdash; grant management pricing</a></li>
        <li><a href="https://www.grantcue.com/blog/grant-management-software-for-nonprofits" rel="noopener">GrantCue &mdash; grant software prices compared (2026)</a></li>
        <li><a href="https://manifestme.me/blog/home-inventory-app-tracker" rel="noopener">Manifest &mdash; home inventory app prices and status (October 2026)</a></li>
      </ul>`
  }
];

const ROADMAP = [
  {
    when: 'Now — December 2026',
    tag: 'Beta',
    items: [
      '27 beta at `/v27/` with 26 as the default client.',
      'Security hardening train: headers, no-store API responses, secure cookies, sign-in throttling.',
      'Revamp wave 0: the shared power layer designed and the 50-app benchmark written.'
    ]
  },
  {
    when: '2027 · Q1',
    tag: '27 GA',
    items: [
      'CoolCloud 27 general availability; 26 keeps receiving fixes only.',
      'Wave 1 (10 apps): file hub, secure sharing, help center, support portal, feedback, status page, resource booking, quality checks, service dashboard, and the shared power layer.',
      'Every app gains CSV export, saved views and keyboard shortcuts.'
    ]
  },
  {
    when: '2027 · Q2',
    tag: 'Wave 2',
    items: [
      'Backup proof, file activity, service directory, volunteer, club, event operations, nonprofit and surveys revamped.',
      'Cody gains read access to any record he is granted, with the Defender prompt on every read.',
      'Mobile shell parity for the eight spaces.'
    ]
  },
  {
    when: '2027 · Q3',
    tag: 'Waves 3–4',
    items: [
      'Documents and files power pack: diff review, PDF queue, templates with approval, media renditions.',
      'Home and family apps get recurring schedules, receipts and shared today lists.',
      'Public API for suite records with scoped tokens.'
    ]
  },
  {
    when: '2027 · Q4',
    tag: '26 feature freeze',
    items: [
      'CoolCloud 26 stops receiving new features; security and data fixes continue.',
      '27 becomes the recommended client in every guide, installer and the admin console.',
      'Wave 5 (media shelf) begins.'
    ]
  },
  {
    when: '2028 · Q1',
    tag: '27 default',
    items: [
      'New installations open 27 by default; 26 remains installed and reachable at `/26/`.',
      'One-time migration assistant for pinned apps, saved views and dashboard layouts.',
      'Security update cadence: monthly, plus out-of-band patches within 72 hours for critical issues.'
    ]
  },
  {
    when: '2028 · Q2–Q3',
    tag: 'Completion',
    items: [
      'All 50 apps complete the revamp rubric: parity features, local-first behaviour, export, audit trail and Cody access.',
      'Competitive reviews re-run against each category leader; gaps go on the public board.',
      '26 enters read-only mode for new records, with export tools.'
    ]
  },
  {
    when: '2028 · Q4',
    tag: 'Deprecation notice',
    items: [
      'Formal notice: 26 is removed on 1 January 2029.',
      'Migration window with a guided export, verification report and rollback instructions.',
      '26 receives security fixes only.'
    ]
  },
  {
    when: '2029 · 1 January',
    tag: '27 required',
    items: [
      'CoolCloud 27 is the only client. The 26 bundle is no longer shipped or supported.',
      'Every existing account is already migrated; the 26 files stay published for archival reading.',
      'The revamp program continues against the next benchmark round.'
    ]
  }
];

const CADENCE = [
  ['Security update', 'Every release carries a security review: dependency checks, header and cookie policy, permission checks on every route, and a written note of what changed.'],
  ['Feature update', 'One visible capability per release, chosen from the app tracker so the plan moves forward instead of drifting.'],
  ['Bug check', 'Both clients are exercised: 26 at `/`, 27 at `/v27/`, including the shared modules they both use.'],
  ['Publish', 'The update lands here, in the changelog, and in the GitHub commit that carries it.']
];

/* ---------------------------------------------------------------- helpers -- */

const esc = (value) =>
  String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const NAV = [
  ['index.html', 'Home'],
  ['updates.html', 'Updates'],
  ['apps.html', '50-app program'],
  ['roadmap.html', 'Road to 2029'],
  ['guides.html', 'Guides'],
  ['changelog.html', 'Changelog'],
  ['27.html', 'CoolCloud 27'],
  ['26.html', 'CoolCloud 26']
];

function page({ file, title, description, body, active, article }) {
  const nav = NAV.map(
    ([href, label]) =>
      `<a href="${href}"${href === active ? ' aria-current="page"' : ''}>${esc(label)}</a>`
  ).join('');
  const url = abs(file);
  /* Structured data is what lets a search engine read the page as a
     publication rather than a pile of divs. Articles get NewsArticle; every
     other page declares itself part of the CC NEWS site. */
  const ld = article
    ? {
        '@context': 'https://schema.org',
        '@type': 'NewsArticle',
        headline: title,
        description,
        datePublished: article.iso,
        dateModified: article.iso,
        url,
        mainEntityOfPage: { '@type': 'WebPage', '@id': url },
        author: PUBLISHER,
        publisher: PUBLISHER,
        articleSection: 'CoolCloud',
        inLanguage: 'en'
      }
    : file === 'index.html'
      ? {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: SITE_NAME,
          alternateName: 'CoolCloud News',
          url,
          description,
          publisher: PUBLISHER,
          inLanguage: 'en'
        }
      : {
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: title,
          url,
          description,
          isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: abs('index.html') },
          publisher: PUBLISHER,
          inLanguage: 'en'
        };
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(title)} · CC NEWS</title>
<meta name="description" content="${esc(description)}" />
<link rel="canonical" href="${url}" />
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
<meta name="author" content="CoolCloud" />
<meta name="theme-color" content="#0b5fb0" />
<meta property="og:type" content="${article ? 'article' : 'website'}" />
<meta property="og:site_name" content="${SITE_NAME}" />
<meta property="og:locale" content="en_GB" />
<meta property="og:title" content="${esc(title)}" />
<meta property="og:description" content="${esc(description)}" />
<meta property="og:url" content="${url}" />
${article ? `<meta property="article:published_time" content="${article.iso}" />\n<meta property="article:section" content="CoolCloud" />\n` : ''}<meta name="twitter:card" content="summary" />
<meta name="twitter:title" content="${esc(title)}" />
<meta name="twitter:description" content="${esc(description)}" />
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<meta name="color-scheme" content="light dark" />
<link rel="stylesheet" href="assets/news.css" />
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="masthead">
  <div class="wrap masthead-inner">
    <a class="logo" href="index.html"><span class="logo-mark">CC</span><span class="logo-text">CC&nbsp;NEWS<small>CoolCloud, in public</small></span></a>
    <nav class="nav" aria-label="Sections">${nav}</nav>
  </div>
</header>
<main id="main">
${body}
</main>
<footer class="foot">
  <div class="wrap foot-inner">
    <div>
      <b>CC NEWS</b> · Guides, updates and the road to 2029.
      <p class="tiny">CoolCloud is a self-hosted collaboration suite. 26 is the default client, 27 is the beta at <code>/v27/</code>.</p>
    </div>
    <div class="foot-links">
      <a href="updates.html">Updates</a>
      <a href="roadmap.html">Roadmap</a>
      <a href="${REPO}" rel="noopener">GitHub</a>
    </div>
  </div>
</footer>
<script src="assets/news.js" defer></script>
</body>
</html>
`;
  fs.writeFileSync(path.join(here, file), html);
  return file;
}

const badge = (type) => `<span class="pill pill-${type.toLowerCase()}">${esc(type)}</span>`;

const updateCard = (entry) => `<article class="card update" id="u-${esc(entry.date)}-${esc(
  entry.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40)
)}">
  <header class="update-head">
    <div class="update-meta">${badge(entry.type)}<time datetime="${entry.date}">${esc(entry.dateLabel)}</time></div>
    <h3>${esc(entry.title)}</h3>
  </header>
  <ul class="bullets">${entry.body.map((line) => `<li>${inline(line)}</li>`).join('')}</ul>
</article>`;

/** minimal inline markdown: `code`, **bold** and [links](url) */
function inline(text) {
  return esc(text)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
}

function articlePage(article) {
  return `<section class="wrap page-head">
  <p class="kicker">${esc(article.kicker)}</p>
  <h1>${esc(article.title)}</h1>
  <p class="lede">${esc(article.summary)}</p>
  <p class="tiny dim"><time datetime="${esc(article.iso || isoDate(article.date))}">${esc(article.date)}</time> · CC NEWS</p>
</section>
<section class="wrap section">
  <article class="card article">${article.body}</article>
</section>`;
}

/* ----------------------------------------------------------------- pages -- */

const latestThree = UPDATES.slice(0, 3);

const HOME = `<section class="hero">
  <div class="wrap">
    <p class="kicker">Issue 1 · ${UPDATED}</p>
    <h1>CoolCloud 27 is a beta you can try today. The plan runs to 2029.</h1>
    <p class="lede">Eight app spaces, a sidebar that stays put, an autohiding topbar, an app menu behind the logo and Cody — one assistant for the whole workspace. 26 keeps working, unchanged, until 27 is required on 1 January 2029.</p>
    <div class="row">
      <a class="btn primary" href="27.html">What is in 27</a>
      <a class="btn" href="roadmap.html">Road to 2029</a>
      <a class="btn ghost" href="apps.html">50-app revamp tracker</a>
    </div>
    <dl class="statrow">
      <div><dt>Batches shipped</dt><dd>5 / 10</dd></div>
      <div><dt>Competitors benchmarked</dt><dd>21</dd></div>
      <div><dt>27 becomes required</dt><dd>1 Jan 2029</dd></div>
      <div><dt>26 status</dt><dd>Supported</dd></div>
    </dl>
  </div>
</section>

<section class="wrap section">
  <div class="section-head">
    <h2>Top story</h2>
    <a class="more" href="27.html">Everything about 27 →</a>
  </div>
  <article class="feature">
    <div class="feature-body">
      <p class="kicker">Beta · available now</p>
      <h3>CoolCloud 27, without the migration</h3>
      <p>27 is a new shell around the same accounts, files, mail and calendar. Nothing is copied and nothing is locked: sign in at <code>/v27/</code> and you are in the same workspace with the new interface. The 26 client stays at <code>/</code> and <code>/26/</code>, and 27's account menu has a one-click <em>Switch to CoolCloud 26</em>.</p>
      <p>In 26 you will now see a dismissible beta banner above the content, and admins get <strong>Admin → CoolCloud 27</strong> with the same controls plus the show-again button. Both are per browser, so nobody is forced into a preview they did not ask for.</p>
      <ul class="checks">
        <li>Eight spaces: Files, Mail, Calendar, Work, Connect, Customers, Developer, Cody.</li>
        <li>Contextual sidebar — Files shows files, trash, versions, Defender, blocked and backup.</li>
        <li>All apps with pinning, an app menu behind the logo, and the setup guide inside the app.</li>
        <li>Remix Icons across the 27 chrome; the 26 app bodies keep their original icons.</li>
      </ul>
    </div>
    <aside class="feature-side">
      <div class="card mini">
        <b>Try it</b>
        <p>Open <code>/v27/</code> on your own account. The banner in 26 links straight there.</p>
        <a class="btn small primary" href="${REPO}" rel="noopener">Get CoolCloud</a>
      </div>
      <div class="card mini">
        <b>Stay on 26</b>
        <p>Dismiss the banner, or hide it for this browser from Admin → CoolCloud 27.</p>
      </div>
      <div class="card mini warn">
        <b>27 required</b>
        <p>26 stops receiving features after Q4 2027 and is removed on 1 January 2029.</p>
      </div>
    </aside>
  </article>
</section>

<section class="wrap section">
  <div class="section-head">
    <h2>Latest updates</h2>
    <a class="more" href="updates.html">All updates →</a>
  </div>
  <div class="grid-3">${latestThree.map(updateCard).join('')}</div>
</section>

<section class="wrap section">
  <div class="section-head">
    <h2>Articles</h2>
    <span class="pill">Batch 5</span>
  </div>
  <div class="grid-2">
    ${ARTICLES.map(
      (article) => `<a class="card guide" href="article-${article.slug}.html">
        <span class="guide-num">${esc(article.kicker)}</span>
        <h3>${esc(article.title)}</h3>
        <p>${esc(article.summary)}</p>
        <span class="more">Read →</span>
      </a>`
    ).join('')}
  </div>
</section>

<section class="wrap section">
  <div class="deadline">
    <div>
      <p class="kicker">Deprecation</p>
      <h2>27 is required on 1 January 2029</h2>
      <p>Not a surprise shutdown: 26 is feature-frozen at the end of 2027, goes read-only in 2028, and every account gets a guided migration with an export and a rollback path before the switch. The full schedule, with what happens each quarter, is on the roadmap.</p>
      <div class="row"><a class="btn primary" href="roadmap.html">Read the schedule</a></div>
    </div>
    <ul class="timeline-mini">
      <li><b>2027 Q1</b><span>27 general availability</span></li>
      <li><b>2027 Q4</b><span>26 feature freeze</span></li>
      <li><b>2028 Q1</b><span>27 default for new installs</span></li>
      <li><b>2028 Q3</b><span>26 read-only</span></li>
      <li><b>2029 Q1</b><span>27 required</span></li>
    </ul>
  </div>
</section>

<section class="wrap section">
  <div class="section-head">
    <h2>The 50-app revamp</h2>
    <a class="more" href="apps.html">Open the tracker →</a>
  </div>
  <p class="section-lede">Every Phase 1 app is measured against the product people compare it to — Salesforce for the CRM objects, Zendesk for support, Google Drive for files, Plex for the media shelf, Eventbrite for events, Uptime Kuma for self-hosting. Parity first, then the things the leaders get wrong: local-first data, export everywhere, and no per-seat paywall on reports. Five apps per update, ten updates, tracked in public.</p>
  <div class="grid-3">
    ${['Files', 'Customers', 'Self-hosting']
      .map((category) => {
        const bench = BENCH[category];
        return `<article class="card">
          <p class="kicker">${esc(category)}</p>
          <h3>${bench.leaders.map(esc).join(' · ')}</h3>
          <p><strong>What they get right:</strong> ${esc(bench.strength)}</p>
          <p><strong>What people complain about:</strong> ${esc(bench.complaint)}</p>
          <p class="target"><strong>Our target:</strong> ${esc(bench.target)}</p>
        </article>`;
      })
      .join('')}
  </div>
</section>`;

const UPDATES_PAGE = `<section class="wrap page-head">
  <p class="kicker">Feed</p>
  <h1>Updates</h1>
  <p class="lede">Security updates, feature updates, fixes and platform notes. Newest first.</p>
  <div class="legend">${['Security', 'Feature', 'Fix', 'Platform'].map(badge).join('')}</div>
</section>
<section class="wrap section">
  <div class="filters" data-filter-group>
    <button class="chip on" data-filter="all">All</button>
    ${['Security', 'Feature', 'Fix', 'Platform']
      .map((type) => `<button class="chip" data-filter="${type}">${type}</button>`)
      .join('')}
  </div>
  <div class="stack" id="update-list">${UPDATES.map(
    (entry) => `<div data-type="${entry.type}">${updateCard(entry)}</div>`
  ).join('')}</div>
</section>`;

const BY_CATEGORY_FALLBACK = {
  leaders: ['Notion', 'Google Workspace'],
  strength: 'Flexible records and sharing.',
  complaint: 'Blank-page setup and silos.',
  target: 'Structured records that export.'
};

const APPS_PAGE = `<section class="wrap page-head">
  <p class="kicker">Program</p>
  <h1>The 50-app revamp</h1>
  <p class="lede">Fifty Phase 1 apps, five waves, one rubric. Each row lists the competitor the app is measured against, the specific upgrade that closes the gap, and the wave it ships in.</p>
</section>

<section class="wrap section">
  <div class="banner">
    <b>Batches 1, 2, 3, 4 and 5 are shipped.</b> The shared power layer — CSV export, sort, persisted filters and quick keys — is live in all fifty apps, and the twenty-five apps marked through Batch 5 now carry their own signals and KPIs. Each update deepens five more.
  </div>
</section>

<section class="wrap section">
  <div class="rubric">
    <div><b>Parity</b><span>The features people switch to the leader for, implemented here.</span></div>
    <div><b>Local-first</b><span>Records live in your database and export as CSV without a plan upgrade.</span></div>
    <div><b>Audit</b><span>Who changed what, when, with a trail Cody can read and you can print.</span></div>
    <div><b>Speed</b><span>No setup wizard between opening an app and creating a first record.</span></div>
  </div>
</section>

<section class="wrap section">
  <div class="section-head"><h2>Benchmark</h2></div>
  <div class="table-wrap">
    <table class="bench">
      <thead><tr><th>Category</th><th>Measured against</th><th>Their strength</th><th>Their weakness</th><th>Our target</th></tr></thead>
      <tbody>
        ${CATEGORY_ORDER.map((category) => {
          const bench = BENCH[category];
          return `<tr><th scope="row">${esc(category)}</th><td>${bench.leaders.map(esc).join('<br />')}</td><td>${esc(
            bench.strength
          )}</td><td>${esc(bench.complaint)}</td><td>${esc(bench.target)}</td></tr>`;
        }).join('')}
      </tbody>
    </table>
  </div>
  <p class="tiny dim">Benchmarks are compiled from vendor feature pages and published reviews (Salesforce Sales Cloud, Zendesk, Slack/Microsoft Teams, Notion/Confluence/Google Docs, Plex/Jellyfin, Eventbrite/Meetup and Uptime Kuma). Feature claims change; the tracker is re-checked each quarter.</p>
</section>

<section class="wrap section">
  <style>.app-cell{display:flex;gap:10px;align-items:flex-start}.app-thumb{width:76px;aspect-ratio:16/10;object-fit:cover;border-radius:6px;border:1px solid rgba(0,0,0,.12);flex:none}</style>
  <div class="section-head">
    <h2>Tracker</h2>
    <span class="badge" id="app-count">50 apps</span>
  </div>
  <div class="filters">
    <input class="input" id="app-search" type="search" placeholder="Filter by app, upgrade or competitor…" aria-label="Filter apps" />
    <select class="input" id="app-category" aria-label="Category">
      <option value="all">All categories</option>
      ${CATEGORY_ORDER.map((category) => `<option value="${esc(category)}">${esc(category)}</option>`).join('')}
    </select>
    <select class="input" id="app-wave" aria-label="Wave">
      <option value="all">All waves</option>
      ${[1, 2, 3, 4, 5].map((wave) => `<option value="${wave}">Wave ${wave}</option>`).join('')}
    </select>
  </div>
  <div class="table-wrap">
    <table class="tracker" id="app-table">
      <thead><tr><th>#</th><th>App</th><th>Category</th><th>Benchmark</th><th>Specific upgrade</th><th>Wave</th></tr></thead>
      <tbody>
        ${APPS.map((app, index) => {
          const plan = PLAN[app.id] || { w: 5, f: 'Shared power layer: export, saved views and audit trail.' };
          const bench = BENCH[app.category] || BY_CATEGORY_FALLBACK;
          const batch = BATCH5.has(app.id) ? 5 : BATCH4.has(app.id) ? 4 : BATCH3.has(app.id) ? 3 : BATCH2.has(app.id) ? 2 : BATCH1.has(app.id) ? 1 : 0;
          const shipped = batch ? ` <span class="pill pill-feature">Batch ${batch}</span>` : '';
          return `<tr data-category="${esc(app.category)}" data-wave="${plan.w}" data-search="${esc(
            `${app.title} ${app.category} ${bench.leaders.join(' ')} ${plan.f}`
          ).toLowerCase()}">
            <td class="num">${index + 1}</td>
            <td><div class="app-cell"><img class="app-thumb" src="screenshots/apps/${app.id}.jpg" alt="${esc(app.title)} screenshot" loading="lazy" /><div><b>${esc(app.title)}</b><span class="tiny dim">${esc(app.description)}</span></div></div></td>
            <td><span class="tag">${esc(app.category)}</span></td>
            <td>${bench.leaders.map(esc).join(' · ')}</td>
            <td>${esc(plan.f)}</td>
            <td><span class="wave wave-${plan.w}">W${plan.w}</span>${shipped}</td>
          </tr>`;
        }).join('')}
      </tbody>
    </table>
  </div>
</section>`;

const ROADMAP_PAGE = `<section class="wrap page-head">
  <p class="kicker">Plan</p>
  <h1>Road to 2029</h1>
  <p class="lede">Quarterly, written down, and kept. Security and feature updates ship together; 27 becomes the only client on 1 January 2029.</p>
</section>

<section class="wrap section">
  <div class="section-head"><h2>How updates ship</h2></div>
  <div class="grid-4">
    ${CADENCE.map(
      ([title, text]) => `<article class="card"><h3>${esc(title)}</h3><p>${esc(text)}</p></article>`
    ).join('')}
  </div>
</section>

<section class="wrap section">
  <div class="section-head"><h2>Schedule</h2></div>
  <ol class="roadmap">
    ${ROADMAP.map(
      (stop) => `<li>
        <div class="roadmap-when"><b>${esc(stop.when)}</b><span class="tag">${esc(stop.tag)}</span></div>
        <ul class="bullets">${stop.items.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>
      </li>`
    ).join('')}
  </ol>
</section>

<section class="wrap section">
  <div class="promise">
    <h2>Promises that do not move</h2>
    <ul class="checks">
      <li>Data is never moved without a verified export and a rollback path.</li>
      <li>Security fixes reach 26 as long as 26 is supported, including after the feature freeze.</li>
      <li>Every app in the catalogue can export its records as CSV, with no plan or licence gate.</li>
      <li>No telemetry, no mandatory cloud, no per-seat charge for reports.</li>
      <li>The changelog and this site are updated in the same commit as the code.</li>
    </ul>
  </div>
</section>`;

const GUIDES = [
  ['Try CoolCloud 27', 'Sign in at <code>/v27/</code>, or use the banner in 26. Same account, same data, new shell.', '27.html'],
  ['Switch back to 26', 'In 27, open the account menu and choose <em>Switch to CoolCloud 26</em>. Nothing is migrated, so nothing has to be undone.', '26.html'],
  ['Hide the beta banner', 'Dismiss it with the × on the banner, or use Admin → CoolCloud 27 in 26 to hide it for this browser.', '27.html'],
  ['Harden an instance', 'HTTPS in front, strict headers, no-store API responses, Secure session cookies and sign-in throttling — the December 2026 update covers the last four.', 'updates.html'],
  ['Plan a migration', 'Export, verify, migrate, roll back. The 2028 window and its checkpoints are on the roadmap.', 'roadmap.html'],
  ['Revamp an app', 'Pick a row in the tracker, match the benchmark, then ship parity before the extras: local-first records, CSV export, audit trail.', 'apps.html'],
  ['Read the changelog', 'Version notes from 2.2.0 to 27.0.0, with the fixes listed separately for 26.', 'changelog.html'],
  ['Write an update', 'Every update needs a date, a type, what changed, and what a reader has to do — usually nothing.', 'updates.html']
];

const GUIDES_PAGE = `<section class="wrap page-head">
  <p class="kicker">Guides</p>
  <h1>How to do the thing</h1>
  <p class="lede">Short, current, and linked to the screen that owns each step.</p>
</section>
<section class="wrap section">
  <div class="grid-2">
    ${GUIDES.map(
      ([title, text, href], index) => `<a class="card guide" href="${href}">
        <span class="guide-num">${String(index + 1).padStart(2, '0')}</span>
        <h3>${esc(title)}</h3>
        <p>${text}</p>
        <span class="more">Open →</span>
      </a>`
    ).join('')}
  </div>
</section>`;

const CHANGELOG_PAGE = `<section class="wrap page-head">
  <p class="kicker">Versions</p>
  <h1>Changelog</h1>
  <p class="lede">The full history lives in the repository; these are the entries that matter to people using CoolCloud.</p>
  <p class="tiny dim">Source of truth: <a href="${REPO}/blob/main/CHANGELOG.md" rel="noopener">CHANGELOG.md</a></p>
</section>

<section class="wrap section">
  <article class="card release">
    <header class="release-head"><h2>27.0.0 — CoolCloud 27 beta</h2><span class="pill">Beta</span></header>
    <p class="release-date">December 2026</p>
    <h3>The 27 interface</h3>
    <ul class="bullets">
      <li>Eight app spaces — Files, Mail, Calendar, Work, Connect, Customers, Developer and Cody — replace 86 loose entries.</li>
      <li>A docked sidebar that never moves, and an autohiding topbar for search, notifications, account settings and the app menu.</li>
      <li>An app space chip next to the logo; the logo opens the app menu with the eight basic apps, pinned apps, All apps, Setup and Lock.</li>
      <li>All apps page with search, space filters, install state and a pin button on every card; pins persist on the account.</li>
      <li>Contextual sidebar: opening an app shows only what that app needs, including the real Files trash dialog.</li>
      <li>Remix Icons across the 27 chrome, menus, Cody, setup and app pages.</li>
      <li>Cody: one assistant instead of six AI groups, with a Defender permission prompt on every file read and hard refusals on Admin, App Store and permission changes.</li>
      <li>The setup guide lives inside CoolCloud: identity, starter apps, storage and backups, lock and two-factor, and the Cody provider.</li>
      <li>Consumer and hobby apps are not surfaced in 27; they stay installed for 26.</li>
    </ul>
    <h3>Fixed in 26</h3>
    <ul class="bullets">
      <li>Hovering the sidebar edge no longer moves the page.</li>
      <li>The idle lock works across tabs and locks immediately when a hidden tab is reopened after 15 minutes.</li>
      <li>The A shortcut and spotlight search are removed; search is a page.</li>
      <li>The in-app App Developer Terms gate is removed from the publish tab.</li>
    </ul>
    <h3>Server</h3>
    <ul class="bullets">
      <li>API responses are no-store; response headers include Permissions-Policy and Cross-Origin-Opener-Policy; HSTS is added behind HTTPS; session cookies are Secure on HTTPS.</li>
      <li>/26/ serves the 26 client; /v27/ and / both keep working.</li>
    </ul>
  </article>

  <article class="card release">
    <header class="release-head"><h2>2.2.0 — Phase 1 catalogue</h2><span class="pill">Stable</span></header>
    <p class="release-date">Earlier</p>
    <p>Fifty Community apps promoted from planned catalogue entries to working apps, each with its own manifest, route, collection, playbook, four live KPI cards, filters, search and a starter record. The revamp program picks these fifty up.</p>
  </article>
</section>`;

const page27 = `<section class="wrap page-head">
  <p class="kicker">Client · beta</p>
  <h1>CoolCloud 27</h1>
  <p class="lede">The 2027 workspace. Same accounts, files, mail and calendar as 26 — a new shell around them.</p>
  <div class="row">
    <a class="btn primary" href="${REPO}" rel="noopener">Get the code</a>
    <a class="btn ghost" href="26.html">Compare with 26</a>
  </div>
</section>
<section class="wrap section">
  <div class="grid-2">
    <article class="card">
      <h3>What it is</h3>
      <ul class="bullets">
        <li>Eight spaces: Files, Mail, Calendar, Work, Connect, Customers, Developer, Cody.</li>
        <li>Docked 64px sidebar, contextual navigation per app, overlay drawer below 761px.</li>
        <li>Autohiding topbar, app chip beside the logo, app menu and All apps with pinning.</li>
        <li>Cody, gated behind a configured provider, with Defender permission on every file read.</li>
        <li>In-app setup: five steps, each linking to the screen that owns it.</li>
      </ul>
    </article>
    <article class="card">
      <h3>Where to find it</h3>
      <ul class="bullets">
        <li><code>/v27/</code> — the beta, always available.</li>
        <li>26's beta banner, or Admin → CoolCloud 27 in 26.</li>
        <li>The railway link in the 26 sidebar footer.</li>
        <li>Your 26 account menu stays the way back.</li>
      </ul>
      <h3>Status</h3>
      <p>Beta through 2027 Q1, general availability in 2027 Q1, the default for new installs from 2028 Q1, and the only client from 1 January 2029.</p>
    </article>
  </div>
</section>`;

const page26 = `<section class="wrap page-head">
  <p class="kicker">Client · default</p>
  <h1>CoolCloud 26</h1>
  <p class="lede">The client you are on now. Supported, feature-frozen after 2027, retired on 1 January 2029.</p>
</section>
<section class="wrap section">
  <div class="grid-2">
    <article class="card">
      <h3>What changed in 26</h3>
      <ul class="bullets">
        <li>The sidebar is docked at 64px and hovering its edge no longer moves the page.</li>
        <li>The idle lock is shared across tabs and locks immediately on returning to a stale tab.</li>
        <li>The A shortcut and spotlight overlay are removed.</li>
        <li>A dismissible 27 beta banner sits above the content.</li>
        <li>Admin → CoolCloud 27 explains the beta and controls the banner per browser.</li>
      </ul>
    </article>
    <article class="card">
      <h3>Support window</h3>
      <ul class="bullets">
        <li>2026 — security and feature updates.</li>
        <li>2027 Q4 — feature freeze; fixes and security only.</li>
        <li>2028 — read-only for new records, with export tools.</li>
        <li>2029 Q1 — retired. Files stay published for archival reading.</li>
      </ul>
      <p class="tiny dim">Still at <code>/</code> and <code>/26/</code>.</p>
    </article>
  </div>
</section>`;

/* --------------------------------------------------------------- assets -- */

const CSS = `:root {
  --bg: #f5f8fc;
  --panel: #ffffff;
  --text: #0d1f30;
  --dim: #5a7388;
  --line: #e1e9f2;
  --accent: #1f6feb;
  --accent-soft: #eaf2ff;
  --ok: #0f7a55;
  --warn: #b45309;
  --danger: #b42318;
  --radius: 16px;
  --max: 1100px;
  --shadow: 0 18px 40px -32px rgba(13, 31, 48, 0.55);
}
@media (prefers-color-scheme: dark) {
  :root {
    --bg: #0a1725;
    --panel: #102536;
    --text: #e8f1f9;
    --dim: #9db5c8;
    --line: #1d3a52;
    --accent: #6fb3f2;
    --accent-soft: #12324c;
    --ok: #59d9a5;
    --warn: #f0b46a;
    --danger: #ff9a8f;
    --shadow: 0 18px 40px -30px rgba(0, 0, 0, 0.8);
  }
}
* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body {
  margin: 0;
  background: var(--bg);
  color: var(--text);
  font: 16px/1.6 -apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, Roboto, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
}
a { color: var(--accent); text-decoration: none; }
a:hover { text-decoration: underline; }
code {
  font: 0.88em/1.4 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  background: var(--accent-soft);
  border-radius: 6px;
  padding: 1px 5px;
}
h1, h2, h3 { line-height: 1.2; letter-spacing: -0.015em; }
h1 { font-size: clamp(30px, 4vw, 46px); margin: 8px 0 14px; }
h2 { font-size: clamp(22px, 2.4vw, 28px); margin: 0; }
h3 { font-size: 18px; margin: 0 0 8px; }
p { margin: 0 0 12px; }
.wrap { width: 100%; max-width: var(--max); margin: 0 auto; padding: 0 22px; }
.skip { position: absolute; left: -9999px; }
.skip:focus { left: 12px; top: 12px; z-index: 9; background: var(--panel); padding: 8px 12px; border-radius: 8px; }

.masthead {
  position: sticky;
  top: 0;
  z-index: 20;
  background: color-mix(in srgb, var(--bg) 88%, transparent);
  backdrop-filter: blur(14px);
  border-bottom: 1px solid var(--line);
}
.masthead-inner { display: flex; align-items: center; gap: 18px; min-height: 62px; flex-wrap: wrap; padding-top: 8px; padding-bottom: 8px; }
.logo { display: flex; align-items: center; gap: 10px; color: var(--text); text-decoration: none; }
.logo-mark {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: var(--accent);
  color: #fff;
  font-weight: 700;
  font-size: 13px;
  letter-spacing: 0.02em;
}
.logo-text { display: flex; flex-direction: column; font-weight: 700; font-size: 15px; letter-spacing: 0.04em; }
.logo-text small { font-weight: 400; font-size: 11px; letter-spacing: 0.01em; color: var(--dim); }
.nav { display: flex; gap: 4px; flex-wrap: wrap; margin-left: auto; }
.nav a {
  color: var(--dim);
  font-size: 13.5px;
  font-weight: 550;
  padding: 7px 10px;
  border-radius: 9px;
  text-decoration: none;
}
.nav a:hover { background: var(--accent-soft); color: var(--text); }
.nav a[aria-current='page'] { background: var(--accent-soft); color: var(--accent); }

.hero { padding: clamp(34px, 6vw, 64px) 0 30px; background: linear-gradient(180deg, var(--accent-soft), transparent 92%); }
.hero h1 { max-width: 20ch; }
.kicker { text-transform: uppercase; letter-spacing: 0.13em; font-size: 11.5px; font-weight: 700; color: var(--accent); margin: 0 0 6px; }
.lede { font-size: clamp(16px, 1.7vw, 19px); color: var(--dim); max-width: 68ch; }
.row { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 18px; }
.btn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 11px 17px;
  border-radius: 11px;
  border: 1px solid var(--line);
  background: var(--panel);
  color: var(--text);
  font-weight: 600;
  font-size: 14px;
  text-decoration: none;
}
.btn:hover { border-color: var(--accent); text-decoration: none; }
.btn.primary { background: var(--accent); border-color: var(--accent); color: #fff; }
.btn.primary:hover { filter: brightness(1.06); }
.btn.ghost { background: transparent; }
.btn.small { padding: 7px 12px; font-size: 12.5px; }

.statrow { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 1px; margin: 30px 0 0; background: var(--line); border: 1px solid var(--line); border-radius: var(--radius); overflow: hidden; }
.statrow div { background: var(--panel); padding: 14px 16px; }
.statrow dt { font-size: 11.5px; text-transform: uppercase; letter-spacing: 0.08em; color: var(--dim); font-weight: 650; }
.statrow dd { margin: 4px 0 0; font-size: 22px; font-weight: 700; letter-spacing: -0.02em; }

.section { padding: 30px 22px 8px; }
.section-head { display: flex; align-items: baseline; gap: 14px; justify-content: space-between; margin-bottom: 16px; flex-wrap: wrap; }
.more { font-size: 13.5px; font-weight: 600; }
.section-lede { color: var(--dim); max-width: 76ch; margin-bottom: 18px; }
.page-head { padding-top: 46px; padding-bottom: 6px; }

.card {
  background: var(--panel);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  padding: 20px;
  box-shadow: var(--shadow);
}
.grid-2, .grid-3, .grid-4 { display: grid; gap: 16px; }
.grid-2 { grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); }
.grid-3 { grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); }
.grid-4 { grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); }
.stack { display: grid; gap: 14px; }

.feature { display: grid; grid-template-columns: minmax(0, 1.7fr) minmax(0, 1fr); gap: 20px; align-items: start; }
@media (max-width: 900px) { .feature { grid-template-columns: 1fr; } }
.feature-body { background: var(--panel); border: 1px solid var(--line); border-radius: var(--radius); padding: 24px; box-shadow: var(--shadow); }
.feature-side { display: grid; gap: 12px; }
.card.mini { padding: 16px; box-shadow: none; }
.card.mini b { display: block; margin-bottom: 4px; }
.card.mini p { margin: 0; color: var(--dim); font-size: 13.5px; }
.card.warn { border-color: color-mix(in srgb, var(--warn) 45%, var(--line)); }

.bullets, .checks { margin: 0; padding-left: 20px; }
.bullets li, .checks li { margin: 0 0 7px; }
.checks { list-style: none; padding-left: 0; }
.checks li { position: relative; padding-left: 26px; }
.checks li::before { content: '✓'; position: absolute; left: 0; top: 0; color: var(--ok); font-weight: 700; }

.update-head h3 { margin: 4px 0 8px; font-size: 17px; }
.update-meta { display: flex; align-items: center; gap: 10px; font-size: 12.5px; color: var(--dim); }
.pill { display: inline-flex; align-items: center; padding: 2px 9px; border-radius: 999px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; background: var(--accent-soft); color: var(--accent); }
.pill-security { background: color-mix(in srgb, var(--danger) 14%, transparent); color: var(--danger); }
.pill-feature { background: color-mix(in srgb, var(--ok) 15%, transparent); color: var(--ok); }
.pill-fix { background: color-mix(in srgb, var(--warn) 16%, transparent); color: var(--warn); }
.pill-platform { background: var(--accent-soft); color: var(--accent); }

.deadline { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); gap: 26px; background: var(--panel); border: 1px solid var(--line); border-radius: 20px; padding: 26px; box-shadow: var(--shadow); }
@media (max-width: 800px) { .deadline { grid-template-columns: 1fr; } }
.timeline-mini { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; align-content: start; }
.timeline-mini li { display: flex; justify-content: space-between; gap: 12px; border-left: 3px solid var(--accent); padding: 2px 0 2px 12px; font-size: 13.5px; }
.timeline-mini b { white-space: nowrap; }
.timeline-mini span { color: var(--dim); text-align: right; }

.banner {
  display: flex;
  gap: 10px;
  align-items: baseline;
  flex-wrap: wrap;
  background: color-mix(in srgb, var(--ok) 10%, var(--panel));
  border: 1px solid color-mix(in srgb, var(--ok) 35%, var(--line));
  border-radius: 14px;
  padding: 14px 18px;
  font-size: 14px;
}
.banner b { color: var(--ok); }
.filters { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 14px; align-items: center; }
.chip { border: 1px solid var(--line); background: var(--panel); color: var(--dim); border-radius: 999px; padding: 6px 13px; font-size: 13px; font-weight: 600; cursor: pointer; }
.chip.on { background: var(--accent); border-color: var(--accent); color: #fff; }
.input { border: 1px solid var(--line); background: var(--panel); color: var(--text); border-radius: 10px; padding: 9px 12px; font-size: 14px; font-family: inherit; min-width: 150px; }
.input:focus { outline: 2px solid color-mix(in srgb, var(--accent) 45%, transparent); outline-offset: 1px; }
#app-search { flex: 1 1 260px; }

.table-wrap { overflow-x: auto; border: 1px solid var(--line); border-radius: var(--radius); background: var(--panel); }
table { border-collapse: collapse; width: 100%; font-size: 13.5px; }
th, td { text-align: left; padding: 11px 13px; border-bottom: 1px solid var(--line); vertical-align: top; }
thead th { font-size: 11.5px; text-transform: uppercase; letter-spacing: 0.07em; color: var(--dim); background: color-mix(in srgb, var(--accent-soft) 55%, var(--panel)); position: sticky; top: 0; }
tbody tr:last-child td { border-bottom: 0; }
tbody tr:hover { background: color-mix(in srgb, var(--accent-soft) 45%, transparent); }
.tracker td b { display: block; }
.tracker .num { color: var(--dim); font-variant-numeric: tabular-nums; width: 34px; }
.tracker td:nth-child(2) { min-width: 220px; }
.tracker td:nth-child(5) { min-width: 280px; }
.tag { display: inline-block; padding: 2px 8px; border-radius: 7px; background: var(--accent-soft); color: var(--accent); font-size: 11.5px; font-weight: 650; white-space: nowrap; }
.wave { display: inline-grid; place-items: center; min-width: 34px; padding: 3px 7px; border-radius: 8px; font-size: 12px; font-weight: 700; background: var(--accent-soft); color: var(--accent); }
.wave-1 { background: color-mix(in srgb, var(--ok) 16%, transparent); color: var(--ok); }
.wave-2 { background: color-mix(in srgb, var(--accent) 18%, transparent); color: var(--accent); }
.bench th[scope='row'] { color: var(--text); font-size: 13.5px; white-space: nowrap; }
.rubric { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px; }
.rubric div { background: var(--panel); border: 1px solid var(--line); border-radius: 12px; padding: 14px; }
.rubric b { display: block; margin-bottom: 3px; }
.rubric span { color: var(--dim); font-size: 13px; }

.roadmap { list-style: none; margin: 0; padding: 0; display: grid; gap: 14px; }
.roadmap > li { display: grid; grid-template-columns: 210px minmax(0, 1fr); gap: 18px; background: var(--panel); border: 1px solid var(--line); border-left: 3px solid var(--accent); border-radius: 14px; padding: 18px; }
@media (max-width: 760px) { .roadmap > li { grid-template-columns: 1fr; gap: 10px; } }
.roadmap-when b { display: block; }
.roadmap-when .tag { margin-top: 6px; }
.roadmap ul { margin: 0; }
.promise { background: var(--panel); border: 1px solid var(--line); border-radius: 20px; padding: 26px; box-shadow: var(--shadow); }

.card.guide { display: block; color: var(--text); text-decoration: none; transition: transform 0.15s ease, border-color 0.15s ease; }
.card.guide:hover { transform: translateY(-2px); border-color: var(--accent); text-decoration: none; }
.guide-num { font: 700 12px/1 ui-monospace, monospace; color: var(--accent); letter-spacing: 0.08em; }
.card.guide h3 { margin: 8px 0 6px; }
.card.guide p { color: var(--dim); font-size: 14px; margin-bottom: 8px; }

.article { padding: clamp(22px, 3vw, 34px); max-width: 820px; margin: 0 auto; }
.article h2 { margin: 26px 0 10px; font-size: 21px; }
.article h2:first-child { margin-top: 0; }
.article p, .article li { font-size: 15.5px; }
.release { margin-bottom: 16px; }
.release-head { display: flex; align-items: center; gap: 12px; justify-content: space-between; }
.release-date { color: var(--dim); font-size: 13px; margin: 2px 0 16px; }
.release h3 { margin-top: 18px; font-size: 14px; text-transform: uppercase; letter-spacing: 0.08em; color: var(--dim); }

.foot { border-top: 1px solid var(--line); margin-top: 40px; padding: 26px 0 40px; color: var(--dim); font-size: 13.5px; }
.foot-inner { display: flex; justify-content: space-between; gap: 20px; flex-wrap: wrap; }
.foot b { color: var(--text); }
.foot-links { display: flex; gap: 14px; flex-wrap: wrap; }
.tiny { font-size: 12px; }
.dim { color: var(--dim); }
.legend { display: flex; gap: 8px; margin-top: 12px; flex-wrap: wrap; }
@media (max-width: 640px) {
  .nav { gap: 0; font-size: 12px; }
  .hero h1 { max-width: none; }
}
`;

const JS = `(function () {
  var group = document.querySelector('[data-filter-group]');
  if (group) {
    var items = document.querySelectorAll('#update-list [data-type]');
    group.addEventListener('click', function (event) {
      var chip = event.target.closest('[data-filter]');
      if (!chip) return;
      var want = chip.getAttribute('data-filter');
      group.querySelectorAll('[data-filter]').forEach(function (node) {
        node.classList.toggle('on', node === chip);
      });
      items.forEach(function (item) {
        item.hidden = want !== 'all' && item.getAttribute('data-type') !== want;
      });
    });
  }

  var table = document.getElementById('app-table');
  if (!table) return;
  var search = document.getElementById('app-search');
  var category = document.getElementById('app-category');
  var wave = document.getElementById('app-wave');
  var count = document.getElementById('app-count');
  var rows = Array.prototype.slice.call(table.querySelectorAll('tbody tr'));

  function apply() {
    var needle = (search.value || '').trim().toLowerCase();
    var cat = category.value;
    var wantWave = wave.value;
    var shown = 0;
    rows.forEach(function (row) {
      var ok = true;
      if (needle && (row.getAttribute('data-search') || '').indexOf(needle) === -1) ok = false;
      if (cat !== 'all' && row.getAttribute('data-category') !== cat) ok = false;
      if (wantWave !== 'all' && row.getAttribute('data-wave') !== wantWave) ok = false;
      row.hidden = !ok;
      if (ok) shown += 1;
    });
    count.textContent = shown + ' of ' + rows.length + ' apps';
  }

  [search, category, wave].forEach(function (node) {
    node.addEventListener('input', apply);
    node.addEventListener('change', apply);
  });
  apply();
})();
`;

/* ----------------------------------------------------------------- write -- */

const written = [
  page({
    file: 'index.html',
    title: 'CoolCloud 27 beta and the road to 2029',
    description: 'CC NEWS: guides, updates, the changelog and the plan through 2029 for CoolCloud 26 and 27.',
    body: HOME,
    active: 'index.html'
  }),
  page({
    file: 'updates.html',
    title: 'Updates',
    description: 'Security updates, feature updates and fixes for CoolCloud 26 and 27.',
    body: UPDATES_PAGE,
    active: 'updates.html'
  }),
  page({
    file: 'apps.html',
    title: '50-app revamp tracker',
    description: 'All fifty CoolCloud apps benchmarked against Salesforce, Zendesk, Google Drive, Plex and more, with the specific upgrade and wave for each.',
    body: APPS_PAGE,
    active: 'apps.html'
  }),
  page({
    file: 'roadmap.html',
    title: 'Road to 2029',
    description: 'The quarterly plan from the 27 beta to 1 January 2029, when 27 becomes the only CoolCloud client.',
    body: ROADMAP_PAGE,
    active: 'roadmap.html'
  }),
  page({
    file: 'guides.html',
    title: 'Guides',
    description: 'Short guides for trying 27, switching back, hardening an instance, migrating and revamping apps.',
    body: GUIDES_PAGE,
    active: 'guides.html'
  }),
  page({
    file: 'changelog.html',
    title: 'Changelog',
    description: 'CoolCloud 27.0.0 and 2.2.0 release notes, including the fixes that landed in 26.',
    body: CHANGELOG_PAGE,
    active: 'changelog.html'
  }),
  page({
    file: '27.html',
    title: 'CoolCloud 27',
    description: 'What CoolCloud 27 is, where to find the beta and when it becomes the default.',
    body: page27,
    active: '27.html'
  }),
  page({
    file: '26.html',
    title: 'CoolCloud 26',
    description: 'What changed in CoolCloud 26 and how long it stays supported.',
    body: page26,
    active: '26.html'
  }),
  ...ARTICLES.map((article) =>
    page({
      file: `article-${article.slug}.html`,
      title: article.title,
      description: article.summary,
      body: articlePage(article),
      active: '',
      article: { ...article, iso: article.iso || isoDate(article.date) }
    })
  )
];

fs.mkdirSync(path.join(here, 'assets'), { recursive: true });
fs.writeFileSync(path.join(here, 'assets/news.css'), CSS);
fs.writeFileSync(path.join(here, 'assets/news.js'), JS);

/* Sitemap and robots are generated, not hand-kept, so a new article cannot
   ship invisible. Both sit at the Pages root next to the HTML. */
const articleFiles = new Set(ARTICLES.map((article) => `article-${article.slug}.html`));
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${written
  .map((file) => {
    const priority = file === 'index.html' ? '1.0' : articleFiles.has(file) ? '0.8' : '0.6';
    const lastmod = file === 'index.html' ? PUBLISHED_ISO : PUBLISHED_ISO;
    return `  <url><loc>${abs(file)}</loc><lastmod>${lastmod}</lastmod><changefreq>weekly</changefreq><priority>${priority}</priority></url>`;
  })
  .join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(here, 'sitemap.xml'), sitemap);
fs.writeFileSync(
  path.join(here, 'robots.txt'),
  `# CC NEWS serves the CoolCloud publication at the site root.\nUser-agent: *\nAllow: /\n\nSitemap: ${abs('sitemap.xml')}\n`
);
console.log(
  'CC NEWS built:',
  written.join(', '),
  '+ assets/news.css, assets/news.js, sitemap.xml, robots.txt'
);

