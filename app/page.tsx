"use client";

import { motion } from "framer-motion";
import { Cpu, DatabaseZap, RotateCcw, Shield, Sparkles } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { FileDropzone } from "@/components/FileDropzone";
import { MetricsStrip } from "@/components/MetricsStrip";
import { PreviewPanel } from "@/components/PreviewPanel";
import { ProgressPanel } from "@/components/ProgressPanel";
import { ResultsPanel } from "@/components/ResultsPanel";
import { parseConversationCsv } from "@/lib/csv";
import type { AnalysisResult, CsvRow } from "@/lib/types";

const BATCH_SIZE = 6;

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [rows, setRows] = useState<CsvRow[]>([]);
  const [fields, setFields] = useState<string[]>([]);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [results, setResults] = useState<AnalysisResult[]>([]);
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [completed, setCompleted] = useState(0);

  const hasReadyFile = rows.length > 0;

  const reset = useCallback(() => {
    setFile(null);
    setRows([]);
    setFields([]);
    setWarnings([]);
    setResults([]);
    setCompleted(0);
    setError("");
  }, []);

  const handleFile = useCallback(async (selectedFile: File) => {
    setError("");
    setResults([]);
    setCompleted(0);
    setFile(selectedFile);

    try {
      const parsed = await parseConversationCsv(selectedFile);
      setRows(parsed.rows);
      setFields(parsed.fields);
      setWarnings(parsed.warnings);
    } catch (parseError) {
      setRows([]);
      setFields([]);
      setWarnings([]);
      setError(parseError instanceof Error ? parseError.message : "Could not read this CSV file.");
    }
  }, []);

  const analyzeRows = useCallback(async () => {
    if (!rows.length || isProcessing) return;

    setError("");
    setResults([]);
    setCompleted(0);
    setIsProcessing(true);

    const collected: AnalysisResult[] = [];

    try {
      for (let index = 0; index < rows.length; index += BATCH_SIZE) {
        const batch = rows.slice(index, index + BATCH_SIZE);
        const response = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            conversations: batch.map((row) => ({
              rowNumber: row.rowNumber,
              conversation: row.conversation
            }))
          })
        });

        const payload = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(payload.error ?? "Analysis failed. Check your API key and try again.");
        }

        const batchResults = (payload.results ?? []) as AnalysisResult[];
        collected.push(...batchResults);
        setResults([...collected]);
        setCompleted((current) => Math.min(rows.length, current + batch.length));
      }
    } catch (analysisError) {
      setError(analysisError instanceof Error ? analysisError.message : "Analysis stopped unexpectedly.");
    } finally {
      setIsProcessing(false);
    }
  }, [isProcessing, rows]);

  const statusText = useMemo(() => {
    if (isProcessing) return "Processing live";
    if (results.length) return "Report ready";
    if (hasReadyFile) return "CSV validated";
    return "Awaiting upload";
  }, [hasReadyFile, isProcessing, results.length]);

  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[34rem] overflow-hidden">
        <div className="absolute left-[-8rem] top-24 h-56 w-56 rotate-12 rounded-[3rem] border border-signal/22 bg-signal/10 blur-sm" />
        <div className="absolute right-[-5rem] top-10 h-72 w-72 rounded-full border border-ember/20 bg-ember/10 blur-md" />
        <div className="absolute left-1/2 top-16 h-72 w-[38rem] -translate-x-1/2 rounded-full bg-volt/8 blur-3xl" />
      </div>

      <section className="relative mx-auto grid w-full max-w-7xl gap-8 px-4 pb-10 pt-6 sm:px-6 lg:grid-cols-[0.95fr_1.05fr] lg:px-8 lg:pb-16 lg:pt-10">
        <div className="flex min-h-[34rem] flex-col justify-between gap-8 py-3">
          <nav className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-volt text-obsidian shadow-glow">
                <Shield size={22} fill="currentColor" />
              </div>
              <div>
                <p className="font-display text-lg font-semibold text-white">Sentinel AI</p>
                <p className="text-xs uppercase tracking-[0.2em] text-haze/45">Support intelligence</p>
              </div>
            </div>
            <div className="rounded-full border border-white/12 bg-white/[0.055] px-3 py-1.5 text-xs font-semibold text-haze/70">
              {statusText}
            </div>
          </nav>

          <div>
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 rounded-full border border-signal/24 bg-signal/10 px-3 py-1.5 text-xs font-semibold text-emerald-100"
            >
              <Sparkles size={14} />
              CSV to action-ready CX intelligence
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.06 }}
              className="mt-5 max-w-3xl font-display text-5xl font-semibold leading-[0.95] text-white sm:text-6xl lg:text-7xl"
            >
              Sentinel AI
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.12 }}
              className="mt-5 max-w-xl text-lg leading-8 text-haze/72"
            >
              Upload support conversations and turn each row into sentiment, issue type, summary,
              resolution guidance, and escalation decisions.
            </motion.p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { icon: DatabaseZap, label: "CSV ingest", text: "Validates schema and previews rows." },
              { icon: Cpu, label: "Groq analysis", text: "Runs concise support intelligence." },
              { icon: Shield, label: "Action report", text: "Exports CSV or JSON for teams." }
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="rounded-2xl border border-white/10 bg-white/[0.045] p-4">
                  <Icon className="text-volt" size={20} />
                  <p className="mt-3 text-sm font-semibold text-white">{item.label}</p>
                  <p className="mt-1 text-xs leading-5 text-haze/52">{item.text}</p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="relative">
          <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-signal/16 via-white/5 to-ember/14 blur-2xl" />
          <div className="relative rounded-[2rem] border border-white/12 bg-black/24 p-3 shadow-2xl shadow-black/40 backdrop-blur-xl">
            <FileDropzone file={file} isBusy={isProcessing} error={error} onFile={handleFile} onClear={reset} />
          </div>
        </div>
      </section>

      <section className="relative mx-auto grid w-full max-w-7xl gap-5 px-4 pb-14 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 rounded-[1.5rem] border border-white/10 bg-black/24 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-haze/45">Expected schema</p>
            <p className="mt-1 text-sm text-haze/72">
              Include a column named <span className="font-semibold text-volt">conversation</span>. Extra columns are
              preserved for validation context and ignored during analysis.
            </p>
          </div>
          <button
            type="button"
            onClick={reset}
            disabled={isProcessing || (!file && !results.length)}
            className="focus-ring inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-white/12 px-4 text-sm font-semibold text-haze/76 transition hover:border-volt/60 hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
          >
            <RotateCcw size={16} />
            Reset
          </button>
        </div>

        <PreviewPanel rows={rows} fields={fields} warnings={warnings} isBusy={isProcessing} onAnalyze={analyzeRows} />
        <ProgressPanel total={rows.length} completed={completed} isBusy={isProcessing} />
        <MetricsStrip results={results} />
        <ResultsPanel results={results} />
      </section>
    </main>
  );
}
