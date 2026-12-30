# SUNFLOWR Security Specification

## 1. Data Invariants
1. Only authenticated, email-verified administrators (`shubhunovo12@gmail.com` or UID present in `/admins/{uid}`) may create, update, archive, or delete public content (`siteSettings`, `sitePages`, `communities`, `whatsappGroups`, `programs`, `events`, `media`).
2. Public visitors may read only published documents (`status == 'published'` or `publishStatus == 'published'`). Draft and archived items are strictly admin-only.
3. Private WhatsApp invitation links for approval-required groups are isolated in `/whatsappGroupPrivate/{groupId}` and can NEVER be read, listed, or written by non-administrators.
4. Open WhatsApp invite URLs on `/whatsappGroups/{groupId}` must be empty (`""`) whenever `access == 'approval'`, and non-empty values must match `https://chat.whatsapp.com/`.
5. Visitor enquiries (`/enquiries/{enquiryId}`) contain PII (`email`, `phone`, `fullName`) and private admin fields (`internalNotes`, `followUpAction`). Public visitors may only `create` valid enquiries initialized strictly to `status: 'new'`, `internalNotes: ''`, `followUpAction: ''`, and `createdAt == request.time`. Public `get`, `list`, `update`, and `delete` are denied.
6. Every WhatsApp group creation must reference an existing parent community document via `exists()`.
7. All timestamps (`createdAt`, `updatedAt`) are verified against server `request.time`.

## 2. Adversarial Test Payloads ("Dirty Dozen")
1. **Unverified Admin Email Spoof**: Auth token with `email: "shubhunovo12@gmail.com"`, `email_verified: false` attempting `write` to `/communities/test` -> `PERMISSION_DENIED`.
2. **Self-Assigned Admin Escalation**: Regular user creating `/admins/{uid}` with `role: "admin"` -> `PERMISSION_DENIED`.
3. **Private WhatsApp Link Read**: Unauthenticated visitor calling `get` or `list` on `/whatsappGroupPrivate/grp-1` -> `PERMISSION_DENIED`.
4. **Enquiry PII Scraping**: Unauthenticated or non-admin user calling `list` on `/enquiries` -> `PERMISSION_DENIED`.
5. **Enquiry Status Shortcutting**: Public visitor creating `/enquiries/enq-1` with `status: "approved"` -> `PERMISSION_DENIED`.
6. **Enquiry Internal Notes Injection**: Public visitor creating `/enquiries/enq-1` with `internalNotes: "pre-approved"` -> `PERMISSION_DENIED`.
7. **Shadow Field Injection**: Visitor creating `/enquiries/enq-1` with extra field `isAdmin: true` -> `PERMISSION_DENIED`.
8. **Approval Group Invite Leak**: Admin creating `/whatsappGroups/g-1` with `access: "approval"` and non-empty `openInviteUrl: "https://chat.whatsapp.com/secret"` -> `PERMISSION_DENIED`.
9. **Orphaned WhatsApp Group**: Admin creating `/whatsappGroups/g-orphan` referencing non-existent `communityId: "does-not-exist"` -> `PERMISSION_DENIED`.
10. **ID Poisoning**: Creating `/communities/` with 300-character document ID containing special characters -> `PERMISSION_DENIED`.
11. **Timestamp Forgery**: Visitor creating `/enquiries/enq-2` with client-supplied past timestamp `createdAt` != `request.time` -> `PERMISSION_DENIED`.
12. **Draft Content Exposure**: Unauthenticated visitor reading `/programs/draft-item` where `status: "draft"` -> `PERMISSION_DENIED`.
