/**
 * Beauty Studio - On-Device MediaPipe Face Mesh Engine (468+ Landmarks)
 * Runs 100% locally via WASM/WebGL with zero cloud telemetry.
 */

import {
  FilesetResolver,
  FaceLandmarker,
  type NormalizedLandmark,
} from '@mediapipe/tasks-vision';

export interface Point2D {
  x: number;
  y: number;
}

export interface FaceRegions {
  landmarks: Point2D[];
  normalized: NormalizedLandmark[];
  lipsOuter: Point2D[];
  lipsInner: Point2D[];
  leftEye: Point2D[];
  rightEye: Point2D[];
  leftUpperLid: Point2D[];
  rightUpperLid: Point2D[];
  leftEyebrow: Point2D[];
  rightEyebrow: Point2D[];
  leftUnderEye: Point2D[];
  rightUnderEye: Point2D[];
  leftIrisCenter: Point2D | null;
  leftIrisRadius: number;
  rightIrisCenter: Point2D | null;
  rightIrisRadius: number;
  jawLeft: Point2D[];
  jawRight: Point2D[];
  chin: Point2D;
  noseTip: Point2D;
  faceLeft: Point2D;
  faceRight: Point2D;
  faceWidth: number;
  faceCenter: Point2D;
}

export const FACE_LANDMARK_INDICES = {
  lipsOuter: [61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291, 375, 321, 405, 314, 17, 84, 181, 91, 146],
  lipsInner: [78, 191, 80, 81, 82, 13, 312, 311, 310, 415, 308, 324, 318, 402, 317, 14, 87, 178, 88, 95],
  leftEye: [33, 246, 161, 160, 159, 158, 157, 173, 133, 155, 154, 153, 145, 144, 163, 7],
  rightEye: [362, 398, 384, 385, 386, 387, 388, 466, 263, 249, 390, 373, 374, 380, 381, 382],
  leftUpperLid: [33, 246, 161, 160, 159, 158, 157, 173, 133],
  rightUpperLid: [362, 398, 384, 385, 386, 387, 388, 466, 263],
  leftEyebrow: [70, 63, 105, 66, 107, 55, 65, 52, 53, 46],
  rightEyebrow: [300, 293, 334, 296, 336, 285, 295, 282, 283, 276],
  leftUnderEye: [33, 7, 163, 144, 145, 153, 154, 155, 133, 243, 112, 26, 22, 23, 24, 110, 25],
  rightUnderEye: [362, 382, 381, 380, 374, 373, 390, 249, 263, 463, 341, 256, 252, 253, 254, 339, 255],
  jawLeft: [234, 93, 132, 58, 172, 136, 150, 149, 176, 148],
  jawRight: [454, 323, 361, 288, 397, 365, 379, 378, 400, 377],
  chin: 152,
  noseTip: 1,
  faceLeft: 234,
  faceRight: 454,
} as const;

function pickPoints(landmarks: Point2D[], indices: readonly number[]): Point2D[] {
  return indices.map((idx) => landmarks[idx]).filter(Boolean);
}

function computeIris(landmarks: Point2D[], centerIdx: number, edgeIndices: number[]): { center: Point2D | null; radius: number } {
  const center = landmarks[centerIdx];
  if (!center) return { center: null, radius: 0 };

  let totalDist = 0;
  let count = 0;
  for (const idx of edgeIndices) {
    const pt = landmarks[idx];
    if (pt) {
      totalDist += Math.hypot(pt.x - center.x, pt.y - center.y);
      count++;
    }
  }
  return {
    center,
    radius: count > 0 ? totalDist / count : 0,
  };
}

export class FaceMeshEngine {
  private static landmarker: FaceLandmarker | null = null;
  private static initPromise: Promise<FaceLandmarker> | null = null;

