import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormFieldComponent } from './form-field.component';

@Component({
  standalone: true,
  imports: [FormFieldComponent],
  template: `
    <app-form-field [label]="'Nome completo'" [error]="error()">
      <input id="projected-control" type="text" />
    </app-form-field>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class HostComponent {
  readonly error = signal<string | null>(null);
}

describe('FormFieldComponent', () => {
  let fixture: ComponentFixture<HostComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(HostComponent);
  });

  function errorEl(): HTMLElement | null {
    return fixture.nativeElement.querySelector('.form-field-error');
  }

  it('renders the label text', () => {
    fixture.detectChanges();

    const label = fixture.nativeElement.querySelector('.form-field-label') as HTMLLabelElement;
    expect(label.textContent).toBe('Nome completo');
  });

  it('projects the form control content', () => {
    fixture.detectChanges();

    const control = fixture.nativeElement.querySelector(
      '.form-field #projected-control',
    ) as HTMLInputElement;
    expect(control).toBeTruthy();
  });

  it('does not render the error message when error is null', () => {
    fixture.detectChanges();

    expect(errorEl()).toBeNull();
  });

  it('renders the error message with role="alert" when error is set', () => {
    fixture.componentInstance.error.set('Campo obrigatório');
    fixture.detectChanges();

    expect(errorEl()).not.toBeNull();
    expect(errorEl()?.getAttribute('role')).toBe('alert');
    expect(errorEl()?.textContent).toBe('Campo obrigatório');
  });

  it('removes the error message when error returns to null', () => {
    fixture.componentInstance.error.set('Campo obrigatório');
    fixture.detectChanges();
    expect(errorEl()).not.toBeNull();

    fixture.componentInstance.error.set(null);
    fixture.detectChanges();

    expect(errorEl()).toBeNull();
  });
});
