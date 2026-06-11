import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TablerIconsModule } from 'angular-tabler-icons';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [TablerIconsModule],
  template: `
    <nav class="navbar">
      <div class="nav-logo">
        <div class="nav-logo-icon">
          <i-tabler name="leaf" aria-hidden="true"></i-tabler>
        </div>
        <div class="nav-logo-text">Horti<span>Express</span></div>
      </div>
      <div class="nav-right">
        <div class="nav-search">
          <i-tabler name="search" aria-hidden="true"></i-tabler>
          <input type="text" placeholder="Buscar produtos..." readonly />
        </div>
        <div class="nav-cart" aria-label="Carrinho">
          <i-tabler name="shopping-cart"></i-tabler>
          @if (cartItemCount() > 0) {
            <span class="cart-badge">{{ cartItemCount() }}</span>
          }
        </div>
        <div class="nav-user" aria-label="Conta">
          <i-tabler name="user" aria-hidden="true"></i-tabler>
        </div>
      </div>
    </nav>
  `,
  styleUrl: './navbar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NavbarComponent {
  readonly cartItemCount = input<number>(0);
}
