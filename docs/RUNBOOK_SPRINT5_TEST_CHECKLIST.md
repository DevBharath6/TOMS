# Sprint 5 Runbooks — Manual Test Checklist

Run after `npm run migrate:runbooks` if you have data from before Sprint 5 enhancements.

## Prerequisites

- Backend running (`npm run dev` in `backend/`)
- Frontend running (`npm run dev` in `frontend/`)
- Ops user + at least one trainer with linked user account
- Program with at least one assigned trainer (`primaryTrainerId` or `trainerIds`)

---

## 1. Import & validation

- [ ] Download template from **Runbooks → Import** — confirm **Topic UID** column exists
- [ ] Upload file with duplicate Topic UID → validation shows error, import blocked
- [ ] Upload file with **Depends On** referencing missing UID → warning shown, import still allowed
- [ ] Import with program, assigned trainer, track → runbook created as **draft**
- [ ] Metadata shows **program code**, track, assigned trainer name

## 2. Analytics

- [ ] Runbook detail shows analytics cards (total topics, completed, pending, coverage, **expected hours**)
- [ ] Change item status to **completed** → coverage and expected hours update after refresh
- [ ] Program **Runbooks** tab shows analytics on active approved runbook

## 3. Online items & reorder

- [ ] On **draft** runbook: drag row to new position → order persists after refresh
- [ ] Add row with Topic UID + topic + hours → appears in list
- [ ] Delete row → count and analytics update
- [ ] **Approved** runbook: curriculum fields locked; delivery fields (status, actual date, remarks, session generated) editable
- [ ] Complete a linked session → runbook item auto-updates (status completed, actual date, session generated yes); analytics refresh

## 4. Workflow

- [ ] Submit draft → status **in_review**
- [ ] Ops **Approve** → status **approved**, program active runbook set
- [ ] Prior approved version → **outdated**
- [ ] Ops **Reject** with remarks → back to **draft**

## 5. Trainer RBAC

- [ ] Trainer login → **My Runbooks** lists only assigned runbooks
- [ ] Trainer can edit items on own **draft** / **in_review** runbook
- [ ] Trainer cannot see Approve / Archive / Import (ops only)
- [ ] Trainer cannot open another trainer’s runbook (403)

## 6. Leave (smoke)

- [ ] Approve **WFH** leave → scheduling session shows **warning**, not hard block
- [ ] Approve **casual/sick** leave on session day → hard block on session create

---

## Migration

```bash
cd backend
npm run migrate:runbooks
```

Verify no warnings in console, or assign `assignedTrainerId` manually for any flagged runbooks.
