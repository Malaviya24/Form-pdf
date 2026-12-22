import { afterEach, describe, expect, it, vi } from 'vitest';
import { AppNetworkError, fetchWithTimeout, FRIENDLY_MESSAGES, toUserFriendlyError } from '../api';

describe('friendly network & error handling', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('maps raw browser/network errors to clean Gujarati user-friendly messages', () => {
    expect(toUserFriendlyError(new TypeError('Failed to fetch'))).toBe(FRIENDLY_MESSAGES.offline);
    expect(toUserFriendlyError(new Error('NetworkError when attempting to fetch resource.'))).toBe(
      FRIENDLY_MESSAGES.offline,
    );
    expect(toUserFriendlyError(new Error('net::ERR_INTERNET_DISCONNECTED'))).toBe(FRIENDLY_MESSAGES.offline);

    const abortErr = new Error('The operation was aborted.');
    abortErr.name = 'AbortError';
    expect(toUserFriendlyError(abortErr)).toBe(FRIENDLY_MESSAGES.timeout);

    expect(toUserFriendlyError(new SyntaxError('Unexpected token < in JSON at position 0'))).toBe(
      FRIENDLY_MESSAGES.server,
    );
    expect(toUserFriendlyError(new Error('Request failed (502)'))).toBe(FRIENDLY_MESSAGES.server);
    expect(toUserFriendlyError(new Error('HTTP 503'))).toBe(FRIENDLY_MESSAGES.server);

    // Clean user-facing validation errors pass through untouched
    expect(toUserFriendlyError('વરની ઉંમર ઓછામાં ઓછી ૨૧ વર્ષ હોવી જોઈએ.')).toBe(
      'વરની ઉંમર ઓછામાં ઓછી ૨૧ વર્ષ હોવી જોઈએ.',
    );
  });

  it('throws friendly OFFLINE error immediately when browser is offline', async () => {
    vi.stubGlobal('navigator', { onLine: false });
    await expect(fetchWithTimeout('https://example.com/api/forms')).rejects.toMatchObject({
      code: 'OFFLINE',
      message: FRIENDLY_MESSAGES.offline,
    });
  });

  it('throws friendly TIMEOUT error when server is too slow', async () => {
    vi.stubGlobal('navigator', { onLine: true });
    vi.useFakeTimers();
    vi.spyOn(globalThis, 'fetch').mockImplementation(
      (_url, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => {
            const err = new Error('aborted');
            err.name = 'AbortError';
            reject(err);
          });
        }),
    );

    const promise = fetchWithTimeout('https://example.com/api/slow', {}, 5000);
    const assertion = expect(promise).rejects.toBeInstanceOf(AppNetworkError);
    const codeCheck = expect(promise).rejects.toMatchObject({
      code: 'TIMEOUT',
      message: FRIENDLY_MESSAGES.timeout,
    });
    await vi.advanceTimersByTimeAsync(5001);
    await assertion;
    await codeCheck;
  });
});
