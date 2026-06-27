import "server-only";
import { HAS_SUPABASE } from "@/lib/env";
import { newId, store } from "@/lib/data/store";
import { normalizeTasks } from "@/lib/taxonomy";
import type {
  Collection,
  DatasetRequest,
  Organization,
  RequestStatus,
  User,
  UserRole,
  Video,
} from "@/lib/types";

async function sb() {
  const { createClient } = await import("@/lib/supabase/server");
  return createClient();
}

// --- Enriched view types -----------------------------------------------------
export interface OrgRow extends Organization {
  userCount: number;
  collectionCount: number;
}
export interface UserRow extends User {
  organizationName: string;
}
export interface CollectionRow extends Collection {
  organizationName: string;
  videoCount: number;
}
export interface VideoRow extends Video {
  collectionTitle: string;
}
export interface RequestRow extends DatasetRequest {
  organizationName: string;
  userName: string;
}

// ============================ ORGANIZATIONS =================================

export async function adminListOrganizations(): Promise<OrgRow[]> {
  if (!HAS_SUPABASE) {
    return store.organizations.map((o) => ({
      ...o,
      userCount: store.users.filter((u) => u.organization_id === o.id).length,
      collectionCount: store.collections.filter((c) => c.organization_id === o.id)
        .length,
    }));
  }
  const supabase = await sb();
  const [{ data: orgs }, { data: users }, { data: cols }] = await Promise.all([
    supabase.from("organizations").select("*").order("created_at"),
    supabase.from("users").select("organization_id"),
    supabase.from("collections").select("organization_id"),
  ]);
  return (orgs ?? []).map((o) => ({
    ...(o as Organization),
    userCount: (users ?? []).filter((u) => u.organization_id === o.id).length,
    collectionCount: (cols ?? []).filter((c) => c.organization_id === o.id).length,
  }));
}

export async function adminCreateOrganization(input: {
  name: string;
  logo_url?: string | null;
}): Promise<void> {
  if (!HAS_SUPABASE) {
    store.organizations.push({
      id: newId("org-"),
      name: input.name,
      logo_url: input.logo_url ?? null,
      created_at: new Date().toISOString(),
      is_active: true,
    });
    return;
  }
  const supabase = await sb();
  await supabase
    .from("organizations")
    .insert({ name: input.name, logo_url: input.logo_url ?? null });
}

export async function adminUpdateOrganization(
  id: string,
  patch: Partial<Pick<Organization, "name" | "logo_url" | "is_active">>
): Promise<void> {
  if (!HAS_SUPABASE) {
    const o = store.organizations.find((x) => x.id === id);
    if (o) Object.assign(o, patch);
    return;
  }
  const supabase = await sb();
  await supabase.from("organizations").update(patch).eq("id", id);
}

export async function adminToggleOrganization(id: string): Promise<void> {
  if (!HAS_SUPABASE) {
    const o = store.organizations.find((x) => x.id === id);
    if (o) o.is_active = !o.is_active;
    return;
  }
  const supabase = await sb();
  const { data } = await supabase
    .from("organizations")
    .select("is_active")
    .eq("id", id)
    .single();
  await supabase
    .from("organizations")
    .update({ is_active: !data?.is_active })
    .eq("id", id);
}

// ================================ USERS =====================================

export async function adminListUsers(): Promise<UserRow[]> {
  if (!HAS_SUPABASE) {
    return store.users.map((u) => ({
      ...u,
      organizationName:
        store.organizations.find((o) => o.id === u.organization_id)?.name ?? "—",
    }));
  }
  const supabase = await sb();
  const [{ data: users }, { data: orgs }] = await Promise.all([
    supabase.from("users").select("*").order("created_at"),
    supabase.from("organizations").select("id,name"),
  ]);
  return (users ?? []).map((u) => ({
    ...(u as User),
    organizationName: (orgs ?? []).find((o) => o.id === u.organization_id)?.name ?? "—",
  }));
}

export async function adminCreateUser(input: {
  name: string;
  email: string;
  organization_id: string;
  role: UserRole;
}): Promise<void> {
  if (!HAS_SUPABASE) {
    store.users.push({
      id: newId("user-"),
      organization_id: input.organization_id,
      name: input.name,
      email: input.email,
      role: input.role,
      created_at: new Date().toISOString(),
      is_active: true,
    });
    return;
  }
  // In Supabase, creating a user should trigger an Auth invite (Admin API).
  const supabase = await sb();
  await supabase.from("users").insert({
    organization_id: input.organization_id,
    name: input.name,
    email: input.email,
    role: input.role,
  });
}

