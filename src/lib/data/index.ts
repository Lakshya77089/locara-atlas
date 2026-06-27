import "server-only";
import { HAS_SUPABASE } from "@/lib/env";
import { store } from "@/lib/data/store";
import type {
  Collection,
  CollectionWithStats,
  DatasetRequest,
  Video,
} from "@/lib/types";

function withStats(collection: Collection, videos: Video[]): CollectionWithStats {
  const inCol = videos.filter((v) => v.collection_id === collection.id);
  return {
    ...collection,
    videoCount: inCol.length,
    totalMinutes: inCol.reduce((a, v) => a + (v.duration_minutes || 0), 0),
    environments: Array.from(new Set(inCol.map((v) => v.environment))).filter(Boolean),
  };
}

// --- Collections -------------------------------------------------------------

export async function getCollections(orgId: string): Promise<CollectionWithStats[]> {
  if (!HAS_SUPABASE) {
    return store.collections
      .filter((c) => c.organization_id === orgId && c.is_published)
      .map((c) => withStats(c, store.videos));
  }
  const { createClient } = await import("@/lib/supabase/server");
  const supabase = await createClient();
  const { data: collections } = await supabase
    .from("collections")
    .select("*")
    .eq("organization_id", orgId)
    .eq("is_published", true)
    .order("created_at", { ascending: false });
  const { data: videos } = await supabase.from("videos").select("*");
  return (collections ?? []).map((c) =>
    withStats(c as Collection, (videos ?? []) as Video[])
  );
}

export async function getCollection(
  id: string,
  orgId: string
): Promise<CollectionWithStats | null> {
  const all = await getCollections(orgId);
  return all.find((c) => c.id === id) ?? null;
}

// --- Videos ------------------------------------------------------------------

export async function getVideos(orgId: string): Promise<Video[]> {
  if (!HAS_SUPABASE) {
    const colIds = new Set(
      store.collections
        .filter((c) => c.organization_id === orgId && c.is_published)
        .map((c) => c.id)
    );
    return store.videos
      .filter((v) => colIds.has(v.collection_id))
      .sort((a, b) => b.recording_date.localeCompare(a.recording_date));
  }
  const cols = await getCollections(orgId);
  const ids = cols.map((c) => c.id);
  if (ids.length === 0) return [];
  const { createClient } = await import("@/lib/supabase/server");
  const supabase = await createClient();
  const { data } = await supabase
    .from("videos")
    .select("*")
    .in("collection_id", ids)
    .order("recording_date", { ascending: false });
  return (data ?? []) as Video[];
}

export async function getVideosByCollection(
  collectionId: string,
  orgId: string
): Promise<Video[]> {
  const all = await getVideos(orgId);
  return all.filter((v) => v.collection_id === collectionId);
}

export async function getVideo(id: string, orgId: string): Promise<Video | null> {
  const all = await getVideos(orgId);
  // Accept either the row id or the human video_id (e.g. "VID_002").
  return all.find((v) => v.id === id || v.video_id === id) ?? null;
}

/** Videos from the same collection sharing task type or normalized tags. */
export async function getRelatedVideos(
  video: Video,
  orgId: string,
  limit = 6
): Promise<Video[]> {
  const all = await getVideos(orgId);
  const tags = new Set(video.normalized_tags);
  return all
    .filter((v) => v.id !== video.id && v.collection_id === video.collection_id)
    .map((v) => ({
      v,
      overlap: v.normalized_tags.filter((t) => tags.has(t)).length,
    }))
    .sort((a, b) => b.overlap - a.overlap)
    .slice(0, limit)
    .map((x) => x.v);
}

// --- Dataset requests --------------------------------------------------------

export async function getRequests(orgId: string): Promise<DatasetRequest[]> {
  if (!HAS_SUPABASE) {
    return store.requests
      .filter((r) => r.organization_id === orgId)
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
  }
  const { createClient } = await import("@/lib/supabase/server");
  const supabase = await createClient();
  const { data } = await supabase
    .from("dataset_requests")
    .select("*")
    .eq("organization_id", orgId)
    .order("created_at", { ascending: false });
  return (data ?? []) as DatasetRequest[];
}

export interface NewRequestInput {
  task_type: string;
  environment: string;
  hours_needed: number;
  deadline: string;
  special_requirements?: string | null;
  notes?: string | null;
}

export async function createRequest(
  orgId: string,
  userId: string,
  input: NewRequestInput
): Promise<DatasetRequest> {
  const row: DatasetRequest = {
    id: `r-${Date.now()}`,
    organization_id: orgId,
    user_id: userId,
    task_type: input.task_type,
    environment: input.environment,
    hours_needed: input.hours_needed,
    deadline: input.deadline,
    notes: input.notes ?? null,
    special_requirements: input.special_requirements ?? null,
    status: "Submitted",
    created_at: new Date().toISOString(),
  };

  if (!HAS_SUPABASE) {
    store.requests.unshift(row);
    return row;
  }

  const { createClient } = await import("@/lib/supabase/server");
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("dataset_requests")
    .insert({
      organization_id: orgId,
      user_id: userId,
      task_type: input.task_type,
      environment: input.environment,
      hours_needed: input.hours_needed,
      deadline: input.deadline,
      notes: input.notes ?? null,
    })
    .select("*")
    .single();
  if (error) throw error;
  return data as DatasetRequest;
}
