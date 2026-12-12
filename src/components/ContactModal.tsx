
import { useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import type { Language } from '../types';
import { submitContact } from '../services/contactService';
import '../styles/ContactModal.css';

type Props = {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  profileId: string;
  profileLabel: string;
  recipient: string;
};

const copy = {
  en: {
    title: 'Let’s start a conversation',
    subtitle: 'Have an opportunity or an idea? I’d love to hear from you.',
    from: 'Your email address', to: 'Sending to', subject: 'Email subject',
    message: 'Your message', files: 'Attachments', optional: 'Optional',
    send: 'Send message', cancel: 'Cancel', sending: 'Sending message…',
    required: 'Your email and message are required.',
    invalid: 'Please enter a valid email address.',
    failed: 'We could not submit your message. Please try again.',
    success: 'Your message was sent successfully!',
    size: 'Each file must be 8 MB or smaller (15 MB total).',
    attachHint: 'Add a CV, portfolio, or supporting document',
    close: 'Close contact form'
  },
  es: {
    title: 'Hablemos',
    subtitle: '¿Tienes una oportunidad o una idea? Me encantará conocerla.',
    from: 'Tu correo electrónico', to: 'Se enviará a',
    subject: 'Asunto del correo', message: 'Tu mensaje',
    files: 'Archivos adjuntos', optional: 'Opcional',
    send: 'Enviar mensaje', cancel: 'Cancelar', sending: 'Enviando mensaje…',
    required: 'El correo y el mensaje son obligatorios.',
    invalid: 'Introduce una dirección de correo válida.',
    failed: 'No pudimos enviar tu mensaje. Inténtalo nuevamente.',
    success: '¡Tu mensaje se envió correctamente!',
    size: 'Cada archivo debe pesar 8 MB o menos (15 MB en total).',
    attachHint: 'Adjunta tu CV, portafolio o un documento de apoyo',
    close: 'Cerrar formulario de contacto'
  },
  fr: {
    title: 'Faisons connaissance',
    subtitle: 'Une opportunité ou une idée ? Je serais ravi d’en discuter.',
    from: 'Votre adresse e-mail', to: 'Envoyé à',
    subject: 'Objet de l’e-mail', message: 'Votre message',
    files: 'Pièces jointes', optional: 'Facultatif',
    send: 'Envoyer le message', cancel: 'Annuler', sending: 'Envoi en cours…',
    required: 'Votre e-mail et votre message sont obligatoires.',
    invalid: 'Veuillez saisir une adresse e-mail valide.',
    failed: 'Votre message n’a pas pu être envoyé. Veuillez réessayer.',
    success: 'Votre message a été envoyé avec succès !',
    size: 'Chaque fichier doit faire 8 Mo maximum (15 Mo au total).',
    attachHint: 'Ajoutez un CV, un portfolio ou un document utile',
    close: 'Fermer le formulaire de contact'
  },
  pt: {
    title: 'Vamos conversar',
    subtitle: 'Tem uma oportunidade ou uma ideia? Será um prazer conversar.',
    from: 'Seu endereço de e-mail', to: 'Será enviado para',
    subject: 'Assunto do e-mail', message: 'Sua mensagem',
    files: 'Anexos', optional: 'Opcional',
    send: 'Enviar mensagem', cancel: 'Cancelar',
    sending: 'Enviando mensagem…',
    required: 'Seu e-mail e sua mensagem são obrigatórios.',
    invalid: 'Informe um endereço de e-mail válido.',
    failed: 'Não foi possível enviar sua mensagem. Tente novamente.',
    success: 'Sua mensagem foi enviada com sucesso!',
    size: 'Cada arquivo deve ter até 8 MB (15 MB no total).',
    attachHint: 'Anexe seu currículo, portfólio ou documento de apoio',
    close: 'Fechar formulário de contato'
  }
} as const;

const friendlySubject: Record<Language, (profile: string) => string> = {
  en: p => `Professional Inquiry | ${p} | Portfolio Contact`,
  es: p => `Consulta profesional | ${p} | Contacto desde el portafolio`,
  fr: p => `Demande professionnelle | ${p} | Contact via portfolio`,
  pt: p => `Consulta profissional | ${p} | Contato pelo portfólio`
};

const draft: Record<Language, (profile: string) => string> = {
  en: p => `Hello Michael,

I am contacting you regarding your professional profile as a ${p}. I would like to discuss a potential professional opportunity or collaboration.

I look forward to hearing from you.

Best regards,`,
  es: p => `Hola Michael:

Me pongo en contacto contigo en relación con tu perfil profesional como ${p}. Me gustaría conversar sobre una posible oportunidad profesional o colaboración.

Quedo atento/a a tu respuesta.

Saludos,`,
  fr: p => `Bonjour Michael,

Je vous contacte concernant votre profil professionnel en tant que ${p}. Je souhaiterais échanger avec vous au sujet d'une éventuelle opportunité professionnelle ou collaboration.

Dans l'attente de votre retour.

Cordialement,`,
  pt: p => `Olá Michael,

Estou entrando em contato sobre seu perfil profissional como ${p}. Gostaria de conversar sobre uma possível oportunidade profissional ou colaboração.

Aguardo seu retorno.

Atenciosamente,`
};

export function ContactModal({
  isOpen,
  onClose,
  language,
  profileId,
  profileLabel,
  recipient
}: Props) {
  const t = copy[language] || copy.en;

  const subject = (friendlySubject[language] || friendlySubject.en)(
    profileLabel
  );

  const subjectTag = useMemo(
    () =>
      `[PORTFOLIO][LANG:${language.toUpperCase()}][PROFILE:${profileId}][TYPE:CONTACT]`,
    [language, profileId]
  );

  const [senderEmail, setSenderEmail] = useState('');
  const [message, setMessage] = useState(draft[language](profileLabel));
  const [files, setFiles] = useState<File[]>([]);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [notice, setNotice] = useState('');

  const fileRef = useRef<HTMLInputElement>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Clear the timer if the component unmounts.
  useEffect(() => {
    return () => {
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  // Initialize the form when the modal opens.
  useEffect(() => {
    if (!isOpen) return;

    setSenderEmail('');
    setMessage(draft[language](profileLabel));
    setFiles([]);
    setSending(false);
    setSent(false);
    setNotice('');

    if (fileRef.current) {
      fileRef.current.value = '';
    }
  }, [isOpen, language, profileId, profileLabel]);

  const clearForm = () => {
    setSenderEmail('');
    setMessage(draft[language](profileLabel));
    setFiles([]);
    setNotice('');
    setSent(false);

    if (fileRef.current) {
      fileRef.current.value = '';
    }
  };

  const handleClose = () => {
    if (sending) return;

    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }

    // The content is cleared only when the modal closes.
    clearForm();
    onClose();
  };

  // Keyboard and background scroll management.
  useEffect(() => {
    if (!isOpen) return;

    const keyHandler = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !sending) {
        handleClose();
      }
    };

    document.addEventListener('keydown', keyHandler);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', keyHandler);
      document.body.style.overflow = '';
    };
  }, [isOpen, sending]);

  if (!isOpen) return null;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (sending || sent) return;

    setNotice('');

    if (!senderEmail.trim() || !message.trim()) {
      setNotice(t.required);
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(senderEmail.trim())) {
      setNotice(t.invalid);
      return;
    }

    if (
      files.some(file => file.size > 8 * 1024 * 1024) ||
      files.reduce((total, file) => total + file.size, 0) >
        15 * 1024 * 1024
    ) {
      setNotice(t.size);
      return;
    }

    setSending(true);

    try {
      await submitContact({
        senderEmail: senderEmail.trim(),
        recipient,
        subject,
        subjectTag,
        message: message.trim(),
        language,
        profileId,
        profileLabel,
        pageUrl: window.location.href,
        files
      });

      // Keep all form data visible during the success period.
      setSent(true);
      setNotice(t.success);

      // Close and clear the modal after exactly five seconds.
      closeTimerRef.current = setTimeout(() => {
        handleClose();
      }, 5000);

    } catch (error) {
      console.error('[CONTACT FORM]', error);
      setNotice(t.failed);
    } finally {
      setSending(false);
    }
  }

  return (
    <div
      className="contact-overlay"
      onMouseDown={event => {
        if (
          event.target === event.currentTarget &&
          !sending
        ) {
          handleClose();
        }
      }}
    >
      <section
        className="contact-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="contact-title"
      >
        <div className="contact-modal__accent" />

        <header className="contact-modal__header">
          <div className="contact-modal__intro">
            <span className="contact-modal__eyebrow">
              GET IN TOUCH
            </span>

            <h2 id="contact-title">{t.title}</h2>
            <p>{t.subtitle}</p>

            <div className="contact-modal__profile">
              {profileLabel} <span>·</span> {language.toUpperCase()}
            </div>
          </div>

          <button
            type="button"
            className="contact-modal__close"
            onClick={handleClose}
            disabled={sending}
            aria-label={t.close}
          >
            ×
          </button>
        </header>

        <form className="contact-form" onSubmit={handleSubmit}>
          <div className="contact-form__grid">
            <label className="contact-field">
              <span>{t.from} <b>*</b></span>

              <input
                type="email"
                required
                autoComplete="email"
                placeholder="name@company.com"
                value={senderEmail}
                onChange={event => setSenderEmail(event.target.value)}
                disabled={sending || sent}
              />
            </label>

            <label className="contact-field">
              <span>{t.to}</span>
              <input value={recipient} readOnly />
            </label>
          </div>

          <label className="contact-field">
            <span>{t.subject}</span>
            <input value={subject} readOnly />
          </label>

          <label className="contact-field">
            <span>{t.message} <b>*</b></span>

            <textarea
              rows={7}
              required
              value={message}
              onChange={event => setMessage(event.target.value)}
              disabled={sending || sent}
            />
          </label>

          <div className="contact-field">
            <span>
              {t.files} <small>{t.optional}</small>
            </span>

            <label className="contact-upload">
              <input
                ref={fileRef}
                type="file"
                multiple
                disabled={sending || sent}
                onChange={event =>
                  setFiles(Array.from(event.target.files || []))
                }
              />

              <span className="contact-upload__icon">＋</span>

              <span>
                <strong>{t.files}</strong>
                <small>{t.attachHint}</small>
              </span>
            </label>
          </div>

          {files.length > 0 && (
            <ul className="contact-file-list">
              {files.map((file, index) => (
                <li key={`${file.name}-${index}`}>
                  {file.name}{' '}
                  <small>
                    ({Math.ceil(file.size / 1024)} KB)
                  </small>
                </li>
              ))}
            </ul>
          )}

          {notice && (
            <p
              className={`contact-notice ${
                sent ? 'is-success' : 'is-error'
              }`}
              role="status"
              aria-live="polite"
            >
              {notice}
            </p>
          )}

          <footer className="contact-modal__footer">
            <button
              type="button"
              className="contact-button contact-button--secondary"
              onClick={handleClose}
              disabled={sending}
            >
              {t.cancel}
            </button>

            <button
              type="submit"
              className="contact-button contact-button--primary"
              disabled={sending || sent || !recipient}
            >
              {sending ? t.sending : sent ? t.success : t.send}
              {!sending && !sent && (
                <span aria-hidden="true"> →</span>
              )}
            </button>
          </footer>

          <p className="contact-modal__privacy">
            Your email address is used only to reply to your message.
          </p>
        </form>
      </section>
    </div>
  );
}
