-- Threadit v1 schema (Supabase Postgres)

create extension if not exists "pgcrypto";
create extension if not exists "citext";
create extension if not exists "pg_trgm";

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Types
do $$
begin
  if not exists (select 1 from pg_type where typname = 'community_visibility') then
    create type public.community_visibility as enum ('public', 'restricted', 'private');
  end if;

  if not exists (select 1 from pg_type where typname = 'community_role') then
    create type public.community_role as enum ('owner', 'moderator');
  end if;

  if not exists (select 1 from pg_type where typname = 'post_type') then
    create type public.post_type as enum ('text', 'link', 'image', 'poll');
  end if;

  if not exists (select 1 from pg_type where typname = 'notification_type') then
    create type public.notification_type as enum ('reply', 'mention', 'mod', 'system');
  end if;

  if not exists (select 1 from pg_type where typname = 'report_target_type') then
    create type public.report_target_type as enum ('post', 'comment', 'user', 'message', 'community');
  end if;

  if not exists (select 1 from pg_type where typname = 'moderation_action_type') then
    create type public.moderation_action_type as enum ('remove_post', 'remove_comment', 'lock_post', 'pin_post', 'ban_user', 'unban_user', 'add_mod', 'remove_mod', 'update_rules', 'set_flair');
  end if;
end $$;

-- Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username citext not null unique,
  display_name text,
  bio text,
  avatar_path text,
  banner_path text,
  karma integer not null default 0,
  cake_day date not null default current_date,
  is_profile_public boolean not null default true,
  is_saved_public boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger set_profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

-- Create a profile row automatically when a new auth user is created
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  base_username text;
  final_username text;
  suffix int := 0;
