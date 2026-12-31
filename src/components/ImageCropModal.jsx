import { useCallback, useState } from 'react';
import Cropper from 'react-easy-crop';

async function getCroppedDataUrl(imageSrc, pixelCrop) {
  const image = new Image();
  image.crossOrigin = 'anonymous';
  await new Promise((resolve, reject) => {
    image.onload = resolve;
    image.onerror = reject;
    image.src = imageSrc;
  });
  const canvas = document.createElement('canvas');
  canvas.width = pixelCrop.width;
  canvas.height = pixelCrop.height;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    pixelCrop.width,
    pixelCrop.height
  );
  return canvas.toDataURL('image/jpeg', 0.92);
}

export default function ImageCropModal({ src, aspect = 4 / 5, title, onCancel, onConfirm }) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedArea, setCroppedArea] = useState(null);
  const [saving, setSaving] = useState(false);

  const onCropComplete = useCallback((_, croppedAreaPixels) => {
    setCroppedArea(croppedAreaPixels);
  }, []);

  const handleApply = async () => {
    if (!croppedArea) return;
    setSaving(true);
    try {
      const out = await getCroppedDataUrl(src, croppedArea);
      onConfirm(out);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rf-modal" role="dialog" aria-modal="true" aria-label={title}>
      <div className="rf-modal__box">
        <div className="rf-modal__head">
          <h3>{title}</h3>
          <button type="button" className="rf-btn rf-btn--outline" onClick={onCancel}>
            Cancel
          </button>
        </div>

        <div className="rf-cropper">
          <Cropper
            image={src}
            crop={crop}
            zoom={zoom}
            aspect={aspect}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={onCropComplete}
          />
        </div>

        <div className="rf-crop-controls">
          <label className="rf-zoom-label">
            Zoom
            <input
              type="range"
              min={1}
              max={3}
              step={0.05}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
            />
          </label>
          <button type="button" className="rf-btn rf-btn--primary" onClick={handleApply} disabled={saving}>
            {saving ? 'Applying...' : 'Apply Crop'}
          </button>
        </div>
      </div>
    </div>
  );
}
