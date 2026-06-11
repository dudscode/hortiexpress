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
});
