import { Injectable, Signal, computed, inject, signal } from '@angular/core';
import { CartItem } from '../models/cart-item.model';
import { CartLine } from '../models/cart-line.model';
import { ProductService } from './product.service';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly productService = inject(ProductService);

  private readonly itemsState = signal<CartItem[]>([]);

  readonly items: Signal<CartItem[]> = this.itemsState.asReadonly();

  readonly totalItemCount: Signal<number> = computed(() =>
    this.items().reduce((total, item) => total + item.quantity, 0),
  );

  /** Display projection: each CartItem joined to its Product with lineTotal. */
  readonly lines: Signal<CartLine[]> = computed(() => {
    const products = this.productService.products();
    return this.items().reduce<CartLine[]>((lines, item) => {
      const product = products.find((candidate) => candidate.id === item.productId);
      if (!product) {
        return lines;
      }
      return [
        ...lines,
        { product, quantity: item.quantity, lineTotal: item.quantity * product.price },
      ];
    }, []);
  });

  /** Σ lineTotal across lines; 0 when empty. */
  readonly totalPrice: Signal<number> = computed(() =>
    this.lines().reduce((total, line) => total + line.lineTotal, 0),
  );

  addItem(productId: string): void {
    this.itemsState.update((items) => {
      const existing = items.find((item) => item.productId === productId);
      if (existing) {
        return items.map((item) =>
          item.productId === productId ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }
      return [...items, { productId, quantity: 1 }];
    });
  }

  /** Removes the entire line for the product, regardless of quantity. */
  removeItem(productId: string): void {
    this.itemsState.update((items) => items.filter((item) => item.productId !== productId));
  }

  /** Decrements quantity by 1; removes the line when quantity would reach 0. */
  decrementItem(productId: string): void {
    this.itemsState.update((items) =>
      items
        .map((item) =>
          item.productId === productId ? { ...item, quantity: item.quantity - 1 } : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }

  /** Empties the cart. */
  clear(): void {
    this.itemsState.set([]);
  }
}
