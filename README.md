# Finflow — Personal Finance Dashboard

A personal finance dashboard that parses bank CSV exports and visualizes spending patterns.

## Features
- CSV upload with drag-and-drop (works with most Nigerian bank exports)
- Auto-categorization of transactions
- Spending by category (donut chart)
- Spending over time (line chart)
- Searchable transactions table
- Budget tracker with visual progress bars

## Tech Stack
- React 18
- Recharts
- 100% client-side (no backend needed)

---

## Local Development

```bash
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000)

---

## Deploy to Vercel (5 minutes)

### Option A — Vercel CLI (recommended)

```bash
# 1. Install Vercel CLI
npm install -g vercel

# 2. Build the app
npm run build

# 3. Deploy
vercel

# Follow the prompts — choose defaults for everything.
# Your live URL will appear at the end.
```

### Option B — GitHub + Vercel Dashboard

1. Push this project to a GitHub repo:
   ```bash
   git init
   git add .
   git commit -m "Initial commit — Finflow finance dashboard"
   git remote add origin https://github.com/YOUR_USERNAME/finflow.git
   git push -u origin main
   ```

2. Go to [vercel.com](https://vercel.com) → **Add New Project**
3. Import your GitHub repo
4. Leave all settings as default — Vercel auto-detects React
5. Click **Deploy** → get your live URL in ~60 seconds

---

## Folder Structure

```
finflow/
├── public/
│   └── index.html
├── src/
│   ├── App.js       ← main component (all logic + UI)
│   ├── App.css      ← all styles
│   └── index.js     ← React entry point
├── package.json
└── README.md
```

## Adding to Your Portfolio

Once deployed, add this to your portfolio/CV:
- **Live demo link** (Vercel URL)
- **GitHub repo link**
- Mention: React, Recharts, CSV parsing, data visualization
