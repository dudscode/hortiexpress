import { Injectable } from '@angular/core';

export interface CsvColumn<T> {
  /** Cabeçalho exibido na primeira linha do arquivo exportado. */
  header: string;
  /** Extrai o valor da célula a partir de um item de dados. */
  value: (item: T) => string | number | boolean | Date | null | undefined;
}

@Injectable({ providedIn: 'root' })
export class CsvExportService {
  private readonly delimiter = ',';

  /** Exporta um array de objetos tipados usando colunas explícitas. */
  exportData<T>(data: T[], columns: CsvColumn<T>[], fileName: string): void {
    const headerRow = columns.map((col) => this.escapeCell(col.header));
    const rows = data.map((item) =>
      columns.map((col) => this.escapeCell(this.formatValue(col.value(item)))),
    );
    this.download([headerRow, ...rows], fileName);
  }

  private formatValue(value: string | number | boolean | Date | null | undefined): string {
    if (value === null || value === undefined) {
      return '';
    }
    if (value instanceof Date) {
      return value.toLocaleDateString('pt-BR');
    }
    return String(value);
  }

  /** Escapa aspas duplas, neutraliza fórmulas e envolve em aspas quando necessário. */
  private escapeCell(cell: string): string {
    const safeCell = /^[=+\-@]/.test(cell) ? `'${cell}` : cell;
    const needsQuoting = /["\n\r]/.test(safeCell) || safeCell.includes(this.delimiter);
    const escaped = safeCell.replace(/"/g, '""');
    return needsQuoting ? `"${escaped}"` : escaped;
  }

  private download(rows: string[][], fileName: string): void {
    const safeFileName = fileName.replace(/[^a-zA-Z0-9-_.]/g, '_');
    const finalName = safeFileName.toLowerCase().endsWith('.csv')
      ? safeFileName
      : `${safeFileName}.csv`;

    // BOM UTF-8: garante acentuação correta ao abrir no Excel.
    const csvContent = '﻿' + rows.map((row) => row.join(this.delimiter)).join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = finalName;
    link.click();

    URL.revokeObjectURL(url);
  }
}
