import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { downloadBlobFile } from '../downloadFile';

describe('downloadBlobFile', () => {
  const originalWindow = globalThis.window;
  const originalDocument = globalThis.document;
  const originalFileReader = globalThis.FileReader;
  const originalCreateObjectURL = URL.createObjectURL;
  const originalRevokeObjectURL = URL.revokeObjectURL;

  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    globalThis.window = originalWindow;
    globalThis.document = originalDocument;
    globalThis.FileReader = originalFileReader;
    URL.createObjectURL = originalCreateObjectURL;
    URL.revokeObjectURL = originalRevokeObjectURL;
  });

  it('uses AndroidBlobDownloader.saveBase64 directly inside Android APK WebView', async () => {
    const saveBase64 = vi.fn();
    globalThis.window = {
      AndroidBlobDownloader: { saveBase64 },
      setTimeout: globalThis.setTimeout,
    } as unknown as Window & typeof globalThis;

    class MockFileReader {
      result: string | null = null;
      onloadend: (() => void) | null = null;
      onerror: (() => void) | null = null;
      readAsDataURL() {
        this.result = 'data:application/pdf;base64,JVBERi0=';
        this.onloadend?.();
      }
    }
    globalThis.FileReader = MockFileReader as unknown as typeof FileReader;

    const mode = await downloadBlobFile(new Blob(['%PDF-'], { type: 'application/pdf' }), 'test.pdf', 'application/pdf');
    expect(mode).toBe('android-bridge');
    expect(saveBase64).toHaveBeenCalledWith('data:application/pdf;base64,JVBERi0=', 'test.pdf', 'application/pdf');
  });

  it('defers URL.revokeObjectURL so async WebView downloaders do not lose the blob', async () => {
    const click = vi.fn();
    const remove = vi.fn();
    const appendChild = vi.fn();
    const revoke = vi.fn();

    globalThis.window = { setTimeout: globalThis.setTimeout } as unknown as Window & typeof globalThis;
    globalThis.document = {
      createElement: () => ({ href: '', download: '', click, remove }),
      body: { appendChild },
    } as unknown as Document;
    URL.createObjectURL = vi.fn(() => 'blob:https://court-forms-web.pages.dev/123');
    URL.revokeObjectURL = revoke;

    const mode = await downloadBlobFile(new Blob(['%PDF-'], { type: 'application/pdf' }), 'test.pdf', 'application/pdf');
    expect(mode).toBe('browser-anchor');
    expect(click).toHaveBeenCalledOnce();
    expect(revoke).not.toHaveBeenCalled();

    vi.advanceTimersByTime(10_000);
    expect(revoke).toHaveBeenCalledWith('blob:https://court-forms-web.pages.dev/123');
  });
});
