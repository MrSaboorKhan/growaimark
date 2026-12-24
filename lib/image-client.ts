// Runs in the browser: shrinks a chosen photo before upload so pages load fast.
const MAX_BYTES = 1_000_000;

export type PreparedImage = { mime: string; data: string; width: number; height: number; bytes: number; name: string };

function toBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1] ?? "");
    reader.onerror = () => reject(new Error("Could not read the image."));
    reader.readAsDataURL(blob);
  });
}

export async function prepareImage(file: File, maxWidth = 1600): Promise<PreparedImage> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error("Please choose a JPG, PNG or WebP image.");
  if (file.size > 30 * 1024 * 1024) throw new Error("This file is too large (maximum 30 MB).");

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error("This image could not be opened. Try another file.");
  }

  const scale = Math.min(1, maxWidth / bitmap.width);
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser cannot process images.");

  const draw = (opaque: boolean) => {
    ctx.clearRect(0, 0, width, height);
    if (opaque) { ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, width, height); }
    ctx.drawImage(bitmap, 0, 0, width, height);
  };

  let type = "image/webp";
  draw(false);
  let blob = await toBlob(canvas, type, 0.82);
  if (!blob || blob.type !== "image/webp") {
    type = "image/jpeg";
    draw(true);
    blob = await toBlob(canvas, type, 0.85);
  }
  let quality = 0.82;
  while (blob && blob.size > MAX_BYTES && quality > 0.4) {
    quality -= 0.1;
    blob = await toBlob(canvas, type, quality);
  }
  bitmap.close?.();
  if (!blob) throw new Error("Could not compress the image.");
  if (blob.size > MAX_BYTES) throw new Error("This image is still too large after compression. Please use a smaller picture.");

  return { mime: blob.type, data: await blobToBase64(blob), width, height, bytes: blob.size, name: file.name.slice(0, 200) };
}
