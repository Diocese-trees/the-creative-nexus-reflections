import { useState } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import { CAMPAIGN, isCampaignOpen } from './config/campaign.js';
import { getCaption, randomCaptionIndex, IG_CAPTION_TEMPLATES, LI_CAPTION_TEMPLATES } from './data/captions.js';
import { pickRandomWord } from './lib/wordRandomizer.js';
import { validateImageFile, readFileAsDataUrl, compressForUpload } from './lib/imageUtils.js';
import { renderCarouselSlides } from './lib/carouselRenderer.js';
import { downloadAllAsZip, downloadAsPdf, downloadSingleJpg } from './lib/exporters.js';
import ImageCropModal from './components/ImageCropModal.jsx';

const LOCAL_KEY = 'tcn-reflections-local-submissions';

function saveLocalSubmission(entry) {
  try {
    const prev = JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]');
    localStorage.setItem(LOCAL_KEY, JSON.stringify([entry, ...prev].slice(0, 200)));
  } catch { /* ignore storage errors */ }
}

function Header() {
  return (
    <header className="rf-header">
      <Link to="/" className="rf-brand" aria-label="The Creative Nexus Reflections">
        <svg viewBox="0 0 600 185" className="rf-logo" role="img" aria-label="TCN">
          <path fill="#13294B" d="M 10,12 H 218 L 194,38 H 126 V 118 H 84 V 38 H 10 Z" />
          <path fill="#13294B" d="M 229,12 H 374 V 38 H 254 C 228,38 228,92 254,92 H 374 V 118 H 250 C 176,118 176,34 229,12 Z" />
          <circle cx="318" cy="65" r="21" fill="#C59636" />
          <path fill="#13294B" d="M 386,12 H 434 L 588,118 H 538 L 410,38 H 386 Z" />
          <path fill="#13294B" d="M 386,47 H 410 L 427,58 V 118 H 386 Z" />
          <path fill="#13294B" d="M 547,12 H 588 V 105 L 547,76 Z" />
          <text x="299" y="164" fill="#13294B" fontFamily="'Bank Gothic', 'Michroma', sans-serif" fontSize="22.5" fontWeight="700" letterSpacing="11.2" textAnchor="middle">
            THE CREATIVE NEXUS
          </text>
        </svg>
      </Link>
      <span className="rf-badge">REFLECTIONS 2027</span>
    </header>
  );
}

function Footer() {
  return (
    <footer className="rf-footer">
      <p className="rf-footer__notice">
        <strong>Data &amp; Privacy:</strong> Your name, reflection text, optional handles, and uploaded photos are stored in Google Drive and Sheets solely for the Reflections 2027 campaign (open through 25 January 2027).
      </p>
      <p className="rf-footer__legal">
        © 2027 The Creative Nexus (TCN). All rights reserved. Trademarks belong to The Creative Nexus.
      </p>
    </footer>
  );
}

