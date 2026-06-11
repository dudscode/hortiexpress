import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TablerIconsModule } from 'angular-tabler-icons';

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [TablerIconsModule],
  template: `
    <section class="hero">
      <div class="hero-left">
        <div class="hero-tag">
          <i-tabler name="truck" aria-hidden="true"></i-tabler>
          Entrega em até 2h
        </div>
        <h1 class="hero-title">Fresquinho direto do produtor para sua mesa</h1>
        <p class="hero-sub">
          Frutas, legumes e verduras selecionados todos os dias. Frete grátis acima de R$50.
        </p>
        <div class="hero-btns">
          <button type="button" class="btn-white">Ver produtos</button>
          <button type="button" class="btn-outline">Nossas ofertas</button>
        </div>
      </div>
      <div class="hero-right">
        <div class="hero-card">
          <img class="hero-card-image" src="assets/products/abacate.jpg" alt="Abacate" />
          <div class="hero-card-name">Abacate</div>
          <div class="hero-card-price">R$ 4,90</div>
        </div>
        <div class="hero-card">
          <img class="hero-card-image" src="assets/products/morango.jpg" alt="Morango" />
          <div class="hero-card-name">Morango</div>
          <div class="hero-card-price">R$ 8,90</div>
        </div>
        <div class="hero-card">
          <img class="hero-card-image" src="assets/products/brocolis.jpg" alt="Brócolis" />
          <div class="hero-card-name">Brócolis</div>
          <div class="hero-card-price">R$ 4,99</div>
        </div>
      </div>
    </section>
  `,
  styleUrl: './hero.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeroComponent {}
