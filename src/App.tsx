import { useState, useRef } from 'react';
import { Header } from './components/Header';
import { CanvasEditor, type ToolMode } from './components/CanvasEditor';
import { Toolbar, type AiStatus } from './components/Toolbar';
import { WarpEngine } from './engine/warpEngine';
import { SkinEngine } from './engine/skinEngine';
import { FiltersEngine } from './engine/filtersEngine';
import {
  MakeupEngine,
  type LipColor,
  type EyeShadowColor,
  type ContactLensColor,
} from './engine/makeupEngine';
import { FaceMeshEngine, type FaceRegions } from './engine/faceMeshEngine';
import { BokehEngine, type BackgroundMode, type SubjectMask } from './engine/bokehEngine';
import { HairEngine, type HairColor, type HairMask } from './engine/hairEngine';

export function App() {
  const [originalImage, setOriginalImage] = useState<HTMLImageElement | null>(null);
  const [toolMode, setToolMode] = useState<ToolMode>('view');
  const [brushRadius, setBrushRadius] = useState<number>(24);
  const [brushStrength, setBrushStrength] = useState<number>(0.45);

  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  const [faceRegions, setFaceRegions] = useState<FaceRegions | null>(null);
  const [aiStatus, setAiStatus] = useState<AiStatus>('idle');
  const [isProcessingBg, setIsProcessingBg] = useState(false);
  const [isProcessingHair, setIsProcessingHair] = useState(false);
  const subjectMaskRef = useRef<SubjectMask | null>(null);
  const hairMaskRef = useRef<HairMask | null>(null);

  const editorRef = useRef<{
    getCanvas: () => HTMLCanvasElement | null;
    applyFilterPass: (renderFn: (ctx: CanvasRenderingContext2D, width: number, height: number) => void) => void;
    undo: () => void;
    redo: () => void;
    reset: () => void;
  } | null>(null);

  const detectionSeqRef = useRef(0);

  const selectImage = (img: HTMLImageElement) => {
    const seq = ++detectionSeqRef.current;
    subjectMaskRef.current = null;
    hairMaskRef.current = null;
    setOriginalImage(img);
    setFaceRegions(null);
    setAiStatus('detecting');

    FaceMeshEngine.detectFace(img)
      .then((regions) => {
        if (detectionSeqRef.current !== seq) return;
        setFaceRegions(regions);
        setAiStatus(regions ? 'ready' : 'no_face');
      })
      .catch(() => {
        if (detectionSeqRef.current !== seq) return;
        setAiStatus('error');
      });
  };

  const handleAutoSlimFace = (intensity: number) => {
    editorRef.current?.applyFilterPass((ctx, width, height) => {
      WarpEngine.autoSlimFace(ctx, width, height, intensity, faceRegions);
    });
  };

  const handleApplySkinSmoothing = (intensity: number, glow: number) => {
    editorRef.current?.applyFilterPass((ctx, width, height) => {
      SkinEngine.applySkinSmoothing(ctx, width, height, intensity, glow, faceRegions);
    });
  };

  const resolveHairMask = async (): Promise<HairMask | null> => {
    if (!originalImage) return null;
    if (hairMaskRef.current) return hairMaskRef.current;
    const mask = await HairEngine.segmentHair(originalImage);
    hairMaskRef.current = mask;
    return mask;
  };

  const handleApplyHairGloss = async (intensity: number) => {
    if (!originalImage || isProcessingHair) return;
    setIsProcessingHair(true);
    try {
      const mask = await resolveHairMask();
      editorRef.current?.applyFilterPass((ctx, width, height) => {
        if (mask) {
          HairEngine.applyHairGloss(ctx, width, height, mask, intensity);
        } else {
          FiltersEngine.applyHairGloss(ctx, width, height, intensity);
        }
      });
    } finally {
      setIsProcessingHair(false);
    }
  };

  const handleApplyHairTint = async (color: HairColor, intensity: number) => {
    if (!originalImage || isProcessingHair) return;
    setIsProcessingHair(true);
    try {
      const mask = await resolveHairMask();
      if (!mask) return;
      editorRef.current?.applyFilterPass((ctx, width, height) => {
        HairEngine.applyHairTint(ctx, width, height, mask, color, intensity);
      });
    } finally {
      setIsProcessingHair(false);
    }
  };

  const handleApplyStudioLighting = (
    brightness: number,
    contrast: number,
    warmth: number,
    glow: number
  ) => {
    editorRef.current?.applyFilterPass((ctx, width, height) => {
      FiltersEngine.applyStudioLighting(ctx, width, height, brightness, contrast, warmth, glow);
    });
  };

  const handleApplySmartHD = (intensity: number) => {
    editorRef.current?.applyFilterPass((ctx, width, height) => {
      FiltersEngine.applySmartHD(ctx, width, height, intensity);
    });
  };

  const handleApplyLipstick = (color: LipColor, intensity: number, isGloss: boolean) => {
    editorRef.current?.applyFilterPass((ctx, width, height) => {
      MakeupEngine.applyLipstick(ctx, width, height, color, intensity, isGloss, faceRegions);
    });
  };

  const handleApplyEyeliner = (intensity: number) => {
    editorRef.current?.applyFilterPass((ctx, width, height) => {
      MakeupEngine.applyEyeliner(ctx, width, height, intensity, faceRegions);
    });
  };

  const handleApplyEyeshadow = (color: EyeShadowColor, intensity: number) => {
    editorRef.current?.applyFilterPass((ctx, width, height) => {
      MakeupEngine.applyEyeshadow(ctx, width, height, color, intensity, faceRegions);
    });
  };

  const handleApplyEyebrowFill = (intensity: number) => {
    editorRef.current?.applyFilterPass((ctx, width, height) => {
      MakeupEngine.applyEyebrowFill(ctx, width, height, intensity, faceRegions);
    });
  };

  const handleApplyTeethWhitening = (intensity: number) => {
    editorRef.current?.applyFilterPass((ctx, width, height) => {
      MakeupEngine.applyTeethWhitening(ctx, width, height, intensity, faceRegions);
    });
  };

  const handleApplyEyeBagsRemoval = (intensity: number) => {
    editorRef.current?.applyFilterPass((ctx, width, height) => {
      MakeupEngine.applyEyeBagsRemoval(ctx, width, height, intensity, faceRegions);
    });
  };

  const handleApplyContactLenses = (color: ContactLensColor, intensity: number) => {
    editorRef.current?.applyFilterPass((ctx, width, height) => {
      MakeupEngine.applyContactLenses(ctx, width, height, color, intensity, faceRegions);
    });
  };

  const handleApplyBackgroundEffect = async (mode: BackgroundMode, intensity: number) => {
    if (!originalImage || isProcessingBg) return;
    setIsProcessingBg(true);
    try {
      let mask = subjectMaskRef.current;
      if (!mask) {
        mask = await BokehEngine.segmentSubject(originalImage);
        subjectMaskRef.current = mask;
      }
      if (!mask) return;
      const resolvedMask = mask;
      editorRef.current?.applyFilterPass((ctx, width, height) => {
        BokehEngine.applyBackgroundEffect(ctx, width, height, resolvedMask, intensity, mode);
      });
    } finally {
      setIsProcessingBg(false);
    }
  };

  const exportDataUrl = async (dataUrl: string, filename: string) => {
    try {
      if (typeof navigator !== 'undefined' && navigator.share && navigator.canShare) {
        const res = await fetch(dataUrl);
        const blob = await res.blob();
        const file = new File([blob], filename, { type: 'image/png' });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: 'Beauty Studio Pro',
          });
          return;
        }
      }
    } catch {
      // Fall back to direct file download if user cancels share sheet or share is unavailable
    }

    const link = document.createElement('a');
    link.download = filename;
    link.href = dataUrl;
    link.click();
  };

  const handleGenerateInstagramPost = () => {
    const canvas = editorRef.current?.getCanvas();
    if (!canvas || !originalImage) return;

    const origCanvas = document.createElement('canvas');
    origCanvas.width = canvas.width;
    origCanvas.height = canvas.height;
    const oCtx = origCanvas.getContext('2d')!;
    oCtx.drawImage(originalImage, 0, 0, canvas.width, canvas.height);

    const postDataUrl = MakeupEngine.generateInstagramBeforeAfter(origCanvas, canvas);
    void exportDataUrl(postDataUrl, `instagram_antes_depois_${Date.now()}.png`);
  };

  const handleExport = () => {
    const canvas = editorRef.current?.getCanvas();
    if (!canvas) return;

    void exportDataUrl(canvas.toDataURL('image/png', 1.0), `beauty_studio_${Date.now()}.png`);
  };

  return (
    <div className="flex flex-col h-dvh w-screen bg-[#0b0d13] text-gray-100 overflow-hidden font-sans">
      {/* Top Bar */}
      <Header
        hasImage={Boolean(originalImage)}
        canUndo={canUndo}
        canRedo={canRedo}
        onUndo={() => editorRef.current?.undo()}
        onRedo={() => editorRef.current?.redo()}
        onReset={() => editorRef.current?.reset()}
        onImageSelected={selectImage}
        onExport={handleExport}
      />

      {/* Main Interactive Stage */}
      <CanvasEditor
        originalImage={originalImage}
        toolMode={toolMode}
        brushRadius={brushRadius}
        brushStrength={brushStrength}
        onImageSelected={selectImage}
        onHistoryChange={(undo, redo) => {
          setCanUndo(undo);
          setCanRedo(redo);
        }}
        editorRef={editorRef}
      />

      {/* Bottom Toolset */}
      <Toolbar
        hasImage={Boolean(originalImage)}
        toolMode={toolMode}
        setToolMode={setToolMode}
        brushRadius={brushRadius}
        setBrushRadius={setBrushRadius}
        brushStrength={brushStrength}
        setBrushStrength={setBrushStrength}
        aiStatus={aiStatus}
        hasFaceRegions={Boolean(faceRegions)}
        isProcessingBg={isProcessingBg}
        isProcessingHair={isProcessingHair}
        onAutoSlimFace={handleAutoSlimFace}
        onApplySkinSmoothing={handleApplySkinSmoothing}
        onApplyHairGloss={handleApplyHairGloss}
        onApplyHairTint={handleApplyHairTint}
        onApplyStudioLighting={handleApplyStudioLighting}
        onApplySmartHD={handleApplySmartHD}
        onApplyLipstick={handleApplyLipstick}
        onApplyEyeliner={handleApplyEyeliner}
        onApplyEyeshadow={handleApplyEyeshadow}
        onApplyEyebrowFill={handleApplyEyebrowFill}
        onApplyTeethWhitening={handleApplyTeethWhitening}
        onApplyEyeBagsRemoval={handleApplyEyeBagsRemoval}
        onApplyContactLenses={handleApplyContactLenses}
        onApplyBackgroundEffect={handleApplyBackgroundEffect}
        onGenerateInstagramPost={handleGenerateInstagramPost}
      />
    </div>
  );
}

export default App;
