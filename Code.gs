/**
 * TCN Reflections 2027 - Google Apps Script Backend
 * Free ($0) backend storing submissions in Google Sheets and images in Google Drive.
 *
 * Pre-configured IDs (already created in your Google Drive):
 */
const CONFIG = {
  SPREADSHEET_ID: '1stLvoNw-GSioWbWWuRHf8xocVrOGclCrZ7iRWNobTl4',
  SUBMISSIONS_SHEET: 'Sheet1',
  USAGE_SHEET: 'UsageLog',
  HEADSHOTS_FOLDER_ID: '1N3HsaBbc7I_JOYRDX9jogx-sC6VsQ59S',
  MEMORIES_FOLDER_ID: '1FltOFRv00HciegD56sNZTYPw6fFJvRog',
  CUTOFF_ISO: '2027-01-25T23:59:59+05:00',
  /**
   * Set your private admin credentials inside the private Google Apps Script editor
   * (Extensions -> Apps Script). NEVER commit real passwords to a public GitHub repo.
   *
   * Optional: set ALLOWED_IP in Script Properties to restrict by IP if passed by a proxy,
   * and use one-device lock via ACTIVE_DEVICE_ID in Script Properties.
   */
  ADMIN_USERNAME: 'diocese-trees',
  ADMIN_PASSWORD: 'SET_THIS_ONLY_IN_PRIVATE_APPS_SCRIPT_EDITOR',
  ALLOW_SINGLE_DEVICE_ONLY: true,
  MAX_BASE64_BYTES: 10 * 1024 * 1024, // 10 MB limit per image
};

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function isCampaignOpen() {
  return new Date() <= new Date(CONFIG.CUTOFF_ISO);
}

function saveBase64Image(dataUrl, folderId, filePrefix) {
  if (!dataUrl || typeof dataUrl !== 'string') return { id: '', url: '' };
  const match = dataUrl.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/i);
  if (!match) throw new Error('Invalid image format. Only jpg, png, or webp allowed.');

  const mimeType = match[1].toLowerCase();
  const base64Data = match[2];
  const bytes = Utilities.base64Decode(base64Data);
  if (bytes.length > CONFIG.MAX_BASE64_BYTES) {
    throw new Error('Image exceeds 10 MB limit.');
  }

  const ext = mimeType === 'image/png' ? 'png' : mimeType === 'image/webp' ? 'webp' : 'jpg';
  const fileName = filePrefix + '.' + ext;
  const blob = Utilities.newBlob(bytes, mimeType, fileName);
  const folder = DriveApp.getFolderById(folderId);
  const file = folder.createFile(blob);
  return {
    id: file.getId(),
    url: file.getUrl(),
  };
}

function doPost(e) {
  try {
    const body = JSON.parse((e.postData && e.postData.contents) || '{}');
    const action = body.action || 'submit';
    const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
    const now = new Date().toISOString();

    if (action === 'log') {
      const usageSheet = ss.getSheetByName(CONFIG.USAGE_SHEET);
      usageSheet.appendRow([
        now,
        body.submissionId || '',
        body.eventType || 'unknown',
        body.details || '',
      ]);
      return jsonResponse({ ok: true });
    }

    if (action === 'adminLogin') {
      const user = String(body.username || '').trim();
      const pass = String(body.password || '');
      const deviceId = String(body.deviceId || '').trim();
      if (user !== CONFIG.ADMIN_USERNAME || pass !== CONFIG.ADMIN_PASSWORD) {
        return jsonResponse({ ok: false, error: 'Invalid username or password.' });
      }

      if (CONFIG.ALLOW_SINGLE_DEVICE_ONLY && deviceId) {
        const props = PropertiesService.getScriptProperties();
        const activeDevice = props.getProperty('ACTIVE_DEVICE_ID');
        if (activeDevice && activeDevice !== deviceId) {
          return jsonResponse({ ok: false, error: 'Admin panel is already locked to another device.' });
        }
        props.setProperty('ACTIVE_DEVICE_ID', deviceId);
      }

      const rows = ss.getSheetByName(CONFIG.SUBMISSIONS_SHEET).getDataRange().getValues();
      const headers = rows[0] || [];
      const records = rows.slice(1).map((row) => {
        const obj = {};
        headers.forEach((h, i) => { obj[h] = row[i]; });
        return obj;
      });
      const usageRows = ss.getSheetByName(CONFIG.USAGE_SHEET).getDataRange().getValues();
      return jsonResponse({
        ok: true,
        campaignOpen: isCampaignOpen(),
        cutoff: CONFIG.CUTOFF_ISO,
        stats: {
          totalSubmissions: records.length,
          withMemoryPhoto: records.filter((r) => Boolean(r.MemoryFileId)).length,
          withInstagram: records.filter((r) => Boolean(r.Instagram)).length,
          withLinkedIn: records.filter((r) => Boolean(r.LinkedIn)).length,
          usageEvents: Math.max(0, usageRows.length - 1),
        },
        records: records.reverse(),
      });
    }

    if (action === 'submit') {
      if (!isCampaignOpen()) {
        return jsonResponse({ ok: false, error: 'Campaign closed after 25 January 2027.' });
      }

      const name = String(body.name || '').trim();
      if (!name) return jsonResponse({ ok: false, error: 'Name is required.' });
      if (!body.headshot) return jsonResponse({ ok: false, error: 'Headshot is required.' });

      const submissionId = 'REF-' + Utilities.getUuid().slice(0, 8).toUpperCase();
      const safeName = name.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 40);

      const headshot = saveBase64Image(
        body.headshot,
        CONFIG.HEADSHOTS_FOLDER_ID,
        submissionId + '_' + safeName + '_headshot'
      );

      let memory = { id: '', url: '' };
      if (body.memory) {
        memory = saveBase64Image(
          body.memory,
          CONFIG.MEMORIES_FOLDER_ID,
          submissionId + '_' + safeName + '_memory'
        );
      }

      const sheet = ss.getSheetByName(CONFIG.SUBMISSIONS_SHEET);
      sheet.appendRow([
        now,
        submissionId,
        name,
        String(body.oneWord || '').trim(),
        String(body.bio || '').trim(),
        String(body.majorGoal || '').trim(),
        String(body.motivation || '').trim(),
        String(body.instagram || '').trim(),
        String(body.linkedin || '').trim(),
        headshot.id,
        headshot.url,
        memory.id,
        memory.url,
        String(body.userAgent || '').slice(0, 180),
        'active',
      ]);

      return jsonResponse({
        ok: true,
        submissionId: submissionId,
        campaignOpen: isCampaignOpen(),
      });
    }

    return jsonResponse({ ok: false, error: 'Unknown action.' });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err.message || err) });
  }
}

function doGet(e) {
  const params = (e && e.parameter) || {};
  const action = params.action || 'status';

  if (action === 'status') {
    return jsonResponse({
      ok: true,
      campaignOpen: isCampaignOpen(),
      cutoff: CONFIG.CUTOFF_ISO,
    });
  }

  if (action === 'admin') {
    return jsonResponse({
      ok: false,
      error: 'Use POST action=adminLogin with username and password.',
    });
  }

  return jsonResponse({ ok: false, error: 'Unknown action.' });
}
