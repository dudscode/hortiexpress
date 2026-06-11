import { Injectable, signal } from '@angular/core';

import { PdfExportState } from '../models/pdf-export-state.model';

const PDF_FILE_NAME = 'hortiexpress-storefront.pdf';

@Injectable({ providedIn: 'root' })
export class PdfExportService {
  private readonly _state = signal<PdfExportState>(PdfExportState.IDLE);

  /** Current export lifecycle state (IDLE | EXPORTING | ERROR). */
  readonly state = this._state.asReadonly();

  /**
   * Captures the element identified by `targetElementId` with html2canvas
   * (full scrollable height, not just the viewport), paginates the capture
   * into an A4 jsPDF document and triggers a browser download.
   *
   * No-op while an export is already running (FR-009).
   */
  async exportCurrentView(targetElementId: string): Promise<void> {
    if (this._state() === PdfExportState.EXPORTING) {
      return;
    }

    this._state.set(PdfExportState.EXPORTING);

    try {
      const element = document.getElementById(targetElementId);
      if (!element) {
        throw new Error(`Element #${targetElementId} not found`);
      }

      // Lazily loaded so the capture/PDF libraries stay out of the initial bundle.
      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
        import('html2canvas'),
        import('jspdf'),
      ]);

      const canvas = await html2canvas(element, {
        scrollY: 0,
        windowHeight: document.documentElement.scrollHeight,
      });

      const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const imageHeight = (canvas.height * pageWidth) / canvas.width;
      const imageData = canvas.toDataURL('image/jpeg', 0.98);

      pdf.addImage(imageData, 'JPEG', 0, 0, pageWidth, imageHeight);

      let heightLeft = imageHeight - pageHeight;
      let offset = 0;
      while (heightLeft > 0) {
        offset -= pageHeight;
        pdf.addPage();
        pdf.addImage(imageData, 'JPEG', 0, offset, pageWidth, imageHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(PDF_FILE_NAME);
      this._state.set(PdfExportState.IDLE);
    } catch {
      this._state.set(PdfExportState.ERROR);
    }
  }
}
