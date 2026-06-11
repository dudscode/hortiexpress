import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type BadgeVariant = 'oferta' | 'novidade';

@Component({
  selector: 'app-badge',
  standalone: true,
  template: `
    <span
      class="badge"
      [class.badge--oferta]="variant() === 'oferta'"
      [class.badge--novidade]="variant() === 'novidade'"
      >{{ label() }}</span
    >
  `,
  styleUrl: './badge.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BadgeComponent {
  readonly label = input.required<string>();
  readonly variant = input.required<BadgeVariant>();
}
