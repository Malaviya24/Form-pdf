import { describe, expect, it } from 'vitest';
import { parseTemplatePageRules } from '../a4Paginator';

describe('parseTemplatePageRules', () => {
  it('detects custom portrait and landscape @page margins and named classes', () => {
    const html = `
      <style>
        @page rc2_port { size: A4 portrait; margin: 10mm 13mm; }
        @page rc2_land { size: A4 landscape; margin: 9mm 11mm; }
        .rc2-port-sec { page: rc2_port; }
        .rc2-land-sec { page: rc2_land; break-before: page; }
      </style>
      <div class="rc2-port-sec">P1</div>
      <div class="rc2-land-sec">P2</div>
    `;
    const cfg = parseTemplatePageRules(html);
    expect(cfg.namedRules.rc2_port).toEqual({ orientation: 'portrait', margin: '10mm 13mm' });
    expect(cfg.namedRules.rc2_land).toEqual({ orientation: 'landscape', margin: '9mm 11mm' });
    expect(cfg.classToPageName['rc2-port-sec']).toBe('rc2_port');
    expect(cfg.classToPageName['rc2-land-sec']).toBe('rc2_land');
    expect(cfg.breakClasses.has('rc2-land-sec')).toBe(true);
    expect(cfg.breakClasses.has('new-page')).toBe(true);
  });

  it('detects page-break-after: always / break-after: page classes cleanly', () => {
    const html = `
      <style>
        .kb-page { page-break-after: always; }
        .kb-page:last-child { page-break-after: auto; }
      </style>
      <div class="kb-page">P1</div>
      <div class="kb-page">P2</div>
    `;
    const cfg = parseTemplatePageRules(html);
    expect(cfg.breakAfterClasses.has('kb-page')).toBe(true);
  });
});
