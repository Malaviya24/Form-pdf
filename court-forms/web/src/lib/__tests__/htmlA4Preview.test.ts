import { describe, expect, it } from 'vitest';
import { A4_LANDSCAPE_PX, A4_PORTRAIT_PX, computeSheetZooms } from '../../components/HtmlA4Preview';

describe('computeSheetZooms', () => {
  it('computes proportional portrait and landscape A4 zooms for mobile container width', () => {
    const z = computeSheetZooms(354);
    expect(z.portraitZoom).toBeCloseTo(334 / A4_PORTRAIT_PX, 4);
    expect(z.landscapeZoom).toBeCloseTo(334 / A4_LANDSCAPE_PX, 4);
  });

  it('caps zoom at 1 on wide containers', () => {
    const z = computeSheetZooms(1300);
    expect(z.portraitZoom).toBe(1);
    expect(z.landscapeZoom).toBe(1);
  });
});
