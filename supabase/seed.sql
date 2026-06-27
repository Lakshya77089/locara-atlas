-- Locara Atlas — Seed data (PRD §10). Mirrors src/lib/data/mock.ts.
-- Run AFTER 0001_schema.sql and 0002_rls.sql.
--
-- NOTE: users reference auth.users. Create the two auth accounts first
-- (Supabase Dashboard → Authentication → Add user, or the Admin API), then
-- run this file with their UUIDs substituted below, OR use the dashboard to
-- create users and insert matching public.users rows.

-- Organization ---------------------------------------------------------------
insert into public.organizations (id, name, logo_url, created_at, is_active)
values (
  'a0000000-0000-4000-8000-000000000001',
  'Measurement Labs', null, '2025-11-20T10:00:00Z', true
)
on conflict (id) do nothing;

-- Users (uncomment after the matching auth.users rows exist) ------------------
-- insert into public.users (id, organization_id, name, email, role) values
--   ('11111111-1111-4111-8111-111111111111','a0000000-0000-4000-8000-000000000001','Dheeraj Verma','admin@demo.locara.ai','admin'),
--   ('22222222-2222-4222-8222-222222222222','a0000000-0000-4000-8000-000000000001','Alex Chen','client@demo.locara.ai','client')
-- on conflict (id) do nothing;

-- Collection -----------------------------------------------------------------
insert into public.collections
  (id, organization_id, title, description, cover_image_url, tags, is_published, created_at)
values (
  'c0000000-0000-4000-8000-000000000001',
  'a0000000-0000-4000-8000-000000000001',
  'Kitchen Activities — December 2025',
  'Egocentric household footage captured across urban 1RK environments. Cooking, dishwashing, laundry and utensil organization tasks with full QA and PII review.',
  'https://images.unsplash.com/photo-1556911220-bff31c812dba?w=1200&q=80&auto=format&fit=crop',
  array['Kitchen','Cooking','1080p'],
  true,
  '2025-12-15T09:00:00Z'
)
on conflict (id) do nothing;

