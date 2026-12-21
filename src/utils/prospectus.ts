export function getProspectusPreviewUrl(pdfUrl?: string): string | null {
  if (!pdfUrl) return null;
  const prefix = '/assets/aistudio/';
  if (pdfUrl.startsWith(prefix) && pdfUrl.toLowerCase().endsWith('.pdf')) {
    const filename = pdfUrl.slice(prefix.length, -4);
    return `/assets/prospectus-pages/${filename}.jpg`;
  }
  return null;
}

export function getProspectusFilename(code: string, title: string): string {
  const safeTitle = title
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return `${code}-${safeTitle || 'Prospectus'}.pdf`;
}

export async function downloadProspectusPdf(
  pdfUrl: string,
  filename: string
): Promise<{ ok: boolean; error?: string }> {
  try {
    const response = await fetch(pdfUrl, { cache: 'no-cache' });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const rawBlob = await response.blob();
    const pdfBlob =
      rawBlob.type === 'application/pdf'
        ? rawBlob
        : new Blob([rawBlob], { type: 'application/pdf' });

    const blobUrl = URL.createObjectURL(pdfBlob);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = filename;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    window.setTimeout(() => {
      URL.revokeObjectURL(blobUrl);
    }, 10000);

    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Download failed',
    };
  }
}
