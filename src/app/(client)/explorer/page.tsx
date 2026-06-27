import { getSession } from "@/lib/auth";
import { getVideos } from "@/lib/data";
import { PageHeader } from "@/components/shared/page-header";
import { ExplorerView } from "@/components/explorer/explorer-view";

export default async function ExplorerPage() {
  const session = await getSession();
  if (!session) return null;

  const videos = await getVideos(session.organization.id);

  return (
    <div>
      <PageHeader
        title="Dataset Explorer"
        description="Search, filter and validate every video assigned to your organization."
      />
      <ExplorerView videos={videos} />
    </div>
  );
}
