# Phase B — Profile Module

## Backend

### User fields
- `avatarUrl`, `avatarPublicId` (Cloudinary)

### Endpoints (`/api/v1/profile`, authenticated)
| Method | Path | Description |
|--------|------|-------------|
| GET | `/profile` | Profile + linked trainer + login history placeholder |
| PATCH | `/profile` | Update firstName, lastName, phone |
| POST | `/profile/avatar` | Multipart `avatar` → Cloudinary `toms/avatars` |
| DELETE | `/profile/avatar` | Remove avatar |

### Environment
```env
CLOUDINARY_URL=cloudinary://API_KEY:API_SECRET@CLOUD_NAME
```
Set in `backend/.env` only — never commit real credentials.

## Frontend

- Route: `/profile` (all authenticated roles)
- `ProfilePage`: photo, personal info, account details, linked trainer, security, login history placeholder
- `UserMenu`: **My Profile** (replaces "Profile (soon)")
- `UserAvatar` in header and profile

## QA

1. Add `CLOUDINARY_URL` to `backend/.env` and restart API.
2. Open **My Profile** from user menu.
3. Upload avatar — appears in header and profile.
4. Edit name/phone — saves and updates header name.
5. Trainer role — see linked trainer card with link to trainer profile.
6. Change password link works.
