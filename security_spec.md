# Security Specification — Onet Páry Firestore Rules

## 1. Data Invariants
1. **Strict Single-Owner Isolation**: `/users/{userId}` can ONLY be read (`get`), created, updated, or deleted by the authenticated user whose `request.auth.uid == userId` AND whose Google account has `request.auth.token.email_verified == true`.
2. **Zero Collection Enumeration**: `allow list` on `/users` is strictly forbidden (`false`), preventing any user or unauthenticated caller from scraping accounts.
3. **No PII Stored in Firestore**: User display names, emails, and avatars are read solely from Firebase Auth (`auth.currentUser`) and never written to Firestore.
4. **Strict Key Allowlist & Schema Bounds**: Every field on `UserProgress` is strictly validated for type, numeric range, string `.size()` / regex pattern, and map `.size() <= 100`. Shadow/ghost fields (such as `isAdmin`, `role`, `isVerified`) are rejected.
5. **Immutable Ownership & Temporal Integrity**: `uid` and `createdAt` are immutable after creation; `createdAt` (on create) and `updatedAt` (on create & update) MUST equal `request.time`.

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Return PERMISSION_DENIED)
1. **Unauthenticated Read**: `get(/users/uidA)` with `auth = null`.
2. **Cross-User Read**: `get(/users/uidB)` as authenticated user `uidA`.
3. **Collection Scraping**: `list(/users)` as authenticated user `uidA`.
4. **Unverified Email Write**: `create(/users/uidA)` when `request.auth.token.email_verified == false`.
5. **Identity Spoofing on Create**: `create(/users/uidA)` with payload `uid: "uidB"`.
6. **Shadow / Ghost Field Injection (Create)**: `create(/users/uidA)` including extra field `role: "admin"` or `isVerified: true`.
7. **Shadow / Ghost Field Injection (Update)**: `update(/users/uidA)` adding extra field `isAdmin: true`.
8. **Immutable Field Tampering**: `update(/users/uidA)` attempting to modify `uid` or `createdAt`.
9. **Client Timestamp Forgery**: `create` or `update` with client-provided timestamp != `request.time`.
10. **Path ID Poisoning**: `get`/`create` on `/users/invalid$id..over128chars...` violating `isValidId()`.
11. **Value & Boundary Poisoning**: `update(/users/uidA)` setting `theme: "hacked"`, `highestLevel: 9999`, `hintsLeft: -5`, or `lastPlayedDay: "A".repeat(10000)`.
12. **Unprotected Collection Write**: `create(/arbitrary/doc1)` hits the top-level default-deny catch-all.
