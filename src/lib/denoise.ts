// Draws a picture forming out of noise, the way a diffusion model works through its steps.
// It only blends a finished image with noise. No model runs here.

export function createDenoiser(canvas: HTMLCanvasElement, image: HTMLImageElement, crop: { top: number; height: number }) {
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return null;
  const { width, height } = canvas;
  const small = document.createElement("canvas");
  const smallContext = small.getContext("2d");
  if (!smallContext) return null;

  const noise = new Uint8ClampedArray(width * height * 3).map(() => Math.random() * 256);
  const sourceTop = image.naturalHeight * crop.top;
  const sourceHeight = image.naturalHeight * crop.height;

  /** progress runs from 0 (all noise) to 1 (the finished picture). */
  return (progress: number) => {
    // Early steps only know rough shapes, so the picture starts blurry and sharpens.
    const detail = Math.max(4, Math.round(width * progress ** 1.6));
    small.width = detail;
    small.height = Math.max(4, Math.round((detail * height) / width));
    smallContext.drawImage(image, 0, sourceTop, image.naturalWidth, sourceHeight, 0, 0, small.width, small.height);
    context.imageSmoothingEnabled = true;
    context.drawImage(small, 0, 0, width, height);

    const frame = context.getImageData(0, 0, width, height);
    const keep = progress ** 1.3;
    const shift = Math.floor(Math.random() * noise.length);
    for (let pixel = 0, n = shift; pixel < frame.data.length; pixel += 4) {
      for (let channel = 0; channel < 3; channel++) {
        n = n + 1 < noise.length ? n + 1 : 0;
        frame.data[pixel + channel] = frame.data[pixel + channel] * keep + noise[n] * (1 - keep);
      }
    }
    context.putImageData(frame, 0, 0);
  };
}
