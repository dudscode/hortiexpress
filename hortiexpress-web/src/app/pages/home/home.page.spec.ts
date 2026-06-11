import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TablerIconsProvider } from 'angular-tabler-icons';

import { APP_ICONS } from '../../core/icons';
import { ProductService } from '../../core/services/product.service';
import { HomePage } from './home.page';

registerLocaleData(localePt);

describe('HomePage', () => {
  let fixture: ComponentFixture<HomePage>;
  let component: HomePage;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomePage],
      providers: [TablerIconsProvider.pick(APP_ICONS)],
    }).compileComponents();

    fixture = TestBed.createComponent(HomePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('composes every storefront section inside the #site-shell element', () => {
    const el = fixture.nativeElement as HTMLElement;
    const shell = el.querySelector('#site-shell');

    expect(shell).toBeTruthy();
    for (const selector of [
      'app-navbar',
      'app-hero',
      'app-category-tabs',
      'app-product-grid',
      'app-promo-strip',
      'app-footer',
    ]) {
      expect(shell?.querySelector(selector)).toBeTruthy();
    }
  });

  it('initializes the selected category from the default category', () => {
    expect(component.selectedCategoryId()).toBe('todos');
  });

  it('shows the full catalog for the default "Todos" category', () => {
    const productService = TestBed.inject(ProductService);

    expect(component.visibleProducts()).toEqual(productService.products());

    const cards = (fixture.nativeElement as HTMLElement).querySelectorAll('app-product-card');
    expect(cards.length).toBe(productService.products().length);
  });

  it('recomputes visible products when the selected category changes', () => {
    component.selectedCategoryId.set('frutas');
    fixture.detectChanges();

    expect(component.visibleProducts().every((p) => p.categoryId === 'frutas')).toBe(true);
    expect(component.visibleProducts().length).toBeGreaterThan(0);
  });

  it('filters the grid when a category tab is clicked', () => {
    const el = fixture.nativeElement as HTMLElement;
    const frutasTab = Array.from(el.querySelectorAll<HTMLButtonElement>('.cat-tab')).find(
      (tab) => tab.textContent?.includes('Frutas'),
    );

    frutasTab?.click();
    fixture.detectChanges();

    expect(component.selectedCategoryId()).toBe('frutas');
    const cards = el.querySelectorAll('app-product-card');
    expect(cards.length).toBe(component.visibleProducts().length);
    expect(component.visibleProducts().every((p) => p.categoryId === 'frutas')).toBe(true);
  });

  it('hides the cart badge initially and shows the count after adding products', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.cart-badge')).toBeNull();

    const addButton = el.querySelector(
      'app-product-card app-icon-button button',
    ) as HTMLButtonElement;
    addButton.click();
    fixture.detectChanges();

    expect(component.cartItemCount()).toBe(1);
    expect(el.querySelector('.cart-badge')?.textContent?.trim()).toBe('1');

    addButton.click();
    fixture.detectChanges();
    expect(el.querySelector('.cart-badge')?.textContent?.trim()).toBe('2');
  });

  it('delegates onAddToCart to the CartService', () => {
    component.onAddToCart('morango');
    component.onAddToCart('morango');
    component.onAddToCart('cenoura');

    expect(component.cartItemCount()).toBe(3);
  });

  it('shows the empty-state message for a category with no products', () => {
    component.onCategorySelected('padaria');
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('app-product-card').length).toBe(0);
    expect(el.querySelector('.no-products')?.textContent).toContain(
      'Nenhum produto encontrado',
    );
  });
});
