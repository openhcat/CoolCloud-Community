# CoolCloud project plan

The owner's standing instruction: every prompt runs the cadence below, in order. This file is the detail behind `AGENTS.md`; keep the log at the bottom current.

## Cadence

| # | Work | Per prompt |
| --- | --- | --- |
| 1 | Five flagship apps from the 50-app tracker | 5 apps |
| 2 | One CC NEWS article on the batch subject, researched and cited | 1 article |
| 3 | One security update, verified on the wire | 1 |
| 4 | Feature update | Every 4 days (calendar below) |

Ten batches finish the 50-app program.

## Batch calendar

| Batch | Apps | Subject | Status |
| --- | --- | --- | --- |
| 1 | Central file hub · Secure sharing · Support portal · Service dashboard · Quality checks | The shared power layer (sort, saved filter, CSV, quick keys) | Done — 3 Dec 2026 |
| 2 | Help center · Feedback board · Service status page · Resource booking · Backup checklist | The support stack without the per-seat tax | Done — 3 Dec 2026 |
| 3 | Version comparison · PDF tools · Templates library · Media library · File activity | Documents that review themselves | Done — 3 Dec 2026 |
| 4 | Customer training · Customer community · Surveys · Volunteer coordinator · Club hub | Learning and membership | Done — 3 Dec 2026 |
| 5 | Event operations · Neighborhood requests · Nonprofit operations · Home inventory · Home maintenance | Community operations | Done — 3 Dec 2026 |
| 6 | Household chores · Meal planner · Personal admin · Trip organizer · Pet care | The household OS | |
| 7 | Vehicle manager · Family calendar · Emergency info · Maintenance calendar · Change log | Records that outlive the app | |
| 8 | Home-lab inventory · Service request · Automation library · Service directory · Personal media library | The self-hosted control room | |
| 9 | Watchlist · Photos & memories · Music library · Podcast shelf · Reading library | The library you own | |
| 10 | Game library · Media diary · Family media · Media inbox · Service directory (media) | The household library | |

## App rubric ("100× powerful")

Every app in a batch must ship, at minimum:

1. **Parity** — the features its benchmark leader charges for.
2. **Local-first** — records in your database, exportable as CSV, no plan gate.
3. **Signal** — the card says out loud what needs attention (overdue review, double booking, unproven restore).
4. **KPIs** — four numbers that mean something for that app, not four generic counts.
5. **Playbook** — what to do, in order, with the field help and the cadence.
6. **Audit** — who changed what, readable by Cody with the Defender prompt.

Shared plumbing lives in `instance/web/js/apps/suite.js`: `config.signal(item, items)` renders a warning strip on the card, `config.kpis(items)` replaces the four default numbers.

## Security update log

| Date | Update | Verified |
| --- | --- | --- |
| 3 Dec 2026 | `Permissions-Policy`, `Cross-Origin-Opener-Policy`, HSTS behind HTTPS (instance + repo server) | curl headers |
| 3 Dec 2026 | `Cross-Origin-Resource-Policy: same-origin`, `X-Permitted-Cross-Domain-Policies: none`; session cookies marked `Secure` on direct TLS as well as `X-Forwarded-Proto` | curl headers, `node --check` |
| 3 Dec 2026 | `Content-Security-Policy` baseline (`frame-ancestors 'self'`, `base-uri 'self'`, `object-src 'none'`, `form-action 'self'`) in both server copies; `Permissions-Policy` adds `browsing-topics=()`, `interest-cohort=()`, `display-capture=()` | curl headers on `/`, `/v27/`, `/26/` |
| 3 Dec 2026 | `X-Robots-Tag: noindex, nofollow` on `/api/*` and `/status` in both server copies, so a self-hosted instance's API and status page cannot be indexed while published sites stay indexable | curl headers on `/api/...` and `/status` |

Security checklist every cycle: response headers, cookie flags, `no-store` on API, sign-in throttling, origin check on mutations, path traversal, permission checks on suite collections, secrets never in the client bundle.

## Feature update calendar

One visible capability every four days, taken from the tracker so the plan moves:

