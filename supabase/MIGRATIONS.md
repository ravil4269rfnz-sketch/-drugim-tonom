# Database migration order

Apply these migrations in order in the Supabase SQL editor or through a reviewed migration workflow:

1. `202612290001_initial_private_schema.sql` — private tables and row-level security.
2. `202612290002_auth_profile_triggers.sql` — creates a profile automatically after Auth signup and maintains submission update timestamps.

Do not apply to a production database until the privacy and retention model has been reviewed. The migrations intentionally do not create a public feed or allow anonymous reads.
