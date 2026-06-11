import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-price-tag',
  standalone: true,
  imports: [CurrencyPipe],
  template: `
    <span class="price">{{ price() | currency: 'BRL' : 'symbol' : '1.2-2' : 'pt-BR' }}</span>
    <span class="unit">/ {{ unit() }}</span>
  `,
  styleUrl: './price-tag.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PriceTagComponent {
  readonly price = input.required<number>();
  readonly unit = input.required<string>();
}
