import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Clock, Film, MapPin } from "lucide-react";
import { getSession } from "@/lib/auth";
import { getCollection, getVideosByCollection } from "@/lib/data";
import { ExplorerView } from "@/components/explorer/explorer-view";
import { Badge } from "@/components/ui/badge";
import { formatHours, formatMonthYear } from "@/lib/format";

export default async function CollectionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getSession();
  if (!session) return null;

  const collection = await getCollection(id, session.organization.id);
  if (!collection) notFound();

  const videos = await getVideosByCollection(id, session.organization.id);
  const dates = videos.map((v) => v.recording_date).sort();
  const dateRange =
    dates.length > 0
      ? `${formatMonthYear(dates[0])} – ${formatMonthYear(dates[dates.length - 1])}`
      : "—";

  return (
    <div>
      <Link
        href="/collections"
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-text-secondary transition-colors hover:text-text-primary"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Collections
      </Link>

      {/* Hero banner */}
      <div className="relative mb-6 overflow-hidden rounded-[var(--radius-card)] border border-border">
        <div className="relative h-48 w-full sm:h-60">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={collection.cover_image_url ?? ""}
            alt={collection.title}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/20" />
          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
            <div className="mb-2 flex flex-wrap gap-1.5">
              {collection.tags.map((t) => (
                <Badge key={t} variant="default">
                  {t}
                </Badge>
              ))}
            </div>
            <h1 className="text-2xl font-bold text-white drop-shadow sm:text-3xl">
              {collection.title}
            </h1>
            {collection.description && (
              <p className="mt-2 max-w-2xl text-sm text-white/80">
                {collection.description}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 divide-x divide-border border-t border-border bg-[var(--color-surface)] sm:grid-cols-4">
          <Stat icon={Film} label="Videos" value={`${collection.videoCount}`} />
          <Stat icon={Clock} label="Total Hours" value={formatHours(collection.totalMinutes)} />
          <Stat icon={MapPin} label="Environments" value={`${collection.environments.length}`} />
          <Stat icon={Calendar} label="Date Range" value={dateRange} />
        </div>
      </div>

      <ExplorerView videos={videos} />
    </div>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3 px-4 py-4">
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--color-accent-blue)]/12 text-[var(--color-accent-blue)]">
        <Icon className="h-4 w-4" />
      </span>
      <div>
        <p className="text-[11px] uppercase tracking-wide text-text-secondary">{label}</p>
        <p className="text-sm font-semibold">{value}</p>
      </div>
    </div>
  );
}
