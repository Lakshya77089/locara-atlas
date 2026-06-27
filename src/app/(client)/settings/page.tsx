import { getSession } from "@/lib/auth";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { HAS_SUPABASE } from "@/lib/env";

export default async function SettingsPage() {
  const session = await getSession();
  if (!session) return null;
  const { user, organization } = session;

  const rows = [
    { label: "Name", value: user.name },
    { label: "Email", value: user.email },
    { label: "Role", value: user.role },
    { label: "Organization", value: organization.name },
    { label: "Data source", value: HAS_SUPABASE ? "Supabase" : "Demo (mock data)" },
  ];

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Settings" description="Your account and organization details." />
      <Card>
        <CardContent className="divide-y divide-border p-0">
          {rows.map((r) => (
            <div
              key={r.label}
              className="flex items-center justify-between px-5 py-4 text-sm"
            >
              <span className="text-text-secondary">{r.label}</span>
              <span className="font-medium capitalize">{r.value}</span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