function ResolutionsPage() {
  const [name, setName] = useState('');
  const [oneWord, setOneWord] = useState('Resilient');
  const [reflection, setReflection] = useState('');
  const [wish, setWish] = useState('');
  const [instagram, setInstagram] = useState('');
  const [linkedin, setLinkedin] = useState('');
  const [frameMode, setFrameMode] = useState('with-images');

  const [headshot, setHeadshot] = useState('');
  const [memory, setMemory] = useState('');
  const [extra, setExtra] = useState('');
  const [cropJob, setCropJob] = useState(null);

  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [slides, setSlides] = useState([]);
  const [copiedKey, setCopiedKey] = useState('');
  const [igIdx, setIgIdx] = useState(0);
  const [liIdx, setLiIdx] = useState(0);

  const campaignOpen = isCampaignOpen();

  const handleFile = async (e, slot, aspect, title, setter) => {
    const file = e.target.files?.[0];
    if (!file) { setter(''); return; }
    const err = validateImageFile(file);
    if (err) { setError(err); e.target.value = ''; return; }
    setError('');
    const url = await readFileAsDataUrl(file);
    setCropJob({ slot, aspect, title, src: url, setter });
    e.target.value = '';
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) { setError('Please enter your name.'); return; }
    if (!headshot) { setError('Please upload your headshot (Photo 1).'); return; }

    setBusy(true);
    try {
      const rendered = await renderCarouselSlides({
        name: name.trim(),
        oneWord: oneWord.trim() || 'Resilient',
        reflection: reflection.trim(),
        wish: wish.trim(),
        instagram: instagram.trim(),
        linkedin: linkedin.trim(),
        frameMode,
        headshotUrl: headshot,
        memoryUrl: memory,
        extraUrl: extra,
      });
      setSlides(rendered);

      const entry = {
        Timestamp: new Date().toISOString(),
        Name: name.trim(),
        OneWord: oneWord.trim(),
        Bio: reflection.trim(),
        MajorGoal: wish.trim(),
        Instagram: instagram.trim(),
        LinkedIn: linkedin.trim(),
        HasMemory: Boolean(memory),
        HasExtra: Boolean(extra),
      };
      saveLocalSubmission(entry);

      if (CAMPAIGN.appsScriptUrl) {
        const compressedHeadshot = await compressForUpload(headshot);
        const compressedMemory = memory ? await compressForUpload(memory) : '';
        fetch(CAMPAIGN.appsScriptUrl, {
          method: 'POST',
          mode: 'no-cors',
          body: JSON.stringify({
            action: 'submit',
            name: name.trim(),
            oneWord: oneWord.trim(),
            bio: reflection.trim(),
            majorGoal: wish.trim(),
            motivation: '',
            instagram: instagram.trim(),
            linkedin: linkedin.trim(),
            headshot: compressedHeadshot,
            memory: compressedMemory,
            userAgent: navigator.userAgent,
          }),
        }).catch(() => {});
      }
    } catch (err) {
      setError(err.message || 'Could not generate carousel.');
    } finally {
      setBusy(false);
    }
  };

  const copyText = (key, text) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 1800);
    });
  };

  const vars = { name, word: oneWord, reflection, wish, instagram, linkedin };
  const igCaption = getCaption('instagram', igIdx, vars);
  const liCaption = getCaption('linkedin', liIdx, vars);
  const safeFile = (name || 'tcn-reflections-2027').toLowerCase().replace(/[^a-z0-9]+/g, '-');

  if (!campaignOpen) {
    return (
      <main className="rf-main">
        <div className="rf-card">
          <h1>Campaign closed</h1>
          <p className="rf-muted">Reflections 2027 closed after 25 January 2027. Thank you for participating.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="rf-main">
      <section className="rf-intro">
        <p className="rf-kicker">The Creative Nexus</p>
        <h1>Reflections 2027</h1>
        <p className="rf-muted">Build your New Year carousel in under a minute. Open until 25 January 2027.</p>
      </section>

      <form className="rf-card rf-form" onSubmit={handleGenerate}>
        <div className="rf-grid2">
          <label>
            Your name *
            <input type="text" required placeholder="e.g. Ayesha Khan" value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label>
            Your 2027 word *
            <div className="rf-word-row">
              <input type="text" required value={oneWord} onChange={(e) => setOneWord(e.target.value)} />
              <button type="button" className="rf-btn rf-btn--outline" onClick={() => setOneWord(pickRandomWord(oneWord))}>
                Randomize
              </button>
            </div>
          </label>
        </div>

        <label>
          Your one reflection (Slide 3)
          <textarea
            rows="3"
            maxLength={200}
            placeholder="What you learned, loved, or look back on for motivation."
            value={reflection}
            onChange={(e) => setReflection(e.target.value)}
          />
        </label>

        <div className="rf-toggle">
          <span>Reflection frame style:</span>
          <button
            type="button"
            className={`rf-chip ${frameMode === 'with-images' ? 'is-active' : ''}`}
            onClick={() => setFrameMode('with-images')}
          >
            With images
          </button>
          <button
            type="button"
            className={`rf-chip ${frameMode === 'no-images' ? 'is-active' : ''}`}
            onClick={() => setFrameMode('no-images')}
          >
            Without images
          </button>
        </div>

        {frameMode === 'no-images' && (
          <label>
            I wish to become... (replaces &quot;?&quot;)
            <input type="text" placeholder="e.g. fearless, steady, independent" value={wish} onChange={(e) => setWish(e.target.value)} />
          </label>
        )}

        <div className="rf-upload-guide">
          <h3>Photo Uploads (JPG, PNG, WebP · max 10 MB each)</h3>
          <p className="rf-muted">Upload up to 3 photos. Each photo opens a crop tool so you can frame it before generating.</p>

          <div className="rf-upload-row">
            <div className="rf-upload-meta">
              <strong>Photo 1: Headshot *</strong>
              <small>Used on Slide 1 and the Follow My Journey slide.</small>
            </div>
            <div className="rf-upload-actions">
              <label className="rf-file-btn">
                {headshot ? 'Replace Photo' : 'Choose Headshot'}
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => handleFile(e, 'headshot', 396 / 480, 'Crop Headshot (Photo 1)', setHeadshot)} />
              </label>
              {headshot && (
                <div className="rf-thumb">
                  <img src={headshot} alt="Cropped headshot preview" />
                  <button type="button" className="rf-link-btn" onClick={() => setCropJob({ slot: 'headshot', aspect: 396 / 480, title: 'Re-crop Headshot', src: headshot, setter: setHeadshot })}>Adjust</button>
                </div>
              )}
            </div>
          </div>

          <div className="rf-upload-row">
            <div className="rf-upload-meta">
              <strong>Photo 2: Proudest memory (Optional)</strong>
              <small>Used on Slide 2 and Slide 3 main frame. Skipped if empty.</small>
            </div>
            <div className="rf-upload-actions">
              <label className="rf-file-btn">
                {memory ? 'Replace Photo' : 'Choose Memory'}
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => handleFile(e, 'memory', 768 / 558, 'Crop Proudest Memory (Photo 2)', setMemory)} />
              </label>
              {memory && (
                <div className="rf-thumb">
                  <img src={memory} alt="Cropped memory preview" />
                  <button type="button" className="rf-link-btn" onClick={() => setCropJob({ slot: 'memory', aspect: 768 / 558, title: 'Re-crop Memory', src: memory, setter: setMemory })}>Adjust</button>
                  <button type="button" className="rf-link-btn" onClick={() => setMemory('')}>Remove</button>
                </div>
              )}
            </div>
          </div>

          <div className="rf-upload-row">
            <div className="rf-upload-meta">
              <strong>Photo 3: Extra highlight (Optional)</strong>
              <small>Replaces your headshot inside the small Slide 3 postage stamp.</small>
            </div>
            <div className="rf-upload-actions">
              <label className="rf-file-btn">
                {extra ? 'Replace Photo' : 'Choose Extra'}
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => handleFile(e, 'extra', 268 / 184, 'Crop Highlight Stamp (Photo 3)', setExtra)} />
              </label>
              {extra && (
                <div className="rf-thumb">
                  <img src={extra} alt="Cropped highlight preview" />
                  <button type="button" className="rf-link-btn" onClick={() => setCropJob({ slot: 'extra', aspect: 268 / 184, title: 'Re-crop Highlight', src: extra, setter: setExtra })}>Adjust</button>
                  <button type="button" className="rf-link-btn" onClick={() => setExtra('')}>Remove</button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="rf-grid2">
          <label>
            LinkedIn handle (optional)
            <input type="text" placeholder="yourname" value={linkedin} onChange={(e) => setLinkedin(e.target.value)} />
          </label>
          <label>
            Instagram handle (optional)
            <input type="text" placeholder="yourhandle" value={instagram} onChange={(e) => setInstagram(e.target.value)} />
          </label>
        </div>

        {error && <p className="rf-error">{error}</p>}

        <button type="submit" className="rf-btn rf-btn--primary" disabled={busy}>
          {busy ? 'Generating carousel...' : 'Generate My Carousel'}
        </button>
      </form>

      {slides.length > 0 && (
        <section className="rf-results">
          <div className="rf-results__head">
            <h2>Your Carousel ({slides.length} slides)</h2>
            <div className="rf-actions">
              <button type="button" className="rf-btn rf-btn--primary" onClick={() => downloadAsPdf(slides, safeFile)}>
                Download PDF
              </button>
              <button type="button" className="rf-btn rf-btn--outline" onClick={() => downloadAllAsZip(slides, safeFile)}>
                Download All JPGs (ZIP)
              </button>
            </div>
          </div>

          <div className="rf-slides">
            {slides.map((s, idx) => (
              <div key={s.id} className="rf-slide-card">
                <img src={s.dataUrl} alt={s.label} />
                <div className="rf-slide-meta">
                  <span>{idx + 1}. {s.label}</span>
                  <button type="button" onClick={() => downloadSingleJpg(s.dataUrl, `${idx + 1}-${s.id}.jpg`)}>
                    JPG
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="rf-captions">
            <div className="rf-card">
              <div className="rf-results__head" style={{ marginBottom: '0.75rem' }}>
                <h3 style={{ margin: 0 }}>Instagram Caption ({igIdx + 1}/{IG_CAPTION_TEMPLATES.length})</h3>
                <button type="button" className="rf-btn rf-btn--outline" onClick={() => setIgIdx(randomCaptionIndex('instagram', igIdx))}>
                  Randomize
                </button>
              </div>
              <div className="rf-caption-item">
                <p style={{ whiteSpace: 'pre-line' }}>{igCaption}</p>
                <button type="button" className="rf-btn rf-btn--primary" onClick={() => copyText('ig', igCaption)}>
                  {copiedKey === 'ig' ? 'Copied' : 'Copy Instagram Caption'}
                </button>
              </div>
            </div>
            <div className="rf-card">
              <div className="rf-results__head" style={{ marginBottom: '0.75rem' }}>
                <h3 style={{ margin: 0 }}>LinkedIn Caption ({liIdx + 1}/{LI_CAPTION_TEMPLATES.length})</h3>
                <button type="button" className="rf-btn rf-btn--outline" onClick={() => setLiIdx(randomCaptionIndex('linkedin', liIdx))}>
                  Randomize
                </button>
              </div>
              <div className="rf-caption-item">
                <p style={{ whiteSpace: 'pre-line' }}>{liCaption}</p>
                <button type="button" className="rf-btn rf-btn--primary" onClick={() => copyText('li', liCaption)}>
                  {copiedKey === 'li' ? 'Copied' : 'Copy LinkedIn Caption'}
                </button>
              </div>
            </div>
          </div>
        </section>
      )}
      {cropJob && (
        <ImageCropModal
          src={cropJob.src}
          aspect={cropJob.aspect}
          title={cropJob.title}
          onCancel={() => setCropJob(null)}
          onConfirm={(croppedUrl) => {
            cropJob.setter(croppedUrl);
            setCropJob(null);
          }}
        />
      )}
    </main>
  );
}

const DEVICE_KEY = 'tcn-reflections-device-id';
function getOrCreateDeviceId() {
  let id = localStorage.getItem(DEVICE_KEY);
  if (!id) {
    id = 'dev-' + Math.random().toString(36).slice(2) + '-' + Date.now().toString(36);
    localStorage.setItem(DEVICE_KEY, id);
  }
  return id;
}

function AdminPage() {
  const SESSION_KEY = 'tcn-reflections-admin-user';
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [signedInUser, setSignedInUser] = useState(() => sessionStorage.getItem(SESSION_KEY) || '');
  const [showCsv, setShowCsv] = useState(false);
  const [copiedCsv, setCopiedCsv] = useState(false);
  const [records, setRecords] = useState(() => {
    try { return JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]'); } catch { return []; }
  });
  const [statusMsg, setStatusMsg] = useState('');

  const buildCsvText = () => {
    if (!records.length) return 'No submissions yet.';
    const keys = Object.keys(records[0]);
    const lines = [
      keys.join(','),
      ...records.map((r) => keys.map((k) => `"${String(r[k] ?? '').replace(/"/g, '""')}"`).join(',')),
    ];
    return lines.join('\n');
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    const u = username.trim();
    if (!u || !password) return;

    if (CAMPAIGN.appsScriptUrl) {
      setStatusMsg('Signing in...');
      try {
        const res = await fetch(CAMPAIGN.appsScriptUrl, {
          method: 'POST',
          body: JSON.stringify({
            action: 'adminLogin',
            username: u,
            password,
            deviceId: getOrCreateDeviceId(),
          }),
        });
        const data = await res.json();
        if (!data.ok) {
          setStatusMsg(data.error || 'Invalid username or password.');
          return;
        }
        setRecords(data.records || []);
        setSignedInUser(u);
        sessionStorage.setItem(SESSION_KEY, u);
        setStatusMsg(`Loaded ${(data.records || []).length} live records from Google Sheets.`);
      } catch {
        setStatusMsg('Could not reach Apps Script endpoint.');
      }
      return;
    }

    // Local preview mode until Apps Script /exec URL is configured
    setSignedInUser(u);
    sessionStorage.setItem(SESSION_KEY, u);
    setStatusMsg('Signed in (local preview). Connect Apps Script /exec URL to enforce server-side credentials.');
  };

  const handleLogout = () => {
    sessionStorage.removeItem(SESSION_KEY);
    setSignedInUser('');
    setUsername('');
    setPassword('');
    setShowCsv(false);
    setStatusMsg('');
  };

  const exportCsv = () => {
    if (!records.length) return;
    const blob = new Blob([buildCsvText()], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tcn-reflections-2027-export.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyCsv = () => {
    navigator.clipboard.writeText(buildCsvText()).then(() => {
      setCopiedCsv(true);
      setTimeout(() => setCopiedCsv(false), 1800);
    });
  };

  if (!signedInUser) {
    return (
      <main className="rf-main">
        <form className="rf-card rf-form" style={{ maxWidth: 460, margin: '2rem auto' }} onSubmit={handleLogin}>
          <p className="rf-kicker">Protected Area</p>
          <h1>Admin Login</h1>
          <p className="rf-muted">Sign in with your admin username and password.</p>
          <label>
            Username
            <input
              type="text"
              required
              autoComplete="username"
              placeholder="admin"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </label>
          <label>
            Password
            <input
              type="password"
              required
              autoComplete="current-password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          {statusMsg && <p className="rf-error">{statusMsg}</p>}
          <button type="submit" className="rf-btn rf-btn--primary">Sign In</button>
          <a href={CAMPAIGN.sheetUrl} target="_blank" rel="noopener noreferrer" className="rf-btn rf-btn--outline">
            Open Google Sheet (Google Login)
          </a>
        </form>
      </main>
    );
  }

  return (
    <main className="rf-main">
      <div className="rf-card">
        <div className="rf-results__head">
          <div>
            <p className="rf-kicker">Signed in as {signedInUser}</p>
            <h1>Reflections 2027 Records</h1>
          </div>
          <button type="button" className="rf-btn rf-btn--outline" onClick={handleLogout}>
            Sign Out
          </button>
        </div>

        {statusMsg && <p className="rf-muted" style={{ marginTop: '0.5rem' }}>{statusMsg}</p>}

        <div className="rf-actions" style={{ marginTop: '1rem' }}>
          <a href={CAMPAIGN.sheetUrl} target="_blank" rel="noopener noreferrer" className="rf-btn rf-btn--primary">
            Open Live Google Sheet
          </a>
          <a href={CAMPAIGN.driveFolderUrl} target="_blank" rel="noopener noreferrer" className="rf-btn rf-btn--outline">
            Open Drive Uploads
          </a>
          <button type="button" className="rf-btn rf-btn--outline" onClick={() => setShowCsv((v) => !v)}>
            {showCsv ? 'Hide CSV' : 'View CSV'}
          </button>
          <button type="button" className="rf-btn rf-btn--outline" onClick={exportCsv}>Download CSV</button>
        </div>

        {showCsv && (
          <div style={{ marginTop: '1rem' }}>
            <div className="rf-results__head" style={{ marginBottom: '0.5rem' }}>
              <strong style={{ color: 'var(--navy)', fontSize: '0.88rem' }}>Live CSV Preview</strong>
              <button type="button" className="rf-btn rf-btn--outline" onClick={copyCsv}>
                {copiedCsv ? 'Copied' : 'Copy CSV'}
              </button>
            </div>
            <pre className="rf-csv-view">{buildCsvText()}</pre>
          </div>
        )}

        <div className="rf-stats">
          <div><strong>{records.length}</strong><span>Submissions</span></div>
          <div><strong>{records.filter((r) => r.Instagram).length}</strong><span>With Instagram</span></div>
          <div><strong>{records.filter((r) => r.LinkedIn).length}</strong><span>With LinkedIn</span></div>
        </div>

        <div className="rf-table-wrap">
          <table className="rf-table">
            <thead>
              <tr><th>Date</th><th>Name</th><th>Word</th><th>Instagram</th><th>LinkedIn</th></tr>
            </thead>
            <tbody>
              {records.map((r, i) => (
                <tr key={i}>
                  <td>{String(r.Timestamp || '').slice(0, 10)}</td>
                  <td>{r.Name}</td>
                  <td>{r.OneWord}</td>
                  <td>{r.Instagram}</td>
                  <td>{r.LinkedIn}</td>
                </tr>
              ))}
              {records.length === 0 && (
                <tr><td colSpan="5" className="rf-muted">No submissions yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}

export default function App() {
  return (
    <div className="rf-shell">
      <Header />
      <Routes>
        <Route path="/" element={<ResolutionsPage />} />
        <Route path="/resolutions" element={<ResolutionsPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="*" element={<ResolutionsPage />} />
      </Routes>
      <Footer />
    </div>
  );
}
