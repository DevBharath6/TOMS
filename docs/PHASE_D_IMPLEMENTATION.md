# Phase D — Program Community Links

Adds optional per-program community channel URLs for the future student portal and operations visibility.

## Data model

`Program.communityLinks` (embedded object):

| Field | Type | Notes |
|-------|------|--------|
| `whatsapp` | string | Optional `http`/`https` URL |
| `telegram` | string | Optional `http`/`https` URL |
| `discord` | string | Optional `http`/`https` URL |

Empty strings mean “not set”. Max 500 characters per link.

## Backend

- `backend/src/utils/communityLinks.js` — normalize, validate, apply
- `Program.model.js` — `communityLinks` subdocument
- Create/update program APIs accept `communityLinks` in JSON body (existing `POST /programs`, `PUT /programs/:id`)
- Validation via `program.validation.js`

## Frontend

- **Create/Edit program** — “Community links” card (WhatsApp, Telegram, Discord)
- **Program overview tab** — link buttons when any URL is set (opens in new tab)

Constants: `communityLinkFields`, `defaultCommunityLinks` in `programLabels.js`.

## QA

1. Create a program with WhatsApp + Telegram links — save succeeds.
2. Edit program — links load in the form; clear one link and save.
3. Program detail → Overview — buttons appear only for set links.
4. Invalid URL (e.g. `not-a-url`) — form and API reject with validation message.
5. Existing programs without `communityLinks` — form shows empty fields; overview hides the card.

## Out of scope

- Student portal rendering (Phase G)
- Link click analytics or short URLs
