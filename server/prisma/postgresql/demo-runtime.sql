-- Run as the migration owner, on the dedicated synthetic DB only, AFTER migrate and seed.
-- First create login role trashbin_demo_reader with a strong password via your DB client.
-- Do not grant the role membership in the owner or provider admin role.
BEGIN;
REVOKE ALL ON SCHEMA public FROM trashbin_demo_reader;
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM trashbin_demo_reader;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM trashbin_demo_reader;
GRANT USAGE ON SCHEMA public TO trashbin_demo_reader;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO trashbin_demo_reader;
REVOKE SELECT ON TABLE public._prisma_migrations FROM trashbin_demo_reader;
COMMIT;
