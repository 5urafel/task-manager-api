import { open } from 'node:fs/promises';

/** MIME types we accept, with the extension we store and the file's magic bytes. */
export const ALLOWED_FILES: Record<string, { ext: string; signature: number[] }> = {
  'image/jpeg': { ext: '.jpg', signature: [0xff, 0xd8, 0xff] },
  'image/png': { ext: '.png', signature: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] },
  'application/pdf': { ext: '.pdf', signature: [0x25, 0x50, 0x44, 0x46, 0x2d] }, // "%PDF-"
};

/**
 * The MIME type is supplied by the client and can be forged, so also check
 * that the first bytes of the saved file match the claimed type.
 */
export async function matchesSignature(path: string, mimetype: string): Promise<boolean> {
  const rule = ALLOWED_FILES[mimetype];
  if (!rule) return false;

  const handle = await open(path, 'r');
  try {
    const buffer = Buffer.alloc(rule.signature.length);
    const { bytesRead } = await handle.read(buffer, 0, buffer.length, 0);
    return bytesRead === buffer.length && rule.signature.every((byte, i) => buffer[i] === byte);
  } finally {
    await handle.close();
  }
}
