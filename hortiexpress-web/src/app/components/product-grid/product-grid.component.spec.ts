import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
registerLocaleData(localePt);

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TablerIconsProvider } from 'angular-tabler-icons';

import { APP_ICONS } from '../../core/icons';
import { Product, ProductBadge } from '../../core/models/product.model';
import { ProductGridComponent } from './product-grid.component';

describe('ProductGridComponent', () => {
  let fixture: ComponentFixture<ProductGridComponent>;

  const products: Product[] = [
    {
      id: 'p1',
      name: 'Morango',
      imageUrl: 'assets/products/morango.jpg',
      categoryId: 'frutas',
      unit: 'bandeja 300g',
      price: 8.9,
      badge: ProductBadge.OFERTA,
    },
    {
      id: 'p2',
      name: 'Banana prata',
      imageUrl: 'assets/products/banana-prata.jpg',
      categoryId: 'frutas',
      unit: 'dúzia',
      price: 6.5,
      badge: ProductBadge.NONE,
    },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductGridComponent],
      providers: [TablerIconsProvider.pick(APP_ICONS)],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductGridComponent);
  });

  function render(value: Product[]): void {
    fixture.componentRef.setInput('products', value);
    fixture.detectChanges();
  }

  function cards(): NodeListOf<HTMLElement> {
    return fixture.nativeElement.querySelectorAll('app-product-card');
  }

  it('renders one app-product-card per product', () => {
    render(products);

    expect(cards().length).toBe(2);
  });

  it('renders the "no products" message and zero cards when products is empty', () => {
    render([]);

    const message = fixture.nativeElement.querySelector('.no-products') as HTMLElement;
    expect(message?.textContent).toBe('Nenhum produto encontrado nesta categoria.');
    expect(cards().length).toBe(0);
  });

  it('re-emits addToCart from a product card with the product id', () => {
    render(products);
    const emitted: string[] = [];
    fixture.componentInstance.addToCart.subscribe((id) => emitted.push(id));

    const addButton = fixture.nativeElement.querySelector(
      'app-product-card app-icon-button button',
    ) as HTMLButtonElement;
    addButton.click();

    expect(emitted).toEqual(['p1']);
  });

  it('renders the section title', () => {
    render(products);

    const title = fixture.nativeElement.querySelector('.section-title') as HTMLElement;
    expect(title?.textContent).toBe('Destaques do dia');
  });
});
