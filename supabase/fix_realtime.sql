-- RUN THIS IN SUPABASE SQL EDITOR TO FIX REALTIME
-- This forces the realtime publication to include all tables
-- and ensures proper data replication for updates/deletes.

begin;
  -- 1. Reset the publication to ensure it captures all tables including 'bookmarks'
  drop publication if exists supabase_realtime;
  create publication supabase_realtime for all tables;
commit;

-- 2. Set replica identity to FULL
-- This ensures that for UPDATE/DELETE events, we receive enough information
-- to identify the row correctly (especially useful for the 'old' payload).
alter table bookmarks replica identity full;