-- Videos ---------------------------------------------------------------------
insert into public.videos (
  collection_id, video_id, worker_id, task_type, normalized_tags,
  duration_minutes, video_length, environment, recording_date,
  video_url, thumbnail_url, file_size, resolution, frame_rate,
  audio_quality, hands_visible, lighting_quality, pii_check_status, qa_status
) values
('c0000000-0000-4000-8000-000000000001','VID_001','RANI_W622',array['Making Tea'],array['tea_preparation'],8,'0:08:20','Urban 1RK','2025-12-01','https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4','https://images.unsplash.com/photo-1556911220-bff31c812dba?w=640&q=70&auto=format&fit=crop','1.94 GB','1080p','60fps','Good',true,'Good','No PII','Verified'),
('c0000000-0000-4000-8000-000000000001','VID_002','RANI_W622',array['Cooking Meal','Cutting Vegetables','Dishwashing'],array['meal_preparation','vegetable_cutting','dishwashing'],16,'0:16:03','Urban 1RK','2025-12-02','https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4','https://images.unsplash.com/photo-1556911220-bff31c812dba?w=640&q=70&auto=format&fit=crop','3.74 GB','1080p','60fps','Good',true,'Good','No PII','Verified'),
('c0000000-0000-4000-8000-000000000001','VID_003','RANI_W622',array['Dishwashing','Cleaning Kitchen'],array['dishwashing','kitchen_cleaning'],4,'0:04:12','Urban 1RK','2025-12-03','https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4','https://images.unsplash.com/photo-1556911220-bff31c812dba?w=640&q=70&auto=format&fit=crop','0.98 GB','1080p','60fps','Good',true,'Good','No PII','Verified'),
('c0000000-0000-4000-8000-000000000001','VID_004','RANI_W1152',array['Dishwashing','Washing Clothes','Cleaning Kitchen'],array['dishwashing','laundry','kitchen_cleaning'],15,'0:15:41','Urban 1RK','2025-12-04','https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4','https://images.unsplash.com/photo-1556911220-bff31c812dba?w=640&q=70&auto=format&fit=crop','3.65 GB','1080p','30fps','Good',true,'Good','Blurred Required','Pending'),
('c0000000-0000-4000-8000-000000000001','VID_005','RANI_W1152',array['Hanging Clothes'],array['clothes_hanging'],1,'0:01:18','Urban 1RK','2025-12-05','https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4','https://images.unsplash.com/photo-1556911220-bff31c812dba?w=640&q=70&auto=format&fit=crop','0.30 GB','1080p','30fps','Good',true,'Good','Blurred Required','Pending'),
('c0000000-0000-4000-8000-000000000001','VID_006','RANI_W1152',array['Hanging Clothes','Bed Making'],array['clothes_hanging','bed_making'],1,'0:01:47','Urban 1RK','2025-12-06','https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4','https://images.unsplash.com/photo-1556911220-bff31c812dba?w=640&q=70&auto=format&fit=crop','0.42 GB','1080p','30fps','Good',true,'Good','No PII','Verified'),
('c0000000-0000-4000-8000-000000000001','VID_007','RANI_W1226',array['Dishwashing','Arranging Utensils','Cleaning Kitchen','Cooking Meal'],array['dishwashing','utensil_organization','kitchen_cleaning','meal_preparation'],8,'0:08:09','Urban 1RK','2025-12-07','https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4','https://images.unsplash.com/photo-1556911220-bff31c812dba?w=640&q=70&auto=format&fit=crop','1.90 GB','1080p','30fps','Good',true,'Good','No PII','Verified'),
('c0000000-0000-4000-8000-000000000001','VID_008','RANI_W1226',array['Washing Clothes','Hanging Clothes'],array['laundry','clothes_hanging'],6,'0:06:34','Urban 1RK','2025-12-08','https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4','https://images.unsplash.com/photo-1556911220-bff31c812dba?w=640&q=70&auto=format&fit=crop','1.53 GB','1080p','30fps','Good',true,'Good','No PII','Verified'),
('c0000000-0000-4000-8000-000000000001','VID_009','RANI_W1226',array['Hanging Clothes','Mopping'],array['clothes_hanging','floor_cleaning'],5,'0:05:02','Urban 1RK','2025-12-09','https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4','https://images.unsplash.com/photo-1556911220-bff31c812dba?w=640&q=70&auto=format&fit=crop','1.17 GB','1080p','30fps','Good',true,'Good','No PII','Verified'),
('c0000000-0000-4000-8000-000000000001','VID_010','RANI_W951',array['Cooking Meal','Dishwashing','Cleaning Kitchen','Washing Clothes','Arranging Utensils'],array['meal_preparation','dishwashing','kitchen_cleaning','laundry','utensil_organization'],31,'0:31:28','Urban 1RK','2025-12-10','https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4','https://images.unsplash.com/photo-1556911220-bff31c812dba?w=640&q=70&auto=format&fit=crop','7.33 GB','1080p','30fps','Good',true,'Good','No PII','Verified'),
('c0000000-0000-4000-8000-000000000001','VID_011','RANI_W1081',array['Dishwashing','Cleaning Kitchen','Arranging Utensils'],array['dishwashing','kitchen_cleaning','utensil_organization'],3,'0:03:55','Urban 1RK','2025-12-11','https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/VolkswagenGTIReview.mp4','https://images.unsplash.com/photo-1556911220-bff31c812dba?w=640&q=70&auto=format&fit=crop','0.91 GB','1080p','30fps','Good',true,'Good','No PII','Verified'),
('c0000000-0000-4000-8000-000000000001','VID_012','RANI_W1081',array['Dishwashing','Cutting Vegetables'],array['dishwashing','vegetable_cutting'],11,'0:11:16','Urban 1RK','2025-12-12','https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4','https://images.unsplash.com/photo-1556911220-bff31c812dba?w=640&q=70&auto=format&fit=crop','2.63 GB','1080p','30fps','Good',true,'Good','No PII','Verified')
on conflict do nothing;
