type AndroidBlobBridge = {
  saveBase64?: (dataUrl: string, fileName: string, mimeType: string) => void;
};

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to read PDF bytes as data URL'));
      }
    };
    reader.onerror = () => reject(reader.error || new Error('Failed to read PDF blob'));
    reader.readAsDataURL(blob);
  });
}

export async function downloadBlobFile(
  blob: Blob,
  fileName: string,
  mimeType = 'application/pdf',
): Promise<'android-bridge' | 'browser-anchor'> {
  const bridge = (window as unknown as { AndroidBlobDownloader?: AndroidBlobBridge }).AndroidBlobDownloader;
  if (bridge && typeof bridge.saveBase64 === 'function') {
    const dataUrl = await blobToDataUrl(blob);
    bridge.saveBase64(dataUrl, fileName, mimeType);
    return 'android-bridge';
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return 'browser-anchor';
}
