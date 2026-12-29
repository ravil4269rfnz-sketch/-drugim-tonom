# Database migration order

Apply these migrations in order in the Supabase SQL editor or through a reviewed migration workflow:

1. `202612290001_initial_private_schema.sql` — private tables and row-level security.
2. `202612290002_auth_profile_triggers.sql` — creates a profile automatically after Auth signup and maintains submission update timestamps.
3. `202612290003_private_story_rpc.sql` — adds a private submission RPC and a database-level intake switch that defaults to `false`.
4. `202612290004_lock_down_direct_submission_writes.sql` — removes direct client-side insert/update permissions so the validated RPC is the only authenticated write path for submissions and consent records.
5. `202612290005_editorial_queue_and_audit.sql` — adds editor/admin read access based on trusted Auth `app_metadata`, a status-change RPC, and an audit trail. Editorial approval is blocked unless the author separately granted text-publication consent.
6. `202612290006_author_withdrawal.sql` — adds a narrowly scoped author withdrawal RPC and a separate withdrawal audit trail. Authors can withdraw only their own submissions; direct table updates remain revoked.

Do not apply to a production database until the privacy and retention model has been reviewed. The migrations intentionally do not create a public feed or allow anonymous reads.

## Intake switch

The story intake switch is intentionally off. Do not enable it until counsel has approved the privacy notice and consent wording, the correct policy version has replaced the draft marker in the RPC, and the editor moderation process has been tested.

A trusted database operator can then enable it with:

```sql
update public.platform_settings
set enabled = true, updated_at = now()
where setting_key = 'story_intake_enabled';
```

To close intake again, set it to `false`.

## Editorial roles

The `/admin` route is available only to authenticated users whose trusted Supabase Auth `app_metadata.role` is `editor` or `admin`. The role must be assigned by a trusted server-side Supabase Auth Admin API process. Never accept role values from signup metadata, user-editable profile fields, browser forms, or the mobile app.

The browser and mobile app must never contain a service-role key. Use a secured operator environment for role assignment and keep an auditable record of who granted or revoked access. Remove the role promptly when a staff member no longer needs access.

The editorial status `approved` means only that the editor approved the item for a later publication workflow. It does not publish the story. No public publishing endpoint or public feed is included in this version.

## Withdrawal

Authors can withdraw their own submission from the personal account. The database RPC verifies the authenticated owner, locks the row during the transition, changes its status to `withdrawn`, and records the previous status in `submission_withdrawal_audit`. Editorial status changes reject withdrawn items.

Withdrawal stops further editorial processing in this version; it is not the same as immediate deletion of personal data. A separate, legally reviewed retention/deletion process is still required. If publication features are introduced later, every publication path must explicitly reject withdrawn submissions.

## Important operational notes

- Apply all six migrations in order; each later migration assumes earlier objects exist.
- Do not expose a Supabase service-role key in the browser, mobile app, or repository.
- Authors can read only their own submissions and consent records; editors/admins can read the editorial queue and audit records.
- Status changes are made through role-checked RPCs and written to audit tables.
- Editors cannot mark a story approved for publication unless a separate text-publication consent record exists and is granted.
- The intake remains closed until legal review, security testing, and moderation readiness are complete.
