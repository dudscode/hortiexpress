import { TestBed } from '@angular/core/testing';

import { CheckoutState } from '../models/checkout-state.model';
import { PaymentDetails, PaymentMethod } from '../models/order.model';
import { CartService } from './cart.service';
import { CheckoutService } from './checkout.service';
import { ProfileService } from './profile.service';

const PROCESSING_DELAY_MS = 1200;

const PIX_PAYMENT: PaymentDetails = { method: PaymentMethod.PIX };

const VALID_CARD_PAYMENT: PaymentDetails = {
  method: PaymentMethod.CARTAO,
  cardNumber: '4111 1111 1111 1234',
  cardHolder: 'Maria Oliveira',
  cardExpiry: '12/28',
  cardCvv: '123',
};

const FAILING_CARD_PAYMENT: PaymentDetails = {
  ...VALID_CARD_PAYMENT,
  cardNumber: '4111 1111 1111 0000',
};

describe('CheckoutService', () => {
  let service: CheckoutService;
  let cartService: CartService;
  let profileService: ProfileService;

  /** Runs the simulated processing delay under fake timers and settles the call. */
  async function settle(payment: Promise<void>): Promise<void> {
    await jest.advanceTimersByTimeAsync(PROCESSING_DELAY_MS);
    await payment;
  }

  beforeEach(() => {
    jest.useFakeTimers();
    TestBed.configureTestingModule({});
    cartService = TestBed.inject(CartService);
    profileService = TestBed.inject(ProfileService);
    service = TestBed.inject(CheckoutService);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('zero state', () => {
    it('starts in the IDLE state', () => {
      expect(service.state()).toBe(CheckoutState.IDLE);
    });

    it('starts with no lastOrder', () => {
      expect(service.lastOrder()).toBeNull();
    });
  });

  describe('empty cart', () => {
    it('transitions straight to ERROR without processing', async () => {
      await service.finalizePayment(PIX_PAYMENT);

      expect(service.state()).toBe(CheckoutState.ERROR);
      expect(service.lastOrder()).toBeNull();
    });
  });

  describe('successful payment', () => {
    beforeEach(() => {
      cartService.addItem('morango');
      cartService.addItem('morango');
      cartService.addItem('cenoura');
    });

    it('moves through PROCESSING before reaching SUCCESS (PIX)', async () => {
      const payment = service.finalizePayment(PIX_PAYMENT);

      expect(service.state()).toBe(CheckoutState.PROCESSING);

      await settle(payment);

      expect(service.state()).toBe(CheckoutState.SUCCESS);
    });

    it('succeeds with a card not ending in 0000', async () => {
      await settle(service.finalizePayment(VALID_CARD_PAYMENT));

      expect(service.state()).toBe(CheckoutState.SUCCESS);
      expect(service.lastOrder()).not.toBeNull();
    });

    it('succeeds with a CARTAO payment that carries no card number', async () => {
      await settle(service.finalizePayment({ method: PaymentMethod.CARTAO }));

      expect(service.state()).toBe(CheckoutState.SUCCESS);
    });

    it('builds the order with a ped-<timestamp> id and confirmation date', async () => {
      jest.setSystemTime(1718200000000);

      await settle(service.finalizePayment(PIX_PAYMENT));

      const order = service.lastOrder();
      expect(order?.id).toMatch(/^ped-\d+$/);
      expect(order?.id).toBe(`ped-${1718200000000 + PROCESSING_DELAY_MS}`);
      expect(order?.createdAt).toEqual(new Date(1718200000000 + PROCESSING_DELAY_MS));
    });

    it('snapshots the cart lines with frozen prices and totals (SC-012)', async () => {
      await settle(service.finalizePayment(PIX_PAYMENT));

      const order = service.lastOrder();
      expect(order?.items).toEqual([
        {
          productId: 'morango',
          name: 'Morango',
          unit: 'bandeja 300g',
          unitPrice: 8.9,
          quantity: 2,
          lineTotal: 17.8,
        },
        {
          productId: 'cenoura',
          name: 'Cenoura',
          unit: 'kg',
          unitPrice: 3.5,
          quantity: 1,
          lineTotal: 3.5,
        },
      ]);
      expect(order?.total).toBeCloseTo(21.3);
    });

    it('keeps the order snapshot intact after the cart is cleared', async () => {
      await settle(service.finalizePayment(PIX_PAYMENT));

      expect(cartService.lines()).toEqual([]);
      expect(service.lastOrder()?.items).toHaveLength(2);
      expect(service.lastOrder()?.total).toBeCloseTo(21.3);
    });

    it('snapshots the delivery profile (FR-020)', async () => {
      await settle(service.finalizePayment(PIX_PAYMENT));

      const order = service.lastOrder();
      expect(order?.deliveryTo).toEqual(profileService.profile());
      expect(order?.deliveryTo).not.toBe(profileService.profile());
    });

    it('clears the cart on success', async () => {
      await settle(service.finalizePayment(PIX_PAYMENT));

      expect(cartService.items()).toEqual([]);
      expect(cartService.totalItemCount()).toBe(0);
    });
  });

  describe('failing card payment', () => {
    beforeEach(() => {
      cartService.addItem('morango');
    });

    it('transitions to ERROR when the card number ends in 0000', async () => {
      await settle(service.finalizePayment(FAILING_CARD_PAYMENT));

      expect(service.state()).toBe(CheckoutState.ERROR);
      expect(service.lastOrder()).toBeNull();
    });

    it('leaves the cart untouched on failure', async () => {
      await settle(service.finalizePayment(FAILING_CARD_PAYMENT));

      expect(cartService.items()).toEqual([{ productId: 'morango', quantity: 1 }]);
    });

    it('allows retrying after an ERROR (ERROR → PROCESSING → SUCCESS)', async () => {
      await settle(service.finalizePayment(FAILING_CARD_PAYMENT));
      expect(service.state()).toBe(CheckoutState.ERROR);

      const retry = service.finalizePayment(VALID_CARD_PAYMENT);
      expect(service.state()).toBe(CheckoutState.PROCESSING);
      await settle(retry);

      expect(service.state()).toBe(CheckoutState.SUCCESS);
      expect(cartService.items()).toEqual([]);
    });
  });

  describe('duplicate submission block', () => {
    it('ignores calls while a payment is already PROCESSING', async () => {
      cartService.addItem('morango');
      const clearSpy = jest.spyOn(cartService, 'clear');

      const first = service.finalizePayment(PIX_PAYMENT);
      expect(service.state()).toBe(CheckoutState.PROCESSING);

      await service.finalizePayment(PIX_PAYMENT);

      expect(service.state()).toBe(CheckoutState.PROCESSING);
      expect(service.lastOrder()).toBeNull();

      await settle(first);

      expect(service.state()).toBe(CheckoutState.SUCCESS);
      expect(clearSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('reset', () => {
    it('returns to IDLE from SUCCESS', async () => {
      cartService.addItem('morango');
      await settle(service.finalizePayment(PIX_PAYMENT));
      expect(service.state()).toBe(CheckoutState.SUCCESS);

      service.reset();

      expect(service.state()).toBe(CheckoutState.IDLE);
    });

    it('returns to IDLE from ERROR', async () => {
      await service.finalizePayment(PIX_PAYMENT);
      expect(service.state()).toBe(CheckoutState.ERROR);

      service.reset();

      expect(service.state()).toBe(CheckoutState.IDLE);
    });
  });
});
