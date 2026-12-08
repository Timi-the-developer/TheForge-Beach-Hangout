-- Run AFTER creating the user in Supabase > Authentication > Users > Add user.
insert into admin_users (id, email, full_name, role)
select id, email, 'Olagbenro Timilehin', 'admin'
from auth.users
where lower(email) = 'olagbenrotimilehin@gmail.com'
on conflict (id) do update set role = 'admin', active = true;

select id, email, full_name, role, active from admin_users;
