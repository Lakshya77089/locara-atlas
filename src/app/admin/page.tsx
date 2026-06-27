import Link from "next/link";
import {
  Building2,
  Clock,
  FileText,
  Film,
  LayoutGrid,
  Users,
} from "lucide-react";
import { adminStats } from "@/lib/data/admin";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatHours } from "@/lib/format";

function Metric({
  label,
  value,
  icon: Icon,
  href,
}: {
  label: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  href: string;
}) {
  return (
    <Link href={href}>
      <Card className="p-5 transition-colors hover:border-[var(--color-accent-blue)]/40">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-text-secondary">
              {label}
            </p>
            <p className="mt-1 font-mono text-2xl font-semibold">{value}</p>
          </div>
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--color-accent-blue)]/12 text-[var(--color-accent-blue)]">
            <Icon className="h-4 w-4" />
          </span>
        </div>
      </Card>
    </Link>
  );
}

export default async function AdminDashboardPage() {
  const stats = await adminStats();
  const recent = stats.requests_all.slice(0, 5);

  return (
    <div>
      <PageHeader
        title="Admin Dashboard"
        description="Operational overview across every client organization."
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        <Metric label="Organizations" value={stats.organizations} icon={Building2} href="/admin/organizations" />
        <Metric label="Users" value={stats.users} icon={Users} href="/admin/users" />
        <Metric label="Collections" value={stats.collections} icon={LayoutGrid} href="/admin/collections" />
        <Metric label="Videos" value={stats.videos} icon={Film} href="/admin/videos" />
        <Metric label="Dataset Hours" value={formatHours(stats.totalMinutes)} icon={Clock} href="/admin/videos" />
        <Metric label="Pending Requests" value={stats.pendingRequests} icon={FileText} href="/admin/requests" />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="text-base">Latest Requests</CardTitle>
            <Link href="/admin/requests" className="text-xs text-[var(--color-accent-blue)] hover:underline">
              Manage all
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            {recent.length === 0 ? (
              <p className="px-5 pb-5 text-sm text-text-secondary">No requests yet.</p>
            ) : (
              <div className="divide-y divide-border">
                {recent.map((r) => (
                  <div key={r.id} className="flex items-center justify-between px-5 py-3">
                    <div>
                      <p className="text-sm font-medium">{r.task_type}</p>
                      <p className="text-xs text-text-secondary">
                        {r.organizationName} · {r.userName} · {r.hours_needed} hrs
                      </p>
                    </div>
                    <Badge
                      variant={
                        r.status === "Delivered" || r.status === "Approved"
                          ? "success"
                          : r.status === "Submitted"
                            ? "warning"
                            : "info"
                      }
                    >
                      {r.status}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            <Button variant="secondary" className="justify-start" asChild>
              <Link href="/admin/videos">
                <Film /> Manage Videos
              </Link>
            </Button>
            <Button variant="secondary" className="justify-start" asChild>
              <Link href="/admin/collections">
                <LayoutGrid /> Manage Collections
              </Link>
            </Button>
            <Button variant="secondary" className="justify-start" asChild>
              <Link href="/admin/analytics">
                <FileText /> View Analytics
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
