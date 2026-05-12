-- Basic notifications for replies + mentions

create or replace function public.create_notification(
  recipient uuid,
  actor uuid,
  ntype public.notification_type,
  post_id bigint,
  comment_id bigint,
  title text,
  body text
)
returns void
language plpgsql
as $$
begin
  if recipient is null or actor is null or recipient = actor then
    return;
  end if;

  insert into public.notifications (recipient_id, actor_id, type, post_id, comment_id, title, body)
  values (recipient, actor, ntype, post_id, comment_id, title, body);
end;
$$;

create or replace function public.notify_on_comment_insert()
returns trigger
language plpgsql
as $$
declare
  post_author uuid;
  parent_author uuid;
  mentioned text[];
  u text;
  mentioned_user uuid;
begin
  select p.author_id into post_author from public.posts p where p.id = new.post_id;
  if new.parent_id is null then
    perform public.create_notification(post_author, new.author_id, 'reply', new.post_id, new.id, 'New comment', left(new.body, 120));
  else
    select c.author_id into parent_author from public.comments c where c.id = new.parent_id;
    perform public.create_notification(parent_author, new.author_id, 'reply', new.post_id, new.id, 'New reply', left(new.body, 120));
  end if;

  -- Mentions: naive @username pattern, lowercased, first 5 unique
  select array_agg(distinct lower(m[1]))[1:5]
  into mentioned
  from regexp_matches(new.body, '@([a-zA-Z0-9_]{3,40})', 'g') as m;

  if mentioned is not null then
    foreach u in array mentioned loop
      select p.id into mentioned_user from public.profiles p where lower(p.username::text) = u limit 1;
      perform public.create_notification(mentioned_user, new.author_id, 'mention', new.post_id, new.id, 'Mention', '@' || u || ' mentioned you');
    end loop;
  end if;

  return new;
end;
$$;

drop trigger if exists comments_notify_insert on public.comments;
create trigger comments_notify_insert
after insert on public.comments
for each row execute function public.notify_on_comment_insert();

