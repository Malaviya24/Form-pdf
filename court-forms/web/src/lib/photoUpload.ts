export const ALLOWED_IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const DEFAULT_MAX_FILES = 2;
export const DEFAULT_MAX_FILE_MB = 10;
export const DEFAULT_MAX_TOTAL_MB = 20;
export const DEFAULT_MAX_EDGE_PX = 1200;
export const DEFAULT_JPEG_QUALITY = 0.75;

const SAFE_DATA_IMAGE_RE = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;

export interface PhotoUploadConstraints {
  maxFiles?: number;
  maxFileMb?: number;
  maxTotalMb?: number;
}

export interface FileLike {
  name?: string;
  type: string;
  size: number;
}

export function sanitizeImageDataUrl(raw: unknown): string {
  const s = String(raw ?? '').trim();
  return SAFE_DATA_IMAGE_RE.test(s) ? s : '';
}

export function parsePhotoDataUrls(raw: unknown, maxFiles = DEFAULT_MAX_FILES): string[] {
  if (Array.isArray(raw)) {
    return raw.map(sanitizeImageDataUrl).filter(Boolean).slice(0, maxFiles);
  }
  const s = String(raw ?? '').trim();
  if (!s) return [];
  try {
    const parsed = JSON.parse(s);
    if (!Array.isArray(parsed)) return [];
    return parsed.map(sanitizeImageDataUrl).filter(Boolean).slice(0, maxFiles);
  } catch {
    return [];
  }
}

export function validatePhotoFiles(
  incomingFiles: readonly FileLike[],
  existingCount: number,
  constraints: PhotoUploadConstraints = {},
): { ok: true } | { ok: false; error: string } {
  const maxFiles = constraints.maxFiles ?? DEFAULT_MAX_FILES;
  const maxFileMb = constraints.maxFileMb ?? DEFAULT_MAX_FILE_MB;
  const maxTotalMb = constraints.maxTotalMb ?? DEFAULT_MAX_TOTAL_MB;
  const maxFileBytes = maxFileMb * 1024 * 1024;
  const maxTotalBytes = maxTotalMb * 1024 * 1024;

  if (!incomingFiles.length) {
    return { ok: false, error: 'કૃપા કરીને ઓછામાં ઓછો એક ફોટો પસંદ કરો.' };
  }

  if (existingCount + incomingFiles.length > maxFiles) {
    return {
      ok: false,
      error: `વધુમાં વધુ ${maxFiles} ફોટા જ અપલોડ કરી શકાય છે.`,
    };
  }

  let totalBytes = 0;
  for (const file of incomingFiles) {
    const mime = String(file.type || '').toLowerCase();
    if (!ALLOWED_IMAGE_MIME_TYPES.includes(mime as (typeof ALLOWED_IMAGE_MIME_TYPES)[number])) {
      return {
        ok: false,
        error: 'માત્ર JPG, PNG અથવા WebP ફોટો જ માન્ય છે.',
      };
    }
    if (file.size > maxFileBytes) {
      return {
        ok: false,
        error: `દરેક ફોટો ${maxFileMb} MB થી નાનો હોવો જોઈએ.`,
      };
    }
    totalBytes += file.size;
  }

  if (totalBytes > maxTotalBytes) {
    return {
      ok: false,
      error: `બધા ફોટાની કુલ સાઈઝ ${maxTotalMb} MB થી વધારે ન હોવી જોઈએ.`,
    };
  }

  return { ok: true };
}

export async function compressImageFileToDataUrl(
  file: File,
  maxEdge = DEFAULT_MAX_EDGE_PX,
  quality = DEFAULT_JPEG_QUALITY,
): Promise<string> {
  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('ફોટો વાંચી શકાયો નથી.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('ફોટો ખોલી શકાયો નથી.'));
    el.src = rawDataUrl;
  });

  const srcW = img.naturalWidth || img.width;
  const srcH = img.naturalHeight || img.height;
  if (!srcW || !srcH) throw new Error('અમાન્ય ફોટો માપ.');

  const scale = Math.min(1, maxEdge / Math.max(srcW, srcH));
  const targetW = Math.max(1, Math.round(srcW * scale));
  const targetH = Math.max(1, Math.round(srcH * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('બ્રાઉઝર ફોટો પ્રોસેસિંગ સપોર્ટ કરતું નથી.');

  // Fill white background before drawImage so transparent PNG/WebP never turns black in JPEG
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, targetW, targetH);
  ctx.drawImage(img, 0, 0, targetW, targetH);

  const out = canvas.toDataURL('image/jpeg', quality);
  const safe = sanitizeImageDataUrl(out);
  if (!safe) throw new Error('ફોટો કમ્પ્રેસ કરવામાં ભૂલ આવી.');
  return safe;
}
