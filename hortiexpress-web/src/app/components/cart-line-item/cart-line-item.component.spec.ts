import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
registerLocaleData(localePt);

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CartLine } from '../../core/models/cart-line.model';
import { ProductBadge } from '../../core/models/product.model';
import { CartLineItemComponent } from './cart-line-item.component';

describe('CartLineItemComponent', () => {
  let fixture: ComponentFixture<CartLineItemComponent>;

  const baseLine: CartLine = {
    product: {
      id: 'morango',
      name: 'Morango',
      imageUrl: 'assets/products/morango.jpg',
      categoryId: 'frutas',
      unit: 'bandeja 300g',
      price: 8.9,
      badge: ProductBadge.NONE,
    },
    quantity: 2,
    lineTotal: 17.8,
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CartLineItemComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CartLineItemComponent);
    fixture.componentRef.setInput('line', baseLine);
    fixture.detectChanges();
  });

  function query(selector: string): HTMLElement | null {
    return fixture.nativeElement.querySelector(selector);
  }

  it('renders the product photo with the name as alternative text', () => {
    const image = query('.cline-image') as HTMLImageElement;

    expect(image.getAttribute('src')).toBe('assets/products/morango.jpg');
    expect(image.alt).toBe('Morango');
  });

  it('renders the product name and unit', () => {
    expect(query('.cline-name')?.textContent?.trim()).toBe('Morango');
    expect(query('.cline-unit')?.textContent?.trim()).toBe('bandeja 300g');
  });

  it('renders the unit price formatted in BRL (pt-BR)', () => {
    expect(query('.cline-price')?.textContent).toContain('R$');
    expect(query('.cline-price')?.textContent).toContain('8,90');
  });

  it('renders the quantity between the "−" and "+" controls', () => {
    expect(query('.cline-quantity-value')?.textContent?.trim()).toBe('2');
    expect(query('.cline-decrement')?.textContent?.trim()).toBe('−');
    expect(query('.cline-increment')?.textContent?.trim()).toBe('+');
  });

  it('renders the line subtotal formatted in BRL (pt-BR)', () => {
    expect(query('.cline-subtotal')?.textContent).toContain('R$');
    expect(query('.cline-subtotal')?.textContent).toContain('17,80');
  });

  it('labels the quantity controls with the product name', () => {
    expect(query('.cline-increment')?.getAttribute('aria-label')).toBe(
      'Aumentar quantidade de Morango',
    );
    expect(query('.cline-decrement')?.getAttribute('aria-label')).toBe(
      'Diminuir quantidade de Morango',
    );
  });

  it('labels the remove control with "Remover <product name>"', () => {
    expect(query('.cline-remove')?.getAttribute('aria-label')).toBe('Remover Morango');
  });

  it('emits increment with the product id when "+" is pressed', () => {
    const emitted: string[] = [];
    fixture.componentInstance.increment.subscribe((id) => emitted.push(id));

    (query('.cline-increment') as HTMLButtonElement).click();

    expect(emitted).toEqual(['morango']);
  });

  it('emits decrement with the product id when "−" is pressed', () => {
    const emitted: string[] = [];
    fixture.componentInstance.decrement.subscribe((id) => emitted.push(id));

    (query('.cline-decrement') as HTMLButtonElement).click();

    expect(emitted).toEqual(['morango']);
  });

  it('emits remove with the product id when the remove control is pressed', () => {
    const emitted: string[] = [];
    fixture.componentInstance.remove.subscribe((id) => emitted.push(id));

    (query('.cline-remove') as HTMLButtonElement).click();

    expect(emitted).toEqual(['morango']);
  });
});
