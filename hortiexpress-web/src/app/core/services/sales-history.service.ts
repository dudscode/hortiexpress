import { Injectable, Signal, signal } from '@angular/core';
import { ProductService } from './product.service';
import { SaleRecord } from '../models/sale-record.model';

const RECORD_COUNT = 60;
const DAY_MS = 24 * 60 * 60 * 1000;

function buildMockRecords(productService: ProductService): SaleRecord[] {
  const products = productService.products();
  const now = Date.now();

  return Array.from({ length: RECORD_COUNT }, (_, index) => {
    const product = products[index % products.length];
    const quantity = (index % 5) + 1;
    const total = Math.round(quantity * product.price * 100) / 100;

    return {
      id: `venda-${index + 1}`,
      productName: product.name,
      quantity,
      unitPrice: product.price,
      total,
      soldAt: new Date(now - index * DAY_MS),
    };
  });
}

@Injectable({ providedIn: 'root' })
export class SalesHistoryService {
  /** Exactly 60 mocked, read-only sale records (FR-004). */
  readonly records: Signal<SaleRecord[]>;

  constructor(productService: ProductService) {
    this.records = signal<SaleRecord[]>(buildMockRecords(productService));
  }
}
