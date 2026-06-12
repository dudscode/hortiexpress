import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TablerIconsModule } from 'angular-tabler-icons';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, TablerIconsModule],
  template: `
    <nav class="navbar">
      <a class="nav-logo" routerLink="/">
        <div class="nav-logo-icon">
          <i-tabler name="leaf" aria-hidden="true"></i-tabler>
        </div>
        <div class="nav-logo-text">Horti<span>Express</span></div>
      </a>
      <div class="nav-right">
        <div class="nav-search">
          <i-tabler name="search" aria-hidden="true"></i-tabler>
          <input
            type="text"
            placeholder="Buscar produtos..."
            aria-label="Buscar produtos"
            [value]="searchValue()"
            (input)="onSearchInput($event)"
          />
        </div>
        <a class="nav-cart" routerLink="/carrinho" aria-label="Carrinho">
          <i-tabler name="shopping-cart"></i-tabler>
          @if (cartItemCount() > 0) {
            <span class="cart-badge">{{ cartItemCount() }}</span>
          }
        </a>
        <a class="nav-user" routerLink="/perfil" aria-label="Conta">
          <i-tabler name="user" aria-hidden="true"></i-tabler>
        </a>
      </div>
    </nav>
  `,
  styleUrl: './navbar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NavbarComponent {
  readonly cartItemCount = input<number>(0);
  readonly searchValue = input<string>('');

  readonly searchChanged = output<string>();

  onSearchInput(event: Event): void {
    this.searchChanged.emit((event.target as HTMLInputElement).value);
  }
}
