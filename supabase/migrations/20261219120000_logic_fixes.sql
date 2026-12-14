-- BaggaFarms logic fixes.
-- Run once in the Supabase SQL editor (or with `supabase db push`).
-- Safe to re-run: columns use IF NOT EXISTS and functions use CREATE OR REPLACE.

begin;

-- ---------------------------------------------------------------------------
-- 1. Flocks: per-batch bag size and chick weight, closure date, no negative counts
-- ---------------------------------------------------------------------------
alter table flocks add column if not exists feed_bag_kg numeric(6,2) not null default 50;
alter table flocks add column if not exists chick_weight_kg numeric(5,3) not null default 0.04;
alter table flocks add column if not exists closed_at date;

alter table flocks drop constraint if exists flocks_feed_bag_kg_positive;
alter table flocks add constraint flocks_feed_bag_kg_positive check (feed_bag_kg > 0);
alter table flocks drop constraint if exists flocks_current_count_nonnegative;
-- NOT VALID: enforced for new writes without failing on any bad historical row.
alter table flocks add constraint flocks_current_count_nonnegative check (current_count >= 0) not valid;

-- ---------------------------------------------------------------------------
-- 2. Daily logs: store feed in kg at the bag size used that day
-- ---------------------------------------------------------------------------
alter table daily_logs add column if not exists feed_kg numeric(10,2);
update daily_logs set feed_kg = coalesce(feed_bags_consumed, 0) * 50 where feed_kg is null;

-- ---------------------------------------------------------------------------
-- 3. Dispatches: billed weight, rate and sale amount
-- ---------------------------------------------------------------------------
alter table dispatches add column if not exists net_weight_kg numeric(10,2);
alter table dispatches add column if not exists rate_per_kg numeric(10,2);
alter table dispatches add column if not exists sale_amount numeric(12,2);

-- ---------------------------------------------------------------------------
-- 4. Transactions: link to batch and dispatch, separate "payment" type
--    income  = revenue (counts in P&L). payment_status 'pending' = sold on credit.
--    expense = cost (counts in P&L).
--    payment = money received from a buyer against credit (not revenue).
-- ---------------------------------------------------------------------------
alter table transactions add column if not exists flock_id uuid references flocks(id) on delete set null;
alter table transactions add column if not exists dispatch_id uuid references dispatches(id) on delete set null;

alter table transactions drop constraint if exists transactions_type_check;
alter table transactions add constraint transactions_type_check check (type in ('income', 'expense', 'payment'));
alter table transactions drop constraint if exists transactions_amount_positive;
alter table transactions add constraint transactions_amount_positive check (amount > 0) not valid;

-- Old data: credit sales were saved as expenses, and buyer payments as income.
update transactions
   set type = 'income', category = 'Bird Sale', payment_status = 'pending'
 where type = 'expense' and category = 'Credit Dispatch';
update transactions
   set type = 'payment'
 where type = 'income' and category = 'Payment';

-- ---------------------------------------------------------------------------
-- 5. Atomic daily log: insert the log and deduct mortality in one transaction
-- ---------------------------------------------------------------------------
create or replace function record_daily_log(
  p_flock_id uuid,
  p_log_date date,
  p_mortality integer,
  p_feed_bags numeric,
  p_average_weight_kg numeric,
  p_eggs integer,
  p_notes text,
  p_medicine_name text,
  p_medicine_quantity text
) returns uuid
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_flock flocks%rowtype;
  v_id uuid;
begin
  select * into v_flock from flocks where id = p_flock_id for update;
  if not found then
    raise exception 'Batch not found';
  end if;
  if v_flock.status <> 'active' then
    raise exception 'Batch % is closed', v_flock.batch_name;
  end if;
  if p_mortality < 0 or p_feed_bags < 0 or p_eggs < 0 then
    raise exception 'Counts cannot be negative';
  end if;
  if p_mortality > v_flock.current_count then
    raise exception 'Mortality of % is more than the % live birds in %', p_mortality, v_flock.current_count, v_flock.batch_name;
  end if;

  insert into daily_logs (
    flock_id, log_date, mortality_count, feed_bags_consumed, feed_kg,
    average_weight_kg, eggs_collected, notes, medicine_name, medicine_quantity
  ) values (
    p_flock_id, p_log_date, p_mortality, p_feed_bags, p_feed_bags * v_flock.feed_bag_kg,
    p_average_weight_kg, p_eggs, p_notes, p_medicine_name, p_medicine_quantity
  ) returning id into v_id;

  update flocks set current_count = current_count - p_mortality where id = p_flock_id;
  return v_id;
