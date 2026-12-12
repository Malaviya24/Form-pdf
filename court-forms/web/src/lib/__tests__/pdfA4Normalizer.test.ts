import { describe, expect, it } from 'vitest';
import {
  A4_LANDSCAPE_H,
  A4_LANDSCAPE_W,
  A4_PORTRAIT_H,
  A4_PORTRAIT_W,
  computeA4FitRect,
  estimateSkewFromLuma,
  toneRgbaScanToMinorBlack,
} from '../pdfA4Normalizer';

describe('pdfA4Normalizer utilities', () => {
  it('computes exact ISO A4 portrait and landscape fit rectangles', () => {
    const okA4 = computeA4FitRect(595.28, 841.89, 0);
    expect(okA4.alreadyA4).toBe(true);
    expect(okA4.targetW).toBeCloseTo(A4_PORTRAIT_W, 2);
    expect(okA4.targetH).toBeCloseTo(A4_PORTRAIT_H, 2);

    const letter = computeA4FitRect(612, 792, 0);
    expect(letter.alreadyA4).toBe(false);
    expect(letter.targetW).toBeCloseTo(A4_PORTRAIT_W, 2);
    expect(letter.scale).toBeCloseTo(A4_PORTRAIT_W / 612, 4);

    const wide = computeA4FitRect(1008, 612, 90);
    expect(wide.alreadyA4).toBe(false);
    expect(wide.targetW).toBeCloseTo(A4_LANDSCAPE_W, 2);
    expect(wide.targetH).toBeCloseTo(A4_LANDSCAPE_H, 2);
  });

  it('detects synthetic clockwise scan tilt accurately via projection profile', () => {
    const w = 240;
    const h = 320;
    const luma = new Uint8Array(w * h).fill(255);
    // Draw 10 parallel lines tilted +1.5 deg downward to the right
    const slope = Math.tan((1.5 * Math.PI) / 180);
    for (let row = 40; row <= 260; row += 22) {
      for (let x = 25; x < w - 25; x++) {
        const y = Math.round(row + (x - w / 2) * slope);
        if (y >= 0 && y < h) luma[y * w + x] = 20;
      }
    }
    const est = estimateSkewFromLuma(luma, w, h);
    expect(Math.abs(est - 1.5)).toBeLessThanOrEqual(0.25);
  });

  it('whitens scanner noise and tones dark printed ink to minor black #374151', () => {
    const w = 100;
    const h = 100;
    const rgba = new Uint8ClampedArray(w * h * 4);
    // Center pixel: dark black printed stroke -> should tone to ~RGB(55,65,81)
    const cIdx = (50 * w + 50) * 4;
    rgba[cIdx] = 10;
    rgba[cIdx + 1] = 10;
    rgba[cIdx + 2] = 10;
    rgba[cIdx + 3] = 255;

    // Neighbor pixel: light scanner gray grain (220) -> should snap cleanly to 255 white
    const gIdx = (50 * w + 52) * 4;
    rgba[gIdx] = 220;
    rgba[gIdx + 1] = 220;
    rgba[gIdx + 2] = 220;
    rgba[gIdx + 3] = 255;

    toneRgbaScanToMinorBlack(rgba, w, h, 0.01);
    expect(rgba[cIdx]).toBe(55);
    expect(rgba[cIdx + 1]).toBe(65);
    expect(rgba[cIdx + 2]).toBe(81);
    expect(rgba[gIdx]).toBe(255);
    expect(rgba[gIdx + 1]).toBe(255);
    expect(rgba[gIdx + 2]).toBe(255);
  });
});
