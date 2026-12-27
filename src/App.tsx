
import { useEffect, useMemo, useState } from 'react';
import { ContactModal } from './components/ContactModal';
import { HashRouter, Navigate, Route, Routes, useNavigate, useParams } from 'react-router-dom';
import { ArrowUpRight, AtSign, Github, Instagram, MapPin, Sparkles } from 'lucide-react';
import { loadContext } from './services/contextService';
import { resolveProfile } from './services/profileService';
import { localize, localizeWithSource, ui } from './services/localization';
import { auditProfile } from './services/publicationService';
import { TopBar } from './components/TopBar';
import { ResumeSections } from './components/ResumeSections';
import { ProfilePreview } from './components/ProfilePreview';
import { RepositoryCatalogPage } from './components/RepositoryCatalogPage';
import { GoogleAnalytics } from './components/GoogleAnalytics';
import type { ContextData, Language } from './types';
import './styles/global.css';
function useContextData(){const [data,setData]=useState<ContextData|null>(null);const [error,setError]=useState('');useEffect(()=>{loadContext().then(setData).catch(e=>setError(e.message));},[]);return {data,error};}
function PreviewRoute(){const {data,error}=useContextData();const {language='en',profileId}=useParams();const lang:Language=language==='es'||language==='fr'||language==='pt'?language:'en';if(error)return <main className="error-state">{error}</main>;if(!data)return <main className="loading-state">Loading…</main>;return <ProfilePreview data={data} language={lang} initialProfileId={profileId}/>;}

function RepositoryRoute(){
 const {data,error}=useContextData();const {language='en',profileId='solution-architect'}=useParams();
 const lang:Language=language==='es'||language==='fr'||language==='pt'?language:'en';
 if(error)return <main className="error-state">{error}</main>;
 if(!data)return <main className="loading-state">Loading…</main>;
 return (
    <RepositoryCatalogPage
        repos={data.github_repositories || []}
        projects={data.projects || []}
        language={lang}
        profileId={profileId}
        personName={profileId}
    />
    );
}

