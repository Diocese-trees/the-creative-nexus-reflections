import { loadImage } from './imageUtils.js';

const W = 1080;
const H = 1350;

function samplePixelColor(ctx, x, y) {
  const [r, g, b] = ctx.getImageData(x, y, 1, 1).data;
  return `rgb(${r}, ${g}, ${b})`;
}

function drawImageCover(ctx, img, x, y, w, h, focusY = 0.5) {
  const imgRatio = img.width / img.height;
  const boxRatio = w / h;
  let sx = 0, sy = 0, sw = img.width, sh = img.height;
  if (imgRatio > boxRatio) {
    sw = img.height * boxRatio;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / boxRatio;
    sy = (img.height - sh) * focusY;
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

/**
 * Adds a subtle paper grain overlay inside a masked rectangle so replaced text
 * blends naturally into textured paper templates.
 */
function fillPaperMask(ctx, x, y, w, h, baseColor = '#E2E0DC') {
  ctx.fillStyle = baseColor;
  ctx.fillRect(x, y, w, h);
  ctx.save();
  for (let i = 0; i < 650; i++) {
    const px = x + Math.random() * w;
    const py = y + Math.random() * h;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(0,0,0,0.028)' : 'rgba(255,255,255,0.045)';
    ctx.fillRect(px, py, 2, 2);
  }
  ctx.restore();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 5) {
  const words = (text || '').trim().split(/\s+/);
  let line = '';
  let lineCount = 0;
  for (let i = 0; i < words.length; i++) {
    const testLine = line ? line + ' ' + words[i] : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, y + lineCount * lineHeight);
      line = words[i];
      lineCount++;
      if (lineCount >= maxLines - 1) break;
    } else {
      line = testLine;
    }
  }
  if (line && lineCount < maxLines) {
    ctx.fillText(line, x, y + lineCount * lineHeight);
  }
}

