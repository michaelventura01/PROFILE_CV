import { useMemo, useState } from 'react';
import { ArrowLeft, ExternalLink, Search, Github, Linkedin } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { Language, Project } from '../types';
import type { GithubRepository } from '../services/repositoryService';
import { linkedInPostForLanguage, repositoriesForProfile, repositoryLabels, repositoryScore } from '../services/repositoryService';

function projectDocumentationScore(project: Project): number {
  const descriptions = Object.values(project.description || {}).filter(value => typeof value === 'string' && value.trim()).length;
  const names = Object.values(project.name || {}).filter(value => typeof value === 'string' && value.trim()).length;
  return descriptions * 12
    + names * 2
    + Math.min((project.technologies || []).length, 10) * 4
    + Math.min((project.tags || []).length, 8) * 3
    + (project.repository?.verified ? 15 : 0)
    + (project.repository?.url || project.repository_url ? 5 : 0);
}

export function RepositoryCatalogPage({ repos, projects = [], language, profileId, personName }: {
  repos: GithubRepository[];
  projects?: Project[];
  language: Language;
  profileId: string;
  personName: string;
}) {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const labels = repositoryLabels[language];
  const matchedProjects = projects.filter(project => (project.profile_ids || []).includes(profileId));
  const sourceProjects = matchedProjects.length > 0 ? matchedProjects : projects;
  const relevantProjects = useMemo(
    () => [...sourceProjects].sort((a, b) => projectDocumentationScore(b) - projectDocumentationScore(a)),
    [projects, profileId]
  );
  const orderedRepos = useMemo(
    () => [...repos].sort((a, b) => repositoryScore(b, profileId) - repositoryScore(a, profileId)
      || (b.updated_at || '').localeCompare(a.updated_at || '')),
    [repos, profileId]
  );
  const normalizedQuery = query.trim().toLowerCase();
  const filteredProjects = relevantProjects.filter(project => [
    project.name[language], project.name.en, project.description?.[language], project.description?.en,
    project.project_type, ...(project.technologies || []), ...(project.tags || [])
  ].filter(Boolean).join(' ').toLowerCase().includes(normalizedQuery));
  const filteredRepos = orderedRepos.filter(repo => [
    repo.name, repo.description || '', repo.language || '', ...(repo.topics || [])
  ].join(' ').toLowerCase().includes(normalizedQuery));
  const projectTitle = (project: Project) => project.name[language] || project.name.en || project.id;
  const projectDescription = (project: Project) => project.description?.[language] || project.description?.en || '';
  const projectCategory = (project: Project) => project.project_type === 'personal'
    ? ({ en: 'Personal', es: 'Personal', fr: 'Personnel', pt: 'Pessoal' }[language])
    : ({ en: 'Business', es: 'Empresarial', fr: 'Entreprise', pt: 'Empresarial' }[language]);

  return <main className="repository-page">
    <header className="repository-page-header">
      <a className="repository-back" href={`#/cv/${language}/${profileId}`}><ArrowLeft size={16} />{labels.back}</a>
      <span className="repository-eyebrow"><Github size={16} /> {personName} · GITHUB</span>
      <h1>{labels.title}</h1>
      <p>{labels.intro}</p>
      <div className="repository-controls">
        <label className="repository-search"><Search size={17} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder={labels.search} /></label>
      </div>
      <div className="repository-count">{filteredProjects.length} {language === 'es' ? 'proyectos' : language === 'fr' ? 'projets' : language === 'pt' ? 'projetos' : 'projects'} · {filteredRepos.length} / {repos.length} {labels.count}</div>
    </header>
    <section className="project-grid repo-linked-projects">
      {filteredProjects.map((project, index) => {
        const url = project.repository?.url || project.repository_url;
        return <article className="project-card portfolio-card" key={`project-${project.id}`}>
          <div className="project-card-top">
            <span className="project-number">{language === 'es' ? 'Proyecto' : language === 'fr' ? 'Projet' : language === 'pt' ? 'Projeto' : 'Project'} / {String(index + 1).padStart(2, '0')}</span>
            <span>{projectCategory(project)}</span>
          </div>
          <h3>{projectTitle(project)}</h3>
          <p>{projectDescription(project)}</p>
          <div className="chip-row">{(project.technologies || []).slice(0, 6).map(technology => <span className="chip" key={technology}>{technology}</span>)}</div>
          {url && <div className="project-repository-link-wrap"><a className="project-repository-link" href={url} target="_blank" rel="noreferrer">{labels.view} <ExternalLink size={14} /></a></div>}
        </article>;
      })}
      {filteredRepos.map(repo => {
        const post = linkedInPostForLanguage(repo, language);
        return <article className="project-card portfolio-card" key={`repo-${repo.id}`}>
          <div className="project-card-top"><span className="project-number">{language === 'es' ? 'Repositorio' : language === 'fr' ? 'Dépôt' : language === 'pt' ? 'Repositório' : 'Repository'}</span><span>{repo.language || '—'}</span></div>
          <h3>{repo.name}</h3>
          <p>{repo.description || labels.undocumented}</p>
          <div className="chip-row">{[...new Set([repo.language, ...(repo.topics || [])].filter((value): value is string => Boolean(value)))].slice(0, 6).map(technology => <span className="chip" key={technology}>{technology}</span>)}</div>
          <div className="project-repository-link-wrap">
            <a className="project-repository-link" href={repo.url} target="_blank" rel="noreferrer">{labels.view} <ExternalLink size={14} /></a>
            {post && <a className="project-repository-link" href={post.url} target="_blank" rel="noreferrer"><Linkedin size={14} /> LinkedIn</a>}
          </div>
        </article>;
      })}
    </section>
    <footer className="repository-page-footer"><button onClick={() => navigate(`/cv/${language}/${profileId}`)}><ArrowLeft size={15} />{labels.back}</button></footer>
  </main>;
}
