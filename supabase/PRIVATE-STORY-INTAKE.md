# Private story intake

Migration `202612290003_private_story_rpc.sql` adds a single authenticated RPC that writes a pending private submission and two separate consent records atomically.

- Data-processing consent is required.
- Text-publication consent is optional and stored separately.
- No media, audio, attachments or third-party personal data are accepted in this first intake.
- Stories remain private and pending; there is no public listing or client-side editorial approval.
- The consent version is a temporary draft marker and must be replaced with the legally approved policy version before production intake.

The function must be tested with real Supabase Auth sessions and RLS before launch. This is not a substitute for legal review or a security audit.
