import { TestBed } from '@angular/core/testing';
import { ProductService } from './product.service';
import { ProductBadge } from '../models/product.model';

describe('ProductService', () => {
  let service: ProductService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ProductService);
  });

  describe('products', () => {
    it('returns the full mock catalog of 9 products', () => {
      const products = service.products();

      expect(products).toHaveLength(9);
      expect(products.map((p) => p.id)).toEqual([
        'morango',
        'banana-prata',
        'mirtilo',
        'brocolis',
        'tomate-italiano',
        'cenoura',
        'alface-crespa',
        'queijo-minas',
        'cebola-roxa',
      ]);
    });

    it('exposes complete product records', () => {
      const morango = service.products().find((p) => p.id === 'morango');

      expect(morango).toEqual({
        id: 'morango',
        name: 'Morango',
        imageUrl: 'assets/products/morango.jpg',
        categoryId: 'frutas',
        unit: 'bandeja 300g',
        price: 8.9,
        badge: ProductBadge.OFERTA,
      });
    });
  });

  describe('productsByCategory', () => {
    it('returns all products for the default category "todos"', () => {
      expect(service.productsByCategory('todos')).toEqual(service.products());
    });

    it('returns only products matching the given category', () => {
      const frutas = service.productsByCategory('frutas');

      expect(frutas).toHaveLength(3);
      expect(frutas.every((p) => p.categoryId === 'frutas')).toBe(true);
      expect(frutas.map((p) => p.id)).toEqual(['morango', 'banana-prata', 'mirtilo']);
    });

    it('returns an empty array for a category with no products', () => {
      expect(service.productsByCategory('padaria')).toEqual([]);
    });

    it('returns an empty array for an unknown or empty category', () => {
      expect(service.productsByCategory('inexistente')).toEqual([]);
      expect(service.productsByCategory('')).toEqual([]);
    });
  });
});
