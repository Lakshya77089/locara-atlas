import { adminStats } from "@/lib/data/admin";
import { PageHeader } from "@/components/shared/page-header";
import { Card } from "@/components/ui/card";
import {
  FpsDistributionChart,
  ResolutionDonut,
  TaskDistributionChart,
  type NameValue,
} from "@/components/dashboard/charts";
import { formatHours } from "@/lib/format";

function tally<T>(items: T[], key: (t: T) => string[]): NameValue[] {
  const map = new Map<string, number>();
  items.forEach((it) => key(it).forEach((k) => map.set(k, (map.get(k) ?? 0) + 1)));
  return Array.from(map.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <Card className="p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-text-secondary">{label}</p>
      <p className="mt-1 font-mono text-2xl font-semibold">{value}</p>
    </Card>
  );
}

export default async function AdminAnalyticsPage() {
  const stats = await adminStats();
  const videos = stats.videos_all;

  const taskData = tally(videos, (v) => v.task_type);
  const resolutionData = tally(videos, (v) => [v.resolution]);
  const fpsData = tally(videos, (v) => [v.frame_rate]).sort((a, b) =>
    a.name.localeCompare(b.name)
  );
  const statusData = tally(stats.requests_all, (r) => [r.status]);

  return (
    <div>
      <PageHeader title="Analytics" description="Platform-wide dataset and demand metrics." />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Total Videos" value={stats.videos} />
        <Stat label="Dataset Hours" value={formatHours(stats.totalMinutes)} />
        <Stat label="Published Collections" value={stats.publishedCollections} />
        <Stat label="Pending Requests" value={stats.pendingRequests} />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <TaskDistributionChart data={taskData} />
        </div>
        <ResolutionDonut data={resolutionData} />
        <FpsDistributionChart data={fpsData} />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <ResolutionDonut data={statusData.length ? statusData : [{ name: "None", value: 0 }]} />
      </div>
    </div>
  );
}
