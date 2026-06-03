# Phase G — Student Portal Architecture

## Goals

Provide students read-only visibility into their training program without TOMS login, per `docs/TOMS_SRD_v1.md` §15.

## Architecture (v1)

```mermaid
flowchart LR
  subgraph public [Public - no JWT]
    PortalUI["/portal React preview"]
    PublicAPI["/api/v1/public/*"]
  end
  subgraph ops [Operations app]
    TOMS["TOMS admin UI"]
  end
  DB[(MongoDB)]
  TOMS --> DB
  PublicAPI --> DB
  PortalUI --> PublicAPI
```

- **Separate concern from admin app** — same API host, unauthenticated public routes
- **Data source** — active programs, upcoming scheduled sessions, org branding, community links (Phase D), banners (Phase C)
- **No PII beyond** what ops already expose (trainer names, meeting links)

## Public API (implemented)

| Method | Path | Description |
|--------|------|-------------|
| GET | `/public/branding` | Org name, logo, portal banner, theme |
| GET | `/public/programs` | List publishable programs |
| GET | `/public/programs/:code` | Program detail by `programCode` |
| GET | `/public/programs/:code/sessions` | Upcoming scheduled sessions |

Publishable statuses: `active`, `on_hold`, plus legacy `in_progress`, `running`, `planned`; completed programs visible on detail endpoint.

## Frontend preview

- Route: `/portal` (public, no auth)
- `frontend/src/modules/student-portal/pages/StudentPortalPage.jsx`
- Uses `frontend/src/services/publicApi.js`

## Not in v1

- Student authentication
- Announcements collection
- Per-student program assignment (requires Student domain — Phase I)
- Dedicated subdomain / separate Vite app deploy
- Rate limiting / CDN (add at deploy time)

## Next steps (Phase G+)

1. Extract portal into `student-portal/` Vite app when branding/styling diverges
2. Add `GET /public/announcements` when announcements module exists
3. Filter sessions by student cohort when Student entity exists
4. Optional program `isPublicOnPortal` flag for ops-controlled publishing
