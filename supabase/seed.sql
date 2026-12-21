-- ============================================================================
-- Tanvir Hossain — Personal Developer Portfolio & CMS
-- Seed Data (Verified Profile & Public GitHub Repositories Only)
-- Safe to re-run (idempotent)
-- ============================================================================

-- 1. Site Profile
insert into public.site_profile (
  singleton,
  full_name,
  display_name,
  headline,
  short_bio,
  engineering_philosophy,
  availability_status,
  is_available,
  public_email,
  location,
  social_links
)
values (
  true,
  'Md Tanvir Hossain',
  'Tanvir Hossain',
  'Engineering Ideas Into Functional Systems.',
  'B.Sc. in Computer Science & Engineering graduate from Varendra University, Bangladesh. Building reliable, database-driven web applications, automation workflows, and embedded IoT prototypes.',
  'I care more about software that works and can be maintained than about using the newest tech.',
  'Open to Software Engineering & IT Opportunities',
  true,
  'mdtanvir.engr@gmail.com',
  'Bangladesh',
  jsonb_build_object(
    'github', 'https://github.com/tanvireven',
    'linkedin', 'https://www.linkedin.com/in/tanvireven/',
    'twitter', 'https://twitter.com/tanvir_even',
    'tnvcore', 'https://tnvcore.com/',
    'legacy_portfolio', 'https://tanvireven.vercel.app/'
  )
)
on conflict (singleton) do nothing;

-- 2. Site Settings
insert into public.site_settings (key, value, description)
values
  (
    'seo_defaults',
    jsonb_build_object(
      'title', 'Tanvir Hossain — Software Developer & CSE Graduate',
      'description', 'Personal engineering portfolio and technical publication of Md Tanvir Hossain — web systems, database engineering, automation, and IoT.'
    ),
    'Fallback metadata when individual pages omit custom SEO values.'
  ),
  (
    'homepage_sections',
    jsonb_build_object(
      'show_selected_projects', true,
      'show_technical_expertise', true,
      'show_experience_preview', true,
      'show_education_preview', true,
      'show_recent_articles', true,
      'show_interactive_terminal', true
    ),
    'Toggle visibility of sections on the public homepage.'
  ),
  (
    'footer',
    jsonb_build_object(
      'note', 'Built with Next.js 16, TypeScript & Supabase.',
      'copyright_holder', 'Tanvir Hossain'
    ),
    'Footer legal line and engineering colophon.'
  )
on conflict (key) do nothing;

-- 3. Project Categories
insert into public.project_categories (name, slug, description, sort_order)
values
  ('Web Development', 'web-development', 'Web applications, portals, and responsive interfaces.', 1),
  ('Full-Stack Applications', 'full-stack-applications', 'End-to-end applications spanning UI, business logic, and relational storage.', 2),
  ('Database Systems', 'database-systems', 'Schema design, transactional integrity, and reporting pipelines.', 3),
  ('Automation', 'automation', 'Scripts, workflow tooling, and spreadsheet/KPI automation.', 4),
  ('IoT & Hardware', 'iot-and-hardware', 'Embedded microcontroller systems, telemetry, and robotics prototypes.', 5),
  ('AI & Machine Learning', 'ai-and-machine-learning', 'Computer vision, classification, and applied ML experiments.', 6),
  ('Infrastructure Tools', 'infrastructure-tools', 'Linux, server administration, and developer productivity utilities.', 7)
on conflict (slug) do nothing;

-- 4. Blog Categories
insert into public.categories (name, slug, sort_order)
values
  ('Programming', 'programming', 1),
  ('Web Development', 'web-development', 2),
  ('Software Engineering', 'software-engineering', 3),
  ('Database', 'database', 4),
  ('Linux', 'linux', 5),
  ('Networking', 'networking', 6),
  ('System Administration', 'system-administration', 7),
  ('Automation', 'automation', 8),
  ('Learning Notes', 'learning-notes', 9)
on conflict (slug) do nothing;

