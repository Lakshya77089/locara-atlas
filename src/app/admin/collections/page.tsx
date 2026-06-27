import { Film, Plus } from "lucide-react";
import {
  adminListCollections,
  adminListOrganizations,
  adminListVideos,
} from "@/lib/data/admin";
import {
  assignVideosAction,
  createCollectionAction,
  deleteCollectionAction,
  toggleCollectionPublishedAction,
  updateCollectionAction,
} from "@/lib/actions/admin";
import { PageHeader } from "@/components/shared/page-header";
import { Table, TBody, THead, TR, TH, TD, EmptyState } from "@/components/admin/table";
import { ModalForm, Field } from "@/components/admin/modal-form";
import { DeleteButton, PublishToggleButton } from "@/components/admin/row-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import type { OrgRow, VideoRow } from "@/lib/data/admin";

function OrgSelect({ orgs, defaultValue }: { orgs: OrgRow[]; defaultValue?: string }) {
  return (
    <Select name="organization_id" defaultValue={defaultValue}>
      <SelectTrigger>
        <SelectValue placeholder="Select organization" />
      </SelectTrigger>
      <SelectContent>
        {orgs.map((o) => (
          <SelectItem key={o.id} value={o.id}>
            {o.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function CollectionFields({
  orgs,
  data,
}: {
  orgs: OrgRow[];
  data?: { title: string; description: string | null; cover_image_url: string | null; tags: string[]; organization_id: string };
}) {
  return (
    <>
      <Field label="Title" required>
        <Input name="title" defaultValue={data?.title} placeholder="Kitchen Activities — December 2025" required />
      </Field>
      <Field label="Organization" required>
        <OrgSelect orgs={orgs} defaultValue={data?.organization_id} />
      </Field>
      <Field label="Description">
        <Textarea name="description" defaultValue={data?.description ?? ""} />
      </Field>
      <Field label="Cover Image URL">
        <Input name="cover_image_url" defaultValue={data?.cover_image_url ?? ""} placeholder="https://..." />
      </Field>
      <Field label="Tags (comma-separated)">
        <Input name="tags" defaultValue={data?.tags.join(", ")} placeholder="Kitchen, Cooking, 1080p" />
      </Field>
    </>
  );
}

function AssignVideosModal({
  collectionId,
  collectionTitle,
  videos,
}: {
  collectionId: string;
  collectionTitle: string;
  videos: VideoRow[];
}) {
  return (
    <ModalForm
      title={`Assign Videos — ${collectionTitle}`}
      action={assignVideosAction}
      submitLabel="Assign"
      trigger={
        <Button size="sm" variant="outline">
          <Film className="h-3.5 w-3.5" /> Videos
        </Button>
      }
    >
      <input type="hidden" name="collection_id" value={collectionId} />
      <p className="text-xs text-text-secondary">
        Checked videos will be moved into this collection.
      </p>
      <div className="max-h-72 space-y-1 overflow-y-auto rounded-lg border border-border p-2">
        {videos.map((v) => (
          <label
            key={v.id}
            className="flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 text-sm hover:bg-[var(--color-surface-2)]/40"
          >
            <input
              type="checkbox"
              name="video_ids"
              value={v.id}
              defaultChecked={v.collection_id === collectionId}
              className="h-4 w-4 accent-[var(--color-accent-blue)]"
            />
            <span className="font-mono text-xs text-text-secondary">{v.video_id}</span>
            <span className="truncate">{v.task_type.join(", ")}</span>
            <span className="ml-auto text-[11px] text-text-secondary">{v.collectionTitle}</span>
          </label>
        ))}
      </div>
    </ModalForm>
  );
}

export default async function AdminCollectionsPage() {
  const [collections, orgs, videos] = await Promise.all([
    adminListCollections(),
    adminListOrganizations(),
    adminListVideos(),
  ]);

  return (
    <div>
      <PageHeader title="Collections" description="Curated dataset groups assigned to organizations.">
        <ModalForm
          title="Create Collection"
          action={createCollectionAction}
          submitLabel="Create"
          trigger={
            <Button variant="brand">
              <Plus /> Create Collection
            </Button>
          }
        >
          <CollectionFields orgs={orgs} />
        </ModalForm>
      </PageHeader>

      {collections.length === 0 ? (
        <EmptyState>No collections yet.</EmptyState>
      ) : (
        <Table>
          <THead>
            <TR>
              <TH>Title</TH>
              <TH>Organization</TH>
              <TH>Videos</TH>
              <TH>Published</TH>
              <TH>Created</TH>
              <TH className="text-right">Actions</TH>
            </TR>
          </THead>
          <TBody>
            {collections.map((c) => (
              <TR key={c.id}>
                <TD className="font-medium">{c.title}</TD>
                <TD>{c.organizationName}</TD>
                <TD>{c.videoCount}</TD>
                <TD>
                  <Badge variant={c.is_published ? "success" : "neutral"}>
                    {c.is_published ? "Published" : "Draft"}
                  </Badge>
                </TD>
                <TD className="text-text-secondary">{formatDate(c.created_at)}</TD>
                <TD>
                  <div className="flex items-center justify-end gap-2">
                    <ModalForm
                      title="Edit Collection"
                      action={updateCollectionAction}
                      submitLabel="Save"
                      trigger={
                        <Button size="sm" variant="outline">
                          Edit
                        </Button>
                      }
                    >
                      <input type="hidden" name="id" value={c.id} />
                      <CollectionFields orgs={orgs} data={c} />
                    </ModalForm>
                    <AssignVideosModal
                      collectionId={c.id}
                      collectionTitle={c.title}
                      videos={videos}
                    />
                    <PublishToggleButton
                      action={toggleCollectionPublishedAction}
                      id={c.id}
                      published={c.is_published}
                    />
                    <DeleteButton action={deleteCollectionAction} id={c.id} name={c.title} />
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
