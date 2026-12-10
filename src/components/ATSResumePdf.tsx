import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';
import type { ContextData, Language, Profile } from '../types';
import { localize, localizeWithSource, localizeProficiency } from '../services/localization';
import { getPublishableContent } from '../services/publicationService';
import { groupExperiencesByEmployment } from '../services/profileService';

const s = StyleSheet.create({ page: { paddingTop: 38, paddingBottom: 42, paddingHorizontal: 48, fontFamily: 'Helvetica', fontSize: 9, color: '#17212b', lineHeight: 1.35 }, name: { fontSize: 20, fontWeight: 'bold', marginBottom: 3 }, headline: { fontSize: 11, marginBottom: 5 }, contact: { fontSize: 8, color: '#374151', marginBottom: 12 }, section: { marginTop: 10 }, heading: { fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase', borderBottomWidth: 1, borderBottomColor: '#64748b', paddingBottom: 3, marginBottom: 6 }, summary: { fontSize: 9 }, item: { marginBottom: 7 }, itemTitle: { fontSize: 9, fontWeight: 'bold' }, meta: { fontSize: 8, color: '#374151' }, body: { fontSize: 8.5, marginTop: 2 }, list: { fontSize: 8.5, marginBottom: 3 } });
const t = (value: any, language: Language) => localize(value, language).text;
export function ATSResumePdf({ data, profile, language }: { data: ContextData; profile: Profile; language: Language }) {
  const content = getPublishableContent(data, profile);
  const experienceGroups = groupExperiencesByEmployment(content.experiences);
  const label = t(profile.label, language);
  const summary = t(profile.summary, language);
  const contact = data.person.contact || {};
  const location = [localizeWithSource(data.person.location?.city_localized,data.person.location?.city,language).text, localizeWithSource(data.person.location?.country_localized,data.person.location?.country,language).text].filter(Boolean).join(', ');
  return <Document title={`${data.person.full_name} - ${label}`} author={data.person.full_name} subject="ATS-friendly professional curriculum vitae">
    <Page size="A4" style={s.page}>
      <Text style={s.name}>{data.person.full_name}</Text>
      <Text style={s.headline}>{label}</Text>
      <Text style={s.contact}>{[location, contact.email, contact.phone, contact.github_profile_url || contact.repository_url, contact.instagram_url].filter(Boolean).join(' | ')}</Text>
      <View style={s.section}><Text style={s.heading}>{language === 'fr' ? 'Profil professionnel' : language === 'pt' ? 'Perfil profissional' : language === 'es' ? 'Perfil profesional' : 'Professional Summary'}</Text><Text style={s.summary}>{summary}</Text></View>
      {experienceGroups.length > 0 && <View style={s.section}><Text style={s.heading}>{language === 'fr' ? 'Expérience professionnelle' : language === 'pt' ? 'Experiência profissional' : language === 'es' ? 'Experiencia profesional' : 'Professional Experience'}</Text>{experienceGroups.map(group => <View key={group.key} style={s.item}><Text style={s.itemTitle}>{group.employer}</Text><Text style={s.meta}>{group.start_date || ''} – {group.end_date || (language === 'fr' ? 'Aujourd’hui' : language === 'pt' ? 'Atual' : language === 'es' ? 'Actualidad' : 'Present')} | {localizeWithSource(group.location_localized,group.location,language).text}</Text>{group.roles.map(role => <View key={role.id} style={{ marginTop: 3 }}><Text style={s.itemTitle}>{t(role.title, language)}</Text><Text style={s.body}>{t(role.description, language)}</Text></View>)}</View>)}</View>}
      {content.projects.length > 0 && <View style={s.section}><Text style={s.heading}>{language === 'fr' ? 'Projets sélectionnés' : language === 'pt' ? 'Projetos selecionados' : language === 'es' ? 'Proyectos seleccionados' : 'Selected Projects'}</Text>{content.projects.map(x => <View key={x.id} style={s.item}><Text style={s.itemTitle}>{t(x.name, language)}</Text><Text style={s.body}>{t(x.description, language)}</Text>{x.technologies?.length ? <Text style={s.meta}>{x.technologies.join(' · ')}</Text> : null}{x.repository_url ? <Text style={s.meta}>{x.repository_url}</Text> : null}</View>)}</View>}
      {content.tools.length > 0 && <View style={s.section}><Text style={s.heading}>{language === 'fr' ? 'Compétences techniques' : language === 'pt' ? 'Competências técnicas' : language === 'es' ? 'Competencias técnicas' : 'Technical Skills'}</Text><Text style={s.list}>{content.tools.map(x => x.name).join(' · ')}</Text></View>}
      {content.education.length > 0 && <View style={s.section}><Text style={s.heading}>{language === 'fr' ? 'Formation' : language === 'pt' ? 'Formação' : language === 'es' ? 'Formación' : 'Education'}</Text>{content.education.map(x => <View key={x.id} style={s.item}><Text style={s.itemTitle}>{localizeWithSource(x.program_localized,x.program,language).text}</Text><Text style={s.meta}>{x.institution} | {x.completion_year || x.completion_date || localizeWithSource(x.status_localized,x.status,language).text}</Text></View>)}</View>}
      {content.courses.length > 0 && <View style={s.section}><Text style={s.heading}>{language === 'fr' ? 'Certifications et cours' : language === 'pt' ? 'Certificações e cursos' : language === 'es' ? 'Certificaciones y cursos' : 'Certifications and Courses'}</Text>{content.courses.map(x => <Text key={x.id} style={s.list}>{localizeWithSource(x.name_localized,x.name,language).text}{x.year ? ` — ${x.year}` : ''}</Text>)}</View>}
      {(data.person.languages || []).length > 0 && <View style={s.section}><Text style={s.heading}>{language === 'fr' ? 'Langues' : language === 'pt' ? 'Idiomas' : language === 'es' ? 'Idiomas' : 'Languages'}</Text>{(data.person.languages || []).map(x => <Text key={x.id} style={s.list}>{localizeWithSource(x.name_localized,x.name,language).text} — {localizeProficiency(x.self_reported_proficiency || x.standardized_level, language)}</Text>)}</View>}
    </Page>
  </Document>;
}
