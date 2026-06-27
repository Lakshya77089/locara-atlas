// Formatting helpers shared across pages.

import type { Video } from "@/lib/types";

/** "18.5 hrs" from a minute total. */
export function formatHours(totalMinutes: number): string {
  return `${(totalMinutes / 60).toFixed(1)} hrs`;
}

/** Sum of duration_minutes across videos. */
export function totalMinutes(videos: Video[]): number {
  return videos.reduce((acc, v) => acc + (v.duration_minutes || 0), 0);
}

/** "8:20" duration badge from a "0:08:20" video_length, falling back to minutes. */
export function durationBadge(video: Video): string {
  if (video.video_length) {
    const parts = video.video_length.split(":");
    if (parts.length === 3) {
      const [, mm, ss] = parts;
      return `${parseInt(mm, 10)}:${ss}`;
    }
  }
  return `${video.duration_minutes}:00`;
}

/** "December 2, 2025" from an ISO date. */
export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

/** "Dec 2025" short form. */
export function formatMonthYear(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", { year: "numeric", month: "short" });
}

/** Compliance rate = % of videos with pii_check_status === "No PII". */
export function complianceRate(videos: Video[]): number {
  if (videos.length === 0) return 0;
  const clean = videos.filter((v) => v.pii_check_status === "No PII").length;
  return Math.round((clean / videos.length) * 100);
}

/** Environment emoji + label, e.g. "🏠 Urban 1RK". */
export function environmentLabel(env: string): string {
  return `🏠 ${env}`;
}

/** Distinct sorted values for a string-array column across videos. */
export function distinctArrayValues(videos: Video[], key: "task_type"): string[] {
  const set = new Set<string>();
  videos.forEach((v) => v[key].forEach((t) => set.add(t)));
  return Array.from(set).sort();
}

/** Distinct sorted values for a scalar column across videos. */
export function distinctValues(
  videos: Video[],
  key: "environment" | "frame_rate" | "resolution" | "audio_quality" | "lighting_quality"
): string[] {
  const set = new Set<string>();
  videos.forEach((v) => {
    if (v[key]) set.add(v[key] as string);
  });
  return Array.from(set).sort();
}
