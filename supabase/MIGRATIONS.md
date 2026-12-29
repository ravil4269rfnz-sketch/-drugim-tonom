# Database migration order

Apply these migrations in order in the Supabase SQL editor or through a reviewed migration workflow:

1. `202612290001_initial_private_schema.sql` — private tables and row-level security.
2. `202612290002_auth_profile_triggers.sql` — profile and timestamp triggers.
3. `202612290003_private_story_rpc.sql` — private submission RPC and intake switch (off by default).
4. `202612290004_lock_down_direct_submission_writes.sql` — removes direct client writes.
5. `202612290005_editorial_queue_and_audit.sql` — editorial queue, trusted roles and audit trail.
6. `202612290006_author_withdrawal.sql` — author-only withdrawal and audit trail.
7. `202612290007_safety_reports_and_blocks.sql` — private safety reports, account blocks, editor status workflow and audit trail.
8. `202612290008_in_app_notifications.sql` — private notification inbox, read/unread controls, automatic updates for submissions and reports, and separate public-facing editorial replies.
9. `202612290009_security_hardening_and_indexes.sql` — revokes direct RPC access to trigger-only privileged functions, adds foreign-key indexes, and optimizes owner-scoped RLS policies.
10. `202612290010_unambiguous_editor_rpcs.sql` — adds uniquely named editorial RPCs for typed application calls, avoiding overloaded-function ambiguity.
11. `202612290011_combine_read_policies.sql` — consolidates owner/editor SELECT policies to avoid repeated permissive-policy evaluation while preserving access rules.
12. `202612290012_revoke_legacy_editor_rpcs.sql` — revokes client execution of obsolete overloaded editorial RPCs; only uniquely named, role-checked endpoints remain.

Do not apply to production until privacy, retention and moderation procedures have been reviewed. Public story reads and anonymous submissions are intentionally absent.

## Security advisory interpretation

The Supabase security linter reports the remaining authenticated-callable `SECURITY DEFINER` RPCs as warnings. These are intentional application entry points for authenticated actions (withdrawal, safety reports/blocks, notification reads, private submission, and editorial updates). Each function validates the signed-in user or trusted editor/admin role, and direct table writes remain revoked. Do not remove these grants without replacing the corresponding application flows. Obsolete overloaded editorial RPC grants were revoked in migration 012.

## Intake switch

Story intake remains off. Do not enable it until counsel has approved the privacy notice and consent wording, the real policy version has replaced the draft marker, and moderation has been tested.

## Editorial roles

The `/admin` and `/admin/reports` routes require trusted Supabase Auth `app_metadata.role` values of `editor` or `admin`. Assign roles only through a trusted server-side Auth Admin API process. Never put a service-role key in browser/mobile code or the repository.

## Withdrawal

Authors can withdraw their own submission. This stops further editorial review but does not itself delete all retained copies or audit records. A separate, legally reviewed retention/deletion procedure is required.

## Safety reports and blocks

- Signed-in members can submit reports through `/safety`; reports are private to the reporter and trusted editors/admins.
- Report submission uses a security-definer RPC with strict category and length validation, plus a limit of five reports per member per hour. There is no direct client insert permission.
- Members can block/unblock an account by its UUID. The UUID must be obtained through an official account/profile surface; do not guess or share account identifiers publicly.
- The block list is private to the member. The current application has no direct messaging or public profiles, so blocking is groundwork for future interaction features and does not yet filter a public feed.
- Editors review reports at `/admin/reports`; status transitions are made through a role-checked RPC and recorded in an audit table.
- Do not promise an emergency response SLA. The platform is not an emergency service.

## Notifications

- Members see private in-app notifications at `/notifications`; the profile shows the unread count.
- New story submissions and safety reports receive an automatic receipt notification. Status changes and author withdrawals also generate notifications.
- Editors can add an optional user-facing message separately from the internal audit note.
- Approved editorial status explicitly does not mean the story has been published.
- This version does not send email, SMS, or push notifications. Those require separate provider setup, consent and delivery controls.

## Launch checklist

Before enabling public features, define the legal operator and contact details, retention/deletion schedule, complaint escalation and appeal process, account-block semantics across every interaction surface, moderation staffing and incident response. Have the privacy and safety documents reviewed for Kazakhstan and each target jurisdiction.
