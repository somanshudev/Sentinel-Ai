"use client";

import { motion } from "framer-motion";
import { Activity, CheckCircle2, Loader2 } from "lucide-react";

type ProgressPanelProps = {
  total: number;
  completed: number;
  isBusy: boolean;
};

export function ProgressPanel({ total, completed, isBusy }: ProgressPanelProps) {
  if (!isBusy && completed === 0) return null;

  const progress = total ? Math.round((completed / total) * 100) : 0;

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="overflow-hidden rounded-[1.5rem] border border-signal/24 bg-signal/8 p-5"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-signal/18 text-signal">
            {isBusy ? <Loader2 className="animate-spin" size={21} /> : <CheckCircle2 size={21} />}
          </div>
          <div>
            <p className="font-semibold text-white">{isBusy ? "Analyzing conversations" : "Analysis complete"}</p>
            <p className="text-sm text-haze/58">
              {completed.toLocaleString()} of {total.toLocaleString()} rows processed
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-sm font-semibold text-signal">
          <Activity size={17} />
          {progress}%
        </div>
      </div>

      <div className="relative mt-5 h-3 overflow-hidden rounded-full bg-black/35">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-signal via-volt to-ember"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.35, ease: "easeOut" }}
        />
        {isBusy ? <div className="absolute inset-y-0 left-0 w-1/2 animate-scan bg-white/25 blur-md" /> : null}
      </div>
    </motion.section>
  );
}
