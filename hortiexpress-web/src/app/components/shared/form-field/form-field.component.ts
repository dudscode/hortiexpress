import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-form-field',
  standalone: true,
  template: `
    <div class="form-field">
      <label class="form-field-label">{{ label() }}</label>
      <ng-content></ng-content>
      @if (error() !== null) {
        <span class="form-field-error" role="alert">{{ error() }}</span>
      }
    </div>
  `,
  styleUrl: './form-field.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormFieldComponent {
  readonly label = input.required<string>();
  readonly error = input<string | null>(null);
}
