# Michael Ventura — Dynamic Professional Profile POC

React + TypeScript application driven by the master JSON file. The JSON remains the single source of truth; the UI does not rewrite, enrich, or infer profile facts.

## Features

- Hash routes: `/#/cv/en/solution-architect`, `/#/cv/fr/data-engineer`, etc.
- Profile and language are independent route parameters.
- `/preview/en` opens the 15-profile publication audit. Change the language segment to audit another language.
- Publication rules are applied from the JSON: approved claims only, documented experience, documented education/certificates, CV-evidenced tools, and no inferred achievements.
- Empty sections are not rendered. Unapproved or incomplete profiles are blocked from public display and PDF export; the preview shows why.
- Dedicated ATS PDF generation with `@react-pdf/renderer`. The PDF is a semantic, selectable-text A4 document and is independent of the visual web-page layout. It does not use `window.print()`.
- Responsive public profile page and GitHub Pages deployment workflow.

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Master data

The application reads `public/data/data_context.json`. Treat it as read-only at runtime. Add or correct facts in the master JSON first, then rerun the profile audit. Do not populate missing profile associations or achievements in React code.

## PDF library

`@react-pdf/renderer` is included in `package.json`. `src/components/ATSResumePdf.tsx` owns the ATS template; `src/components/TopBar.tsx` exposes its `PDFDownloadLink`. Add all PDF layout changes there, not to the visual page CSS.

## Publication gate

The audit deliberately blocks content when profile status is not eligible, translations are not approved, required profile evidence is missing, or JSON references are broken. French and Portuguese translations remain blocked until their `translation_metadata` and `settings.translation_status` are explicitly marked `approved` in the master JSON after editorial review. This prevents draft translations from appearing publicly.
