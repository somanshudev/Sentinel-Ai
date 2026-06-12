export type Sentiment = "Positive" | "Negative" | "Neutral" | "Mixed";
export type Action = "Escalate" | "No action needed";

export type CsvRow = {
  rowNumber: number;
  conversation: string;
  source: Record<string, string>;
};

export type AnalysisResult = {
  rowNumber: number;
  conversation: string;
  sentiment: Sentiment;
  issueType: string;
  summary: string;
  recommendations: [string, string, string];
  action: Action;
  confidence: number;
  error?: string;
};

export type AnalyzeRequestItem = {
  rowNumber: number;
  conversation: string;
};

export type SortKey =
  | "rowNumber"
  | "sentiment"
  | "issueType"
  | "action"
  | "confidence";
