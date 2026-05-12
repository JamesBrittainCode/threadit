-- Storage buckets + policies for user-owned uploads

insert into storage.buckets (id, name, public)
values
  ('avatars', 'avatars', true),
  ('banners', 'banners', true),
  ('post-images', 'post-images', true)
on conflict (id) do nothing;

-- Public read
drop policy if exists "storage_public_read_avatars" on storage.objects;
create policy "storage_public_read_avatars"
on storage.objects for select
using (bucket_id = 'avatars');

drop policy if exists "storage_public_read_banners" on storage.objects;
create policy "storage_public_read_banners"
on storage.objects for select
using (bucket_id = 'banners');

drop policy if exists "storage_public_read_post_images" on storage.objects;
create policy "storage_public_read_post_images"
on storage.objects for select
using (bucket_id = 'post-images');

-- Owner write (enforce first folder = auth.uid())
drop policy if exists "storage_owner_write_avatars" on storage.objects;
create policy "storage_owner_write_avatars"
on storage.objects for insert
with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "storage_owner_update_avatars" on storage.objects;
create policy "storage_owner_update_avatars"
on storage.objects for update
using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text)
with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "storage_owner_delete_avatars" on storage.objects;
create policy "storage_owner_delete_avatars"
on storage.objects for delete
using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "storage_owner_write_banners" on storage.objects;
create policy "storage_owner_write_banners"
on storage.objects for insert
with check (bucket_id = 'banners' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "storage_owner_update_banners" on storage.objects;
create policy "storage_owner_update_banners"
on storage.objects for update
using (bucket_id = 'banners' and (storage.foldername(name))[1] = auth.uid()::text)
with check (bucket_id = 'banners' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "storage_owner_delete_banners" on storage.objects;
create policy "storage_owner_delete_banners"
on storage.objects for delete
using (bucket_id = 'banners' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "storage_owner_write_post_images" on storage.objects;
create policy "storage_owner_write_post_images"
on storage.objects for insert
with check (bucket_id = 'post-images' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "storage_owner_update_post_images" on storage.objects;
create policy "storage_owner_update_post_images"
on storage.objects for update
using (bucket_id = 'post-images' and (storage.foldername(name))[1] = auth.uid()::text)
with check (bucket_id = 'post-images' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "storage_owner_delete_post_images" on storage.objects;
create policy "storage_owner_delete_post_images"
on storage.objects for delete
using (bucket_id = 'post-images' and (storage.foldername(name))[1] = auth.uid()::text);

