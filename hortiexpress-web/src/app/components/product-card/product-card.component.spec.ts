import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
registerLocaleData(localePt);

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TablerIconsProvider } from 'angular-tabler-icons';

import { APP_ICONS } from '../../core/icons';
import { Product, ProductBadge } from '../../core/models/product.model';
import { ProductCardComponent } from './product-card.component';

describe('ProductCardComponent', () => {
  let fixture: ComponentFixture<ProductCardComponent>;

  const baseProduct: Product = {
    id: 'p1',
    name: 'Morango',
    imageUrl: 'assets/products/morango.jpg',
    categoryId: 'frutas',
    unit: 'bandeja 300g',
    price: 8.9,
    badge: ProductBadge.NONE,
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductCardComponent],
      providers: [TablerIconsProvider.pick(APP_ICONS)],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductCardComponent);
  });

  function render(product: Product): void {
    fixture.componentRef.setInput('product', product);
    fixture.detectChanges();
  }

  function query(selector: string): HTMLElement | null {
    return fixture.nativeElement.querySelector(selector);
  }

  it('renders the product name, image, unit and a price containing "R$"', () => {
    render(baseProduct);

    expect(query('.pcard-name')?.textContent).toBe('Morango');
    const image = query('.pcard-image') as HTMLImageElement;
    expect(image.getAttribute('src')).toBe('assets/products/morango.jpg');
    expect(image.alt).toBe('Morango');
    expect(query('.pcard-unit')?.textContent).toBe('bandeja 300g');
    expect(query('app-price-tag')?.textContent).toContain('R$');
  });

  it('shows the "Oferta" badge for a product with the OFERTA badge', () => {
    render({ ...baseProduct, badge: ProductBadge.OFERTA });

    const badge = query('app-badge');
    expect(badge).not.toBeNull();
    expect(badge?.textContent?.trim()).toBe('Oferta');
  });

  it('shows the "Novidade" badge for a product with the NOVIDADE badge', () => {
    render({ ...baseProduct, badge: ProductBadge.NOVIDADE });

    const badge = query('app-badge');
    expect(badge).not.toBeNull();
    expect(badge?.textContent?.trim()).toBe('Novidade');
  });

  it('renders no app-badge element for a product without a badge', () => {
    render({ ...baseProduct, badge: ProductBadge.NONE });

    expect(query('app-badge')).toBeNull();
  });

  it('renders the add button with the accessible label "Adicionar <name>"', () => {
    render(baseProduct);

    const addButton = query('app-icon-button button');
    expect(addButton?.getAttribute('aria-label')).toBe('Adicionar Morango');
  });

  it('emits addToCart with the product id when the add button is pressed', () => {
    render(baseProduct);
    const emitted: string[] = [];
    fixture.componentInstance.addToCart.subscribe((id) => emitted.push(id));

    (query('app-icon-button button') as HTMLButtonElement).click();

    expect(emitted).toEqual(['p1']);
  });
});
