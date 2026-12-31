import JSZip from 'jszip';
import { jsPDF } from 'jspdf';

function dataUrlToBlob(dataUrl) {
  const [meta, content] = dataUrl.split(',');
  const mime = meta.match(/:(.*?);/)[1];
  const bin = atob(content);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return new Blob([arr], { type: mime });
}

export function downloadSingleJpg(dataUrl, fileName) {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = fileName;
  a.click();
}

export async function downloadAllAsZip(slides, safeName = 'tcn-reflections-2027') {
  const zip = new JSZip();
  slides.forEach((slide, idx) => {
    const num = String(idx + 1).padStart(2, '0');
    zip.file(`${num}-${slide.id}.jpg`, dataUrlToBlob(slide.dataUrl));
  });
  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${safeName}.zip`;
  a.click();
  URL.revokeObjectURL(url);
}

export function downloadAsPdf(slides, safeName = 'tcn-reflections-2027') {
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'px',
    format: [1080, 1350],
    hotfixes: ['px_scaling'],
  });
  slides.forEach((slide, idx) => {
    if (idx > 0) pdf.addPage([1080, 1350], 'portrait');
    pdf.addImage(slide.dataUrl, 'JPEG', 0, 0, 1080, 1350);
  });
  pdf.save(`${safeName}.pdf`);
}
