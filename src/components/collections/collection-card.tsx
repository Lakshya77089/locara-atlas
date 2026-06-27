"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Clock, Film } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatHours } from "@/lib/format";
import type { CollectionWithStats } from "@/lib/types";

export function CollectionCard({ collection }: { collection: CollectionWithStats }) {
  return (
    <motion.div whileHover={{ scale: 1.03 }} transition={{ duration: 0.2 }}>
      <Link
        href={`/collections/${collection.id}`}
        className="group block overflow-hidden rounded-[var(--radius-card)] border border-border bg-[var(--color-surface)] shadow-[0_10px_40px_-16px_rgba(0,0,0,0.7)] transition-shadow hover:shadow-[0_18px_50px_-18px_rgba(46,134,171,0.45)]"
      >
        <div className="relative aspect-video w-full overflow-hidden bg-[var(--color-surface-2)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={collection.cover_image_url ?? ""}
            alt={collection.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-4">
            <h3 className="text-lg font-semibold leading-tight text-white drop-shadow">
              {collection.title}
            </h3>
          </div>
        </div>

        <div className="space-y-3 p-4">
          <div className="flex items-center gap-4 text-sm text-text-secondary">
            <span className="flex items-center gap-1.5">
              <Film className="h-4 w-4" /> {collection.videoCount} videos
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="h-4 w-4" /> {formatHours(collection.totalMinutes)}
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {collection.tags.slice(0, 3).map((t) => (
              <Badge key={t} variant="neutral">
                {t}
              </Badge>
            ))}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
