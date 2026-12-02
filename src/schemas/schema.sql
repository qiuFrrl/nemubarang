-- 1. TABEL

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  -- Menyimpan alamat email / gmail pengguna dari auth.users agar admin dapat mencari & menghubungi pengguna
  email text,
  full_name text not null default '',
  phone varchar,
  -- Fitur verifikasi identitas satu kali saat registrasi: menyimpan URL foto KPM/KTP user agar tidak perlu upload berulang saat klaim barang (hanya dapat dilihat user bersangkutan & admin)
  identity_photo_url text,
  role text not null default 'user' check (role in ('user','admin')),
  created_at timestamptz not null default now()
);

create table public.items (
  id bigint generated always as identity primary key,
  finder_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  title varchar not null,
  description text,
  type text not null default 'found' check (type in ('found','lost')),
  kategori text not null default 'lainnya'
    -- Kategori barang hilang/temuan kampus UNSRI (termasuk tambahan tumbler, aksesoris, dan buku)
    check (kategori in ('elektronik','dokumen','tas','dompet','pakaian','kunci','tumbler','aksesoris','buku','lainnya')),
  location text,
  event_date date,
  image_url text,
  verification_question text,
  verification_answer text,
  status text not null default 'open' check (status in ('open','claimed','returned')),
  created_at timestamptz not null default now()
);

create table public.claims (
  id bigint generated always as identity primary key,
  item_id bigint not null references public.items(id) on delete cascade,
  claimant_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  message text not null,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  admin_note text,
  created_at timestamptz not null default now()
);

-- 2. FUNGSI DAN TRIGGER

-- Cek apakah user yang login adalah admin
create or replace function public.is_admin()
returns boolean language sql security definer stable set search_path = '' as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  );
$$;

-- Buat profil otomatis saat user mendaftar (termasuk menyimpan URL foto KPM/KTP dari metadata registrasi)
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, full_name, phone, identity_photo_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    new.raw_user_meta_data->>'phone',
    new.raw_user_meta_data->>'identity_photo_url'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- Profil untuk user yang sudah terdaftar sebelum trigger ada
insert into public.profiles (id, email)
select id, email from auth.users
on conflict do nothing;

-- 3. ROW LEVEL SECURITY DAN GRANT

alter table public.profiles enable row level security;
alter table public.items enable row level security;
alter table public.claims enable row level security;

grant select, insert, update, delete
  on public.profiles, public.items, public.claims to authenticated;

-- ---- profiles ----
create policy "profiles_select" on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_admin());

create policy "profiles_update_own" on public.profiles for update to authenticated
  using (id = auth.uid())
  with check (
    id = auth.uid()
    and role = (select p.role from public.profiles p where p.id = auth.uid())
  );

create policy "profiles_update_admin" on public.profiles for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "profiles_delete_admin" on public.profiles for delete to authenticated
  using (public.is_admin());

-- ---- items ----
create policy "items_select" on public.items for select to authenticated
  using (true);

create policy "items_insert" on public.items for insert to authenticated
  with check (finder_id = auth.uid());

create policy "items_update" on public.items for update to authenticated
  using (finder_id = auth.uid() or public.is_admin())
  with check (finder_id = auth.uid() or public.is_admin());

create policy "items_delete" on public.items for delete to authenticated
  using (finder_id = auth.uid() or public.is_admin());

-- ---- claims ----
create policy "claims_select" on public.claims for select to authenticated
  using (claimant_id = auth.uid() or public.is_admin());

create policy "claims_insert" on public.claims for insert to authenticated
  with check (
    claimant_id = auth.uid()
    and status = 'pending'
    and not exists (
      select 1 from public.items i
      where i.id = item_id and i.finder_id = auth.uid()
    )
  );

create policy "claims_update_own" on public.claims for update to authenticated
  using (claimant_id = auth.uid() and status = 'pending')
  with check (claimant_id = auth.uid() and status = 'pending');

create policy "claims_update_admin" on public.claims for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "claims_delete" on public.claims for delete to authenticated
  using ((claimant_id = auth.uid() and status = 'pending') or public.is_admin());

-- 4. STORAGE (foto barang & foto KPM/KTP registrasi)

-- Validasi sisi server di Supabase Storage: membatasi ukuran maksimal 5MB (5242880 bytes) dan hanya mengizinkan format gambar (JPEG, PNG, WEBP)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'item-photos',
  'item-photos',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "photos_upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'item-photos');

-- Izinkan upload foto KPM/KTP ke folder identities/ oleh calon pengguna saat proses registrasi akun (sebelum login/verifikasi email)
create policy "identity_photos_upload_register" on storage.objects for insert to anon
  with check (bucket_id = 'item-photos' and (storage.foldername(name))[1] = 'identities');

-- 5. TABEL FEEDBACK / MASUKAN

create table public.feedback (
  id bigint generated always as identity primary key,
  user_id uuid references public.profiles(id) on delete set null,
  name text,
  email text,
  message text not null,
  created_at timestamptz not null default now()
);

alter table public.feedback enable row level security;

grant select, insert on public.feedback to authenticated;

-- Semua user yang login bisa mengirim masukan
create policy "feedback_insert" on public.feedback for insert to authenticated
  with check (user_id = auth.uid());

-- Hanya admin yang bisa melihat semua masukan
create policy "feedback_select_admin" on public.feedback for select to authenticated
  using (public.is_admin());

-- Admin bisa menghapus masukan
create policy "feedback_delete_admin" on public.feedback for delete to authenticated
  using (public.is_admin());

grant delete on public.feedback to authenticated;