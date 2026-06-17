import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-promo-strip',
  standalone: true,
  imports: [],
  template: `
    <div class="promo-strip">
      <div class="promo-left">
        <div>
          <div class="promo-title">Frete grátis na primeira compra</div>
          <div class="promo-sub">Use o cupom abaixo e ganhe frete grátis independente do valor</div>
        </div>
      </div>
      <div class="promo-code">HORTI10</div>
    </div>
  `,
  styleUrl: './promo-strip.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PromoStripComponent {}
