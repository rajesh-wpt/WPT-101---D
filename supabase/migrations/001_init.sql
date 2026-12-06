-- =====================================================================
-- WPT 101 - D  ·  supabase/migrations/001_init.sql  ·  v1.0  ·  6 Dec 2026
-- White Pixel Technologies · contactus@whitepixeltechnologies.in
--
-- Based on Technical Architecture v1.3, sections 5, 6 and 7.
-- HOW TO RUN (Team A): Supabase dashboard → SQL Editor → New query →
-- paste this whole file → Run. Run it ONCE, on the new empty project.
-- Expected result: "Success. No rows returned".
-- Running it a second time will fail ("already exists") — that is safe,
-- nothing is changed; do not try to fix it, just don't run it twice.
-- =====================================================================

begin;

-- ---------------------------------------------------------------------
-- 1. TABLES
-- ---------------------------------------------------------------------
create table public.notes (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  type        text not null check (type in ('text', 'checklist')),
  title       text not null default '' check (char_length(title) <= 100),
  body        text not null default '' check (char_length(body) <= 10000),
  colour      text not null default 'white'
              check (colour in ('white', 'yellow', 'green', 'blue', 'pink', 'purple')),
  pinned      boolean not null default false,
  share_code  text unique check (share_code ~ '^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$'),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table public.checklist_items (
  id             uuid primary key default gen_random_uuid(),
  note_id        uuid not null references public.notes (id) on delete cascade,
  text           text not null check (char_length(text) between 1 and 100),
  done           boolean not null default false,
  added_by       uuid not null default auth.uid(),
  added_by_name  text check (added_by_name is null or char_length(added_by_name) between 1 and 30),
  created_at     timestamptz not null default now()
);

create table public.note_guests (
  note_id    uuid not null references public.notes (id) on delete cascade,
  guest_id   uuid not null references auth.users (id) on delete cascade,
  joined_at  timestamptz not null default now(),
  primary key (note_id, guest_id)
);

create index notes_owner_id_idx            on public.notes (owner_id);
create index checklist_items_note_id_idx   on public.checklist_items (note_id);
create index checklist_items_added_by_idx  on public.checklist_items (note_id, added_by);
create index note_guests_guest_id_idx      on public.note_guests (guest_id);

-- ---------------------------------------------------------------------
-- 2. ROW-LEVEL SECURITY ON
-- ---------------------------------------------------------------------
alter table public.notes           enable row level security;
alter table public.checklist_items enable row level security;
alter table public.note_guests     enable row level security;

-- ---------------------------------------------------------------------
-- 3. HELPER FUNCTIONS (used by the security rules)
-- ---------------------------------------------------------------------
create function public.is_note_owner(p_note_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.notes n
    where n.id = p_note_id and n.owner_id = auth.uid()
  );
$$;

create function public.is_note_guest(p_note_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1
    from public.note_guests g
    join public.notes n on n.id = g.note_id
    where g.note_id = p_note_id
      and g.guest_id = auth.uid()
      and n.share_code is not null
  );
$$;

-- ---------------------------------------------------------------------
-- 4. SECURITY RULES (policies)
-- ---------------------------------------------------------------------
-- notes
create policy notes_select on public.notes
  for select to authenticated
  using (owner_id = auth.uid() or public.is_note_guest(id));

create policy notes_insert on public.notes
  for insert to authenticated
  with check (
    owner_id = auth.uid()
    and coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) = false
  );

create policy notes_update on public.notes
  for update to authenticated
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

create policy notes_delete on public.notes
  for delete to authenticated
  using (owner_id = auth.uid());

-- checklist_items
create policy items_select on public.checklist_items
  for select to authenticated
  using (public.is_note_owner(note_id) or public.is_note_guest(note_id));

create policy items_insert on public.checklist_items
  for insert to authenticated
  with check (public.is_note_owner(note_id) and added_by = auth.uid());

create policy items_update on public.checklist_items
  for update to authenticated
  using (public.is_note_owner(note_id))
  with check (public.is_note_owner(note_id));

create policy items_delete on public.checklist_items
  for delete to authenticated
  using (public.is_note_owner(note_id));

-- note_guests (guests see only their own rows; changes only via server functions)
create policy guests_select on public.note_guests
  for select to authenticated
  using (guest_id = auth.uid());

-- ---------------------------------------------------------------------
-- 5. COLUMN LOCKS (what the app may read / write directly)
-- ---------------------------------------------------------------------
revoke all on public.notes, public.checklist_items, public.note_guests from anon, authenticated;

grant select, delete                            on public.notes to authenticated;
grant insert (type, title, body, colour, pinned) on public.notes to authenticated;
grant update (title, body, colour, pinned)       on public.notes to authenticated;

grant select, delete            on public.checklist_items to authenticated;
grant insert (note_id, text)    on public.checklist_items to authenticated;
grant update (done)             on public.checklist_items to authenticated;

grant select on public.note_guests to authenticated;

-- ---------------------------------------------------------------------
-- 6. TRIGGERS
-- ---------------------------------------------------------------------
-- 6a. notes.updated_at on every change
create function public.set_updated_at()
returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger notes_set_updated_at
  before update on public.notes
  for each row execute function public.set_updated_at();

-- 6b. item checks before insert: trim, checklist only, 100 per list, 10 per guest
create function public.check_item_insert()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  v_owner uuid;
  v_type  text;
