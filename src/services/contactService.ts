
import type { Language } from '../types';

export type ContactPayload = {
  senderEmail: string;
  recipient: string;
  subject: string;
  subjectTag: string;
  message: string;
  language: Language;
  profileId: string;
  profileLabel: string;
  pageUrl: string;
  files: File[];
};

type EncodedAttachment = {
  name: string;
  mimeType: string;
  data: string;
};

function fileToBase64(file: File): Promise<EncodedAttachment> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      const result = reader.result;

      if (typeof result !== 'string') {
        reject(new Error(`Could not read file: ${file.name}`));
        return;
      }

      const base64 = result.split(',')[1];

      if (!base64) {
        reject(new Error(`Invalid file encoding: ${file.name}`));
        return;
      }

      resolve({
        name: file.name,
        mimeType: file.type || 'application/octet-stream',
        data: base64
      });
    };

    reader.onerror = () => {
      reject(new Error(`Could not read file: ${file.name}`));
    };

    reader.readAsDataURL(file);
  });
}

export async function submitContact(
  payload: ContactPayload
): Promise<void> {
  const endpoint = (
    import.meta.env.VITE_CONTACT_ENDPOINT as string | undefined
  )?.trim();

  if (
    !endpoint ||
    !endpoint.startsWith('https://script.google.com/macros/s/') ||
    !endpoint.endsWith('/exec')
  ) {
    throw new Error('Invalid VITE_CONTACT_ENDPOINT.');
  }

  if (!payload.senderEmail || !payload.message.trim()) {
    throw new Error('Sender email and message are required.');
  }

  const expectedTag =
    `[PORTFOLIO][LANG:${payload.language.toUpperCase()}` +
    `][PROFILE:${payload.profileId}][TYPE:CONTACT]`;

  if (payload.subjectTag !== expectedTag) {
    throw new Error('Invalid contact subject metadata.');
  }

  const totalBytes = payload.files.reduce(
    (total, file) => total + file.size,
    0
  );

  if (
    payload.files.some(file => file.size > 8 * 1024 * 1024) ||
    totalBytes > 15 * 1024 * 1024
  ) {
    throw new Error('Attachment size limit exceeded.');
  }

  const attachments = await Promise.all(
    payload.files.map(fileToBase64)
  );

  const form = new URLSearchParams();

  form.append('senderEmail', payload.senderEmail);
  form.append('subject', payload.subject);
  form.append('subjectTag', payload.subjectTag);
  form.append('message', payload.message);
  form.append('language', payload.language);
  form.append('profileId', payload.profileId);
  form.append('profileLabel', payload.profileLabel);
  form.append('pageUrl', payload.pageUrl);
  form.append('attachments', JSON.stringify(attachments));

  try {
    await fetch(endpoint, {
      method: 'POST',
      mode: 'no-cors',
      redirect: 'follow',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8'
      },
      body: form.toString()
    });

    // With no-cors, the browser cannot inspect the Apps Script response.
    // Resolution means the request was dispatched, not that Gmail delivery
    // has been independently confirmed.
  } catch (error) {
    console.error('[CONTACT SERVICE]', error);
    throw new Error('Could not connect to the contact endpoint.');
  }
}
