import Link from "next/link";
import { Clock, Film, LayoutGrid, Search, ShieldCheck } from "lucide-react";
import { getSession } from "@/lib/auth";
import { getCollections, getVideos } from "@/lib/data";
import {
  complianceRate,
  formatDate,
  totalMinutes,
} from "@/lib/format";
import { PageHeader } from "@/components/shared/page-header";
import { MetricCard } from "@/components/dashboard/metric-card";
import {
  FpsDistributionChart,
  ResolutionDonut,
  TaskDistributionChart,
  type NameValue,
} from "@/components/dashboard/charts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

function countBy<T>(items: T[], key: (t: T) => string[]): NameValue[] {
  const map = new Map<string, number>();
  items.forEach((it) => key(it).forEach((k) => map.set(k, (map.get(k) ?? 0) + 1)));
  return Array.from(map.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
}

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) return null;

  const [videos, collections] = await Promise.all([
    getVideos(session.organization.id),
    getCollections(session.organization.id),
  ]);

  const minutes = totalMinutes(videos);
  const compliance = complianceRate(videos);

  const taskData = countBy(videos, (v) => v.task_type);
  const resolutionData = countBy(videos, (v) => [v.resolution]);
  const fpsData = countBy(videos, (v) => [v.frame_rate]).sort((a, b) =>
    a.name.localeCompare(b.name)
  );

  const recent = [...videos]
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, 5);

  return (
    <div>
      <PageHeader
        title={`Welcome back, ${session.user.name.split(" ")[0]}`}
        description="An overview of the datasets assigned to your organization."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          label="Total Videos"
          value={videos.length}
          icon={<Film className="h-4 w-4" />}
          accent="blue"
          index={0}
        />
        <MetricCard
          label="Dataset Hours"
          value={minutes / 60}
          decimals={1}
          suffix=" hrs"
          icon={<Clock className="h-4 w-4" />}
          accent="navy"
          index={1}
        />
        <MetricCard
          label="Collections"
          value={collections.length}
          icon={<LayoutGrid className="h-4 w-4" />}
          accent="amber"
          index={2}
        />
        <MetricCard
          label="Compliance Rate"
          value={compliance}
          suffix="%"
          icon={<ShieldCheck className="h-4 w-4" />}
          accent="green"
          index={3}
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <TaskDistributionChart data={taskData} />
        </div>
        <ResolutionDonut data={resolutionData} />
        <FpsDistributionChart data={fpsData} />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="text-base">Recently Added</CardTitle>
            <Link
              href="/explorer"
              className="text-xs text-[var(--color-accent-blue)] hover:underline"
            >
              View all
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border">
              {recent.map((v) => (
                <Link
                  key={v.id}
                  href={`/videos/${v.video_id}`}
                  className="flex items-center justify-between gap-3 px-5 py-3 transition-colors hover:bg-[var(--color-surface-2)]/40"
                >
                  <div className="min-w-0">
                    <p className="font-mono text-xs text-text-secondary">{v.video_id}</p>
                    <p className="truncate text-sm font-medium">{v.task_type.join(", ")}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span className="hidden text-xs text-text-secondary sm:block">
                      {formatDate(v.recording_date)}
                    </span>
                    <Badge variant={v.qa_status === "Verified" ? "success" : "warning"}>
                      {v.qa_status}
                    </Badge>
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Quick Links</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <Button variant="brand" className="w-full justify-start" asChild>
              <Link href="/collections">
                <LayoutGrid /> Browse Collections
              </Link>
            </Button>
            <Button variant="secondary" className="w-full justify-start" asChild>
              <Link href="/explorer">
                <Search /> Search Dataset
              </Link>
            </Button>
            <Button variant="outline" className="w-full justify-start" asChild>
              <Link href="/requests">
                <ShieldCheck /> Request More Data
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
