# Database migration order

Apply these migrations in order in the Supabase SQL editor or through a reviewed migration workflow:

1. `202612290001_initial_private_schema.sql` — private tables and row-level security.
2. `202612290002_auth_profile_triggers.sql` — creates a profile automatically after Auth signup and maintains submission update timestamps.
3. `202612290003_private_story_rpc.sql` — adds a private submission RPC and a database-level intake switch that defaults to `false`.

Do not apply to a production database until the privacy and retention model has been reviewed. The migrations intentionally do not create a public feed or allow anonymous reads.


The story intake switch is intentionally off. Do not enable it until counsel has approved the privacy notice and consent wording, the correct policy version has replaced the draft marker in the RPC, and the editor moderation process has been tested. A trusted database operator can then enable it with `update public.platform_settings set enabled = true, updated_at = now() where setting_key = 'story_intake_enabled';`. To close intake again, set it to `false`.
