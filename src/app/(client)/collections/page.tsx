import { getSession } from "@/lib/auth";
import { getCollections } from "@/lib/data";
import { PageHeader } from "@/components/shared/page-header";
import { CollectionCard } from "@/components/collections/collection-card";

export default async function CollectionsPage() {
  const session = await getSession();
  if (!session) return null;

  const collections = await getCollections(session.organization.id);

  return (
    <div>
      <PageHeader
        title="Your Collections"
        description="Curated dataset groups assigned to your organization."
      />

      {collections.length === 0 ? (
        <p className="text-sm text-text-secondary">No collections assigned yet.</p>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {collections.map((c) => (
            <CollectionCard key={c.id} collection={c} />
          ))}
        </div>
      )}
    </div>
  );
}
