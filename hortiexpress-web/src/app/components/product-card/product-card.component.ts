import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { Product, ProductBadge } from '../../core/models/product.model';
import { BadgeComponent, BadgeVariant } from '../shared/badge/badge.component';
import { IconButtonComponent } from '../shared/icon-button/icon-button.component';
import { PriceTagComponent } from '../shared/price-tag/price-tag.component';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [BadgeComponent, PriceTagComponent, IconButtonComponent],
  template: `
    <div class="pcard">
      @if (product().badge !== ProductBadge.NONE) {
        <app-badge [label]="badgeLabel" [variant]="badgeVariant"></app-badge>
      }
      <img class="pcard-image" [src]="product().imageUrl" [alt]="product().name" loading="lazy" />
      <div class="pcard-name">{{ product().name }}</div>
      <div class="pcard-unit">{{ product().unit }}</div>
      <div class="pcard-footer">
        <app-price-tag [price]="product().price" [unit]="product().unit"></app-price-tag>
        <app-icon-button
          icon="plus"
          [label]="'Adicionar ' + product().name"
          (pressed)="addToCart.emit(product().id)"
        ></app-icon-button>
      </div>
    </div>
  `,
  styleUrl: './product-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductCardComponent {
  readonly product = input.required<Product>();

  readonly addToCart = output<string>();

  protected readonly ProductBadge = ProductBadge;

  protected get badgeLabel(): string {
    return this.product().badge === ProductBadge.OFERTA ? 'Oferta' : 'Novidade';
  }

  protected get badgeVariant(): BadgeVariant {
    return this.product().badge === ProductBadge.OFERTA ? 'oferta' : 'novidade';
  }
}
