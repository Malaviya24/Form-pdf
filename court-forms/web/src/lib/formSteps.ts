export interface FormSchemaField {
  id: string;
  label: string;
  example?: string;
  type: 'text' | 'textarea' | 'date' | 'tel' | 'number' | 'select';
  options?: string[];
  required?: boolean;
  min?: number;
  minError?: string;
  extraGroup?: string;
  extraGroupLabel?: string;
}

export interface ExtraGroupBucket {
  key: string;
  label: string;
  fields: FormSchemaField[];
}

export interface QuestionStep {
  id: string;
  titleGu: string;
  titleEn: string;
  kind: 'fields' | 'optional' | 'review';
  fields: FormSchemaField[];
  extraGroups: ExtraGroupBucket[];
}

function inferStepTitles(fields: FormSchemaField[], index: number, totalPrimarySteps: number): { gu: string; en: string } {
  if (totalPrimarySteps === 1 || index === 0) {
    return { gu: 'મૂળ વિગતો', en: 'Basic Details' };
  }
  const combined = fields.map((f) => `${f.id} ${f.label}`).join(' ').toLowerCase();
  if (/address|સરનામું|village|ગામ|taluka|તાલુકો|district|જિલ્લો|pincode|પીનકોડ/.test(combined)) {
    return { gu: 'સરનામું અને કચેરી', en: 'Address & Office' };
  }
  if (/father|mother|wife|husband|bride|groom|member|family|સભ્ય|પિતા|માતા|પતિ|પત્ની|વર|વધૂ|કુટુંબ/.test(combined)) {
    return { gu: 'પરિવાર અને સભ્યો', en: 'Family & Members' };
  }
  if (/income|tax|bank|salary|land|property|survey|આવક|બેંક|જમીન|મિલકત|વેરો/.test(combined)) {
    return { gu: 'આવક અને અન્ય વિગતો', en: 'Income & Details' };
  }
  return {
    gu: 'અન્ય વિગતો',
    en: 'Additional Details',
  };
}

/**
 * Splits any form schema cleanly into concise, digestible guided steps
 * followed by a final Review & Generate PDF step.
 */
export function buildQuestionSteps(schema: FormSchemaField[]): QuestionStep[] {
  const primaryFields = schema.filter((f) => !f.extraGroup);
  const extraOrder: string[] = [];
  const extraMap = new Map<string, ExtraGroupBucket>();

  for (const f of schema) {
    if (!f.extraGroup) continue;
    if (!extraMap.has(f.extraGroup)) {
      extraOrder.push(f.extraGroup);
      extraMap.set(f.extraGroup, {
        key: f.extraGroup,
        label: f.extraGroupLabel || 'લાગુ પડતું હોય તો ઉમેરો',
        fields: [],
      });
    }
    extraMap.get(f.extraGroup)!.fields.push(f);
  }

  const steps: QuestionStep[] = [];
  // Keep small forms in 1 step, medium forms in ~6-8/step, and 50+ field tables in ~14/step so steps never bloat
  const chunkSize =
    primaryFields.length <= 8
      ? Math.max(1, primaryFields.length)
      : primaryFields.length <= 28
        ? 7
        : 14;
  const primaryChunks: FormSchemaField[][] = [];

  for (let i = 0; i < primaryFields.length; i += chunkSize) {
    primaryChunks.push(primaryFields.slice(i, i + chunkSize));
  }

  const rawTitles = primaryChunks.map((chunk, idx) => inferStepTitles(chunk, idx, primaryChunks.length));
  const titleCounts = new Map<string, number>();
  for (const t of rawTitles) {
    titleCounts.set(t.gu, (titleCounts.get(t.gu) ?? 0) + 1);
  }
  const seenCounts = new Map<string, number>();

  primaryChunks.forEach((chunk, idx) => {
    const base = rawTitles[idx];
    const totalSame = titleCounts.get(base.gu) ?? 1;
    const nth = (seenCounts.get(base.gu) ?? 0) + 1;
    seenCounts.set(base.gu, nth);
    const titleGu = totalSame > 1 ? `${base.gu} (${nth}/${totalSame})` : base.gu;
    const titleEn = totalSame > 1 ? `${base.en} (${nth}/${totalSame})` : base.en;

    steps.push({
      id: `step-core-${idx + 1}`,
      titleGu,
      titleEn,
      kind: 'fields',
      fields: chunk,
      extraGroups: [],
    });
  });

  if (extraOrder.length > 0) {
    const groupChunkSize = extraOrder.length <= 5 ? extraOrder.length : 5;
    const totalGroupChunks = Math.ceil(extraOrder.length / groupChunkSize);
    for (let i = 0; i < extraOrder.length; i += groupChunkSize) {
      const partIdx = Math.floor(i / groupChunkSize) + 1;
      const sliceKeys = extraOrder.slice(i, i + groupChunkSize);
      const buckets = sliceKeys.map((k) => extraMap.get(k)!);
      steps.push({
        id: `step-opt-${partIdx}`,
        titleGu: totalGroupChunks > 1 ? `વૈકલ્પિક વિગતો (${partIdx}/${totalGroupChunks})` : 'લાગુ પડતું હોય તો (વૈકલ્પિક)',
        titleEn: totalGroupChunks > 1 ? `Optional Details (${partIdx}/${totalGroupChunks})` : 'Optional Details',
        kind: 'optional',
        fields: [],
        extraGroups: buckets,
      });
    }
  }

  steps.push({
    id: 'step-review',
    titleGu: 'તપાસો અને PDF બનાવો',
    titleEn: 'Review & PDF',
    kind: 'review',
    fields: [],
    extraGroups: [],
  });

  return steps;
}
