import { NextResponse } from "next/server";
import type { Action, AnalysisResult, AnalyzeRequestItem, Sentiment } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const MODEL = "llama-3.1-8b-instant";
const MAX_BATCH_SIZE = 12;

type ModelPayload = {
  sentiment?: string;
  issueType?: string;
  summary?: string;
  recommendations?: string[];
  confidence?: number;
};

function normalizeSentiment(value: unknown): Sentiment {
  const text = String(value ?? "Neutral").toLowerCase();
  if (text.includes("positive")) return "Positive";
  if (text.includes("negative")) return "Negative";
  if (text.includes("mixed")) return "Mixed";
  return "Neutral";
}

function actionFor(sentiment: Sentiment, issueType: string, summary: string): Action {
  const riskText = `${issueType} ${summary}`.toLowerCase();
  if (
    sentiment === "Negative" ||
    sentiment === "Mixed" ||
    riskText.includes("refund") ||
    riskText.includes("legal") ||
    riskText.includes("cancel") ||
    riskText.includes("urgent")
  ) {
    return "Escalate";
  }

  return "No action needed";
}

function parseJson(content: string): ModelPayload {
  const trimmed = content.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i)?.[1];
  const candidate = fenced ?? trimmed.match(/\{[\s\S]*\}/)?.[0] ?? trimmed;
  return JSON.parse(candidate) as ModelPayload;
}

async function analyzeOne(item: AnalyzeRequestItem, apiKey: string): Promise<AnalysisResult> {
  const prompt = `Analyze this customer support conversation. Return only valid JSON with these keys:
sentiment: one of Positive, Negative, Neutral, Mixed
issueType: short label
summary: one sentence, under 28 words
recommendations: exactly 3 concrete ways to satisfy the customer
confidence: number from 0 to 1

Conversation:
${item.conversation}`;

  const response = await fetch(GROQ_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [{ role: "user", content: prompt }],
      temperature: 0.25,
      max_tokens: 520,
      response_format: { type: "json_object" }
    })
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Groq request failed (${response.status}): ${body.slice(0, 180)}`);
  }

  const json = await response.json();
  const content = json?.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error("Groq returned an empty analysis.");
  }

  const parsed = parseJson(content);
  const sentiment = normalizeSentiment(parsed.sentiment);
  const issueType = String(parsed.issueType ?? "General support").trim() || "General support";
  const summary =
    String(parsed.summary ?? "The customer needs support follow-up.").trim() ||
    "The customer needs support follow-up.";
  const recommendations = (parsed.recommendations ?? [])
    .map((item) => String(item).trim())
    .filter(Boolean)
    .slice(0, 3);

  while (recommendations.length < 3) {
    recommendations.push("Follow up with a clear next step and confirm the customer is satisfied.");
  }

  return {
    rowNumber: item.rowNumber,
    conversation: item.conversation,
    sentiment,
    issueType,
    summary,
    recommendations: recommendations as [string, string, string],
    action: actionFor(sentiment, issueType, summary),
    confidence: Math.max(0, Math.min(1, Number(parsed.confidence ?? 0.72)))
  };
}

export async function POST(request: Request) {
  const apiKey = process.env.GROQ_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: "GROQ_API_KEY is not configured. Add it to .env.local locally and to Vercel environment variables." },
      { status: 500 }
    );
  }

  let body: { conversations?: AnalyzeRequestItem[] };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request." }, { status: 400 });
  }

  const conversations = body.conversations ?? [];

  if (!Array.isArray(conversations) || conversations.length === 0) {
    return NextResponse.json({ error: "Send at least one conversation to analyze." }, { status: 400 });
  }

  if (conversations.length > MAX_BATCH_SIZE) {
    return NextResponse.json(
      { error: `Analyze up to ${MAX_BATCH_SIZE} conversations per request.` },
      { status: 413 }
    );
  }

  const results: AnalysisResult[] = [];

  for (const item of conversations) {
    try {
      const conversation = String(item.conversation ?? "").trim();
      if (!conversation) {
        throw new Error("Conversation is empty.");
      }

      results.push(
        await analyzeOne(
          {
            rowNumber: Number(item.rowNumber),
            conversation
          },
          apiKey
        )
      );
    } catch (error) {
      results.push({
        rowNumber: Number(item.rowNumber),
        conversation: String(item.conversation ?? ""),
        sentiment: "Neutral",
        issueType: "Analysis unavailable",
        summary: "This row could not be analyzed.",
        recommendations: [
          "Review this conversation manually.",
          "Retry analysis after checking API availability.",
          "Confirm the row contains a complete support conversation."
        ],
        action: "No action needed",
        confidence: 0,
        error: error instanceof Error ? error.message : "Unknown analysis error."
      });
    }
  }

  return NextResponse.json({ results });
}
