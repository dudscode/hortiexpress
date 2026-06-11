import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TablerIconsProvider } from 'angular-tabler-icons';

import { APP_ICONS } from '../../core/icons';
import { PromoStripComponent } from './promo-strip.component';

describe('PromoStripComponent', () => {
  let fixture: ComponentFixture<PromoStripComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PromoStripComponent],
      providers: [TablerIconsProvider.pick(APP_ICONS)],
    }).compileComponents();

    fixture = TestBed.createComponent(PromoStripComponent);
    fixture.detectChanges();
  });

  function query(selector: string): HTMLElement | null {
    return fixture.nativeElement.querySelector(selector);
  }

  it('renders the promo title', () => {
    expect(query('.promo-title')?.textContent).toBe('Frete grátis na primeira compra');
  });

  it('renders the promo subtitle', () => {
    expect(query('.promo-sub')?.textContent).toBe(
      'Use o cupom abaixo e ganhe frete grátis independente do valor',
    );
  });

  it('renders the HORTI10 coupon code', () => {
    expect(query('.promo-code')?.textContent).toBe('HORTI10');
  });
});
