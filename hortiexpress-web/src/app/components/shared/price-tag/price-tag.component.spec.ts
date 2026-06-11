import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PriceTagComponent } from './price-tag.component';

registerLocaleData(localePt);

describe('PriceTagComponent', () => {
  let fixture: ComponentFixture<PriceTagComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PriceTagComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(PriceTagComponent);
  });

  it('renders the price formatted as BRL in pt-BR', () => {
    fixture.componentRef.setInput('price', 8.9);
    fixture.componentRef.setInput('unit', 'kg');
    fixture.detectChanges();

    const priceEl = fixture.nativeElement.querySelector('.price') as HTMLSpanElement;
    // pt-BR currency output uses a non-breaking space (U+00A0) between R$ and the number
    expect(priceEl.textContent).toMatch(/R\$[\s ]*8,90/);
  });

  it('renders the unit label', () => {
    fixture.componentRef.setInput('price', 8.9);
    fixture.componentRef.setInput('unit', 'kg');
    fixture.detectChanges();

    const unitEl = fixture.nativeElement.querySelector('.unit') as HTMLSpanElement;
    expect(unitEl.textContent).toContain('/ kg');
  });
});
