# Security Specification for DAYFORM Firestore

## 1. Data Invariants
- **User Ownership & Isolation**: All user-specific records (`habits`, `tasks`, `goals`, `activity`, `sleep`, `waterLogs`, `meals`, `journal`) and profiles strictly reside under `/users/{userId}` where `request.auth.uid == userId`.
- **Identity Invariant**: The `userId` property within every sub-document must match the path's `{userId}` and `request.auth.uid`.
- **No Blanket Public Reads**: No collection permits unauthenticated or foreign user reads. All documents are only readable by their respective authenticated owner.
- **Strict Key Enforcements**: Payloads must strictly conform to declared schema fields; no shadow fields (e.g. `isAdmin`, `isSuperUser`) are permitted.
- **Volumetric Boundaries**: String sizes are bounded (`name <= 140`, `title <= 200`, `text <= 5000`) and numeric fields must be non-negative.

## 2. The "Dirty Dozen" Threat Payloads
1. **Unauthenticated Read**: Attempting to read `/users/user_abc/habits` with `request.auth == null` -> `PERMISSION_DENIED`.
2. **Foreign User Write**: Authenticated user `user_1` attempting to write to `/users/user_2/tasks/task_1` -> `PERMISSION_DENIED`.
3. **Shadow Privilege Escalation**: User attempting to create `/users/user_1` with payload containing `{ "isAdmin": true, "role": "admin" }` -> `PERMISSION_DENIED`.
4. **ID Poisoning Attack**: User injecting a 2KB junk string as the document ID `/users/user_1/habits/{2KB_string}` -> `PERMISSION_DENIED`.
5. **Missing Required Fields**: Attempting to create a `Habit` without a `cat` or `name` field -> `PERMISSION_DENIED`.
6. **Volumetric Denial-of-Wallet Overflow**: Submitting a `Task` with a `title` exceeding 200 characters -> `PERMISSION_DENIED`.
7. **Negative Number Injection**: Submitting an `Activity` with `min: -50` or `steps: -4000` -> `PERMISSION_DENIED`.
8. **Invalid Enum Poisoning**: Submitting a `Meal` with `cat: "MidnightFeast"` (not in `["Breakfast", "Lunch", "Dinner", "Snack"]`) -> `PERMISSION_DENIED`.
9. **Tampering with Immutable User ID**: Updating a task on `/users/user_1/tasks/t1` with `incoming().userId == "user_2"` -> `PERMISSION_DENIED`.
10. **Orphaned Write**: Writing to a subcollection without matching path authorization -> `PERMISSION_DENIED`.
11. **Malicious Zero-Duration Sleep**: Submitting a sleep record where bed time equals wake time or with invalid string shapes -> `PERMISSION_DENIED`.
12. **Foreign Journal Exfiltration**: Querying `/users/user_victim/journal` from `user_attacker` -> `PERMISSION_DENIED`.

## 3. Test Verification
All operations matching the Dirty Dozen must strictly resolve to `PERMISSION_DENIED` under `firestore.rules`.