export async function adminToggleUser(id: string): Promise<void> {
  if (!HAS_SUPABASE) {
    const u = store.users.find((x) => x.id === id);
    if (u) u.is_active = !u.is_active;
    return;
  }
  const supabase = await sb();
  const { data } = await supabase.from("users").select("is_active").eq("id", id).single();
  await supabase.from("users").update({ is_active: !data?.is_active }).eq("id", id);
}

// ============================== COLLECTIONS =================================

export async function adminListCollections(): Promise<CollectionRow[]> {
  if (!HAS_SUPABASE) {
    return store.collections.map((c) => ({
      ...c,
      organizationName:
        store.organizations.find((o) => o.id === c.organization_id)?.name ?? "—",
      videoCount: store.videos.filter((v) => v.collection_id === c.id).length,
    }));
  }
  const supabase = await sb();
  const [{ data: cols }, { data: orgs }, { data: vids }] = await Promise.all([
    supabase.from("collections").select("*").order("created_at", { ascending: false }),
    supabase.from("organizations").select("id,name"),
    supabase.from("videos").select("collection_id"),
  ]);
  return (cols ?? []).map((c) => ({
    ...(c as Collection),
    organizationName: (orgs ?? []).find((o) => o.id === c.organization_id)?.name ?? "—",
    videoCount: (vids ?? []).filter((v) => v.collection_id === c.id).length,
  }));
}

export async function adminCreateCollection(input: {
  title: string;
  description?: string | null;
  organization_id: string;
  cover_image_url?: string | null;
  tags: string[];
}): Promise<void> {
  if (!HAS_SUPABASE) {
    store.collections.push({
      id: newId("col-"),
      organization_id: input.organization_id,
      title: input.title,
      description: input.description ?? null,
      cover_image_url: input.cover_image_url ?? null,
      tags: input.tags,
      is_published: false,
      created_at: new Date().toISOString(),
    });
    return;
  }
  const supabase = await sb();
  await supabase.from("collections").insert({
    title: input.title,
    description: input.description ?? null,
    organization_id: input.organization_id,
    cover_image_url: input.cover_image_url ?? null,
    tags: input.tags,
  });
}

export async function adminUpdateCollection(
  id: string,
  patch: Partial<
    Pick<Collection, "title" | "description" | "cover_image_url" | "tags" | "organization_id">
  >
): Promise<void> {
  if (!HAS_SUPABASE) {
    const c = store.collections.find((x) => x.id === id);
    if (c) Object.assign(c, patch);
    return;
  }
  const supabase = await sb();
  await supabase.from("collections").update(patch).eq("id", id);
}

export async function adminToggleCollectionPublished(id: string): Promise<void> {
  if (!HAS_SUPABASE) {
    const c = store.collections.find((x) => x.id === id);
    if (c) c.is_published = !c.is_published;
    return;
  }
  const supabase = await sb();
  const { data } = await supabase
    .from("collections")
    .select("is_published")
    .eq("id", id)
    .single();
  await supabase
    .from("collections")
    .update({ is_published: !data?.is_published })
    .eq("id", id);
}

export async function adminDeleteCollection(id: string): Promise<void> {
  if (!HAS_SUPABASE) {
    store.collections = store.collections.filter((c) => c.id !== id);
    store.videos = store.videos.filter((v) => v.collection_id !== id);
    return;
  }
  const supabase = await sb();
  await supabase.from("collections").delete().eq("id", id);
}

/** Set the given videos' collection to this collection (assign), and remove any
 *  videos no longer selected back to "unassigned" is out of scope — we simply
 *  move the selected videos in. */
export async function adminAssignVideos(
  collectionId: string,
  videoIds: string[]
): Promise<void> {
  if (!HAS_SUPABASE) {
    store.videos.forEach((v) => {
      if (videoIds.includes(v.id)) v.collection_id = collectionId;
    });
    return;
  }
  const supabase = await sb();
  await supabase
    .from("videos")
    .update({ collection_id: collectionId })
    .in("id", videoIds);
}

// ================================ VIDEOS ====================================

export async function adminListVideos(): Promise<VideoRow[]> {
  if (!HAS_SUPABASE) {
    return store.videos.map((v) => ({
      ...v,
      collectionTitle:
        store.collections.find((c) => c.id === v.collection_id)?.title ?? "—",
    }));
  }
  const supabase = await sb();
  const [{ data: vids }, { data: cols }] = await Promise.all([
    supabase.from("videos").select("*").order("created_at", { ascending: false }),
    supabase.from("collections").select("id,title"),
  ]);
  return (vids ?? []).map((v) => ({
    ...(v as Video),
    collectionTitle: (cols ?? []).find((c) => c.id === v.collection_id)?.title ?? "—",
  }));
}