  /**
   * Lazily initializes MediaPipe FaceLandmarker using local WASM & model assets.
   */
  static async ensureInitialized(): Promise<FaceLandmarker> {
    if (this.landmarker) return this.landmarker;
    if (this.initPromise) return this.initPromise;

    this.initPromise = (async () => {
      const vision = await FilesetResolver.forVisionTasks('/mediapipe/wasm');
      try {
        this.landmarker = await FaceLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: '/mediapipe/models/face_landmarker.task',
            delegate: 'GPU',
          },
          runningMode: 'IMAGE',
          numFaces: 1,
          outputFaceBlendshapes: false,
          outputFacialTransformationMatrixes: false,
        });
      } catch {
        // Fallback to CPU delegate if WebGL/GPU is unavailable
        this.landmarker = await FaceLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: '/mediapipe/models/face_landmarker.task',
            delegate: 'CPU',
          },
          runningMode: 'IMAGE',
          numFaces: 1,
          outputFaceBlendshapes: false,
          outputFacialTransformationMatrixes: false,
        });
      }
      return this.landmarker;
    })();

    return this.initPromise;
  }

  /**
   * Detects 468+ facial landmarks on an image or canvas and maps them to pixel coordinates.
   */
  static async detectFace(
    source: HTMLImageElement | HTMLCanvasElement,
    width?: number,
    height?: number
  ): Promise<FaceRegions | null> {
    const landmarker = await this.ensureInitialized();
    const result = landmarker.detect(source);

    if (!result.faceLandmarks || result.faceLandmarks.length === 0) {
      return null;
    }

    const w = width ?? (source instanceof HTMLImageElement ? source.naturalWidth : source.width);
    const h = height ?? (source instanceof HTMLImageElement ? source.naturalHeight : source.height);

    const normalized = result.faceLandmarks[0];
    const landmarks: Point2D[] = normalized.map((lm) => ({
      x: lm.x * w,
      y: lm.y * h,
    }));

    const leftIris = computeIris(landmarks, 468, [469, 470, 471, 472]);
    const rightIris = computeIris(landmarks, 473, [474, 475, 476, 477]);

    const faceLeft = landmarks[FACE_LANDMARK_INDICES.faceLeft];
    const faceRight = landmarks[FACE_LANDMARK_INDICES.faceRight];
    const chin = landmarks[FACE_LANDMARK_INDICES.chin];
    const noseTip = landmarks[FACE_LANDMARK_INDICES.noseTip];

    const faceWidth = Math.hypot(faceRight.x - faceLeft.x, faceRight.y - faceLeft.y);
    const faceCenter = {
      x: (faceLeft.x + faceRight.x) / 2,
      y: (faceLeft.y + faceRight.y) / 2,
    };

    return {
      landmarks,
      normalized,
      lipsOuter: pickPoints(landmarks, FACE_LANDMARK_INDICES.lipsOuter),
      lipsInner: pickPoints(landmarks, FACE_LANDMARK_INDICES.lipsInner),
      leftEye: pickPoints(landmarks, FACE_LANDMARK_INDICES.leftEye),
      rightEye: pickPoints(landmarks, FACE_LANDMARK_INDICES.rightEye),
      leftUpperLid: pickPoints(landmarks, FACE_LANDMARK_INDICES.leftUpperLid),
      rightUpperLid: pickPoints(landmarks, FACE_LANDMARK_INDICES.rightUpperLid),
      leftEyebrow: pickPoints(landmarks, FACE_LANDMARK_INDICES.leftEyebrow),
      rightEyebrow: pickPoints(landmarks, FACE_LANDMARK_INDICES.rightEyebrow),
      leftUnderEye: pickPoints(landmarks, FACE_LANDMARK_INDICES.leftUnderEye),
      rightUnderEye: pickPoints(landmarks, FACE_LANDMARK_INDICES.rightUnderEye),
      leftIrisCenter: leftIris.center,
      leftIrisRadius: leftIris.radius,
      rightIrisCenter: rightIris.center,
      rightIrisRadius: rightIris.radius,
      jawLeft: pickPoints(landmarks, FACE_LANDMARK_INDICES.jawLeft),
      jawRight: pickPoints(landmarks, FACE_LANDMARK_INDICES.jawRight),
      chin,
      noseTip,
      faceLeft,
      faceRight,
      faceWidth,
      faceCenter,
    };
  }
}
