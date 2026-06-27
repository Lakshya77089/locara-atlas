"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Loader2,
  Maximize,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { TimelineSegment, Video } from "@/lib/types";

const SPEEDS = [0.5, 1, 1.5, 2];

function fmt(t: number): string {
  if (!Number.isFinite(t)) return "0:00";
  const m = Math.floor(t / 60);
  const s = Math.floor(t % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

function toSeconds(clock: string): number {
  const parts = clock.split(":").map(Number);
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return Number(clock) || 0;
}

/** Use explicit timeline if present, else split duration evenly across tasks. */
function deriveTimeline(video: Video): TimelineSegment[] {
  if (video.timeline?.length) return video.timeline;
  const total = video.duration_minutes * 60;
  const n = video.task_type.length || 1;
  const step = total / n;
  return video.task_type.map((label, i) => ({
    start: fmt(i * step),
    end: fmt((i + 1) * step),
    label,
  }));
}

export function VideoStage({ video }: { video: Video }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(true);
  const [buffering, setBuffering] = useState(false);
  const [error, setError] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [muted, setMuted] = useState(false);
  const [speed, setSpeed] = useState(1);

  const segments = useMemo(() => deriveTimeline(video), [video]);

  const togglePlay = useCallback(() => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play();
      setPlaying(true);
    } else {
      el.pause();
      setPlaying(false);
    }
  }, []);

  const seekTo = useCallback((seconds: number) => {
    const el = videoRef.current;
    if (!el) return;
    el.currentTime = seconds;
    setCurrent(seconds);
  }, []);

  function onScrub(e: React.ChangeEvent<HTMLInputElement>) {
    seekTo(Number(e.target.value));
  }

  function cycleSpeed() {
    const idx = SPEEDS.indexOf(speed);
    const next = SPEEDS[(idx + 1) % SPEEDS.length];
    setSpeed(next);
    if (videoRef.current) videoRef.current.playbackRate = next;
  }

  function toggleMute() {
    const el = videoRef.current;
    if (!el) return;
    el.muted = !el.muted;
    setMuted(el.muted);
  }

  function goFullscreen() {
    videoRef.current?.requestFullscreen?.();
  }

  return (
    <div>
      <div className="relative aspect-video w-full overflow-hidden rounded-[var(--radius-card)] border border-border bg-black">
        {loading && !error && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-[var(--color-surface)]">
            <div className="skeleton h-full w-full" />
          </div>
        )}

        {error ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-center text-sm text-text-secondary">
            <AlertTriangle className="h-8 w-8 text-[var(--color-warning)]" />
            <p>This video could not be loaded.</p>
            <p className="text-xs">The streaming URL may be unavailable.</p>
          </div>
        ) : (
          <video
            ref={videoRef}
            src={video.video_url}
            poster={video.thumbnail_url ?? undefined}
            preload="metadata"
            className="h-full w-full"
            onLoadedMetadata={(e) => {
              setDuration(e.currentTarget.duration);
              setLoading(false);
            }}
            onCanPlay={() => setLoading(false)}
            onWaiting={() => setBuffering(true)}
            onPlaying={() => {
              setBuffering(false);
              setPlaying(true);
            }}
            onPause={() => setPlaying(false)}
            onTimeUpdate={(e) => setCurrent(e.currentTarget.currentTime)}
            onError={() => {
              setError(true);
              setLoading(false);
            }}
            onClick={togglePlay}
          />
        )}

        {buffering && !error && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <Loader2 className="h-10 w-10 animate-spin text-white/90" />
          </div>
        )}

        {!playing && !loading && !error && (
          <button
            onClick={togglePlay}
            className="absolute inset-0 flex items-center justify-center bg-black/20 transition-colors hover:bg-black/30"
            aria-label="Play"
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--color-accent-blue)]/90 shadow-xl backdrop-blur">
              <Play className="h-7 w-7 translate-x-0.5 fill-white text-white" />
            </span>
          </button>
        )}

        {/* Controls */}
        {!error && (
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-3">
            <input
              type="range"
              min={0}
              max={duration || 0}
              step={0.1}
              value={current}
              onChange={onScrub}
              className="mb-2 h-1 w-full cursor-pointer appearance-none rounded-full bg-white/25 accent-[var(--color-accent-blue)]"
            />
            <div className="flex items-center gap-3 text-white">
              <button onClick={togglePlay} aria-label={playing ? "Pause" : "Play"}>
                {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
              </button>
              <button onClick={toggleMute} aria-label="Mute">
                {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
              </button>
              <span className="font-mono text-xs">
                {fmt(current)} / {fmt(duration)}
              </span>
              <div className="ml-auto flex items-center gap-3">
                <button
                  onClick={cycleSpeed}
                  className="rounded bg-white/10 px-2 py-0.5 font-mono text-xs hover:bg-white/20"
                >
                  {speed}×
                </button>
                <button onClick={goFullscreen} aria-label="Fullscreen">
                  <Maximize className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Activity timeline */}
      <div className="mt-5">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-text-secondary">
          Activity Timeline
        </h2>
        <div className="space-y-2">
          {segments.map((seg, i) => (
            <button
              key={i}
              onClick={() => seekTo(toSeconds(seg.start))}
              className={cn(
                "flex w-full items-center gap-3 rounded-lg border border-border bg-[var(--color-surface)] px-3 py-2.5 text-left transition-colors hover:border-[var(--color-accent-blue)]/40"
              )}
            >
              <span className="font-mono text-xs text-[var(--color-accent-blue)]">
                {seg.start} – {seg.end}
              </span>
              <span className="text-sm font-medium">{seg.label}</span>
              <Play className="ml-auto h-3.5 w-3.5 text-text-secondary" />
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-text-secondary">
          For MVP these segments are inferred from task labels. V2 will use real
          annotation timestamps.
        </p>
      </div>
    </div>
  );
}
