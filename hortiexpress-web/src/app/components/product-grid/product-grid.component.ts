import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TablerIconsModule } from 'angular-tabler-icons';

import { Product } from '../../core/models/product.model';
import { ProductCardComponent } from '../product-card/product-card.component';

@Component({
  selector: 'app-product-grid',
  standalone: true,
  imports: [TablerIconsModule, ProductCardComponent],
  template: `
    <section class="main">
      <div class="section-header">
        <span class="section-title">Destaques do dia</span>
        <span class="see-all">Ver todos <i-tabler name="arrow-right"></i-tabler></span>
      </div>
      @if (products().length === 0) {
        <p class="no-products">Nenhum produto encontrado nesta categoria.</p>
      } @else {
        <div class="products">
          @for (p of products(); track p.id) {
            <app-product-card
              [product]="p"
              (addToCart)="addToCart.emit($event)"
            ></app-product-card>
          }
        </div>
      }
    </section>
  `,
  styleUrl: './product-grid.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductGridComponent {
  readonly products = input.required<Product[]>();

  readonly addToCart = output<string>();
}
