// Pure Web-Standard .docx (OOXML ZIP) placeholder inspector for Cloudflare Workers & Node

export interface DocxInspectionResult {
  valid: boolean;
  error?: string;
  xmlFiles: string[];
  placeholders: string[];
  datePlaceholderWarnings?: string[];
}

export interface DocxFieldParity {
  matched_fields: string[];
  missing_in_docx: string[];
  orphan_in_docx: string[];
}

function u16(view: DataView, offset: number): number {
  return view.getUint16(offset, true);
}

function u32(view: DataView, offset: number): number {
  return view.getUint32(offset, true);
}

async function inflateRaw(compressed: Uint8Array): Promise<Uint8Array> {
  const ds = new DecompressionStream('deflate-raw');
  const writer = ds.writable.getWriter();
  const ab = compressed.buffer.slice(compressed.byteOffset, compressed.byteOffset + compressed.byteLength) as ArrayBuffer;
  void writer.write(ab).then(() => writer.close());
  const out = await new Response(ds.readable).arrayBuffer();
  return new Uint8Array(out);
}

export async function inspectDocxPlaceholders(docxBytes: ArrayBuffer | Uint8Array): Promise<DocxInspectionResult> {
  const bytes = docxBytes instanceof Uint8Array ? docxBytes : new Uint8Array(docxBytes);
  if (bytes.length < 22 || bytes[0] !== 0x50 || bytes[1] !== 0x4b) {
    return { valid: false, error: 'File is not a valid .docx ZIP archive', xmlFiles: [], placeholders: [] };
  }

  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let eocdOffset = -1;
  const minOffset = Math.max(0, bytes.length - 65557);
  for (let i = bytes.length - 22; i >= minOffset; i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset < 0) {
    return { valid: false, error: 'Corrupt ZIP archive (EOCD not found)', xmlFiles: [], placeholders: [] };
  }

  const totalEntries = u16(view, eocdOffset + 10);
  const cdOffset = u32(view, eocdOffset + 16);
  const decoder = new TextDecoder('utf-8');
  const xmlFiles: string[] = [];
  const placeholderSet = new Set<string>();
  const dateWarnSet = new Set<string>();

  let pos = cdOffset;
  for (let i = 0; i < totalEntries && pos + 46 <= eocdOffset; i++) {
    if (u32(view, pos) !== 0x02014b50) break;
    const method = u16(view, pos + 10);
    const compSize = u32(view, pos + 20);
    const nameLen = u16(view, pos + 28);
    const extraLen = u16(view, pos + 30);
    const commentLen = u16(view, pos + 32);
    const localOffset = u32(view, pos + 42);
    const name = decoder.decode(bytes.subarray(pos + 46, pos + 46 + nameLen));
    pos += 46 + nameLen + extraLen + commentLen;

    if (!/^word\/(document|header\d*|footer\d*)\.xml$/i.test(name)) continue;
    xmlFiles.push(name);

    if (localOffset + 30 > bytes.length || u32(view, localOffset) !== 0x04034b50) continue;
    const lfhNameLen = u16(view, localOffset + 26);
    const lfhExtraLen = u16(view, localOffset + 28);
    const dataStart = localOffset + 30 + lfhNameLen + lfhExtraLen;
    if (dataStart + compSize > bytes.length) continue;

    const payload = bytes.subarray(dataStart, dataStart + compSize);
    let xmlBytes: Uint8Array;
    if (method === 0) {
      xmlBytes = payload;
    } else if (method === 8) {
      try {
        xmlBytes = await inflateRaw(payload);
      } catch {
        return { valid: false, error: `Failed to decompress ${name}`, xmlFiles, placeholders: [] };
      }
    } else {
      continue;
    }

    const xml = decoder.decode(xmlBytes);
    // Split per Word paragraph (<w:p ...>) and strip XML run tags so split runs like {{</w:t><w:t>name}} still match
    const paragraphs = xml.split(/<\/w:p>/i);
    const dateWarnRe = /(?:0{1,2}\s*\/\s*0{1,2}\s*\/\s*(?:20|૨૦)_{1,4}|_{2,4}\s*\/\s*_{2,4}\s*\/\s*(?:20|૨૦)?_{1,4}|DD\s*\/\s*MM\s*\/\s*YYYY)/gi;
    for (const para of paragraphs) {
      const plain = para.replace(/<[^>]+>/g, '');
      const re = /\{\{([^{}]+)\}\}/g;
      let m: RegExpExecArray | null;
      while ((m = re.exec(plain)) !== null) {
        const key = m[1].trim().replace(/^%/, '');
        if (/^[a-z0-9_]+$/i.test(key)) {
          placeholderSet.add(key);
        }
      }
      let dm: RegExpExecArray | null;
      while ((dm = dateWarnRe.exec(plain)) !== null) {
        const hit = dm[0].replace(/\s+/g, ' ').trim();
        if (hit) dateWarnSet.add(hit);
      }
    }
  }

  if (!xmlFiles.some((f) => f.toLowerCase() === 'word/document.xml')) {
    return { valid: false, error: 'Archive is missing word/document.xml', xmlFiles, placeholders: [], datePlaceholderWarnings: [] };
  }

  return {
    valid: true,
    xmlFiles,
    placeholders: Array.from(placeholderSet).sort(),
    datePlaceholderWarnings: Array.from(dateWarnSet),
  };
}

export function compareDocxWithFields(
  placeholders: string[],
  fields: Array<{ field_key: string; field_type?: string }>,
): DocxFieldParity {
  const phSet = new Set(placeholders);
  const fieldKeys = fields.map((f) => f.field_key);
  const fkSet = new Set(fieldKeys);

  return {
    matched_fields: fieldKeys.filter((k) => phSet.has(k)),
    missing_in_docx: fieldKeys.filter((k) => !phSet.has(k)),
    orphan_in_docx: placeholders.filter((k) => !fkSet.has(k) && k !== 'photo'),
  };
}
