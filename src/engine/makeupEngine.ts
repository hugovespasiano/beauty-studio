/**
 * Beauty Studio - Virtual Makeup, Facial Mapping, Teeth Whitening & Eye Care Engine
 * 100% on-device realistic cosmetics blending anchored to MediaPipe Face Mesh landmarks.
 */

import type { FaceRegions, Point2D } from './faceMeshEngine';

export interface LipColor {
  name: string;
  hex: string;
  r: number;
  g: number;
  b: number;
}

export interface EyeShadowColor {
  name: string;
  hex: string;
  r: number;
  g: number;
  b: number;
}

export interface ContactLensColor {
  name: string;
  hex: string;
  r: number;
  g: number;
  b: number;
}

export const LIPSTICK_PALETTE: LipColor[] = [
  { name: 'Nude Rosé', hex: '#c97a7e', r: 201, g: 122, b: 126 },
  { name: 'Vermelho Clássico', hex: '#b91c1c', r: 185, g: 28, b: 28 },
  { name: 'Vinho Tinto', hex: '#831843', r: 131, g: 24, b: 67 },
  { name: 'Coral Suave', hex: '#e07a5f', r: 224, g: 122, b: 95 },
  { name: 'Rosa Chiclete', hex: '#db2777', r: 219, g: 39, b: 119 },
  { name: 'Terracota', hex: '#a2553b', r: 162, g: 85, b: 59 },
];

export const EYESHADOW_PALETTE: EyeShadowColor[] = [
  { name: 'Bronze Dourado', hex: '#b47b48', r: 180, g: 123, b: 72 },
  { name: 'Rosé Champagne', hex: '#c98a92', r: 201, g: 138, b: 146 },
  { name: 'Esfumado Terracota', hex: '#9a4d3a', r: 154, g: 77, b: 58 },
  { name: 'Ameixa Noite', hex: '#6d3154', r: 109, g: 49, b: 84 },
];

export const CONTACT_LENS_PALETTE: ContactLensColor[] = [
  { name: 'Mel', hex: '#d49b35', r: 212, g: 155, b: 53 },
  { name: 'Verde', hex: '#3d8b63', r: 61, g: 139, b: 99 },
  { name: 'Avelã', hex: '#8b6844', r: 139, g: 104, b: 68 },
  { name: 'Azul', hex: '#3c7ec4', r: 60, g: 126, b: 196 },
];

function getBoundingBox(points: Point2D[], width: number, height: number, pad = 12) {
  let minX = width;
  let minY = height;
  let maxX = 0;
  let maxY = 0;
  for (const p of points) {
    if (p.x < minX) minX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.x > maxX) maxX = p.x;
    if (p.y > maxY) maxY = p.y;
  }
  const x0 = Math.max(0, Math.floor(minX - pad));
  const y0 = Math.max(0, Math.floor(minY - pad));
  const x1 = Math.min(width, Math.ceil(maxX + pad));
  const y1 = Math.min(height, Math.ceil(maxY + pad));
  return { x0, y0, w: x1 - x0, h: y1 - y0 };
}

function tracePolygon(ctx: CanvasRenderingContext2D, points: Point2D[], offsetX = 0, offsetY = 0) {
  if (points.length === 0) return;
  ctx.moveTo(points[0].x - offsetX, points[0].y - offsetY);
  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(points[i].x - offsetX, points[i].y - offsetY);
  }
  ctx.closePath();
}

