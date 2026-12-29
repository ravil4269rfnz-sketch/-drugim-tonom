# Supabase data model — initial private schema

This is a design-stage migration. It has **not** been applied to a live database and does not activate collection of personal stories.

## Tables
- `profiles`: minimal member profile.
- `submissions`: private incoming stories with a controlled editorial status.
- `submission_consents`: separate, versioned consent records for distinct purposes.

## Security posture
- Row Level Security is enabled on all tables.
- Authors can see only their own submissions and consent records.
- Anonymous/public reads are not granted.
- Clients cannot approve submissions or assign editorial roles.
- Public publication requires a separate reviewed publishing workflow and explicit consent.

## Before applying
1. Create the Supabase project in the intended legal region.
2. Review data residency, retention, deletion, backup and incident-response requirements.
3. Have the privacy notice and consent wording reviewed by counsel.
4. Test policies with anonymous, member, editor and admin test accounts.
5. Add private file storage only after defining file limits, malware scanning, retention and access rules.
6. Keep service-role keys server-side; never commit secrets to GitHub or expose them in the mobile app.

The migration is a starting point, not a complete production security assessment.
