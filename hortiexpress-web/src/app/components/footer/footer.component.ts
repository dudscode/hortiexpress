import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [],
  template: `
    <div class="footer-bar">
      <div class="footer-logo">Horti<span>Express</span> © 2026</div>
      <div class="footer-links">
        <a>Sobre nós</a>
        <a>Contato</a>
        <a>Política de privacidade</a>
      </div>
      <div class="footer-social">
        <a aria-label="Instagram">Instagram</a>
        <span class="footer-social-sep" aria-hidden="true">·</span>
        <a aria-label="WhatsApp">WhatsApp</a>
        <span class="footer-social-sep" aria-hidden="true">·</span>
        <a aria-label="Facebook">Facebook</a>
      </div>
    </div>
  `,
  styleUrl: './footer.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FooterComponent {}
