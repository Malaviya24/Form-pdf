import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { compileFlowHtml, escapeHtml } from '../flowTemplate';

describe('flowTemplate client compiler', () => {
  it('escapes HTML and replaces every token across all 28 form flow templates cleanly', () => {
    expect(escapeHtml('A & B <test>')).toBe('A &amp; B &lt;test&gt;');

    const formsDir = join(process.cwd(), '..', 'templates', 'forms');
    const files = readdirSync(formsDir).filter((f) => f.endsWith('.html'));
    expect(files.length).toBe(28);

    for (const file of files) {
      const tpl = readFileSync(join(formsDir, file), 'utf8');
      const compiled = compileFlowHtml({
        templateHtml: tpl,
        values: {
          applicant_name: 'પટેલ રાજેશભાઈ',
          holder_name: 'પટેલ રાજેશભાઈ',
          card_holder_name: 'પટેલ રાજેશભાઈ',
          groom_name: 'પટેલ રાજેશભાઈ',
          husband_name: 'પટેલ રાજેશભાઈ',
          surname: 'પટેલ',
        },
        photoDataUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk',
        hasPhotoBox: true,
        embedGoogleFonts: false,
      });

      expect(compiled, `Unresolved token left in ${file}`).not.toMatch(/\{\{[^}]+\}\}/);
      expect(compiled).toContain('.ans-dot');
    }
  });
});
