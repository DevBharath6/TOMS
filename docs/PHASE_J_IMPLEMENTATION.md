# Phase J — Public Student Portal

## Overview

Public-facing site at `/portal` (no login). All data from TOMS public APIs only.

## Public API (`/api/v1/public`)

Rate-limited (`publicRateLimit.middleware.js`). No JWT.

| Endpoint | Purpose |
|----------|---------|
| GET `/branding` | logo, org name, portal banner |
| GET `/programs` | catalog (`?search=`) |
| GET `/programs/:code` | detail, trainers, communityLinks, resources |
| GET `/programs/:code/sessions` | upcoming sessions (multi-trainer names) |
| GET `/advertisements` | by area or full homepage bundle |
| GET `/contact` | contact block from settings |

## Portal pages

| Route | Page |
|-------|------|
| `/portal` | Home — hero carousel, highlights, program teaser |
| `/portal/programs` | Program catalog + search |
| `/portal/programs/:code` | Program detail — duration, trainers, community links, sessions, resources |
| `/portal/schedule` | Upcoming sessions across programs |
| `/portal/announcements` | Announcement strip ads |
| `/portal/events` | Event-type ads |
| `/portal/resources` | Static + program-linked resources |
| `/portal/contact` | Contact form/info |

## Frontend files

- `frontend/src/modules/student-portal/layouts/PortalLayout.jsx`
- `frontend/src/modules/student-portal/pages/*`
- `frontend/src/modules/student-portal/routes/portalRoutes.jsx`
- `frontend/src/modules/student-portal/components/` — `SessionCard`, `CommunityLinks`, hero carousel, etc.
- `frontend/src/services/publicApi.js`
- Router: `portalRoutes` in `AppRoutes.jsx` (replaces legacy single-page preview)

## Features

- Hero carousel (active `hero_banner` ads)
- Advertisement sections by display area
- Program search
- Session cards: date, time, trainer(s), join link (`target="_blank"`)
- Community links: WhatsApp, Telegram, Discord, Community URL
- Responsive header/footer with org logo from branding

## Program enhancements (cross-phase)

`communityLinks.communityUrl` on programs — admin form + portal display.

## Admin UX (partial)

- Command palette: **Ctrl+K** / **Cmd+K** (`CommandPalette.jsx` in dashboard layout)
- Reusable `Breadcrumbs.jsx` for module pages
- Branding: sidebar/navbar (`BrandingMark`) + portal header/footer

## Cross-cutting fixes (this delivery)

- Session list/calendar filter: trainer + search no longer overwrite `$or` (uses `$and`)
- `communityUrl` in program Zod schema and submit payload
- Portal routes registered in `routes.js` `PUBLIC_ROUTES`

## QA checklist

1. Backend running; at least one active program and optional sessions with join URLs.
2. Visit `/portal` — branding logo, nav, home carousel.
3. Search programs; open detail — trainers, community links, sessions.
4. Schedule page lists upcoming sessions; join opens new tab.
5. Announcements/events pages show active ads only.
6. No auth header on public API calls; rate limit returns 429 only under abuse test.

## Related docs

- `docs/PHASE_G_STUDENT_PORTAL_ARCHITECTURE.md`
- `docs/PHASE_H_IMPLEMENTATION.md`, `docs/PHASE_I_IMPLEMENTATION.md`