export class MakeupEngine {
  /**
   * Applies realistic lipstick overlay to lips area using Face Mesh outer/inner lip polygons when available.
   */
  static applyLipstick(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    color: LipColor,
    intensity: number = 0.5,
    isGloss: boolean = false,
    faceRegions?: FaceRegions | null
  ) {
    if (intensity <= 0) return;

    if (faceRegions && faceRegions.lipsOuter.length >= 6) {
      const { x0, y0, w, h } = getBoundingBox(faceRegions.lipsOuter, width, height, 14);
      if (w <= 0 || h <= 0) return;

      // Build feathered lip mask (outer polygon minus inner mouth opening)
      const maskCanvas = document.createElement('canvas');
      maskCanvas.width = w;
      maskCanvas.height = h;
      const mCtx = maskCanvas.getContext('2d')!;
      mCtx.filter = 'blur(2.5px)';
      mCtx.fillStyle = '#ffffff';
      mCtx.beginPath();
      tracePolygon(mCtx, faceRegions.lipsOuter, x0, y0);
      if (faceRegions.lipsInner.length >= 6) {
        tracePolygon(mCtx, [...faceRegions.lipsInner].reverse(), x0, y0);
      }
      mCtx.fill('evenodd');

      const maskData = mCtx.getImageData(0, 0, w, h).data;
      const imgData = ctx.getImageData(x0, y0, w, h);
      const data = imgData.data;

      // Compute lower-lip highlight center for gloss effect
      const lipCenterY = faceRegions.lipsOuter.reduce((acc, p) => acc + p.y, 0) / faceRegions.lipsOuter.length;
      const lipCenterX = faceRegions.lipsOuter.reduce((acc, p) => acc + p.x, 0) / faceRegions.lipsOuter.length;

      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const idx = (y * w + x) * 4;
          const alpha = maskData[idx] / 255;
          if (alpha < 0.02) continue;

          const lipWeight = alpha * intensity;
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];

          const blendR = (r * color.r) / 255;
          const blendG = (g * color.g) / 255;
          const blendB = (b * color.b) / 255;

          data[idx] = Math.min(255, r * (1 - lipWeight) + blendR * lipWeight * 1.45);
          data[idx + 1] = Math.min(255, g * (1 - lipWeight) + blendG * lipWeight * 1.45);
          data[idx + 2] = Math.min(255, b * (1 - lipWeight) + blendB * lipWeight * 1.45);

          if (isGloss) {
            const curX = x0 + x;
            const curY = y0 + y;
            const dx = (curX - lipCenterX) / (w * 0.28);
            const dy = (curY - (lipCenterY + h * 0.14)) / (h * 0.18);
            const glossDist = dx * dx + dy * dy;
            if (glossDist < 1.0) {
              const glossFactor = (1 - glossDist) * 38 * alpha;
              data[idx] = Math.min(255, data[idx] + glossFactor);
              data[idx + 1] = Math.min(255, data[idx + 1] + glossFactor);
              data[idx + 2] = Math.min(255, data[idx + 2] + glossFactor);
            }
          }
        }
      }

      ctx.putImageData(imgData, x0, y0);
      return;
    }

    // Fallback heuristic region
    const centerX = width * 0.5;
    const centerY = height * 0.53;
    const lipY = centerY + height * 0.18;
    const lipWidth = width * 0.16;
    const lipHeight = height * 0.055;

    const minX = Math.max(0, Math.floor(centerX - lipWidth));
    const maxX = Math.min(width, Math.ceil(centerX + lipWidth));
    const minY = Math.max(0, Math.floor(lipY - lipHeight));
    const maxY = Math.min(height, Math.ceil(lipY + lipHeight));

    const w = maxX - minX;
    const h = maxY - minY;
    if (w <= 0 || h <= 0) return;

    const imgData = ctx.getImageData(minX, minY, w, h);
    const data = imgData.data;

    for (let y = 0; y < h; y++) {
      const curY = minY + y;
      const dy = (curY - lipY) / lipHeight;
      for (let x = 0; x < w; x++) {
        const curX = minX + x;
        const dx = (curX - centerX) / lipWidth;
        const distSq = dx * dx + dy * dy;

        if (distSq < 1.0) {
          const idx = (y * w + x) * 4;
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];

          const lipWeight = Math.pow(1.0 - distSq, 1.5) * intensity;
          const blendR = (r * color.r) / 255;
          const blendG = (g * color.g) / 255;
          const blendB = (b * color.b) / 255;

          data[idx] = Math.min(255, r * (1 - lipWeight) + blendR * lipWeight * 1.5);
          data[idx + 1] = Math.min(255, g * (1 - lipWeight) + blendG * lipWeight * 1.5);
          data[idx + 2] = Math.min(255, b * (1 - lipWeight) + blendB * lipWeight * 1.5);

          if (isGloss && Math.abs(dy) < 0.3 && Math.abs(dx) < 0.4) {
            const glossFactor = (1 - Math.abs(dx) / 0.4) * 35;
            data[idx] = Math.min(255, data[idx] + glossFactor);
            data[idx + 1] = Math.min(255, data[idx + 1] + glossFactor);
            data[idx + 2] = Math.min(255, data[idx + 2] + glossFactor);
          }
        }
      }
    }

    ctx.putImageData(imgData, minX, minY);
  }

  /**
   * Applies Teeth Whitening (removes yellow cast and lifts brightness on teeth)
   */
  static applyTeethWhitening(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    intensity: number = 0.5,
    faceRegions?: FaceRegions | null
  ) {
    if (intensity <= 0) return;

    let minX: number;
    let minY: number;
    let w: number;
    let h: number;
    let maskData: Uint8ClampedArray | null = null;

    if (faceRegions && faceRegions.lipsInner.length >= 6) {
      const box = getBoundingBox(faceRegions.lipsInner, width, height, 6);
      minX = box.x0;
      minY = box.y0;
      w = box.w;
      h = box.h;
      if (w <= 0 || h <= 0) return;

      const maskCanvas = document.createElement('canvas');
      maskCanvas.width = w;
      maskCanvas.height = h;
      const mCtx = maskCanvas.getContext('2d')!;
      mCtx.filter = 'blur(1.5px)';
      mCtx.fillStyle = '#ffffff';
      mCtx.beginPath();
      tracePolygon(mCtx, faceRegions.lipsInner, minX, minY);
      mCtx.fill();
      maskData = mCtx.getImageData(0, 0, w, h).data;
    } else {
      const centerX = width * 0.5;
      const centerY = height * 0.53;
      const mouthY = centerY + height * 0.175;
      const mouthW = width * 0.1;
      const mouthH = height * 0.035;

      minX = Math.max(0, Math.floor(centerX - mouthW));
      const maxX = Math.min(width, Math.ceil(centerX + mouthW));
      minY = Math.max(0, Math.floor(mouthY - mouthH));
      const maxY = Math.min(height, Math.ceil(mouthY + mouthH));
      w = maxX - minX;
      h = maxY - minY;
      if (w <= 0 || h <= 0) return;
    }

    const imgData = ctx.getImageData(minX, minY, w, h);
    const data = imgData.data;

    for (let i = 0; i < data.length; i += 4) {
      const maskAlpha = maskData ? maskData[i] / 255 : 1.0;
      if (maskAlpha < 0.05) continue;

      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];

      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      if (lum > 115 && r > b && g > b) {
        const yellowCast = Math.min(r, g) - b;
        if (yellowCast > 5) {
          const eff = intensity * maskAlpha;
          const boostB = yellowCast * 0.65 * eff;
          const boostLum = 18 * eff;
          data[i] = Math.min(255, r + boostLum);
          data[i + 1] = Math.min(255, g + boostLum);
          data[i + 2] = Math.min(255, b + boostB + boostLum);
        }
      }
    }

    ctx.putImageData(imgData, minX, minY);
  }

  /**
   * Anti-Dark Circles (Clareamento da área inferior dos olhos)
   */
  static applyEyeBagsRemoval(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    intensity: number = 0.4,
    faceRegions?: FaceRegions | null
  ) {
    if (intensity <= 0) return;

    const bags =
      faceRegions && faceRegions.leftEye.length >= 12 && faceRegions.rightEye.length >= 12
        ? [
            {
              x: (faceRegions.leftEye[0].x + faceRegions.leftEye[8].x) / 2,
              y: Math.max(...faceRegions.leftEye.map((p) => p.y)) + faceRegions.faceWidth * 0.045,
              rx: Math.abs(faceRegions.leftEye[8].x - faceRegions.leftEye[0].x) * 0.72,
              ry: faceRegions.faceWidth * 0.045,
            },
            {
              x: (faceRegions.rightEye[0].x + faceRegions.rightEye[8].x) / 2,
              y: Math.max(...faceRegions.rightEye.map((p) => p.y)) + faceRegions.faceWidth * 0.045,
              rx: Math.abs(faceRegions.rightEye[8].x - faceRegions.rightEye[0].x) * 0.72,
              ry: faceRegions.faceWidth * 0.045,
            },
          ]
        : [
            { x: width * 0.415, y: height * 0.42 + height * 0.035, rx: width * 0.07, ry: width * 0.042 },
            { x: width * 0.585, y: height * 0.42 + height * 0.035, rx: width * 0.07, ry: width * 0.042 },
          ];

    bags.forEach((bag) => {
      const minX = Math.max(0, Math.floor(bag.x - bag.rx));
      const maxX = Math.min(width, Math.ceil(bag.x + bag.rx));
      const minY = Math.max(0, Math.floor(bag.y - bag.ry));
      const maxY = Math.min(height, Math.ceil(bag.y + bag.ry));

      const w = maxX - minX;
      const h = maxY - minY;
      if (w <= 0 || h <= 0) return;

      const imgData = ctx.getImageData(minX, minY, w, h);
      const data = imgData.data;

      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const curX = minX + x;
          const curY = minY + y;
          const dx = (curX - bag.x) / bag.rx;
          const dy = (curY - bag.y) / bag.ry;
          const dSq = dx * dx + dy * dy;

          if (dSq < 1.0) {
            const factor = Math.pow(1 - dSq, 2) * intensity;
            const idx = (y * w + x) * 4;

            data[idx] = Math.min(255, data[idx] + 25 * factor);
            data[idx + 1] = Math.min(255, data[idx + 1] + 20 * factor);
            data[idx + 2] = Math.min(255, data[idx + 2] + 12 * factor);
          }
        }
      }

      ctx.putImageData(imgData, minX, minY);
    });
  }

  /**
   * Eyeliner (Delineador Gatinho / Clássico) anchored to upper eyelid landmarks.
   */
  static applyEyeliner(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    intensity: number = 0.7,
    faceRegions?: FaceRegions | null,
    colorHex: string = '#141215'
  ) {
    if (intensity <= 0 || !faceRegions) return;

    const eyes = [
      { lid: faceRegions.leftUpperLid, isLeft: true },
      { lid: faceRegions.rightUpperLid, isLeft: false },
    ];

    const lineWidth = Math.max(1.5, faceRegions.faceWidth * 0.0085);

    ctx.save();
    ctx.globalAlpha = Math.min(0.95, intensity);
    ctx.strokeStyle = colorHex;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowColor = colorHex;
    ctx.shadowBlur = lineWidth * 0.6;

    for (const { lid, isLeft } of eyes) {
      if (lid.length < 4) continue;
      const eyeSpan = Math.hypot(lid[lid.length - 1].x - lid[0].x, lid[lid.length - 1].y - lid[0].y);
      const outerPt = isLeft ? lid[0] : lid[lid.length - 1];
      const wingDir = isLeft ? -1 : 1;
      const wingPt: Point2D = {
        x: outerPt.x + wingDir * eyeSpan * 0.16,
        y: outerPt.y - eyeSpan * 0.09,
      };

      ctx.lineWidth = lineWidth;
      ctx.beginPath();
      if (isLeft) {
        ctx.moveTo(wingPt.x, wingPt.y);
        for (let i = 0; i < lid.length; i++) {
          ctx.lineTo(lid[i].x, lid[i].y - lineWidth * 0.3);
        }
      } else {
        ctx.moveTo(lid[0].x, lid[0].y - lineWidth * 0.3);
        for (let i = 1; i < lid.length; i++) {
          ctx.lineTo(lid[i].x, lid[i].y - lineWidth * 0.3);
        }
        ctx.lineTo(wingPt.x, wingPt.y);
      }
      ctx.stroke();
    }

    ctx.restore();
    void width;
    void height;
  }

  /**
   * Soft Blended Eyeshadow (Sombra com Esfumado) above upper eyelids.
   */
  static applyEyeshadow(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    color: EyeShadowColor,
    intensity: number = 0.55,
    faceRegions?: FaceRegions | null
  ) {
    if (intensity <= 0 || !faceRegions) return;

    const eyes = [
      { lid: faceRegions.leftUpperLid, brow: faceRegions.leftEyebrow },
      { lid: faceRegions.rightUpperLid, brow: faceRegions.rightEyebrow },
    ];

    const overlay = document.createElement('canvas');
    overlay.width = width;
    overlay.height = height;
    const oCtx = overlay.getContext('2d')!;

    for (const { lid, brow } of eyes) {
      if (lid.length < 4 || brow.length < 4) continue;
      const lidCenter = lid[Math.floor(lid.length / 2)];
      const eyeSpan = Math.hypot(lid[lid.length - 1].x - lid[0].x, lid[lid.length - 1].y - lid[0].y);
      const liftY = eyeSpan * 0.24;

      oCtx.save();
      oCtx.filter = `blur(${Math.max(4, eyeSpan * 0.12)}px)`;
      oCtx.fillStyle = `rgba(${color.r}, ${color.g}, ${color.b}, ${Math.min(0.75, intensity * 0.72)})`;
      oCtx.beginPath();
      oCtx.moveTo(lid[0].x, lid[0].y);
      for (let i = 1; i < lid.length; i++) {
        oCtx.lineTo(lid[i].x, lid[i].y);
      }
      for (let i = lid.length - 1; i >= 0; i--) {
        const edgeWeight = 1 - Math.abs(i / (lid.length - 1) - 0.5) * 1.1;
        oCtx.lineTo(lid[i].x, lid[i].y - liftY * Math.max(0.35, edgeWeight));
      }
      oCtx.closePath();
      oCtx.fill();
      oCtx.restore();
      void lidCenter;
    }

    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = Math.min(0.85, intensity);
    ctx.drawImage(overlay, 0, 0);
    ctx.restore();
  }

  /**
   * Eyebrow Gap Correction & Definition (Correção de Falhas em Sobrancelhas).
   */
  static applyEyebrowFill(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    intensity: number = 0.5,
    faceRegions?: FaceRegions | null,
    tintHex: string = '#3a2a22'
  ) {
    if (intensity <= 0 || !faceRegions) return;

    const brows = [faceRegions.leftEyebrow, faceRegions.rightEyebrow];
    const overlay = document.createElement('canvas');
    overlay.width = width;
    overlay.height = height;
    const oCtx = overlay.getContext('2d')!;

    for (const brow of brows) {
      if (brow.length < 5) continue;
      // Order upper arch (0..4) and lower arch (9..5)
      const ordered = [...brow.slice(0, 5), ...brow.slice(5).reverse()];
      oCtx.save();
      oCtx.filter = `blur(${Math.max(1.5, faceRegions.faceWidth * 0.008)}px)`;
      oCtx.fillStyle = tintHex;
      oCtx.beginPath();
      tracePolygon(oCtx, ordered);
      oCtx.fill();
      oCtx.restore();
    }

    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = Math.min(0.55, intensity * 0.5);
    ctx.drawImage(overlay, 0, 0);
    ctx.restore();
  }

  /**
   * Virtual Contact Lenses (Lentes de Contato Virtuais: Mel, Verde, Avelã, Azul).
   */
  static applyContactLenses(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    lensColor: ContactLensColor,
    intensity: number = 0.55,
    faceRegions?: FaceRegions | null
  ) {
    if (intensity <= 0 || !faceRegions) return;

    const irises = [
      { center: faceRegions.leftIrisCenter, radius: faceRegions.leftIrisRadius },
      { center: faceRegions.rightIrisCenter, radius: faceRegions.rightIrisRadius },
    ];

    for (const { center, radius } of irises) {
      if (!center || radius <= 1.5) continue;

      const minX = Math.max(0, Math.floor(center.x - radius - 2));
      const maxX = Math.min(width, Math.ceil(center.x + radius + 2));
      const minY = Math.max(0, Math.floor(center.y - radius - 2));
      const maxY = Math.min(height, Math.ceil(center.y + radius + 2));
      const w = maxX - minX;
      const h = maxY - minY;
      if (w <= 0 || h <= 0) continue;

      const imgData = ctx.getImageData(minX, minY, w, h);
      const data = imgData.data;

      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const curX = minX + x;
          const curY = minY + y;
          const dist = Math.hypot(curX - center.x, curY - center.y);
          const norm = dist / radius;

          // Keep pupil dark (norm < 0.34) and feather outer limbal ring (0.85..1.0)
          if (norm >= 0.32 && norm <= 1.0) {
            const idx = (y * w + x) * 4;
            const r = data[idx];
            const g = data[idx + 1];
            const b = data[idx + 2];

            // Skip bright specular catchlights
            const lum = 0.299 * r + 0.587 * g + 0.114 * b;
            if (lum > 215) continue;

            const innerFade = norm < 0.44 ? (norm - 0.32) / 0.12 : 1.0;
            const outerFade = norm > 0.84 ? (1.0 - norm) / 0.16 : 1.0;
            const weight = Math.max(0, Math.min(1, innerFade * outerFade)) * intensity * 0.72;

            const lumBoost = 0.65 + (lum / 255) * 0.65;
            data[idx] = Math.min(255, r * (1 - weight) + lensColor.r * lumBoost * weight);
            data[idx + 1] = Math.min(255, g * (1 - weight) + lensColor.g * lumBoost * weight);
            data[idx + 2] = Math.min(255, b * (1 - weight) + lensColor.b * lumBoost * weight);
          }
        }
      }

      ctx.putImageData(imgData, minX, minY);
    }
  }

  /**
   * Generates a side-by-side Before & After comparison card for Instagram Stories/Feed
   */
  static generateInstagramBeforeAfter(
    originalCanvas: HTMLCanvasElement,
    editedCanvas: HTMLCanvasElement
  ): string {
    const width = 1080;
    const height = 1350; // Standard 4:5 Instagram Portrait
    const card = document.createElement('canvas');
    card.width = width;
    card.height = height;
    const ctx = card.getContext('2d')!;

    ctx.fillStyle = '#0f1117';
    ctx.fillRect(0, 0, width, height);

    const halfWidth = width / 2 - 4;
    ctx.drawImage(originalCanvas, 0, 0, halfWidth, height - 120);
    ctx.drawImage(editedCanvas, width / 2 + 4, 0, halfWidth, height - 120);

    ctx.strokeStyle = '#e11d48';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(width / 2, 0);
    ctx.lineTo(width / 2, height - 120);
    ctx.stroke();

    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(40, 40, 160, 50);
    ctx.fillRect(width / 2 + 40, 40, 160, 50);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ANTES', 120, 72);
    ctx.fillText('DEPOIS', width / 2 + 120, 72);

    ctx.fillStyle = '#181b24';
    ctx.fillRect(0, height - 120, width, 120);

    ctx.fillStyle = '#f43f5e';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('✨ BEAUTY STUDIO PRO', width / 2, height - 65);

    ctx.fillStyle = '#9ca3af';
    ctx.font = '16px sans-serif';
    ctx.fillText('Procedimento Estético & Retoque Natural', width / 2, height - 35);

    return card.toDataURL('image/png', 1.0);
  }
}
