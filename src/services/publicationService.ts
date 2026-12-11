
import type { ContextData, Language, Profile } from '../types';
import { getProfileContent } from './profileService';
import { localize } from './localization';

export type Diagnostic = {
  level: 'error' | 'warning' | 'info';
  code: string;
  message: string;
};

export type ProfileAudit = {
  profile: Profile;
  diagnostics: Diagnostic[];
  publishable: boolean;
  counts: {
    experiences: number;
    projects: number;
    tools: number;
    education: number;
    courses: number;
  };
};

// Project display approval is independent from profile publication eligibility
// and evidence strength. Normalize values so casing/whitespace from edited JSON
// cannot hide approved projects.
export const isProjectApprovedForDisplay = (
  project: { publication_status?: string }
) =>
  ['approved', 'approved_for_publication'].includes(
    (project.publication_status || '').trim().toLowerCase()
  );

const approvedTool = (tool: { evidence?: string[] }) =>
  (tool.evidence || []).some(e =>
    ['CV', 'verified_certificate', 'approved_for_publication'].includes(e)
  );

export function getPublishableContent(
  data: ContextData,
  profile: Profile
) {
  const raw = getProfileContent(data, profile);

  return {
    experiences: raw.experiences.filter(
      x =>
        x.confidence === 'documented' &&
        x.employment_status !== 'unverified'
    ),

    projects: raw.projects.filter(isProjectApprovedForDisplay),

    tools: raw.tools.filter(approvedTool),

    education: raw.education.filter(
      x => x.confidence === 'documented'
    ),

    courses: raw.courses.filter(
      x => x.confidence === 'documented'
    ),

    languages: raw.languages,
  };
}

