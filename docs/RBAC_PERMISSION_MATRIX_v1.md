# RBAC Permission Matrix v1

Actions: **V** View · **C** Create · **E** Edit · **D** Delete · **A** Approve

| Module | super_admin | operations | trainer | sales |
|--------|:-----------:|:----------:|:-------:|:-----:|
| Dashboard | V | V | V | V |
| Clients | V,C,E,D | V,C,E | V | V,C,E |
| Programs | V,C,E,D | V,C,E,D | V* | — |

Program lifecycle (Phase A): `draft`, `active`, `on_hold`, `completed`, `archived` — no hard delete.
| Trainers | V,C,E,D | V,C,E,D | V* | — |
| Rooms | V,C,E,D | V,C,E,D | V | — |
| Sessions | V,C,E,D | V,C,E,D | V*,E† | — |
| Calendar | V,E‡ | V,E‡ | V | — |
| Runbooks | V,C,E,D,A | V,C,E,D,A | V,E§ | — |
| Leaves | V,C,E,D,A | V,C,E,A | V,C | — |
| Reports | V | V | V¶ | — |
| Settings | V,E | — | — | — |
| Users | V,C,E,D | — | — | — |

\* Assigned programs / own profile only  
† Own sessions: complete, notes  
‡ Reschedule sessions (drag)  
§ Own runbooks; delivery fields when approved  
¶ Limited reports (trainer utilization self-scope future)  
**A** = Approve/reject (runbooks, leaves)

Implementation: `frontend/src/constants/rbac.js` + `ROUTE_ACCESS` in `permissions.js`.
