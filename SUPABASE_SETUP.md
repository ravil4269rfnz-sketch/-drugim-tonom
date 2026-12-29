# Supabase connection and safe launch checklist

Supabase project created: `iahwmogdzusozbpuywqe` (`https://iahwmogdzusozbpuywqe.supabase.co`). The Supabase integration is connected and the database is active. Migrations 001–012 have been applied and verified. Deployment environment variables are not yet configured. Keep story intake disabled.

## 1. Create the Supabase project
1. Create a project in the Supabase dashboard and select a region appropriate for your users and legal requirements.
2. In **Project Settings → API**, copy the Project URL and the publishable key (or legacy anon key).
3. Never copy the `service_role` / secret key into the browser, mobile app, GitHub repository, or a public message.

## 2. Apply database migrations in order
Open **SQL Editor** and run the files from this repository in this exact order:
1. `supabase/migrations/202612290001_initial_private_schema.sql`
2. `supabase/migrations/202612290002_auth_profile_triggers.sql`
3. `supabase/migrations/202612290003_private_story_rpc.sql`
4. `supabase/migrations/202612290004_lock_down_direct_submission_writes.sql`
5. `supabase/migrations/202612290005_editorial_queue_and_audit.sql`
6. `supabase/migrations/202612290006_author_withdrawal.sql`
7. `supabase/migrations/202612290007_safety_reports_and_blocks.sql`
8. `supabase/migrations/202612290008_in_app_notifications.sql`
9. `supabase/migrations/202612290009_security_hardening_and_indexes.sql`
10. `supabase/migrations/202612290010_unambiguous_editor_rpcs.sql`
11. `supabase/migrations/202612290011_combine_read_policies.sql`
12. `supabase/migrations/202612290012_revoke_legacy_editor_rpcs.sql`

Run one migration at a time and stop if SQL Editor reports an error. Do not enable story intake or public publishing as part of setup.

## 3. Configure the web deployment
In the Vercel project settings, add these Production, Preview, and Development environment variables:
- `NEXT_PUBLIC_SUPABASE_URL` = Supabase Project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` = Supabase publishable/anon key
- `NEXT_PUBLIC_STORY_INTAKE_ENABLED` = `false`

Deploy the `web` directory as the Next.js project (set the Vercel Root Directory to `web`). Redeploy after changing environment variables.

## 4. Configure the mobile app
For local development, create `mobile/.env` using the names in `mobile/.env.example`:
- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY`

For EAS builds, configure the same two variables in the EAS project environment before building. These are public client values; never add a service-role key.

## 5. Before any public launch
- Verify email authentication and redirect URLs in Supabase Auth.
- Test registration, login, logout, profile, private submissions, withdrawal, reports, and notifications with separate test accounts.
- Assign editor/admin roles only through a trusted server-side Auth Admin process using `app_metadata.role`; never through user-editable metadata.
- Have privacy, consent, retention/deletion, moderation, and complaint procedures reviewed for Kazakhstan and every launch jurisdiction.
- Keep submissions closed until those checks are complete. Editorial approval is not publication.

## Current status
- Supabase project connection: active; project status `ACTIVE_HEALTHY`.
- Database migrations: 001–012 applied; migration history verified.
- All 10 public tables have RLS enabled. Nine authenticated-callable SECURITY DEFINER RPCs remain intentionally exposed; each checks the authenticated user or trusted editor/admin role, and each uses an empty search_path. The Supabase linter reports these as warnings, so review them before launch.
- Story intake remains disabled in the database.
- Vercel deployment: not connected to this ChatGPT session; setup remains pending.
- Latest GitHub Web build and Platform checks: passed on commit `230eb953`.
- Android APK: not built.
- Story intake: intentionally disabled.
