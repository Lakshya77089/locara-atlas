"use server";

import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/auth";
import {
  adminAssignVideos,
  adminCreateCollection,
  adminCreateOrganization,
  adminCreateUser,
  adminCreateVideo,
  adminDeleteCollection,
  adminDeleteVideo,
  adminToggleCollectionPublished,
  adminToggleOrganization,
  adminToggleUser,
  adminUpdateCollection,
  adminUpdateOrganization,
  adminUpdateRequest,
  adminUpdateVideo,
  type VideoInput,
} from "@/lib/data/admin";
import type { RequestStatus, UserRole } from "@/lib/types";

export interface AdminState {
  error?: string;
  success?: boolean;
}

async function requireAdmin(): Promise<boolean> {
  const session = await getSession();
  return session?.user.role === "admin";
}

function csv(value: FormDataEntryValue | null): string[] {
  return String(value ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function refresh(...paths: string[]) {
  ["/admin", ...paths].forEach((p) => revalidatePath(p));
}

// ----------------------------- Organizations --------------------------------

export async function createOrganizationAction(
  _p: AdminState,
  fd: FormData
): Promise<AdminState> {
  if (!(await requireAdmin())) return { error: "Not authorized." };
  const name = String(fd.get("name") ?? "").trim();
  if (!name) return { error: "Organization name is required." };
  await adminCreateOrganization({ name, logo_url: String(fd.get("logo_url") ?? "").trim() || null });
  refresh("/admin/organizations");
  return { success: true };
}

export async function updateOrganizationAction(
  _p: AdminState,
  fd: FormData
): Promise<AdminState> {
  if (!(await requireAdmin())) return { error: "Not authorized." };
  const id = String(fd.get("id") ?? "");
  await adminUpdateOrganization(id, {
    name: String(fd.get("name") ?? "").trim(),
    logo_url: String(fd.get("logo_url") ?? "").trim() || null,
  });
  refresh("/admin/organizations");
  return { success: true };
}

export async function toggleOrganizationAction(id: string) {
  if (!(await requireAdmin())) return;
  await adminToggleOrganization(id);
  refresh("/admin/organizations");
}

// -------------------------------- Users -------------------------------------

export async function createUserAction(_p: AdminState, fd: FormData): Promise<AdminState> {
  if (!(await requireAdmin())) return { error: "Not authorized." };
  const name = String(fd.get("name") ?? "").trim();
  const email = String(fd.get("email") ?? "").trim();
  const organization_id = String(fd.get("organization_id") ?? "");
  const role = String(fd.get("role") ?? "client") as UserRole;
  if (!name || !email || !organization_id) return { error: "All fields are required." };
  await adminCreateUser({ name, email, organization_id, role });
  refresh("/admin/users");
  return { success: true };
}

export async function toggleUserAction(id: string) {
  if (!(await requireAdmin())) return;
  await adminToggleUser(id);
  refresh("/admin/users");
}

// ----------------------------- Collections ----------------------------------

export async function createCollectionAction(
  _p: AdminState,
  fd: FormData
): Promise<AdminState> {
  if (!(await requireAdmin())) return { error: "Not authorized." };
  const title = String(fd.get("title") ?? "").trim();
  const organization_id = String(fd.get("organization_id") ?? "");
  if (!title || !organization_id) return { error: "Title and organization are required." };
  await adminCreateCollection({
    title,
    organization_id,
    description: String(fd.get("description") ?? "").trim() || null,
    cover_image_url: String(fd.get("cover_image_url") ?? "").trim() || null,
    tags: csv(fd.get("tags")),
  });
  refresh("/admin/collections");
  return { success: true };
}

export async function updateCollectionAction(
  _p: AdminState,
  fd: FormData
): Promise<AdminState> {
  if (!(await requireAdmin())) return { error: "Not authorized." };
  const id = String(fd.get("id") ?? "");
  await adminUpdateCollection(id, {
    title: String(fd.get("title") ?? "").trim(),
    organization_id: String(fd.get("organization_id") ?? ""),
    description: String(fd.get("description") ?? "").trim() || null,
    cover_image_url: String(fd.get("cover_image_url") ?? "").trim() || null,
    tags: csv(fd.get("tags")),
  });
  refresh("/admin/collections");
  return { success: true };
}

export async function toggleCollectionPublishedAction(id: string) {
  if (!(await requireAdmin())) return;
  await adminToggleCollectionPublished(id);
  refresh("/admin/collections", "/collections");
}

export async function deleteCollectionAction(id: string) {
  if (!(await requireAdmin())) return;
  await adminDeleteCollection(id);
  refresh("/admin/collections", "/collections");
}

export async function assignVideosAction(
  _p: AdminState,
  fd: FormData
): Promise<AdminState> {
  if (!(await requireAdmin())) return { error: "Not authorized." };
  const collectionId = String(fd.get("collection_id") ?? "");
  const videoIds = fd.getAll("video_ids").map(String);
  await adminAssignVideos(collectionId, videoIds);
  refresh("/admin/collections", "/admin/videos");
  return { success: true };
}

// -------------------------------- Videos ------------------------------------

function parseVideo(fd: FormData): VideoInput {
  return {
    collection_id: String(fd.get("collection_id") ?? ""),
    video_id: String(fd.get("video_id") ?? "").trim(),
    worker_id: String(fd.get("worker_id") ?? "").trim() || null,
    task_type: csv(fd.get("task_type")),
    duration_minutes: Number(fd.get("duration_minutes") ?? 0),
    video_length: String(fd.get("video_length") ?? "").trim(),
    environment: String(fd.get("environment") ?? "").trim(),
    recording_date: String(fd.get("recording_date") ?? "").trim(),
    video_url: String(fd.get("video_url") ?? "").trim(),
    thumbnail_url: String(fd.get("thumbnail_url") ?? "").trim() || null,
    file_size: String(fd.get("file_size") ?? "").trim() || null,
    resolution: String(fd.get("resolution") ?? "").trim(),
    frame_rate: String(fd.get("frame_rate") ?? "").trim(),
    audio_quality: String(fd.get("audio_quality") ?? "").trim(),
    hands_visible: fd.get("hands_visible") === "on" || fd.get("hands_visible") === "true",
    lighting_quality: String(fd.get("lighting_quality") ?? "").trim(),
    pii_check_status: (String(fd.get("pii_check_status") ?? "No PII") as VideoInput["pii_check_status"]),
    qa_status: (String(fd.get("qa_status") ?? "Pending") as VideoInput["qa_status"]),
  };
}

export async function createVideoAction(_p: AdminState, fd: FormData): Promise<AdminState> {
  if (!(await requireAdmin())) return { error: "Not authorized." };
  const input = parseVideo(fd);
  if (!input.video_id || !input.collection_id || !input.video_url) {
    return { error: "Video ID, collection and video URL are required." };
  }
  await adminCreateVideo(input);
  refresh("/admin/videos", "/explorer");
  return { success: true };
}

export async function updateVideoAction(_p: AdminState, fd: FormData): Promise<AdminState> {
  if (!(await requireAdmin())) return { error: "Not authorized." };
  const id = String(fd.get("id") ?? "");
  await adminUpdateVideo(id, parseVideo(fd));
  refresh("/admin/videos", "/explorer");
  return { success: true };
}

export async function deleteVideoAction(id: string) {
  if (!(await requireAdmin())) return;
  await adminDeleteVideo(id);
  refresh("/admin/videos", "/explorer");
}

// ---------------------------- Dataset Requests ------------------------------

export async function updateRequestAction(_p: AdminState, fd: FormData): Promise<AdminState> {
  if (!(await requireAdmin())) return { error: "Not authorized." };
  const id = String(fd.get("id") ?? "");
  await adminUpdateRequest(id, {
    status: String(fd.get("status") ?? "") as RequestStatus,
    notes: String(fd.get("notes") ?? "").trim(),
  });
  refresh("/admin/requests");
  return { success: true };
}
