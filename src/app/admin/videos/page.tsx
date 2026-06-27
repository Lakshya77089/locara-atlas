import { Plus } from "lucide-react";
import { adminListCollections, adminListVideos } from "@/lib/data/admin";
import {
  createVideoAction,
  deleteVideoAction,
  updateVideoAction,
} from "@/lib/actions/admin";
import { PageHeader } from "@/components/shared/page-header";
import { Table, TBody, THead, TR, TH, TD, EmptyState } from "@/components/admin/table";
import { ModalForm, Field } from "@/components/admin/modal-form";
import { DeleteButton } from "@/components/admin/row-actions";
import { PiiBadge, QaBadge } from "@/components/video/video-badges";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { CollectionRow } from "@/lib/data/admin";
import type { Video } from "@/lib/types";

function VideoFields({
  collections,
  data,
}: {
  collections: CollectionRow[];
  data?: Video;
}) {
  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Video ID" required>
          <Input name="video_id" defaultValue={data?.video_id} placeholder="VID_013" required />
        </Field>
        <Field label="Worker ID">
          <Input name="worker_id" defaultValue={data?.worker_id ?? ""} placeholder="RANI_W622" />
        </Field>
      </div>

      <Field label="Collection" required>
        <Select name="collection_id" defaultValue={data?.collection_id}>
          <SelectTrigger>
            <SelectValue placeholder="Select collection" />
          </SelectTrigger>
          <SelectContent>
            {collections.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.title} · {c.organizationName}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>

      <Field label="Task Type (comma-separated)" required>
        <Input
          name="task_type"
          defaultValue={data?.task_type.join(", ")}
          placeholder="Cooking Meal, Dishwashing"
          required
        />
      </Field>

      <div className="grid grid-cols-3 gap-3">
        <Field label="Duration (min)" required>
          <Input name="duration_minutes" type="number" min={0} defaultValue={data?.duration_minutes ?? 0} required />
        </Field>
        <Field label="Length (h:mm:ss)">
          <Input name="video_length" defaultValue={data?.video_length} placeholder="0:08:20" />
        </Field>
        <Field label="Recording Date">
          <Input name="recording_date" type="date" defaultValue={data?.recording_date} />
        </Field>
      </div>

      <Field label="Environment">
        <Input name="environment" defaultValue={data?.environment} placeholder="Urban 1RK" />
      </Field>

      <Field label="Video URL" required>
        <Input name="video_url" defaultValue={data?.video_url} placeholder="https://...mp4" required />
      </Field>
      <Field label="Thumbnail URL">
        <Input name="thumbnail_url" defaultValue={data?.thumbnail_url ?? ""} placeholder="https://..." />
      </Field>

      <div className="grid grid-cols-3 gap-3">
        <Field label="File Size">
          <Input name="file_size" defaultValue={data?.file_size ?? ""} placeholder="3.73 GB" />
        </Field>
        <Field label="Resolution">
          <Input name="resolution" defaultValue={data?.resolution} placeholder="1080p" />
        </Field>
        <Field label="Frame Rate">
          <Input name="frame_rate" defaultValue={data?.frame_rate} placeholder="60fps" />
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Audio Quality">
          <Input name="audio_quality" defaultValue={data?.audio_quality} placeholder="Good" />
        </Field>
        <Field label="Lighting Quality">
          <Input name="lighting_quality" defaultValue={data?.lighting_quality} placeholder="Good" />
        </Field>
      </div>

      <div className="grid grid-cols-3 items-end gap-3">
        <Field label="PII Status">
          <Select name="pii_check_status" defaultValue={data?.pii_check_status ?? "No PII"}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="No PII">No PII</SelectItem>
              <SelectItem value="Blurred Required">Blurred Required</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        <Field label="QA Status">
          <Select name="qa_status" defaultValue={data?.qa_status ?? "Pending"}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Verified">Verified</SelectItem>
              <SelectItem value="Pending">Pending</SelectItem>
              <SelectItem value="Rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        <label className="flex h-10 cursor-pointer items-center gap-2 text-sm text-text-secondary">
          <input
            type="checkbox"
            name="hands_visible"
            defaultChecked={data?.hands_visible ?? true}
            className="h-4 w-4 accent-[var(--color-accent-blue)]"
          />
          Hands visible
        </label>
      </div>
    </>
  );
}

export default async function AdminVideosPage() {
  const [videos, collections] = await Promise.all([
    adminListVideos(),
    adminListCollections(),
  ]);

  return (
    <div>
      <PageHeader title="Videos" description="The core dataset records.">
        <ModalForm
          title="Add Video"
          action={createVideoAction}
          submitLabel="Add Video"
          trigger={
            <Button variant="brand">
              <Plus /> Add Video
            </Button>
          }
        >
          <VideoFields collections={collections} />
        </ModalForm>
      </PageHeader>

      {videos.length === 0 ? (
        <EmptyState>No videos yet.</EmptyState>
      ) : (
        <Table>
          <THead>
            <TR>
              <TH>Video ID</TH>
              <TH>Task Type</TH>
              <TH>Collection</TH>
              <TH>Worker</TH>
              <TH>PII</TH>
              <TH>QA</TH>
              <TH className="text-right">Actions</TH>
            </TR>
          </THead>
          <TBody>
            {videos.map((v) => (
              <TR key={v.id}>
                <TD className="font-mono text-xs">{v.video_id}</TD>
                <TD className="max-w-[220px] truncate">{v.task_type.join(", ")}</TD>
                <TD className="text-text-secondary">{v.collectionTitle}</TD>
                <TD className="font-mono text-xs text-text-secondary">{v.worker_id ?? "—"}</TD>
                <TD>
                  <PiiBadge status={v.pii_check_status} />
                </TD>
                <TD>
                  <QaBadge status={v.qa_status} />
                </TD>
                <TD>
                  <div className="flex items-center justify-end gap-2">
                    <ModalForm
                      title={`Edit ${v.video_id}`}
                      action={updateVideoAction}
                      submitLabel="Save"
                      trigger={
                        <Button size="sm" variant="outline">
                          Edit
                        </Button>
                      }
                    >
                      <input type="hidden" name="id" value={v.id} />
                      <VideoFields collections={collections} data={v} />
                    </ModalForm>
                    <DeleteButton action={deleteVideoAction} id={v.id} name={v.video_id} />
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
