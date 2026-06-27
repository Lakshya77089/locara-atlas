import { Plus } from "lucide-react";
import {
  adminListOrganizations,
} from "@/lib/data/admin";
import {
  createOrganizationAction,
  toggleOrganizationAction,
  updateOrganizationAction,
} from "@/lib/actions/admin";
import { PageHeader } from "@/components/shared/page-header";
import { Table, TBody, THead, TR, TH, TD, EmptyState } from "@/components/admin/table";
import { ModalForm, Field } from "@/components/admin/modal-form";
import { ToggleActiveButton } from "@/components/admin/row-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/format";

export default async function AdminOrganizationsPage() {
  const orgs = await adminListOrganizations();

  return (
    <div>
      <PageHeader title="Organizations" description="Client companies with portal access.">
        <ModalForm
          title="Create Organization"
          action={createOrganizationAction}
          submitLabel="Create"
          trigger={
            <Button variant="brand">
              <Plus /> Create Organization
            </Button>
          }
        >
          <Field label="Name" required>
            <Input name="name" placeholder="Measurement Labs" required />
          </Field>
          <Field label="Logo URL">
            <Input name="logo_url" placeholder="https://..." />
          </Field>
        </ModalForm>
      </PageHeader>

      {orgs.length === 0 ? (
        <EmptyState>No organizations yet.</EmptyState>
      ) : (
        <Table>
          <THead>
            <TR>
              <TH>Name</TH>
              <TH>Users</TH>
              <TH>Collections</TH>
              <TH>Status</TH>
              <TH>Created</TH>
              <TH className="text-right">Actions</TH>
            </TR>
          </THead>
          <TBody>
            {orgs.map((o) => (
              <TR key={o.id}>
                <TD className="font-medium">{o.name}</TD>
                <TD>{o.userCount}</TD>
                <TD>{o.collectionCount}</TD>
                <TD>
                  <Badge variant={o.is_active ? "success" : "neutral"}>
                    {o.is_active ? "Active" : "Inactive"}
                  </Badge>
                </TD>
                <TD className="text-text-secondary">{formatDate(o.created_at)}</TD>
                <TD>
                  <div className="flex items-center justify-end gap-2">
                    <ModalForm
                      title="Edit Organization"
                      action={updateOrganizationAction}
                      submitLabel="Save"
                      trigger={
                        <Button size="sm" variant="outline">
                          Edit
                        </Button>
                      }
                    >
                      <input type="hidden" name="id" value={o.id} />
                      <Field label="Name" required>
                        <Input name="name" defaultValue={o.name} required />
                      </Field>
                      <Field label="Logo URL">
                        <Input name="logo_url" defaultValue={o.logo_url ?? ""} />
                      </Field>
                    </ModalForm>
                    <ToggleActiveButton
                      action={toggleOrganizationAction}
                      id={o.id}
                      active={o.is_active}
                    />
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
