import { Plus } from "lucide-react";
import { adminListOrganizations, adminListUsers } from "@/lib/data/admin";
import { createUserAction, toggleUserAction } from "@/lib/actions/admin";
import { PageHeader } from "@/components/shared/page-header";
import { Table, TBody, THead, TR, TH, TD, EmptyState } from "@/components/admin/table";
import { ModalForm, Field } from "@/components/admin/modal-form";
import { ToggleActiveButton } from "@/components/admin/row-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatDate } from "@/lib/format";

export default async function AdminUsersPage() {
  const [users, orgs] = await Promise.all([adminListUsers(), adminListOrganizations()]);

  return (
    <div>
      <PageHeader title="Users" description="Admin and client accounts across all organizations.">
        <ModalForm
          title="Create User"
          action={createUserAction}
          submitLabel="Create"
          trigger={
            <Button variant="brand">
              <Plus /> Create User
            </Button>
          }
        >
          <Field label="Name" required>
            <Input name="name" placeholder="Alex Chen" required />
          </Field>
          <Field label="Email" required>
            <Input name="email" type="email" placeholder="alex@company.com" required />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Organization" required>
              <Select name="organization_id">
                <SelectTrigger>
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  {orgs.map((o) => (
                    <SelectItem key={o.id} value={o.id}>
                      {o.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Role" required>
              <Select name="role" defaultValue="client">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="client">Client</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                </SelectContent>
              </Select>
            </Field>
          </div>
          <p className="text-xs text-text-secondary">
            In Supabase mode this triggers an Auth invite email to the user.
          </p>
        </ModalForm>
      </PageHeader>

      {users.length === 0 ? (
        <EmptyState>No users yet.</EmptyState>
      ) : (
        <Table>
          <THead>
            <TR>
              <TH>Name</TH>
              <TH>Email</TH>
              <TH>Organization</TH>
              <TH>Role</TH>
              <TH>Status</TH>
              <TH>Created</TH>
              <TH className="text-right">Actions</TH>
            </TR>
          </THead>
          <TBody>
            {users.map((u) => (
              <TR key={u.id}>
                <TD className="font-medium">{u.name}</TD>
                <TD className="text-text-secondary">{u.email}</TD>
                <TD>{u.organizationName}</TD>
                <TD>
                  <Badge variant={u.role === "admin" ? "warning" : "neutral"}>{u.role}</Badge>
                </TD>
                <TD>
                  <Badge variant={u.is_active ? "success" : "neutral"}>
                    {u.is_active ? "Active" : "Inactive"}
                  </Badge>
                </TD>
                <TD className="text-text-secondary">{formatDate(u.created_at)}</TD>
                <TD>
                  <div className="flex justify-end">
                    <ToggleActiveButton action={toggleUserAction} id={u.id} active={u.is_active} />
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
