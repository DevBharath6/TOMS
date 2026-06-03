# Phase C — Cloudinary Foundation

Extends Phase B avatar upload with shared media infrastructure and uploads for organization branding, programs, and trainers. Advertisement images remain in Phase H.

## Backend

### Shared infrastructure
- `backend/src/constants/mediaFolders.js` — Cloudinary folder paths
- `backend/src/services/mediaUpload.service.js` — `replaceCloudinaryImage`, `clearCloudinaryImage`

### Model fields
| Entity | Fields |
|--------|--------|
| OrganizationSettings | `logoPublicId`, `portalBannerUrl`, `portalBannerPublicId` |
| Program | `bannerUrl`, `bannerPublicId` |
| Trainer | `profileImagePublicId` |

### Endpoints

| Method | Path | Role | Description |
|--------|------|------|-------------|
| POST | `/settings/logo` | super_admin | Organization logo |
| DELETE | `/settings/logo` | super_admin | Remove logo |
| POST | `/settings/portal-banner` | super_admin | Student portal banner |
| DELETE | `/settings/portal-banner` | super_admin | Remove portal banner |
| POST | `/programs/:id/banner` | super_admin, operations | Program banner |
| DELETE | `/programs/:id/banner` | super_admin, operations | Remove program banner |
| POST | `/trainers/:id/photo` | super_admin, operations | Trainer profile photo |
| DELETE | `/trainers/:id/photo` | super_admin, operations | Remove trainer photo |

All uploads use multipart field `avatar` (5 MB, JPEG/PNG/WebP/GIF). Requires `CLOUDINARY_URL` in `backend/.env`.

### Cloudinary folders
- `toms/logos` — organization logo
- `toms/portal/banners` — student portal banner
- `toms/programs` — program banners
- `toms/trainers` — trainer photos
- `toms/avatars` — user avatars (Phase B)
- `toms/advertisements` — reserved for Phase H

### Profile service
Refactored to use `mediaUpload.service`. Trainer avatars sync `profileImage` and `profileImagePublicId` when the user uploads their own avatar.

## Frontend

- `frontend/src/services/mediaUpload.js` — shared multipart helper
- `frontend/src/components/common/ImageUpload.jsx` — reusable upload UI
- **Settings** — logo and portal banner upload (replaces manual logo URL field)
- **Program detail** — banner card for operations/super_admin
- **Trainer profile** — photo upload for operations/super_admin

Public branding API (`GET /settings/branding`) includes `portalBannerUrl`.

## QA

1. Ensure `CLOUDINARY_URL` is set and restart the API.
2. **Settings → Branding** — upload logo; confirm header branding updates.
3. Upload student portal banner; confirm it persists after reload.
4. **Program detail** — upload/remove banner.
5. **Trainer profile** — upload/remove trainer photo (ops).
6. **My Profile** — avatar still works; trainer record stays in sync.

## Out of scope (later phases)

- Advertisement CRUD and images (Phase H)
- Student portal consumption of `portalBannerUrl` (Phase G)
