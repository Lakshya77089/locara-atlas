import { adminListRequests } from "@/lib/data/admin";
import { updateRequestAction } from "@/lib/actions/admin";
import { PageHeader } from "@/components/shared/page-header";
import { Table, TBody, THead, TR, TH, TD, EmptyState } from "@/components/admin/table";
import { ModalForm, Field } from "@/components/admin/modal-form";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatDate } from "@/lib/format";
import type { RequestStatus } from "@/lib/types";

const STATUSES: RequestStatus[] = [
  "Submitted",
  "Under Review",
  "Approved",
  "Delivered",
  "Closed",
];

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

export default async function AdminRequestsPage() {
  const requests = await adminListRequests();

  return (
    <div>
      <PageHeader
        title="Dataset Requests"
        description="Incoming requests for additional footage from clients."
      />

      {requests.length === 0 ? (
        <EmptyState>No requests yet.</EmptyState>
      ) : (
        <Table>
          <THead>
            <TR>
              <TH>Client</TH>
              <TH>Organization</TH>
              <TH>Task Type</TH>
              <TH>Hours</TH>
              <TH>Deadline</TH>
              <TH>Status</TH>
              <TH className="text-right">Actions</TH>
            </TR>
          </THead>
          <TBody>
            {requests.map((r) => (
              <TR key={r.id}>
                <TD className="font-medium">{r.userName}</TD>
                <TD>{r.organizationName}</TD>
                <TD>{r.task_type}</TD>
                <TD>{r.hours_needed}</TD>
                <TD className="text-text-secondary">{formatDate(r.deadline)}</TD>
                <TD>
                  <Badge variant={statusVariant(r.status)}>{r.status}</Badge>
                </TD>
                <TD>
                  <div className="flex justify-end">
                    <ModalForm
                      title="Manage Request"
                      action={updateRequestAction}
                      submitLabel="Update"
                      trigger={
                        <Button size="sm" variant="outline">
                          Manage
                        </Button>
                      }
                    >
                      <input type="hidden" name="id" value={r.id} />
                      <div className="rounded-lg border border-border bg-[var(--color-surface-2)]/40 p-3 text-xs text-text-secondary">
                        <p>
                          <span className="text-text-primary">{r.task_type}</span> ·{" "}
                          {r.environment} · {r.hours_needed} hrs · due {formatDate(r.deadline)}
                        </p>
                        {r.special_requirements && (
                          <p className="mt-1">Requirements: {r.special_requirements}</p>
                        )}
                        {r.notes && <p className="mt-1">Notes: {r.notes}</p>}
                      </div>
                      <Field label="Status">
                        <Select name="status" defaultValue={r.status}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {STATUSES.map((s) => (
                              <SelectItem key={s} value={s}>
                                {s}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </Field>
                      <Field label="Internal Notes">
                        <Textarea name="notes" defaultValue={r.notes ?? ""} placeholder="Add internal notes…" />
                      </Field>
                    </ModalForm>
                  </div>
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
      )}
    </div>
  );
}