begin
  new.text := btrim(new.text);

  select n.owner_id, n.type into v_owner, v_type
  from public.notes n where n.id = new.note_id
  for update;                                   -- one insert at a time per list

  if v_type is distinct from 'checklist' then
    raise exception 'NOT_CHECKLIST';
  end if;

  if (select count(*) from public.checklist_items i where i.note_id = new.note_id) >= 100 then
    raise exception 'LIST_FULL';
  end if;

  if new.added_by is distinct from v_owner
     and (select count(*) from public.checklist_items i
          where i.note_id = new.note_id and i.added_by = new.added_by) >= 10 then
    raise exception 'GUEST_LIMIT';
  end if;

  return new;
end;
$$;

create trigger checklist_items_check_insert
  before insert on public.checklist_items
  for each row execute function public.check_item_insert();

-- 6c. any item change moves its note up the list (updates notes.updated_at)
create function public.touch_note()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  update public.notes
  set updated_at = now()
  where id = coalesce(new.note_id, old.note_id);
  return null;
end;
$$;

create trigger checklist_items_touch_note
  after insert or update or delete on public.checklist_items
  for each row execute function public.touch_note();

-- ---------------------------------------------------------------------
-- 7. SERVER FUNCTIONS (called from the app with supabase.rpc)
--    Errors raised: NOT_SIGNED_IN, NOT_ALLOWED, NOT_SHARED, BAD_NAME,
--    BAD_TEXT, NOT_CHECKLIST, LIST_FULL, GUEST_LIMIT
-- ---------------------------------------------------------------------
-- 7a. start_sharing: owner + checklist only. Returns the code
--     (the existing one if already shared, otherwise a new one).
create function public.start_sharing(p_note_id uuid)
returns text
language plpgsql security definer set search_path = ''
as $$
declare
  v_alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';  -- 32 chars, no 0 O 1 I
  v_code  text;
  v_bytes bytea;
  i int;
begin
  if auth.uid() is null then
    raise exception 'NOT_SIGNED_IN';
  end if;

  select n.share_code into v_code
  from public.notes n
  where n.id = p_note_id and n.owner_id = auth.uid() and n.type = 'checklist'
  for update;

  if not found then
    raise exception 'NOT_ALLOWED';
  end if;

  if v_code is not null then
    return v_code;
  end if;

  loop
    v_bytes := extensions.gen_random_bytes(8);
    v_code := '';
    for i in 0..7 loop
      v_code := v_code || substr(v_alphabet, (get_byte(v_bytes, i) % 32) + 1, 1);
    end loop;
    exit when not exists (select 1 from public.notes n where n.share_code = v_code);
  end loop;

  delete from public.note_guests g where g.note_id = p_note_id;
  update public.notes set share_code = v_code where id = p_note_id;
  return v_code;
end;
$$;

-- 7b. stop_sharing: owner only. Clears the code and all guest access.
create function public.stop_sharing(p_note_id uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'NOT_SIGNED_IN';
  end if;

  update public.notes
  set share_code = null
  where id = p_note_id and owner_id = auth.uid();

  if not found then
    raise exception 'NOT_ALLOWED';
  end if;

  delete from public.note_guests g where g.note_id = p_note_id;
end;
$$;

-- 7c. join_shared_list: records the guest's access; returns the note id.
create function public.join_shared_list(p_code text)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  v_note_id uuid;
begin
  if auth.uid() is null then
    raise exception 'NOT_SIGNED_IN';
  end if;

  select n.id into v_note_id
  from public.notes n
  where n.share_code = upper(btrim(coalesce(p_code, ''))) and n.type = 'checklist';

  if v_note_id is null then
    raise exception 'NOT_SHARED';
  end if;

  insert into public.note_guests (note_id, guest_id)
  values (v_note_id, auth.uid())
  on conflict (note_id, guest_id) do nothing;

  return v_note_id;
end;
$$;

-- 7d. add_shared_item: guest adds an item by code; returns the new item id.
create function public.add_shared_item(p_code text, p_name text, p_text text)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  v_note_id uuid;
  v_name    text := btrim(coalesce(p_name, ''));
  v_text    text := btrim(coalesce(p_text, ''));
  v_item_id uuid;
begin
  if auth.uid() is null then
    raise exception 'NOT_SIGNED_IN';
  end if;

  select n.id into v_note_id
  from public.notes n
  where n.share_code = upper(btrim(coalesce(p_code, ''))) and n.type = 'checklist';

  if v_note_id is null then
    raise exception 'NOT_SHARED';
  end if;

  if char_length(v_name) not between 1 and 30 then
    raise exception 'BAD_NAME';
  end if;

  if char_length(v_text) not between 1 and 100 then
    raise exception 'BAD_TEXT';
  end if;

  insert into public.checklist_items (note_id, text, added_by, added_by_name)
  values (v_note_id, v_text, auth.uid(), v_name)
  returning id into v_item_id;

  return v_item_id;
end;
$$;

-- ---------------------------------------------------------------------
-- 8. WHO MAY CALL THE FUNCTIONS
-- ---------------------------------------------------------------------
revoke all on function
  public.is_note_owner(uuid), public.is_note_guest(uuid),
  public.set_updated_at(), public.check_item_insert(), public.touch_note(),
  public.start_sharing(uuid), public.stop_sharing(uuid),
  public.join_shared_list(text), public.add_shared_item(text, text, text)
from public, anon, authenticated;

grant execute on function
  public.is_note_owner(uuid), public.is_note_guest(uuid),
  public.start_sharing(uuid), public.stop_sharing(uuid),
  public.join_shared_list(text), public.add_shared_item(text, text, text)
to authenticated;

-- ---------------------------------------------------------------------
-- 9. LIVE UPDATES (Realtime)
-- ---------------------------------------------------------------------
alter publication supabase_realtime add table public.notes, public.checklist_items;

commit;git 