export type VideoInput = Omit<
  Video,
  "id" | "created_at" | "normalized_tags" | "timeline"
>;

function deriveVideo(input: VideoInput): Omit<Video, "id" | "created_at"> {
  return { ...input, normalized_tags: normalizeTasks(input.task_type) };
}

export async function adminCreateVideo(input: VideoInput): Promise<void> {
  const derived = deriveVideo(input);
  if (!HAS_SUPABASE) {
    store.videos.push({
      ...derived,
      id: newId("vid-"),
      created_at: new Date().toISOString(),
    });
    return;
  }
  const supabase = await sb();
  await supabase.from("videos").insert(derived);
}

export async function adminUpdateVideo(
  id: string,
  input: VideoInput
): Promise<void> {
  const derived = deriveVideo(input);
  if (!HAS_SUPABASE) {
    const v = store.videos.find((x) => x.id === id);
    if (v) Object.assign(v, derived);
    return;
  }
  const supabase = await sb();
  await supabase.from("videos").update(derived).eq("id", id);
}

export async function adminDeleteVideo(id: string): Promise<void> {
  if (!HAS_SUPABASE) {
    store.videos = store.videos.filter((v) => v.id !== id);
    return;
  }
  const supabase = await sb();
  await supabase.from("videos").delete().eq("id", id);
}

export async function adminGetVideo(id: string): Promise<Video | null> {
  if (!HAS_SUPABASE) {
    return store.videos.find((v) => v.id === id) ?? null;
  }
  const supabase = await sb();
  const { data } = await supabase.from("videos").select("*").eq("id", id).single();
  return (data as Video) ?? null;
}

// ============================ DATASET REQUESTS ==============================

export async function adminListRequests(): Promise<RequestRow[]> {
  if (!HAS_SUPABASE) {
    return [...store.requests]
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .map((r) => ({
        ...r,
        organizationName:
          store.organizations.find((o) => o.id === r.organization_id)?.name ?? "—",
        userName: store.users.find((u) => u.id === r.user_id)?.name ?? "—",
      }));
  }
  const supabase = await sb();
  const [{ data: reqs }, { data: orgs }, { data: users }] = await Promise.all([
    supabase.from("dataset_requests").select("*").order("created_at", { ascending: false }),
    supabase.from("organizations").select("id,name"),
    supabase.from("users").select("id,name"),
  ]);
  return (reqs ?? []).map((r) => ({
    ...(r as DatasetRequest),
    organizationName: (orgs ?? []).find((o) => o.id === r.organization_id)?.name ?? "—",
    userName: (users ?? []).find((u) => u.id === r.user_id)?.name ?? "—",
  }));
}

export async function adminUpdateRequest(
  id: string,
  patch: { status?: RequestStatus; notes?: string }
): Promise<void> {
  if (!HAS_SUPABASE) {
    const r = store.requests.find((x) => x.id === id);
    if (r) Object.assign(r, patch);
    return;
  }
  const supabase = await sb();
  await supabase.from("dataset_requests").update(patch).eq("id", id);
}

// ============================== ANALYTICS ===================================

export interface AdminStats {
  organizations: number;
  activeOrganizations: number;
  users: number;
  collections: number;
  publishedCollections: number;
  videos: number;
  totalMinutes: number;
  pendingRequests: number;
  videos_all: VideoRow[];
  requests_all: RequestRow[];
}

export async function adminStats(): Promise<AdminStats> {
  const [orgs, users, cols, vids, reqs] = await Promise.all([
    adminListOrganizations(),
    adminListUsers(),
    adminListCollections(),
    adminListVideos(),
    adminListRequests(),
  ]);
  return {
    organizations: orgs.length,
    activeOrganizations: orgs.filter((o) => o.is_active).length,
    users: users.length,
    collections: cols.length,
    publishedCollections: cols.filter((c) => c.is_published).length,
    videos: vids.length,
    totalMinutes: vids.reduce((a, v) => a + (v.duration_minutes || 0), 0),
    pendingRequests: reqs.filter(
      (r) => r.status === "Submitted" || r.status === "Under Review"
    ).length,
    videos_all: vids,
    requests_all: reqs,
  };
}
