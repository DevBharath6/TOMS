# Phase H — Advertisement Management

## Database

**Collection:** `advertisements` (`Advertisement.model.js`)

| Field | Type | Notes |
|-------|------|--------|
| title | String | required |
| subtitle, description | String | |
| imageUrl, imagePublicId | String | Cloudinary |
| ctaLabel, ctaUrl | String | |
| displayOrder | Number | sort within area |
| startDate, endDate | Date | scheduling |
| status | enum | `draft`, `active`, `expired` |
| advertisementType | enum | hero_banner, announcement, placement_highlight, event, promotional_card |
| displayArea | enum | auto from type if omitted |

**Indexes:** `{ status, displayArea, displayOrder }`, `{ startDate, endDate }`, `{ advertisementType, status }`

## API (`/api/v1/advertisements`)

Auth required. Roles: `super_admin`, `operations`.

| Method | Path | Action |
|--------|------|--------|
| GET | `/` | List (filters: status, type, area, search) |
| POST | `/` | Create |
| GET | `/:id` | Detail |
| PUT | `/:id` | Update |
| POST | `/:id/image` | Upload image (Cloudinary) |
| DELETE | `/:id/image` | Remove image |
| DELETE | `/:id` | Delete |

**Public read:** `GET /api/v1/public/advertisements?area=…` (rate-limited, no auth).

## Backend files

- `backend/src/models/Advertisement.model.js`
- `backend/src/modules/advertisements/advertisement.validation.js`
- `backend/src/modules/advertisements/advertisement.service.js`
- `backend/src/modules/advertisements/advertisement.controller.js`
- `backend/src/modules/advertisements/advertisement.routes.js`

## Frontend files

- `frontend/src/modules/advertisements/` — list, create, edit, detail, form, hooks, service, routes

## RBAC

- Permissions: `ADVERTISEMENTS_VIEW`, `ADVERTISEMENTS_MANAGE` (see `frontend/src/constants/rbac.js`)
- Nav gated via `permissions.js`

## Audit

Activity log actions: `create`, `update` on entity `advertisement`.

## QA checklist

1. Login as `operations` or `super_admin`.
2. Create each advertisement type; upload image; set dates and `active` status.
3. Open `/portal` — hero carousel, announcement strip, events, placement highlights show active items in range.
4. Set status `expired` or past `endDate` — item hidden on portal.
5. `GET /api/v1/public/advertisements` without token returns grouped areas.
