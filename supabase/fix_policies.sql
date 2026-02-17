-- RUN THIS ENTIRE SCRIPT IN SUPABASE SQL EDITOR

-- 1. Ensure RLS is enabled for the table
alter table bookmarks enable row level security;

-- 2. Drop existing policies to avoid conflicts or duplicates
drop policy if exists "Users can view their own bookmarks" on bookmarks;
drop policy if exists "Users can insert their own bookmarks" on bookmarks;
drop policy if exists "Users can update their own bookmarks" on bookmarks;
drop policy if exists "Users can delete their own bookmarks" on bookmarks;

-- 3. Create permissive policies for authenticated users
--    We explicitly check against auth.uid()

-- Allow View (Select)
create policy "Users can view their own bookmarks"
on bookmarks for select
using ( auth.uid() = user_id );

-- Allow Insert
-- Note: 'with check' ensures the new row's user_id matches the authenticated user
create policy "Users can insert their own bookmarks"
on bookmarks for insert
with check ( auth.uid() = user_id );

-- Allow Update
create policy "Users can update their own bookmarks"
on bookmarks for update
using ( auth.uid() = user_id );

-- Allow Delete
create policy "Users can delete their own bookmarks"
on bookmarks for delete
using ( auth.uid() = user_id );

-- 4. Verify Realtime is enabled
alter publication supabase_realtime add table bookmarks;
