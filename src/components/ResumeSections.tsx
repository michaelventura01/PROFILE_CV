import { BriefcaseBusiness, GraduationCap, Languages, Layers3 } from 'lucide-react';
import type { ContextData, Language, Profile } from '../types';
import { localize, localizeWithSource, localizeProficiency, localizeProjectStatus } from '../services/localization';
import { getPublishableContent, isProjectApprovedForDisplay } from '../services/publicationService';
import { getInternalProfileContent } from '../services/profileService';
import { groupExperiencesByEmployment } from '../services/profileService';
import { Section } from './Section';
import { RepositoryShowcase } from './RepositoryShowcase';
export function ResumeSections({data,profile,language,labels,internalMode=false,hideProjects=false}:{data:ContextData;profile:Profile;language:Language;labels:Record<string,string>; internalMode?:boolean; hideProjects?:boolean}) {
 const content=internalMode ? getInternalProfileContent(data,profile) : getPublishableContent(data,profile);
 // Render approved projects independently from profile/experience publication status.
 const displayProjects=content.projects.filter(isProjectApprovedForDisplay);
 const experienceGroups=groupExperiencesByEmployment(content.experiences);
 return <>
  {experienceGroups.length > 0 && <Section id="experience" title={labels.experience} eyebrow={`01 / ${labels.career}`}><div className="timeline">{experienceGroups.map((group,i)=><article className="timeline-item" key={group.key}><div className="timeline-marker"><BriefcaseBusiness size={16}/></div><div className="timeline-content"><div className="item-topline"><span className="date-range">{group.start_date || ''} — {group.end_date || labels.present}</span><span className="item-index">0{i+1}</span></div><div className="company-line">{group.employer}<span>·</span>{localizeWithSource(group.location_localized,group.location,language).text}</div>{group.roles.map(role=><div className="experience-role" key={role.id}><h3>{localize(role.title,language).text}</h3><p>{localize(role.description,language).text}</p></div>)}</div></article>)}</div></Section>}
    <RepositoryShowcase repos={data.github_repositories || []} projects={data.projects || []} profile={profile} language={language}/>


  {content.tools.length > 0 && <Section id="expertise" title={labels.skills} eyebrow={`03 / ${labels.toolkit}`}><div className="tool-category-grid">{Object.entries(content.tools.reduce((groups:Record<string,typeof content.tools>,tool)=>{const key=tool.category || 'other';(groups[key] ||= []).push(tool);return groups;},{})).sort(([a],[b])=>a.localeCompare(b)).map(([category,tools])=><div className="tool-category" key={category}><h3>{category.replace(/-/g,' ').replace(/\b\w/g,c=>c.toUpperCase())}</h3><div className="skill-cloud">{tools.map(t=><span className="skill-pill" key={t.id} title={(t.evidence||[]).join(', ')}>{t.name}{internalMode&&<small className="tool-evidence">{(t.evidence||[]).includes('CV')?'CV':(t.evidence||[]).includes('conversation_context')?'Project context':'Review'}</small>}</span>)}</div></div>)}</div></Section>}
  {content.education.length > 0 && <Section id="education" title={labels.education} eyebrow={`04 / ${labels.learning}`}><div className="education-list">{content.education.map(e=><article className="education-item" key={e.id}><div className="education-icon"><GraduationCap size={19}/></div><div><h3>{localizeWithSource(e.program_localized,e.program,language).text}</h3><p>{e.institution}{e.location ? ` · ${e.location}`:''}</p><span className="date-range">{e.completion_year || e.completion_date || localizeWithSource(e.status_localized,e.status,language).text}</span></div></article>)}</div>{content.courses.length>0&&<div className="cert-list">{content.courses.map(c=><span className="cert-pill" key={c.id}>{localizeWithSource(c.name_localized,c.name,language).text}{c.year?` · ${c.year}`:''}</span>)}</div>}</Section>}
  {content.languages.length > 0 && <Section id="languages" title={labels.languages} eyebrow={`05 / ${labels.communication}`}><div className="language-list">{content.languages.map(l=><div className="language-item" key={l.id}><Languages size={16}/><span>{localizeWithSource(l.name_localized,l.name,language).text}</span><strong>{localizeProficiency(l.self_reported_proficiency || l.standardized_level,language)}</strong></div>)}</div></Section>}
 </>;
}
