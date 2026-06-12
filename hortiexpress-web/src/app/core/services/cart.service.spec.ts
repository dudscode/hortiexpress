import { TestBed } from '@angular/core/testing';
import { CartService } from './cart.service';

describe('CartService', () => {
  let service: CartService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CartService);
  });

  describe('zero state', () => {
    it('starts with an empty items list', () => {
      expect(service.items()).toEqual([]);
    });

    it('starts with a totalItemCount of 0', () => {
      expect(service.totalItemCount()).toBe(0);
    });

    it('starts with no lines and a totalPrice of 0', () => {
      expect(service.lines()).toEqual([]);
      expect(service.totalPrice()).toBe(0);
    });
  });

  describe('addItem', () => {
    it('appends a new item with quantity 1', () => {
      service.addItem('morango');

      expect(service.items()).toEqual([{ productId: 'morango', quantity: 1 }]);
      expect(service.totalItemCount()).toBe(1);
    });

    it('increments quantity when the same product is added twice', () => {
      service.addItem('morango');
      service.addItem('morango');

      expect(service.items()).toEqual([{ productId: 'morango', quantity: 2 }]);
      expect(service.totalItemCount()).toBe(2);
    });

    it('sums totalItemCount across multiple distinct items', () => {
      service.addItem('morango');
      service.addItem('banana-prata');
      service.addItem('cenoura');
      service.addItem('morango');

      expect(service.items()).toEqual([
        { productId: 'morango', quantity: 2 },
        { productId: 'banana-prata', quantity: 1 },
        { productId: 'cenoura', quantity: 1 },
      ]);
      expect(service.totalItemCount()).toBe(4);
    });

    it('only increments the matching item, leaving other items untouched', () => {
      service.addItem('banana-prata');
      service.addItem('morango');
      service.addItem('morango');

      expect(service.items()).toEqual([
        { productId: 'banana-prata', quantity: 1 },
        { productId: 'morango', quantity: 2 },
      ]);
    });

    it('updates the items array immutably so signal consumers react', () => {
      service.addItem('morango');
      const before = service.items();

      service.addItem('morango');
      const after = service.items();

      expect(after).not.toBe(before);
      expect(before).toEqual([{ productId: 'morango', quantity: 1 }]);
    });
  });

  describe('removeItem', () => {
    it('removes the entire line regardless of quantity', () => {
      service.addItem('morango');
      service.addItem('morango');
      service.addItem('banana-prata');

      service.removeItem('morango');

      expect(service.items()).toEqual([{ productId: 'banana-prata', quantity: 1 }]);
      expect(service.totalItemCount()).toBe(1);
    });

    it('is a no-op when the productId is not in the cart', () => {
      service.addItem('morango');

      service.removeItem('banana-prata');

      expect(service.items()).toEqual([{ productId: 'morango', quantity: 1 }]);
    });

    it('updates the items array immutably', () => {
      service.addItem('morango');
      service.addItem('banana-prata');
      const before = service.items();

      service.removeItem('morango');

      expect(service.items()).not.toBe(before);
      expect(before).toEqual([
        { productId: 'morango', quantity: 1 },
        { productId: 'banana-prata', quantity: 1 },
      ]);
    });
  });

  describe('decrementItem', () => {
    it('decrements the quantity by 1 when above 1', () => {
      service.addItem('morango');
      service.addItem('morango');

      service.decrementItem('morango');

      expect(service.items()).toEqual([{ productId: 'morango', quantity: 1 }]);
    });

    it('removes the line when the quantity would reach 0', () => {
      service.addItem('morango');

      service.decrementItem('morango');

      expect(service.items()).toEqual([]);
      expect(service.totalItemCount()).toBe(0);
    });

    it('only decrements the matching item, leaving other items untouched', () => {
      service.addItem('banana-prata');
      service.addItem('morango');
      service.addItem('morango');

      service.decrementItem('morango');

      expect(service.items()).toEqual([
        { productId: 'banana-prata', quantity: 1 },
        { productId: 'morango', quantity: 1 },
      ]);
    });

    it('is a no-op when the productId is not in the cart', () => {
      service.addItem('morango');

      service.decrementItem('banana-prata');

      expect(service.items()).toEqual([{ productId: 'morango', quantity: 1 }]);
    });

    it('updates the items array immutably', () => {
      service.addItem('morango');
      service.addItem('morango');
      const before = service.items();

      service.decrementItem('morango');

      expect(service.items()).not.toBe(before);
      expect(before).toEqual([{ productId: 'morango', quantity: 2 }]);
    });
  });

  describe('clear', () => {
    it('empties the cart', () => {
      service.addItem('morango');
      service.addItem('banana-prata');

      service.clear();

      expect(service.items()).toEqual([]);
      expect(service.totalItemCount()).toBe(0);
      expect(service.lines()).toEqual([]);
      expect(service.totalPrice()).toBe(0);
    });
  });

  describe('lines', () => {
    it('joins each cart item to its catalog product with a lineTotal', () => {
      service.addItem('morango');
      service.addItem('morango');
      service.addItem('cenoura');

      const lines = service.lines();

      expect(lines).toHaveLength(2);
      expect(lines[0].product.id).toBe('morango');
      expect(lines[0].quantity).toBe(2);
      expect(lines[0].lineTotal).toBeCloseTo(17.8);
      expect(lines[1].product.id).toBe('cenoura');
      expect(lines[1].quantity).toBe(1);
      expect(lines[1].lineTotal).toBeCloseTo(3.5);
    });

    it('silently skips items whose product does not exist in the catalog', () => {
      service.addItem('produto-fantasma');
      service.addItem('morango');

      const lines = service.lines();

      expect(lines).toHaveLength(1);
      expect(lines[0].product.id).toBe('morango');
    });

    it('recomputes reactively after mutations', () => {
      service.addItem('morango');
      expect(service.lines()[0].quantity).toBe(1);

      service.addItem('morango');
      expect(service.lines()[0].quantity).toBe(2);

      service.removeItem('morango');
      expect(service.lines()).toEqual([]);
    });
  });

  describe('totalPrice', () => {
    it('sums lineTotal across all lines', () => {
      service.addItem('morango');
      service.addItem('morango');
      service.addItem('cenoura');

      expect(service.totalPrice()).toBeCloseTo(21.3);
    });

    it('ignores items without a matching product', () => {
      service.addItem('produto-fantasma');
      service.addItem('cenoura');

      expect(service.totalPrice()).toBeCloseTo(3.5);
    });

    it('stays consistent with totalItemCount and lines after mutations (SC-009)', () => {
      service.addItem('morango');
      service.addItem('banana-prata');
      service.decrementItem('banana-prata');

      expect(service.totalItemCount()).toBe(1);
      expect(service.lines()).toHaveLength(1);
      expect(service.totalPrice()).toBeCloseTo(8.9);
    });
  });
});
