import { Download, Languages, Eye, Linkedin } from 'lucide-react';
import type { ChangeEvent } from 'react';
import { PDFDownloadLink } from '@react-pdf/renderer';
import type { ContextData, Language, Profile } from '../types';
import { ATSResumePdf } from './ATSResumePdf';

type TopBarProps = {
  language: Language;
  profileId: string;
  profiles: Profile[];
  onLanguage: (value: Language) => void;
  onProfile: (value: string) => void;
  onSection: (id: string) => void;
  labels: Record<string, string>;
  data: ContextData;
  profile: Profile;
  canDownload: boolean;
};

const DEFAULT_LINKEDIN_URL = 'https://www.linkedin.com/in/michael-ventura-843550108/';

export function TopBar({
  language,
  profileId,
  profiles,
  onLanguage,
  onProfile,
  onSection,
  labels,
  data,
  profile,
  canDownload,
}: TopBarProps) {
  const linkedinUrl = data.person.contact?.linkedin_url || DEFAULT_LINKEDIN_URL;

  return (
    <header className="topbar">
      <a className="brand" href="#/cv/en/solution-architect">
        <span className="brand-mark">MV</span>
        <span>
          MICHAEL VENTURA
          <small>{labels.professionalProfile}</small>
        </span>
      </a>

      <nav className="desktop-nav">
        <button type="button" onClick={() => onSection('experience')}>{labels.navExperience}</button>
        <button type="button" onClick={() => onSection('projects')}>{labels.navProjects}</button>
        <button type="button" onClick={() => onSection('expertise')}>{labels.navSkills}</button>
        <button type="button" onClick={() => onSection('education')}>{labels.navEducation}</button>
      </nav>

      <div className="toolbar">
        <a
          className="social-link linkedin-link"
          href={linkedinUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="LinkedIn"
          title="LinkedIn"
        >
          <Linkedin size={17} />
        </a>

        <a className="preview-link" href={`#/preview/${language}`} title={labels.previewTitle}>
          <Eye size={15} />
        </a>

        <label className="sr-only" htmlFor="profile-select">{labels.profile}</label>
        <select
          id="profile-select"
          value={profileId}
          onChange={(event: ChangeEvent<HTMLSelectElement>) => onProfile(event.target.value)}
        >
          {profiles.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label[language] || item.label.en || item.id}
            </option>
          ))}
        </select>

        <label className="sr-only" htmlFor="language-select">{labels.language}</label>
        <span className="language-icon"><Languages size={16} /></span>
        <select
          id="language-select"
          className="language-select"
          value={language}
          onChange={(event: ChangeEvent<HTMLSelectElement>) => onLanguage(event.target.value as Language)}
        >
          <option value="en">EN</option>
          <option value="es">ES</option>
          <option value="fr">FR</option>
          <option value="pt">PT</option>
        </select>

        {canDownload ? (
          <PDFDownloadLink
            document={<ATSResumePdf data={data} profile={profile} language={language} />}
            fileName={`Michael-Ventura-${profile.id}-${language}-ATS.pdf`}
            className="download-button"
          >
            {({ loading }) => (
              <>
                <Download size={16} />
                <span>{loading ? 'Preparando PDF…' : labels.download}</span>
              </>
            )}
          </PDFDownloadLink>
        ) : (
          <button
            type="button"
            className="download-button"
            disabled
            title={labels.pdfUnavailable || 'PDF unavailable'}
          >
            <Download size={16} />
            <span>{labels.pdfUnavailable || 'PDF unavailable'}</span>
          </button>
        )}
      </div>
    </header>
  );
}
