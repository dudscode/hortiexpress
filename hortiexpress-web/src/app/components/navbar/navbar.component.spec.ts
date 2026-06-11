import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TablerIconsProvider } from 'angular-tabler-icons';

import { APP_ICONS } from '../../core/icons';
import { NavbarComponent } from './navbar.component';

describe('NavbarComponent', () => {
  let fixture: ComponentFixture<NavbarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NavbarComponent],
      providers: [TablerIconsProvider.pick(APP_ICONS)],
    }).compileComponents();

    fixture = TestBed.createComponent(NavbarComponent);
  });

  function badgeEl(): HTMLElement | null {
    return fixture.nativeElement.querySelector('.cart-badge');
  }

  it('renders the logo text with the highlighted "Express" segment', () => {
    fixture.detectChanges();

    const logoText = fixture.nativeElement.querySelector('.nav-logo-text') as HTMLElement;
    expect(logoText.textContent).toBe('HortiExpress');
    expect(logoText.querySelector('span')?.textContent).toBe('Express');
  });

  it('renders the decorative search field with the expected placeholder', () => {
    fixture.detectChanges();

    const searchInput = fixture.nativeElement.querySelector(
      '.nav-search input',
    ) as HTMLInputElement;
    expect(searchInput).toBeTruthy();
    expect(searchInput.placeholder).toBe('Buscar produtos...');
    expect(searchInput.readOnly).toBe(true);
  });

  it('does not render the cart badge when cartItemCount is 0 (default)', () => {
    fixture.detectChanges();

    expect(badgeEl()).toBeNull();
  });

  it('renders the cart badge with the count when cartItemCount is greater than 0', () => {
    fixture.componentRef.setInput('cartItemCount', 3);
    fixture.detectChanges();

    expect(badgeEl()).not.toBeNull();
    expect(badgeEl()?.textContent?.trim()).toBe('3');
  });

  it('removes the badge from the DOM when the count returns to 0', () => {
    fixture.componentRef.setInput('cartItemCount', 3);
    fixture.detectChanges();
    expect(badgeEl()).not.toBeNull();

    fixture.componentRef.setInput('cartItemCount', 0);
    fixture.detectChanges();

    expect(badgeEl()).toBeNull();
  });
});