export function auditProfile(
  data: ContextData,
  profile: Profile,
  language: Language
): ProfileAudit {
  const raw = getProfileContent(data, profile);
  const safe = getPublishableContent(data, profile);

  const diagnostics: Diagnostic[] = [];

  // ---------------------------------------------------------
  // 1. LANGUAGE PUBLICATION VALIDATION
  // ---------------------------------------------------------

  const translationStatus =
    data.settings.translation_status?.[language] ||
    (language === 'en' ? 'source_language' : 'translation_required');

  const metadataStatus =
    data.translation_metadata?.[language]?.status;

  const approvedMetadataStatuses = [
    'approved',
    'complete_for_published_sections',
    'complete_for_linked_content',
  ];

  const languageApproved =
    ['source_language', 'approved'].includes(translationStatus) ||
    approvedMetadataStatuses.includes(metadataStatus || '');

  if (!languageApproved) {
    diagnostics.push({
      level: 'error',
      code: 'LANGUAGE_NOT_APPROVED',
      message: `The ${language} content is not approved for publication (${metadataStatus || translationStatus}).`,
    });
  }

  // ---------------------------------------------------------
  // 2. TRANSLATION VALIDATION
  // ---------------------------------------------------------

  const missingTranslations: string[] = [];

  const checkTranslation = (value: any, field: string) => {
    if (typeof value === 'string') return;

    if (!value || !value[language]) {
      missingTranslations.push(field);
    }
  };

  checkTranslation(profile.label, 'profile.label');
  checkTranslation(profile.summary, 'profile.summary');
  checkTranslation(data.person.headline, 'person.headline');

  safe.experiences.forEach(x => {
    checkTranslation(x.title, `experience:${x.id}.title`);
    checkTranslation(x.description, `experience:${x.id}.description`);
  });

  safe.projects.forEach(x => {
    checkTranslation(x.name, `project:${x.id}.name`);
    checkTranslation(x.description, `project:${x.id}.description`);
  });

  safe.education.forEach(x => {
    checkTranslation(
      language === 'en' ? x.program : x.program_localized,
      `education:${x.id}.program`
    );
  });

  safe.courses.forEach(x => {
    checkTranslation(
      language === 'en' ? x.name : x.name_localized,
      `course:${x.id}.name`
    );
  });

  safe.languages.forEach(x => {
    checkTranslation(
      language === 'en' ? x.name : x.name_localized,
      `language:${x.id}.name`
    );
  });

  if (missingTranslations.length) {
    diagnostics.push({
      level: 'error',
      code: 'TRANSLATION_MISSING',
      message: `Missing ${language} translations: ${missingTranslations.join(', ')}.`,
    });
  }

  // ---------------------------------------------------------
  // 3. PROFILE PUBLICATION STATUS
  // ---------------------------------------------------------

  // A profile can be published when its status is established
  // or derived_specialization. There is no longer a hardcoded
  // internal-only profile ID restriction.

  const approvedProfileStatuses = [
    'established',
    'derived_specialization',
  ];

  if (!approvedProfileStatuses.includes(profile.status || '')) {
    diagnostics.push({
      level: 'error',
      code: 'PROFILE_STATUS',
      message: `Profile ${profile.id} is not approved for publication (current status: ${profile.status || 'missing'}).`,
    });
  }

  // ---------------------------------------------------------
  // 4. PROFILE LABEL AND SUMMARY VALIDATION
  // ---------------------------------------------------------

  if (
    !localize(profile.label, language).text ||
    !localize(profile.summary, language).text
  ) {
    diagnostics.push({
      level: 'error',
      code: 'TRANSLATION_MISSING',
      message: `Profile label or summary is missing in ${language}.`,
    });
  }

  // ---------------------------------------------------------
  // 5. EXPERIENCE EVIDENCE VALIDATION
  // ---------------------------------------------------------

  if (raw.experiences.length > safe.experiences.length) {
    const excluded = raw.experiences.filter(
      x =>
        !(
          x.confidence === 'documented' &&
          x.employment_status !== 'unverified'
        )
    );

    diagnostics.push({
      level: 'warning',
      code: 'EXPERIENCE_UNVERIFIED',
      message: `${excluded.length} linked experience record(s) excluded: ${excluded.map(x => x.id).join(', ')}. Confirm source documentation and employment status before changing confidence.`,
    });
  }

  // ---------------------------------------------------------
  // 6. PROJECT PUBLICATION VALIDATION
  // ---------------------------------------------------------

  if (raw.projects.length > safe.projects.length) {
    const excluded = raw.projects.filter(
      x => !isProjectApprovedForDisplay(x)
    );

    diagnostics.push({
      level: 'warning',
      code: 'PROJECT_UNVERIFIED',
      message: `${excluded.length} linked project record(s) excluded: ${excluded.map(x => x.id).join(', ')}. Set publication_status to approved only after reviewing source evidence.`,
    });
  }

  const projectsNeedingEvidenceReview = raw.projects.filter(
    x =>
      x.confidence !== 'documented' ||
      x.evidence_level !== 'documented'
  );

  if (projectsNeedingEvidenceReview.length) {
    diagnostics.push({
      level: 'warning',
      code: 'PROJECT_EVIDENCE_REVIEW',
      message: `Project display approval is not proof of documented evidence. Review: ${projectsNeedingEvidenceReview.map(x => x.id).join(', ')}.`,
    });
  }

  // ---------------------------------------------------------
  // 7. TOOL EVIDENCE VALIDATION
  // ---------------------------------------------------------

  if (raw.tools.length > safe.tools.length) {
    const excluded = raw.tools.filter(
      x =>
        !(x.evidence || []).some(e =>
          [
            'CV',
            'verified_certificate',
            'approved_for_publication',
          ].includes(e)
        )
    );

    diagnostics.push({
      level: 'warning',
      code: 'TOOLS_UNCLASSIFIED',
      message: `${excluded.length} tool(s) excluded: ${excluded.map(x => x.id).join(', ')}. Classify each as professional experience, project exposure, learning, or experimentation; do not promote evidence without a supporting source.`,
    });
  }

  // ---------------------------------------------------------
  // 8. COMPLEMENTARY PROFILE EVIDENCE
  // ---------------------------------------------------------

  // Complementary specialization profiles may qualify through
  // documented education and courses. This supports skills-based
  // profiles without inventing employment.

  const complementaryEvidenceProfile =
    profile.classification === 'complementary' &&
    (
      safe.projects.length > 0 ||
      (safe.education.length > 0 && safe.courses.length > 0)
    );

  if (
    !safe.experiences.length &&
    !complementaryEvidenceProfile
  ) {
    diagnostics.push({
      level: 'error',
      code: 'NO_EXPERIENCE',
      message: 'No publication-approved experience is linked to this profile.',
    });
  }

  if (!safe.projects.length) {
    diagnostics.push({
      level: 'info',
      code: 'NO_PROJECTS',
      message: 'No projects with approved display status are linked to this profile.',
    });
  }

  if (!safe.tools.length) {
    diagnostics.push({
      level: 'info',
      code: 'NO_TOOLS',
      message: 'No publication-approved tools are available; the expertise section will not be rendered.',
    });
  }

  // ---------------------------------------------------------
  // 9. JSON REFERENCE VALIDATION
  // ---------------------------------------------------------

  const missingRefs = [
    ...(profile.experience_ids || [])
      .filter(id => !data.experiences.some(x => x.id === id))
      .map(id => `experience:${id}`),

    ...(profile.project_ids || [])
      .filter(id => !data.projects.some(x => x.id === id))
      .map(id => `project:${id}`),

    ...(profile.tool_ids || [])
      .filter(id => !data.tools.some(x => x.id === id))
      .map(id => `tool:${id}`),

    ...(profile.education_ids || [])
      .filter(id => !data.education.some(x => x.id === id))
      .map(id => `education:${id}`),

    ...(profile.course_ids || [])
      .filter(
        id => !data.courses_and_certificates.some(x => x.id === id)
      )
      .map(id => `course:${id}`),

    ...(profile.language_ids || [])
      .filter(
        id => !(data.person.languages || []).some(x => x.id === id)
      )
      .map(id => `language:${id}`),
  ];

  if (missingRefs.length) {
    diagnostics.push({
      level: 'error',
      code: 'BROKEN_REFERENCE',
      message: `Broken JSON references: ${missingRefs.join(', ')}.`,
    });
  }

  // ---------------------------------------------------------
  // 10. FINAL PUBLICATION AUDIT
  // ---------------------------------------------------------

  const publishable = diagnostics.every(
    d => d.level !== 'error'
  );

  return {
    profile,
    diagnostics,
    publishable,
    counts: {
      experiences: safe.experiences.length,
      projects: safe.projects.length,
      tools: safe.tools.length,
      education: safe.education.length,
      courses: safe.courses.length,
    },
  };
}

export function auditAllProfiles(
  data: ContextData,
  language: Language
) {
  return data.profiles
    .filter(p => p.status !== 'deprecated')
    .map(p => auditProfile(data, p, language));
}
