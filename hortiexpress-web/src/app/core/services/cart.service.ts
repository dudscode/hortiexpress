import { Injectable, Signal, computed, signal } from '@angular/core';
import { CartItem } from '../models/cart-item.model';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly itemsState = signal<CartItem[]>([]);

  readonly items: Signal<CartItem[]> = this.itemsState.asReadonly();

  readonly totalItemCount: Signal<number> = computed(() =>
    this.items().reduce((total, item) => total + item.quantity, 0),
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
}
