import { TestBed } from '@angular/core/testing';
import { ProductService } from './product.service';
import { SalesHistoryService } from './sales-history.service';

describe('SalesHistoryService', () => {
  let service: SalesHistoryService;
  let productService: ProductService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SalesHistoryService);
    productService = TestBed.inject(ProductService);
  });

  it('generates exactly 60 mocked sale records', () => {
    expect(service.records()).toHaveLength(60);
  });

  it('keeps the total invariant for every record', () => {
    for (const record of service.records()) {
      const expectedTotal = Math.round(record.quantity * record.unitPrice * 100) / 100;
      expect(record.total).toBeCloseTo(expectedTotal, 2);
      expect(record.quantity).toBeGreaterThanOrEqual(1);
    }
  });

  it('sources every productName/unitPrice pair from the product catalog', () => {
    const catalog = productService.products();

    for (const record of service.records()) {
      const match = catalog.find(
        (product) => product.name === record.productName && product.price === record.unitPrice,
      );
      expect(match).toBeDefined();
    }
  });

  it('assigns distinct sold dates across the records', () => {
    const dates = service.records().map((record) => record.soldAt.getTime());
    const uniqueDates = new Set(dates);

    expect(uniqueDates.size).toBe(dates.length);
  });
});
