-- Projection supplied by the existing private catalog connection.
create table mapache_internal.ale_dashboard (
 id integer primary key check(id=1), refreshed_at timestamptz not null, orders jsonb not null
);
revoke all on mapache_internal.ale_dashboard from public,anon,authenticated;
grant select,insert,update on mapache_internal.ale_dashboard to mapache_catalog_reader;

create function public.mapache_dashboard(p_month date)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb;
begin
 if auth.uid() is null or not coalesce(public.is_admin(),false) then raise exception 'Acceso restringido'; end if;
 if p_month is null or extract(day from p_month)<>1 then raise exception 'Mes inválido'; end if;
 with sales as (
 select 'Web' origin,order_number::text code,(created_at at time zone 'America/Guatemala')::date as day,
 greatest(subtotal-coalesce(discount,0),0) amount from public.orders where status='delivered'
 union all select 'App Mapache',left(id::text,8),(created_at at time zone 'America/Guatemala')::date,total
 from public.mapache_sales_orders where status='completed'
 union all select 'Ale y Gaby',s.code,s.day,s.amount from mapache_internal.ale_dashboard a
 cross join lateral jsonb_to_recordset(a.orders) s(code text,day date,amount numeric)
 ), period as (select * from sales where day>=p_month and day<p_month+interval '1 month'),
 stages as (
 select status::text status,coalesce((select sum(quantity) from public.order_items i where i.order_id=o.id),0) units
 from public.orders o where status in ('confirmed','in_production','printed')
 union all select case status when 'pending' then 'confirmed' when 'completed' then 'printed' else status end,
 (select sum((i->>'quantity')::int) from jsonb_array_elements(items)i) from public.mapache_production_orders where status in ('pending','in_production','completed')
 )
 select jsonb_build_object('month',p_month,'amount',(select coalesce(sum(amount),0) from period),
 'count',(select count(*) from period),'active',(select count(*) from public.products where active),
 'sync',(select refreshed_at from mapache_internal.ale_dashboard where id=1),
 'sources',(select coalesce(jsonb_object_agg(origin,n),'{}') from (select origin,count(*) n from period group by origin)t),
 'days',(select coalesce(jsonb_object_agg(day,amount),'{}') from (select day,sum(amount) amount from period group by day)t),
 'stages',(select coalesce(jsonb_object_agg(status,units),'{}') from (select status,sum(units) units from stages group by status)t),
 'recent',(select coalesce(jsonb_agg(to_jsonb(t) order by day desc,code),'[]') from (select * from period order by day desc,code limit 30)t),
 'kim',case when public.mapache_is_master() then jsonb_build_object(
 'pending',(select coalesce(sum(amount),0) from mapache_internal.kim_due where not ready),
 'ready',(select coalesce(sum(amount),0) from mapache_internal.kim_due where ready),
 'paid',(select coalesce(sum((i->>'amount')::numeric),0) from mapache_internal.kim_cut c cross join lateral jsonb_array_elements(c.paid)i where (paid_at at time zone 'America/Guatemala')::date>=p_month and (paid_at at time zone 'America/Guatemala')::date<p_month+interval '1 month')) end)
 into result;
 return result;
end $$;
revoke all on function public.mapache_dashboard(date) from public,anon;
grant execute on function public.mapache_dashboard(date) to authenticated;
