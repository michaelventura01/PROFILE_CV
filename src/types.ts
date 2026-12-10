export type Language = 'en' | 'es' | 'fr' | 'pt';
export type Localized = Partial<Record<Language, string>> & { en?: string };
export interface Profile { id:string; label:Localized; classification?:string; evidence_level?:string; summary?:Localized; focus_tags?:string[]; tool_ids?:string[]; experience_ids?:string[]; project_ids?:string[]; education_ids?:string[]; course_ids?:string[]; language_ids?:string[]; status?:string }
export interface Experience { id:string; employer:string; location?:string; start_date?:string; end_date?:string|null; confidence?:string; employment_status?:string; title?:Localized; description?:Localized; location_localized?:Localized; tools?:string[]; tags?:string[]; employment_id?:string; employment_relationship?:string }
export type ProjectType = 'empresarial' | 'personal' | 'business' | 'professional' | 'academic' | 'academic_research' | 'personal_poc' | 'planned_integration' | 'unclassified';
export type ProjectLifecycleStatus = 'planned' | 'in_progress' | 'completed' | 'paused' | 'not_confirmed';
export interface ProjectRepository { url:string|null; verified:boolean }
export interface Project { id:string; name:Localized; domain?:string; description?:Localized; technologies?:string[]; tags?:string[]; confidence?:string; evidence_level?:string; project_type?:ProjectType; lifecycle_status?:ProjectLifecycleStatus; profile_ids?:string[]; repository?:ProjectRepository; repository_url?:string; source_id?:string; source_type?:string; publication_status?:string; context_details?:string[] }
export interface LinkedInPost { language:Language; title:string; url:string }
export interface GithubRepository { id:string; name:string; url:string; description:string|null; language:string|null; fork:boolean; archived:boolean; updated_at?:string; topics:string[]; stars:number; default_branch?:string; linkedin_posts?:LinkedInPost[] }
export interface ContextData {
 github_repositories?: GithubRepository[];
 data_version?:string;
 schema_version:string;
 settings:{default_language:Language;supported_languages:Language[];translation_status?:Partial<Record<Language,string>>;generation?:{fallback_language?:Language}};
 person:{full_name:string;headline?:Localized;location?:{city?:string;country?:string;city_localized?:Localized;country_localized?:Localized};contact?:{email?:string;phone?:string;repository_url?:string;github_profile_url?:string;instagram_url?:string;linkedin_url?:string};languages?:Array<{id:string;name:string;name_localized?:Localized;self_reported_proficiency?:string;standardized_level?:string|null}>;professional_summary?:Localized};
 profiles:Profile[];experiences:Experience[];projects:Project[];
 tools:Array<{id:string;name:string;category?:string;tags?:string[];evidence?:string[]}>;
 education:Array<{id:string;institution?:string;program?:string;program_localized?:Localized;location?:string;status?:string;status_localized?:Localized;completion_year?:number;completion_date?:string|null;confidence?:string}>;
 courses_and_certificates:Array<{id:string;name:string;name_localized?:Localized;year?:number;issuer?:string;confidence?:string}>;
 translation_metadata?:Partial<Record<Language,{status?:string;locale?:string;notes?:string}>>;
}
export interface ResolvedProfile {language:Language;profile:Profile;profileWasDefaulted:boolean;languageWasDefaulted:boolean}
