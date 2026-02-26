# ⬡ DATACORE AI
### Senior BI Automation Agent — Powered by Claude

Upload any CSV or JSON file and get instant senior-level data analysis: quality audit, statistics, correlations, anomaly detection, deep insights, and strategic recommendations.

---

## 🚀 Quick Start (Local)

### 1. Install dependencies
```bash
npm install
```

### 2. Add your Anthropic API key
```bash
cp .env.example .env.local
```
Open `.env.local` and replace `your_api_key_here` with your key from [console.anthropic.com](https://console.anthropic.com/settings/keys)

### 3. Run the dev server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) — done.

---

## ☁️ Deploy to Vercel (Free, 2 minutes)

### Option A — Via GitHub (recommended)
1. Push this folder to a GitHub repo
2. Go to [vercel.com](https://vercel.com) → **New Project** → import your repo
3. In **Environment Variables**, add:
   - Key: `ANTHROPIC_API_KEY`
   - Value: your API key
4. Click **Deploy** — you get a live public URL

### Option B — Via Vercel CLI
```bash
npm install -g vercel
vercel
```
When prompted, add your `ANTHROPIC_API_KEY` as an environment variable.

---

## 📁 Project Structure

```
datacore-ai/
├── app/
│   ├── api/
│   │   └── analyze/
│   │       └── route.js      ← Secure API route (API key lives here)
│   ├── components/
│   │   └── MarkdownRenderer.jsx
│   ├── globals.css
│   ├── layout.jsx
│   └── page.jsx              ← Main UI
├── .env.example              ← Copy to .env.local and add your key
├── .gitignore
├── next.config.js
└── package.json
```

---

## ✨ Features

- **Auto-analysis on upload** — full pipeline fires immediately
- **Data Quality Audit** — shape, types, nulls, duplicates, outliers
- **Statistical Analysis** — descriptive stats, correlations, distributions
- **Anomaly Detection** — outliers, spikes, risk indicators
- **Deep Insights** — What / Why / Why it matters / What to do
- **Strategic Recommendations** — actionable, prioritized
- **Multi-turn chat** — full conversation context preserved
- **Quick Commands** — Executive summary, Code only, Be technical, etc.
- **Data Preview** — scrollable table of raw data
- **Secure** — API key never exposed to the browser

---

## 🔑 Getting an Anthropic API Key

1. Go to [console.anthropic.com](https://console.anthropic.com)
2. Sign up / log in
3. Navigate to **Settings → API Keys**
4. Click **Create Key**
5. Copy and paste into your `.env.local`

---

## 💡 Usage Tips

| Command | What it does |
|---|---|
| Upload CSV/JSON | Triggers full auto-analysis |
| "Executive summary" | Decisions only, no technical detail |
| "Be technical" | Formulas, statistical tests, assumptions |
| "Code only" | Production-ready Python/pandas code |
| "Automate this" | Reusable function template |
| "Find anomalies" | Focus on outliers and risk signals |
| "Segment analysis" | Breakdown by categories |
| "Predict trends" | Forecasting and trend modeling |
