# CoolCloud Community
<img width="1904" height="928" alt="image" src="https://github.com/user-attachments/assets/bfd25aa3-6dd7-4d6b-b242-56b1ceca3c76" />

**Your own cloud. One install, every tool your team needs.**

> **CoolCloud AI + Enterprise Edition.** Ask across your workspace with source-linked, review-first AI, then unlock the paid Enterprise apps for code review, releases, approvals, retention, customer operations and engineering capacity. [Explore Enterprise →](mailto:coolcloud.getenterprise@hatcat.me)


CoolCloud is a self-hosted collaboration suite: files, calendar, mail, contacts, an editor, tasks and the apps your team actually works in, all on your own hardware under your own accounts. No seat licensing, no outsourced storage, no surprise.

**[CoolCloud website](https://coolcloud.odoo.com/)** — the product site, editions and deployment help.

<details>
<summary><b>Want the Enterprise Version?</b> &nbsp;Click to see what it adds.</summary>

<br />

### CoolCloud Enterprise

Community is the whole platform, permanently free. **Enterprise** is for the team that has to answer to a security review on Monday: the same files, mail, editor and workspace, wrapped in the controls an organisation actually gets audited on.

| Enterprise adds | What you get |
| --- | --- |
| **Your brand, everywhere** | Rename the product, replace the wordmark, logo, sign-in page and edition wallpaper |
| **CoolCloud Defender** | Login lockouts, IP allow/deny lists, country blocks, CLI/API guard and mandatory scanning of every upload and download |
| **SSO and security keys** | OpenID Connect sign-in, WebAuthn security keys, MFA and session/device control |
| **Encryption at rest** | AES-256-GCM vault for secrets and app data, with key management and rotation |
| **Governance** | Audit export, retention schedules, data classification, approval for external sharing, backup verification |
| **SecureConnect** | Network-level access: users reach the instance only through an authorised tunnel |
| **UEM and enrollment** | Devices, managed apps, enrollment codes and the CoolCloud Enrollment mobile app |
| **Full operations apps** | CRM pipeline and forecasting, Finance expenses, recurring invoices and export, Helpdesk, Inventory, Uptime & Status |
| **Workspace at scale** | Portfolios, capacity planning, approval chains, RAID, health scoring and scheduled reports |
| **Priority support** | Deployment review, upgrade help and a direct line to the people who built it |

**[Get Enterprise →](mailto:coolcloud.getenterprise@hatcat.me)** &nbsp;·&nbsp; [Compare editions](docs/COMMUNITY-AND-ENTERPRISE.txt) &nbsp;·&nbsp; [Set up an organisation](docs/guides/ORGANIZATION-SETUP.md)

<sub>This block stays collapsed so the Community README stays about Community. It is not shown anywhere inside a running instance.</sub>

</details>

```bash
git clone https://github.com/openhcat/CoolCloud-Community.git
cd CoolCloud-Community
chmod +x coolcloud            # Linux; on Windows use coolcloud.cmd
node bin/coolcloud.js --install

# after the wizard, start the instance you created
cd ~/coolcloud && ./start.sh  # Windows: start.cmd
```

Then open `http://localhost:8080`.

## Two editions

| | **Community** (this repository) | **Enterprise** (private) |
| --- | --- | --- |
| License | MIT | Commercial |
| Files, Calendar, Mail, Contacts, Editor, Tasks | ✓ | ✓ |
| Connect, Media, Assistant | ✓ | ✓ |
| CRM, Finance, Projects, Studio | ✓ | ✓ |
| App registry, App Store, publishing | ✓ | ✓ |
| Accent colour personalisation | ✓ | ✓ |
| **Rename the product and replace the wordmark/logo** | — | ✓ |
| **CRM pipeline and forecasting, Finance expenses/recurring/export** | — | ✓ |
| **SSO (OpenID Connect) sign-in** | — | ✓ |
| **Encryption at rest for secrets and app data** | — | ✓ |
| **CC Defender: login lockouts, IP allow/deny lists, country blocks, CLI/API guard** | — | ✓ |
| **IP allowlists, password policy, session caps, audit export** | — | ✓ |
| Priority support and deployment review | — | ✓ |
| **Workspace OS: portfolios, capacity planning, approval chains, RAID, health scoring** | ✓ | ✓ |

Community is complete for a small team and permanently free. **CoolCloud Enterprise** adds the branded edition, SSO, encryption at rest, hardening controls and the fuller CRM/Finance apps. More at the [CoolCloud website](https://coolcloud.odoo.com/).

## Screenshots

![CoolCloud dashboard](docs/screenshots/dashboard.png)

| Files | Calendar |
| --- | --- |
| ![Files](docs/screenshots/files.png) | ![Calendar](docs/screenshots/calendar-26.png) |

![CoolCloud 27 beta](docs/screenshots/v27-home.png)

*CoolCloud 27 beta — eight app spaces, a docked sidebar, an autohiding topbar and Cody.*

<!-- APPS-GALLERY:START -->
## Every app, screenshotted

All fifty Phase 1 apps, captured live from the running 26 client at 1280×800. Each thumbnail links to the full-size image in [`docs/screenshots/apps`](docs/screenshots/apps).

<table>
<tr><td align="center" width="20%"><a href="docs/screenshots/apps/file-hub.jpg"><img src="docs/screenshots/apps/file-hub.jpg" width="230" alt="Central file hub screenshot"></a><br><sub><b>Central file hub</b></sub></td><td align="center" width="20%"><a href="docs/screenshots/apps/pdf-tools.jpg"><img src="docs/screenshots/apps/pdf-tools.jpg" width="230" alt="PDF tools screenshot"></a><br><sub><b>PDF tools</b></sub></td><td align="center" width="20%"><a href="docs/screenshots/apps/version-compare.jpg"><img src="docs/screenshots/apps/version-compare.jpg" width="230" alt="Version comparison screenshot"></a><br><sub><b>Version comparison</b></sub></td><td align="center" width="20%"><a href="docs/screenshots/apps/media-library.jpg"><img src="docs/screenshots/apps/media-library.jpg" width="230" alt="Media library screenshot"></a><br><sub><b>Media library</b></sub></td><td align="center" width="20%"><a href="docs/screenshots/apps/secure-sharing.jpg"><img src="docs/screenshots/apps/secure-sharing.jpg" width="230" alt="Secure sharing screenshot"></a><br><sub><b>Secure sharing</b></sub></td></tr>
<tr><td align="center" width="20%"><a href="docs/screenshots/apps/templates-library.jpg"><img src="docs/screenshots/apps/templates-library.jpg" width="230" alt="Templates library screenshot"></a><br><sub><b>Templates library</b></sub></td><td align="center" width="20%"><a href="docs/screenshots/apps/backup-restore.jpg"><img src="docs/screenshots/apps/backup-restore.jpg" width="230" alt="Backup and restore screenshot"></a><br><sub><b>Backup and restore</b></sub></td><td align="center" width="20%"><a href="docs/screenshots/apps/file-activity.jpg"><img src="docs/screenshots/apps/file-activity.jpg" width="230" alt="File activity feed screenshot"></a><br><sub><b>File activity feed</b></sub></td><td align="center" width="20%"><a href="docs/screenshots/apps/help-center.jpg"><img src="docs/screenshots/apps/help-center.jpg" width="230" alt="Customer help center screenshot"></a><br><sub><b>Customer help center</b></sub></td><td align="center" width="20%"><a href="docs/screenshots/apps/support-portal.jpg"><img src="docs/screenshots/apps/support-portal.jpg" width="230" alt="Support portal screenshot"></a><br><sub><b>Support portal</b></sub></td></tr>
<tr><td align="center" width="20%"><a href="docs/screenshots/apps/feedback-board.jpg"><img src="docs/screenshots/apps/feedback-board.jpg" width="230" alt="Feedback board screenshot"></a><br><sub><b>Feedback board</b></sub></td><td align="center" width="20%"><a href="docs/screenshots/apps/customer-training.jpg"><img src="docs/screenshots/apps/customer-training.jpg" width="230" alt="Training & certification screenshot"></a><br><sub><b>Training & certification</b></sub></td><td align="center" width="20%"><a href="docs/screenshots/apps/customer-community.jpg"><img src="docs/screenshots/apps/customer-community.jpg" width="230" alt="Customer community screenshot"></a><br><sub><b>Customer community</b></sub></td><td align="center" width="20%"><a href="docs/screenshots/apps/status-page.jpg"><img src="docs/screenshots/apps/status-page.jpg" width="230" alt="Service status page screenshot"></a><br><sub><b>Service status page</b></sub></td><td align="center" width="20%"><a href="docs/screenshots/apps/surveys.jpg"><img src="docs/screenshots/apps/surveys.jpg" width="230" alt="Customer surveys screenshot"></a><br><sub><b>Customer surveys</b></sub></td></tr>
<tr><td align="center" width="20%"><a href="docs/screenshots/apps/personal-media.jpg"><img src="docs/screenshots/apps/personal-media.jpg" width="230" alt="Personal media library screenshot"></a><br><sub><b>Personal media library</b></sub></td><td align="center" width="20%"><a href="docs/screenshots/apps/watchlist.jpg"><img src="docs/screenshots/apps/watchlist.jpg" width="230" alt="Watchlist picker screenshot"></a><br><sub><b>Watchlist picker</b></sub></td><td align="center" width="20%"><a href="docs/screenshots/apps/photos-memories.jpg"><img src="docs/screenshots/apps/photos-memories.jpg" width="230" alt="Photos & memories screenshot"></a><br><sub><b>Photos & memories</b></sub></td><td align="center" width="20%"><a href="docs/screenshots/apps/music-library.jpg"><img src="docs/screenshots/apps/music-library.jpg" width="230" alt="Music library screenshot"></a><br><sub><b>Music library</b></sub></td><td align="center" width="20%"><a href="docs/screenshots/apps/podcast-shelf.jpg"><img src="docs/screenshots/apps/podcast-shelf.jpg" width="230" alt="Podcast & audiobook shelf screenshot"></a><br><sub><b>Podcast & audiobook shelf</b></sub></td></tr>
<tr><td align="center" width="20%"><a href="docs/screenshots/apps/reading-library.jpg"><img src="docs/screenshots/apps/reading-library.jpg" width="230" alt="Reading library screenshot"></a><br><sub><b>Reading library</b></sub></td><td align="center" width="20%"><a href="docs/screenshots/apps/game-library.jpg"><img src="docs/screenshots/apps/game-library.jpg" width="230" alt="Game library screenshot"></a><br><sub><b>Game library</b></sub></td><td align="center" width="20%"><a href="docs/screenshots/apps/media-diary.jpg"><img src="docs/screenshots/apps/media-diary.jpg" width="230" alt="Media diary screenshot"></a><br><sub><b>Media diary</b></sub></td><td align="center" width="20%"><a href="docs/screenshots/apps/family-media.jpg"><img src="docs/screenshots/apps/family-media.jpg" width="230" alt="Family media space screenshot"></a><br><sub><b>Family media space</b></sub></td><td align="center" width="20%"><a href="docs/screenshots/apps/media-inbox.jpg"><img src="docs/screenshots/apps/media-inbox.jpg" width="230" alt="Media inbox screenshot"></a><br><sub><b>Media inbox</b></sub></td></tr>
<tr><td align="center" width="20%"><a href="docs/screenshots/apps/service-directory.jpg"><img src="docs/screenshots/apps/service-directory.jpg" width="230" alt="Service directory screenshot"></a><br><sub><b>Service directory</b></sub></td><td align="center" width="20%"><a href="docs/screenshots/apps/home-inventory.jpg"><img src="docs/screenshots/apps/home-inventory.jpg" width="230" alt="Home inventory screenshot"></a><br><sub><b>Home inventory</b></sub></td><td align="center" width="20%"><a href="docs/screenshots/apps/home-maintenance.jpg"><img src="docs/screenshots/apps/home-maintenance.jpg" width="230" alt="Home maintenance planner screenshot"></a><br><sub><b>Home maintenance planner</b></sub></td><td align="center" width="20%"><a href="docs/screenshots/apps/household-chores.jpg"><img src="docs/screenshots/apps/household-chores.jpg" width="230" alt="Household chores screenshot"></a><br><sub><b>Household chores</b></sub></td><td align="center" width="20%"><a href="docs/screenshots/apps/meal-planner.jpg"><img src="docs/screenshots/apps/meal-planner.jpg" width="230" alt="Meal planner & pantry screenshot"></a><br><sub><b>Meal planner & pantry</b></sub></td></tr>
<tr><td align="center" width="20%"><a href="docs/screenshots/apps/personal-admin.jpg"><img src="docs/screenshots/apps/personal-admin.jpg" width="230" alt="Personal admin tracker screenshot"></a><br><sub><b>Personal admin tracker</b></sub></td><td align="center" width="20%"><a href="docs/screenshots/apps/trip-organizer.jpg"><img src="docs/screenshots/apps/trip-organizer.jpg" width="230" alt="Trip organizer screenshot"></a><br><sub><b>Trip organizer</b></sub></td><td align="center" width="20%"><a href="docs/screenshots/apps/pet-care.jpg"><img src="docs/screenshots/apps/pet-care.jpg" width="230" alt="Pet care planner screenshot"></a><br><sub><b>Pet care planner</b></sub></td><td align="center" width="20%"><a href="docs/screenshots/apps/vehicle-manager.jpg"><img src="docs/screenshots/apps/vehicle-manager.jpg" width="230" alt="Vehicle manager screenshot"></a><br><sub><b>Vehicle manager</b></sub></td><td align="center" width="20%"><a href="docs/screenshots/apps/family-calendar.jpg"><img src="docs/screenshots/apps/family-calendar.jpg" width="230" alt="Family calendar screenshot"></a><br><sub><b>Family calendar</b></sub></td></tr>
<tr><td align="center" width="20%"><a href="docs/screenshots/apps/emergency-info.jpg"><img src="docs/screenshots/apps/emergency-info.jpg" width="230" alt="Emergency information screenshot"></a><br><sub><b>Emergency information</b></sub></td><td align="center" width="20%"><a href="docs/screenshots/apps/volunteer-coordinator.jpg"><img src="docs/screenshots/apps/volunteer-coordinator.jpg" width="230" alt="Volunteer coordinator screenshot"></a><br><sub><b>Volunteer coordinator</b></sub></td><td align="center" width="20%"><a href="docs/screenshots/apps/club-hub.jpg"><img src="docs/screenshots/apps/club-hub.jpg" width="230" alt="Club or association hub screenshot"></a><br><sub><b>Club or association hub</b></sub></td><td align="center" width="20%"><a href="docs/screenshots/apps/event-operations.jpg"><img src="docs/screenshots/apps/event-operations.jpg" width="230" alt="Event operations screenshot"></a><br><sub><b>Event operations</b></sub></td><td align="center" width="20%"><a href="docs/screenshots/apps/resource-booking.jpg"><img src="docs/screenshots/apps/resource-booking.jpg" width="230" alt="Shared resource booking screenshot"></a><br><sub><b>Shared resource booking</b></sub></td></tr>
<tr><td align="center" width="20%"><a href="docs/screenshots/apps/neighborhood-requests.jpg"><img src="docs/screenshots/apps/neighborhood-requests.jpg" width="230" alt="Neighborhood requests screenshot"></a><br><sub><b>Neighborhood requests</b></sub></td><td align="center" width="20%"><a href="docs/screenshots/apps/nonprofit-ops.jpg"><img src="docs/screenshots/apps/nonprofit-ops.jpg" width="230" alt="Nonprofit operations screenshot"></a><br><sub><b>Nonprofit operations</b></sub></td><td align="center" width="20%"><a href="docs/screenshots/apps/quality-checks.jpg"><img src="docs/screenshots/apps/quality-checks.jpg" width="230" alt="Quality checks screenshot"></a><br><sub><b>Quality checks</b></sub></td><td align="center" width="20%"><a href="docs/screenshots/apps/service-dashboard.jpg"><img src="docs/screenshots/apps/service-dashboard.jpg" width="230" alt="Service dashboard screenshot"></a><br><sub><b>Service dashboard</b></sub></td><td align="center" width="20%"><a href="docs/screenshots/apps/maintenance-calendar.jpg"><img src="docs/screenshots/apps/maintenance-calendar.jpg" width="230" alt="Maintenance calendar screenshot"></a><br><sub><b>Maintenance calendar</b></sub></td></tr>
<tr><td align="center" width="20%"><a href="docs/screenshots/apps/backup-checklist.jpg"><img src="docs/screenshots/apps/backup-checklist.jpg" width="230" alt="Backup checklist screenshot"></a><br><sub><b>Backup checklist</b></sub></td><td align="center" width="20%"><a href="docs/screenshots/apps/home-lab-changelog.jpg"><img src="docs/screenshots/apps/home-lab-changelog.jpg" width="230" alt="Change log screenshot"></a><br><sub><b>Change log</b></sub></td><td align="center" width="20%"><a href="docs/screenshots/apps/home-lab-inventory.jpg"><img src="docs/screenshots/apps/home-lab-inventory.jpg" width="230" alt="Home-lab inventory screenshot"></a><br><sub><b>Home-lab inventory</b></sub></td><td align="center" width="20%"><a href="docs/screenshots/apps/service-request.jpg"><img src="docs/screenshots/apps/service-request.jpg" width="230" alt="Service request board screenshot"></a><br><sub><b>Service request board</b></sub></td><td align="center" width="20%"><a href="docs/screenshots/apps/automation-library.jpg"><img src="docs/screenshots/apps/automation-library.jpg" width="230" alt="Automation library screenshot"></a><br><sub><b>Automation library</b></sub></td></tr>
</table>
<!-- APPS-GALLERY:END -->

## Clients and version repositories

| Repository | What it is |
| --- | --- |
| [cc26](https://github.com/openhcat/cc26) | The stable 2026 client, supported until 1 January 2029 |
| [cc27](https://github.com/openhcat/cc27) | The 27 beta client: eight spaces, autohiding topbar and Cody |
| [CoolCloud-SecureConnect](https://github.com/openhcat/CoolCloud-SecureConnect) | The Rust desktop VPN client with enrollment, PIN gate and autostart |
| [CoolCloud-Community](https://github.com/openhcat/CoolCloud-Community) | The full application, server and CC NEWS |

---

## What's inside

| App | What it does |
| --- | --- |
| **Files** | Folder tree, uploads, downloads, versions of your own text files, previews, streaming playback |
| **Calendar** | Multiple calendars, all-day events, month/week/day views |
| **Mail** | Connect any SMTP server to send, and any IMAP server to read your inbox |
| **Contacts** | People, organisations, notes, quick actions |
| **Editor** | Built-in text/Markdown editing, and office documents edited in place by a Collabora server CoolCloud hosts for you |
| **Tasks** | The base app: lists, due dates, priorities, done state |
| **Search** | One box over your files, apps, people, events and tasks — plus server config for admins |
| **Admin** | Users, quotas, storage, server health, error log, app toggles, app store, and appearance (accent colour) |

### Essentials Pack (optional at install)

| App | What it does |
| --- | --- |
| **Connect** | A real workspace: channels, direct messages, invites with Activity alerts, peer-to-peer voice/video and a private test call |
| **Media** | Photo and video library with a real player, straight from your Files |
| **Assistant** *(BETA)* | An assistant that can see your CoolCloud. Bring your own key |
| **CRM** | A focused contacts book: people, companies, email, phone and notes |
| **Finance** | Simple invoicing: number, client, amount, dates and status |
| **Projects** | Boards, tasks, owners and progress for the work you ship |
| **Studio** | Share links and file review: publish, expire and revoke links, read and reply to comments |

The Essentials Pack apps are real packages served by the app registry — installing the pack is the same code path as installing anything else from the store.

The Community CRM and Finance are deliberately small: a contacts book and an invoice list. **CoolCloud Enterprise** replaces them with fuller apps — a deal pipeline with forecasting, expenses, recurring invoices and CSV export — plus SSO, encryption at rest and the security policy controls described below.

---

## Install

**Requirements:** Linux or Windows with Node.js 24+ (and Python 3.8+ only if you want the standalone remote CLI).

```bash
git clone https://github.com/openhcat/CoolCloud-Community.git
cd CoolCloud-Community
node bin/coolcloud.js --install
```

`--install` walks you through:

1. **Where to install** — a directory that will hold config, data and apps
2. **Storage** — a cap in GB, or `Unlimited` (uses whatever the machine gives it)
3. **Accounts** — how many users the server may hold, or Unlimited
4. **The first admin account**
5. **Essentials Pack** — Connect, Media, Assistant, CRM, Finance, Projects and Studio, if you want them
6. **The optional CLI** — a launcher for the standalone remote CLI, if you want one

It pulls the app catalogue from the [Official App Registry](https://github.com/openhcat/cc-appregistry), installs the pack you chose, writes the config, creates the admin and prints:

```
  Welcome to CoolCloud

  [x] Delete unnecessary setup files (RECOMMENDED)
  [ ] Start CoolCloud now (OPTIONAL)
```

On Windows, use `node bin\coolcloud.js --install` or the `coolcloud.cmd` shim.

### After install

```bash
cd /path/you/chose
./start.sh                  # Linux
start.cmd                   # Windows
```

Or run the CLI directly: `./coolcloud --start`.

CoolCloud listens on `0.0.0.0:8080` by default. Put it behind a reverse proxy with TLS for anything beyond your LAN — see [`docs/HOSTING.txt`](docs/HOSTING.txt) and [`docs/DOMAIN-TLS-DDNS.txt`](docs/DOMAIN-TLS-DDNS.txt), which covers custom domains and dynamic DNS step by step.

The **globe** at the bottom of the sidebar opens the [CoolCloud website](https://coolcloud.odoo.com/) from inside the app.

---

## The CLI

The CLI is available in two flavours: the bundled Node CLI (inside the repo, no install step) and a single-file Python CLI that talks to a running server from anywhere.

```bash
coolcloud --login                       # enter server URL, username, password
coolcloud --status                      # server health
coolcloud --install cc:files            # an app by developer:name
coolcloud --install cc:crm              # from the registry
coolcloud --install acme:notes dir=./notes   # install from a local folder
coolcloud --config edit                 # opens config.json in nano / vim / notepad
coolcloud --config show
coolcloud --users list --add sam
```

Standalone (no repo needed):

```bash
python3 cc-cli/coolcloud.py --login
python3 cc-cli/coolcloud.py --install cc:crm
```

See [`docs/CLI.txt`](docs/CLI.txt).

---

## The app registry

Apps are not bundled in this repository. CoolCloud pulls its app catalogue from the registry at setup and at every start if the catalogue is empty, so the platform and the apps can be versioned and distributed separately.

The default is the **Official CoolCloud App Registry**:

- Catalogue: [`registry.json`](https://github.com/openhcat/cc-appregistry/blob/main/registry.json)
- Browse by category: https://openhcat.github.io/cc-appregistry/
- Publish an app: https://openhcat.github.io/cc-appregistry/publish.html

**Admin → App Store** opens on **Explore**, with the Official App Registry selected. Filter by category (Files, Productivity, Business, Communication, Media, AI, Developer), search by name or tag, and install in one click. **Refresh** re-fetches every registry; **Publish** explains how to add an app.

Any other registry works too — yours, your company's, or a community one:

```json
{
  "schema": "coolcloud.registry/2",
  "name": "Acme Apps",
  "repo": "https://github.com/acme/coolcloud-apps.git",
  "categories": ["Productivity"],
  "apps": [
    {
      "id": "acme:notes",
      "name": "Notes",
      "developer": "acme",
      "version": "1.0.0",
      "description": "Shared notes for the team.",
      "icon": "fa-solid fa-note-sticky",
      "category": "Productivity",
      "path": "apps/notes",
      "files": ["manifest.json", "web/index.html"]
    }
  ]
}
```

Add it under **Admin → App Store → Add registry**, then install with one click or `coolcloud --install acme:notes`. Format details in [`docs/APPSTORE-REGISTRY.txt`](docs/APPSTORE-REGISTRY.txt).

---

## Building apps

Apps are plain directories with a `manifest.json` and a web entry point. They reuse the CoolCloud design system, so everything matches out of the box.

```
apps/my-notes/
├── manifest.json
├── web/
│   ├── index.html
│   └── app.css
├── README.md
└── screenshot.png
```

```json
{
  "id": "acme:notes",
  "name": "Notes",
  "developer": "acme",
  "version": "1.0.0",
  "description": "Shared notes for the team.",
  "icon": "fa-solid fa-note-sticky",
  "category": "Productivity",
  "entry": "web/index.html",
  "permissions": ["storage"]
}
```

Install it locally with `coolcloud --install acme:notes dir=./my-notes`, then publish it by adding an entry to the registry. Read [`docs/BUILDING-APPS.txt`](docs/BUILDING-APPS.txt), the [publishing guide](https://openhcat.github.io/cc-appregistry/publish.html) and [`docs/DESIGN-SYSTEM.txt`](docs/DESIGN-SYSTEM.txt).

---

## Architecture

```
bin/coolcloud.js      CLI: install, start, login, install apps, config
cc-cli/coolcloud.py   standalone remote CLI (stdlib only)
server/               zero-dependency HTTP server (node:http, node:sqlite)
  api/                route modules
web/                  the UI: design system + ES-module apps, no build step
docs/                 everything you need in .txt form
EDITION               community or enterprise
<instance>/apps/       app catalogue pulled from the registry
<instance>/data/apps/  installed app packages
```

- **Apps:** the catalogue is fetched from the registry, not shipped in the source tree; core app manifests are `runtime: "core"`, packages are downloaded file by file and validated
- **Storage:** SQLite for metadata (`data/db.sqlite`), plain files on disk for content (`data/files/`)
- **Auth:** scrypt password hashes, HttpOnly session cookies, `Authorization: Bearer` for the CLI
- **Realtime:** a small RFC 6455 WebSocket implementation, used by Connect
- **Dependencies:** none outside the Node standard library

---

## Security

- Self-hosted: data never leaves your machine unless you point an integration at it
- Passwords hashed with scrypt (N=16384) and per-user salts
- Sessions are random 256-bit tokens, hashed at rest, revocable from Admin
- File APIs are path-normalised and scoped to the data directory; no traversal
- Registry packages are downloaded by manifest, with paths confined to the package and a 4 MB per-file cap
- Admin-only surfaces (server config, error log, app store, user management) are enforced server-side
- Mail credentials are stored server-side and never returned to the browser

See [`docs/SECURITY.txt`](docs/SECURITY.txt).

---

## Guides

Step-by-step, written for the person doing the work rather than the person who wrote the code:

- [Set up an organisation](docs/guides/ORGANIZATION-SETUP.md) — workspaces, departments, teams, roles, guests and the first projects
- [Run CoolCloud Enterprise](docs/guides/ENTERPRISE-DEPLOYMENT.md) — branding, SSO, Defender, SecureConnect, encryption and upgrades
- [Workspace handbook](docs/guides/WORKSPACE-GUIDE.md) — projects, tasks, views, sprints, goals, docs, chat, automations and intake
- [Security and compliance](docs/guides/SECURITY-AND-COMPLIANCE.md) — audit, retention, classification, backup and evidence
- [Clients and enrollment](docs/guides/CLIENTS-AND-ENROLLMENT.md) — desktop, extensions, mobile enrollment and device management
- [All guides](docs/guides/README.md)

## Docs

- [`docs/HOSTING.txt`](docs/HOSTING.txt) — TLS, reverse proxy, systemd, backups
- [`docs/DOMAIN-TLS-DDNS.txt`](docs/DOMAIN-TLS-DDNS.txt) — your own domain, HTTPS, Cloudflare Tunnel, DDNS hosts
- [`docs/CLI.txt`](docs/CLI.txt) — every command
- [`docs/CONFIG.txt`](docs/CONFIG.txt) — config keys
- [`docs/API.txt`](docs/API.txt) — HTTP API
- [`docs/BUILDING-APPS.txt`](docs/BUILDING-APPS.txt) — write your own app
- [`docs/APP-MANIFEST.txt`](docs/APP-MANIFEST.txt) — manifest reference
- [`docs/APPSTORE-REGISTRY.txt`](docs/APPSTORE-REGISTRY.txt) — registry format and the official registry
- [`docs/COMMUNITY-AND-ENTERPRISE.txt`](docs/COMMUNITY-AND-ENTERPRISE.txt) — editions and branding
- [`docs/DESIGN-SYSTEM.txt`](docs/DESIGN-SYSTEM.txt) — tokens and components
- [`docs/EDITOR-OFFICE.txt`](docs/EDITOR-OFFICE.txt) — Collabora / OnlyOffice via Docker
- [`docs/SECURITY.txt`](docs/SECURITY.txt) — the security model and its limits

## License

MIT. Do what you want with it; keep the notice. The Enterprise edition is licensed separately — see the [CoolCloud website](https://coolcloud.odoo.com/) or write to coolcloud.getenterprise@hatcat.me.
