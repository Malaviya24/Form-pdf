import { describe, expect, it } from 'vitest';
import {
  parsePhotoDataUrls,
  sanitizeImageDataUrl,
  validatePhotoFiles,
} from '../photoUpload';

const SAMPLE_JPG = 'data:image/jpeg;base64,/9j/4AAQSkZJRg==';
const SAMPLE_PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB';
const SAMPLE_WEBP = 'data:image/webp;base64,UklGRh4AAABXRUJQVlA4';

describe('photoUpload helper', () => {
  it('validates MIME types, max file count, per-file size, and total size with Gujarati errors', () => {
    expect(validatePhotoFiles([{ type: 'image/jpeg', size: 1024 }], 0).ok).toBe(true);
    expect(validatePhotoFiles([{ type: 'image/png', size: 1024 }, { type: 'image/webp', size: 1024 }], 0).ok).toBe(true);

    // Rejects SVG / PDF
    const badMime = validatePhotoFiles([{ type: 'image/svg+xml', size: 1024 }], 0);
    expect(badMime.ok).toBe(false);
    if (!badMime.ok) expect(badMime.error).toContain('JPG');

    // Rejects > 2 photos total
    const tooMany = validatePhotoFiles([{ type: 'image/jpeg', size: 1024 }], 2, { maxFiles: 2 });
    expect(tooMany.ok).toBe(false);
    if (!tooMany.ok) expect(tooMany.error).toContain('2');

    // Rejects > 10 MB per file
    const tooBigFile = validatePhotoFiles([{ type: 'image/jpeg', size: 11 * 1024 * 1024 }], 0, { maxFileMb: 10 });
    expect(tooBigFile.ok).toBe(false);
    if (!tooBigFile.ok) expect(tooBigFile.error).toContain('10 MB');

    // Rejects > 20 MB total (using custom per-file limit so total check triggers)
    const tooBigTotal = validatePhotoFiles(
      [
        { type: 'image/jpeg', size: 10 * 1024 * 1024 },
        { type: 'image/jpeg', size: 10 * 1024 * 1024 + 1 },
      ],
      0,
      { maxFileMb: 15, maxTotalMb: 20 },
    );
    expect(tooBigTotal.ok).toBe(false);
    if (!tooBigTotal.ok) expect(tooBigTotal.error).toContain('20 MB');
  });

  it('strictly allows only JPEG/PNG/WebP base64 data URIs and strips SVG/javascript/external URLs', () => {
    expect(sanitizeImageDataUrl(SAMPLE_JPG)).toBe(SAMPLE_JPG);
    expect(sanitizeImageDataUrl(SAMPLE_PNG)).toBe(SAMPLE_PNG);
    expect(sanitizeImageDataUrl(SAMPLE_WEBP)).toBe(SAMPLE_WEBP);
    expect(sanitizeImageDataUrl('data:image/svg+xml;base64,PHN2Zz4=')).toBe('');
    expect(sanitizeImageDataUrl('javascript:alert(1)')).toBe('');
    expect(sanitizeImageDataUrl('https://evil.example/x.jpg')).toBe('');
    expect(sanitizeImageDataUrl('data:text/html;base64,PHNjcmlwdD4=')).toBe('');

    const parsed = parsePhotoDataUrls(
      JSON.stringify([SAMPLE_JPG, 'data:image/svg+xml;base64,PHN2Zz4=', SAMPLE_PNG, SAMPLE_WEBP]),
      2,
    );
    expect(parsed).toEqual([SAMPLE_JPG, SAMPLE_PNG]);
  });
});
