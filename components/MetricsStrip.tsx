"use client";

import { AlertOctagon, BarChart3, CircleDot, ShieldCheck } from "lucide-react";
import type { AnalysisResult } from "@/lib/types";

type MetricsStripProps = {
  results: AnalysisResult[];
};

export function MetricsStrip({ results }: MetricsStripProps) {
  if (!results.length) return null;

  const escalations = results.filter((result) => result.action === "Escalate").length;
  const neutral = results.filter((result) => result.sentiment === "Neutral").length;
  const errors = results.filter((result) => result.error).length;
  const avgConfidence = Math.round(
    (results.reduce((total, result) => total + result.confidence, 0) / Math.max(results.length, 1)) * 100
  );

  const metrics = [
    { label: "Rows analyzed", value: results.length.toLocaleString(), icon: BarChart3, tone: "text-volt" },
    { label: "Escalations", value: escalations.toLocaleString(), icon: AlertOctagon, tone: "text-ember" },
    { label: "Neutral items", value: neutral.toLocaleString(), icon: CircleDot, tone: "text-haze/70" },
    { label: "Avg confidence", value: `${avgConfidence}%`, icon: ShieldCheck, tone: "text-signal" }
  ];

  return (
    <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {metrics.map((metric) => {
        const Icon = metric.icon;
        return (
          <div key={metric.label} className="rounded-[1.25rem] border border-white/10 bg-white/[0.05] p-4">
            <div className={`flex items-center gap-2 ${metric.tone}`}>
              <Icon size={17} />
              <span className="text-xs font-semibold uppercase tracking-[0.17em]">{metric.label}</span>
            </div>
            <p className="mt-3 font-display text-3xl font-semibold text-white">{metric.value}</p>
          </div>
        );
      })}
      {errors ? (
        <div className="sm:col-span-2 xl:col-span-4 rounded-2xl border border-amber-300/20 bg-amber-300/10 px-4 py-3 text-sm text-amber-100">
          {errors.toLocaleString()} row{errors === 1 ? "" : "s"} returned a recoverable analysis error and were
          included with manual-review guidance.
        </div>
      ) : null}
    </section>
  );
}