-- 5. Technologies
insert into public.technologies (name, slug, category)
values
  ('PHP 8', 'php-8', 'Backend'),
  ('MySQL', 'mysql', 'Database'),
  ('PDO', 'pdo', 'Backend'),
  ('Next.js', 'nextjs', 'Frontend'),
  ('React', 'react', 'Frontend'),
  ('TypeScript', 'typescript', 'Language'),
  ('JavaScript', 'javascript', 'Language'),
  ('Tailwind CSS', 'tailwind-css', 'Frontend'),
  ('Bootstrap 5', 'bootstrap-5', 'Frontend'),
  ('Chart.js', 'chartjs', 'Frontend'),
  ('Python', 'python', 'Language'),
  ('ESP32', 'esp32', 'IoT'),
  ('Arduino', 'arduino', 'IoT'),
  ('Firebase', 'firebase', 'Cloud'),
  ('Google Apps Script', 'google-apps-script', 'Automation'),
  ('PostgreSQL', 'postgresql', 'Database'),
  ('Supabase', 'supabase', 'Cloud')
on conflict (slug) do nothing;

-- 6. Verified Projects
insert into public.projects (
  title, slug, short_description, problem_statement, solution_summary, features,
  category_id, github_url, live_url, project_stage, status, is_featured, sort_order
)
values
  (
    'LibraX — University LMS',
    'librax-library-management-php',
    'Full-stack Core PHP 8 & MySQL (InnoDB/PDO) university library management system with 3-role RBAC, ACID circulation transactions, and automated overdue fines.',
    'Manual university library tracking introduces circulation conflicts, inconsistent fine calculation, and slow administrative reporting.',
    'Engineered a relational PHP 8 & MySQL InnoDB system using row-level locking and ACID transactions to keep circulation state accurate across Admin, Librarian, and Member roles.',
    '["3-role RBAC (Admin, Librarian, Member)","ACID book circulation with row locking","Automated overdue fine calculation","Printable A4 receipts","Chart.js analytics & Dark Mode","Global AJAX search","8 CSV/PDF reports"]'::jsonb,
    (select id from public.project_categories where slug = 'full-stack-applications'),
    'https://github.com/tanvireven/librax-library-management-php',
    null,
    'completed',
    'published',
    true,
    1
  ),
  (
    'TNVShop — E-Commerce Platform',
    'tnvshop-ecommerce-php',
    'Full-stack Core PHP & MySQL (InnoDB/PDO) e-commerce system with atomic checkout transactions, debounced AJAX live search, security hardening, and A4 PDF invoicing.',
    'Small retail storefronts often lack transactional inventory safety and baseline security controls against common web vulnerabilities.',
    'Implemented a complete catalog, cart, order lifecycle, and admin dashboard featuring atomic checkout transactions and explicit CSRF, XSS, and IDOR defenses.',
    '["Product catalog, cart & order lifecycle management","Atomic checkout transactions","Debounced AJAX live search","Role-based authentication","CSRF, XSS & IDOR protections","A4 PDF invoicing & admin dashboard"]'::jsonb,
    (select id from public.project_categories where slug = 'full-stack-applications'),
    'https://github.com/tanvireven/tnvshop-ecommerce-php',
    null,
    'completed',
    'published',
    true,
    2
  ),
  (
    'TNVCore',
    'tnvcore',
    'Bilingual (EN/BN) marketing website for TNVCore — an initiative focused on AI workflow automation, healthcare software, and real-time KPI dashboards.',
    'Organizations adopting automation and reporting systems need clear bilingual communication explaining operational workflows.',
    'Built a fast bilingual (EN/BN) web presence using Next.js, React, TypeScript, and Tailwind CSS to present automation and enterprise tooling.',
    '["Bilingual English & Bangla (EN/BN) interface","Next.js, React, TypeScript & Tailwind CSS","Focus on workflow automation & KPI dashboards"]'::jsonb,
    (select id from public.project_categories where slug = 'web-development'),
    'https://github.com/tanvireven/tnvcore',
    'https://tnvcore.com/',
    'maintained',
    'published',
    true,
    3
  ),
  (
    'Smart Sanitary Napkin Vending Machine',
    'smart-sanitary-napkin-vending-machine',
    'IoT vending machine prototype with digital payments, real-time Firebase telemetry, and stock monitoring built during internship at Business Automation Ltd., Rajshahi Hi-Tech Park.',
    'Maintaining uptime and inventory visibility in unattended dispensing units requires connected stock monitoring and cashless interaction.',
    'Developed an ESP32 and Firebase IoT prototype reporting inventory status and payment-triggered dispense events in real time. Hardware/internship project (no public repository).',
    '["ESP32 microcontroller integration","Digital payment workflow","Real-time Firebase telemetry","Automated stock monitoring"]'::jsonb,
    (select id from public.project_categories where slug = 'iot-and-hardware'),
    null,
    null,
    'completed',
    'published',
    true,
    4
  ),
  (
    'Certificate Generator',
    'certificate-generator',
    'Python utility repository for automating certificate generation workflows.',
    'Generating individual event certificates manually is error-prone and time-consuming.',
    'Created a Python automation utility to streamline certificate production. Full case-study notes editable inside the Admin CMS.',
    '["Python-based automation workflow"]'::jsonb,
    (select id from public.project_categories where slug = 'automation'),
    'https://github.com/tanvireven/certificate-generator',
    null,
    'completed',
    'published',
    false,
    5
  ),
  (
    'Robotics & IoT Lab Prototypes',
    'robotics-and-iot-prototypes',
    'Collection of lab and hardware builds including RoboSoccer, line follower robot, smart traffic management, smart home automation, RFID toll collector, and Third Eye for the Blind.',
    'Hands-on exploration of embedded sensing, actuation, and control logic in academic lab settings.',
    'Designed and assembled multiple Arduino and ESP32 prototypes integrating sensors, actuators, and wireless logic for university robotics demonstrations.',
    '["RoboSoccer & line follower robot","Smart traffic management","Smart home automation","RFID toll collector","Third Eye for the Blind assistive prototype"]'::jsonb,
    (select id from public.project_categories where slug = 'iot-and-hardware'),
    null,
    null,
    'completed',
    'published',
    false,
    6
  )
