// Behind the main photos, so that a background left on them stands out
export const PHOTO_PREVIEW_BACKGROUND = "var(--color-yellow-700)";

const SAMPLE_SIDE = 64;
const MIN_TRANSPARENT_SHARE = 0.02;

// `pixels`: RGBA values, as given by a canvas
export function hasTransparentPixels(pixels) {
  let transparent = 0;
  for (let i = 3; i < pixels.length; i += 4) if (pixels[i] < 32) transparent++;
  return transparent / (pixels.length / 4) >= MIN_TRANSPARENT_SHARE;
}

// Whether the image fills its whole frame: its background was not removed.
export async function hasBackground(file) {
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SAMPLE_SIDE;
  const context = canvas.getContext("2d");
  context.drawImage(bitmap, 0, 0, SAMPLE_SIDE, SAMPLE_SIDE);
  bitmap.close();
  return !hasTransparentPixels(
    context.getImageData(0, 0, SAMPLE_SIDE, SAMPLE_SIDE).data,
  );
}
