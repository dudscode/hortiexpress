import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';

import { CategoryTabsComponent } from '../../components/category-tabs/category-tabs.component';
import { FooterComponent } from '../../components/footer/footer.component';
import { HeroComponent } from '../../components/hero/hero.component';
import { NavbarComponent } from '../../components/navbar/navbar.component';
import { ProductGridComponent } from '../../components/product-grid/product-grid.component';
import { PromoStripComponent } from '../../components/promo-strip/promo-strip.component';
import { CategoryService } from '../../core/services/category.service';
import { ProductService } from '../../core/services/product.service';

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
  ],
  template: `
    <div id="site-shell" class="site">
      <app-navbar />
      <app-hero />
      <app-category-tabs
        [categories]="categories()"
        [selectedCategoryId]="selectedCategoryId()"
        (categorySelected)="onCategorySelected($event)"
      />
      <app-product-grid [products]="visibleProducts()" />
      <app-promo-strip />
      <app-footer />
    </div>
  `,
  styleUrl: './home.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePage {
  private readonly productService = inject(ProductService);
  private readonly categoryService = inject(CategoryService);

  readonly categories = this.categoryService.categories;
  readonly selectedCategoryId = signal(this.categoryService.defaultCategoryId());
  readonly visibleProducts = computed(() =>
    this.productService.productsByCategory(this.selectedCategoryId()),
  );

  onCategorySelected(categoryId: string): void {
    this.selectedCategoryId.set(categoryId);
  }
}
