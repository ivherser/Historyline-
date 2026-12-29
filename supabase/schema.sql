-- Historyline: tabla de salas multijugador (propia, separada de las de Hitster).
-- Ejecutar entero en Supabase → SQL Editor → New query → Run.
-- Es idempotente: se puede ejecutar varias veces sin romper nada.

create table if not exists public.historyline_rooms (
  code text primary key,
  state jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Seguridad por filas: la clave publicable (anon) puede leer, crear y
-- actualizar salas. No se permite borrar desde el cliente.
alter table public.historyline_rooms enable row level security;

drop policy if exists "historyline_rooms_select_anon" on public.historyline_rooms;
create policy "historyline_rooms_select_anon" on public.historyline_rooms
  for select to anon using (true);

drop policy if exists "historyline_rooms_insert_anon" on public.historyline_rooms;
create policy "historyline_rooms_insert_anon" on public.historyline_rooms
  for insert to anon with check (true);

drop policy if exists "historyline_rooms_update_anon" on public.historyline_rooms;
create policy "historyline_rooms_update_anon" on public.historyline_rooms
  for update to anon using (true) with check (true);

-- Realtime: publicar los cambios de la tabla para que cada móvil
-- reciba el estado nuevo al instante.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'historyline_rooms'
  ) then
    alter publication supabase_realtime add table public.historyline_rooms;
  end if;
end $$;

-- Limpieza opcional de salas viejas (ejecutar a mano cuando se quiera):
-- delete from public.historyline_rooms where updated_at < now() - interval '7 days';
