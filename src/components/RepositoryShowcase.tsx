import { useMemo } from 'react';
import { ArrowUpRight, Linkedin } from 'lucide-react';
import type { Language, Profile, Project } from '../types';
import type { GithubRepository } from '../services/repositoryService';
import { linkedInPostForLanguage, repositoriesForProfile, repositoryScore } from '../services/repositoryService';
import { Section } from './Section';

const copy = {
  en: { title: 'Portfolio', sub: 'Repository highlights', all: 'View all GitHub repositories', showing: 'Showing', of: 'of', undoc: 'Description not provided', publication: 'View LinkedIn infographic', open: 'Open repository' },
  es: { title: 'Portafolio', sub: 'Repositorios destacados', all: 'Ver los 74 repositorios de GitHub', showing: 'Mostrando', of: 'de', undoc: 'Sin descripción disponible', publication: 'Ver infografía en LinkedIn', open: 'Abrir repositorio' },
  fr: { title: 'Portfolio', sub: 'Dépôts à la une', all: 'Voir tous les dépôts GitHub', showing: 'Affichage de', of: 'sur', undoc: 'Description indisponible', publication: 'Voir l’infographie sur LinkedIn', open: 'Ouvrir le dépôt' },
  pt: { title: 'Portfólio', sub: 'Repositórios em destaque', all: 'Ver todos os repositórios GitHub', showing: 'Exibindo', of: 'de', undoc: 'Descrição indisponível', publication: 'Ver infográfico no LinkedIn', open: 'Abrir repositório' },
} satisfies Record<Language, Record<string, string>>;

type PortfolioEntry =
  | { kind: 'project'; item: Project }
  | { kind: 'repository'; item: GithubRepository };

