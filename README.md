# Michael Ventura Professional Profile

A multilingual, data-driven professional profile and resume application built with React, TypeScript, and Vite. It presents role-specific profiles, selected projects and GitHub repositories, experience, expertise, education, and downloadable ATS-oriented PDF resumes. A publication audit explains which profile content meets the configured publication rules.

## Contents

- [Features](#features)
- [Requirements and local setup](#requirements-and-local-setup)
- [Commands](#commands)
- [Routes](#routes)
- [Application structure](#application-structure)
- [Professional data](#professional-data)
- [Publication rules](#publication-rules)
- [Contact form setup](#contact-form-setup)
- [GitHub Pages deployment](#github-pages-deployment)
- [Troubleshooting](#troubleshooting)

## Features

- English, Spanish, French, and Portuguese interface and content support.
- Multiple role profiles selected independently from the current language.
- Profile-specific experience and content sections, with empty sections omitted.
- Project and GitHub repository highlights with a searchable full catalog.
- Internal publication audit for all non-deprecated profiles.
- ATS-oriented PDF generation with selectable text.
- Optional contact form using a Google Apps Script web app.
- Optional Google Analytics 4 tracking for profile, audit, and portfolio route views.
- GitHub Actions workflow that builds and deploys the site to GitHub Pages.

## Requirements and local setup

- Node.js 22 is used in the GitHub Actions deployment workflow. Use a current supported Node.js release locally.
- npm, included with Node.js.

Clone the repository, change into its directory, and install dependencies:

```bash
git clone https://github.com/USERNAME/REPOSITORY.git
cd REPOSITORY
npm install
```

Start the local development server:

```bash
npm run dev
```

Vite prints the local URL, usually `http://localhost:5173`. Routes use a URL hash, so they work on GitHub Pages without server-side rewrite rules.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server. |
| `npm run build` | Run TypeScript project checks and create the production site in `dist/`. |
| `npm run preview` | Serve the generated `dist/` build locally. Run after `npm run build`. |

`dist/` is generated output and is ignored by Git. The site is deployed from the GitHub Actions artifact, not by committing `dist/`.

## Routes

All routes below are hash routes. Replace `LANG` with `en`, `es`, `fr`, or `pt` and `PROFILE_ID` with a profile ID from the data file.

| Route | Purpose |
| --- | --- |
| `/#/cv/LANG/PROFILE_ID` | Show a profile in the selected language. |
| `/#/cv/en/solution-architect` | Default profile route. |
| `/#/preview/LANG` | Internal audit and preview for all profiles in a language. |
| `/#/preview/LANG/PROFILE_ID` | Open the audit with a specific profile selected. |
| `/#/portfolio/LANG/PROFILE_ID` | Search the project and GitHub repository catalog for a profile. |
| `/#/repositories/LANG/PROFILE_ID` | Alias for the portfolio catalog. |

Unknown profile IDs and unsupported languages resolve to the configured default profile or language and show a notice where applicable. Deprecated profiles are excluded from the profile selector.

### Direct English profile links

- [Solutions Architect](https://michaelventura01.github.io/PROFILE_CV/#/cv/en/solution-architect)
- [Data Engineer](https://michaelventura01.github.io/PROFILE_CV/#/cv/en/data-engineer)
- [Software Engineer](https://michaelventura01.github.io/PROFILE_CV/#/cv/en/software-engineer)
- [Data Architect](https://michaelventura01.github.io/PROFILE_CV/#/cv/en/data-architect)
- [Data Warehouse Engineer](https://michaelventura01.github.io/PROFILE_CV/#/cv/en/data-warehouse-engineer)
- [BI / Analytics Engineer](https://michaelventura01.github.io/PROFILE_CV/#/cv/en/bi-analytics-engineer)
- [Backend Engineer](https://michaelventura01.github.io/PROFILE_CV/#/cv/en/backend-engineer)
- [Full Stack Engineer](https://michaelventura01.github.io/PROFILE_CV/#/cv/en/full-stack-engineer)
- [Data Quality Engineer](https://michaelventura01.github.io/PROFILE_CV/#/cv/en/data-quality-engineer)
- [Cloud Data Engineer](https://michaelventura01.github.io/PROFILE_CV/#/cv/en/cloud-data-engineer)
- [Database Engineer](https://michaelventura01.github.io/PROFILE_CV/#/cv/en/database-engineer)
- [Data Scientist](https://michaelventura01.github.io/PROFILE_CV/#/cv/en/data-scientist)
- [AI / Machine Learning Engineer](https://michaelventura01.github.io/PROFILE_CV/#/cv/en/ai-ml-engineer)
- [AI Data Engineer](https://michaelventura01.github.io/PROFILE_CV/#/cv/en/ai-data-engineer)
- [Technical Instructor](https://michaelventura01.github.io/PROFILE_CV/#/cv/en/technical-instructor)

## Application structure

```text
src/
  App.tsx                         Routes and main profile page
  main.tsx                        React entry point
  types.ts                        TypeScript data types
  components/
    TopBar.tsx                    Profile, language, section, audit, and PDF controls
    ResumeSections.tsx            Experience, portfolio, expertise, education, languages
    RepositoryShowcase.tsx        Project/repository highlights
    RepositoryCatalogPage.tsx     Searchable portfolio catalog
    ProfilePreview.tsx            Internal profile audit and content preview
    ATSResumePdf.tsx              PDF document layout
    ContactModal.tsx              Multilingual contact form
  services/
    contextService.ts             Loads and checks the professional JSON structure
    profileService.ts             Resolves profiles and linked records
    publicationService.ts         Filters content and creates audit diagnostics
    localization.ts               Content localization and interface labels
    repositoryService.ts          Repository ranking and labels
    contactService.ts             Contact form validation and submission
  styles/                         Global and contact form styles
public/
  data/                           Professional data, schema, and repository export
  images/                         Static images
google-apps-script/Code.gs        Optional contact form endpoint
.github/workflows/deploy.yml      GitHub Pages build and deployment
```

### Main runtime flow

1. `App.tsx` reads route parameters and calls `loadContext()`.
2. `contextService.ts` fetches `public/data/data_context.json` using Vite's base URL and checks that required top-level arrays exist.
3. `profileService.ts` resolves the requested profile and follows its ID lists to experiences, projects, tools, education, courses, and languages.
4. `publicationService.ts` filters content for the public page and determines profile eligibility. The internal preview uses linked records directly so the audit can show pending content and warnings.
5. Components render the page, catalog, audit, and PDF using localized labels and available content translations.

## Professional data

### Primary runtime file

`public/data/data_context.json` is the single source of professional facts used by the browser. It contains person details, settings, profiles, experiences, projects, tools, education, courses and certificates, translations, and the GitHub repository catalog embedded in the JSON.

Other files in `public/data/` include:

- `data_context.schema.json`: JSON Schema reference for the context structure.
- `data_context.runtime.json`: a separate runtime/export file that the current app does not fetch.
- `github_repositories.json`: a repository export that is not fetched independently by the current app; the app uses `github_repositories` inside `data_context.json`.

Update the primary context JSON when changing profile facts. Do not add or infer employment, achievements, metrics, project evidence, or profile associations in React code. Keep IDs in each profile's `*_ids` lists aligned with the corresponding record IDs.

Important data areas:

- `settings.default_language`, `settings.supported_languages`, and `settings.translation_status` control language availability and publication checks.
- `profiles` define profile IDs, localized labels and summaries, publication status, and linked record IDs.
- `experiences` describe work history and evidence/confidence state.
- `projects` contain project descriptions, profile links, evidence fields, and display approval status.
- `tools`, `education`, and `courses_and_certificates` include evidence or confidence used by publication filtering.
- `person.contact` supplies links and the contact recipient displayed by the application.

The browser fetches this file as a static asset. Treat everything inside `public/` as public: do not put credentials, private notes, or information that should not be visible to site visitors in these files.

### Localization behavior

The supported languages are English (`en`), Spanish (`es`), French (`fr`), and Portuguese (`pt`). The language selector changes the route language without changing the selected profile. Content localization generally falls back to English when a requested translation is missing; the publication audit separately reports missing or unapproved translations.

Interface labels are maintained in `src/services/localization.ts`. Data translations belong in `data_context.json`.

## Publication rules

The public profile and PDF use `getPublishableContent()` in `publicationService.ts`. A profile is considered publishable only when the audit has no error-level diagnostics. Current rules include:

- Profile status must be `established` or `derived_specialization`.
- The selected language must be approved by the context settings or translation metadata.
- Required localized profile and content fields must be present.
- Linked experiences must have `confidence: "documented"` and must not have `employment_status: "unverified"`.
- Projects shown in profile highlights must have `publication_status` set to `approved` or `approved_for_publication`.
- Tools must carry accepted evidence such as `CV`, `verified_certificate`, or `approved_for_publication`.
- Education and course/certificate records must have documented confidence.
- Profile links to missing record IDs are reported as broken references.

Project display approval and evidence strength are separate checks. A project can be eligible to display while still producing an evidence-review warning. The audit is an internal review tool; it does not itself approve claims or change source data. Public profile publication restrictions and PDF download restrictions remain active when a profile fails its audit.

The profile's featured portfolio applies the display approval filter. The full `/portfolio/` and `/repositories/` catalog currently receives raw project records and can include projects that the profile highlights exclude. Review that catalog's project visibility before treating the route as publication-gated.

For the latest data review, see [`PROFILE_AUDIT.md`](PROFILE_AUDIT.md). Regenerate or review that report after changing source data; its counts may become stale.

## Contact form setup

The contact form is optional. It sends a POST request to a Google Apps Script web app using the `VITE_CONTACT_ENDPOINT` build-time variable.

### Configure Google Apps Script

1. Open `google-apps-script/Code.gs` in a Google Apps Script project.
2. Set the script property `CONTACT_RECIPIENT` to the email address that should receive messages.
3. Deploy the script as a web app with access configured to accept public site submissions.
4. Copy the deployed URL ending in `/exec`.

The script validates sender address, language, profile ID, subject metadata, and attachment sizes before sending email. Attachments are limited to 8 MB each and 15 MB total. Review the script and its deployment access settings before enabling it for public use.

The browser submits in `no-cors` mode, so it cannot inspect the Apps Script response. A completed browser request does not independently confirm that Gmail delivered the message.

### Local development

Create a local `.env` file in the repository root (it is ignored by Git):

```dotenv
VITE_CONTACT_ENDPOINT=https://script.google.com/macros/s/DEPLOYMENT_ID/exec
```

Restart the dev server after changing environment variables. Do not commit `.env`.

### GitHub Pages build

In the GitHub repository, open **Settings → Secrets and variables → Actions → Variables** and create a repository variable named `VITE_CONTACT_ENDPOINT` with the deployed `/exec` URL. The deployment workflow passes this variable to the Vite build. The URL is included in the client-side bundle, so it is configuration, not a secret.

If the variable is missing or invalid, the rest of the site still builds, but contact form submission will fail.

## GitHub Pages deployment

The workflow at `.github/workflows/deploy.yml` runs on pushes to `main` or `master`, and can also be started manually from the GitHub **Actions** tab. It checks out the repository, installs Node.js 22, runs `npm install` and `npm run build`, uploads `dist/`, and deploys it to GitHub Pages.

### First-time setup

1. Push the repository to GitHub on `main` or `master`.
2. In **Settings → Pages**, set **Build and deployment → Source** to **GitHub Actions**.
3. If the contact form is needed, add the `VITE_CONTACT_ENDPOINT` Actions variable as described above.
4. Open **Actions**, select **Deploy profile site to GitHub Pages**, and wait for the deployment job to succeed.
5. Find the published URL in the workflow deployment environment or **Settings → Pages**.

The Vite configuration uses a relative base path and the app uses hash routes, supporting both root and repository-project Pages URLs. New pushes to either configured branch trigger another deployment.

## Google Analytics 4

Analytics is disabled until a Measurement ID is configured. To enable it:

1. Create a GA4 property and Web data stream for `https://michaelventura01.github.io/PROFILE_CV/` in Google Analytics.
2. Copy the stream's Measurement ID, which starts with `G-`.
3. For local development, put it in `.env` as `VITE_GA_MEASUREMENT_ID=G-XXXXXXXXXX` and restart Vite.
4. For GitHub Pages, add a repository Actions variable named `VITE_GA_MEASUREMENT_ID` with that ID under **Settings → Secrets and variables → Actions → Variables**.
5. Push a commit or rerun **Deploy profile site to GitHub Pages** so the ID is included in the build.
6. Open the site and check Google Analytics **Reports → Realtime**.

The app manually sends one `page_view` for each React Router location, including profile, audit, and portfolio routes. To avoid duplicate page views, open the web data stream's **Enhanced measurement** settings and turn off **Page changes based on browser history events**. The Measurement ID is public client-side configuration, not a secret.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| The page shows “Could not load professional data” | Confirm `public/data/data_context.json` exists, is valid JSON, and is included in the pushed commit. |
| A project route or repository catalog is blank | Confirm the profile ID is valid and inspect its project IDs and repository data in the primary context JSON. |
| The audit blocks a profile | Open `/#/preview/LANG/PROFILE_ID` and resolve the listed publication diagnostics in the source data after reviewing evidence. |
| GitHub Pages does not update | Confirm Pages uses **GitHub Actions**, the push targets `main` or `master`, and the latest workflow run completed successfully. |
| Contact submission fails on GitHub Pages | Confirm the repository Actions variable `VITE_CONTACT_ENDPOINT` contains the deployed Apps Script `/exec` URL and rebuild by pushing a commit or rerunning the workflow. |
| A build fails on TypeScript | Run `npm run build` locally and fix TypeScript errors before pushing. |

## License and content

No license is specified in this repository. Professional profile data and images are personal content; confirm their intended visibility and rights before redistributing or publishing the repository.
