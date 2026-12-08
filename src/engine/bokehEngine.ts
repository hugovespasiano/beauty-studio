/**
 * Beauty Studio - On-Device Subject Segmentation & 85mm f/1.4 Bokeh Engine
 * Uses MediaPipe ImageSegmenter (Selfie Segmenter) 100% locally via WASM/WebGL.
 */

import { FilesetResolver, ImageSegmenter } from '@mediapipe/tasks-vision';

export type BackgroundMode = 'bokeh' | 'studio_dark' | 'remove';

export interface SubjectMask {
  data: Float32Array;
  width: number;
  height: number;
}

export class BokehEngine {
  private static segmenter: ImageSegmenter | null = null;
  private static initPromise: Promise<ImageSegmenter> | null = null;

  /**
   * Lazily initializes MediaPipe ImageSegmenter using local WASM & selfie_segmenter.tflite.
   */
  static async ensureInitialized(): Promise<ImageSegmenter> {
    if (this.segmenter) return this.segmenter;
    if (this.initPromise) return this.initPromise;

    this.initPromise = (async () => {
      const vision = await FilesetResolver.forVisionTasks('/mediapipe/wasm');
      try {
        this.segmenter = await ImageSegmenter.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: '/mediapipe/models/selfie_segmenter.tflite',
            delegate: 'GPU',
          },
          runningMode: 'IMAGE',
          outputCategoryMask: false,
          outputConfidenceMasks: true,
        });
      } catch {
        this.segmenter = await ImageSegmenter.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: '/mediapipe/models/selfie_segmenter.tflite',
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

  /**
   * Computes a foreground confidence mask [0..1] for the portrait subject.
   */
  static async segmentSubject(
    source: HTMLImageElement | HTMLCanvasElement
  ): Promise<SubjectMask | null> {
    const segmenter = await this.ensureInitialized();
    const result = segmenter.segment(source);
    const masks = result.confidenceMasks;
    if (!masks || masks.length === 0) {
      result.close();
      return null;
    }

    // Selfie segmenter outputs foreground confidence in mask index 0 (or 1 if 2-class)
    const targetMask = masks.length > 1 ? masks[1] : masks[0];
    const floatArr = new Float32Array(targetMask.getAsFloat32Array());
    const width = targetMask.width;
    const height = targetMask.height;
    result.close();

    return { data: floatArr, width, height };
  }

  /**
   * Applies 85mm f/1.4 lens bokeh, dark studio backdrop, or transparent background removal.
   */
  static applyBackgroundEffect(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    mask: SubjectMask,
    intensity: number = 0.65,
    mode: BackgroundMode = 'bokeh'
  ) {
    if (intensity <= 0 && mode === 'bokeh') return;

    // 1. Snapshot sharp foreground
    const fgCanvas = document.createElement('canvas');
    fgCanvas.width = width;
    fgCanvas.height = height;
    const fgCtx = fgCanvas.getContext('2d')!;
    fgCtx.drawImage(ctx.canvas, 0, 0);

    // 2. Build alpha mask canvas from confidence floats
    const rawMaskCanvas = document.createElement('canvas');
    rawMaskCanvas.width = mask.width;
    rawMaskCanvas.height = mask.height;
    const rmCtx = rawMaskCanvas.getContext('2d')!;
    const rmImg = rmCtx.createImageData(mask.width, mask.height);
    for (let i = 0; i < mask.data.length; i++) {
      const conf = Math.max(0, Math.min(1, mask.data[i]));
      // Smooth S-curve contrast around threshold 0.5 for cleaner hair/shoulder edges
      const sharp = Math.max(0, Math.min(1, (conf - 0.35) / 0.35));
      const smooth = sharp * sharp * (3 - 2 * sharp);
      const p = i * 4;
      rmImg.data[p] = 255;
      rmImg.data[p + 1] = 255;
      rmImg.data[p + 2] = 255;
      rmImg.data[p + 3] = Math.round(smooth * 255);
    }
    rmCtx.putImageData(rmImg, 0, 0);

    // Upscale & feather mask to match canvas dimensions
    const featheredMask = document.createElement('canvas');
    featheredMask.width = width;
    featheredMask.height = height;
    const fmCtx = featheredMask.getContext('2d')!;
    fmCtx.filter = 'blur(2.5px)';
    fmCtx.drawImage(rawMaskCanvas, 0, 0, width, height);

    // Cut out foreground subject using destination-in
    fgCtx.globalCompositeOperation = 'destination-in';
    fgCtx.drawImage(featheredMask, 0, 0);
    fgCtx.globalCompositeOperation = 'source-over';

    // 3. Render background layer
    if (mode === 'remove') {
      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(fgCanvas, 0, 0);
      return;
    }

    const bgCanvas = document.createElement('canvas');
    bgCanvas.width = width;
    bgCanvas.height = height;
    const bgCtx = bgCanvas.getContext('2d')!;

    if (mode === 'bokeh') {
      const blurPx = Math.max(2, Math.round(intensity * Math.min(width, height) * 0.028));
      bgCtx.filter = `blur(${blurPx}px) saturate(1.08)`;
      bgCtx.drawImage(ctx.canvas, 0, 0);
      bgCtx.filter = 'none';
    } else if (mode === 'studio_dark') {
      const blurPx = Math.max(2, Math.round(intensity * 10));
      bgCtx.filter = `blur(${blurPx}px) brightness(${Math.max(0.15, 0.55 - intensity * 0.35)})`;
      bgCtx.drawImage(ctx.canvas, 0, 0);
      bgCtx.filter = 'none';
    }

    // 4. Composite background + sharp foreground
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(bgCanvas, 0, 0);
    ctx.drawImage(fgCanvas, 0, 0);
  }
}
