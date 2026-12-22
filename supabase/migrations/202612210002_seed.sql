-- Seed content already published on the previous portfolio and public GitHub repos.
-- No experience, education, statistics, or proficiency scores are invented.

insert into public.profiles (full_name, headline, bio, location, avatar_path, is_public)
select
  'Nuuriye Mohamed',
  'Front-End Developer',
  'I am an Engineer. I build systems, solve real-world problems, and turn ideas into practical digital solutions through technology and innovation.',
  'Lascanod, Somalia',
  '/portrait.png',
  true
where not exists (select 1 from public.profiles);

insert into public.social_links (label, url, sort_order, is_public)
select * from (values
  ('GitHub', 'https://github.com/NuuriyeMoha', 1, true),
  ('Facebook', 'https://www.facebook.com/nuurkaBoi', 2, true),
  ('X', 'https://x.com/nuuriye_', 3, true),
  ('WhatsApp', 'https://wa.me/252907138822', 4, true)
) as seed(label, url, sort_order, is_public)
where not exists (select 1 from public.social_links);

insert into public.skills (name, category, sort_order, is_public)
values
  ('HTML', 'frontend', 1, true),
  ('CSS', 'frontend', 2, true),
  ('JavaScript', 'frontend', 3, true),
  ('PHP', 'backend', 4, true),
  ('Laravel', 'backend', 5, true),
  ('Python', 'backend', 6, true),
  ('Flask', 'backend', 7, true),
  ('MySQL', 'database', 8, true),
  ('Figma', 'other', 9, true),
  ('Photoshop', 'other', 10, true),
  ('Illustrator', 'other', 11, true),
  ('Git', 'other', 12, true)
on conflict (name, category) do nothing;

insert into public.projects (title, slug, summary, description, category, tech_stack, live_url, github_url, featured, status, sort_order)
values
  (
    'Business Website',
    'business-website',
    'A responsive agency website with services, a short introduction, and a contact section.',
    'A front-end business website built with HTML, CSS, and JavaScript.',
    'Web',
    array['HTML', 'CSS', 'JavaScript'],
    'https://nuuriyemoha.github.io/bussiness-website/',
    'https://github.com/NuuriyeMoha/bussiness-website',
    true,
    'published',
    1
  ),
  (
    'School Management System',
    'school-management-system',
    'A system for managing students, teachers, and results.',
    'A school management project for organizing students, teachers, and results.',
    'Systems',
    array['JavaScript', 'LocalStorage'],
    null,
    'https://github.com/NuuriyeMoha/college_management',
    true,
    'published',
    2
  ),
  (
    'E-commerce Website',
    'ecommerce-website',
    'An online store with product listing and cart functionality.',
    'A front-end store with product listing and a shopping cart.',
    'Web',
    array['HTML', 'CSS', 'JavaScript'],
    null,
    'https://github.com/NuuriyeMoha/E-commerce-web',
    false,
    'published',
    3
  ),
  (
    'Telegram Bot',
    'telegram-bot',
    'A Telegram bot that uses APIs to handle automated messaging tasks.',
    'A Python and Flask Telegram bot for automated messaging tasks.',
    'Automation',
    array['Python', 'Flask'],
    null,
    'https://github.com/NuuriyeMoha/telegram-bot',
    false,
    'published',
    4
  ),
  (
    'Graphic Design',
    'graphic-design',
    'Interface and graphic design work for mobile and web.',
    'A collection of interface and graphic design work shared in a public folder.',
    'Design',
    array['Figma', 'UI Design'],
    'https://drive.google.com/drive/folders/1iheljpPUTLvY2bysddJW5ORq_mHAHamA?usp=drive_link',
    null,
    false,
    'published',
    5
  )
on conflict (slug) do nothing;

insert into public.site_settings (key, value, is_public)
values
  ('site_name', '"Nuuriye Mohamed"'::jsonb, true)
on conflict (key) do nothing;

-- After creating the admin user in Authentication, grant dashboard access:
-- insert into public.admins (user_id) values ('USER_UUID_HERE');
