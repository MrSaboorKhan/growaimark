// Shared helpers for uploaded images (server side).
export const MAX_IMAGE_BYTES = 1_000_000; // after compression; keeps a database row well under D1's 2 MB limit
export type ImageMime = "image/jpeg" | "image/png" | "image/webp";

export function base64ToBytes(b64: string): Uint8Array | null {
  try {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  } catch {
    return null;
  }
}

/** Looks at the first bytes of the file, so a renamed or fake file is not accepted as an image. */
export function detectImageMime(b: Uint8Array): ImageMime | null {
  if (b.length > 12 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.length > 12 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 && b[4] === 0x0d && b[5] === 0x0a && b[6] === 0x1a && b[7] === 0x0a) return "image/png";
  const tag = (o: number, s: string) => s.split("").every((c, i) => b[o + i] === c.charCodeAt(0));
  if (b.length > 12 && tag(0, "RIFF") && tag(8, "WEBP")) return "image/webp";
  return null;
}
