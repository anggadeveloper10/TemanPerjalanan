-- Setelah membuat 2 akun di Authentication > Users, ganti email di bawah lalu jalankan.
insert into public.anggota (user_id, nama)
select id, case email when 'email-anda@contoh.com' then 'Nama Anda' else 'Fatma' end
from auth.users
where email in ('email-anda@contoh.com', 'email-fatma@contoh.com');

select * from public.anggota;  -- harus tampil 2 baris
