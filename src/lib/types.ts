// Locara Atlas — Domain types (mirrors Supabase schema, PRD §5)

export type UserRole = "admin" | "client";
export type QaStatus = "Verified" | "Pending" | "Rejected";
export type PiiStatus = "No PII" | "Blurred Required";
export type RequestStatus =
  | "Submitted"
  | "Under Review"
  | "Approved"
  | "Delivered"
  | "Closed";

export interface Organization {
  id: string;
  name: string;
  logo_url: string | null;
  created_at: string;
  is_active: boolean;
}

export interface User {
  id: string;
  organization_id: string;
  name: string;
  email: string;
  role: UserRole;
  created_at: string;
  is_active: boolean;
}

export interface Collection {
  id: string;
  organization_id: string;
  title: string;
  description: string | null;
  cover_image_url: string | null;
  tags: string[];
  is_published: boolean;
  created_at: string;
}

export interface Video {
  id: string;
  collection_id: string;
  video_id: string;
  worker_id: string | null;
  task_type: string[];
  normalized_tags: string[];
  duration_minutes: number;
  video_length: string;
  environment: string;
  recording_date: string;
  video_url: string;
  thumbnail_url: string | null;
  file_size: string | null;
  resolution: string;
  frame_rate: string;
  audio_quality: string;
  hands_visible: boolean;
  lighting_quality: string;
  pii_check_status: PiiStatus;
  qa_status: QaStatus;
  created_at: string;
  /** Optional manual activity timeline segments (PRD §7.5). */
  timeline?: TimelineSegment[];
}

export interface TimelineSegment {
  start: string; // "00:00"
  end: string; // "04:30"
  label: string;
}

export interface DatasetRequest {
  id: string;
  organization_id: string;
  user_id: string;
  task_type: string;
  environment: string;
  hours_needed: number;
  deadline: string;
  notes: string | null;
  special_requirements?: string | null;
  status: RequestStatus;
  created_at: string;
}

export interface AccessLog {
  id: string;
  user_id: string;
  action: string;
  resource_id: string | null;
  created_at: string;
}

/** Collection enriched with derived aggregates for cards/detail. */
export interface CollectionWithStats extends Collection {
  videoCount: number;
  totalMinutes: number;
  environments: string[];
}
