# Phase G — Student Portal (Foundation)

See architecture: `docs/PHASE_G_STUDENT_PORTAL_ARCHITECTURE.md`.

## Delivered in this phase

### Public API (`/api/v1/public`)

- Branding, program list, program detail, upcoming sessions
- No authentication required

### Portal UI (extended in Phase J)

- Full multi-page portal at `/portal` — see `docs/PHASE_J_IMPLEMENTATION.md`
- Home, programs, schedule, announcements, events, resources, contact
- Uses organization branding (logo, banner) from Settings (Phase C)

## QA

1. Restart backend.
2. Ensure at least one program is `active` (or `on_hold`).
3. Open `http://localhost:5173/portal` (or your Vite URL).
4. Select a program — detail, community links, and sessions appear when configured.
5. `curl http://localhost:5000/api/v1/public/programs` returns JSON without a token.

## Dependencies

- Phase C: `portalBannerUrl`, logos
- Phase D: `communityLinks` on programs