export async function renderCarouselSlides({
  name,
  oneWord,
  reflection,
  wish,
  instagram,
  linkedin,
  frameMode,
  headshotUrl,
  memoryUrl,
  extraUrl,
}) {
  const base = import.meta.env.BASE_URL;
  // Ensure web fonts are loaded before drawing to canvas so fonts never fall back
  if (document.fonts && document.fonts.load) {
    await Promise.allSettled([
      document.fonts.load('600 84px "Cormorant Garamond"'),
      document.fonts.load('800 44px "Plus Jakarta Sans"'),
      document.fonts.load('400 28px "JetBrains Mono"'),
    ]);
    await document.fonts.ready;
  }
  const headshotImg = await loadImage(headshotUrl);
  const memoryImg = memoryUrl ? await loadImage(memoryUrl) : null;
  const extraImg = extraUrl ? await loadImage(extraUrl) : null;

  const useImageReflection = frameMode === 'with-images' && Boolean(memoryImg);
  const slides = [];

  // ---- Slide 1: Cover (headshot + word + name) -------------------------
  {
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    const bg = await loadImage(`${base}templates/slide-1-cover.jpg`);
    ctx.drawImage(bg, 0, 0, W, H);

    // Sample exact navy pixel beside the word so the mask blends seamlessly
    ctx.fillStyle = samplePixelColor(ctx, 160, 860);
    ctx.fillRect(175, 795, 435, 130);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 84px "Cormorant Garamond", Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const wordText = (oneWord || 'RESILIENT').toUpperCase();
    let wordSize = 84;
    while (ctx.measureText(wordText).width > 420 && wordSize > 42) {
      wordSize -= 4;
      ctx.font = `600 ${wordSize}px "Cormorant Garamond", Georgia, serif`;
    }
    ctx.fillText(wordText, 190, 860);

    // Tilted polaroid frame photo (slightly oversized to hide any edge sliver)
    ctx.save();
    ctx.translate(822, 922);
    ctx.rotate((7.5 * Math.PI) / 180);
    drawImageCover(ctx, headshotImg, -206, -248, 412, 496, 0.2);
    // Cover "MY NAME" and draw user's name
    ctx.fillStyle = '#F2F0EC';
    ctx.fillRect(-206, 246, 412, 96);
    ctx.fillStyle = '#C59636';
    ctx.font = '800 44px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const cleanName = (name || 'YOUR NAME').toUpperCase();
    let nameSize = 44;
    while (ctx.measureText(cleanName).width > 360 && nameSize > 22) {
      nameSize -= 2;
      ctx.font = `800 ${nameSize}px "Plus Jakarta Sans", sans-serif`;
    }
    ctx.fillText(cleanName, 0, 286);
    ctx.restore();

    slides.push({ id: 'slide-1-cover', label: 'Cover', dataUrl: canvas.toDataURL('image/jpeg', 0.92) });
  }

  // ---- Slide 2: Proudest Memory (SKIPPED if no memory photo) -----------
  if (memoryImg) {
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    const bg = await loadImage(`${base}templates/slide-2-memory.jpg`);
    ctx.drawImage(bg, 0, 0, W, H);

    ctx.save();
    ctx.translate(534, 738);
    ctx.rotate((-2.2 * Math.PI) / 180);
    drawImageCover(ctx, memoryImg, -384, -278, 768, 558, 0.35);
    ctx.restore();

    slides.push({ id: 'slide-2-memory', label: 'Proudest Memory', dataUrl: canvas.toDataURL('image/jpeg', 0.92) });
  }

  // ---- Slide 3: Reflection (WITH images OR WITHOUT images) -------------
  {
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    const tpl = useImageReflection
      ? 'templates/slide-4-reflection-with-images.jpg'
      : 'templates/slide-4-reflection-no-images.jpg';
    const bg = await loadImage(`${base}${tpl}`);
    ctx.drawImage(bg, 0, 0, W, H);

    // Paper-matched grain mask so reflection text blends into textured background
    fillPaperMask(ctx, 235, 326, 620, 224, '#E0DFDA');
    ctx.fillStyle = '#1D1D1B';
    ctx.font = '400 28px "JetBrains Mono", "Courier New", monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    wrapText(
      ctx,
      reflection || 'I learned to stay patient, keep building, and value real people in my corner.',
      275,
      350,
      540,
      40,
      4
    );

    if (useImageReflection) {
      // Main landscape memory frame (expanded cleanly to hide placeholder edges)
      drawImageCover(ctx, memoryImg, 102, 864, 876, 456, 0.35);
      // Tilted postage stamp frame (uses extra photo if provided, else headshot)
      const stampImg = extraImg || headshotImg;
      ctx.save();
      ctx.translate(874, 878);
      ctx.rotate((-7.4 * Math.PI) / 180);
      drawImageCover(ctx, stampImg, -138, -96, 276, 192, 0.18);
      ctx.restore();
    } else {
      // Replace bottom "I WISH TO BECOME ?" text using sampled navy background
      ctx.fillStyle = samplePixelColor(ctx, 50, 960);
      ctx.fillRect(40, 940, 1000, 180);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '600 66px "Cormorant Garamond", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const wishText = `I WISH TO BECOME ${(wish || 'FEARLESS').toUpperCase()}`;
      let wishSize = 62;
      while (ctx.measureText(wishText).width > 940 && wishSize > 28) {
        wishSize -= 2;
        ctx.font = `600 ${wishSize}px "Cormorant Garamond", Georgia, serif`;
      }
      ctx.fillText(wishText, W / 2, 1028);
    }

    slides.push({
      id: useImageReflection ? 'slide-3-reflection-images' : 'slide-3-reflection-text',
      label: useImageReflection ? 'Reflection (With Photos)' : 'Reflection',
      dataUrl: canvas.toDataURL('image/jpeg', 0.92),
    });
  }

  // ---- Final Slide: Follow My Journey (reuses Slide 1 headshot) --------
  {
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    const bg = await loadImage(`${base}templates/slide-5-follow.jpg`);
    ctx.drawImage(bg, 0, 0, W, H);

    // Circular gold-bordered headshot cutout
    ctx.save();
    ctx.beginPath();
    ctx.arc(540, 636, 182, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    drawImageCover(ctx, headshotImg, 358, 454, 364, 364);
    ctx.restore();

    // LinkedIn & Instagram handles (inside gold pills after existing "@")
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 32px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const li = (linkedin || '').replace(/^@/, '').trim();
    const ig = (instagram || '').replace(/^@/, '').trim();
    if (li) ctx.fillText(li, 362, 926);
    if (ig) ctx.fillText(ig, 362, 1054);

    slides.push({ id: 'slide-final-follow', label: 'Follow My Journey', dataUrl: canvas.toDataURL('image/jpeg', 0.92) });
  }

  return slides;
}
