-- Visión Accesible: pegar en Supabase → SQL Editor → Run

-- Historial de consultas a la IA
create table public.consultas (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  tipo        text not null check (tipo in ('objeto', 'billete', 'pregunta')),
  entrada     text,           -- la pregunta; para fotos queda en null
  respuesta   text,
  confianza   text check (confianza in ('alta', 'media', 'baja')),  -- solo billetes
  exito       boolean not null default true
);

create index consultas_usuario_fecha_idx on public.consultas (user_id, created_at desc);
alter table public.consultas enable row level security;

create policy "ver mis consultas" on public.consultas
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "crear mis consultas" on public.consultas
  for insert to authenticated with check ((select auth.uid()) = user_id);

-- Realtime: avisar en vivo de cada consulta nueva (respeta RLS)
alter publication supabase_realtime add table public.consultas;

-- Preferencias de voz por usuario
create table public.preferencias (
  user_id        uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  voz_activada   boolean not null default true,
  velocidad_voz  real not null default 1.0 check (velocidad_voz between 0.5 and 2),
  actualizado    timestamptz not null default now()
);

alter table public.preferencias enable row level security;

create policy "ver mis preferencias" on public.preferencias
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "crear mis preferencias" on public.preferencias
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "cambiar mis preferencias" on public.preferencias
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
