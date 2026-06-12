"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, Columns3, Play, Rows3 } from "lucide-react";
import type { CsvRow } from "@/lib/types";

type PreviewPanelProps = {
  rows: CsvRow[];
  fields: string[];
  warnings: string[];
  isBusy: boolean;
  onAnalyze: () => void;
};

export function PreviewPanel({ rows, fields, warnings, isBusy, onAnalyze }: PreviewPanelProps) {
  if (!rows.length) return null;

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-[1.5rem] border border-white/12 bg-white/[0.045] p-5 shadow-2xl shadow-black/20"
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-signal">File ready</p>
          <h2 className="mt-2 font-display text-2xl font-semibold text-white">Conversation preview</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-haze/64">
            We found the required schema. Review the first few rows, then run analysis when the file looks right.
          </p>
        </div>

        <button
          type="button"
          disabled={isBusy}
          onClick={onAnalyze}
          className="focus-ring inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-volt px-6 text-sm font-bold text-obsidian shadow-glow transition hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Play size={17} fill="currentColor" />
          Analyze {rows.length.toLocaleString()} rows
        </button>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
          <div className="flex items-center gap-2 text-haze/55">
            <Rows3 size={16} />
            <span className="text-xs uppercase tracking-[0.16em]">Rows loaded</span>
          </div>
          <p className="mt-3 font-display text-3xl font-semibold text-white">{rows.length.toLocaleString()}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
          <div className="flex items-center gap-2 text-haze/55">
            <Columns3 size={16} />
            <span className="text-xs uppercase tracking-[0.16em]">Columns detected</span>
          </div>
          <p className="mt-3 truncate text-sm font-semibold text-white">{fields.join(", ")}</p>
        </div>
      </div>

      <AnimatePresence>
        {warnings.length ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="mt-4 space-y-2"
          >
            {warnings.map((warning) => (
              <div
                key={warning}
                className="flex gap-2 rounded-2xl border border-amber-300/20 bg-amber-300/10 px-4 py-3 text-sm text-amber-100"
              >
                <AlertTriangle className="mt-0.5 shrink-0" size={16} />
                <span>{warning}</span>
              </div>
            ))}
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div className="mt-5 overflow-hidden rounded-2xl border border-white/10">
        <div className="max-h-72 overflow-auto no-scrollbar">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="sticky top-0 bg-[#171915]/95 text-xs uppercase tracking-[0.16em] text-haze/50 backdrop-blur">
              <tr>
                <th className="w-24 px-4 py-3">Row</th>
                <th className="px-4 py-3">Conversation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              {rows.slice(0, 8).map((row) => (
                <tr key={row.rowNumber} className="bg-black/14">
                  <td className="px-4 py-4 font-mono text-xs text-haze/45">{row.rowNumber}</td>
                  <td className="px-4 py-4 text-haze/78">{row.conversation}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </motion.section>
  );
}
