
function doPost(e) {
  try {
    const props = PropertiesService.getScriptProperties();
    const recipient = String(
      props.getProperty('CONTACT_RECIPIENT') || ''
    ).trim();

    if (!recipient) {
      throw new Error('Missing Script Property: CONTACT_RECIPIENT.');
    }

    if (!e || !e.parameter) {
      throw new Error('Missing POST parameters.');
    }

    const p = e.parameter;

    const sender = String(p.senderEmail || '').trim();
    const subject = String(p.subject || '').trim();
    const subjectTag = String(p.subjectTag || '').trim();
    const message = String(p.message || '').trim();
    const language = String(p.language || '').toLowerCase().trim();
    const profileId = String(p.profileId || '').trim();
    const profileLabel = String(p.profileLabel || '').trim();
    const pageUrl = String(p.pageUrl || '').trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(sender)) {
      throw new Error('Invalid sender email.');
    }

    if (!message) {
      throw new Error('Message is required.');
    }

    if (!/^(en|es|fr|pt)$/.test(language)) {
      throw new Error('Invalid language.');
    }

    if (!/^[a-z0-9-]+$/.test(profileId)) {
      throw new Error('Invalid profile id.');
    }

    const expectedTag =
      `[PORTFOLIO][LANG:${language.toUpperCase()}` +
      `][PROFILE:${profileId}][TYPE:CONTACT]`;

    if (subjectTag !== expectedTag) {
      throw new Error('Subject metadata does not match.');
    }

    if (!subject || subject.length > 140) {
      throw new Error('Invalid email subject.');
    }

    let attachmentData;

    try {
      attachmentData = JSON.parse(p.attachments || '[]');
    } catch (error) {
      throw new Error('Invalid attachment JSON.');
    }

    if (!Array.isArray(attachmentData)) {
      throw new Error('Attachments must be an array.');
    }

    const blobs = [];
    let totalBytes = 0;

    attachmentData.forEach(function(file) {
      const name = String(file.name || 'attachment')
        .replace(/[\\/:*?"<>|]/g, '_')
        .slice(0, 120);

      const mimeType = String(
        file.mimeType || 'application/octet-stream'
      );

      const data = String(file.data || '');

      if (!data) {
        throw new Error('Attachment data is empty.');
      }

      const bytes = Utilities.base64Decode(data);

      if (bytes.length > 8 * 1024 * 1024) {
        throw new Error('An attachment exceeds 8 MB.');
      }

      totalBytes += bytes.length;

      blobs.push(
        Utilities.newBlob(bytes, mimeType, name)
      );
    });

    if (totalBytes > 15 * 1024 * 1024) {
      throw new Error('Attachments exceed 15 MB total.');
    }

    const body = [
      'Hello Michael,',
      '',
      'You have received a new message from your portfolio.',
      '',
      'CONTACT DETAILS',
      '--------------------------------',
      'Sender: ' + sender,
      'Profile: ' + profileLabel,
      'Profile ID: ' + profileId,
      'Language: ' + language.toUpperCase(),
      'Page: ' + pageUrl,
      '',
      'MESSAGE',
      '--------------------------------',
      message,
      '',
      '--------------------------------',
      'Michael Ventura Portfolio'
    ].join('\n');

    GmailApp.sendEmail(recipient, subject, body, {
      replyTo: sender,
      name: 'Michael Ventura | Portfolio',
      attachments: blobs
    });

    console.log('CONTACT SUCCESS: Email sent to ' + recipient);

    return ContentService
      .createTextOutput(JSON.stringify({
        ok: true,
        message: 'Email sent successfully.'
      }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    console.error(
      'CONTACT ERROR: ' +
      (error && error.stack ? error.stack : error)
    );

    return ContentService
      .createTextOutput(JSON.stringify({
        ok: false,
        error: String(error.message || error)
      }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function testDoPost() {
  const language = 'en';
  const profileId = 'solution-architect';

  const testEvent = {
    parameter: {
      senderEmail: 'test@example.com',
      subject: 'Professional Inquiry | Solutions Architect | Portfolio Contact',
      subjectTag:
        '[PORTFOLIO][LANG:EN][PROFILE:solution-architect][TYPE:CONTACT]',
      message: 'This is a simulated contact form submission for testing.',
      language: language,
      profileId: profileId,
      profileLabel: 'Solutions Architect',
      pageUrl: 'http://localhost:5173/solution-architect/en',
      attachments: '[]'
    }
  };

  const result = doPost(testEvent);
  console.log(result.getContent());
}

function testGmailAuthorization() {
  const recipient = PropertiesService
    .getScriptProperties()
    .getProperty('CONTACT_RECIPIENT');

  if (!recipient) {
    throw new Error('Set CONTACT_RECIPIENT in Script Properties first.');
  }

  GmailApp.sendEmail(
    recipient,
    '[PORTFOLIO][TEST][GMAIL-AUTH]',
    'Google Apps Script Gmail authorization is working.'
  );
}