begin
  base_username := coalesce(nullif(new.raw_user_meta_data->>'username', ''), split_part(new.email, '@', 1));
  base_username := regexp_replace(lower(base_username), '[^a-z0-9_]', '', 'g');
  if length(base_username) < 3 then
    base_username := 'user';
  end if;

  final_username := base_username;
  while exists(select 1 from public.profiles p where p.username = final_username::citext) loop
    suffix := suffix + 1;
    final_username := base_username || suffix::text;
  end loop;

  insert into public.profiles (id, username, display_name)
  values (new.id, final_username, final_username)
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- Communities
create table if not exists public.communities (
  id uuid primary key default gen_random_uuid(),
  slug citext not null unique,
  name text not null,
  description text,
  visibility public.community_visibility not null default 'public',
  icon_path text,
  banner_path text,
  is_nsfw boolean not null default false,
  created_by uuid not null references public.profiles(id) on delete restrict,
  member_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists communities_slug_trgm on public.communities using gin (slug gin_trgm_ops);
create index if not exists communities_name_trgm on public.communities using gin (name gin_trgm_ops);

create trigger set_communities_updated_at
before update on public.communities
for each row execute function public.set_updated_at();

create table if not exists public.community_members (
  community_id uuid not null references public.communities(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (community_id, user_id)
);

create index if not exists community_members_user_id_idx on public.community_members (user_id);

create table if not exists public.community_roles (
  community_id uuid not null references public.communities(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role public.community_role not null,
  created_at timestamptz not null default now(),
  primary key (community_id, user_id, role)
);

create index if not exists community_roles_user_idx on public.community_roles (user_id);

create or replace function public.recount_community_members()
returns trigger
language plpgsql
as $$
begin
  update public.communities c
  set member_count = (
    select count(*) from public.community_members cm where cm.community_id = c.id
  )
  where c.id = coalesce(new.community_id, old.community_id);
  return null;
end;
$$;

drop trigger if exists community_members_recount on public.community_members;
create trigger community_members_recount
after insert or delete on public.community_members
for each row execute function public.recount_community_members();

-- Community rules & flairs (minimal for v1)
create table if not exists public.community_rules (
  id uuid primary key default gen_random_uuid(),
  community_id uuid not null references public.communities(id) on delete cascade,
  title text not null,
  description text,
  position integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists community_rules_community_idx on public.community_rules (community_id, position);

create table if not exists public.flairs (
  id uuid primary key default gen_random_uuid(),
  community_id uuid not null references public.communities(id) on delete cascade,
  name text not null,
  color text not null default '#52525b',
  created_at timestamptz not null default now(),
  unique (community_id, name)
);

-- Posts
create table if not exists public.posts (
  id bigint generated by default as identity primary key,
  community_id uuid not null references public.communities(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete restrict,
  type public.post_type not null default 'text',
  title text not null,
  body text,
  url text,
  image_path text,
  is_nsfw boolean not null default false,
  is_spoiler boolean not null default false,
  is_locked boolean not null default false,
  is_removed boolean not null default false,
  removed_reason text,
  pinned_at timestamptz,
  scheduled_at timestamptz,
  score integer not null default 0,
  upvotes integer not null default 0,
  downvotes integer not null default 0,
  comment_count integer not null default 0,
  hot_rank double precision not null default 0,
  search_document tsvector generated always as (
    to_tsvector('english',
      coalesce(title,'') || ' ' || coalesce(body,'') || ' ' || coalesce(url,'')
    )
  ) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists posts_community_created_idx on public.posts (community_id, created_at desc);
create index if not exists posts_hot_rank_idx on public.posts (hot_rank desc);
create index if not exists posts_search_idx on public.posts using gin (search_document);

create trigger set_posts_updated_at
before update on public.posts
for each row execute function public.set_updated_at();

create table if not exists public.post_flairs (
  post_id bigint not null references public.posts(id) on delete cascade,
  flair_id uuid not null references public.flairs(id) on delete restrict,
  primary key (post_id, flair_id)
);

-- Voting
create table if not exists public.post_votes (
  post_id bigint not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  value smallint not null check (value in (-1, 1)),
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

create index if not exists post_votes_user_idx on public.post_votes (user_id);

create or replace function public.post_vote_apply()
returns trigger
language plpgsql
as $$
declare
  delta int;
  post_row public.posts;
  seconds_since double precision;
begin
  if (tg_op = 'INSERT') then
    delta := new.value;
  elsif (tg_op = 'UPDATE') then
    delta := new.value - old.value;
  elsif (tg_op = 'DELETE') then
    delta := -old.value;
  end if;

  update public.posts p
  set
    score = p.score + delta,
    upvotes = p.upvotes + case when delta = 1 then 1 when delta = 2 then 1 when delta = -2 then -1 else 0 end,
    downvotes = p.downvotes + case when delta = -1 then 1 when delta = -2 then 1 when delta = 2 then -1 else 0 end
  where p.id = coalesce(new.post_id, old.post_id)
  returning * into post_row;

  seconds_since := extract(epoch from (now() - post_row.created_at));
  update public.posts p
  set hot_rank = (post_row.score / power(greatest(seconds_since, 1), 1.25))
  where p.id = post_row.id;

  return null;
end;
$$;

drop trigger if exists post_votes_apply on public.post_votes;
create trigger post_votes_apply
after insert or update or delete on public.post_votes
for each row execute function public.post_vote_apply();

-- Comments
create table if not exists public.comments (
  id bigint generated by default as identity primary key,
  post_id bigint not null references public.posts(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete restrict,
  parent_id bigint references public.comments(id) on delete cascade,
  body text not null,
  depth integer not null default 0,
  path text not null,
  is_removed boolean not null default false,
  removed_reason text,
  score integer not null default 0,
  upvotes integer not null default 0,
  downvotes integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists comments_post_created_idx on public.comments (post_id, created_at asc);
create index if not exists comments_parent_idx on public.comments (parent_id);
create index if not exists comments_path_idx on public.comments (post_id, path);

create trigger set_comments_updated_at
before update on public.comments
for each row execute function public.set_updated_at();

create table if not exists public.comment_votes (
  comment_id bigint not null references public.comments(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  value smallint not null check (value in (-1, 1)),
  created_at timestamptz not null default now(),
  primary key (comment_id, user_id)
);

create index if not exists comment_votes_user_idx on public.comment_votes (user_id);

create or replace function public.comment_vote_apply()
returns trigger
language plpgsql
as $$
declare
  delta int;
begin
  if (tg_op = 'INSERT') then
    delta := new.value;
  elsif (tg_op = 'UPDATE') then
    delta := new.value - old.value;
  elsif (tg_op = 'DELETE') then
    delta := -old.value;
  end if;

  update public.comments c
  set
    score = c.score + delta,
    upvotes = c.upvotes + case when delta = 1 then 1 when delta = 2 then 1 when delta = -2 then -1 else 0 end,
    downvotes = c.downvotes + case when delta = -1 then 1 when delta = -2 then 1 when delta = 2 then -1 else 0 end
  where c.id = coalesce(new.comment_id, old.comment_id);

  return null;
end;
$$;

drop trigger if exists comment_votes_apply on public.comment_votes;
create trigger comment_votes_apply
after insert or update or delete on public.comment_votes
for each row execute function public.comment_vote_apply();

create or replace function public.comment_count_apply()
returns trigger
language plpgsql
as $$
begin
  if (tg_op = 'INSERT') then
    update public.posts p set comment_count = comment_count + 1 where p.id = new.post_id;
  elsif (tg_op = 'DELETE') then
    update public.posts p set comment_count = greatest(comment_count - 1, 0) where p.id = old.post_id;
  end if;
  return null;
end;
$$;

drop trigger if exists comments_count_apply on public.comments;
create trigger comments_count_apply
after insert or delete on public.comments
for each row execute function public.comment_count_apply();

-- Saved items
create table if not exists public.saved_items (
  user_id uuid not null references public.profiles(id) on delete cascade,
  post_id bigint references public.posts(id) on delete cascade,
  comment_id bigint references public.comments(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, post_id, comment_id),
  constraint saved_one_target check (
    (post_id is not null and comment_id is null) or (post_id is null and comment_id is not null)
  )
);

-- Follows & blocks
create table if not exists public.follows (
  follower_id uuid not null references public.profiles(id) on delete cascade,
  following_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_id),
  constraint follows_no_self check (follower_id <> following_id)
);

create table if not exists public.blocks (
  blocker_id uuid not null references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  constraint blocks_no_self check (blocker_id <> blocked_id)
);

-- Notifications (actor inserts, recipient reads)
create table if not exists public.notifications (
  id bigint generated by default as identity primary key,
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  actor_id uuid not null references public.profiles(id) on delete cascade,
  type public.notification_type not null,
  post_id bigint references public.posts(id) on delete cascade,
  comment_id bigint references public.comments(id) on delete cascade,
  community_id uuid references public.communities(id) on delete cascade,
  title text,
  body text,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists notifications_recipient_idx on public.notifications (recipient_id, created_at desc);

-- Messaging (v1 minimal)
create table if not exists public.messages (
  id bigint generated by default as identity primary key,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now(),
  read_at timestamptz
);

create index if not exists messages_recipient_idx on public.messages (recipient_id, created_at desc);
create index if not exists messages_sender_idx on public.messages (sender_id, created_at desc);

-- Reports and moderation
create table if not exists public.reports (
  id bigint generated by default as identity primary key,
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  target_type public.report_target_type not null,
  post_id bigint references public.posts(id) on delete cascade,
  comment_id bigint references public.comments(id) on delete cascade,
  reported_user_id uuid references public.profiles(id) on delete cascade,
  message_id bigint references public.messages(id) on delete cascade,
  community_id uuid references public.communities(id) on delete cascade,
  reason text not null,
  created_at timestamptz not null default now(),
  constraint reports_one_target check (
    (target_type = 'post' and post_id is not null) or
    (target_type = 'comment' and comment_id is not null) or
    (target_type = 'user' and reported_user_id is not null) or
    (target_type = 'message' and message_id is not null) or
    (target_type = 'community' and community_id is not null)
  )
);

create table if not exists public.bans (
  community_id uuid not null references public.communities(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  banned_by uuid not null references public.profiles(id) on delete restrict,
  reason text,
  created_at timestamptz not null default now(),
  expires_at timestamptz,
  primary key (community_id, user_id)
);

create table if not exists public.moderation_actions (
  id bigint generated by default as identity primary key,
  community_id uuid references public.communities(id) on delete cascade,
  actor_id uuid not null references public.profiles(id) on delete restrict,
  action public.moderation_action_type not null,
  post_id bigint references public.posts(id) on delete cascade,
  comment_id bigint references public.comments(id) on delete cascade,
  target_user_id uuid references public.profiles(id) on delete cascade,
  details jsonb,
  created_at timestamptz not null default now()
);

create index if not exists moderation_actions_community_idx on public.moderation_actions (community_id, created_at desc);

-- Polls
create table if not exists public.polls (
  post_id bigint primary key references public.posts(id) on delete cascade,
  ends_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.poll_options (
  id bigint generated by default as identity primary key,
  poll_post_id bigint not null references public.polls(post_id) on delete cascade,
  text text not null,
  position integer not null default 0
);

create table if not exists public.poll_votes (
  poll_post_id bigint not null references public.polls(post_id) on delete cascade,
  option_id bigint not null references public.poll_options(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (poll_post_id, user_id)
);

-- Awards/reactions (v1 minimal)
create table if not exists public.awards (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  icon text,
  cost integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.user_awards (
  user_id uuid not null references public.profiles(id) on delete cascade,
  award_id uuid not null references public.awards(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, award_id)
);

create table if not exists public.reactions (
  user_id uuid not null references public.profiles(id) on delete cascade,
  post_id bigint references public.posts(id) on delete cascade,
  comment_id bigint references public.comments(id) on delete cascade,
  emoji text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, post_id, comment_id, emoji),
  constraint reactions_one_target check (
    (post_id is not null and comment_id is null) or (post_id is null and comment_id is not null)
  )
);

-- Admin settings
create table if not exists public.admin_settings (
  id boolean primary key default true,
  featured_communities uuid[] not null default '{}'::uuid[],
  announcement text,
  updated_at timestamptz not null default now()
);

-- Helper: is community member
create or replace function public.is_community_member(community uuid, user_id uuid)
returns boolean
language sql
stable
as $$
  select exists(
    select 1 from public.community_members cm
    where cm.community_id = community and cm.user_id = user_id
  );
$$;

create or replace function public.is_community_mod(community uuid, user_id uuid)
returns boolean
language sql
stable
as $$
  select exists(
    select 1 from public.community_roles cr
    where cr.community_id = community and cr.user_id = user_id
  );
$$;

-- RLS
alter table public.profiles enable row level security;
alter table public.communities enable row level security;
alter table public.community_members enable row level security;
alter table public.community_roles enable row level security;
alter table public.community_rules enable row level security;
alter table public.flairs enable row level security;
alter table public.posts enable row level security;
alter table public.post_flairs enable row level security;
alter table public.post_votes enable row level security;
alter table public.comments enable row level security;
alter table public.comment_votes enable row level security;
alter table public.saved_items enable row level security;
alter table public.follows enable row level security;
alter table public.blocks enable row level security;
alter table public.notifications enable row level security;
alter table public.messages enable row level security;
alter table public.reports enable row level security;
alter table public.bans enable row level security;
alter table public.moderation_actions enable row level security;
alter table public.polls enable row level security;
alter table public.poll_options enable row level security;
alter table public.poll_votes enable row level security;
alter table public.awards enable row level security;
alter table public.user_awards enable row level security;
alter table public.reactions enable row level security;
alter table public.admin_settings enable row level security;

-- Profiles: public readable, self writable
drop policy if exists "profiles_select" on public.profiles;
create policy "profiles_select" on public.profiles
for select using (is_profile_public or id = auth.uid());

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
for update using (id = auth.uid()) with check (id = auth.uid());

-- Communities: anyone can read public/restricted; private only members
drop policy if exists "communities_select" on public.communities;
create policy "communities_select" on public.communities
for select using (
  visibility in ('public','restricted') or public.is_community_member(id, auth.uid())
);

drop policy if exists "communities_insert" on public.communities;
create policy "communities_insert" on public.communities
for insert with check (created_by = auth.uid());

drop policy if exists "communities_update_mod" on public.communities;
create policy "communities_update_mod" on public.communities
for update using (public.is_community_mod(id, auth.uid())) with check (public.is_community_mod(id, auth.uid()));

-- Members: select visible to member/mod; join/leave self
drop policy if exists "community_members_select" on public.community_members;
create policy "community_members_select" on public.community_members
for select using (
  user_id = auth.uid() or public.is_community_mod(community_id, auth.uid())
);

drop policy if exists "community_members_join" on public.community_members;
create policy "community_members_join" on public.community_members
for insert with check (user_id = auth.uid());

drop policy if exists "community_members_leave" on public.community_members;
create policy "community_members_leave" on public.community_members
for delete using (user_id = auth.uid());

-- Roles: mods can view; owners manage
drop policy if exists "community_roles_select" on public.community_roles;
create policy "community_roles_select" on public.community_roles
for select using (public.is_community_mod(community_id, auth.uid()));

drop policy if exists "community_roles_insert_owner" on public.community_roles;
create policy "community_roles_insert_owner" on public.community_roles
for insert with check (
  exists(
    select 1 from public.community_roles cr
    where cr.community_id = community_id and cr.user_id = auth.uid() and cr.role = 'owner'
  )
);

drop policy if exists "community_roles_delete_owner" on public.community_roles;
create policy "community_roles_delete_owner" on public.community_roles
for delete using (
  exists(
    select 1 from public.community_roles cr
    where cr.community_id = community_id and cr.user_id = auth.uid() and cr.role = 'owner'
  )
);

-- Rules & flairs: community readable per visibility; mods write
drop policy if exists "community_rules_select" on public.community_rules;
create policy "community_rules_select" on public.community_rules
for select using (
  exists(select 1 from public.communities c where c.id = community_id and (c.visibility in ('public','restricted') or public.is_community_member(c.id, auth.uid())))
);

drop policy if exists "community_rules_write_mod" on public.community_rules;
create policy "community_rules_write_mod" on public.community_rules
for all using (public.is_community_mod(community_id, auth.uid())) with check (public.is_community_mod(community_id, auth.uid()));

drop policy if exists "flairs_select" on public.flairs;
create policy "flairs_select" on public.flairs
for select using (
  exists(select 1 from public.communities c where c.id = community_id and (c.visibility in ('public','restricted') or public.is_community_member(c.id, auth.uid())))
);

drop policy if exists "flairs_write_mod" on public.flairs;
create policy "flairs_write_mod" on public.flairs
for all using (public.is_community_mod(community_id, auth.uid())) with check (public.is_community_mod(community_id, auth.uid()));

-- Posts: readable if community visible and not removed (mods can see removed)
drop policy if exists "posts_select" on public.posts;
create policy "posts_select" on public.posts
for select using (
  exists(
    select 1 from public.communities c
    where c.id = community_id and (c.visibility in ('public','restricted') or public.is_community_member(c.id, auth.uid()))
  )
  and (not is_removed or public.is_community_mod(community_id, auth.uid()))
);

drop policy if exists "posts_insert" on public.posts;
create policy "posts_insert" on public.posts
for insert with check (author_id = auth.uid());

drop policy if exists "posts_update_owner_or_mod" on public.posts;
create policy "posts_update_owner_or_mod" on public.posts
for update using (author_id = auth.uid() or public.is_community_mod(community_id, auth.uid()))
with check (author_id = auth.uid() or public.is_community_mod(community_id, auth.uid()));

drop policy if exists "posts_delete_owner" on public.posts;
create policy "posts_delete_owner" on public.posts
for delete using (author_id = auth.uid());

-- Post flairs: mods manage
drop policy if exists "post_flairs_select" on public.post_flairs;
create policy "post_flairs_select" on public.post_flairs
for select using (
  exists(select 1 from public.posts p where p.id = post_id)
);

drop policy if exists "post_flairs_write_mod" on public.post_flairs;
create policy "post_flairs_write_mod" on public.post_flairs
for all using (
  exists(select 1 from public.posts p where p.id = post_id and public.is_community_mod(p.community_id, auth.uid()))
) with check (
  exists(select 1 from public.posts p where p.id = post_id and public.is_community_mod(p.community_id, auth.uid()))
);

-- Votes: self only
drop policy if exists "post_votes_self" on public.post_votes;
create policy "post_votes_self" on public.post_votes
for all using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "comment_votes_self" on public.comment_votes;
create policy "comment_votes_self" on public.comment_votes
for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Comments: readable if post visible and not removed (mods can see removed)
drop policy if exists "comments_select" on public.comments;
create policy "comments_select" on public.comments
for select using (
  exists(select 1 from public.posts p where p.id = post_id)
  and (not is_removed or exists(select 1 from public.posts p where p.id = post_id and public.is_community_mod(p.community_id, auth.uid())))
);

drop policy if exists "comments_insert" on public.comments;
create policy "comments_insert" on public.comments
for insert with check (author_id = auth.uid());

drop policy if exists "comments_update_owner_or_mod" on public.comments;
create policy "comments_update_owner_or_mod" on public.comments
for update using (
  author_id = auth.uid()
  or exists(select 1 from public.posts p where p.id = post_id and public.is_community_mod(p.community_id, auth.uid()))
)
with check (
  author_id = auth.uid()
  or exists(select 1 from public.posts p where p.id = post_id and public.is_community_mod(p.community_id, auth.uid()))
);

drop policy if exists "comments_delete_owner" on public.comments;
create policy "comments_delete_owner" on public.comments
for delete using (author_id = auth.uid());

-- Saved items: self only
drop policy if exists "saved_items_self" on public.saved_items;
create policy "saved_items_self" on public.saved_items
for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Follows/blocks: self only
drop policy if exists "follows_self" on public.follows;
create policy "follows_self" on public.follows
for all using (follower_id = auth.uid()) with check (follower_id = auth.uid());

drop policy if exists "blocks_self" on public.blocks;
create policy "blocks_self" on public.blocks
for all using (blocker_id = auth.uid()) with check (blocker_id = auth.uid());

-- Notifications: recipient reads, actor inserts
drop policy if exists "notifications_select_recipient" on public.notifications;
create policy "notifications_select_recipient" on public.notifications
for select using (recipient_id = auth.uid());

drop policy if exists "notifications_insert_actor" on public.notifications;
create policy "notifications_insert_actor" on public.notifications
for insert with check (actor_id = auth.uid());

drop policy if exists "notifications_update_recipient" on public.notifications;
create policy "notifications_update_recipient" on public.notifications
for update using (recipient_id = auth.uid()) with check (recipient_id = auth.uid());

-- Messages: sender inserts, both read, recipient marks read
drop policy if exists "messages_select_participants" on public.messages;
create policy "messages_select_participants" on public.messages
for select using (sender_id = auth.uid() or recipient_id = auth.uid());

drop policy if exists "messages_insert_sender" on public.messages;
create policy "messages_insert_sender" on public.messages
for insert with check (sender_id = auth.uid());

drop policy if exists "messages_update_recipient" on public.messages;
create policy "messages_update_recipient" on public.messages
for update using (recipient_id = auth.uid()) with check (recipient_id = auth.uid());

-- Reports: any authed user can report; only mods/admin should read (handled via service role in dashboard)
drop policy if exists "reports_insert" on public.reports;
create policy "reports_insert" on public.reports
for insert with check (reporter_id = auth.uid());

-- Bans/mod actions: mods manage, members cannot view by default
drop policy if exists "bans_mod_all" on public.bans;
create policy "bans_mod_all" on public.bans
for all using (public.is_community_mod(community_id, auth.uid())) with check (public.is_community_mod(community_id, auth.uid()));

drop policy if exists "moderation_actions_mod_all" on public.moderation_actions;
create policy "moderation_actions_mod_all" on public.moderation_actions
for all using (public.is_community_mod(community_id, auth.uid())) with check (public.is_community_mod(community_id, auth.uid()));

-- Polls: readable with post; author inserts
drop policy if exists "polls_select" on public.polls;
create policy "polls_select" on public.polls
for select using (exists(select 1 from public.posts p where p.id = post_id));

drop policy if exists "polls_insert" on public.polls;
create policy "polls_insert" on public.polls
for insert with check (exists(select 1 from public.posts p where p.id = post_id and p.author_id = auth.uid()));

drop policy if exists "poll_options_select" on public.poll_options;
create policy "poll_options_select" on public.poll_options
for select using (exists(select 1 from public.polls pl where pl.post_id = poll_post_id));

drop policy if exists "poll_options_insert" on public.poll_options;
create policy "poll_options_insert" on public.poll_options
for insert with check (exists(select 1 from public.posts p where p.id = poll_post_id and p.author_id = auth.uid()));

drop policy if exists "poll_votes_all" on public.poll_votes;
create policy "poll_votes_all" on public.poll_votes
for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Awards: read all, admin managed via service role
drop policy if exists "awards_select" on public.awards;
create policy "awards_select" on public.awards
for select using (true);

drop policy if exists "user_awards_select" on public.user_awards;
create policy "user_awards_select" on public.user_awards
for select using (user_id = auth.uid());

drop policy if exists "reactions_self" on public.reactions;
create policy "reactions_self" on public.reactions
for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Admin settings: readable to all, writable via service role only (no policy for write)
drop policy if exists "admin_settings_select" on public.admin_settings;
create policy "admin_settings_select" on public.admin_settings
for select using (true);

