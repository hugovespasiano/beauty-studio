/**
 * Beauty Studio - Smart Inpainting & Spot Eraser Engine
 * Fast on-device inpainting with Laplace boundary diffusion + local texture grain synthesis.
 * Preserves natural skin pores and background texture without heavy neural model bloat.
 */

export class EraserEngine {
  /**
   * Inpaints masked areas on the canvas using surrounding boundary diffusion and texture transfer.
   */
  static inpaint(
    ctx: CanvasRenderingContext2D,
    maskCtx: CanvasRenderingContext2D,
    width: number,
    height: number
  ) {
    const maskData = maskCtx.getImageData(0, 0, width, height).data;

    // 1. Find bounding box of the painted mask
    let minX = width;
    let minY = height;
    let maxX = 0;
    let maxY = 0;
    let hasMask = false;

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = (y * width + x) * 4;
        if (maskData[idx + 3] > 50 || maskData[idx] > 50) {
          hasMask = true;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }

    if (!hasMask) return;

    const pad = Math.max(10, Math.round(Math.max(maxX - minX, maxY - minY) * 0.35));
    const x0 = Math.max(0, minX - pad);
    const y0 = Math.max(0, minY - pad);
    const x1 = Math.min(width - 1, maxX + pad);
    const y1 = Math.min(height - 1, maxY + pad);
    const bw = x1 - x0 + 1;
    const bh = y1 - y0 + 1;

    const imgData = ctx.getImageData(x0, y0, bw, bh);
    const src = imgData.data;

    const isHole = new Uint8Array(bw * bh);
    const rArr = new Float32Array(bw * bh);
    const gArr = new Float32Array(bw * bh);
    const bArr = new Float32Array(bw * bh);

    // Collect clean ring pixels for texture grain synthesis
    const cleanRingIndices: number[] = [];

    for (let ly = 0; ly < bh; ly++) {
      const gy = y0 + ly;
      for (let lx = 0; lx < bw; lx++) {
        const gx = x0 + lx;
        const gIdx = (gy * width + gx) * 4;
        const lIdx = ly * bw + lx;
        const pIdx = lIdx * 4;

        rArr[lIdx] = src[pIdx];
        gArr[lIdx] = src[pIdx + 1];
        bArr[lIdx] = src[pIdx + 2];

        if (maskData[gIdx + 3] > 50 || maskData[gIdx] > 50) {
          isHole[lIdx] = 1;
        } else if (lx > 1 && lx < bw - 2 && ly > 1 && ly < bh - 2) {
          cleanRingIndices.push(lIdx);
        }
      }
    }

    // 2. Smooth Laplace boundary diffusion inside bounding box
    const passes = Math.min(40, Math.max(18, Math.round(Math.max(maxX - minX, maxY - minY) * 0.7)));
    for (let p = 0; p < passes; p++) {
      for (let ly = 1; ly < bh - 1; ly++) {
        const row = ly * bw;
        for (let lx = 1; lx < bw - 1; lx++) {
          const i = row + lx;
          if (!isHole[i]) continue;

          rArr[i] = (rArr[i - 1] + rArr[i + 1] + rArr[i - bw] + rArr[i + bw]) * 0.25;
          gArr[i] = (gArr[i - 1] + gArr[i + 1] + gArr[i - bw] + gArr[i + bw]) * 0.25;
          bArr[i] = (bArr[i - 1] + bArr[i + 1] + bArr[i - bw] + bArr[i + bw]) * 0.25;
        }
      }
    }

    // 3. Extract high-frequency grain from clean ring & synthesize into hole
    const ringCount = cleanRingIndices.length;
    for (let ly = 1; ly < bh - 1; ly++) {
      const row = ly * bw;
      for (let lx = 1; lx < bw - 1; lx++) {
        const i = row + lx;
        if (!isHole[i]) continue;

        let grainR = 0;
        let grainG = 0;
        let grainB = 0;

        if (ringCount > 0) {
          // Deterministic spatial hash to sample a nearby clean ring pixel's local detail
          const sampleIdx = cleanRingIndices[((lx * 73856093) ^ (ly * 19349663)) % ringCount];
          const sP = sampleIdx * 4;
          const nAvgR =
            (src[(sampleIdx - 1) * 4] +
              src[(sampleIdx + 1) * 4] +
              src[(sampleIdx - bw) * 4] +
              src[(sampleIdx + bw) * 4]) *
            0.25;
          const nAvgG =
            (src[(sampleIdx - 1) * 4 + 1] +
              src[(sampleIdx + 1) * 4 + 1] +
              src[(sampleIdx - bw) * 4 + 1] +
              src[(sampleIdx + bw) * 4 + 1]) *
            0.25;
          const nAvgB =
            (src[(sampleIdx - 1) * 4 + 2] +
              src[(sampleIdx + 1) * 4 + 2] +
              src[(sampleIdx - bw) * 4 + 2] +
              src[(sampleIdx + bw) * 4 + 2]) *
            0.25;

          grainR = (src[sP] - nAvgR) * 0.65;
          grainG = (src[sP + 1] - nAvgG) * 0.65;
          grainB = (src[sP + 2] - nAvgB) * 0.65;
        }

        const pIdx = i * 4;
        src[pIdx] = Math.max(0, Math.min(255, Math.round(rArr[i] + grainR)));
        src[pIdx + 1] = Math.max(0, Math.min(255, Math.round(gArr[i] + grainG)));
        src[pIdx + 2] = Math.max(0, Math.min(255, Math.round(bArr[i] + grainB)));
      }
    }

    ctx.putImageData(imgData, x0, y0);
    maskCtx.clearRect(0, 0, width, height);
  }
}
