// Locara Atlas — Mock dataset (PRD §10 real seed records).
// Used as the demo fallback when Supabase env vars are absent, and as the
// canonical source for supabase/seed.sql.

import type {
  Collection,
  DatasetRequest,
  Organization,
  User,
  Video,
} from "@/lib/types";
import { normalizeTasks } from "@/lib/taxonomy";

export const ORG_ID = "a0000000-0000-4000-8000-000000000001";
export const COLLECTION_ID = "c0000000-0000-4000-8000-000000000001";
export const ADMIN_USER_ID = "11111111-1111-4111-8111-111111111111";
export const CLIENT_USER_ID = "22222222-2222-4222-8222-222222222222";

export const MOCK_ORG: Organization = {
  id: ORG_ID,
  name: "Measurement Labs",
  logo_url: null,
  created_at: "2025-11-20T10:00:00Z",
  is_active: true,
};

export const MOCK_USERS: User[] = [
  {
    id: ADMIN_USER_ID,
    organization_id: ORG_ID,
    name: "Dheeraj Verma",
    email: "admin@demo.locara.ai",
    role: "admin",
    created_at: "2025-11-20T10:00:00Z",
    is_active: true,
  },
  {
    id: CLIENT_USER_ID,
    organization_id: ORG_ID,
    name: "Alex Chen",
    email: "client@demo.locara.ai",
    role: "client",
    created_at: "2025-11-21T10:00:00Z",
    is_active: true,
  },
];

export const MOCK_COLLECTION: Collection = {
  id: COLLECTION_ID,
  organization_id: ORG_ID,
  title: "Kitchen Activities — December 2025",
  description:
    "Egocentric household footage captured across urban 1RK environments. Cooking, dishwashing, laundry and utensil organization tasks with full QA and PII review.",
  cover_image_url:
    "https://images.unsplash.com/photo-1556911220-bff31c812dba?w=1200&q=80&auto=format&fit=crop",
  tags: ["Kitchen", "Cooking", "1080p"],
  is_published: true,
  created_at: "2025-12-15T09:00:00Z",
};

// Public, reliably-streamable sample clips (placeholders for real S3/R2 URLs).
const SAMPLE_VIDEOS = [
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/VolkswagenGTIReview.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4",
];

const KITCHEN_THUMBS = [
  "photo-1556911220-bff31c812dba",
  "photo-1588635655481-e1c1f1e3e0e1",
  "photo-1565958011703-44f9829ba187",
  "photo-1583946099390-9e6e1f6c1e1f",
  "photo-1466637574441-749b8f19452f",
  "photo-1607330289024-1535c6b4e1c1",
];

function thumb(i: number): string {
  const id = KITCHEN_THUMBS[i % KITCHEN_THUMBS.length];
  return `https://images.unsplash.com/${id}?w=640&q=70&auto=format&fit=crop`;
}

function len(min: number, sec: number): string {
  const m = String(min).padStart(2, "0");
  const s = String(sec).padStart(2, "0");
  return `0:${m}:${s}`;
}

interface Raw {
  n: number;
  worker: string;
  tasks: string[];
  min: number;
  sec: number;
  fps: string;
  pii: Video["pii_check_status"];
  qa: Video["qa_status"];
  date: string;
  timeline?: Video["timeline"];
}

