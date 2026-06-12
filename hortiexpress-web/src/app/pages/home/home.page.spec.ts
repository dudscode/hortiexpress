import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import { signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TablerIconsProvider } from 'angular-tabler-icons';

import { APP_ICONS } from '../../core/icons';
import { PdfExportState } from '../../core/models/pdf-export-state.model';
import { Product, ProductBadge } from '../../core/models/product.model';
import { PdfExportService } from '../../core/services/pdf-export.service';
import { ProductService } from '../../core/services/product.service';
import { SearchService } from '../../core/services/search.service';
import { HomePage } from './home.page';

registerLocaleData(localePt);

describe('HomePage', () => {
  let fixture: ComponentFixture<HomePage>;
  let component: HomePage;
  let pdfState: WritableSignal<PdfExportState>;
  let exportCurrentView: jest.Mock;

  beforeEach(async () => {
    pdfState = signal<PdfExportState>(PdfExportState.IDLE);
    exportCurrentView = jest.fn().mockResolvedValue(undefined);

    await TestBed.configureTestingModule({
      imports: [HomePage],
      providers: [
        provideRouter([]),
        TablerIconsProvider.pick(APP_ICONS),
        {
          provide: PdfExportService,
          useValue: { state: pdfState.asReadonly(), exportCurrentView },
        },
      ],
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

  describe('navbar search (US3)', () => {
    const SEARCH_CATALOG: Product[] = [
      {
        id: 'limao-siciliano',
        name: 'Limão siciliano',
        imageUrl: 'assets/products/limao-siciliano.jpg',
        categoryId: 'frutas',
        unit: 'kg',
        price: 9.9,
        badge: ProductBadge.NONE,
      },
      {
        id: 'morango',
        name: 'Morango',
        imageUrl: 'assets/products/morango.jpg',
        categoryId: 'frutas',
        unit: 'bandeja 300g',
        price: 8.9,
        badge: ProductBadge.OFERTA,
      },
      {
        id: 'cenoura',
        name: 'Cenoura',
        imageUrl: 'assets/products/cenoura.jpg',
        categoryId: 'legumes',
        unit: 'kg',
        price: 3.5,
        badge: ProductBadge.NONE,
      },
    ];

    beforeEach(async () => {
      TestBed.resetTestingModule();
      await TestBed.configureTestingModule({
        imports: [HomePage],
        providers: [
          provideRouter([]),
          TablerIconsProvider.pick(APP_ICONS),
          {
            provide: PdfExportService,
            useValue: { state: pdfState.asReadonly(), exportCurrentView },
          },
          {
            provide: ProductService,
            useValue: {
              products: signal(SEARCH_CATALOG).asReadonly(),
              productsByCategory: (categoryId: string) =>
                categoryId === 'todos'
                  ? SEARCH_CATALOG
                  : SEARCH_CATALOG.filter((product) => product.categoryId === categoryId),
            },
          },
        ],
      }).compileComponents();

      fixture = TestBed.createComponent(HomePage);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });

    function searchInput(): HTMLInputElement {
      return (fixture.nativeElement as HTMLElement).querySelector(
        'app-navbar .nav-search input',
      ) as HTMLInputElement;
    }

    function typeSearch(value: string): void {
      const input = searchInput();
      input.value = value;
      input.dispatchEvent(new Event('input'));
      fixture.detectChanges();
    }

    function cardNames(): string[] {
      return Array.from(
        (fixture.nativeElement as HTMLElement).querySelectorAll('app-product-card .pcard-name'),
      ).map((name) => name.textContent?.trim() ?? '');
    }

    it('filters products by name ignoring case and accents ("limao" matches "Limão siciliano")', () => {
      typeSearch('limao');
      expect(cardNames()).toEqual(['Limão siciliano']);

      typeSearch('LIMÃO');
      expect(cardNames()).toEqual(['Limão siciliano']);
    });

    it('forwards typed values to the SearchService', () => {
      typeSearch('limao');

      expect(TestBed.inject(SearchService).term()).toBe('limao');
    });

    it('keeps the navbar field in sync with the search term', () => {
      TestBed.inject(SearchService).setTerm('mor');
      fixture.detectChanges();

      expect(searchInput().value).toBe('mor');
      expect(cardNames()).toEqual(['Morango']);
    });

    it('composes the term with the selected category (intersection)', () => {
      component.onCategorySelected('frutas');
      typeSearch('mo');

      expect(cardNames()).toEqual(['Morango']);
    });

    it('shows the existing empty state when the category and term do not intersect', () => {
      component.onCategorySelected('frutas');
      typeSearch('cenoura');

      const el = fixture.nativeElement as HTMLElement;
      expect(el.querySelectorAll('app-product-card').length).toBe(0);
      expect(el.querySelector('.no-products')?.textContent).toContain(
        'Nenhum produto encontrado',
      );
    });

    it('shows the existing empty state when no product matches the term', () => {
      typeSearch('abacaxi');

      const el = fixture.nativeElement as HTMLElement;
      expect(el.querySelectorAll('app-product-card').length).toBe(0);
      expect(el.querySelector('.no-products')?.textContent).toContain(
        'Nenhum produto encontrado',
      );
    });

    it('clearing the term restores the selected category view', () => {
      component.onCategorySelected('frutas');
      typeSearch('limao');
      expect(cardNames()).toEqual(['Limão siciliano']);

      typeSearch('');
      expect(cardNames()).toEqual(['Limão siciliano', 'Morango']);
    });
  });

  describe('"Salvar em PDF" control (US4)', () => {
    function el(): HTMLElement {
      return fixture.nativeElement as HTMLElement;
    }

    function saveButton(): HTMLButtonElement {
      return el().querySelector('.pdf-export app-icon-button button') as HTMLButtonElement;
    }

    it('renders the export control outside the #site-shell element', () => {
      const shell = el().querySelector('#site-shell');
      const control = el().querySelector('.pdf-export');

      expect(control).toBeTruthy();
      expect(shell?.contains(control)).toBe(false);
      expect(saveButton().getAttribute('aria-label')).toBe('Salvar em PDF');
    });

    it('exports the site-shell element when the button is pressed', () => {
      saveButton().click();

      expect(exportCurrentView).toHaveBeenCalledTimes(1);
      expect(exportCurrentView).toHaveBeenCalledWith('site-shell');
    });

    it('disables the button and shows the loading indicator while EXPORTING', () => {
      pdfState.set(PdfExportState.EXPORTING);
      fixture.detectChanges();

      expect(saveButton().disabled).toBe(true);
      expect(el().querySelector('.pdf-export__loading')?.textContent).toContain('Gerando PDF');
      expect(el().querySelector('.pdf-export__error')).toBeNull();
    });

    it('shows the error message with a retry control on ERROR', () => {
      pdfState.set(PdfExportState.ERROR);
      fixture.detectChanges();

      expect(el().querySelector('.pdf-export__error')?.textContent).toContain(
        'Falha ao gerar o PDF.',
      );
      expect(saveButton().disabled).toBe(false);

      const retry = el().querySelector('.pdf-export__retry') as HTMLButtonElement;
      retry.click();

      expect(exportCurrentView).toHaveBeenCalledWith('site-shell');
    });

    it('hides loading and error indicators while IDLE', () => {
      expect(el().querySelector('.pdf-export__loading')).toBeNull();
      expect(el().querySelector('.pdf-export__error')).toBeNull();
      expect(saveButton().disabled).toBe(false);
    });
  });
});
