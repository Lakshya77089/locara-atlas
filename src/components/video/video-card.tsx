"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Film, Gauge, MapPin, Play } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PiiBadge, QaBadge } from "@/components/video/video-badges";
import { durationBadge } from "@/lib/format";
import type { Video } from "@/lib/types";

function Thumb({ video }: { video: Video }) {
  return (
    <div className="group/thumb relative aspect-video w-full overflow-hidden bg-[var(--color-surface-2)]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={video.thumbnail_url ?? ""}
        alt={video.video_id}
        loading="lazy"
        className="h-full w-full object-cover transition-all duration-300 group-hover/thumb:brightness-110"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

      <div className="absolute left-2 top-2">
        <PiiBadge status={video.pii_check_status} />
      </div>
      <div className="absolute right-2 top-2">
        <QaBadge status={video.qa_status} />
      </div>
      <span className="absolute bottom-2 left-2 rounded bg-black/70 px-1.5 py-0.5 font-mono text-[11px] font-medium text-white">
        {durationBadge(video)}
      </span>

      <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-300 group-hover/thumb:opacity-100">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-accent-blue)]/90 shadow-lg backdrop-blur">
          <Play className="h-5 w-5 translate-x-0.5 fill-white text-white" />
        </span>
      </div>
    </div>
  );
}

export function VideoCard({ video }: { video: Video }) {
  return (
    <motion.div whileHover={{ y: -3 }} transition={{ duration: 0.2 }}>
      <Link
        href={`/videos/${video.video_id}`}
        className="group block overflow-hidden rounded-[var(--radius-card)] border border-border bg-[var(--color-surface)] shadow-[0_8px_30px_-12px_rgba(0,0,0,0.6)] transition-colors hover:border-[var(--color-accent-blue)]/40"
      >
        <Thumb video={video} />
        <div className="space-y-2 p-3">
          <p className="font-mono text-[11px] text-text-secondary">{video.video_id}</p>
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
            {video.task_type.map((t) => (
              <Badge key={t} variant="neutral" className="shrink-0">
                {t}
              </Badge>
            ))}
          </div>
          <div className="flex items-center gap-1.5 text-xs text-text-secondary">
            <MapPin className="h-3.5 w-3.5" />
            {video.environment}
          </div>
          <div className="flex items-center gap-3 border-t border-border pt-2 text-[11px] text-text-secondary">
            <span className="flex items-center gap-1">
              <Gauge className="h-3 w-3" /> {video.frame_rate}
            </span>
            <span className="flex items-center gap-1">
              <Film className="h-3 w-3" /> {video.resolution}
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

export function VideoRow({ video }: { video: Video }) {
  return (
    <Link
      href={`/videos/${video.video_id}`}
      className="group flex items-center gap-4 rounded-xl border border-border bg-[var(--color-surface)] p-2.5 transition-colors hover:border-[var(--color-accent-blue)]/40"
    >
      <div className="relative aspect-video w-[120px] shrink-0 overflow-hidden rounded-lg bg-[var(--color-surface-2)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={video.thumbnail_url ?? ""}
          alt={video.video_id}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <span className="absolute bottom-1 left-1 rounded bg-black/70 px-1 py-0.5 font-mono text-[10px] text-white">
          {durationBadge(video)}
        </span>
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="font-mono text-xs text-text-secondary">{video.video_id}</p>
          <span className="text-xs text-text-secondary">·</span>
          <p className="truncate text-sm font-medium">{video.task_type.join(", ")}</p>
        </div>
        <p className="mt-0.5 text-xs text-text-secondary">
          {video.environment} · {video.frame_rate} · {video.resolution} ·{" "}
          {video.worker_id}
        </p>
      </div>

      <div className="hidden shrink-0 items-center gap-2 sm:flex">
        <PiiBadge status={video.pii_check_status} />
        <QaBadge status={video.qa_status} />
      </div>
    </Link>
  );
}
