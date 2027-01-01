# The Creative Nexus - Reflections

An interactive web app allowing members to participate in campaigns like **Reflections**, a New Year carousel generator built to give users a boost on their personal profile and promote personal branding.

## Live Links
- **Generator (Unlisted):** https://diocese-trees.github.io/the-creative-nexus-reflections/#/resolutions
- **Admin Panel:** https://diocese-trees.github.io/the-creative-nexus-reflections/#/admin

## Features
- **Exact Creative Director Templates (`1080x1350`, 4:5 portrait):** Composites user photos and copy directly onto the supplied slide designs.
- **Interactive Image Cropping (`react-easy-crop`):** Pan, zoom (`1.0x-3.0x`), rotate (`-45°` to `+45°`), and reset each uploaded photo before generating.
- **Custom File Picker & Mobile-First Layout:** Styled upload buttons with thumbnail previews, stacked mobile controls, and zero horizontal overflow.
- **Dynamic Pixel-Matched Masks:** Samples the exact background pixel from each template so replaced words blend seamlessly without blue/flat boxes.
- **Data & Legal Notice:** Includes a clear footer privacy notice, copyright, and trademark reservation.
- **Up to 3 Uploads:** Headshot (required, reused on Slide 1 and the Follow My Journey slide), Proudest Memory (optional, skips Slide 2 if empty), and Extra Highlight (optional, fills Slide 4 stamp).
- **Frame Mode Toggle:** Switch between **With Images** and **Without Images** on the Reflection slide.
- **90-Word Adjective Bank + Randomizer:** Built around empathy, resilience, discipline, kinship, ownership, forgiveness, and humility.
- **20 Instagram + 20 LinkedIn Captions:** Brandvegen-style caption templates with independent randomizers and one-click copy buttons.
- **Exports:** Individual JPG downloads, full ZIP (`jszip`), and multi-page PDF (`jspdf`).
- **Free ($0) Backend:** Ready for Google Apps Script + Google Sheets + Google Drive (`Code.gs`).

## Campaign Cutoff
Configured in `src/config/campaign.js` for **25 January 2027** (`cutoffIso`). After that date, the form closes automatically and data remains stored in Google Drive.

## Local Development
```bash
npm install
npm run dev
npm run build
```

## Connect Google Apps Script Backend
1. Deploy `Code.gs` as a Web App inside your linked Google Sheet (**Extensions > Apps Script > Deploy > Web app**).
2. Set your own `ADMIN_TOKEN` inside `Code.gs`.
3. Paste the generated `/exec` URL into `appsScriptUrl` inside `src/config/campaign.js`.
4. Rebuild and push to `gh-pages`.
