import { describe, expect, it } from 'vitest';
import { forms } from '../../../forms/registry.js';
import { buildQuestionSteps, type FormSchemaField } from '../formSteps';

describe('buildQuestionSteps', () => {
  it('organizes every approved form schema cleanly into steps without losing any fields', () => {
    for (const [id, form] of Object.entries(forms)) {
      const schema = (form as { schema: FormSchemaField[] }).schema;
      const steps = buildQuestionSteps(schema);

      expect(steps.length, `${id} should have at least 2 steps`).toBeGreaterThanOrEqual(2);
      expect(steps[steps.length - 1].kind, `${id} should end with review step`).toBe('review');

      const flattened = steps.flatMap((s) => [
        ...s.fields,
        ...s.extraGroups.flatMap((g) => g.fields),
      ]);
      expect(flattened.map((f) => f.id).sort()).toEqual(schema.map((f) => f.id).sort());
    }
  });

  it('keeps small forms in a single basic details step before review', () => {
    const schema = (forms['nationality-certificate-vadodara'] as { schema: FormSchemaField[] }).schema;
    const steps = buildQuestionSteps(schema);
    expect(steps.map((s) => s.kind)).toEqual(['fields', 'review']);
  });

  it('keeps extraGroup sections cleanly isolated in optional steps', () => {
    const schema = (forms['ews-10-percent-income-asset-form'] as { schema: FormSchemaField[] }).schema;
    const steps = buildQuestionSteps(schema);
    const optionalSteps = steps.filter((s) => s.kind === 'optional');
    expect(optionalSteps.length).toBeGreaterThan(0);
    for (const step of optionalSteps) {
      expect(step.extraGroups.length).toBeGreaterThan(0);
      for (const grp of step.extraGroups) {
        expect(grp.fields.every((f) => f.extraGroup === grp.key)).toBe(true);
      }
    }
  });
});
