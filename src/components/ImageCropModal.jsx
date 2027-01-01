import { useCallback, useState } from 'react';
import Cropper from 'react-easy-crop';

async function getCroppedDataUrl(imageSrc, pixelCrop, rotation = 0) {
  const image = new Image();
  image.crossOrigin = 'anonymous';
  await new Promise((resolve, reject) => {
    image.onload = resolve;
    image.onerror = reject;
    image.src = imageSrc;
  });

  const rad = (rotation * Math.PI) / 180;
  const sin = Math.abs(Math.sin(rad));
  const cos = Math.abs(Math.cos(rad));
  const rotW = Math.round(image.width * cos + image.height * sin);
  const rotH = Math.round(image.width * sin + image.height * cos);

  const rotCanvas = document.createElement('canvas');
  rotCanvas.width = rotW;
  rotCanvas.height = rotH;
  const rctx = rotCanvas.getContext('2d');
  rctx.translate(rotW / 2, rotH / 2);
  rctx.rotate(rad);
  rctx.drawImage(image, -image.width / 2, -image.height / 2);

  const canvas = document.createElement('canvas');
  canvas.width = pixelCrop.width;
  canvas.height = pixelCrop.height;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(
    rotCanvas,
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
  const [rotation, setRotation] = useState(0);
  const [croppedArea, setCroppedArea] = useState(null);
  const [saving, setSaving] = useState(false);

  const onCropComplete = useCallback((_, croppedAreaPixels) => {
    setCroppedArea(croppedAreaPixels);
  }, []);

  const handleReset = () => {
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setRotation(0);
  };

  const handleApply = async () => {
    if (!croppedArea) return;
    setSaving(true);
    try {
      const out = await getCroppedDataUrl(src, croppedArea, rotation);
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
            rotation={rotation}
            aspect={aspect}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onRotationChange={setRotation}
            onCropComplete={onCropComplete}
          />
        </div>

        <div className="rf-crop-controls" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
          <label className="rf-zoom-label">
            Zoom ({zoom.toFixed(1)}x)
            <input
              type="range"
              min={1}
              max={3}
              step={0.05}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
            />
          </label>
          <label className="rf-zoom-label">
            Rotate ({rotation}°)
            <input
              type="range"
              min={-45}
              max={45}
              step={1}
              value={rotation}
              onChange={(e) => setRotation(Number(e.target.value))}
            />
          </label>
          <div className="rf-actions" style={{ justifyContent: 'space-between' }}>
            <button type="button" className="rf-btn rf-btn--outline" onClick={handleReset}>
              Reset
            </button>
            <button type="button" className="rf-btn rf-btn--primary" onClick={handleApply} disabled={saving}>
              {saving ? 'Applying...' : 'Apply Crop'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
