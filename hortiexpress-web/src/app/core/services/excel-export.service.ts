import { Injectable } from '@angular/core';

import { CsvColumn } from './csv-export.service';

export interface BrandingHeader {
  /** Título exibido ao lado do logo (ex.: nome do relatório). */
  title: string;
  /** Caminho do asset local do logo (ex.: "assets/products/logo.jpg"). Nunca uma URL externa. */
  logoAssetPath: string;
  /** Extensão da imagem do logo. */
  logoExtension: 'png' | 'jpeg';
  /** Largura/altura em pixels do logo dentro do cabeçalho. */
  logoWidth: number;
  logoHeight: number;
}

@Injectable({ providedIn: 'root' })
export class ExcelExportService {
  /** Exporta um array de objetos tipados para .xlsx usando colunas explícitas. */
  async exportData<T>(data: T[], columns: CsvColumn<T>[], fileName: string): Promise<void> {
    // Carregado sob demanda para manter exceljs fora do bundle inicial.
    const ExcelJS = await import('exceljs');
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Dados');

    const headerRow = sheet.addRow(columns.map((col) => col.header));
    headerRow.font = { bold: true };

    data.forEach((item) => {
      sheet.addRow(columns.map((col) => this.formatValue(col.value(item))));
    });

    const buffer = await workbook.xlsx.writeBuffer();
    this.download(buffer, fileName);
  }

  /** Exporta com um cabeçalho de marca (logo + título mesclado) antes das colunas. */
  async exportDataWithBranding<T>(
    data: T[],
    columns: CsvColumn<T>[],
    branding: BrandingHeader,
    fileName: string,
  ): Promise<void> {
    const [ExcelJS, logoResponse] = await Promise.all([
      import('exceljs'),
      // Asset local servido pelo próprio app — nunca uma URL externa de terceiros.
      fetch(branding.logoAssetPath),
    ]);
    const logoBuffer = await logoResponse.arrayBuffer();

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Dados');

    const imageId = workbook.addImage({
      buffer: logoBuffer,
      extension: branding.logoExtension,
    });
    sheet.addImage(imageId, {
      tl: { col: 0, row: 0 },
      ext: { width: branding.logoWidth, height: branding.logoHeight },
    });
    sheet.getRow(1).height = Math.max(branding.logoHeight * 0.75, 20);

    const titleRowIndex = 2;
    sheet.mergeCells(titleRowIndex, 1, titleRowIndex, columns.length);
    const titleCell = sheet.getCell(titleRowIndex, 1);
    titleCell.value = branding.title;
    titleCell.font = { bold: true, size: 14 };
    titleCell.alignment = { horizontal: 'center' };

    const headerRow = sheet.getRow(titleRowIndex + 2);
    columns.forEach((col, index) => {
      const cell = headerRow.getCell(index + 1);
      cell.value = col.header;
      cell.font = { bold: true };
    });

    data.forEach((item, rowOffset) => {
      const row = sheet.getRow(titleRowIndex + 3 + rowOffset);
      columns.forEach((col, colIndex) => {
        row.getCell(colIndex + 1).value = this.formatValue(col.value(item));
      });
    });

    const buffer = await workbook.xlsx.writeBuffer();
    this.download(buffer, fileName);
  }

  private formatValue(value: string | number | boolean | Date | null | undefined): string | number {
    if (value === null || value === undefined) {
      return '';
    }
    if (value instanceof Date) {
      return value.toLocaleDateString('pt-BR');
    }
    if (typeof value === 'boolean') {
      return String(value);
    }
    return value;
  }

  private download(buffer: ArrayBuffer, fileName: string): void {
    const safeFileName = fileName.replace(/[^a-zA-Z0-9-_.]/g, '_');
    const finalName = safeFileName.toLowerCase().endsWith('.xlsx')
      ? safeFileName
      : `${safeFileName}.xlsx`;

    const blob = new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = finalName;
    link.click();

    URL.revokeObjectURL(url);
  }
}
