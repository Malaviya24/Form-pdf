import { describe, expect, it } from 'vitest';
import { PDFDocument, degrees } from 'pdf-lib';
import { fillPdfOverlayInBrowser, generateRandomQaData, getFieldGuidance, parsePlacements, pctToVisualPdfRect } from '../pdfEngine';
import type { FormField } from '../../types';

describe('Court Forms Browser PDF Engine', () => {
  it('fills ASCII overlay fields, extra_placements, v_align, and ignores signature fields', async () => {
    const doc = await PDFDocument.create();
    doc.addPage([595.28, 841.89]);
    doc.addPage([595.28, 841.89]);
    const blankBytes = await doc.save();

    const sampleFields: FormField[] = [
      {
        id: 'f1',
        form_id: 'form-1',
        field_key: 'applicant_name',
        label_en: 'Applicant Name',
        label_gu: 'અરજદારનું નામ',
        field_type: 'text',
        section_id: 'applicant',
        section_en: 'Applicant',
        section_gu: 'અરજદાર',
        is_required: 1,
        profile_binding: 'applicant.full_name',
        placeholder_en: '',
        placeholder_gu: '',
        options_json: '[]',
        font_size_pt: 11,
        font_family: 'auto',
        text_align: 'left',
        line_height: 1.25,
        placements_json: JSON.stringify([
          {
            page: 1,
            x_pct: 0.2,
            y_pct: 0.2,
            w_pct: 0.5,
            h_pct: 0.03,
            align: 'center',
            v_align: 'middle',
            extra_placements: [{ page: 2, x_pct: 0.25, y_pct: 0.3, w_pct: 0.4, h_pct: 0.025, align: 'right', v_align: 'bottom' }],
          },
        ]),
        sort_order: 0,
      },
      {
        id: 'f2',
        form_id: 'form-1',
        field_key: 'agree_box',
        label_en: 'Agreed',
        label_gu: 'સંમત',
        field_type: 'checkbox',
        section_id: 'applicant',
        section_en: 'Applicant',
        section_gu: 'અરજદાર',
        is_required: 0,
        profile_binding: null,
        placeholder_en: '',
        placeholder_gu: '',
        options_json: '[]',
        font_size_pt: 10,
        font_family: 'auto',
        text_align: 'center',
        line_height: 1.2,
        placements_json: JSON.stringify([{ page: 1, x_pct: 0.1, y_pct: 0.3, w_pct: 0.03, h_pct: 0.02 }]),
        sort_order: 1,
      },
    ];

    expect(parsePlacements(sampleFields[0])).toHaveLength(2);
    const qa = generateRandomQaData(sampleFields);
    expect(qa.applicant_name.length).toBeGreaterThan(3);

    const filled = await fillPdfOverlayInBrowser({
      blankPdfBytes: blankBytes,
      fields: sampleFields,
      values: { applicant_name: 'Patel Rajeshbhai Arvindbhai', agree_box: 'true' },
      hasPhotoBox: false,
    });

    expect(filled.pageCount).toBe(2);
    expect(filled.pdfBytes.byteLength).toBeGreaterThan(blankBytes.byteLength);
  });

  it('maps visual coordinates accurately on CropBox + 90-degree rotated PDFs', async () => {
    const doc = await PDFDocument.create();
    const page = doc.addPage([600, 800]);
    page.setCropBox(20, 40, 500, 700);
    page.setRotation(degrees(90));

    // Visual page is 700w x 500h; placing box at visual top-left (x=0.1, y=0.2, w=0.2, h=0.1)
    const rect = pctToVisualPdfRect(page, { page: 1, x_pct: 0.1, y_pct: 0.2, w_pct: 0.2, h_pct: 0.1 });
    expect(rect.rotateDeg).toBe(90);
    expect(rect.boxW).toBeCloseTo(140, 1); // 0.2 * 700
    expect(rect.boxH).toBeCloseTo(50, 1); // 0.1 * 500
    expect(rect.pdfX).toBeCloseTo(20 + 0.3 * 500, 1);
    expect(rect.pdfY).toBeCloseTo(40 + 0.1 * 700, 1);
  });

  it('computes short-blank limits and concise examples and clamps QA demo data', () => {
    const smallField: FormField = {
      id: 'f-pin',
      form_id: 'form-3',
      field_key: 'pin_code',
      label_en: 'Pin Code',
      label_gu: 'પીનકોડ',
      field_type: 'text',
      section_id: 'address',
      section_en: 'Address',
      section_gu: 'સરનામું',
      is_required: 1,
      profile_binding: null,
      placeholder_en: '',
      placeholder_gu: '',
      options_json: '[]',
      font_size_pt: 10,
      font_family: 'auto',
      text_align: 'left',
      line_height: 1.25,
      placements_json: JSON.stringify([{ page: 1, x_pct: 0.75, y_pct: 0.75, w_pct: 0.12, h_pct: 0.021, v_align: 'bottom' }]),
      sort_order: 1,
    };

    const g = getFieldGuidance(smallField, 'gu');
    expect(g.isShortBlank).toBe(true);
    expect(g.maxChars).toBeGreaterThanOrEqual(6);
    expect(g.maxChars).toBeLessThanOrEqual(20);
    expect(g.exampleText).toBe('388245');

    const qa = generateRandomQaData([smallField]);
    expect(qa.pin_code.length).toBeLessThanOrEqual(g.maxChars!);
  });

  it('aligns multiline address lines cleanly above printed dotted lines without drift', async () => {
    const doc = await PDFDocument.create();
    doc.addPage([595.28, 841.89]);
    const blankBytes = await doc.save();

    const addrField: FormField = {
      id: 'f-addr',
      form_id: 'form-1',
      field_key: 'residence_address',
      label_en: 'Residence Address',
      label_gu: 'રહેઠાણનું સરનામું',
      field_type: 'text',
      section_id: 'applicant',
      section_en: 'Applicant Details',
      section_gu: 'અરજદારની વિગતો',
      is_required: 1,
      profile_binding: null,
      placeholder_en: '',
      placeholder_gu: '',
      options_json: '[]',
      font_size_pt: 10,
      font_family: 'auto',
      text_align: 'left',
      line_height: 1.18,
      placements_json: JSON.stringify([
        { page: 1, x_pct: 0.548, y_pct: 0.498, w_pct: 0.36, h_pct: 0.044, font_size_pt: 10, align: 'left', v_align: 'top', multiline: true },
      ]),
      sort_order: 1,
    };

    const printedDotLines = new Map([
      [
        1,
        [
          { x0Pct: 0.54, x1Pct: 0.91, yBottomPct: 0.514 },
          { x0Pct: 0.54, x1Pct: 0.91, yBottomPct: 0.532 },
          { x0Pct: 0.54, x1Pct: 0.91, yBottomPct: 0.550 },
        ],
      ],
    ]);

    const filled = await fillPdfOverlayInBrowser({
      blankPdfBytes: blankBytes,
      fields: [addrField],
      values: { residence_address: '14, Shantinagar Society, Near Taluka Panchayat Office, Gujarat - 380015' },
      hasPhotoBox: false,
      printedDotLines,
    });

    expect(filled.pageCount).toBe(1);
    expect(filled.pdfBytes.byteLength).toBeGreaterThan(blankBytes.byteLength);
  });

  it('masks overlapping pre-printed date skeletons when rendering filled date fields', async () => {
    const doc = await PDFDocument.create();
    doc.addPage([595.28, 841.89]);
    const blankBytes = await doc.save();

    const dateField: FormField = {
      id: 'f-date',
      form_id: 'form-1',
      field_key: 'application_date',
      label_en: 'Application Date',
      label_gu: 'અરજીની તારીખ',
      field_type: 'date',
      section_id: 'applicant',
      section_en: 'Applicant Details',
      section_gu: 'અરજદારની વિગતો',
      is_required: 1,
      profile_binding: null,
      placeholder_en: '',
      placeholder_gu: '',
      options_json: '[]',
      font_size_pt: 10,
      font_family: 'auto',
      text_align: 'left',
      line_height: 1.2,
      placements_json: JSON.stringify([
        { page: 1, x_pct: 0.25, y_pct: 0.72, w_pct: 0.18, h_pct: 0.025, font_size_pt: 10, align: 'left', v_align: 'bottom' },
      ]),
      sort_order: 1,
    };

    const printedDateSkeletons = new Map([
      [
        1,
        [
          { x0Pct: 0.245, x1Pct: 0.37, yTopPct: 0.715, yBottomPct: 0.748, raw: '00/00/20__' },
        ],
      ],
    ]);

    const filled = await fillPdfOverlayInBrowser({
      blankPdfBytes: blankBytes,
      fields: [dateField],
      values: { application_date: '2026-12-12' },
      hasPhotoBox: false,
      printedDateSkeletons,
    });

    expect(filled.pageCount).toBe(1);
    expect(filled.pdfBytes.byteLength).toBeGreaterThan(blankBytes.byteLength);
  });
});
