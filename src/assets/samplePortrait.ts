/**
 * Loads the realistic studio sample portrait for immediate editing on startup.
 */
export function createSamplePortraitImage(): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = '/sample-model.jpg';
  });
}
