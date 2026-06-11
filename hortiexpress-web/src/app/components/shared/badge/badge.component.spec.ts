import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BadgeComponent } from './badge.component';

describe('BadgeComponent', () => {
  let fixture: ComponentFixture<BadgeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BadgeComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BadgeComponent);
  });

  function badgeEl(): HTMLSpanElement {
    return fixture.nativeElement.querySelector('.badge') as HTMLSpanElement;
  }

  it('renders the label text', () => {
    fixture.componentRef.setInput('label', 'Oferta');
    fixture.componentRef.setInput('variant', 'oferta');
    fixture.detectChanges();

    expect(badgeEl().textContent).toContain('Oferta');
  });

  it('applies the oferta variant class', () => {
    fixture.componentRef.setInput('label', 'Oferta');
    fixture.componentRef.setInput('variant', 'oferta');
    fixture.detectChanges();

    expect(badgeEl().classList.contains('badge--oferta')).toBe(true);
    expect(badgeEl().classList.contains('badge--novidade')).toBe(false);
  });

  it('applies the novidade variant class', () => {
    fixture.componentRef.setInput('label', 'Novidade');
    fixture.componentRef.setInput('variant', 'novidade');
    fixture.detectChanges();

    expect(badgeEl().classList.contains('badge--novidade')).toBe(true);
    expect(badgeEl().classList.contains('badge--oferta')).toBe(false);
  });
});
