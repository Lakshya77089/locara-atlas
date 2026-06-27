"use client";

import { useRouter } from "next/navigation";
import { Download, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Video } from "@/lib/types";

export function VideoActions({ video }: { video: Video }) {
  const router = useRouter();

  function downloadMetadata() {
    const { timeline, ...rest } = video;
    void timeline;
    const blob = new Blob([JSON.stringify(rest, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${video.video_id}_metadata.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function requestSimilar() {
    const params = new URLSearchParams({
      task_type: video.task_type[0] ?? "",
      environment: video.environment,
    });
    router.push(`/requests?${params.toString()}`);
  }

  return (
    <div className="flex flex-col gap-2">
      <Button variant="secondary" className="w-full justify-start" onClick={downloadMetadata}>
        <Download /> Download Metadata
      </Button>
      <Button variant="brand" className="w-full justify-start" onClick={requestSimilar}>
        <Sparkles /> Request Similar Data
      </Button>
    </div>
  );
}
