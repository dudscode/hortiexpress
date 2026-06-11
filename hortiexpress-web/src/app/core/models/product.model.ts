export enum ProductBadge {
  OFERTA = 'OFERTA',
  NOVIDADE = 'NOVIDADE',
  NONE = 'NONE',
}

export interface Product {
  id: string;
  name: string;
  /** Path to the product image (e.g. 'assets/products/morango.jpg'). */
  imageUrl: string;
  categoryId: string;
  unit: string;
  price: number;
  badge: ProductBadge;
}