| Date | Feature | Where |
| --- | --- | --- |
| 7 Dec 2026 | CSV **import** for suite collections (round-trip with the new export, dry-run preview) | `suite.js` |
| 11 Dec 2026 | Saved views (named filter + sort, shared per account) | `suite.js` |
| 15 Dec 2026 | Bulk select and bulk status change on suite cards | `suite.js` |
| 19 Dec 2026 | Cody read scopes per app with the Defender prompt on every read | `js/v27/cody.js` |
| 2027 Q1 | 27 general availability, 26 feature freeze announced | roadmap |

If a date passes without shipping, ship it first in the next prompt and push the calendar forward.

## Article backlog

1. **The support stack without the per-seat tax** — batch 2. Zendesk Guide, Canny, Statuspage/Instatus, Calendly/Resource Guru, Veeam/restic. *(published 3 Dec 2026)*
2. Documents that review themselves — batch 3 diff, PDF queue and template approval.
3. The household OS — batch 6, why personal software should not need a subscription.
4. Proving a backup — restore drills, RPO/RTO, what "verified" actually means.
5. The 2029 switch — migration, export and rollback for 26 → 27.

## Roadmap to 2029 (short form)

- **2026** — 27 beta, security train, revamp program.
- **2027 Q1** — 27 GA. **Q4** — 26 feature freeze, fixes and security only.
- **2028 Q1** — 27 default for new installs. **Q2–Q3** — all 50 apps through the rubric; 26 read-only. **Q4** — deprecation notice.
- **2029-01-01** — 27 required; 26 retired, files kept for archival reading.

## Log

- **3 Dec 2026** — Batch 5 shipped: event operations, neighborhood requests, nonprofit operations, home inventory and home maintenance gained parity fields plus `signal` and `kpis` (over-budget or past-date event, unrouted urgent report, overdue funder report, overdue service interval, overdue safety task). Article *Community operations run on volunteers and receipts* published. Three repositories created and published: `cc26` (2026 client), `cc27` (27 beta client) and `CoolCloud-SecureConnect`. Dashboard, Files, Calendar and 27 screenshots regenerated; desktop, UI and extension builds refreshed. Next feature update due 7 Dec 2026 (CSV import).
- **3 Dec 2026** — Batch 4 shipped and the suite moved into the repository: training, customer community, surveys, volunteer coordinator and club hub gained parity fields plus `signal` and `kpis` (lapsed certificate, hostless or silent community, closed survey with no responses, scheduled volunteer with pending checks, expired dues or missing consent). `web/js/apps/suite.js`, all fifty configs and `server/api/suite.js` are now tracked, wired into the shell and server, and guarded by `scripts/check-suite.mjs`. CC NEWS gained canonical URLs, Open Graph/Twitter cards, JSON-LD, `sitemap.xml` and `robots.txt`; article *The membership layer is billed by the member* published; Pages enabled with the workflow build type. Security: `X-Robots-Tag: noindex` on API and status. Next feature update due 7 Dec 2026 (CSV import).
- **3 Dec 2026** — Batch 3 shipped: version comparison, PDF tools, templates library, media library and file activity gained parity fields plus `signal` and `kpis` (overdue decision, failed-twice PDF job, stale approved template, expired licence, unreviewed suspicious activity). Backup checklist now counts a never-restored `Protected` service only as Unproven. Article *Documents that review themselves* published. Security: CSP baseline + ad-tracking opt-out in `Permissions-Policy`. Next feature update due 7 Dec 2026 (CSV import).
- **3 Dec 2026** — Batch 2 shipped: help center, feedback board, status page, resource booking and backup checklist gained per-app `signal` and `kpis` (overdue review, critical unplanned request, published outage, double booking, unproven restore). Article published. Security: CORP + cross-domain policy headers, Secure cookies on direct TLS.
- **3 Dec 2026** — 27 beta shipped (new shell at `/v27/`), 26 fixes (docked sidebar, cross-tab idle lock, spotlight removed, TOS gate removed), beta banner + Admin → CoolCloud 27, CC NEWS built and published to Pages, batch 1 power layer (sort, persisted filter, CSV export, quick keys) live in all 50 apps, security headers added.
