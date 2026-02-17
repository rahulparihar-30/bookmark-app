-- 1. Ensure RLS is enabled
alter table bookmarks enable row level security;

-- 2. Drop any old/conflicting policies to start fresh
drop policy if exists "Users can view their own bookmarks" on bookmarks;
drop policy if exists "Users can insert their own bookmarks" on bookmarks;
drop policy if exists "Users can update their own bookmarks" on bookmarks;
drop policy if exists "Users can delete their own bookmarks" on bookmarks;

-- 3. Create the policies again
-- ALLOW VIEW
create policy "Users can view their own bookmarks"
on bookmarks for select
using ( auth.uid() = user_id );

-- ALLOW INSERT
create policy "Users can insert their own bookmarks"
on bookmarks for insert
with check ( auth.uid() = user_id );

-- ALLOW UPDATE
create policy "Users can update their own bookmarks"
on bookmarks for update
using ( auth.uid() = user_id );

-- ALLOW DELETE
create policy "Users can delete their own bookmarks"
on bookmarks for delete
using ( auth.uid() = user_id );

-- 4. Ensure Realtime is working
alter publication supabase_realtime add table bookmarks;