const RAW: Raw[] = [
  {
    n: 1,
    worker: "RANI_W622",
    tasks: ["Making Tea"],
    min: 8,
    sec: 20,
    fps: "60fps",
    pii: "No PII",
    qa: "Verified",
    date: "2025-12-01",
  },
  {
    n: 2,
    worker: "RANI_W622",
    tasks: ["Cooking Meal", "Cutting Vegetables", "Dishwashing"],
    min: 16,
    sec: 3,
    fps: "60fps",
    pii: "No PII",
    qa: "Verified",
    date: "2025-12-02",
    timeline: [
      { start: "00:00", end: "04:30", label: "Cutting Vegetables" },
      { start: "04:30", end: "12:15", label: "Cooking Meal" },
      { start: "12:15", end: "16:03", label: "Dishwashing" },
    ],
  },
  {
    n: 3,
    worker: "RANI_W622",
    tasks: ["Dishwashing", "Cleaning Kitchen"],
    min: 4,
    sec: 12,
    fps: "60fps",
    pii: "No PII",
    qa: "Verified",
    date: "2025-12-03",
  },
  {
    n: 4,
    worker: "RANI_W1152",
    tasks: ["Dishwashing", "Washing Clothes", "Cleaning Kitchen"],
    min: 15,
    sec: 41,
    fps: "30fps",
    pii: "Blurred Required",
    qa: "Pending",
    date: "2025-12-04",
  },
  {
    n: 5,
    worker: "RANI_W1152",
    tasks: ["Hanging Clothes"],
    min: 1,
    sec: 18,
    fps: "30fps",
    pii: "Blurred Required",
    qa: "Pending",
    date: "2025-12-05",
  },
  {
    n: 6,
    worker: "RANI_W1152",
    tasks: ["Hanging Clothes", "Bed Making"],
    min: 1,
    sec: 47,
    fps: "30fps",
    pii: "No PII",
    qa: "Verified",
    date: "2025-12-06",
  },
  {
    n: 7,
    worker: "RANI_W1226",
    tasks: ["Dishwashing", "Arranging Utensils", "Cleaning Kitchen", "Cooking Meal"],
    min: 8,
    sec: 9,
    fps: "30fps",
    pii: "No PII",
    qa: "Verified",
    date: "2025-12-07",
  },
  {
    n: 8,
    worker: "RANI_W1226",
    tasks: ["Washing Clothes", "Hanging Clothes"],
    min: 6,
    sec: 34,
    fps: "30fps",
    pii: "No PII",
    qa: "Verified",
    date: "2025-12-08",
  },
  {
    n: 9,
    worker: "RANI_W1226",
    tasks: ["Hanging Clothes", "Mopping"],
    min: 5,
    sec: 2,
    fps: "30fps",
    pii: "No PII",
    qa: "Verified",
    date: "2025-12-09",
  },
  {
    n: 10,
    worker: "RANI_W951",
    tasks: [
      "Cooking Meal",
      "Dishwashing",
      "Cleaning Kitchen",
      "Washing Clothes",
      "Arranging Utensils",
    ],
    min: 31,
    sec: 28,
    fps: "30fps",
    pii: "No PII",
    qa: "Verified",
    date: "2025-12-10",
  },
  {
    n: 11,
    worker: "RANI_W1081",
    tasks: ["Dishwashing", "Cleaning Kitchen", "Arranging Utensils"],
    min: 3,
    sec: 55,
    fps: "30fps",
    pii: "No PII",
    qa: "Verified",
    date: "2025-12-11",
  },
  {
    n: 12,
    worker: "RANI_W1081",
    tasks: ["Dishwashing", "Cutting Vegetables"],
    min: 11,
    sec: 16,
    fps: "30fps",
    pii: "No PII",
    qa: "Verified",
    date: "2025-12-12",
  },
];

export const MOCK_VIDEOS: Video[] = RAW.map((r, i) => {
  const totalMin = r.min + r.sec / 60;
  const sizeGb = (totalMin * 0.233).toFixed(2);
  return {
    id: `v0000000-0000-4000-8000-0000000000${String(r.n).padStart(2, "0")}`,
    collection_id: COLLECTION_ID,
    video_id: `VID_${String(r.n).padStart(3, "0")}`,
    worker_id: r.worker,
    task_type: r.tasks,
    normalized_tags: normalizeTasks(r.tasks),
    duration_minutes: r.min,
    video_length: len(r.min, r.sec),
    environment: "Urban 1RK",
    recording_date: r.date,
    video_url: SAMPLE_VIDEOS[i % SAMPLE_VIDEOS.length],
    thumbnail_url: thumb(i),
    file_size: `${sizeGb} GB`,
    resolution: "1080p",
    frame_rate: r.fps,
    audio_quality: "Good",
    hands_visible: true,
    lighting_quality: "Good",
    pii_check_status: r.pii,
    qa_status: r.qa,
    created_at: `${r.date}T12:00:00Z`,
    timeline: r.timeline,
  };
});

export const MOCK_REQUESTS: DatasetRequest[] = [
  {
    id: "r0000000-0000-4000-8000-000000000001",
    organization_id: ORG_ID,
    user_id: CLIENT_USER_ID,
    task_type: "Cooking",
    environment: "Urban 2BHK",
    hours_needed: 20,
    deadline: "2026-02-15",
    notes: "Need varied lighting conditions, hands clearly visible throughout.",
    special_requirements: "1080p minimum, 60fps preferred",
    status: "Under Review",
    created_at: "2026-01-10T14:30:00Z",
  },
  {
    id: "r0000000-0000-4000-8000-000000000002",
    organization_id: ORG_ID,
    user_id: CLIENT_USER_ID,
    task_type: "Laundry",
    environment: "Rural",
    hours_needed: 10,
    deadline: "2026-01-30",
    notes: "Outdoor drying sequences.",
    special_requirements: null,
    status: "Delivered",
    created_at: "2025-12-28T09:15:00Z",
  },
];
