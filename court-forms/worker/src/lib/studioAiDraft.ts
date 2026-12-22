import { sanitizeDynamicTemplateHtml, validateDynamicSchema, type DynamicSchemaField } from './dynamicFormEngine';

export interface AiDraftResult {
  title_gu: string;
  title_en: string;
  suggested_category_slug?: string;
  schema: DynamicSchemaField[];
  template_html: string;
  typo_notes: string;
  warnings: string[];
}

function arrayBufferToBase64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  const chunk = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

const SYSTEM_PROMPT = `You convert uploaded Gujarat government / legal PDF forms into a clean, verbatim declarative HTML template + JSON question schema for Court Forms.

STRICT RULES:
1. Preserve ALL official printed Gujarati wording EXACTLY verbatim (including minor spellings). List any meaning-changing typos in "typo_notes" for advocate review.
2. NEVER include any personal sample values (names, mobiles, addresses, emails, firm names, or watermarks like "Scanned with CamScanner" / "Page 1") from the uploaded PDF. Replace every fillable blank with a declarative placeholder!
3. NEVER create "signature" fields — leave open signing space above signature labels (using .df-sig-wrap / .df-sig-line).
4. NEVER output <script>, <iframe>, <object>, <embed>, inline event handlers (on*=), or javascript: URLs.
5. Wrap EACH A4 page inside <div class="df-page">...</div> (exact same page count as the uploaded PDF).
6. Supported declarative placeholders ONLY:
   - {{field_id}} (HTML-escaped text)
   - {{field_id|date_gu}}, {{field_id|date}}, {{field_id|digits_gu}}, {{field_id|upper}}, {{field_id|amount_gu}}, {{field_id|words_gu}}
   - {{field_id|blank:120}} (dotted blank line when empty, bold underlined value when filled)
   - {{field_id|strip_suffix:પોલીસ સ્ટેશન}}
   - {{#if field_id==value}}...{{else}}...{{/if}} or {{#if field_id}}...{{/if}}
   - {{#cb field_id}} or {{#cb field_id==value}}
   - {{#photo field_id 0}} and {{#photo field_id 1}} inside .df-photo-box
7. Use existing CSS classes where helpful: .df-page, .df-frame, .df-title, .df-subtitle, .df-tbl, .df-tc, .df-tr, .df-bold, .df-para, .df-cut, .df-cut-line, .df-sig-wrap, .df-sig-space, .df-sig-line, .df-photo-box, plus clean scoped <style> if needed.
8. Supported schema field types: "text", "textarea", "date", "tel", "number", "select" (with "options" or "optionsSource": "gujarat_districts"|"gujarat_talukas" + "dependsOn"), "photo_upload".
9. Use lowercase snake_case field IDs (e.g., name, current_address, mobile, date, district, taluka).
10. Return ONLY valid JSON matching:
{
  "title_gu": "string",
  "title_en": "string",
  "suggested_category_slug": "janseva|panchayat|gp-dakhla|revenue-edhara|court-forms|puravatha-ration|sogandnamu-affidavits|rti-maahiti|electricity-mgvcl|marriage-registration|land-jamin|profession-business-tax",
  "schema": [ ... ],
  "template_html": "string",
  "typo_notes": "string"
}`;

export async function generateAiDraftFromPdf(opts: {
  apiKey: string;
  model?: string;
  pdfBytes: ArrayBuffer;
  questionListHint?: string;
  titleHint?: string;
}): Promise<AiDraftResult> {
  const model = (opts.model || 'gemini-2.5-flash').trim();
  const pdfBase64 = arrayBufferToBase64(opts.pdfBytes);
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(opts.apiKey)}`;

  const userPrompt = [
    opts.titleHint ? `Suggested title: ${opts.titleHint}` : '',
    opts.questionListHint ? `Reference question list provided by admin:\n${opts.questionListHint}` : '',
    'Inspect EVERY page of the attached PDF carefully and return the strict JSON draft.',
  ].filter(Boolean).join('\n\n');

  const resp = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents: [
        {
          role: 'user',
          parts: [
            { inlineData: { mimeType: 'application/pdf', data: pdfBase64 } },
            { text: userPrompt },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.1,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!resp.ok) {
    const errText = await resp.text().catch(() => '');
    throw new Error(`Gemini API returned HTTP ${resp.status}: ${errText.slice(0, 220)}`);
  }

  const data = (await resp.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  if (!rawText) throw new Error('Gemini API returned an empty response.');

  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error('Gemini API response was not valid JSON.');
  }

  const schemaCheck = validateDynamicSchema(parsed.schema);
  const sanitized = sanitizeDynamicTemplateHtml(String(parsed.template_html ?? ''));
  const warnings = [
    ...schemaCheck.errors,
    ...sanitized.strippedReasons,
  ];

  return {
    title_gu: String(parsed.title_gu ?? opts.titleHint ?? '').trim(),
    title_en: String(parsed.title_en ?? opts.titleHint ?? '').trim(),
    suggested_category_slug: typeof parsed.suggested_category_slug === 'string' ? parsed.suggested_category_slug : undefined,
    schema: schemaCheck.schema,
    template_html: sanitized.html,
    typo_notes: String(parsed.typo_notes ?? '').trim(),
    warnings,
  };
}
