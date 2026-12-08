-- Runs inside the same transaction as the mobile or web status change.
create or replace function mapache_internal.receive_completed_order()
returns trigger language plpgsql set search_path = '' as $$
declare
  item record;
begin
  if old.status = 'completed' and new.status <> old.status then
    raise exception 'La fabricación ya fue recibida en inventario.';
  end if;
  if new.status <> 'completed' or old.status = new.status then
    return new;
  end if;
  if old.status not in ('pending','in_production') then
    raise exception 'Esta fabricación no se puede recibir.';
  end if;
  for item in
    select * from jsonb_to_recordset(old.items) as x(product_id uuid, quantity integer)
    order by product_id
  loop
    if item.quantity is null or item.quantity <= 0 then
      raise exception 'Revisa la cantidad del producto.';
    end if;
    update public.products set stock = stock + item.quantity, updated_at = now()
    where id = item.product_id and stock is not null;
    if not found then raise exception 'Producto sin inventario disponible.'; end if;
  end loop;
  return new;
end
$$;
create trigger receive_completed_order before update of status on public.mapache_production_orders
for each row execute function mapache_internal.receive_completed_order();

create function public.mapache_finish_production(p_id uuid, p_version integer, p_customer text)
returns void language plpgsql security invoker set search_path = '' as $$
declare
  production public.mapache_production_orders%rowtype;
begin
  if auth.uid() is null or not public.mapache_is_master() then
    raise exception 'Requiere administrador del taller.';
  end if;
  select * into strict production from public.mapache_production_orders where id = p_id;
  if production.status = 'completed' then return; end if;
  perform public.mapache_order_status('production', p_id, 'completed', null, p_version);
  if not exists (select 1 from public.mapache_sales_orders where production_id = p_id) then
    perform public.mapache_create_sale(gen_random_uuid(), p_id, p_customer, production.items, production.notes);
  end if;
end
$$;
revoke all on function public.mapache_finish_production(uuid,integer,text) from public, anon;
grant execute on function public.mapache_finish_production(uuid,integer,text) to authenticated;

-- Web sales reserve stock when confirmed. Record a separate receipt only
-- when the workshop explicitly marks the manufactured pieces as printed.
create table mapache_internal.web_print_receipts (
  order_id uuid primary key references public.orders(id) on delete cascade,
  recorded_at timestamptz not null default now()
);
revoke all on mapache_internal.web_print_receipts from public, anon, authenticated;
insert into mapache_internal.web_print_receipts (order_id)
select id from public.orders where status::text in ('printed','shipped','delivered');

create function mapache_internal.receive_printed_web_order()
returns trigger language plpgsql security definer set search_path = '' as $$
declare line record;
begin
  if new.status::text <> 'printed' or new.status = old.status then return new; end if;
  if auth.uid() is null or not public.is_admin() then
    raise exception 'Solo administración puede registrar la impresión.';
  end if;
  insert into mapache_internal.web_print_receipts(order_id) values(new.id) on conflict do nothing;
  if not found then return new; end if;
  if old.status::text not in ('confirmed','in_production') then
    raise exception 'Primero confirma el pedido o inicia la producción.';
  end if;
  if not exists(select 1 from public.order_items where order_id=new.id) then
    raise exception 'El pedido no tiene piezas.';
  end if;
  for line in select product_id,sum(quantity)::integer quantity from public.order_items
    where order_id=new.id group by product_id order by product_id
  loop
    update public.products set stock=stock+line.quantity, updated_at=now()
      where id=line.product_id and stock is not null and line.quantity>0;
    if not found then raise exception 'Revisa el producto y la cantidad antes de recibir.'; end if;
  end loop;
  return new;
end $$;
revoke all on function mapache_internal.receive_printed_web_order() from public, anon, authenticated;
create trigger receive_printed_web_order after update of status on public.orders
for each row execute function mapache_internal.receive_printed_web_order();
