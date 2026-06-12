import { Injectable, Signal, inject, signal } from '@angular/core';

import { CheckoutState } from '../models/checkout-state.model';
import { Order, PaymentDetails, PaymentMethod } from '../models/order.model';
import { CartService } from './cart.service';
import { ProfileService } from './profile.service';

const PROCESSING_DELAY_MS = 1200;
const FAILURE_CARD_SUFFIX = '0000';

@Injectable({ providedIn: 'root' })
export class CheckoutService {
  private readonly cartService = inject(CartService);
  private readonly profileService = inject(ProfileService);

  private readonly _state = signal<CheckoutState>(CheckoutState.IDLE);
  private readonly _lastOrder = signal<Order | null>(null);

  /** Current checkout lifecycle state (IDLE | PROCESSING | SUCCESS | ERROR). */
  readonly state: Signal<CheckoutState> = this._state.asReadonly();

  /** Latest successful order; null until the first SUCCESS. */
  readonly lastOrder: Signal<Order | null> = this._lastOrder.asReadonly();

  /** Simulated processing time; overridable so unit tests can use fake timers. */
  protected readonly processingDelayMs = PROCESSING_DELAY_MS;

  /**
   * Simulates payment processing for the current cart (FR-016).
   *
   * No-op while PROCESSING; empty cart goes straight to ERROR; a CARTAO
   * number ending in '0000' is the deterministic failure trigger (cart
   * untouched); otherwise builds an immutable Order snapshot, sets
   * lastOrder and clears the cart. Never throws.
   */
  async finalizePayment(details: PaymentDetails): Promise<void> {
    if (this._state() === CheckoutState.PROCESSING) {
      return;
    }

    if (this.cartService.lines().length === 0) {
      this._state.set(CheckoutState.ERROR);
      return;
    }

    this._state.set(CheckoutState.PROCESSING);
    await this.delay(this.processingDelayMs);

    if (this.isCardFailure(details)) {
      this._state.set(CheckoutState.ERROR);
      return;
    }

    this._lastOrder.set(this.buildOrder());
    this._state.set(CheckoutState.SUCCESS);
    this.cartService.clear();
  }

  /** Returns state to IDLE (e.g., leaving the confirmation screen). */
  reset(): void {
    this._state.set(CheckoutState.IDLE);
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  private isCardFailure(details: PaymentDetails): boolean {
    return (
      details.method === PaymentMethod.CARTAO &&
      (details.cardNumber ?? '').endsWith(FAILURE_CARD_SUFFIX)
    );
  }

  private buildOrder(): Order {
    return {
      id: `ped-${Date.now()}`,
      items: this.cartService.lines().map((line) => ({
        productId: line.product.id,
        name: line.product.name,
        unit: line.product.unit,
        unitPrice: line.product.price,
        quantity: line.quantity,
        lineTotal: line.lineTotal,
      })),
      total: this.cartService.totalPrice(),
      deliveryTo: { ...this.profileService.profile() },
      createdAt: new Date(),
    };
  }
}