on conflict (slug) do nothing;

-- 7. Link Project Technologies
insert into public.project_technologies (project_id, technology_id)
select p.id, t.id
from public.projects p
join public.technologies t on (
  (p.slug = 'librax-library-management-php' and t.slug in ('php-8', 'mysql', 'pdo', 'bootstrap-5', 'chartjs', 'javascript'))
  or (p.slug = 'tnvshop-ecommerce-php' and t.slug in ('php-8', 'mysql', 'pdo', 'bootstrap-5', 'javascript'))
  or (p.slug = 'tnvcore' and t.slug in ('nextjs', 'react', 'typescript', 'tailwind-css'))
  or (p.slug = 'smart-sanitary-napkin-vending-machine' and t.slug in ('esp32', 'firebase'))
  or (p.slug = 'certificate-generator' and t.slug in ('python'))
  or (p.slug = 'robotics-and-iot-prototypes' and t.slug in ('arduino', 'esp32'))
)
on conflict do nothing;

-- 8. Skill Groups & Skills (Conservative, honest labels — editable in Admin CMS)
insert into public.skill_groups (name, slug, sort_order)
values
  ('Programming Languages', 'programming-languages', 1),
  ('Frontend', 'frontend', 2),
  ('Backend', 'backend', 3),
  ('Databases', 'databases', 4),
  ('IoT & Hardware', 'iot-and-hardware', 5),
  ('Networking & Systems', 'networking-and-systems', 6),
  ('Automation & Data', 'automation-and-data', 7),
  ('Applied AI & ML', 'applied-ai-and-ml', 8)
on conflict (slug) do nothing;

insert into public.skills (group_id, name, proficiency_label, is_featured, sort_order)
select g.id, s.name, s.label, s.featured, s.ord
from (
  values
    ('programming-languages', 'PHP 8', 'Working Knowledge', true, 1),
    ('programming-languages', 'JavaScript', 'Working Knowledge', true, 2),
    ('programming-languages', 'TypeScript', 'Familiar', true, 3),
    ('programming-languages', 'Python', 'Familiar', false, 4),
    ('frontend', 'React', 'Familiar', true, 1),
    ('frontend', 'Next.js', 'Familiar', true, 2),
    ('frontend', 'Tailwind CSS', 'Familiar', false, 3),
    ('frontend', 'Bootstrap 5', 'Working Knowledge', false, 4),
    ('frontend', 'Chart.js', 'Working Knowledge', false, 5),
    ('backend', 'Core PHP & PDO', 'Working Knowledge', true, 1),
    ('backend', 'REST / AJAX Endpoints', 'Working Knowledge', false, 2),
    ('databases', 'MySQL (InnoDB)', 'Working Knowledge', true, 1),
    ('databases', 'PostgreSQL / Supabase', 'Learning', true, 2),
    ('databases', 'Firebase', 'Familiar', false, 3),
    ('iot-and-hardware', 'ESP32', 'Working Knowledge', true, 1),
    ('iot-and-hardware', 'Arduino', 'Working Knowledge', false, 2),
    ('iot-and-hardware', 'Sensor Integration & Prototyping', 'Working Knowledge', false, 3),
    ('networking-and-systems', 'TCP/IP & HTTP', 'Working Knowledge', false, 1),
    ('networking-and-systems', 'LAN / Wi-Fi Configuration', 'Working Knowledge', false, 2),
    ('automation-and-data', 'Advanced Excel & KPI Reporting', 'Working Knowledge', true, 1),
    ('automation-and-data', 'Google Apps Script', 'Working Knowledge', false, 2),
    ('automation-and-data', 'Data Analysis', 'Familiar', false, 3),
    ('applied-ai-and-ml', 'YOLO Object Detection', 'Familiar', false, 1),
    ('applied-ai-and-ml', 'Classification & Signal Processing', 'Familiar', false, 2)
) as s(group_slug, name, label, featured, ord)
join public.skill_groups g on g.slug = s.group_slug
on conflict (group_id, name) do nothing;

