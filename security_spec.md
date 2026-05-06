# Security Specification: Skilltour Academy

## Data Invariants
1. A user profile cannot be created for a different UID than the authenticated user.
2. A user cannot change their own role to 'admin'.
3. Course content (lessons, evaluations) can only be modified by admins.
4. Progress records can only be read or modified by the owner or an admin.
5. All IDs must match '^[a-zA-Z0-9_\\-]+$'.

## The "Dirty Dozen" Payloads (Denial Tests)

1. **Identity Spoofing**: Attempt to create a user profile with a different UID.
2. **Privilege Escalation**: User attempting to set `role: 'admin'` on their own profile during creation or update.
3. **Course Tampering**: Non-admin attempting to delete a course.
4. **Lesson Poisoning**: Non-admin attempting to add a 1MB string to a lesson title.
5. **Progress Hijacking**: User A attempting to read User B's progress.
6. **Orphaned Writes**: Attempting to create a lesson without a parent course ID.
7. **Shadow Updates**: User attempting to add a `isVerified: true` hidden field to their profile.
8. **ID Poisoning**: Attempting to use a 2KB junk string as a taskId.
9. **State Shortcutting**: User attempting to mark a course as finished without completing evaluations.
10. **PII Leak**: Non-admin attempting to list all users.
11. **Timestamp Spoofing**: User providing a future `lastUpdated` timestamp from the client.
12. **Query Scraping**: Authenticated user attempting to list all progress records without a filter.

## The Test Runner (firestore.rules.test.ts)
(Assuming using @firebase/rules-unit-testing)
... Implementation details follow in the actual test file ...