function localizeDiagnostic(code:string,message:string,language:Language){
 const es:Record<string,string>={LANGUAGE_NOT_APPROVED:'El contenido en este idioma todavía no cumple los controles de traducción para publicación.',PROFILE_STATUS:'Este perfil permanece restringido a revisión interna hasta que se aprueben sus requisitos de publicación.',NO_EXPERIENCE:'No hay experiencias aprobadas para publicación vinculadas a este perfil.',PROJECT_UNVERIFIED:'Hay proyectos vinculados que todavía requieren revisión de evidencia.',TOOLS_UNCLASSIFIED:'Hay herramientas que requieren validación de evidencia.',TRANSLATION_MISSING:'Faltan traducciones en español para algunos contenidos.',BROKEN_REFERENCE:'Hay referencias de datos que no se han podido resolver.'};
 const en:Record<string,string>={PROFILE_STATUS:'This profile remains restricted to internal review until its publication requirements are approved.',NO_EXPERIENCE:'No publication-approved experience is linked to this profile.',PROJECT_UNVERIFIED:'Linked projects still require evidence review.',TOOLS_UNCLASSIFIED:'Some tools still require evidence validation.',TRANSLATION_MISSING:'Some content translations are missing.',BROKEN_REFERENCE:'Some data references could not be resolved.'};
 const fr:Record<string,string>={LANGUAGE_NOT_APPROVED:'Le contenu dans cette langue ne satisfait pas encore les contrôles de traduction pour publication.',PROFILE_STATUS:'Ce profil reste réservé à la révision interne jusqu’à l’approbation de ses exigences de publication.',NO_EXPERIENCE:'Aucune expérience approuvée pour publication n’est liée à ce profil.',PROJECT_UNVERIFIED:'Certains projets liés nécessitent encore une vérification des preuves.',TOOLS_UNCLASSIFIED:'Certains outils nécessitent encore une validation des preuves.',TRANSLATION_MISSING:'Certaines traductions de contenu sont manquantes.',BROKEN_REFERENCE:'Certaines références de données sont introuvables.'};
 const pt:Record<string,string>={LANGUAGE_NOT_APPROVED:'O conteúdo neste idioma ainda não atende às verificações de tradução para publicação.',PROFILE_STATUS:'Este perfil permanece restrito à revisão interna até que seus requisitos de publicação sejam aprovados.',NO_EXPERIENCE:'Nenhuma experiência aprovada para publicação está vinculada a este perfil.',PROJECT_UNVERIFIED:'Os projetos vinculados ainda precisam de revisão das evidências.',TOOLS_UNCLASSIFIED:'Algumas ferramentas ainda precisam de validação das evidências.',TRANSLATION_MISSING:'Faltam traduções de alguns conteúdos.',BROKEN_REFERENCE:'Algumas referências de dados não foram encontradas.'};
 const generic:Record<Language,string>={en:'This profile still has publication requirements to resolve.',es:'Este perfil todavía tiene requisitos de publicación pendientes de resolver.',fr:'Ce profil doit encore satisfaire certaines exigences de publication.',pt:'Este perfil ainda precisa atender a alguns requisitos de publicação.'};
 return ({en,es,fr,pt}[language][code] || (language==='en' ? message : generic[language]));
}
function ProfilePage(){
 const [photoFailed,setPhotoFailed]=useState(false);
 const [contactOpen,setContactOpen]=useState(false);
 const params=useParams();const navigate=useNavigate();const {data,error}=useContextData();
 const loadingLanguage:Language=params.language==='es'||params.language==='fr'||params.language==='pt'?params.language:'en';const loadingLabels=ui[loadingLanguage];
 const resolved=useMemo(()=>data?resolveProfile(data,params.language,params.profileId):null,[data,params.language,params.profileId]);
 useEffect(()=>{if(resolved&&data){document.documentElement.lang=resolved.language;document.title=`${data.person.full_name} | ${localize(resolved.profile.label,resolved.language).text}`;}},[resolved,data]);
 if(error)return <main className="error-state"><h1>{loadingLabels.loadError}</h1><p>{error}</p></main>;
 if(!data||!resolved)return <main className="loading-state"><span className="loader"/>{loadingLabels.loading}</main>;
 const {language,profile}=resolved;const labels=ui[language] as unknown as Record<string,string>;const audit=auditProfile(data,profile,language);const publishable=audit.publishable;
 const headline=localize(data.person.headline,language);const summary=localize(profile.summary,language);const profileLabel=localize(profile.label,language);
 const updateLanguage=(v:Language)=>navigate(`/cv/${v}/${profile.id}`);const updateProfile=(v:string)=>navigate(`/cv/${language}/${v}`);
 const location=[localizeWithSource(data.person.location?.city_localized,data.person.location?.city,language).text,localizeWithSource(data.person.location?.country_localized,data.person.location?.country,language).text].filter(Boolean).join(', ');
 return <div className="site-shell"><TopBar language={language} profileId={profile.id} profiles={data.profiles.filter(p=>p.status!=='deprecated')} onLanguage={updateLanguage} onProfile={updateProfile} onSection={id=>{const target=document.getElementById(id==='projects'?'github-portfolio':id);if(target){target.scrollIntoView({behavior:'smooth'});}}} labels={labels} data={data} profile={profile} canDownload={publishable}/>
 {(resolved.profileWasDefaulted||resolved.languageWasDefaulted)&&<div className="route-notice">{labels.defaulted} <a href="#/cv/en/solution-architect">{labels.profile}: Solutions Architect / EN</a></div>}
 {!publishable&&<aside className="publication-notice" role="status"><strong>{labels.publicationBlocked}</strong><span>{language==='es'?'Este perfil permanece en revisión interna hasta que se aprueben sus requisitos de publicación. Los proyectos aprobados siguen visibles; la descarga del CV está deshabilitada.':language==='fr'?'Ce profil reste réservé à la révision interne jusqu’à l’approbation de ses exigences de publication. Les projets approuvés restent visibles ; le téléchargement du CV est désactivé.':language==='pt'?'Este perfil permanece em revisão interna até que seus requisitos de publicação sejam aprovados. Os projetos aprovados continuam visíveis; o download do CV está desativado.':'This profile remains restricted to internal review until its publication requirements are approved. Approved projects remain visible; CV download is disabled.'}</span><ul>{audit.diagnostics.filter(d=>d.level==='error').map((d,i)=><li key={`${d.code}-${i}`}>{localizeDiagnostic(d.code,d.message,language)}</li>)}</ul><a href={`#/preview/${language}/${profile.id}`}>{labels.openInternalPreview} →</a></aside>}<main>
 <section className="hero"><div className="hero-grid"><div className="hero-copy"><div className="status-line"><span className="status-dot"/>{labels.available}</div><p className="hero-kicker">{profile.classification==='primary'?labels.businessTechnology:labels.specializedProfile}</p><h1>{data.person.full_name}<span className="hero-period">.</span></h1><h2>{profileLabel.text}</h2>{headline.text&&<p className="hero-headline">{headline.text}</p>}<p className="hero-summary">{summary.text}</p><div className="hero-meta"><span><MapPin size={15}/>{location}</span><span><Sparkles size={15}/>{profile.evidence_level==='documented'?labels.experienceBacked:labels.specializedDirection}</span></div><div className="hero-actions"><button type="button" className="secondary-action" onClick={()=>setContactOpen(true)}>{labels.contact}<ArrowUpRight size={16}/></button></div></div><div className="hero-aside">{!photoFailed?<img
 className="profile-photo"
 src={`${import.meta.env.BASE_URL}images/profile_picture.jpg`}
 alt={`Professional portrait of ${data.person.full_name}`}

 onError={()=>setPhotoFailed(true)}
/>:<div className="monogram" aria-label="Profile photo not yet provided">MV</div>}<div className="aside-caption"><span>{labels.professionalProfile}</span><strong>{profileLabel.text.toUpperCase()}</strong><small>EN / ES / FR / PT</small></div><div className="aside-watermark">MV</div></div></div><div className="hero-bottom"><span>01 — {labels.overview}</span><span>{labels.country}</span></div></section>
 <div className="content-wrap"><div className="intro-band"><span className="intro-label">{labels.intro}</span><p>{summary.text}</p></div><ResumeSections data={data} profile={profile} language={language} labels={labels}/>
 <section id="contact" className="contact-panel"><div><span className="eyebrow">06 / {labels.letsConnect}</span><h2>{labels.contact}</h2><p>{labels.contactDescription}</p></div><div className="contact-links"><button type="button" className="secondary-action" onClick={()=>setContactOpen(true)}>{labels.contact}<ArrowUpRight size={16}/></button>{data.person.contact?.email&&<a href={`mailto:${data.person.contact.email}`}><AtSign size={17}/>{data.person.contact.email}</a>}{(data.person.contact?.github_profile_url||data.person.contact?.repository_url)&&<a href={data.person.contact.github_profile_url||data.person.contact.repository_url} target="_blank" rel="noreferrer"><Github size={17}/>{labels.githubRepositories}<ArrowUpRight size={14}/></a>}{data.person.contact?.instagram_url&&<a href={data.person.contact.instagram_url} target="_blank" rel="noreferrer"><Instagram size={17}/>{labels.instagram}<ArrowUpRight size={14}/></a>}</div></section>
 <ContactModal isOpen={contactOpen} onClose={()=>setContactOpen(false)} language={language} profileId={profile.id} profileLabel={profileLabel.text} recipient={data.person.contact?.email || ""}/>
 <footer className="footer"><span>© {new Date().getFullYear()} {data.person.full_name}</span><span>{labels.footer}</span><a href="#/cv/en/solution-architect">{labels.defaultProfile} ↗</a></footer></div></main>
 </div>;
}
function AppRoutes(){return <><GoogleAnalytics/><Routes><Route path="/" element={<Navigate to="/cv/en/solution-architect" replace/>}/><Route path="/preview/:language?/:profileId?" element={<PreviewRoute/>}/><Route path="/portfolio/:language/:profileId" element={<RepositoryRoute/>}/><Route path="/repositories/:language/:profileId" element={<RepositoryRoute/>}/><Route path="/cv/:language?/:profileId?" element={<ProfilePage/>}/><Route path="*" element={<Navigate to="/cv/en/solution-architect" replace/>}/></Routes></>}
export default function App(){return <HashRouter><AppRoutes/></HashRouter>}
