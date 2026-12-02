# LINGORA Security Specification (Phase 0)

## 1. Data Invariants
1. **Identity & Privilege Isolation**: No user may set `role: "admin"` on `/users/{userId}` creation or modify `role` on update unless they already pass `isAdmin()` (bootstrapped owner email `armaanmohamed65@gmail.com` with `email_verified == true` or verified entry in `/admins/{uid}`).
2. **PII Protection**: `/users/{userId}` and all user subcollections (`/progress`, `/vocabulary`, `/mistakes`, `/certificates`, `/subscriptions`) are strictly readable and writable only by `isOwner(userId)` or `isAdmin()`. No blanket `isSignedIn()` read/list is permitted.
3. **Course & Lesson Governance**: Unpublished courses and lessons (`isPublished == false`) may only be read or listed by `isAdmin()`. Only `isAdmin()` may create, update, or delete `/courses`, `/lessons`, and `/platform/settings`.
4. **Immutable Ownership & Timestamps**: `uid` / `userId` / `authorId` and `createdAt` are immutable after creation; `createdAt` and `updatedAt` must equal `request.time` (server timestamp).
5. **Path Hardening**: Every single-document path variable validates `^[a-zA-Z0-9_\-]+$` with length `1..128` via `isValidId()`.

## 2. The "Dirty Dozen" Attack Payloads
1. **Self-Admin Escalation on Signup**: `POST /users/u1` with `{ role: "admin", ... }` by non-admin -> `PERMISSION_DENIED`.
2. **Role Mutation on Update**: `PATCH /users/u1` changing `role` from `"student"` to `"admin"` -> `PERMISSION_DENIED`.
3. **Shadow Ghost Field Injection**: `POST /users/u1` with extra unexpected key `isVerifiedOwner: true` -> `PERMISSION_DENIED`.
4. **Email Spoofing Without Verification**: Auth token with `email: "armaanmohamed65@gmail.com"` and `email_verified: false` writing to `/courses/c1` -> `PERMISSION_DENIED`.
5. **Cross-User PII Read**: User `u2` calling `get` on `/users/u1` -> `PERMISSION_DENIED`.
6. **Cross-User List Scrape**: User `u2` querying `list` on `/users` -> `PERMISSION_DENIED`.
7. **ID Poisoning**: Creating `/users/u1/vocabulary/<1500-char-id>` or `/courses/bad$id` -> `PERMISSION_DENIED`.
8. **Student Publishing Course**: Student `u1` creating `/courses/c1` -> `PERMISSION_DENIED`.
9. **Student Listing Draft Lessons**: Student `u1` querying `/lessons` without `where('isPublished', '==', true)` -> `PERMISSION_DENIED`.
10. **Client Timestamp Forgery**: Creating `/users/u1/vocabulary/v1` with `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time` -> `PERMISSION_DENIED`.
11. **User Subcollection Impersonation**: User `u2` creating `/users/u1/progress/l1` with `userId: "u1"` -> `PERMISSION_DENIED`.
12. **Owner Price Tampering**: Non-admin user `u1` updating `/platform/settings` to set `monthlyProPriceUsd: 0` -> `PERMISSION_DENIED`.
