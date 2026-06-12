import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';

import { CategoryTabsComponent } from '../../components/category-tabs/category-tabs.component';
import { FooterComponent } from '../../components/footer/footer.component';
import { HeroComponent } from '../../components/hero/hero.component';
import { NavbarComponent } from '../../components/navbar/navbar.component';
import { ProductGridComponent } from '../../components/product-grid/product-grid.component';
import { PromoStripComponent } from '../../components/promo-strip/promo-strip.component';
import { IconButtonComponent } from '../../components/shared/icon-button/icon-button.component';
import { PdfExportState } from '../../core/models/pdf-export-state.model';
import { CartService } from '../../core/services/cart.service';
import { CategoryService } from '../../core/services/category.service';
import { PdfExportService } from '../../core/services/pdf-export.service';
import { ProductService } from '../../core/services/product.service';
import { normalizeText, SearchService } from '../../core/services/search.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    NavbarComponent,
    HeroComponent,
    CategoryTabsComponent,
    ProductGridComponent,
    PromoStripComponent,
    FooterComponent,
    IconButtonComponent,
  ],
  template: `
    <div id="site-shell" class="site">
      <app-navbar
        [cartItemCount]="cartItemCount()"
        [searchValue]="searchTerm()"
        (searchChanged)="onSearchChanged($event)"
      />
      <app-hero />
      <app-category-tabs
        [categories]="categories()"
        [selectedCategoryId]="selectedCategoryId()"
        (categorySelected)="onCategorySelected($event)"
      />
      <app-product-grid [products]="visibleProducts()" (addToCart)="onAddToCart($event)" />
      <app-promo-strip />
      <app-footer />
    </div>

    <div class="pdf-export">
      @if (pdfExportState() === PdfExportState.EXPORTING) {
        <span class="pdf-export__loading" role="status">Gerando PDF…</span>
      }
      @if (pdfExportState() === PdfExportState.ERROR) {
        <span class="pdf-export__error" role="alert">
          Falha ao gerar o PDF.
          <button type="button" class="pdf-export__retry" (click)="onSavePdf()">
            Tentar novamente
          </button>
        </span>
      }
      <app-icon-button
        icon="file-type-pdf"
        label="Salvar em PDF"
        [disabled]="pdfExportState() === PdfExportState.EXPORTING"
        (pressed)="onSavePdf()"
      />
    </div>
  `,
  styleUrl: './home.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePage {
  private readonly productService = inject(ProductService);
  private readonly categoryService = inject(CategoryService);
  private readonly cartService = inject(CartService);
  private readonly pdfExportService = inject(PdfExportService);
  private readonly searchService = inject(SearchService);

  protected readonly PdfExportState = PdfExportState;

  readonly cartItemCount = this.cartService.totalItemCount;
  readonly pdfExportState = this.pdfExportService.state;

  readonly categories = this.categoryService.categories;
  readonly selectedCategoryId = signal(this.categoryService.defaultCategoryId());
  readonly searchTerm = this.searchService.term;
  readonly visibleProducts = computed(() => {
    const categoryProducts = this.productService.productsByCategory(this.selectedCategoryId());
    const term = normalizeText(this.searchTerm());
    if (term.length === 0) {
      return categoryProducts;
    }
    return categoryProducts.filter((product) => normalizeText(product.name).includes(term));
  });

  onCategorySelected(categoryId: string): void {
    this.selectedCategoryId.set(categoryId);
  }

  onSearchChanged(term: string): void {
    this.searchService.setTerm(term);
  }

  onAddToCart(productId: string): void {
    this.cartService.addItem(productId);
  }

  onSavePdf(): void {
    void this.pdfExportService.exportCurrentView('site-shell');
  }
}
