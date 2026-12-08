import Dexie, { type Table } from 'dexie';

export interface SavedProfile {
  id: string;
  userId: string; // 'guest' or user.id for account-switching isolation
  label: string; // Self, Father, Mother, Spouse, Client
  relation: 'self' | 'father' | 'mother' | 'spouse' | 'child' | 'other';
  fields: Record<string, string>;
  photoDataUrl?: string;
  updatedAt: string;
}

export interface CreatedPdfRecord {
  id: string;
  userId: string;
  formId: string;
  formSlug: string;
  formTitleEn: string;
  formTitleGu: string;
  fileName: string;
  pageCount: number;
  sizeBytes: number;
  pdfBlob?: Blob;
  encryptedPayload?: string; // Present when optional local AES-GCM lock is enabled
  isLocked: boolean;
  createdAt: string;
}

export interface FormDraft {
  id: string; // `${userId}:${formSlug}`
  userId: string;
  formSlug: string;
  formVersion: number;
  values: Record<string, string>;
  photoDataUrl?: string;
  updatedAt: string;
}

export interface BookmarkItem {
  id: string; // `${userId}:${formSlug}`
  userId: string;
  formSlug: string;
  createdAt: string;
}

class CourtFormsVaultDB extends Dexie {
  profiles!: Table<SavedProfile, string>;
  createdPdfs!: Table<CreatedPdfRecord, string>;
  drafts!: Table<FormDraft, string>;
  bookmarks!: Table<BookmarkItem, string>;

  constructor() {
    super('court_forms_local_vault');
    this.version(1).stores({
      profiles: 'id, userId, updatedAt',
      createdPdfs: 'id, userId, formSlug, createdAt',
      drafts: 'id, userId, formSlug, updatedAt',
      bookmarks: 'id, userId, formSlug',
    });
  }
}

export const vaultDb = new CourtFormsVaultDB();

export function activeVaultUserId(): string {
  try {
    const raw = localStorage.getItem('court_forms_user');
    if (!raw) return 'guest';
    const parsed = JSON.parse(raw) as { id?: string };
    return parsed.id || 'guest';
  } catch {
    return 'guest';
  }
}

// Optional Web Crypto AES-GCM Encryption Helpers for shared devices
async function deriveAesKey(passphrase: string, saltBytes: Uint8Array): Promise<CryptoKey> {
  const baseKey = await crypto.subtle.importKey('raw', new TextEncoder().encode(passphrase), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: saltBytes as BufferSource, iterations: 100_000, hash: 'SHA-256' },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

export async function encryptBytesWithPassphrase(plain: Uint8Array, passphrase: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveAesKey(passphrase, salt);
  const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plain as BufferSource);
  const pack = {
    s: btoa(String.fromCharCode(...salt)),
    i: btoa(String.fromCharCode(...iv)),
    c: btoa(String.fromCharCode(...new Uint8Array(cipher))),
  };
  return JSON.stringify(pack);
}

export async function decryptBytesWithPassphrase(packedJson: string, passphrase: string): Promise<Uint8Array> {
  const pack = JSON.parse(packedJson) as { s: string; i: string; c: string };
  const decode = (b64: string) => Uint8Array.from(atob(b64), (ch) => ch.charCodeAt(0));
  const key = await deriveAesKey(passphrase, decode(pack.s));
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: decode(pack.i) }, key, decode(pack.c));
  return new Uint8Array(plain);
}

