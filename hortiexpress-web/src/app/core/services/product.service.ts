import { Injectable, Signal, signal } from '@angular/core';
import { Product, ProductBadge } from '../models/product.model';

const MOCK_PRODUCTS: Product[] = [
  {
    id: 'morango',
    name: 'Morango',
    imageUrl: 'assets/products/morango.jpg',
    categoryId: 'frutas',
    unit: 'bandeja 300g',
    price: 8.9,
    badge: ProductBadge.OFERTA,
  },
  {
    id: 'banana-prata',
    name: 'Banana prata',
    imageUrl: 'assets/products/banana-prata.jpg',
    categoryId: 'frutas',
    unit: 'dúzia',
    price: 6.5,
    badge: ProductBadge.NONE,
  },
  {
    id: 'mirtilo',
    name: 'Mirtilo',
    imageUrl: 'assets/products/mirtilo.jpg',
    categoryId: 'frutas',
    unit: 'caixinha 100g',
    price: 12.9,
    badge: ProductBadge.NOVIDADE,
  },
  {
    id: 'brocolis',
    name: 'Brócolis',
    imageUrl: 'assets/products/brocolis.jpg',
    categoryId: 'legumes',
    unit: 'unidade',
    price: 4.99,
    badge: ProductBadge.NONE,
  },
  {
    id: 'tomate-italiano',
    name: 'Tomate italiano',
    imageUrl: 'assets/products/tomate-italiano.jpg',
    categoryId: 'legumes',
    unit: 'kg',
    price: 7.9,
    badge: ProductBadge.OFERTA,
  },
  {
    id: 'cenoura',
    name: 'Cenoura',
    imageUrl: 'assets/products/cenoura.jpg',
    categoryId: 'legumes',
    unit: 'kg',
    price: 3.5,
    badge: ProductBadge.NONE,
  },
  {
    id: 'alface-crespa',
    name: 'Alface crespa',
    imageUrl: 'assets/products/alface-crespa.jpg',
    categoryId: 'verduras',
    unit: 'unidade',
    price: 2.5,
    badge: ProductBadge.NONE,
  },
  {
    id: 'queijo-minas',
    name: 'Queijo minas',
    imageUrl: 'assets/products/queijo-minas.jpg',
    categoryId: 'laticinios',
    unit: 'peça 500g',
    price: 24.9,
    badge: ProductBadge.NONE,
  },
  {
    id: 'cebola-roxa',
    name: 'Cebola roxa',
    imageUrl: 'assets/products/cebola-roxa.jpg',
    categoryId: 'ofertas',
    unit: 'kg',
    price: 5.8,
    badge: ProductBadge.OFERTA,
  },
];

const DEFAULT_CATEGORY_ID = 'todos';

@Injectable({ providedIn: 'root' })
export class ProductService {
  readonly products: Signal<Product[]> = signal<Product[]>(MOCK_PRODUCTS);

  productsByCategory(categoryId: string): Product[] {
    if (categoryId === DEFAULT_CATEGORY_ID) {
      return this.products();
    }
    return this.products().filter((product) => product.categoryId === categoryId);
  }
}
