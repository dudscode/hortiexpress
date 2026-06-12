import { Product } from './product.model';

/** Display projection joining a CartItem to its resolved Product. */
export interface CartLine {
  product: Product;
  quantity: number;
  /** quantity × product.price, recomputed reactively. */
  lineTotal: number;
}
