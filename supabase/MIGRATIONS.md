# Database migration order

Apply these migrations in order in the Supabase SQL editor or through a reviewed migration workflow:

1. `202612290001_initial_private_schema.sql` — private tables and row-level security.
2. `202612290002_auth_profile_triggers.sql` — creates a profile automatically after Auth signup and maintains submission update timestamps.
3. `202612290003_private_story_rpc.sql` — adds a private submission RPC and a database-level intake switch that defaults to `false`.
4. `202612290004_lock_down_direct_submission_writes.sql` — removes direct client-side insert/update permissions so the validated RPC is the only authenticated write path for submissions and consent records.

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

## Important operational notes

- Apply all four migrations in order; migration 004 assumes migration 003 has created the RPC.
- Do not expose a Supabase service-role key in the browser, mobile app, or repository.
- The client can read only the signed-in author's own submissions and consent records through the existing row-level security policies.
- Editorial review and status changes must be implemented later through a separately authorized server-side workflow. They must not be granted to ordinary members.
- Migration 004 intentionally disables direct member edits and withdrawals. A safe withdrawal workflow needs its own narrowly scoped RPC and audit trail before it is offered in the product.
- The intake remains closed until legal review, security testing, and moderation readiness are complete.
