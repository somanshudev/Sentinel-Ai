# Sentinel AI

Sentinel AI is a Vercel-ready web app for analyzing customer support conversations from CSV files. Users upload a CSV, the app reads the `conversation` column, sends rows to Groq through a server API route, and returns sentiment, issue type, summary, three resolution recommendations, and an escalation decision.

## Features

- Drag-and-drop CSV upload with click-to-browse fallback
- Required `conversation` column validation
- Empty file, wrong file type, missing column, and oversized file messages
- File preview before analysis
- Batched row processing with live progress
- Metrics for total rows, escalations, neutral items, and confidence
- Searchable and sortable results
- Download enriched results as CSV or JSON
- Vercel-compatible API route at `app/api/analyze/route.ts`

## Local setup

1. Install Node dependencies:

   ```bash
   npm install
   ```

2. Create a local environment file:

   ```bash
   cp .env.template .env.local
   ```

3. Add your Groq API key:

   ```text
   GROQ_API_KEY=gsk_your_key_here
   ```

4. Run the app:

   ```bash
   npm run dev
   ```

5. Open `http://localhost:3000`.

## CSV schema

The CSV must include a column named exactly:

```csv
conversation
```

Additional columns are allowed. The app analyzes only `conversation`.

Example:

```csv
customer_id,conversation,channel
C-1042,"I have contacted support three times and my replacement still has not shipped.",chat
C-2088,"The agent helped me change my billing address quickly.",email
```

## Deploy to Vercel

1. Push the repo to GitHub.
2. Import the project in Vercel.
3. Add `GROQ_API_KEY` in Vercel Project Settings -> Environment Variables.
4. Deploy.

Vercel will detect the Next.js app automatically.

## Existing Python CLI

The original Python flow is still present under `src/`. It reads `data/calls.csv`, analyzes rows with Groq, and writes text output to `output/results.txt`.

```bash
python3 -m pip install -r requirements.txt
python3 src/main.py
```
