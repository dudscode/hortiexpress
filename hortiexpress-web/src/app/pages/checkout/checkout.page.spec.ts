import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
registerLocaleData(localePt);

import { WritableSignal, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { TablerIconsProvider } from 'angular-tabler-icons';

import { routes } from '../../app.routes';
import { APP_ICONS } from '../../core/icons';
import { CheckoutState } from '../../core/models/checkout-state.model';
import { Order, PaymentMethod } from '../../core/models/order.model';
import { CartService } from '../../core/services/cart.service';
import { CheckoutService } from '../../core/services/checkout.service';
import { ProfileService } from '../../core/services/profile.service';
import { CheckoutPage } from './checkout.page';

const SAMPLE_ORDER: Order = {
  id: 'ped-1718000000000',
  items: [
    {
      productId: 'morango',
      name: 'Morango',
      unit: 'bandeja 300g',
      unitPrice: 8.9,
      quantity: 2,
      lineTotal: 17.8,
    },
  ],
  total: 21.3,
  deliveryTo: {
    fullName: 'Maria Oliveira',
    email: 'maria.oliveira@example.com',
    phone: '(11) 98765-4321',
    street: 'Avenida Paulista, 1578',
    city: 'São Paulo',
    zipCode: '01310-100',
  },
  createdAt: new Date('2026-06-10T10:00:00'),
};

describe('CheckoutPage', () => {
  let fixture: ComponentFixture<CheckoutPage>;
  let component: CheckoutPage;
  let cartService: CartService;
  let profileService: ProfileService;
  let router: Router;
  let state: WritableSignal<CheckoutState>;
  let lastOrder: WritableSignal<Order | null>;
  let checkoutServiceMock: {
    state: WritableSignal<CheckoutState>;
    lastOrder: WritableSignal<Order | null>;
    finalizePayment: jest.Mock;
    reset: jest.Mock;
  };

  beforeEach(async () => {
    state = signal<CheckoutState>(CheckoutState.IDLE);
    lastOrder = signal<Order | null>(null);
    checkoutServiceMock = {
      state,
      lastOrder,
      finalizePayment: jest.fn().mockResolvedValue(undefined),
      reset: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [CheckoutPage],
      providers: [
        provideRouter([]),
        TablerIconsProvider.pick(APP_ICONS),
        { provide: CheckoutService, useValue: checkoutServiceMock },
      ],
    }).compileComponents();

    cartService = TestBed.inject(CartService);
    profileService = TestBed.inject(ProfileService);
    router = TestBed.inject(Router);
    jest.spyOn(router, 'navigate').mockResolvedValue(true);

    fixture = TestBed.createComponent(CheckoutPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  function el(): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  function methodRadios(): HTMLInputElement[] {
    return Array.from(el().querySelectorAll<HTMLInputElement>('.checkout-method input'));
  }

  function selectMethod(index: number): void {
    methodRadios()[index].click();
    fixture.detectChanges();
  }

  function setInput(ariaLabel: string, value: string): void {
    const input = el().querySelector(`input[aria-label="${ariaLabel}"]`) as HTMLInputElement;
    input.value = value;
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new Event('blur'));
    fixture.detectChanges();
  }

  function submitForm(): void {
    (el().querySelector('form.checkout-form') as HTMLFormElement).dispatchEvent(
      new Event('submit'),
    );
    fixture.detectChanges();
  }

  function errorMessages(): string[] {
    return Array.from(el().querySelectorAll('.form-field-error')).map(
      (error) => error.textContent?.trim() ?? '',
    );
  }

  it('is lazily loaded by the /checkout route', async () => {
    const route = routes.find((candidate) => candidate.path === 'checkout');

    expect(route).toBeDefined();
    await expect(route?.loadComponent?.()).resolves.toBe(CheckoutPage);
  });

  describe('empty cart guard (FR-017)', () => {
    it('composes the navbar and footer around the main content', () => {
      expect(el().querySelector('app-navbar')).toBeTruthy();
      expect(el().querySelector('main.checkout')).toBeTruthy();
      expect(el().querySelector('app-footer')).toBeTruthy();
    });

    it('shows only the empty-cart message with a link back to the catalog', () => {
      expect(el().querySelector('.checkout-empty-message')?.textContent).toContain(
        'Seu carrinho está vazio',
      );

      const back = el().querySelector('.checkout-empty .checkout-back') as HTMLAnchorElement;
      expect(back.textContent?.trim()).toBe('Voltar ao catálogo');
      expect(back.getAttribute('href')).toBe('/');
    });

    it('renders no payment form, summary or delivery sections', () => {
      expect(el().querySelector('form.checkout-form')).toBeNull();
      expect(el().querySelector('.checkout-summary')).toBeNull();
      expect(el().querySelector('.checkout-delivery')).toBeNull();
    });

    it('keeps the guard when the state is SUCCESS but no order exists yet', () => {
      state.set(CheckoutState.SUCCESS);
      fixture.detectChanges();

      expect(el().querySelector('.checkout-success')).toBeNull();
      expect(el().querySelector('.checkout-empty-message')?.textContent).toContain(
        'Seu carrinho está vazio',
      );
    });
  });

  describe('with items in the cart', () => {
    beforeEach(() => {
      cartService.addItem('morango'); // R$ 8,90
      cartService.addItem('morango');
      cartService.addItem('cenoura'); // R$ 3,50
      fixture.detectChanges();
    });

    it('hides the empty-cart guard', () => {
      expect(el().querySelector('.checkout-empty')).toBeNull();
    });

    it('renders the order summary with one row per line and the BRL totals', () => {
      const rows = Array.from(el().querySelectorAll('.checkout-summary-line'));
      expect(rows.length).toBe(2);

      expect(rows[0].querySelector('.checkout-summary-name')?.textContent).toBe('Morango');
      expect(rows[0].querySelector('.checkout-summary-quantity')?.textContent).toBe('2x');
      expect(rows[0].querySelector('.checkout-summary-line-total')?.textContent).toContain(
        '17,80',
      );

      expect(rows[1].querySelector('.checkout-summary-name')?.textContent).toBe('Cenoura');
      expect(rows[1].querySelector('.checkout-summary-quantity')?.textContent).toBe('1x');
      expect(rows[1].querySelector('.checkout-summary-line-total')?.textContent).toContain('3,50');

      const total = el().querySelector('.checkout-summary-total')?.textContent;
      expect(total).toContain('R$');
      expect(total).toContain('21,30');
    });

    it('renders the delivery information read-only from the profile with an edit link', () => {
      const profile = profileService.profile();
      const delivery = el().querySelector('.checkout-delivery') as HTMLElement;

      expect(delivery.textContent).toContain(profile.fullName);
      expect(delivery.textContent).toContain(profile.email);
      expect(delivery.textContent).toContain(profile.phone);
      expect(delivery.textContent).toContain(profile.street);
      expect(delivery.textContent).toContain(profile.city);
      expect(delivery.textContent).toContain(profile.zipCode);
      expect(delivery.querySelector('input')).toBeNull();

      const edit = delivery.querySelector('.checkout-edit-profile') as HTMLAnchorElement;
      expect(edit.textContent?.trim()).toBe('Editar perfil');
      expect(edit.getAttribute('href')).toBe('/perfil');
    });

    it('defaults to PIX with the card fields hidden', () => {
      expect(component.paymentForm.controls.method.value).toBe(PaymentMethod.PIX);
      expect(methodRadios()[0].checked).toBe(true);
      expect(el().querySelector('.checkout-card-fields')).toBeNull();
      expect(component.paymentForm.valid).toBe(true);
    });

    describe('payment method switching (FR-015)', () => {
      it('shows the card fields and applies their validators when CARTAO is selected', () => {
        selectMethod(1);

        expect(component.paymentForm.controls.method.value).toBe(PaymentMethod.CARTAO);
        expect(el().querySelector('.checkout-card-fields')).toBeTruthy();
        expect(component.paymentForm.invalid).toBe(true);
      });

      it('clears the card validators and hides the fields when switching back to PIX', () => {
        selectMethod(1);
        expect(component.paymentForm.invalid).toBe(true);

        selectMethod(0);

        expect(el().querySelector('.checkout-card-fields')).toBeNull();
        expect(component.paymentForm.valid).toBe(true);
      });
    });

    describe('card field validation messages', () => {
      beforeEach(() => {
        selectMethod(1);
      });

      it('shows no messages while the fields are untouched', () => {
        expect(errorMessages()).toEqual([]);
      });

      it('shows the required message of a field once it is touched', () => {
        const input = el().querySelector('input[aria-label="Número do cartão"]') as HTMLElement;
        input.dispatchEvent(new Event('blur'));
        fixture.detectChanges();

        expect(errorMessages()).toEqual(['Informe o número do cartão.']);
      });

      it('shows every required message after an empty submit, without finalizing', () => {
        submitForm();

        expect(errorMessages()).toEqual([
          'Informe o número do cartão.',
          'Informe o nome do titular.',
          'Informe a validade do cartão.',
          'Informe o código de segurança.',
        ]);
        expect(checkoutServiceMock.finalizePayment).not.toHaveBeenCalled();
      });

      it('flags a card number without 16 digits', () => {
        setInput('Número do cartão', '1234 5678');

        expect(errorMessages()).toContain('O número do cartão deve ter 16 dígitos.');
      });

      it('accepts a 16-digit card number with spaces', () => {
        setInput('Número do cartão', '4111 1111 1111 1111');

        expect(component.errorFor('cardNumber')).toBeNull();
      });

      it('flags an expiry whose month is outside 01-12', () => {
        setInput('Validade', '13/30');

        expect(errorMessages()).toContain('Validade inválida. Use o formato MM/AA.');
      });

      it('flags a CVV that does not have 3 or 4 digits', () => {
        setInput('CVV', '12');

        expect(errorMessages()).toContain('O código de segurança deve ter 3 ou 4 dígitos.');
      });

      it('returns null for an unknown control name', () => {
        expect(component.errorFor('inexistente')).toBeNull();
      });
    });

    describe('confirmation (onConfirm)', () => {
      it('submits a valid PIX payment with the form value', () => {
        submitForm();

        expect(checkoutServiceMock.finalizePayment).toHaveBeenCalledTimes(1);
        expect(checkoutServiceMock.finalizePayment).toHaveBeenCalledWith({
          method: PaymentMethod.PIX,
          cardNumber: '',
          cardHolder: '',
          cardExpiry: '',
          cardCvv: '',
        });
      });

      it('submits a valid CARTAO payment with the card details', () => {
        selectMethod(1);
        setInput('Número do cartão', '4111 1111 1111 1111');
        setInput('Nome do titular', 'Maria Oliveira');
        setInput('Validade', '12/30');
        setInput('CVV', '123');

        submitForm();

        expect(checkoutServiceMock.finalizePayment).toHaveBeenCalledWith({
          method: PaymentMethod.CARTAO,
          cardNumber: '4111 1111 1111 1111',
          cardHolder: 'Maria Oliveira',
          cardExpiry: '12/30',
          cardCvv: '123',
        });
      });

      it('marks every control as touched and does not finalize when invalid', () => {
        selectMethod(1);

        submitForm();

        expect(component.paymentForm.controls.cardNumber.touched).toBe(true);
        expect(component.paymentForm.controls.cardHolder.touched).toBe(true);
        expect(component.paymentForm.controls.cardExpiry.touched).toBe(true);
        expect(component.paymentForm.controls.cardCvv.touched).toBe(true);
        expect(checkoutServiceMock.finalizePayment).not.toHaveBeenCalled();
      });
    });

    describe('checkout states (FR-016)', () => {
      it('disables the confirm button and shows the processing text while PROCESSING', () => {
        state.set(CheckoutState.PROCESSING);
        fixture.detectChanges();

        const confirm = el().querySelector('.checkout-confirm') as HTMLButtonElement;
        expect(confirm.disabled).toBe(true);
        expect(confirm.textContent).toContain('Processando pagamento…');
      });

      it('enables the confirm button with the default label while IDLE', () => {
        const confirm = el().querySelector('.checkout-confirm') as HTMLButtonElement;
        expect(confirm.disabled).toBe(false);
        expect(confirm.textContent).toContain('Confirmar pagamento');
      });

      it('shows the error message with role="alert" and retries on "Tentar novamente"', () => {
        state.set(CheckoutState.ERROR);
        fixture.detectChanges();

        const error = el().querySelector('.checkout-error') as HTMLElement;
        expect(error.getAttribute('role')).toBe('alert');
        expect(error.textContent).toContain('Não foi possível processar o pagamento');

        const retry = el().querySelector('.checkout-retry') as HTMLButtonElement;
        expect(retry.textContent?.trim()).toBe('Tentar novamente');

        retry.click();
        fixture.detectChanges();

        expect(checkoutServiceMock.finalizePayment).toHaveBeenCalledTimes(1);
        expect(checkoutServiceMock.finalizePayment).toHaveBeenCalledWith(
          expect.objectContaining({ method: PaymentMethod.PIX }),
        );
      });
    });

    describe('success screen', () => {
      beforeEach(() => {
        lastOrder.set(SAMPLE_ORDER);
        state.set(CheckoutState.SUCCESS);
        fixture.detectChanges();
      });

      it('shows the confirmation with the order id and the paid total in BRL', () => {
        expect(el().querySelector('form.checkout-form')).toBeNull();
        expect(el().querySelector('.checkout-success-id')?.textContent?.trim()).toBe(
          'ped-1718000000000',
        );

        const total = el().querySelector('.checkout-success-total')?.textContent;
        expect(total).toContain('R$');
        expect(total).toContain('21,30');
      });

      it('resets the checkout and navigates home on "Voltar à loja"', () => {
        const back = el().querySelector('.checkout-success .checkout-primary') as HTMLButtonElement;
        expect(back.textContent?.trim()).toBe('Voltar à loja');

        back.click();
        fixture.detectChanges();

        expect(checkoutServiceMock.reset).toHaveBeenCalledTimes(1);
        expect(router.navigate).toHaveBeenCalledWith(['/']);
      });
    });
  });
});
