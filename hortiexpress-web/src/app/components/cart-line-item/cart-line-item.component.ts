import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { CartLine } from '../../core/models/cart-line.model';

@Component({
  selector: 'app-cart-line-item',
  standalone: true,
  imports: [CurrencyPipe],
  template: `
    <div class="cline">
      <img
        class="cline-image"
        [src]="line().product.imageUrl"
        [alt]="line().product.name"
        loading="lazy"
      />
      <div class="cline-info">
        <div class="cline-name">{{ line().product.name }}</div>
        <div class="cline-unit">{{ line().product.unit }}</div>
        <div class="cline-price">
          {{ line().product.price | currency: 'BRL' : 'symbol' : '1.2-2' : 'pt-BR' }}
        </div>
      </div>
      <div class="cline-quantity">
        <button
          type="button"
          class="cline-decrement"
          [attr.aria-label]="'Diminuir quantidade de ' + line().product.name"
          (click)="decrement.emit(line().product.id)"
        >
          −
        </button>
        <span class="cline-quantity-value">{{ line().quantity }}</span>
        <button
          type="button"
          class="cline-increment"
          [attr.aria-label]="'Aumentar quantidade de ' + line().product.name"
          (click)="increment.emit(line().product.id)"
        >
          +
        </button>
      </div>
      <div class="cline-subtotal">
        {{ line().lineTotal | currency: 'BRL' : 'symbol' : '1.2-2' : 'pt-BR' }}
      </div>
      <button
        type="button"
        class="cline-remove"
        [attr.aria-label]="'Remover ' + line().product.name"
        (click)="remove.emit(line().product.id)"
      >
        Remover
      </button>
    </div>
  `,
  styleUrl: './cart-line-item.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CartLineItemComponent {
  readonly line = input.required<CartLine>();

  readonly increment = output<string>();
  readonly decrement = output<string>();
  readonly remove = output<string>();
}
