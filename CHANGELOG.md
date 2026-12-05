# Changelog

## 27.0.8 — 26 keeps one sidebar: the icon rail

- **The 26 sidebar is always the icon rail**: 64px of icons with no labels, no collapse control and no labelled state to return to. Every app stays reachable from the drawer, and every item keeps its tooltip and aria-label.
- **It sits on the screen edge**: the rail is pinned to the left, top and bottom of the window with no margin or rounded corner, and the workspace starts where the rail ends. On a phone it is the same 64px rail inside the navigation drawer.

## 27.0.7 — The 27 client is withdrawn

- **27 is gone**: the `/v27/` client, its shell (`web/js/v27/`), stylesheet (`web/css/v27.css`), page, screenshot and service-worker entries are removed. `/` and `/26/` serve the 26 client, which is the only client again.
- **The invitation is gone with it**: the 26 workspace no longer shows the 27 beta banner, the rail's rocket link, or the Admin → CoolCloud 27 pane. The 26 stylesheet and shell rules that existed only to carry 27 (the beta banner, the rail link, Connect's adopted rail) are removed as well.
- **Service worker** `cc-v63` drops the cached 27 shell so an open tab stops serving it from cache.

## 27.0.6 — The 27 client ships in the repository

- **27 is tracked source now**: `web/v27/index.html`, `web/js/v27/` (shell, registry, route table, Cody, setup), `web/css/v27.css`, the eight design layers it loads, the Remix Icon font, `web/brand/` (the mark and the two edition plates) and `web/wallpapers/` all live in the repository instead of only in the gitignored `instance/`. The app modules 27 mounts came with them: workspace, meet, whiteboards, devices, Defender and the phase 2 flagship configs. `server/index.js` serves a directory's own `index.html`, so `/v27/` loads the 27 shell, and `/26/` serves the 26 client again. `setShellHost()` is in the tracked shell, so one app module navigates under either chrome.
- **One blue in the chrome**: every dock tile and the apps button uses a single blue gradient, and the per-app gradients (including Cody's rainbow square) are gone. The sidebar and top bar are solid and square where they meet, so the wallpaper can no longer show through the seam as a blue wedge.
- **The mark instead of the wordmark**: the top bar carries the CoolCloud mark on a white 32px rounded tile, the same size as an app tile, and clicking it opens Hello. The "CoolCloud 27" wordmark is removed.
- **The Enterprise plate is the default room**: `defaultWallpaperId()` returns `enterprise`, so a workspace with no stored choice opens on the plate; an account that has picked a wallpaper keeps it.
- **The lock survives a reload**: the 15-minute lock keeps a `cc:v27:locked` flag next to the stored activity time, so reloading the page cannot dismiss a lock that is still in force.
- **Mail is one pane in 27**: the shell sidebar is the folder rail and the copy the app carries inside itself is hidden, so folders are not listed twice. Four Mail rows share one route, so the shell follows the app's active view and highlights Inbox, Sent, Drafts or Mail settings to match.
- **Dark mode and phone width checked**: a light edition plate behind the dark workspace washed the page grey in bands, so in dark mode the room is a faint tint and the page keeps its colour; the top bar collapses to the menu, the brand tile and the actions below 760px and the folder rail becomes the drawer. 26 is unchanged.
- **Service worker** `cc-v62` precaches the 27 shell, its stylesheet, the 27 modules, the Remix Icon font and the mark.

## 27.0.5 — Batch 5: community operations, and one repository per client

- **Five apps deepened** with parity fields, per-app signals and real KPIs: Event operations (attendees, capacity, budget and spend, permit, plan review; over-budget and past-date-still-planning signals; Upcoming and Over budget KPIs), Neighborhood requests (reported and resolved dates, authority, response target, updates sent; unrouted-urgent and past-target signals), Nonprofit operations (funded period, spend against award, last accepted report, evidence location; overdue report, overspend and missing-evidence signals; Reports due 30d KPI), Home inventory (install date, service interval, last service, receipt link; overdue-service and warranty-ending signals) and Home maintenance (priority, last cost, next date; overdue safety work escalates to a blocking signal).
- **Repositories per client**: `openhcat/cc26` holds the stable 2026 client, `openhcat/cc27` holds the 27 beta client, and `openhcat/CoolCloud-SecureConnect` holds the desktop VPN client. Each has its own README, licence, Pages site and topics.
- **Screenshots**: `docs/screenshots/dashboard.png`, `files.png`, `calendar.png` and the new `v27-home.png` were regenerated from the running clients; the README links the version repositories.
- **Builds**: the React/Electron desktop bundle (`desktop/dist`), the UI bundle (`instance/web/ui`), the four extension packages (`extensions/dist`) were rebuilt. SecureConnect's Rust build requires a toolchain that is not on this machine; the source is published and the build command is documented.
- **CC NEWS**: new article *Community operations run on volunteers and receipts* with five sources, the batch 5 tracker entry and program counter 5 / 10.

## 27.0.4 — Batch 4: the membership layer, and the suite enters the repository

- **The 50-app suite is tracked**: `web/js/apps/suite.js`, `web/js/apps/suite-phase1.js`, the six config groups in `web/js/apps/suite-phase1/` and `server/api/suite.js` now ship in the repository instead of existing only in the gitignored `instance/`. `web/js/shell.js` registers every catalogue app against the shared surface, `server/index.js` registers the suite API and the public `/status` page, and `node scripts/check-suite.mjs` fails if the suite and `news/data/apps.json` drift or an app loses its pair of hooks.
- **Five apps deepened** with parity fields, per-app signals and real KPIs: Training & certification (learning path, minutes, pass mark, certificate validity, last pass; lapsed-certificate and missing-pass-mark signals; Courses/Live/Need update/Completions), Customer community (last activity, 30-day posts, moderation model, backup host, visibility; no-host and silent-30-days signals), Customer surveys (metric, latest score, invitations sent, last response, response handling; overdue close, closed-with-no-responses and low-response-rate signals; a response-rate KPI), Volunteer coordinator (shift date, hours, safeguarding checks, induction, shift history; Scheduled-with-Pending-checks is blocking; a Cleared KPI) and Club hub (household size, dues state and amount, communication consent, last contact; expired-dues and no-consent signals; Dues overdue and No consent KPIs).
- **Security**: `/api/*` and the public `/status` page now send `X-Robots-Tag: noindex, nofollow` in both server copies. Published sites and the app remain indexable.
- **CC NEWS and SEO**: every page gets a canonical URL, Open Graph and Twitter metadata, WebSite/WebPage/NewsArticle JSON-LD and a generated `sitemap.xml` plus `robots.txt`; articles carry `<time datetime>`. New article *The membership layer is billed by the member* with twelve sources, the tracker marks batch 4 and the program counter reads 4 / 10. GitHub Pages is enabled with the workflow build type.
- **Note**: `instance/` is still untracked by design; the copies under `web/` and `server/` are the shipped source, and the two are kept in step by hand.

## 27.0.3 — Batch 3: documents that review themselves

- **Five apps deepened** with parity fields, per-app signals and real KPIs: Version comparison (named reviewer, line counts, decision deadline; pending, high-risk and net-line KPIs), PDF tools (attempts, size before/after; failed-twice, past-due queue and no-savings-compression signals; megabytes reclaimed), Templates library (approval, usage count, review date; stale-but-approved and no-named-approver signals), Media library (alt text, renditions, licence end date; expired/unknown rights and 30-day expiry signals) and File activity (severity, case reference; unreviewed suspicious activity and case-less external shares).
- **Backup checklist double-count fixed**: a service marked `Protected` whose restore was never tested (or is over 90 days old) is now counted once, as Unproven, and its card says `Unproven` instead of `Protected`. Protected now means backup and proven restore, so Services = Protected + Unproven + the rest.
- **Security**: a `Content-Security-Policy` baseline on every response — `frame-ancestors 'self'`, `base-uri 'self'`, `object-src 'none'`, `form-action 'self'` — and `Permissions-Policy` now also opts out of `browsing-topics`, `interest-cohort` and `display-capture`. `script-src`/`style-src` stay unrestricted until the clients move off inline handlers.
- **CC NEWS**: new article *Documents that review themselves* with eight sources, a batch 3 update entry and the security entry; the tracker marks batch 3 and the program counter reads 3 / 10.

## 27.0.2 — Batch 2: the support stack

- **Five apps deepened** with per-app signals and real KPIs: Help center (overdue review, drafts, published), Feedback board (critical-unplanned flag, votes, planned, shipped), Service status page (outage banner, overdue next update, components, incidents), Resource booking (double-booking detection, conflicts, awaiting approval) and Backup checklist (restore never tested or unproven for 90 days, unproven count, register size).
- **Shared suite surface** (`instance/web/js/apps/suite.js`): `config.signal(item, items)` renders a warning strip on the card, `config.kpis(items)` replaces the four default numbers. Month/day arithmetic lives in `suite-phase1/kit.js`.
- **Security**: `Cross-Origin-Resource-Policy: same-origin` and `X-Permitted-Cross-Domain-Policies: none` on every response in both the running instance and the repo server; session cookies now marked `Secure` on direct TLS as well as behind `X-Forwarded-Proto` (auth and WebAuthn).
- **CC NEWS**: new article *The support stack without the per-seat tax*, a second update entry for the batch and a security entry, the tracker marks batch 2 and the home page counts both batches.
- **Plan**: `AGENTS.md` (read every prompt) and `PROJECT-PLAN.md` (cadence, ten batches, security log, four-day feature calendar, article backlog) so each prompt builds five apps, one article and one security update.

## 27.0.1 — CC NEWS, the app power layer and security headers

- **CC NEWS** (`news/`, published to GitHub Pages by `.github/workflows/pages.yml`): updates, guides, changelog, the 2027–2029 roadmap and the 50-app revamp tracker with the competitor benchmarked for each app.
- **Power layer for the 50 Phase 1 apps** (`instance/web/js/apps/suite.js`): sort by newest, needs attention or A–Z; the status filter is remembered per app; CSV export covers exactly the filtered rows; quick keys `n` (new), `/` (filter), `e` (export) and `p` (playbook) are ignored while typing or in a dialog.
- **Security headers** (`instance/server/index.js`): `Permissions-Policy` and `Cross-Origin-Opener-Policy` on every response, plus `Strict-Transport-Security` whenever the request arrived over HTTPS. Verified on the wire: API responses are `no-store`, and session cookies are `HttpOnly`, `SameSite=Strict` and `Secure` on HTTPS. Failed sign-ins remain throttled per address by CC Defender.
- Roadmap: five apps per update, ten updates; 26 is feature-frozen at the end of 2027 and retired on 1 January 2029.

## 27.0.0 — CoolCloud 27 beta (2027)

CoolCloud 27 is the new client, served at **`/v27/`** while the 26 interface stays the default at **`/`**. The 26 app modules, data and APIs are unchanged; 27 is a new chrome around them, so an account can try it and switch back from 27's account menu without losing anything. `/26/` also serves the 26 client.

### The 27 interface

- **Eight app spaces instead of 86 loose entries.** Files, Mail, Calendar, Work, Connect, Customers, Developer and Cody combine related apps: Files absorbs Central file hub, file activity, templates, versions, PDF tools, secure sharing and backup; Work absorbs tasks, projects, docs, sprints, goals, notes, whiteboards, time, forms, templates, automations and dashboards.
- **A docked sidebar that never moves.** Hovering the edge no longer pushes the page, because the hover/focus padding rule is gone; the rail is fixed and the collapse button changes its width. Below 761px the sidebar becomes an overlay drawer.
- **An autohiding topbar** for search, notifications, account settings and the app menu, so the work keeps the full height. It hides on scroll down and returns on scroll up, a hover at the top edge, or focus.
- **An app space chip next to the logo**: the CoolCloud mark, then a rounded rectangle with the current space's icon and name (Files, Mail, …), matching the drive-style reference.
- **Clicking the mark opens the app menu**: the eight basic apps, pinned apps, All apps, Setup and Lock. **All apps** is a full page with search, space filters, install state, registry entries and a pin button on every card. Pins persist on the account.
- **Contextual sidebar.** Opening an app replaces the navigation with what that app needs: Files shows All files, Recent, Shared, Templates, Trash, Junk, Versions, Defender, Blocked and Backup; Mail shows Inbox, Sent, Drafts, Settings and Contacts; Developer shows backlog, issues, reviews, releases, APIs, decisions, flags, on-call and devices. Trash opens the real Files trash dialog through `cc:v27-files`.
- **Remix Icons** replace Font Awesome across the 27 chrome, menus, Cody, setup and app pages. The 26 app bodies keep their original icons; Font Awesome is still bundled for them.
- **Cody**, one AI assistant instead of six AI groups. He folds actions, understanding, planning, writing, reliability and assistants into one panel, sees the workspace only through the server context endpoint, asks for **Defender permission every time** a file read is needed, and refuses Admin, App Store, Enterprise entitlement, licensing and other-account permission changes. His button only exists while an AI provider is configured.
- **Setup inside CoolCloud** replaces the terminal walkthrough: identity, the eight starter apps, storage and backups, lock and two-factor, and the Cody provider, with a direct link to the screen that owns each step.
- **Consumer and hobby apps are not surfaced in 27**: home lab, watchlist, game library, reading and podcast shelves, household planners and similar stay installed for 26 but are filtered out of 27's catalogue.

### Fixed in 26

- Hovering the sidebar edge no longer moves the page: the docked rail reserves its width with one margin, the duplicate hover padding is removed, and the edge grip and hover-expand handlers are gone.
- The idle lock now works across tabs. Activity is stored as a shared timestamp, the check runs even while the tab is hidden, and returning to the tab locks immediately when the 15 minutes have passed.
- The **A** shortcut and spotlight search are removed. Search is a normal app page reached from the sidebar, Ctrl K or the topbar, so nothing opens over the workspace uninvited.
- The in-app App Developer Terms gate is removed from the App Store's Publish tab; publishing goes straight to the guide.

### Notes

- 26 stays the default at `/`; 27 is the beta at `/v27/` (and `/26/` serves 26 for links that name the version).
- A dismissible **27 beta banner** sits above the 26 workspace, and **Admin → CoolCloud 27** explains the beta and can show or hide that banner on the current browser.
- Cody needs an OpenAI-compatible key before his button appears; with no key the setup page explains how to add one.
- Service worker `cc-v53` caches both shells, the 27 stylesheet and the Remix Icon font.

## 2.2.0 — Phase 1 catalogue

Phase 1 promotes **50 Community apps** from planned catalogue entries to working apps. Each one has its own manifest, route and collection, plus a detailed in-app playbook, four live KPI cards, status filters, search, related-app shortcuts and a pre-filled starter record.

The catalogue still contains **163 apps**. **99 are now installable** (78 built-in, 14 core and 7 self-hosted services), while **64 remain planned**. All 28 Enterprise entries remain catalogue-only with no installer files.

### Built in Phase 1

**Files (8):** Central file hub, PDF tools, version comparison, media library, secure sharing, templates library, backup and restore, file activity feed.

**Customers (7):** Customer help center, support portal, feedback board, training and certification, customer community, service status page, customer surveys.

**Media (11):** Personal media library, watchlist picker, photos and memories, music library, podcast and audiobook shelf, reading library, game library, media diary, family media space, media inbox, service directory.

**Personal and household (10):** Home inventory, home maintenance planner, household chores, meal planner and pantry, personal admin tracker, trip organizer, pet care planner, vehicle manager, family calendar, emergency information.

**Community and groups (6):** Volunteer coordinator, club or association hub, event operations, shared resource booking, neighborhood requests, nonprofit operations.

**Business operations (1):** Quality checks.

**Self-hosting and home lab (7):** Service dashboard, maintenance calendar, backup checklist, change log, home-lab inventory, service request board, automation library.

### App Developer Terms

Publishing an app now requires accepting the **CoolCloud App Developer Terms**. The App Store’s Publish tab shows a blocking gate until the developer confirms the terms, and the acceptance is stored per browser. The public terms are linked from the registry, publishing guide and README.

The terms prohibit using an app to bypass CoolCloud Enterprise apps, features, licence checks, seat limits, approvals, audit controls, SSO, encryption or retention; to evade authentication, permissions, consent, ACLs or rate limits; to hide data recipients or exfiltrate data; or to mislabel tiers and redistribute Enterprise-only files. They also cover privacy, ownership, paid apps, updates, removal and liability.

### Playbooks and collection UI

Every Phase 1 app includes a **Playbook** with the purpose of the app, prerequisites, a four-step workflow, a field-by-field guide, a working rhythm and quality checks. The Playbook action also creates a starter record so the app is immediately usable instead of presenting an empty grid.

The shared suite surface now adds:

- Four KPI cards: records, open items, needs attention and items due in the next 30 days.
- Status filter pills generated from the app’s own status values, with live counts.
- Related-app shortcuts, such as Files from a PDF job, Calendar from a family event, or the App Store from a self-hosted service.
- Searchable records with create, edit, delete and empty-state guidance.

### Verification

- All 50 Phase 1 configurations load and every `/api/suite/<app>/<collection>` route returned successfully in the running instance.
- The representative customer help-center app rendered four KPIs, its playbook with four steps and three field notes, and its starter record; the record was then deleted.
- Registry validation passes with `163 apps OK`; 50 entries changed from planned to built-in and 64 remain planned.
- JavaScript syntax checks pass for the suite engine, all six Phase 1 config modules, the aggregator, the shell and the App Store.
- The Publish tab blocked the publishing guide until the developer terms were accepted; the checkbox enabled acceptance, acceptance opened the guide, and the browser was cleared back to the gate for a fresh developer.

**Known limits:** the shared Phase 1 UI and playbook were visually checked on the help-center app, not on all 50 screens individually. Self-hosted service records are still registers; they do not probe service URLs automatically. No AI provider key is configured, so AI suggestions remain untested against a live model.

## 2.1.0 — 2 December 2026

This release expands the official catalogue from 77 to **163 apps**: **49 installable** entries (28 built-in, 14 core, 7 self-hosted services) and **114 planned** catalogue entries. Twenty-eight entries are Enterprise-tier.

### Built now: developer apps

These twelve apps are functional workspace collections with search, create, edit and delete:

| App | Tier |
| --- | --- |
| Engineering projects — epics, issues, releases and milestones | Community |
| Backlog & sprint planning — points, goals, capacity and carryover | Community |
| Bug & incident tracker — severity, service, owner and follow-ups | Community |
| Code review hub — approvals, comments and change links | Enterprise |
| Release manager — plans, testing, approvals and notes | Enterprise |
| API catalog — services, endpoints, owners and docs | Community |
| Architecture decisions — alternatives and follow-up dates | Community |
| Developer portal — ownership, environments and deployment status | Community |
| On-call handoff — incidents, risks and open follow-ups | Community |
| Feature flags & rollouts — stages, approvals and cleanup | Enterprise |
| Technical debt register — impact, systems and remediation | Community |
| Engineering capacity — planned work, support and on-call load | Enterprise |

### AI capabilities added

These are reviewable prompts in the Assistant catalogue. They link sources where available, and every action waits for explicit approval before changing a ticket, posting a comment or triggering a release.

**Developer:** issue-to-plan, pull-request summaries, review companion, test-plan generator, release-note drafts, incident timeline summariser, codebase Q&A, documentation assistant, dependency update explainer, log and error explainer.

**Files:** semantic file search, document Q&A, tag/folder suggestions, contract comparison, field extraction, duplicate detection, document-to-checklist.

**Customers:** customer-facing help assistant, request organiser, conversation summary, meeting follow-up drafts, feedback theme analysis, personalised help suggestions.

### Added to the catalogue

These entries are listed in the App Store now and marked planned. They do not ship code yet.

**Files — Community:** Central file hub, PDF tools, version comparison, media library, secure sharing, templates library, backup and restore, file activity feed.  
**Files — Enterprise:** File requests, document approval, e-signature workflows, digital asset manager, file intake and scanning, archive and retention, project file room.

**Customers — Community:** Customer help center, support portal, feedback board, customer training and certification, customer community, service status page, customer surveys.  
**Customers — Enterprise:** Shared project space, customer onboarding hub, customer success plans, renewal and contract tracker, customer document center, usage and adoption dashboard, customer meeting workspace, billing and service overview.

**Media — Community:** Personal media library, watchlist picker, photos and memories, music library, podcast and audiobook shelf, reading library, game library, media diary, family media space, media inbox, service directory.  
**Media — Enterprise:** Self-hosted media connectors, personal media automations.

**Personal and household — Community:** Home inventory, home maintenance planner, household chores, meal planner and pantry, personal admin tracker, trip organiser, pet care planner, vehicle manager, family calendar, emergency information.

**Community and groups — Community:** Volunteer coordinator, club or association hub, event operations, shared resource booking, neighbourhood requests, nonprofit operations.

**Business operations — Community:** Quality checks.  
**Business operations — Enterprise:** Procurement requests, equipment and asset tracking, incident and problem tracking, capacity and scheduling.

Vendor management, policy and procedure, compliance evidence and the general asset register were already planned in the catalogue: **Vendor tracker** (`cc:vendors`), **Policies & handbook** (`cc:policies`), **Compliance tracker** (`cc:compliance`) and **Asset manager** (`cc:assets`). They remain catalogue-only and are joined by the new, more specific equipment and asset tracking entry.

**Self-hosting and home lab — Community:** Service dashboard, maintenance calendar, backup checklist, change log, home-lab inventory, service request board, automation library.  
**Self-hosted services — Community:** Jellyfin, Immich, Navidrome, Audiobookshelf, alongside the existing Roundcube, Inboxeas and WordPress entries.

### Earlier roadmap entries still listed

The catalogue also carries these older planned entries. They are visible in the App Store with a **planned** badge and have no installer files yet.

**Work management:** Roadmaps, Approvals, Resource planner, Workload & capacity, Service desk.  
**People and operations:** Announcements, Employee directory, Onboarding, Policies & handbook, Asset manager, Expense requests, Training hub, Compliance tracker, Event planner, Vendor tracker, SOP builder.  
**Productivity:** My Day, Inbox, Reminders, Focus mode, Team calendar, Decision register.  
**Content:** Content calendar, Design review, Video updates, Meeting agenda planner, Meeting room scheduler, Polls & surveys, Glossary, Release notes.  
**Operations:** Risk register, Decision approvals.  
**AI:** AI actions, AI understanding, AI planning, AI writing, AI reliability, AI assistants.  
**Customers:** Client portal, Customer support inbox, Proposals & quotes, Contracts tracker, Campaign planner.

### Self-hosting installer

Self-host entries now have **Install & self-host** and **Advanced settings** in the App Store. CoolCloud writes a Docker Compose file under `data/selfhost/<service>/`, supports host port, restart policy and `KEY=VALUE` environment variables, starts the container when Docker is available, reports its running state, and can stop/remove it while keeping its data folder. WordPress gets a MariaDB service automatically.

### Community and Enterprise

Community keeps the core workspace, files, mail, calendar, contacts, editor, tasks, media, assistant, developer basics, personal/home apps, community-group apps and self-hosting tools.

Enterprise adds the advanced operations and accountability apps: approvals, e-signature, retention, project file rooms, customer spaces and success plans, renewals, usage dashboards, billing, code review and release control, feature flags, engineering capacity, procurement, asset tracking, incident/problem management and capacity scheduling. Enterprise entries remain visible in the Community catalogue with an **ENTERPRISE ONLY** badge and no downloadable files.

### AI and interface

- AI app cards and the Assistant status now use an animated rainbow glow.
- The Assistant capability groups use the same rainbow accent.
- The GitHub README and registry page advertise CoolCloud AI and CoolCloud Enterprise.
- The public catalogue marks planned entries and self-host entries separately, and gives AI cards the same rainbow border.

### Verified in this build

- The registry validator passes with `163 apps OK`.
- All changed JavaScript passes `node --check`; the application and catalogue stylesheets have balanced braces.
- The App Store loads 163 apps, the Developer filter shows all 12 developer apps, and the four Enterprise developer apps carry the **ENTERPRISE ONLY** badge.
- A developer-app record was created, listed and deleted through the suite API; the bug and incident form opens with severity, service, owner, status, report and follow-up fields.
- The self-host API lists Docker state, rejects non-self-host IDs, writes a WordPress compose file, returns `needsDocker` when the daemon is stopped, and removes the service again.
- WordPress, Jellyfin and Navidrome compose templates pass `docker compose config`.

### Known limits

- Docker Desktop is installed but its daemon was not running during this build, so no container image was pulled and no service was actually started.
- No AI provider key is configured, so the Assistant capability prompts were not exercised against a live model.
