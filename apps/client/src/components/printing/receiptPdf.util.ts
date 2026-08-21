/**
 * PDF generation placeholder for future server-side or client-side PDF export.
 * Browser print dialog already supports "Save as PDF" via react-to-print.
 */
export async function generateReceiptPdf(_element: HTMLElement): Promise<Blob | null> {
  // Future: integrate html2canvas + jspdf or server-side PDF pipeline
  return null;
}

export function openBrowserPdfPrint(): void {
  window.print();
}
