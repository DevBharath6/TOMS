# Phase E — Multi-Trainer Sessions

## Model

| Entity | Field | Notes |
|--------|-------|--------|
| Session | `trainerId` | Primary trainer (unchanged) |
| Session | `secondaryTrainerIds[]` | Co-trainers on the session |
| Program | `secondaryTrainerIds[]` | Co-trainers on the program roster |

`Program.trainerIds` remains the union of primary + secondary for assignment queries.

## Backend

- `backend/src/utils/trainerIds.js` — normalize, roster sync, access checks
- Conflict detection checks primary and secondaries (`$or` on trainerId / secondaryTrainerIds)
- `assertNoConflictsForTrainers` runs conflict checks for each assigned trainer
- Trainer list filter: sessions where user is primary **or** secondary
- Trainer role can view/complete sessions they are assigned to as secondary

## Frontend

- `SecondaryTrainerSelect` checkbox list on program and session forms
- Program overview shows secondary trainers
- Session detail and table show co-trainers

## QA

1. Edit program — assign primary + two secondaries — save and reload.
2. Create session with secondary trainers — save; verify conflict if secondary is double-booked.
3. Log in as secondary trainer — session appears under My Sessions / calendar filter.
4. Reschedule session — secondaries preserved on new session record.
