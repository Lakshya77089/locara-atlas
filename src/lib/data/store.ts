import "server-only";
import {
  MOCK_COLLECTION,
  MOCK_ORG,
  MOCK_REQUESTS,
  MOCK_USERS,
  MOCK_VIDEOS,
} from "@/lib/data/mock";
import type {
  Collection,
  DatasetRequest,
  Organization,
  User,
  Video,
} from "@/lib/types";

// A second tenant so admin tables demonstrate multi-org scoping.
const ORG2_ID = "a0000000-0000-4000-8000-000000000002";
const RIME_COLLECTION_ID = "c0000000-0000-4000-8000-000000000002";

const ORG2: Organization = {
  id: ORG2_ID,
  name: "RIME Robotics",
  logo_url: null,
  created_at: "2025-12-05T10:00:00Z",
  is_active: true,
};

const ORG2_USER: User = {
  id: "33333333-3333-4333-8333-333333333333",
  organization_id: ORG2_ID,
  name: "Priya Nair",
  email: "client@rime.ai",
  role: "client",
  created_at: "2025-12-06T10:00:00Z",
  is_active: true,
};

const ORG2_COLLECTION: Collection = {
  id: RIME_COLLECTION_ID,
  organization_id: ORG2_ID,
  title: "Laundry & Outdoor — January 2026",
  description: "Outdoor drying and laundry sequences for RIME's manipulation models.",
  cover_image_url:
    "https://images.unsplash.com/photo-1545173168-9f1947eebb7f?w=1200&q=80&auto=format&fit=crop",
  tags: ["Laundry", "Outdoor"],
  is_published: false,
  created_at: "2026-01-04T09:00:00Z",
};

interface DemoStore {
  organizations: Organization[];
  users: User[];
  collections: Collection[];
  videos: Video[];
  requests: DatasetRequest[];
}

// Persist across dev HMR reloads.
const g = globalThis as unknown as { __atlasStore?: DemoStore };

export const store: DemoStore =
  g.__atlasStore ??
  (g.__atlasStore = {
    organizations: [structuredClone(MOCK_ORG), structuredClone(ORG2)],
    users: [...structuredClone(MOCK_USERS), structuredClone(ORG2_USER)],
    collections: [structuredClone(MOCK_COLLECTION), structuredClone(ORG2_COLLECTION)],
    videos: structuredClone(MOCK_VIDEOS),
    requests: structuredClone(MOCK_REQUESTS),
  });

let counter = 0;
/** Deterministic-ish unique id for demo-created rows. */
export function newId(prefix = ""): string {
  counter += 1;
  return `${prefix}${Date.now().toString(16)}${counter.toString(16).padStart(3, "0")}`;
}
