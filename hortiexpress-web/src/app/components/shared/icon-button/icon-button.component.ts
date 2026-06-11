import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TablerIconsModule } from 'angular-tabler-icons';

@Component({
  selector: 'app-icon-button',
  standalone: true,
  imports: [TablerIconsModule],
  template: `
    <button
      type="button"
      class="icon-button"
      [attr.aria-label]="label()"
      [disabled]="disabled()"
      (click)="onClick()"
    >
      <i-tabler [name]="icon()"></i-tabler>
    </button>
  `,
  styleUrl: './icon-button.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IconButtonComponent {
  readonly icon = input.required<string>();
  readonly label = input.required<string>();
  readonly disabled = input<boolean>(false);

  readonly pressed = output<void>();

  onClick(): void {
    if (!this.disabled()) {
      this.pressed.emit();
    }
  }
}
