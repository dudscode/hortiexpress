export enum ProductBadge {
  OFERTA = 'OFERTA',
  NOVIDADE = 'NOVIDADE',
  NONE = 'NONE',
}

export interface Product {
  id: string;
  name: string;
  /** Visual representation of the product — in this mock-data app, an emoji character (e.g. '🍓'). */
  imageUrl: string;
  categoryId: string;
  unit: string;
  price: number;
  badge: ProductBadge;
}
