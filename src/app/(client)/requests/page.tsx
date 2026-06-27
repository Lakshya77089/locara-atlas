import { getSession } from "@/lib/auth";
import { getRequests } from "@/lib/data";
import { PageHeader } from "@/components/shared/page-header";
import { RequestForm } from "@/components/requests/request-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/format";
import type { RequestStatus } from "@/lib/types";

function statusVariant(status: RequestStatus) {
  switch (status) {
    case "Submitted":
      return "warning" as const;
    case "Under Review":
      return "info" as const;
    case "Approved":
    case "Delivered":
      return "success" as const;
    default:
      return "neutral" as const;
  }
}

export default async function RequestsPage({
  searchParams,
}: {
  searchParams: Promise<{ task_type?: string; environment?: string }>;
}) {
  const session = await getSession();
  if (!session) return null;

  const sp = await searchParams;
  const requests = await getRequests(session.organization.id);

  return (
    <div>
      <PageHeader
        title="Dataset Requests"
        description="Request additional footage directly from the Locara team."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="text-base">New Request</CardTitle>
          </CardHeader>
          <CardContent>
            <RequestForm
              defaultTask={sp.task_type ?? ""}
              defaultEnvironment={sp.environment ?? ""}
            />
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Request History</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {requests.length === 0 ? (
              <p className="px-5 pb-5 text-sm text-text-secondary">No requests yet.</p>
            ) : (
              <div className="divide-y divide-border">
                {requests.map((r) => (
                  <div key={r.id} className="px-5 py-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-medium">{r.task_type}</p>
                      <Badge variant={statusVariant(r.status)}>{r.status}</Badge>
                    </div>
                    <p className="mt-1 text-xs text-text-secondary">
                      {r.environment} · {r.hours_needed} hrs · due{" "}
                      {formatDate(r.deadline)}
                    </p>
                    <p className="mt-0.5 text-[11px] text-text-secondary">
                      Submitted {formatDate(r.created_at)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