-- 9. Experience & Leadership (No fabricated dates; no PSTU appointment)
insert into public.experiences (
  organization, role_title, type, location, display_period, start_date, end_date,
  is_current, summary, highlights, is_published, sort_order
)
select v.org, v.role, v.type, v.loc, v.period, null, null, v.curr, v.summary, v.highlights::jsonb, true, v.ord
from (
  values
    (
      'Business Automation Ltd.',
      'IoT & Automation Development Intern',
      'internship',
      'Rajshahi Hi-Tech Park, Bangladesh',
      'Dates editable in CMS',
      false,
      'Completed internship focused on IoT and automation hardware-software integration.',
      '["Built the Smart Sanitary Napkin Vending Machine prototype using ESP32 and Firebase.","Implemented real-time telemetry, stock monitoring, and digital payment workflows."]',
      1
    ),
    (
      'Robotics Society of Varendra University',
      'President',
      'leadership',
      'Rajshahi, Bangladesh',
      '2025–2026',
      false,
      'Led technical workshops, seminars, event logistics, and student mentorship in the Automation & IoT Lab.',
      '["Served as primary liaison with university administration.","Mentored students in embedded hardware, sensors, and IoT prototyping."]',
      2
    ),
    (
      'TNVCore',
      'Independent Builder (Business Automation & Enterprise Software)',
      'milestone',
      'Bangladesh',
      'Ongoing (editable in CMS)',
      true,
      'Developing a venture focused on business automation, workflow tooling, and real-time KPI reporting dashboards.',
      '["Built the bilingual (EN/BN) web presence using Next.js, React, TypeScript, and Tailwind CSS."]',
      3
    )
) as v(org, role, type, loc, period, curr, summary, highlights, ord)
where not exists (
  select 1 from public.experiences e
  where e.organization = v.org and e.role_title = v.role
);

-- 10. Education (No fabricated dates)
insert into public.education (
  institution, degree, field_of_study, location, display_period, start_date, end_date,
  summary, is_published, sort_order
)
select
  'Varendra University',
  'B.Sc. in Computer Science & Engineering',
  'Computer Science & Engineering',
  'Rajshahi, Bangladesh',
  'Dates editable in CMS',
  null,
  null,
  'Focused on database-driven software engineering, embedded IoT systems, networking fundamentals, and applied problem solving.',
  true,
  1
where not exists (
  select 1 from public.education ed
  where ed.institution = 'Varendra University'
    and ed.degree = 'B.Sc. in Computer Science & Engineering'
);

-- 11. Blog starter draft (NOT published — demonstrates draft workflow without fake published articles)
insert into public.posts (
  title, slug, excerpt, content_json, category_id, status, is_featured, reading_time_minutes
)
values (
  '[Draft Template] Engineering Note Starter',
  'draft-engineering-note-starter',
  'Editable unpublished draft template. Replace with your own technical article before publishing in /admin/posts.',
  '{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"Draft starter created during Phase 2 setup. Write your technical article here in Phase 4 using the Tiptap editor, add code blocks highlighted by Shiki, and publish when ready."}]}]}'::jsonb,
  (select id from public.categories where slug = 'software-engineering'),
  'draft',
  false,
  1
)
on conflict (slug) do nothing;