import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
registerLocaleData(localePt);

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TablerIconsProvider } from 'angular-tabler-icons';

import { routes } from '../../app.routes';
import { APP_ICONS } from '../../core/icons';
import { CartService } from '../../core/services/cart.service';
import { CartPage } from './cart.page';

describe('CartPage', () => {
  let fixture: ComponentFixture<CartPage>;
  let component: CartPage;
  let cartService: CartService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CartPage],
      providers: [provideRouter([]), TablerIconsProvider.pick(APP_ICONS)],
    }).compileComponents();

    cartService = TestBed.inject(CartService);
    fixture = TestBed.createComponent(CartPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  function el(): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  it('is lazily loaded by the /carrinho route', async () => {
    const route = routes.find((candidate) => candidate.path === 'carrinho');

    expect(route).toBeDefined();
    await expect(route?.loadComponent?.()).resolves.toBe(CartPage);
  });

  describe('empty cart', () => {
    it('composes the navbar and footer around the main content', () => {
      expect(el().querySelector('app-navbar')).toBeTruthy();
      expect(el().querySelector('main.cart')).toBeTruthy();
      expect(el().querySelector('app-footer')).toBeTruthy();
    });

    it('shows the empty-cart message with a link back to the catalog', () => {
      expect(el().querySelector('.cart-empty-message')?.textContent).toContain(
        'Seu carrinho está vazio',
      );

      const back = el().querySelector('.cart-empty .cart-back') as HTMLAnchorElement;
      expect(back.textContent?.trim()).toBe('Voltar ao catálogo');
      expect(back.getAttribute('href')).toBe('/');
    });

    it('renders no line items, no total and no checkout action', () => {
      expect(el().querySelectorAll('app-cart-line-item').length).toBe(0);
      expect(el().querySelector('.cart-summary')).toBeNull();
      expect(el().querySelector('.cart-checkout')).toBeNull();
    });

    it('hides the navbar cart badge', () => {
      expect(el().querySelector('.cart-badge')).toBeNull();
    });
  });

  describe('populated cart', () => {
    beforeEach(() => {
      cartService.addItem('morango'); // R$ 8,90
      cartService.addItem('morango');
      cartService.addItem('cenoura'); // R$ 3,50
      fixture.detectChanges();
    });

    it('renders one line item per cart line', () => {
      expect(component.lines().length).toBe(2);
      expect(el().querySelectorAll('app-cart-line-item').length).toBe(2);
    });

    it('shows the order total in BRL equal to the sum of line subtotals', () => {
      expect(component.totalPrice()).toBeCloseTo(21.3);

      const total = el().querySelector('.cart-summary-total')?.textContent;
      expect(total).toContain('R$');
      expect(total).toContain('21,30');
    });

    it('binds the cart item count to the navbar badge', () => {
      expect(component.cartItemCount()).toBe(3);
      expect(el().querySelector('.cart-badge')?.textContent?.trim()).toBe('3');
    });

    it('shows the "Finalizar compra" action linking to /checkout', () => {
      const checkout = el().querySelector('.cart-checkout') as HTMLAnchorElement;
      expect(checkout.textContent?.trim()).toBe('Finalizar compra');
      expect(checkout.getAttribute('href')).toBe('/checkout');
    });

    it('hides the empty-cart message', () => {
      expect(el().querySelector('.cart-empty')).toBeNull();
    });

    it('increments the quantity when a line emits increment', () => {
      const increment = el().querySelector(
        '[aria-label="Aumentar quantidade de Morango"]',
      ) as HTMLButtonElement;
      increment.click();
      fixture.detectChanges();

      expect(cartService.items()).toEqual([
        { productId: 'morango', quantity: 3 },
        { productId: 'cenoura', quantity: 1 },
      ]);
      expect(component.totalPrice()).toBeCloseTo(30.2);
    });

    it('decrements the quantity when a line emits decrement, removing it at quantity 1', () => {
      const decrement = el().querySelector(
        '[aria-label="Diminuir quantidade de Cenoura"]',
      ) as HTMLButtonElement;
      decrement.click();
      fixture.detectChanges();

      expect(cartService.items()).toEqual([{ productId: 'morango', quantity: 2 }]);
      expect(el().querySelectorAll('app-cart-line-item').length).toBe(1);
    });

    it('removes the whole line when a line emits remove', () => {
      const remove = el().querySelector('[aria-label="Remover Morango"]') as HTMLButtonElement;
      remove.click();
      fixture.detectChanges();

      expect(cartService.items()).toEqual([{ productId: 'cenoura', quantity: 1 }]);
      expect(component.totalPrice()).toBeCloseTo(3.5);
    });

    it('falls back to the empty state after every item is removed', () => {
      component.onRemove('morango');
      component.onRemove('cenoura');
      fixture.detectChanges();

      expect(el().querySelector('.cart-empty-message')?.textContent).toContain(
        'Seu carrinho está vazio',
      );
      expect(el().querySelector('.cart-checkout')).toBeNull();
      expect(el().querySelector('.cart-badge')).toBeNull();
    });
  });
});
