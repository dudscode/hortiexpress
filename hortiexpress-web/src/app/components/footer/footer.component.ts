import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TablerIconsModule } from 'angular-tabler-icons';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [TablerIconsModule],
  template: `
    <div class="footer-bar">
      <div class="footer-logo">Horti<span>Express</span> © 2026</div>
      <div class="footer-links">
        <a>Sobre nós</a>
        <a>Contato</a>
        <a>Política de privacidade</a>
      </div>
      <div class="footer-social">
        <i-tabler name="brand-instagram" aria-label="Instagram"></i-tabler>
        <i-tabler name="brand-whatsapp" aria-label="WhatsApp"></i-tabler>
        <i-tabler name="brand-facebook" aria-label="Facebook"></i-tabler>
      </div>
    </div>
  `,
  styleUrl: './footer.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FooterComponent {}
