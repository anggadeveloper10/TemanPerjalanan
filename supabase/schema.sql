-- Jalankan sekali di Supabase: SQL Editor > New query > tempel > Run.

create table public.anggota (
  user_id uuid primary key references auth.users(id) on delete cascade,
  nama text not null
);

-- true hanya untuk akun yang terdaftar di tabel anggota
create function public.is_anggota() returns boolean
language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.anggota where user_id = auth.uid()) $$;

-- aplikasi ini hanya untuk dua orang
create function public.batasi_dua() returns trigger language plpgsql set search_path = '' as $$
begin
  if (select count(*) from public.anggota) >= 2 then
    raise exception 'Anggota sudah dua orang';
  end if;
  return new;
end $$;
create trigger batasi_dua before insert on public.anggota
  for each row execute function public.batasi_dua();

create table public.media (
  id uuid primary key default gen_random_uuid(),
  pemilik uuid not null default auth.uid() references public.anggota(user_id),
  path text not null unique,
  tipe text not null check (tipe in ('foto','video')),
  keterangan text not null default '',
  tanggal date not null,
  album text not null default '',
  favorit boolean not null default false,
  dibuat timestamptz not null default now()
);

create table public.momen (
  id uuid primary key default gen_random_uuid(),
  judul text not null check (length(trim(judul)) > 0),
  tanggal date not null,
  catatan text not null default '',
  jenis text not null default 'lainnya' check (jenis in ('jadian','ulang_tahun','pertemuan','lainnya')),
  dibuat timestamptz not null default now()
);

create table public.pesan (
  id bigint generated always as identity primary key,
  pengirim uuid not null default auth.uid() references public.anggota(user_id),
  isi text not null default '' check (length(isi) <= 4000),
  lampiran text,
  jenis text not null default 'teks' check (jenis in ('teks','foto','video','suara')),
  dibuat timestamptz not null default now(),
  dibaca timestamptz,
  check ((jenis = 'teks' and lampiran is null and length(trim(isi)) > 0) or (jenis <> 'teks' and lampiran is not null))
);

alter table public.anggota enable row level security;
alter table public.media enable row level security;
alter table public.momen enable row level security;
alter table public.pesan enable row level security;

revoke all on public.anggota, public.media, public.momen, public.pesan from anon, authenticated;
grant select on public.anggota to authenticated;
grant select, insert, delete on public.media to authenticated;
grant select, insert, delete on public.momen to authenticated;
grant select, insert, delete on public.pesan to authenticated;
grant update (dibaca) on public.pesan to authenticated;
grant update (keterangan, album, favorit) on public.media to authenticated;

create policy lihat on public.anggota for select to authenticated using (public.is_anggota());
create policy lihat on public.media for select to authenticated using (public.is_anggota());
create policy tambah on public.media for insert to authenticated with check (public.is_anggota() and pemilik = auth.uid());
create policy hapus on public.media for delete to authenticated using (public.is_anggota());
create policy ubah on public.media for update to authenticated using (public.is_anggota()) with check (public.is_anggota());
create policy semua on public.momen for all to authenticated using (public.is_anggota()) with check (public.is_anggota());
create policy lihat on public.pesan for select to authenticated using (public.is_anggota());
create policy kirim on public.pesan for insert to authenticated with check (public.is_anggota() and pengirim = auth.uid());
create policy hapus on public.pesan for delete to authenticated using (public.is_anggota() and pengirim = auth.uid());
create policy baca on public.pesan for update to authenticated
  using (public.is_anggota() and pengirim <> auth.uid()) with check (public.is_anggota() and pengirim <> auth.uid());

-- penyimpanan file privat, maksimal 50 MB per file
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('kenangan', 'kenangan', false, 52428800, array['image/*','video/*','audio/*']);

create policy kenangan_lihat on storage.objects for select to authenticated
  using (bucket_id = 'kenangan' and public.is_anggota());
create policy kenangan_unggah on storage.objects for insert to authenticated
  with check (bucket_id = 'kenangan' and public.is_anggota());
create policy kenangan_hapus on storage.objects for delete to authenticated
  using (bucket_id = 'kenangan' and public.is_anggota());

-- chat langsung muncul tanpa muat ulang
alter publication supabase_realtime add table public.pesan;

-- status online: hanya anggota yang boleh masuk ke saluran privat ini
create policy hadir_lihat on realtime.messages for select to authenticated
  using (public.is_anggota() and realtime.topic() = 'kehadiran');
create policy hadir_kirim on realtime.messages for insert to authenticated
  with check (public.is_anggota() and realtime.topic() = 'kehadiran');
