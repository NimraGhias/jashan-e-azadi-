let fontReady = false;

function ensureFont() {
  if (fontReady) return Promise.resolve();
  return document.fonts.ready.then(() => {
    const c = document.createElement('canvas');
    const ctx = c.getContext('2d');
    ctx.font = '900 100px Orbitron';
    ctx.fillText('test', 0, 0);
    fontReady = true;
  });
}

function textToPoints(text, canvasWidth, canvasHeight) {
  // Step 1: Measure text on a small temporary canvas
  const measure = document.createElement('canvas');
  const mCtx = measure.getContext('2d');
  const fontSize = 100;
  mCtx.font = `900 ${fontSize}px Orbitron, Arial Black, sans-serif`;
  mCtx.textAlign = 'center';
  mCtx.textBaseline = 'middle';

  const metrics = mCtx.measureText(text);
  const textW = metrics.width;
  const textH = fontSize * 1.2;

  // Step 2: Create a tight canvas just for the text, with padding
  const pad = 20;
  const tw = Math.ceil(textW + pad * 2);
  const th = Math.ceil(textH + pad * 2);
  const tCanvas = document.createElement('canvas');
  tCanvas.width = tw;
  tCanvas.height = th;
  const tCtx = tCanvas.getContext('2d');

  // Draw text white on black
  tCtx.fillStyle = '#000';
  tCtx.fillRect(0, 0, tw, th);
  tCtx.font = `900 ${fontSize}px Orbitron, Arial Black, sans-serif`;
  tCtx.textAlign = 'center';
  tCtx.textBaseline = 'middle';
  tCtx.fillStyle = '#fff';
  tCtx.fillText(text, tw / 2, th / 2);

  // Step 3: Sample pixels from the tight canvas
  const imageData = tCtx.getImageData(0, 0, tw, th);
  const data = imageData.data;
  const rawPoints = [];
  const gap = 4;

  for (let y = 0; y < th; y += gap) {
    for (let x = 0; x < tw; x += gap) {
      const i = (y * tw + x) * 4;
      if (data[i] > 80) {
        rawPoints.push({ x, y });
      }
    }
  }

  if (rawPoints.length === 0) return rawPoints;

  // Step 4: Find bounding box of the sampled points
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const p of rawPoints) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }

  const bbW = maxX - minX || 1;
  const bbH = maxY - minY || 1;
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;

  // Step 5: Scale to fit 55% of screen width, positioned in upper third
  const targetW = canvasWidth * 0.55;
  const scaleX = targetW / bbW;
  const scaleY = (canvasHeight * 0.3) / bbH;
  const s = Math.min(scaleX, scaleY, 3);

  const screenCX = canvasWidth / 2;
  const screenCY = canvasHeight * 0.33;

  const points = rawPoints.map(p => ({
    x: screenCX + (p.x - cx) * s,
    y: screenCY + (p.y - cy) * s,
  }));

  return points;
}

export { textToPoints, ensureFont };
