"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Download, FileSpreadsheet, UploadCloud, X } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { downloadText, sampleCsv } from "@/lib/csv";

type FileDropzoneProps = {
  file: File | null;
  isBusy: boolean;
  error?: string;
  onFile: (file: File) => void;
  onClear: () => void;
};

export function FileDropzone({ file, isBusy, error, onFile, onClear }: FileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const pickFile = useCallback(
    (candidate?: File) => {
      if (candidate) onFile(candidate);
    },
    [onFile]
  );

  return (
    <div className="space-y-4">
      <motion.button
        type="button"
        disabled={isBusy}
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragging(false);
          pickFile(event.dataTransfer.files[0]);
        }}
        whileHover={{ y: isBusy ? 0 : -2 }}
        className={`focus-ring group relative min-h-[18rem] w-full overflow-hidden rounded-[1.5rem] border p-7 text-left transition ${
          isDragging
            ? "border-volt bg-volt/10 shadow-glow"
            : "border-white/14 bg-white/[0.055] hover:border-signal/60 hover:bg-white/[0.075]"
        } ${isBusy ? "cursor-not-allowed opacity-70" : "cursor-pointer"}`}
      >
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-volt/80 to-transparent" />
        <div className="absolute -right-16 -top-16 h-44 w-44 rounded-full bg-signal/20 blur-3xl transition group-hover:bg-signal/30" />
        <div className="absolute -bottom-20 left-12 h-48 w-48 rounded-full bg-ember/20 blur-3xl" />

        <input
          ref={inputRef}
          type="file"
          accept=".csv,text/csv"
          className="hidden"
          onChange={(event) => pickFile(event.target.files?.[0])}
        />

        <div className="relative flex h-full flex-col justify-between gap-8">
          <div className="flex items-start justify-between gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-volt text-obsidian shadow-glow">
              <UploadCloud size={25} />
            </div>
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                downloadText("sentinel-ai-sample.csv", sampleCsv(), "text/csv;charset=utf-8");
              }}
              className="focus-ring inline-flex items-center gap-2 rounded-full border border-white/12 bg-black/20 px-3 py-2 text-xs font-semibold text-haze/80 transition hover:border-volt/70 hover:text-white"
            >
              <Download size={14} />
              Sample CSV
            </button>
          </div>

          <div>
            <p className="font-display text-3xl font-semibold text-white sm:text-4xl">
              Drop your support CSV here
            </p>
            <p className="mt-3 max-w-xl text-sm leading-6 text-haze/68">
              Sentinel AI reads the <span className="font-semibold text-volt">conversation</span> column,
              analyzes each row, and returns sentiment, issue type, a concise summary, resolution options, and
              escalation guidance.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-haze/60">
            <span className="rounded-full border border-white/10 bg-black/20 px-3 py-1.5">Required: conversation</span>
            <span className="rounded-full border border-white/10 bg-black/20 px-3 py-1.5">CSV only</span>
            <span className="rounded-full border border-white/10 bg-black/20 px-3 py-1.5">Up to practical browser limits</span>
          </div>
        </div>
      </motion.button>

      <AnimatePresence>
        {file ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="flex items-center justify-between gap-4 rounded-2xl border border-white/12 bg-black/24 px-4 py-3"
          >
            <div className="flex min-w-0 items-center gap-3">
              <FileSpreadsheet className="shrink-0 text-signal" size={20} />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-white">{file.name}</p>
                <p className="text-xs text-haze/55">{(file.size / 1024).toFixed(1)} KB</p>
              </div>
            </div>
            <button
              type="button"
              disabled={isBusy}
              onClick={onClear}
              className="focus-ring rounded-full p-2 text-haze/60 transition hover:bg-white/10 hover:text-white disabled:opacity-40"
              aria-label="Remove file"
            >
              <X size={18} />
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {error ? (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="rounded-2xl border border-ember/40 bg-ember/10 px-4 py-3 text-sm text-orange-100"
          >
            {error}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
