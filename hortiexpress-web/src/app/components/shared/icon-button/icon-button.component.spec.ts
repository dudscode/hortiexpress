import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TablerIconsProvider } from 'angular-tabler-icons';
import { IconPlus } from 'angular-tabler-icons/icons';

import { IconButtonComponent } from './icon-button.component';

describe('IconButtonComponent', () => {
  let fixture: ComponentFixture<IconButtonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IconButtonComponent],
      providers: [TablerIconsProvider.pick({ IconPlus })],
    }).compileComponents();

    fixture = TestBed.createComponent(IconButtonComponent);
    fixture.componentRef.setInput('icon', 'plus');
    fixture.componentRef.setInput('label', 'Adicionar');
  });

  function buttonEl(): HTMLButtonElement {
    return fixture.nativeElement.querySelector('button.icon-button') as HTMLButtonElement;
  }

  it('binds aria-label from the label input', () => {
    fixture.detectChanges();

    expect(buttonEl().getAttribute('aria-label')).toBe('Adicionar');
  });

  it('emits pressed once when clicked', () => {
    fixture.detectChanges();
    const pressedSpy = jest.fn();
    fixture.componentInstance.pressed.subscribe(pressedSpy);

    buttonEl().click();

    expect(pressedSpy).toHaveBeenCalledTimes(1);
  });

  it('does not emit pressed when disabled and sets the disabled attribute', () => {
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    const pressedSpy = jest.fn();
    fixture.componentInstance.pressed.subscribe(pressedSpy);

    buttonEl().click();

    expect(buttonEl().hasAttribute('disabled')).toBe(true);
    expect(pressedSpy).not.toHaveBeenCalled();
  });

  it('does not emit when onClick() is called directly while disabled', () => {
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    const pressedSpy = jest.fn();
    fixture.componentInstance.pressed.subscribe(pressedSpy);

    fixture.componentInstance.onClick();

    expect(pressedSpy).not.toHaveBeenCalled();
  });
});
