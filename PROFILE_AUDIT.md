# Profile publication audit

Audit basis: master JSON `data_version` 1.1.1. No source facts or profile associations were changed.

## Current result

- Profiles in JSON: 15
- Profiles eligible for English publication: 8
- Profiles blocked in English: 7
- Spanish: blocked by `settings.translation_status.es = translation_required`.
- French: blocked by `translated_draft_pending_review` in settings and translation metadata.
- Portuguese: blocked by `translated_draft_pending_review` in settings and translation metadata.
- Projects eligible for publication: 0 of 9 (`confidence = conversation_context`).
- Courses/certificates eligible: 9 of 9 (documented).

## Per-profile review

| Profile | Status | Documented experience | Publication result | Reason |
|---|---|---:|---|---|
| `solution-architect` | `established` | 1 | Eligible (EN) | Eligible for English publication |
| `data-engineer` | `established` | 1 | Eligible (EN) | Eligible for English publication |
| `software-engineer` | `established_but_cv_chronology_needs_more_detail` | 0 | Blocked | status: established_but_cv_chronology_needs_more_detail; no linked documented experience |
| `data-architect` | `derived_specialization` | 2 | Eligible (EN) | Eligible for English publication |
| `data-warehouse-engineer` | `derived_specialization` | 2 | Eligible (EN) | Eligible for English publication |
| `bi-analytics-engineer` | `derived_specialization` | 3 | Eligible (EN) | Eligible for English publication |
| `backend-engineer` | `derived_specialization` | 0 | Blocked | no linked documented experience |
| `full-stack-engineer` | `derived_specialization` | 0 | Blocked | no linked documented experience |
| `data-quality-engineer` | `derived_specialization` | 1 | Eligible (EN) | Eligible for English publication |
| `cloud-data-engineer` | `derived_specialization` | 1 | Eligible (EN) | Eligible for English publication |
| `database-engineer` | `derived_specialization` | 4 | Eligible (EN) | Eligible for English publication |
| `data-scientist` | `emerging_not_yet_proven_as_primary_role` | 0 | Blocked | status: emerging_not_yet_proven_as_primary_role; no linked documented experience |
| `ai-ml-engineer` | `emerging_needs_role_scope_and_project_evidence` | 0 | Blocked | status: emerging_needs_role_scope_and_project_evidence; no linked documented experience |
| `ai-data-engineer` | `potential_specialization` | 0 | Blocked | status: potential_specialization; no linked documented experience |
| `technical-instructor` | `potential_not_documented_as_employment` | 0 | Blocked | status: potential_not_documented_as_employment; no linked documented experience |

## Publication rules implemented

- Public pages and PDFs only include profiles with status `established` or `derived_specialization` and at least one linked documented experience.
- Experiences must have `confidence = documented` and must not be marked unverified.
- Projects must have `confidence = documented` or `approved_for_publication`.
- Tools must include CV evidence, verified-certificate evidence, or explicit publication approval.
- Education and certificates must be documented.
- Requested language must be approved in JSON metadata and every required translated field must exist.
- Empty sections are omitted rather than rendered as blank headings.
- Broken profile references block publication.
- No achievement or metric is generated from inference.

## Items requiring source-data work

- Add documented employment associations for Software Engineer, Backend Engineer, and Full Stack Engineer profiles.
- Complete role scope and evidence for Data Scientist, AI/ML Engineer, AI Data Engineer, and Technical Instructor profiles.
- Review and approve project records; all nine currently have conversation-context confidence.
- Complete editorial review, then explicitly update FR/PT translation publication status in the master JSON.
- Keep the four-year AI experience claim out of CV output until its roles, dates, and responsibilities are broken down and approved.

The app reads the JSON as a read-only source. This report is an audit output and does not alter the master JSON.