export async function saveCreatedPdfToVault(entry: {
  formId: string;
  formSlug: string;
  formTitleEn: string;
  formTitleGu: string;
  fileName: string;
  pageCount: number;
  pdfBytes: Uint8Array;
  lockPassphrase?: string;
}): Promise<CreatedPdfRecord> {
  const userId = activeVaultUserId();
  const id = `pdf_${crypto.randomUUID()}`;
  const isLocked = Boolean(entry.lockPassphrase && entry.lockPassphrase.trim().length > 0);
  const record: CreatedPdfRecord = {
    id,
    userId,
    formId: entry.formId,
    formSlug: entry.formSlug,
    formTitleEn: entry.formTitleEn,
    formTitleGu: entry.formTitleGu,
    fileName: entry.fileName,
    pageCount: entry.pageCount,
    sizeBytes: entry.pdfBytes.byteLength,
    isLocked,
    createdAt: new Date().toISOString(),
  };

  if (isLocked && entry.lockPassphrase) {
    record.encryptedPayload = await encryptBytesWithPassphrase(entry.pdfBytes, entry.lockPassphrase);
  } else {
    record.pdfBlob = new Blob([entry.pdfBytes as unknown as BlobPart], { type: 'application/pdf' });
  }

  await vaultDb.createdPdfs.put(record);
  return record;
}

export async function listCreatedPdfsForCurrentUser(): Promise<CreatedPdfRecord[]> {
  const userId = activeVaultUserId();
  const rows = await vaultDb.createdPdfs.where('userId').equals(userId).toArray();
  return rows.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function exportLocalBackupJson(userId = activeVaultUserId(), passphrase?: string): Promise<string> {
  const [profiles, drafts, bookmarks] = await Promise.all([
    vaultDb.profiles.where('userId').equals(userId).toArray(),
    vaultDb.drafts.where('userId').equals(userId).toArray(),
    vaultDb.bookmarks.where('userId').equals(userId).toArray(),
  ]);
  const payload = {
    schema: 'court-forms-local-backup-v1',
    exportedAt: new Date().toISOString(),
    userId,
    profiles,
    drafts,
    bookmarks,
  };
  const jsonText = JSON.stringify(payload, null, 2);
  if (passphrase && passphrase.trim().length > 0) {
    const encrypted = await encryptBytesWithPassphrase(new TextEncoder().encode(jsonText), passphrase);
    return JSON.stringify({ encrypted: true, format: 'AES-GCM-PBKDF2', payload: encrypted }, null, 2);
  }
  return jsonText;
}

export async function importLocalBackupJson(rawText: string, passphrase?: string): Promise<{ profiles: number; drafts: number }> {
  const userId = activeVaultUserId();
  let parsed = JSON.parse(rawText) as {
    encrypted?: boolean;
    payload?: string;
    profiles?: SavedProfile[];
    drafts?: FormDraft[];
    bookmarks?: BookmarkItem[];
  };
  if (parsed.encrypted && parsed.payload) {
    if (!passphrase) throw new Error('Passphrase required to unlock encrypted backup');
    const plainBytes = await decryptBytesWithPassphrase(parsed.payload, passphrase);
    parsed = JSON.parse(new TextDecoder().decode(plainBytes));
  }
  const profiles = (parsed.profiles ?? []).map((p) => ({ ...p, userId }));
  const drafts = (parsed.drafts ?? []).map((d) => ({ ...d, id: `${userId}:${d.formSlug}`, userId }));
  const bookmarks = (parsed.bookmarks ?? []).map((b) => ({ ...b, id: `${userId}:${b.formSlug}`, userId }));

  await vaultDb.transaction('rw', [vaultDb.profiles, vaultDb.drafts, vaultDb.bookmarks], async () => {
    if (profiles.length) await vaultDb.profiles.bulkPut(profiles);
    if (drafts.length) await vaultDb.drafts.bulkPut(drafts);
    if (bookmarks.length) await vaultDb.bookmarks.bulkPut(bookmarks);
  });

  return { profiles: profiles.length, drafts: drafts.length };
}

export async function clearAllLocalDataForUser(userId = activeVaultUserId()): Promise<void> {
  await vaultDb.transaction('rw', [vaultDb.profiles, vaultDb.createdPdfs, vaultDb.drafts, vaultDb.bookmarks], async () => {
    await vaultDb.profiles.where('userId').equals(userId).delete();
    await vaultDb.createdPdfs.where('userId').equals(userId).delete();
    await vaultDb.drafts.where('userId').equals(userId).delete();
    await vaultDb.bookmarks.where('userId').equals(userId).delete();
  });
}
