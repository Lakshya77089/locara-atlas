import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { getSession } from "@/lib/auth";
import { getRelatedVideos, getVideo } from "@/lib/data";
import { VideoStage } from "@/components/video/video-stage";
import { VideoActions } from "@/components/video/video-actions";
import { VideoCard } from "@/components/video/video-card";
import { PiiBadge, QaBadge } from "@/components/video/video-badges";
import { formatDate } from "@/lib/format";
import type { Video } from "@/lib/types";

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5 text-sm">
      <span className="text-text-secondary">{label}</span>
      <span className="text-right font-medium">{children}</span>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="mb-1 px-1 text-xs font-semibold uppercase tracking-wide text-[var(--color-accent-blue)]">
        {title}
      </h3>
      <div className="divide-y divide-border px-1">{children}</div>
    </div>
  );
}

export default async function VideoDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getSession();
  if (!session) return null;

  const video: Video | null = await getVideo(id, session.organization.id);
  if (!video) notFound();

  const related = await getRelatedVideos(video, session.organization.id);

  return (
    <div>
      <Link
        href="/explorer"
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-text-secondary transition-colors hover:text-text-primary"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Explorer
      </Link>

      <div className="flex flex-col gap-6 lg:flex-row">
        {/* Left: player + timeline + related */}
        <div className="min-w-0 flex-1 lg:basis-[65%]">
          <VideoStage video={video} />

          {related.length > 0 && (
            <section className="mt-8">
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-text-secondary">
                More from this Collection
              </h2>
              <div className="no-scrollbar -mx-1 flex gap-4 overflow-x-auto px-1 pb-2">
                {related.map((v) => (
                  <div key={v.id} className="w-64 shrink-0">
                    <VideoCard video={v} />
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Right: metadata panel (sticky) */}
        <aside className="lg:basis-[35%]">
          <div className="lg:sticky lg:top-20">
            <div className="rounded-[var(--radius-card)] border border-border bg-[var(--color-surface)] p-5">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="font-mono text-lg font-semibold">{video.video_id}</p>
                  <p className="text-xs text-text-secondary">{video.environment}</p>
                </div>
                <div className="flex flex-col items-end gap-1.5">
                  <QaBadge status={video.qa_status} />
                  <PiiBadge status={video.pii_check_status} />
                </div>
              </div>

              <div className="space-y-4">
                <Section title="Core Information">
                  <Row label="Video ID">{video.video_id}</Row>
                  <Row label="Worker ID">{video.worker_id ?? "—"}</Row>
                  <Row label="Recording Date">{formatDate(video.recording_date)}</Row>
                  <Row label="Environment">{video.environment}</Row>
                  <Row label="Duration">
                    {video.duration_minutes} min ({video.video_length})
                  </Row>
                  <Row label="File Size">{video.file_size ?? "—"}</Row>
                </Section>

                <Section title="Technical Specs">
                  <Row label="Resolution">{video.resolution}</Row>
                  <Row label="Frame Rate">{video.frame_rate}</Row>
                  <Row label="Audio Quality">{video.audio_quality}</Row>
                  <Row label="Lighting Quality">{video.lighting_quality}</Row>
                  <Row label="Hands Visible">{video.hands_visible ? "Yes" : "No"}</Row>
                </Section>

                <Section title="Compliance">
                  <Row label="PII Check Status">
                    <span className="inline-flex items-center gap-1">
                      {video.pii_check_status}
                      {video.pii_check_status === "No PII" && (
                        <CheckCircle2 className="h-3.5 w-3.5 text-[var(--color-success)]" />
                      )}
                    </span>
                  </Row>
                  <Row label="QA Status">
                    <span className="inline-flex items-center gap-1">
                      {video.qa_status}
                      {video.qa_status === "Verified" && (
                        <CheckCircle2 className="h-3.5 w-3.5 text-[var(--color-success)]" />
                      )}
                    </span>
                  </Row>
                  <Row label="Annotation Status">
                    {video.timeline?.length ? "Completed" : "Inferred"}
                  </Row>
                </Section>
              </div>

              <div className="mt-5 border-t border-border pt-4">
                <VideoActions video={video} />
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
