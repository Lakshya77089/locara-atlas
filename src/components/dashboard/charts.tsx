"use client";

import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export interface NameValue {
  name: string;
  value: number;
}

const ACCENT = "#2e86ab";
const PIE_COLORS = ["#2e86ab", "#3b6ea5", "#5aa9c9", "#1a3c5e", "#7fc4dd"];

function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { value: number; name?: string }[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-[var(--color-surface-2)] px-3 py-2 text-xs shadow-xl">
      <p className="font-medium text-text-primary">{label ?? payload[0].name}</p>
      <p className="text-text-secondary">{payload[0].value} videos</p>
    </div>
  );
}

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

export function TaskDistributionChart({ data }: { data: NameValue[] }) {
  const height = Math.max(180, data.length * 34);
  return (
    <ChartCard title="Task Distribution">
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={data} layout="vertical" margin={{ left: 8, right: 16 }}>
          <XAxis type="number" hide />
          <YAxis
            type="category"
            dataKey="name"
            width={130}
            tick={{ fill: "#9090a0", fontSize: 12 }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip cursor={{ fill: "rgba(46,134,171,0.08)" }} content={<ChartTooltip />} />
          <Bar dataKey="value" fill={ACCENT} radius={[0, 6, 6, 0]} barSize={16} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export function ResolutionDonut({ data }: { data: NameValue[] }) {
  return (
    <ChartCard title="Resolution Breakdown">
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            innerRadius={55}
            outerRadius={85}
            paddingAngle={3}
            stroke="none"
          >
            {data.map((_, i) => (
              <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
            ))}
          </Pie>
          <Tooltip content={<ChartTooltip />} />
        </PieChart>
      </ResponsiveContainer>
      <div className="mt-2 flex flex-wrap justify-center gap-3">
        {data.map((d, i) => (
          <span key={d.name} className="flex items-center gap-1.5 text-xs text-text-secondary">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ background: PIE_COLORS[i % PIE_COLORS.length] }}
            />
            {d.name} ({d.value})
          </span>
        ))}
      </div>
    </ChartCard>
  );
}

export function FpsDistributionChart({ data }: { data: NameValue[] }) {
  return (
    <ChartCard title="FPS Distribution">
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} margin={{ left: -20, right: 8 }}>
          <XAxis
            dataKey="name"
            tick={{ fill: "#9090a0", fontSize: 12 }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            tick={{ fill: "#9090a0", fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            allowDecimals={false}
          />
          <Tooltip cursor={{ fill: "rgba(46,134,171,0.08)" }} content={<ChartTooltip />} />
          <Bar dataKey="value" fill={ACCENT} radius={[6, 6, 0, 0]} barSize={48} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