end;
$$;

-- ---------------------------------------------------------------------------
-- 6. Atomic dispatch: insert dispatch, deduct birds, record the sale.
--    SECURITY DEFINER so workers can record the sale even if RLS keeps
--    them out of transactions; it only ever writes this one sale row.
-- ---------------------------------------------------------------------------
create or replace function record_dispatch(
  p_flock_id uuid,
  p_driver_name text,
  p_driver_phone text,
  p_vehicle_number text,
  p_birds_loaded integer,
  p_crates_count integer,
  p_gross_weight_kg numeric,
  p_net_weight_kg numeric,
  p_rate_per_kg numeric,
  p_buyer_name text,
  p_on_credit boolean
) returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_flock flocks%rowtype;
  v_id uuid;
  v_amount numeric(12,2);
begin
  if auth.uid() is null then
    raise exception 'Not signed in';
  end if;

  select * into v_flock from flocks where id = p_flock_id for update;
  if not found then
    raise exception 'Batch not found';
  end if;
  if v_flock.status <> 'active' then
    raise exception 'Batch % is closed', v_flock.batch_name;
  end if;
  if p_birds_loaded <= 0 then
    raise exception 'Birds loaded must be more than zero';
  end if;
  if p_birds_loaded > v_flock.current_count then
    raise exception 'Only % live birds in %, cannot load %', v_flock.current_count, v_flock.batch_name, p_birds_loaded;
  end if;
  if p_net_weight_kg <= 0 or p_rate_per_kg <= 0 then
    raise exception 'Net weight and rate must be more than zero';
  end if;

  v_amount := round(p_net_weight_kg * p_rate_per_kg, 2);

  insert into dispatches (
    flock_id, driver_name, driver_phone, vehicle_number, birds_loaded, crates_count,
    gross_weight_kg, net_weight_kg, rate_per_kg, sale_amount, buyer_name
  ) values (
    p_flock_id, p_driver_name, p_driver_phone, p_vehicle_number, p_birds_loaded, p_crates_count,
    p_gross_weight_kg, p_net_weight_kg, p_rate_per_kg, v_amount, p_buyer_name
  ) returning id into v_id;

  update flocks set current_count = current_count - p_birds_loaded where id = p_flock_id;

  insert into transactions (
    type, category, amount, quantity, buyer_name, flock_id, dispatch_id, payment_status, notes
  ) values (
    'income', 'Bird Sale', v_amount, p_net_weight_kg, p_buyer_name, p_flock_id, v_id,
    case when p_on_credit then 'pending' else 'paid' end,
    format('%s birds, %s kg at Rs. %s/kg, vehicle %s', p_birds_loaded, p_net_weight_kg, p_rate_per_kg, p_vehicle_number)
  );

  return v_id;
end;
$$;

revoke all on function record_daily_log(uuid, date, integer, numeric, numeric, integer, text, text, text) from public, anon;
revoke all on function record_dispatch(uuid, text, text, text, integer, integer, numeric, numeric, numeric, text, boolean) from public, anon;
grant execute on function record_daily_log(uuid, date, integer, numeric, numeric, integer, text, text, text) to authenticated;
grant execute on function record_dispatch(uuid, text, text, text, integer, integer, numeric, numeric, numeric, text, boolean) to authenticated;

commit;

-- ---------------------------------------------------------------------------
-- Roles: the app now reads the role from app_metadata only, because users can
-- edit their own user_metadata. Give the owner account the role once:
--
--   update auth.users
--      set raw_app_meta_data = raw_app_meta_data || '{"role": "owner"}'
--    where email = '<owner email>';
-- ---------------------------------------------------------------------------
