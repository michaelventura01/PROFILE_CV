import type { Language } from '../types';

export interface GithubRepository {
  id: string; name: string; url: string; description: string | null;
  language: string | null; fork: boolean; archived: boolean;
  updated_at?: string; topics: string[]; stars: number; default_branch?: string;
  linkedin_posts?: Array<{language: Language; title: string; url: string}>;
}
const profileTerms: Record<string, string[]> = {
  'solution-architect':['architecture','governance','devops','api','platform','cloud','integration','taskmanager'],
  'data-engineer':['etl','data','dataset','bigdata','notebook','prediction','fraude','oulad','conversion','visualizacion','stock','weather'],
  'software-engineer':['api','app','web','crud','backend','front','taskmanager','manager','express','react','node','django'],
  'data-architect':['architecture','governance','dwh','data','sakila','mongodb'],
  'data-warehouse-engineer':['dwh','warehouse','data','sakila','alpha','instrumentos'],
  'bi-analytics-engineer':['visualizacion','visualization','sales','prices','dataset','stock','analytics','data'],
  'backend-engineer':['backend','api','crud','express','flask','django','mongodb','taskmanager','songs'],
  'full-stack-engineer':['app','web','react','angular','django','client','shopping','course','inventory','manager'],
  'data-quality-engineer':['health','fraude','quality','data','dataset','validation','governance'],
  'cloud-data-engineer':['cloud','bigdata','data','etl','api','devops','weather','sensor'],
  'database-engineer':['crud','orm','mongodb','sakila','dwh','database','sequelize'],
  'data-scientist':['prediction','prediccion','predicciones','svm','cancer','salud','stroke','fraude','regresion','oulad','dataset','sentiment','cnn','optimization'],
  'ai-ml-engineer':['ia','image','prediction','predicciones','sentiment','bert','svm','cancer','salud','stroke','nlp','chat-bot','cnn','recomendation'],
  'ai-data-engineer':['ai','ia','prediction','data','etl','image','bert','nlp'],
  'technical-instructor':['course','capstone','coursera','exam','academ','trainee','project','notebook','sharing']
};
const normalize=(s:string)=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
export function repositoryScore(repo:GithubRepository, profileId:string):number {
  const hay=normalize([repo.name,repo.description||'',repo.language||'',...repo.topics].join(' '));
  const terms=profileTerms[profileId]||[];
  return terms.reduce((n,t)=>n+(hay.includes(normalize(t))?1:0),0);
}
export function repositoriesForProfile(repos:GithubRepository[],profileId:string):GithubRepository[] {
  return [...repos].sort((a,b)=>repositoryScore(b,profileId)-repositoryScore(a,profileId) || (b.updated_at||'').localeCompare(a.updated_at||''));
}
export const repositoryLabels:Record<Language,{title:string;intro:string;search:string;all:string;fork:string;archived:string;undocumented:string;back:string;view:string;count:string;allProfiles:string}> = {
 en:{title:'Portfolio',intro:'Projects linked to this profile are prioritized by documentation depth. If none are linked, all projects and repositories are shown, with the most documented first.',search:'Search repositories',all:'All repositories',fork:'Fork',archived:'Archived',undocumented:'No description in export',back:'Back to profile',view:'Open repository',count:'repositories',allProfiles:'All profiles'},
 es:{title:'Portafolio',intro:'Se priorizan los proyectos vinculados a este perfil según el nivel de documentación. Si no hay proyectos asociados, se muestra todo el catálogo, comenzando por los elementos mejor documentados.',search:'Buscar repositorios',all:'Todos los repositorios',fork:'Fork',archived:'Archivado',undocumented:'Sin descripción en el inventario',back:'Volver al perfil',view:'Abrir repositorio',count:'repositorios',allProfiles:'Todos los perfiles'},
 fr:{title:'Portfolio',intro:'Les projets liés à ce profil sont prioritaires selon leur niveau de documentation. À défaut, tout le catalogue est affiché, en commençant par les éléments les mieux documentés.',search:'Rechercher des dépôts',all:'Tous les dépôts',fork:'Fork',archived:'Archivé',undocumented:'Aucune description dans l’export',back:'Retour au profil',view:'Ouvrir le dépôt',count:'dépôts',allProfiles:'Tous les profils'},
 pt:{title:'Portfólio',intro:'Os projetos vinculados a este perfil são priorizados pelo nível de documentação. Se não houver projetos associados, todo o catálogo será exibido, começando pelos itens mais documentados.',search:'Pesquisar repositórios',all:'Todos os repositórios',fork:'Fork',archived:'Arquivado',undocumented:'Sem descrição na exportação',back:'Voltar ao perfil',view:'Abrir repositório',count:'repositórios',allProfiles:'Todos os perfis'}
};

export function linkedInPostForLanguage(repo: GithubRepository, language: Language) {
  return repo.linkedin_posts?.find(post => post.language === language)
    || repo.linkedin_posts?.find(post => post.language === 'en')
    || undefined;
}
