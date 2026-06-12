"use client";

import { motion } from "framer-motion";
import { ArrowDownUp, Download, FileJson, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { downloadText, resultsToCsv } from "@/lib/csv";
import type { AnalysisResult, SortKey } from "@/lib/types";

type ResultsPanelProps = {
  results: AnalysisResult[];
};

const sentimentStyles: Record<string, string> = {
  Positive: "border-signal/30 bg-signal/12 text-emerald-100",
  Negative: "border-ember/40 bg-ember/14 text-orange-100",
  Neutral: "border-white/14 bg-white/8 text-haze/76",
  Mixed: "border-volt/35 bg-volt/12 text-lime-100"
};

export function ResultsPanel({ results }: ResultsPanelProps) {
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("rowNumber");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  const visibleResults = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const filtered = normalizedQuery
      ? results.filter((result) =>
          [
            result.conversation,
            result.sentiment,
            result.issueType,
            result.summary,
            result.action,
            ...result.recommendations
          ]
            .join(" ")
            .toLowerCase()
            .includes(normalizedQuery)
        )
      : results;

    return [...filtered].sort((a, b) => {
      const first = a[sortKey];
      const second = b[sortKey];
      const modifier = sortDirection === "asc" ? 1 : -1;

      if (typeof first === "number" && typeof second === "number") {
        return (first - second) * modifier;
      }

      return String(first).localeCompare(String(second)) * modifier;
    });
  }, [query, results, sortDirection, sortKey]);

  if (!results.length) return null;

  const setSort = (key: SortKey) => {
    if (key === sortKey) {
      setSortDirection((current) => (current === "asc" ? "desc" : "asc"));
      return;
    }

    setSortKey(key);
    setSortDirection("asc");
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-[1.5rem] border border-white/12 bg-[#0d0f0f]/86 p-5 shadow-2xl shadow-black/30"
    >
      <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-volt">Action report</p>
          <h2 className="mt-2 font-display text-2xl font-semibold text-white">Analyzed conversations</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-haze/62">
            Search, sort, inspect recommended recovery paths, then export the enriched dataset for your workflow.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="focus-within:border-signal/60 flex min-h-11 items-center gap-2 rounded-full border border-white/12 bg-white/[0.055] px-4 transition">
            <Search size={16} className="text-haze/45" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search results"
              className="w-full bg-transparent text-sm text-white outline-none placeholder:text-haze/38 sm:w-56"
            />
          </label>

          <button
            type="button"
            onClick={() => downloadText("sentinel-ai-results.csv", resultsToCsv(results), "text/csv;charset=utf-8")}
            className="focus-ring inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/12 bg-white/[0.065] px-4 text-sm font-semibold text-white transition hover:border-volt/60"
          >
            <Download size={16} />
            CSV
          </button>
          <button
            type="button"
            onClick={() =>
              downloadText(
                "sentinel-ai-results.json",
                JSON.stringify(results, null, 2),
                "application/json;charset=utf-8"
              )
            }
            className="focus-ring inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-volt px-4 text-sm font-bold text-obsidian transition hover:scale-[1.02]"
          >
            <FileJson size={16} />
            JSON
          </button>
        </div>
      </div>

      <div className="mt-5 hidden overflow-hidden rounded-2xl border border-white/10 xl:block">
        <div className="max-h-[42rem] overflow-auto no-scrollbar">
          <table className="w-full min-w-[1120px] text-left text-sm">
            <thead className="sticky top-0 z-10 bg-[#171915]/95 text-xs uppercase tracking-[0.15em] text-haze/48 backdrop-blur">
              <tr>
                {[
                  ["rowNumber", "Row"],
                  ["sentiment", "Sentiment"],
                  ["issueType", "Issue"],
                  ["summary", "Summary"],
                  ["action", "Action"],
                  ["confidence", "Confidence"]
                ].map(([key, label]) => (
                  <th key={key} className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => setSort(key as SortKey)}
                      className="focus-ring inline-flex items-center gap-2 rounded-md text-left transition hover:text-white"
                    >
                      {label}
                      <ArrowDownUp size={13} />
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              {visibleResults.map((result) => (
                <tr key={result.rowNumber} className="bg-black/12 align-top transition hover:bg-white/[0.045]">
                  <td className="px-4 py-4 font-mono text-xs text-haze/46">{result.rowNumber}</td>
                  <td className="px-4 py-4">
                    <span
                      className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${
                        sentimentStyles[result.sentiment]
                      }`}
                    >
                      {result.sentiment}
                    </span>
                  </td>
                  <td className="px-4 py-4 font-semibold text-white">{result.issueType}</td>
                  <td className="max-w-sm px-4 py-4 text-haze/72">{result.summary}</td>
                  <td className="px-4 py-4">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                        result.action === "Escalate"
                          ? "bg-ember text-obsidian"
                          : "bg-signal/18 text-emerald-100"
                      }`}
                    >
                      {result.action}
                    </span>
                    {result.error ? <p className="mt-2 max-w-xs text-xs text-amber-100">{result.error}</p> : null}
                  </td>
                  <td className="px-4 py-4 text-haze/72">{Math.round(result.confidence * 100)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-5 grid gap-4 xl:hidden">
        {visibleResults.map((result) => (
          <article key={result.rowNumber} className="rounded-2xl border border-white/10 bg-white/[0.045] p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="font-mono text-xs text-haze/45">Row {result.rowNumber}</span>
              <span
                className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                  sentimentStyles[result.sentiment]
                }`}
              >
                {result.sentiment}
              </span>
            </div>
            <h3 className="mt-3 font-display text-xl font-semibold text-white">{result.issueType}</h3>
            <p className="mt-2 text-sm leading-6 text-haze/70">{result.summary}</p>
            <div className="mt-4 space-y-2">
              {result.recommendations.map((recommendation, index) => (
                <p key={`${result.rowNumber}-${index}`} className="rounded-xl bg-black/22 px-3 py-2 text-sm text-haze/74">
                  {index + 1}. {recommendation}
                </p>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  result.action === "Escalate" ? "bg-ember text-obsidian" : "bg-signal/18 text-emerald-100"
                }`}
              >
                {result.action}
              </span>
              <span className="text-xs text-haze/50">Confidence {Math.round(result.confidence * 100)}%</span>
            </div>
            {result.error ? <p className="mt-3 text-xs text-amber-100">{result.error}</p> : null}
          </article>
        ))}
      </div>

      {!visibleResults.length ? (
        <div className="mt-5 rounded-2xl border border-white/10 bg-black/20 px-4 py-8 text-center text-sm text-haze/58">
          No results match your search.
        </div>
      ) : null}
    </motion.section>
  );
}
