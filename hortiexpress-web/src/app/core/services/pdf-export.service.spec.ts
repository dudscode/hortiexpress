import { TestBed } from '@angular/core/testing';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

import { PdfExportState } from '../models/pdf-export-state.model';
import { PdfExportService } from './pdf-export.service';

jest.mock('html2canvas', () => ({ __esModule: true, default: jest.fn() }));
jest.mock('jspdf', () => ({ jsPDF: jest.fn() }));

const html2canvasMock = html2canvas as jest.MockedFunction<typeof html2canvas>;
const jsPDFMock = jsPDF as unknown as jest.Mock;

interface MockPdf {
  internal: { pageSize: { getWidth: () => number; getHeight: () => number } };
  addImage: jest.Mock;
  addPage: jest.Mock;
  save: jest.Mock;
}

function mockCanvas(width: number, height: number): HTMLCanvasElement {
  return {
    width,
    height,
    toDataURL: jest.fn().mockReturnValue('data:image/jpeg;base64,mock'),
  } as unknown as HTMLCanvasElement;
}

describe('PdfExportService', () => {
  let service: PdfExportService;
  let pdf: MockPdf;
  let target: HTMLElement;

  beforeEach(() => {
    jest.clearAllMocks();

    pdf = {
      internal: { pageSize: { getWidth: () => 210, getHeight: () => 297 } },
      addImage: jest.fn(),
      addPage: jest.fn(),
      save: jest.fn(),
    };
    jsPDFMock.mockImplementation(() => pdf);

    target = document.createElement('div');
    target.id = 'site-shell';
    document.body.appendChild(target);

    service = TestBed.inject(PdfExportService);
  });

  afterEach(() => {
    target.remove();
  });

  it('starts in the IDLE state', () => {
    expect(service.state()).toBe(PdfExportState.IDLE);
  });

  it('exports a single-page PDF and returns to IDLE on success', async () => {
    // 210mm wide page, canvas ratio keeps image height (297) <= page height
    html2canvasMock.mockResolvedValue(mockCanvas(1000, 1000));

    await service.exportCurrentView('site-shell');

    expect(html2canvasMock).toHaveBeenCalledWith(target, {
      scrollY: 0,
      windowHeight: document.documentElement.scrollHeight,
    });
    expect(pdf.addImage).toHaveBeenCalledTimes(1);
    expect(pdf.addPage).not.toHaveBeenCalled();
    expect(pdf.save).toHaveBeenCalledWith('hortiexpress-storefront.pdf');
    expect(service.state()).toBe(PdfExportState.IDLE);
  });

  it('paginates tall captures across multiple pages', async () => {
    // image height = 5000/1000 * 210 = 1050mm -> ceil(1050/297) = 4 pages
    html2canvasMock.mockResolvedValue(mockCanvas(1000, 5000));

    await service.exportCurrentView('site-shell');

    expect(pdf.addPage).toHaveBeenCalledTimes(3);
    expect(pdf.addImage).toHaveBeenCalledTimes(4);
    expect(pdf.save).toHaveBeenCalledWith('hortiexpress-storefront.pdf');
    expect(service.state()).toBe(PdfExportState.IDLE);
  });

  it('transitions to ERROR when the capture fails', async () => {
    html2canvasMock.mockRejectedValue(new Error('capture failed'));

    await service.exportCurrentView('site-shell');

    expect(service.state()).toBe(PdfExportState.ERROR);
    expect(pdf.save).not.toHaveBeenCalled();
  });

  it('transitions to ERROR when the target element does not exist', async () => {
    await service.exportCurrentView('missing-element');

    expect(service.state()).toBe(PdfExportState.ERROR);
    expect(html2canvasMock).not.toHaveBeenCalled();
  });

  it('ignores calls while an export is already in progress (FR-009)', async () => {
    let resolveCapture!: (canvas: HTMLCanvasElement) => void;
    html2canvasMock.mockReturnValue(
      new Promise<HTMLCanvasElement>((resolve) => {
        resolveCapture = resolve;
      }),
    );

    const first = service.exportCurrentView('site-shell');
    expect(service.state()).toBe(PdfExportState.EXPORTING);

    await service.exportCurrentView('site-shell');

    // Let the first call's lazy imports settle before asserting a single capture
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(html2canvasMock).toHaveBeenCalledTimes(1);

    resolveCapture(mockCanvas(1000, 1000));
    await first;

    expect(pdf.save).toHaveBeenCalledTimes(1);
    expect(service.state()).toBe(PdfExportState.IDLE);
  });

  it('allows retrying after an ERROR', async () => {
    html2canvasMock.mockRejectedValueOnce(new Error('boom'));
    await service.exportCurrentView('site-shell');
    expect(service.state()).toBe(PdfExportState.ERROR);

    html2canvasMock.mockResolvedValue(mockCanvas(1000, 1000));
    await service.exportCurrentView('site-shell');

    expect(service.state()).toBe(PdfExportState.IDLE);
    expect(pdf.save).toHaveBeenCalledTimes(1);
  });
});
