import Papa from "papaparse";
import type { AnalysisResult, CsvRow } from "@/lib/types";

export const MAX_ROWS = 1000;
export const MAX_FILE_SIZE_MB = 8;

type ParseOutcome = {
  rows: CsvRow[];
  fields: string[];
  warnings: string[];
};

export function parseConversationCsv(file: File): Promise<ParseOutcome> {
  return new Promise((resolve, reject) => {
    if (!file.name.toLowerCase().endsWith(".csv")) {
      reject(new Error("Upload a CSV file. Sentinel AI expects a .csv export with a conversation column."));
      return;
    }

    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      reject(
        new Error(
          `This file is larger than ${MAX_FILE_SIZE_MB} MB. Split it into smaller CSVs for reliable in-browser processing.`
        )
      );
      return;
    }

    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: "greedy",
      transformHeader: (header) => header.trim(),
      worker: false,
      complete: (result) => {
        const fields = result.meta.fields?.filter(Boolean) ?? [];
        const warnings = result.errors
          .slice(0, 3)
          .map((error) => `Row ${error.row ?? "unknown"}: ${error.message}`);

        if (!fields.length || result.data.length === 0) {
          reject(new Error("The CSV is empty. Add at least one row with a conversation value."));
          return;
        }

        if (!fields.includes("conversation")) {
          reject(new Error("Missing required column: conversation. Add a column named exactly conversation."));
          return;
        }

        const usableRows = result.data
          .map((row, index) => ({
            rowNumber: index + 2,
            conversation: String(row.conversation ?? "").trim(),
            source: Object.fromEntries(
              Object.entries(row).map(([key, value]) => [key, String(value ?? "")])
            )
          }))
          .filter((row) => row.conversation.length > 0);

        if (!usableRows.length) {
          reject(new Error("No usable conversations were found. The conversation column is present but empty."));
          return;
        }

        const truncated = usableRows.length > MAX_ROWS;
        resolve({
          rows: usableRows.slice(0, MAX_ROWS),
          fields,
          warnings: truncated
            ? [
                ...warnings,
                `Loaded the first ${MAX_ROWS.toLocaleString()} conversations to stay within browser and API limits.`
              ]
            : warnings
        });
      },
      error: (error) => reject(new Error(error.message))
    });
  });
}

export function resultsToCsv(results: AnalysisResult[]) {
  return Papa.unparse(
    results.map((result) => ({
      rowNumber: result.rowNumber,
      conversation: result.conversation,
      sentiment: result.sentiment,
      issueType: result.issueType,
      summary: result.summary,
      recommendation1: result.recommendations[0],
      recommendation2: result.recommendations[1],
      recommendation3: result.recommendations[2],
      action: result.action,
      confidence: result.confidence,
      error: result.error ?? ""
    }))
  );
}

export function downloadText(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export function sampleCsv() {
  return Papa.unparse([
    {
      customer_id: "C-1042",
      conversation:
        "I have contacted support three times and my replacement still has not shipped. I need this fixed today.",
      channel: "chat"
    },
    {
      customer_id: "C-2088",
      conversation:
        "The agent helped me change my billing address quickly. Everything is working now, thank you.",
      channel: "email"
    }
  ]);
}
