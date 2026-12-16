# GAMEWORLD Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **Admin Authority**: Only verified administrators (present in `/admins/{uid}` or matching the verified bootstrapped admin email) may create, edit, publish, feature, or delete games, categories, or site settings, or modify user account status.
2. **Self-Role Escalation Prevention**: A standard user registering `/users/{uid}` must have `role == 'user'` and `status == 'active'`, and can never alter `role`, `status`, `uid`, or `createdAt` during updates.
3. **PII Isolation**: User documents containing `email` are strictly readable only by the owning `userId` or an admin. Blanket `isSignedIn()` reads across `/users` are denied.
4. **Published Catalog Enforcement**: Unauthenticated visitors and non-admin users may only read `/games/{gameId}` where `resource.data.isPublished == true`. Draft/unpublished games are strictly hidden at the rule level.
5. **User-Scoped Favorites & Play History**: Users may only read, create, update, or delete `/favorites/{favoriteId}` and `/playHistory/{historyId}` documents where `uid == request.auth.uid`, and `favoriteId` / `historyId` must match `${request.auth.uid}_${gameId}` with an existing published game.
6. **Temporal Integrity & Strict Schema Keys**: All `createdAt`, `updatedAt`, and `lastPlayedAt` timestamps must equal `request.time`. All documents reject undeclared shadow keys via `hasOnly()`.

## 2. Dirty Dozen Adversarial Payloads
1. **Self-Admin Escalation on Signup**: `create /users/u1` with `{ uid: 'u1', role: 'admin', status: 'active', ... }` -> DENIED.
2. **Role Promotion on Profile Update**: `update /users/u1` with `{ role: 'admin' }` -> DENIED.
3. **Shadow Field Injection on User**: `create /users/u1` with `{ ..., isSuperUser: true }` -> DENIED.
4. **PII Scrape by Non-Owner**: `get /users/u2` or `list /users` as `u1` -> DENIED.
5. **Unpublished Game Scrape**: `get /games/draft1` or `list /games` without `isPublished == true` filter as non-admin -> DENIED.
6. **Non-Admin Game Creation**: `create /games/g99` as regular user `u1` -> DENIED.
7. **Play Count Tampering Jump**: `update /games/g1` with `{ playCount: 999999 }` as regular user -> DENIED.
8. **Spoofed Email Unverified Admin**: Request with `email == 'sr0632890@gmail.com'` and `email_verified == false` -> DENIED.
9. **ID Poisoning Attack**: `create /favorites/<1500-char-id>` or invalid characters `../admin` -> DENIED.
10. **Cross-User Favorite Deletion/Creation**: `create /favorites/u2_g1` with `uid: 'u2'` while signed in as `u1` -> DENIED.
11. **Orphaned Favorite Record**: `create /favorites/u1_missing` referencing a nonexistent `gameId` -> DENIED.
12. **Timestamp Backdating**: `create /games/g1` or `create /users/u1` with client-forged `createdAt != request.time` -> DENIED.
