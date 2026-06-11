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
});