export function RepositoryShowcase({ repos, projects = [], profile, language }: { repos: GithubRepository[]; projects?: Project[]; profile: Profile; language: Language }) {
  const selectedProjects = useMemo(
    () => {
      const linked = projects.filter(project => (project.profile_ids || []).includes(profile.id));
      return linked.length ? linked : projects;
    },
    [projects, profile.id],
  );

  const rankedRepositories = useMemo(
    () => repositoriesForProfile(repos, profile.id),
    [repos, profile.id],
  );

  // Score only fields defined by the current Project/GithubRepository data model.
  // context_details is not part of Project in src/types.ts, so it must not be accessed here.
  const documentationScore = (entry: PortfolioEntry): number => {
    if (entry.kind === 'project') {
      const project = entry.item;
      const descriptions = Object.values(project.description || {}).filter(
        value => typeof value === 'string' && value.trim().length > 0,
      ).length;

      return descriptions * 12
        + Math.min((project.technologies || []).length, 10) * 4
        + Math.min((project.tags || []).length, 8) * 3
        + (project.repository?.verified ? 15 : 0)
        + (project.repository?.url || project.repository_url ? 5 : 0);
    }

    const repo = entry.item;
    return (repo.description?.trim() ? 20 : 0)
      + (repo.language ? 10 : 0)
      + Math.min((repo.topics || []).length, 8) * 3
      + (repo.linkedin_posts?.length || 0) * 3
      + (repo.url ? 5 : 0);
  };

  const relevanceScore = (entry: PortfolioEntry): number =>
    entry.kind === 'project' ? 30 : repositoryScore(entry.item, profile.id) * 5;

  const portfolioItems: PortfolioEntry[] = [
    ...selectedProjects.map(item => ({ kind: 'project' as const, item })),
    ...rankedRepositories.map(item => ({ kind: 'repository' as const, item })),
  ]
    .sort((a, b) =>
      documentationScore(b) - documentationScore(a)
      || relevanceScore(b) - relevanceScore(a)
      || (a.kind === 'project' ? -1 : 1),
    )
    .slice(0, 6);

  const totalPortfolioItems = selectedProjects.length + rankedRepositories.length;
  const text = copy[language];
  const catalogUrl = `#/portfolio/${language}/${profile.id}`;

  return (
    <Section
      id="github-portfolio"
      title={text.title}
      eyebrow={`02 / ${language === 'es' ? 'Proyectos y repositorios' : language === 'fr' ? 'Projets et dépôts' : language === 'pt' ? 'Projetos e repositórios' : 'Projects and repositories'}`}
    >
      <div className="repo-catalog-cta">
        <div>
          <strong>
            {language === 'es'
              ? `Mostrando ${portfolioItems.length} de ${totalPortfolioItems} elementos`
              : language === 'fr'
                ? `Affichage de ${portfolioItems.length} sur ${totalPortfolioItems} éléments`
                : language === 'pt'
                  ? `Exibindo ${portfolioItems.length} de ${totalPortfolioItems} itens`
                  : `Showing ${portfolioItems.length} of ${totalPortfolioItems} items`}
          </strong>
          <p>
            {language === 'es'
              ? 'Máximo 6 elementos por perfil, ordenados por relevancia. El catálogo permite consultar todos los repositorios.'
              : language === 'fr'
                ? 'Six éléments maximum par profil, classés par pertinence. Le catalogue permet de consulter tous les dépôts.'
                : language === 'pt'
                  ? 'No máximo 6 itens por perfil, ordenados por relevância. O catálogo permite consultar todos os repositórios.'
                  : 'Up to 6 items per profile, ranked by relevance. Open the catalog to browse every repository.'}
          </p>
        </div>
        <a className="repo-catalog-button" href={catalogUrl}>
          {text.all} ({repos.length}) <ArrowUpRight size={17} />
        </a>
      </div>

      <div className="project-grid repo-linked-projects">
        {portfolioItems.map((entry, index) => {
          if (entry.kind === 'project') {
            const project = entry.item;
            const repositoryUrl = project.repository?.url || project.repository_url;

            return (
              <article className="project-card portfolio-card" key={`project-${project.id}`}>
                <div className="project-card-top">
                  <span className="project-number">
                    {language === 'es' ? 'Proyecto' : language === 'fr' ? 'Projet' : language === 'pt' ? 'Projeto' : 'Project'} / {String(index + 1).padStart(2, '0')}
                  </span>
                  <span>
                    {language === 'es'
                      ? (project.project_type === 'personal' ? 'Personal' : 'Empresarial')
                      : language === 'fr'
                        ? (project.project_type === 'personal' ? 'Personnel' : 'Entreprise')
                        : language === 'pt'
                          ? (project.project_type === 'personal' ? 'Pessoal' : 'Empresarial')
                          : (project.project_type === 'personal' ? 'Personal' : 'Business')}
                  </span>
                </div>
                <h3>{project.name[language] || project.name.en || project.id}</h3>
                <p>{project.description?.[language] || project.description?.en || ''}</p>
                <div className="chip-row">
                  {(project.technologies || []).slice(0, 6).map(technology => (
                    <span className="chip" key={technology}>{technology}</span>
                  ))}
                </div>
                {repositoryUrl && (
                  <div className="project-repository-link-wrap">
                    <a className="project-repository-link" href={repositoryUrl} target="_blank" rel="noreferrer">
                      {text.open} <ArrowUpRight size={14} />
                    </a>
                  </div>
                )}
              </article>
            );
          }

          const repo = entry.item;
          const post = linkedInPostForLanguage(repo, language);

          return (
            <article className="project-card portfolio-card" key={`repo-${repo.id}`}>
              <div className="project-card-top">
                <span className="project-number">
                  {language === 'es' ? 'Repositorio' : language === 'fr' ? 'Dépôt' : language === 'pt' ? 'Repositório' : 'Repository'} / {String(index + 1).padStart(2, '0')}
                </span>
                <span>{repo.language || '—'}</span>
              </div>
              <h3>{repo.name}</h3>
              <p>{repo.description || text.undoc}</p>
              <div className="chip-row">
                {[...new Set([repo.language, ...(repo.topics || [])].filter((value): value is string => Boolean(value)))]
                  .slice(0, 6)
                  .map(technology => <span className="chip" key={technology}>{technology}</span>)}
              </div>
              <div className="project-repository-link-wrap">
                <a className="project-repository-link" href={repo.url} target="_blank" rel="noreferrer">
                  {text.open} <ArrowUpRight size={14} />
                </a>
                {post && (
                  <a className="project-repository-link" href={post.url} target="_blank" rel="noreferrer">
                    <Linkedin size={14} /> {text.publication}
                  </a>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </Section>
  );
}
