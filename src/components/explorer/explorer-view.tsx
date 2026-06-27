"use client";

import { useEffect, useMemo, useState } from "react";
import { LayoutGrid, List, Search, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { VideoCard, VideoRow } from "@/components/video/video-card";
import { distinctArrayValues, distinctValues } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Video } from "@/lib/types";

type SortKey = "newest" | "oldest" | "longest" | "shortest";

const PER_PAGE = { grid: 24, list: 50 } as const;

function RadioFilter({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
}) {
  return (
    <FilterSection label={label}>
      <RadioGroup value={value} onValueChange={onChange} className="gap-1.5">
        {["All", ...options].map((opt) => (
          <label
            key={opt}
            className="flex cursor-pointer items-center gap-2 text-sm text-text-secondary"
          >
            <RadioGroupItem value={opt} id={`${label}-${opt}`} />
            {opt}
          </label>
        ))}
      </RadioGroup>
    </FilterSection>
  );
}

function FilterSection({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="border-t border-border py-3 first:border-t-0">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-text-secondary">
        {label}
      </p>
      {children}
    </div>
  );
}

export function ExplorerView({ videos }: { videos: Video[] }) {
  const tasks = useMemo(() => distinctArrayValues(videos, "task_type"), [videos]);
  const envs = useMemo(() => distinctValues(videos, "environment"), [videos]);
  const resolutions = useMemo(() => distinctValues(videos, "resolution"), [videos]);
  const frameRates = useMemo(() => distinctValues(videos, "frame_rate"), [videos]);
  const audioQualities = useMemo(() => distinctValues(videos, "audio_quality"), [videos]);
  const lightingQualities = useMemo(
    () => distinctValues(videos, "lighting_quality"),
    [videos]
  );
  const durBounds = useMemo<[number, number]>(() => {
    const ds = videos.map((v) => v.duration_minutes);
    return [Math.min(...ds, 0), Math.max(...ds, 0)];
  }, [videos]);

  // --- filter state ---
  const [rawQuery, setRawQuery] = useState("");
  const [query, setQuery] = useState("");
  const [selTasks, setSelTasks] = useState<string[]>([]);
  const [selEnvs, setSelEnvs] = useState<string[]>([]);
  const [duration, setDuration] = useState<[number, number]>(durBounds);
  const [frameRate, setFrameRate] = useState("All");
  const [resolution, setResolution] = useState("All");
  const [audio, setAudio] = useState("All");
  const [pii, setPii] = useState("All");
  const [handsOnly, setHandsOnly] = useState(false);
  const [lighting, setLighting] = useState("All");
  const [sort, setSort] = useState<SortKey>("newest");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [page, setPage] = useState(1);

  // debounce search (300ms, PRD §7.4)
  useEffect(() => {
    const t = setTimeout(() => setQuery(rawQuery), 300);
    return () => clearTimeout(t);
  }, [rawQuery]);

  // Reset to page 1 whenever filters/sort/view change — React render-phase
  // adjustment (no effect): compare against the previous filter signature.
  const filterSig = JSON.stringify([
    query, selTasks, selEnvs, duration, frameRate, resolution, audio, pii, handsOnly, lighting, sort, view,
  ]);
  const [prevSig, setPrevSig] = useState(filterSig);
  if (filterSig !== prevSig) {
    setPrevSig(filterSig);
    setPage(1);
  }

  const durationTouched =
    duration[0] !== durBounds[0] || duration[1] !== durBounds[1];

  const activeCount =
    (query ? 1 : 0) +
    (selTasks.length ? 1 : 0) +
    (selEnvs.length ? 1 : 0) +
    (durationTouched ? 1 : 0) +
    (frameRate !== "All" ? 1 : 0) +
    (resolution !== "All" ? 1 : 0) +
    (audio !== "All" ? 1 : 0) +
    (pii !== "All" ? 1 : 0) +
    (handsOnly ? 1 : 0) +
    (lighting !== "All" ? 1 : 0);

  function toggle(list: string[], value: string, set: (v: string[]) => void) {
    set(list.includes(value) ? list.filter((x) => x !== value) : [...list, value]);
  }

  function clearAll() {
    setRawQuery("");
    setQuery("");
    setSelTasks([]);
    setSelEnvs([]);
    setDuration(durBounds);
    setFrameRate("All");
    setResolution("All");
    setAudio("All");
    setPii("All");
    setHandsOnly(false);
    setLighting("All");
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const result = videos.filter((v) => {
      if (q) {
        const hay = [
          ...v.task_type,
          ...v.normalized_tags,
          v.environment,
          v.video_id,
          v.worker_id ?? "",
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (selTasks.length && !v.task_type.some((t) => selTasks.includes(t))) return false;
      if (selEnvs.length && !selEnvs.includes(v.environment)) return false;
      if (v.duration_minutes < duration[0] || v.duration_minutes > duration[1])
        return false;
      if (frameRate !== "All" && v.frame_rate !== frameRate) return false;
      if (resolution !== "All" && v.resolution !== resolution) return false;
      if (audio !== "All" && v.audio_quality !== audio) return false;
      if (pii !== "All" && v.pii_check_status !== pii) return false;
      if (handsOnly && !v.hands_visible) return false;
      if (lighting !== "All" && v.lighting_quality !== lighting) return false;
      return true;
    });

    result.sort((a, b) => {
      switch (sort) {
        case "oldest":
          return a.recording_date.localeCompare(b.recording_date);
        case "longest":
          return b.duration_minutes - a.duration_minutes;
        case "shortest":
          return a.duration_minutes - b.duration_minutes;
        default:
          return b.recording_date.localeCompare(a.recording_date);
      }
    });
    return result;
  }, [videos, query, selTasks, selEnvs, duration, frameRate, resolution, audio, pii, handsOnly, lighting, sort]);

  const perPage = PER_PAGE[view];
  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const current = Math.min(page, totalPages);
  const start = (current - 1) * perPage;
  const pageItems = filtered.slice(start, start + perPage);

  return (
    <div className="flex flex-col gap-5 lg:flex-row">
      {/* Filter panel */}
      <aside className="lg:sticky lg:top-20 lg:h-fit lg:w-60 lg:shrink-0">
        <div className="rounded-[var(--radius-card)] border border-border bg-[var(--color-surface)] p-4">
          <div className="mb-1 flex items-center justify-between">
            <span className="flex items-center gap-2 text-sm font-semibold">
              <SlidersHorizontal className="h-4 w-4" /> Filters
              {activeCount > 0 && (
                <Badge variant="default" className="px-1.5">
                  {activeCount}
                </Badge>
              )}
            </span>
            {activeCount > 0 && (
              <button
                onClick={clearAll}
                className="text-xs text-[var(--color-accent-blue)] hover:underline"
              >
                Clear all
              </button>
            )}
          </div>

          <FilterSection label="Task Type">
            <div className="flex max-h-44 flex-col gap-1.5 overflow-y-auto pr-1">
              {tasks.map((t) => (
                <label
                  key={t}
                  className="flex cursor-pointer items-center gap-2 text-sm text-text-secondary"
                >
                  <Checkbox
                    checked={selTasks.includes(t)}
                    onCheckedChange={() => toggle(selTasks, t, setSelTasks)}
                  />
                  {t}
                </label>
              ))}
            </div>
          </FilterSection>

          <FilterSection label="Environment">
            <div className="flex flex-col gap-1.5">
              {envs.map((e) => (
                <label
                  key={e}
                  className="flex cursor-pointer items-center gap-2 text-sm text-text-secondary"
                >
                  <Checkbox
                    checked={selEnvs.includes(e)}
                    onCheckedChange={() => toggle(selEnvs, e, setSelEnvs)}
                  />
                  {e}
                </label>
              ))}
            </div>
          </FilterSection>

          <FilterSection label={`Duration (${duration[0]}–${duration[1]} min)`}>
            <Slider
              min={durBounds[0]}
              max={durBounds[1]}
              step={1}
              value={duration}
              onValueChange={(v) => setDuration([v[0], v[1]])}
              className="mt-2"
            />
          </FilterSection>

          <RadioFilter label="Frame Rate" value={frameRate} options={frameRates} onChange={setFrameRate} />
          <RadioFilter label="Resolution" value={resolution} options={resolutions} onChange={setResolution} />
          <RadioFilter label="Audio Quality" value={audio} options={audioQualities} onChange={setAudio} />
          <RadioFilter
            label="PII Status"
            value={pii}
            options={["No PII", "Blurred Required"]}
            onChange={setPii}
          />

          <FilterSection label="Hands Visible">
            <label className="flex cursor-pointer items-center justify-between text-sm text-text-secondary">
              Show only hands visible
              <Switch checked={handsOnly} onCheckedChange={setHandsOnly} />
            </label>
          </FilterSection>

          <RadioFilter
            label="Lighting Quality"
            value={lighting}
            options={lightingQualities}
            onChange={setLighting}
          />
        </div>
      </aside>

      {/* Main */}
      <div className="min-w-0 flex-1">
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary" />
          <Input
            value={rawQuery}
            onChange={(e) => setRawQuery(e.target.value)}
            placeholder="Search by task, environment, video ID..."
            className="h-11 pl-9 pr-9"
          />
          {rawQuery && (
            <button
              onClick={() => setRawQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary hover:text-text-primary"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-text-secondary">
            Showing{" "}
            <span className="font-medium text-text-primary">
              {filtered.length === 0 ? 0 : start + 1}–{Math.min(start + perPage, filtered.length)}
            </span>{" "}
            of <span className="font-medium text-text-primary">{filtered.length}</span> videos
          </p>

          <div className="flex items-center gap-2">
            <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
              <SelectTrigger className="h-9 w-[170px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest First</SelectItem>
                <SelectItem value="oldest">Oldest First</SelectItem>
                <SelectItem value="longest">Longest Duration</SelectItem>
                <SelectItem value="shortest">Shortest Duration</SelectItem>
              </SelectContent>
            </Select>

            <div className="flex items-center rounded-lg border border-border p-0.5">
              <button
                onClick={() => setView("grid")}
                className={cn(
                  "rounded-md p-1.5 transition-colors",
                  view === "grid"
                    ? "bg-[var(--color-accent-blue)] text-white"
                    : "text-text-secondary hover:text-text-primary"
                )}
                aria-label="Grid view"
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                onClick={() => setView("list")}
                className={cn(
                  "rounded-md p-1.5 transition-colors",
                  view === "list"
                    ? "bg-[var(--color-accent-blue)] text-white"
                    : "text-text-secondary hover:text-text-primary"
                )}
                aria-label="List view"
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {pageItems.length === 0 ? (
          <div className="rounded-[var(--radius-card)] border border-dashed border-border py-16 text-center text-sm text-text-secondary">
            No videos match your filters.
            {activeCount > 0 && (
              <button onClick={clearAll} className="ml-1 text-[var(--color-accent-blue)] hover:underline">
                Clear all filters
              </button>
            )}
          </div>
        ) : view === "grid" ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {pageItems.map((v) => (
              <VideoCard key={v.id} video={v} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {pageItems.map((v) => (
              <VideoRow key={v.id} video={v} />
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className="mt-6 flex items-center justify-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={current === 1}
              onClick={() => setPage(current - 1)}
            >
              Previous
            </Button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={cn(
                  "h-8 w-8 rounded-md text-sm transition-colors",
                  p === current
                    ? "bg-[var(--color-accent-blue)] text-white"
                    : "text-text-secondary hover:bg-[var(--color-surface)]"
                )}
              >
                {p}
              </button>
            ))}
            <Button
              variant="outline"
              size="sm"
              disabled={current === totalPages}
              onClick={() => setPage(current + 1)}
            >
              Next
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
