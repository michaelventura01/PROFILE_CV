import type { ContextData, Experience, Language, Profile, ResolvedProfile } from '../types';
const supported: Language[] = ['en','es','fr','pt'];
export function resolveProfile(data: ContextData, languageParam?: string, profileParam?: string): ResolvedProfile {
  const requestedLanguage = (languageParam || '').toLowerCase() as Language;
  const languageValid = supported.includes(requestedLanguage) && data.settings.supported_languages.includes(requestedLanguage);
  const language = languageValid ? requestedLanguage : data.settings.default_language || 'en';
  const found = data.profiles.find(p => p.id === profileParam && p.status !== 'deprecated');
  const profile = found || data.profiles.find(p => p.id === 'solution-architect') || data.profiles[0];
  return { language, profile, profileWasDefaulted: !found, languageWasDefaulted: !languageValid };
}
export function getProfileContent(data: ContextData, profile: Profile) {
  const experienceIds = new Set(profile.experience_ids || []);
  const projectIds = new Set(profile.project_ids || []);
  const toolIds = new Set(profile.tool_ids || []);
  const educationIds = new Set(profile.education_ids || []);
  const courseIds = new Set(profile.course_ids || []);
  const languageIds = new Set(profile.language_ids || []);
  return {
    experiences: data.experiences.filter(x => experienceIds.has(x.id)).sort((a,b) => (b.start_date || '').localeCompare(a.start_date || '')),
    projects: data.projects.filter(x => projectIds.has(x.id)),
    tools: data.tools.filter(x => toolIds.has(x.id)),
    education: data.education.filter(x => educationIds.has(x.id)),
    courses: data.courses_and_certificates.filter(x => courseIds.has(x.id)),
    languages: (data.person.languages || []).filter(x => languageIds.has(x.id)),
  };
}


export interface ExperienceGroup {
  key: string;
  employer: string;
  start_date?: string;
  end_date?: string | null;
  location?: string;
  location_localized?: Experience['location_localized'];
  roles: Experience[];
}

/** Groups concurrent formal roles from the same employment period. */
export function groupExperiencesByEmployment(experiences: Experience[]): ExperienceGroup[] {
  const groups = new Map<string, ExperienceGroup>();
  for (const experience of experiences) {
    const key = experience.employment_id || experience.id;
    const group = groups.get(key);
    if (group) {
      group.roles.push(experience);
    } else {
      groups.set(key, {
        key,
        employer: experience.employer,
        start_date: experience.start_date,
        end_date: experience.end_date,
        location: experience.location,
        location_localized: experience.location_localized,
        roles: [experience],
      });
    }
  }
  return [...groups.values()].sort((a, b) => (b.start_date || '').localeCompare(a.start_date || ''));
}

/** Internal preview resolver: keeps linked records visible with their evidence state. */
export function getInternalProfileContent(data: ContextData, profile: Profile) {
  return getProfileContent(data, profile);
}
