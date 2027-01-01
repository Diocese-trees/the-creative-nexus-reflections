# Architecture & Campaign Reuse Guide

**The Creative Nexus - Reflections** (`v1.0.0-reflections-2027`) is a reusable, zero-cost (**$0**) campaign web app and admin panel built to turn member submissions into branded social carousels (JPG, ZIP, and PDF).

Use this document to lock down the current Reflections 2027 release and clone it for any future TCN event, cohort, or brand campaign.

---

## 1. Purpose

- Give community members a fast, mobile-friendly form to generate personalized multi-slide social carousels.
- Boost personal branding and visibility for members with ready-to-post captions for Instagram and LinkedIn.
- Capture submissions, optional social handles, and uploaded images straight into **Google Sheets** and **Google Drive** with zero hosting or database costs.
- Provide a credential-locked `#/admin` panel with live usage stats, inline CSV viewing, CSV export, and direct links to Google Sheets and Drive.

---

## 2. Tech Stack & Libraries

| Layer | Technology | Purpose |
|---|---|---|
| **Framework** | `react` (`^19.0.0`), `react-dom` | UI state, form handling, modals, and live slide preview. |
| **Build Tool** | `vite` (`^6.2.0`), `@vitejs/plugin-react` | Fast local dev server and static production bundle. |
| **Routing** | `react-router-dom` (`HashRouter`) | Client-side routes (`/#/resolutions`, `/#/admin`) compatible with GitHub Pages. |
| **Image Cropping** | `react-easy-crop` | Touch/mouse pan, zoom (`1.0x-3.0x`), and rotation (`-45°` to `+45°`). |
| **Canvas Engine** | Native HTML5 `<canvas>` | Pixel-accurate `1080x1350` compositing over designer JPG/PNG templates with font preloading and dynamic background pixel sampling. |
| **PDF Export** | `jspdf` (`^2.5.2`) | Generates a multi-page LinkedIn-ready carousel PDF. |
| **ZIP Export** | `jszip` (`^3.10.1`) | Bundles all individual JPG slides into one downloadable ZIP. |
| **Backend ($0)** | Google Apps Script (`Code.gs`) | Handles submissions, base64 Drive image uploads, usage logging, and single-device credential-locked admin reads. |
| **Storage ($0)** | Google Sheets + Google Drive | Structured records in Sheets; uploaded images organized in Drive subfolders. |
| **Hosting ($0)** | GitHub Pages (`gh-pages` branch) | Static global hosting with HTTPS. |

---

## 3. Repository Structure

```text
the-creative-nexus-reflections/
├── Code.gs                        # Google Apps Script backend (private creds, Drive/Sheet IDs)
├── template-map.json              # Slide mapping, upload limits, and template notes
├── README.md                      # Quick start & deploy guide
├── ARCHITECTURE.md                # This file (locked reference for reuse)
├── public/
│   ├── assets/                    # TCN favicons, logos, shared fonts
│   ├── fonts/                     # Custom campaign fonts (New Icon Serif, IBM Plex Mono)
│   └── templates/                 # Clean 1080x1350 slide background images
│       ├── slide-1-cover.jpg
│       ├── slide-2-memory.jpg
│       ├── slide-4-reflection-with-images.jpg
│       ├── slide-4-reflection-no-images.jpg
│       └── slide-5-follow.jpg
└── src/
    ├── main.jsx                   # React root + HashRouter
    ├── index.css                  # Brand palette, @font-face rules, mobile layout, modal styles
    ├── App.jsx                    # Header, Footer, ResolutionsPage, AdminPage
    ├── config/
    │   └── campaign.js            # Cutoff date, Sheet/Drive URLs, Apps Script /exec URL
    ├── data/
    │   ├── words.json             # 90-word unique adjective bank + 7 seed nouns
    │   └── captions.js            # 20 Instagram + 20 LinkedIn Brandvegen-style captions
    ├── components/
    │   └── ImageCropModal.jsx     # Interactive zoom/rotate/reset crop modal
    └── lib/
        ├── wordRandomizer.js      # Non-repeating adjective randomizer
        ├── imageUtils.js          # MIME/size validation (10 MB) + client-side compression
        ├── carouselRenderer.js    # Font preloading, pixel sampling, canvas slide generator
        └── exporters.js           # Single JPG, ZIP, and multi-page PDF exporters
```

---

## 4. Data & Request Flow

1. **User Upload:** Browser validates `jpg`/`png`/`webp` and `<= 10 MB`. `ImageCropModal` crops, zooms, and rotates to the exact target aspect ratio.
2. **Font Preload & Render:** `carouselRenderer.js` calls `document.fonts.load(...)` + `document.fonts.ready` before drawing onto `1080x1350` canvases.
3. **Dynamic Masking:** `samplePixelColor()` samples the template's exact background pixel beside replaced text; `fillPaperMask()` blends subtle grain on textured paper templates.
4. **Local Export:** User immediately downloads single JPGs, full ZIP (`jszip`), or multi-page PDF (`jspdf`) straight from browser memory.
5. **Backend Storage:** A compressed JPEG copy (`~1400px`, quality `0.82`) plus form fields POST to the deployed Apps Script `/exec` URL, which writes a row to Google Sheets and saves images into Drive.
6. **Admin Panel (`/#/admin`):** Sends `POST action=adminLogin` with `username`, `password`, and persistent `deviceId`. Apps Script checks credentials against private `Code.gs` config and enforces a single-device lock via `PropertiesService`. Admin can inspect the table, preview/copy/download raw CSV inline, and jump straight to the live Sheet or Drive folder.

---

## 5. How to Clone & Customize for a New Campaign

1. **Clone or copy** this repo (locked at tag `v1.0.0-reflections-2027`) into a new repo.
2. **Replace templates:** Drop new `1080x1350` slide JPG/PNGs into `public/templates/`.
3. **Adjust frame coordinates:** Update the `x, y, width, height, rotation` values inside `src/lib/carouselRenderer.js` (keep `focusY = 0.18–0.35` on portraits so faces stay centered).
4. **Swap fonts (optional):** Place `.otf`/`.ttf`/`.woff2` files in `public/fonts/`, update `@font-face` rules in `src/index.css`, and update the `document.fonts.load(...)` calls in `carouselRenderer.js`.
5. **Swap words & captions:** Edit `src/data/words.json` and `src/data/captions.js`.
6. **Create a new Google Sheet + Drive folders:** Duplicate `Code.gs` into the new Sheet's **Extensions > Apps Script**, paste the new IDs, set a **fresh** `ADMIN_USERNAME` and `ADMIN_PASSWORD` (never commit real passwords to a public repo), and deploy as a Web App (`Execute as: Me`, `Who has access: Anyone`).
7. **Update `src/config/campaign.js`:** Set the new `title`, `cutoffIso`, `sheetUrl`, `driveFolderUrl`, and deployed `appsScriptUrl`.
8. **Build & deploy:** Run `npm run build` and push `dist/` to `gh-pages`.

---

## 6. Security & Maintenance Rules

- Never commit real admin passwords or private keys into a public GitHub repo. Keep credentials strictly inside the private Google Apps Script editor.
- Always select **Version: New version** when redeploying edits in Apps Script.
- Avoid backslashes or quotes inside single-quoted JS password strings in `Code.gs`.
- Remember GitHub Pages and Apps Script Web Apps cannot read real client IP addresses; use credentials + single-device lock (`ACTIVE_DEVICE_ID`) + Google account access on the Sheet and Drive folder.
