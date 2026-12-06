# Security Specification — SWASTIK'S SKYVERSE

## 1. Data Invariants
1. **Default Deny**: All unmatched Firestore paths are strictly denied (`allow read, write: if false`).
2. **Verified Admin Gate**: Administrative mutations and private inbox reads require `request.auth != null`, `request.auth.token.email_verified == true`, and membership in the verified admin allowlist (`pradhanswastiksubas@gmail.com`, `pradhanswastiksubaspradhan@gmail.com`, or `/admins/$(request.auth.uid)`).
3. **No Self-Assigned Admin**: `/admins/{uid}` is read-only for the matching UID (`allow write: if false`).
4. **PII Isolation (`contact_messages`)**: Visitor emails and messages in `/contact_messages/{messageId}` are strictly write-only for public visitors (`create` with `status == 'new'`, `createdAt == request.time`) and readable/updatable/deletable strictly by verified Admin (`isAdmin()`).
5. **Query Enforcer (`projects`, `certificates`)**: Public `allow list` queries strictly require `resource.data.isPublished == true` (unless `isAdmin()`), preventing scraping of unpublished drafts.
6. **Strict Schema & No Shadow Fields**: Every write operation enforces `keys().hasAll(...)` and `keys().hasOnly(...)` on create, and `affectedKeys().hasOnly(...)` on update, alongside mandatory string `.size()` bounds and `isValidId()` path hardening.
7. **Temporal & Immutable Integrity**: `createdAt == request.time` on create; `createdAt == existing().createdAt` and `updatedAt == request.time` on update.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unverified Admin Email Spoof**: Signed-in user with `email == 'pradhanswastiksubas@gmail.com'` and `email_verified: false` attempts to write `/portfolio_content/profile` -> MUST DENY.
2. **Self-Assigned Admin Escalation**: Non-admin user attempts to create `/admins/{ownUid}` -> MUST DENY.
3. **Shadow Field Injection on Contact Form**: Public visitor creates `/contact_messages/msg1` with extra ghost field `isVerified: true` -> MUST DENY.
4. **Contact Message PII Scraping (List)**: Non-admin signed-in user attempts `list` on `/contact_messages` -> MUST DENY.
5. **Contact Message PII Read (Get)**: Non-admin signed-in user attempts `get` on `/contact_messages/msg1` -> MUST DENY.
6. **Terminal Status Bypass on Contact Create**: Visitor creates `/contact_messages/msg2` with `status: 'archived'` instead of `'new'` -> MUST DENY.
7. **Client Timestamp Forgery**: Visitor creates `/contact_messages/msg3` with backdated `createdAt` (`!= request.time`) -> MUST DENY.
8. **ID Poisoning Attack**: Visitor creates `/contact_messages/<200-char-invalid-chars!@#>` -> MUST DENY via `isValidId()`.
9. **Draft Project Scraping**: Public visitor queries `/projects` without `where('isPublished', '==', true)` when an unpublished draft exists -> MUST DENY.
10. **Non-Admin Project Tampering**: Signed-in non-admin attempts to update `/projects/boeing-aeromodelling` -> MUST DENY.
11. **Oversized Payload / Denial of Wallet**: Visitor submits `/contact_messages/msg4` with 5,000-character `message` (exceeding 2,500 cap) -> MUST DENY.
12. **Immutable Field Modification**: Admin updates `/contact_messages/msg1` attempting to mutate `senderEmail` or `createdAt` -> MUST DENY (only `status` and `updatedAt` are updatable).
