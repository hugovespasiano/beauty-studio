/**
 * Beauty Studio - On-Device Hair Segmentation, Gloss & Salon Tint Engine
 * Uses MediaPipe ImageSegmenter (hair_segmenter.tflite) 100% locally.
 */

import { FilesetResolver, ImageSegmenter } from '@mediapipe/tasks-vision';

export interface HairMask {
  data: Float32Array;
  width: number;
  height: number;
}

export interface HairColor {
  name: string;
  hex: string;
  r: number;
  g: number;
  b: number;
}

export const HAIR_COLOR_PALETTE: HairColor[] = [
  { name: 'Castanho Iluminado', hex: '#7c4d2b', r: 124, g: 77, b: 43 },
  { name: 'Mel Dourado', hex: '#b8833e', r: 184, g: 131, b: 62 },
  { name: 'Ruivo Acobreado', hex: '#a84226', r: 168, g: 66, b: 38 },
  { name: 'Marsala', hex: '#6e223d', r: 110, g: 34, b: 61 },
  { name: 'Platinado Frio', hex: '#c8cdd6', r: 200, g: 205, b: 214 },
];

function buildFeatheredHairAlpha(mask: HairMask, width: number, height: number): Uint8ClampedArray {
  const rawCanvas = document.createElement('canvas');
  rawCanvas.width = mask.width;
  rawCanvas.height = mask.height;
  const rCtx = rawCanvas.getContext('2d')!;
  const rImg = rCtx.createImageData(mask.width, mask.height);

  for (let i = 0; i < mask.data.length; i++) {
    const conf = Math.max(0, Math.min(1, mask.data[i]));
    const sharp = Math.max(0, Math.min(1, (conf - 0.3) / 0.4));
    const smooth = sharp * sharp * (3 - 2 * sharp);
    const p = i * 4;
    rImg.data[p] = 255;
    rImg.data[p + 1] = 255;
    rImg.data[p + 2] = 255;
    rImg.data[p + 3] = Math.round(smooth * 255);
  }
  rCtx.putImageData(rImg, 0, 0);

  const scaled = document.createElement('canvas');
  scaled.width = width;
  scaled.height = height;
  const sCtx = scaled.getContext('2d')!;
  sCtx.filter = 'blur(2px)';
  sCtx.drawImage(rawCanvas, 0, 0, width, height);
  return sCtx.getImageData(0, 0, width, height).data;
}

export class HairEngine {
  private static segmenter: ImageSegmenter | null = null;
  private static initPromise: Promise<ImageSegmenter> | null = null;

  static async ensureInitialized(): Promise<ImageSegmenter> {
    if (this.segmenter) return this.segmenter;
    if (this.initPromise) return this.initPromise;

    this.initPromise = (async () => {
      const vision = await FilesetResolver.forVisionTasks('/mediapipe/wasm');
      try {
        this.segmenter = await ImageSegmenter.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: '/mediapipe/models/hair_segmenter.tflite',
            delegate: 'GPU',
          },
          runningMode: 'IMAGE',
          outputCategoryMask: false,
          outputConfidenceMasks: true,
        });
      } catch {
        this.segmenter = await ImageSegmenter.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: '/mediapipe/models/hair_segmenter.tflite',
            delegate: 'CPU',
          },
          runningMode: 'IMAGE',
          outputCategoryMask: false,
          outputConfidenceMasks: true,
        });
      }
      return this.segmenter;
    })();

    return this.initPromise;
  }

  static async segmentHair(
    source: HTMLImageElement | HTMLCanvasElement
  ): Promise<HairMask | null> {
    const segmenter = await this.ensureInitialized();
    const result = segmenter.segment(source);
    const masks = result.confidenceMasks;
    if (!masks || masks.length === 0) {
      result.close();
      return null;
    }

    // Class 1 is hair in MediaPipe hair_segmenter (class 0 is background)
    const hairMask = masks.length > 1 ? masks[1] : masks[0];
    const data = new Float32Array(hairMask.getAsFloat32Array());
    const width = hairMask.width;
    const height = hairMask.height;
    result.close();

    return { data, width, height };
  }

  /**
   * Enhances hair highlights and salon shine strictly inside the segmented hair region.
   */
  static applyHairGloss(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    mask: HairMask,
    intensity: number = 0.4
  ) {
    if (intensity <= 0) return;

    const alphaData = buildFeatheredHairAlpha(mask, width, height);
    const imgData = ctx.getImageData(0, 0, width, height);
    const d = imgData.data;

    for (let i = 0; i < d.length; i += 4) {
      const hairWeight = alphaData[i + 3] / 255;
      if (hairWeight < 0.05) continue;

      const r = d[i];
      const g = d[i + 1];
      const b = d[i + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;

      // Boost mid-to-high sheen along strands without washing out deep shadows
      const sheen = Math.sin(Math.min(1, lum / 180) * Math.PI) * intensity * hairWeight * 42;
      const contrastLift = (lum > 90 ? 1.06 : 0.98) * hairWeight + (1 - hairWeight);

      d[i] = Math.min(255, Math.max(0, r * contrastLift + sheen));
      d[i + 1] = Math.min(255, Math.max(0, g * contrastLift + sheen * 0.96));
      d[i + 2] = Math.min(255, Math.max(0, b * contrastLift + sheen * 0.92));
    }

    ctx.putImageData(imgData, 0, 0);
  }

  /**
   * Applies natural salon hair color tint preserving strand luminance and shadows.
   */
  static applyHairTint(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    mask: HairMask,
    color: HairColor,
    intensity: number = 0.45
  ) {
    if (intensity <= 0) return;

    const alphaData = buildFeatheredHairAlpha(mask, width, height);
    const imgData = ctx.getImageData(0, 0, width, height);
    const d = imgData.data;

    for (let i = 0; i < d.length; i += 4) {
      const hairWeight = (alphaData[i + 3] / 255) * intensity * 0.72;
      if (hairWeight < 0.03) continue;

      const r = d[i];
      const g = d[i + 1];
      const b = d[i + 2];
      const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

      // Preserve natural strand depth via luminance-modulated tinting
      const lumFactor = 0.45 + lum * 0.85;
      const targetR = Math.min(255, color.r * lumFactor);
      const targetG = Math.min(255, color.g * lumFactor);
      const targetB = Math.min(255, color.b * lumFactor);

      d[i] = Math.min(255, r * (1 - hairWeight) + targetR * hairWeight);
      d[i + 1] = Math.min(255, g * (1 - hairWeight) + targetG * hairWeight);
      d[i + 2] = Math.min(255, b * (1 - hairWeight) + targetB * hairWeight);
    }

    ctx.putImageData(imgData, 0, 0);
  }
}
