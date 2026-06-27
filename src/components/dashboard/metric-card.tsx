"use client";

import { useEffect, useRef, useState } from "react";
import { animate, motion, useInView } from "framer-motion";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

function AnimatedNumber({
  value,
  decimals = 0,
  suffix = "",
}: {
  value: number;
  decimals?: number;
  suffix?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, value, {
      duration: 1,
      ease: "easeOut",
      onUpdate: (v) => setDisplay(v),
    });
    return () => controls.stop();
  }, [inView, value]);

  return (
    <span ref={ref}>
      {display.toFixed(decimals)}
      {suffix}
    </span>
  );
}

export function MetricCard({
  label,
  value,
  decimals = 0,
  suffix = "",
  icon,
  accent,
  index = 0,
}: {
  label: string;
  value: number;
  decimals?: number;
  suffix?: string;
  icon: React.ReactNode;
  accent: "blue" | "green" | "amber" | "navy";
  index?: number;
}) {
  const accentColor = {
    blue: "var(--color-accent-blue)",
    green: "var(--color-success)",
    amber: "var(--color-warning)",
    navy: "#3b6ea5",
  }[accent];

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.07 }}
    >
      <Card className="relative overflow-hidden p-5">
        <div
          className="absolute -right-6 -top-6 h-20 w-20 rounded-full opacity-20 blur-2xl"
          style={{ background: accentColor }}
        />
        <div className="mb-3 flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wide text-text-secondary">
            {label}
          </span>
          <span
            className={cn("flex h-8 w-8 items-center justify-center rounded-lg")}
            style={{ background: `color-mix(in srgb, ${accentColor} 16%, transparent)` }}
          >
            {icon}
          </span>
        </div>
        <p className="font-mono text-3xl font-semibold tracking-tight" style={{ color: accentColor }}>
          <AnimatedNumber value={value} decimals={decimals} suffix={suffix} />
        </p>
      </Card>
    </motion.div>
  );
}
