-- Manual attendance (ADR 003): when the bracelet's NFC fails, staff can record a student's
-- entry or exit without a bracelet. The origin is explicit and every other guard is kept.
begin;
set local lock_timeout = '5s';

alter table public.attendance add column source text not null default 'bracelet';
alter table public.attendance
  add constraint attendance_source_check check (source in ('bracelet', 'manual')),
  add constraint attendance_manual_without_bracelet check (source <> 'manual' or bracelet_id is null);

-- Bracelet events keep exactly the previous validation. Manual events need no bracelet but
-- still require an active student and an active device of the same school.
create or replace function private.validate_attendance_insert()
returns trigger language plpgsql security invoker set search_path = '' as $$
begin
  if current_user = 'authenticated' and not private.has_school_access(new.school_id) then
    raise exception 'School access required' using errcode = '42501';
  end if;
  if new.source = 'manual' then
    if new.device_id is null or new.bracelet_id is not null then
      raise exception 'Manual attendance requires a device and no bracelet' using errcode = '23514';
    end if;
    perform 1 from public.students s
      join public.devices d on d.school_id = s.school_id
      where s.id = new.student_id and s.school_id = new.school_id and s.active
        and d.id = new.device_id and d.active
      for share of s, d;
  else
    if new.bracelet_id is null or new.device_id is null then
      raise exception 'Bracelet and device are required' using errcode = '23514';
    end if;
    perform 1 from public.students s
      join public.bracelets b on b.student_id = s.id and b.school_id = s.school_id
      join public.devices d on d.school_id = s.school_id
      where s.id = new.student_id and s.school_id = new.school_id and s.active
        and b.id = new.bracelet_id and b.active and d.id = new.device_id and d.active
      for share of s, b, d;
  end if;
  if not found then
    raise exception 'Invalid or inactive attendance relationships' using errcode = '23514';
  end if;
  return new;
end $$;

-- Same contract plus the origin; the daily rule still lives in the attendance_validate_rule trigger.
drop function public.record_attendance(uuid, uuid, uuid, uuid, uuid, public.attendance_type, timestamptz, boolean);
create function public.record_attendance(
  event_id uuid, event_school_id uuid, event_student_id uuid,
  event_bracelet_id uuid, event_device_id uuid,
  event_type public.attendance_type, event_occurred_at timestamptz,
  event_confirmed boolean default false,
  event_source text default 'bracelet'
)
returns table (id uuid, type public.attendance_type, occurred_at timestamptz)
language plpgsql security invoker set search_path = '' as $$
declare saved public.attendance%rowtype;
begin
  if not private.has_school_access(event_school_id) then
    raise exception 'School access required' using errcode = '42501';
  end if;
  -- Lock before the lookup so a concurrent retry of the same event stays idempotent.
  perform private.lock_attendance_day(event_school_id, event_student_id, event_occurred_at);
  select a.* into saved from public.attendance a where a.id = event_id;
  if not found then
    insert into public.attendance (id, school_id, student_id, bracelet_id, device_id, type, occurred_at, confirmed_repeat, source)
    values (event_id, event_school_id, event_student_id, event_bracelet_id, event_device_id, event_type,
            event_occurred_at, coalesce(event_confirmed, false), coalesce(event_source, 'bracelet'))
    on conflict on constraint attendance_pkey do nothing;
    select a.* into saved from public.attendance a where a.id = event_id;
    if not found then
      raise exception 'Event is not accessible' using errcode = '42501';
    end if;
  end if;
  if (saved.school_id, saved.student_id, saved.bracelet_id, saved.device_id, saved.type, saved.occurred_at, saved.source)
     is distinct from
     (event_school_id, event_student_id, event_bracelet_id, event_device_id, event_type, event_occurred_at,
      coalesce(event_source, 'bracelet')) then
    raise exception 'Event ID already used with another payload' using errcode = '22023';
  end if;
  return query select saved.id, saved.type, saved.occurred_at;
end $$;
revoke all on function public.record_attendance(uuid, uuid, uuid, uuid, uuid, public.attendance_type, timestamptz, boolean, text)
from public, anon, authenticated;
grant execute on function public.record_attendance(uuid, uuid, uuid, uuid, uuid, public.attendance_type, timestamptz, boolean, text)
to authenticated;
commit;
