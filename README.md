# Job Tracker Dashboard

A modern, interactive job application tracking dashboard built with React + Vite, Tailwind CSS, and Recharts. Features a glassmorphism UI, real-time Google Sheets data sync, and smart analytics.

---

## Features

- **Dual mode** — Full-Time (Analyst/Consulting) and Part-Time (Service/Casual) dashboards
- **KPI cards** — Total, Interviews, Offers, Rejections, Conversion Rate
- **Pipeline funnel** — Visual drop-off across application stages
- **Time series chart** — Applications filed over time
- **Success analytics** — Conversion rates by Country, Source, Tier/Job Type
- **Smart insights** — Rule-based tips (best source, referral uplift, country performance)
- **Sortable/filterable table** — With pagination, search, and CSV export
- **Deadline calendar** — Colour-coded by urgency (red ≤3 days, yellow ≤7 days)
- **Alert banners** — Auto-surfaces rows with imminent deadlines
- **Quick-add form** — Add entries locally before syncing to Google Sheets
- **Auto-refresh** — Polls Google Sheets every 30 seconds
- **Dark/light theme** — Glassmorphism design in both modes

---

## 1. Connect Google Sheets

### Step 1 — Create your spreadsheet

Create a Google Sheet with **two tabs** named exactly:
- `FullTime`
- `PartTime`

**FullTime columns** (row 1 = header):
```
id | company_name | role | company_tier | location_city | location_country | visa_required | visa_sponsorship | application_date | status | salary_range | recruiter_name | referral | job_source | job_link | deadline | tech_stack_required | notes
```

**PartTime columns:**
```
id | company_name | role | job_type | location_city | location_country | hourly_wage | shift_type | application_date | status | walk_in | recruiter_name | job_source | job_link | deadline | immediate_availability | notes
```

### Step 2 — Share the sheet

- Click **Share → Anyone with the link → Viewer**

### Step 3 — Get the Sheet ID

Copy your Sheet ID from the URL:
```
https://docs.google.com/spreadsheets/d/YOUR_SHEET_ID/edit
```

### Step 4 — Paste it into the config

Open `src/config/dataSource.js` and replace:
```js
export const SHEET_ID = 'YOUR_SHEET_ID';
```
with your actual ID. The app will switch from demo data to live data automatically.

---

## 2. Run locally

```bash
# Install dependencies
npm install

# Start dev server (http://localhost:3000)
npm run dev

# Production build
npm run build

# Preview production build
npm run preview
```

**Requirements:** Node.js 18+

---

## 3. Deploy

### Netlify (recommended)
```bash
npm run build
# Drag the dist/ folder to netlify.com/drop
```
Or connect your GitHub repo in Netlify and set:
- Build command: `npm run build`
- Publish directory: `dist`

### Vercel
```bash
npm install -g vercel
vercel
```
Follow the prompts — Vercel auto-detects Vite.

### GitHub Pages
```bash
npm install -D gh-pages
# Add to package.json scripts:  "deploy": "gh-pages -d dist"
npm run build && npm run deploy
```

---

## File Structure

```
src/
├── config/
│   └── dataSource.js       ← Google Sheet URL config + refresh interval
├── data/
│   └── mockData.js         ← Sample data (used when no Sheet ID set)
├── hooks/
│   └── useJobData.js       ← Data fetching + auto-refresh hook
├── utils/
│   ├── analytics.js        ← KPIs, funnel, insights, deadline alerts
│   ├── dataParser.js       ← CSV → schema transformer
│   └── exportCSV.js        ← CSV download utility
├── components/
│   ├── Header.jsx           ← Nav bar, mode/theme toggle, search, actions
│   ├── KPICards.jsx         ← 5 animated stat cards
│   ├── FunnelChart.jsx      ← Pipeline drop-off visualisation
│   ├── TimeSeriesChart.jsx  ← Applications over time (area chart)
│   ├── SuccessAnalytics.jsx ← Conversion by country/source/tier
│   ├── TableView.jsx        ← Sortable, filterable, paginated table
│   ├── CalendarView.jsx     ← Monthly deadline calendar
│   ├── AlertSystem.jsx      ← Urgent deadline banners
│   ├── SmartInsights.jsx    ← Rule-based analytics cards
│   └── QuickAddForm.jsx     ← Modal form to add entries locally
├── App.jsx                  ← Root layout, section wiring
├── main.jsx                 ← React entry point
└── index.css                ← Tailwind + glassmorphism utilities
```

---

## Customisation

| What | Where |
|---|---|
| Change refresh interval | `src/config/dataSource.js` → `REFRESH_INTERVAL` |
| Add a new status stage | `src/utils/analytics.js` → `FULL_TIME_STAGES` / `PART_TIME_STAGES` |
| Change accent colours | `src/components/KPICards.jsx` → `CARDS` array |
| Add insight rules | `src/utils/analytics.js` → `computeInsights()` |
