import { describe, expect, it } from 'vitest';
import { computeA4PreviewMetrics } from '../../components/HtmlA4Preview';

describe('computeA4PreviewMetrics', () => {
  it('scales A4 portrait paper proportionally to mobile viewport width', () => {
    const m = computeA4PreviewMetrics(334, 818, 1147);
    expect(m.virtualWidth).toBe(818);
    expect(m.scale).toBeCloseTo(334 / 818, 4);
    expect(m.scaledHeight).toBe(Math.ceil(1147 * (334 / 818)));
  });

  it('widens virtual width cleanly when a landscape page exceeds portrait width', () => {
    const m = computeA4PreviewMetrics(560, 1147, 1750);
    expect(m.virtualWidth).toBe(1147);
    expect(m.scale).toBeCloseTo(560 / 1147, 4);
    expect(m.scaledHeight).toBe(Math.ceil(1750 * (560 / 1147)));
  });
});
