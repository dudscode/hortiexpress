import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { CartLineItemComponent } from '../../components/cart-line-item/cart-line-item.component';
import { FooterComponent } from '../../components/footer/footer.component';
import { NavbarComponent } from '../../components/navbar/navbar.component';
import { CartService } from '../../core/services/cart.service';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CurrencyPipe, RouterLink, NavbarComponent, FooterComponent, CartLineItemComponent],
  template: `
    <div class="site">
      <app-navbar [cartItemCount]="cartItemCount()" />
      <main class="cart">
        <h1 class="cart-title">Carrinho de compras</h1>
        @if (lines().length > 0) {
          <ul class="cart-lines">
            @for (line of lines(); track line.product.id) {
              <li class="cart-lines-item">
                <app-cart-line-item
                  [line]="line"
                  (increment)="onIncrement($event)"
                  (decrement)="onDecrement($event)"
                  (remove)="onRemove($event)"
                />
              </li>
            }
          </ul>
          <div class="cart-summary">
            <span class="cart-summary-label">Total do pedido</span>
            <span class="cart-summary-total">
              {{ totalPrice() | currency: 'BRL' : 'symbol' : '1.2-2' : 'pt-BR' }}
            </span>
          </div>
          <div class="cart-actions">
            <a class="cart-back" routerLink="/">Voltar ao catálogo</a>
            <a class="cart-checkout" routerLink="/checkout">Finalizar compra</a>
          </div>
        } @else {
          <div class="cart-empty">
            <p class="cart-empty-message">
              Seu carrinho está vazio. Adicione produtos do catálogo para continuar.
            </p>
            <a class="cart-back" routerLink="/">Voltar ao catálogo</a>
          </div>
        }
      </main>
      <app-footer />
    </div>
  `,
  styleUrl: './cart.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CartPage {
  private readonly cartService = inject(CartService);

  readonly lines = this.cartService.lines;
  readonly totalPrice = this.cartService.totalPrice;
  readonly cartItemCount = this.cartService.totalItemCount;

  onIncrement(productId: string): void {
    this.cartService.addItem(productId);
  }

  onDecrement(productId: string): void {
    this.cartService.decrementItem(productId);
  }

  onRemove(productId: string): void {
    this.cartService.removeItem(productId);
  }
}
