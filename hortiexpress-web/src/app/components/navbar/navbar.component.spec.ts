import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TablerIconsProvider } from 'angular-tabler-icons';

import { APP_ICONS } from '../../core/icons';
import { NavbarComponent } from './navbar.component';

describe('NavbarComponent', () => {
  let fixture: ComponentFixture<NavbarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NavbarComponent],
      providers: [provideRouter([]), TablerIconsProvider.pick(APP_ICONS)],
    }).compileComponents();

    fixture = TestBed.createComponent(NavbarComponent);
  });

  function badgeEl(): HTMLElement | null {
    return fixture.nativeElement.querySelector('.cart-badge');
  }

  function searchInputEl(): HTMLInputElement {
    return fixture.nativeElement.querySelector('.nav-search input') as HTMLInputElement;
  }

  it('renders the logo text with the highlighted "Express" segment', () => {
    fixture.detectChanges();

    const logoText = fixture.nativeElement.querySelector('.nav-logo-text') as HTMLElement;
    expect(logoText.textContent).toBe('HortiExpress');
    expect(logoText.querySelector('span')?.textContent).toBe('Express');
  });

  it('renders an editable search field with the expected placeholder and aria-label', () => {
    fixture.detectChanges();

    const searchInput = searchInputEl();
    expect(searchInput).toBeTruthy();
    expect(searchInput.placeholder).toBe('Buscar produtos...');
    expect(searchInput.readOnly).toBe(false);
    expect(searchInput.getAttribute('aria-label')).toBe('Buscar produtos');
  });

  it('binds the search field value to the searchValue input (empty by default)', () => {
    fixture.detectChanges();
    expect(searchInputEl().value).toBe('');

    fixture.componentRef.setInput('searchValue', 'tomate');
    fixture.detectChanges();

    expect(searchInputEl().value).toBe('tomate');
  });

  it('emits searchChanged with the raw value on every input event', () => {
    fixture.detectChanges();
    const searchSpy = jest.fn();
    fixture.componentInstance.searchChanged.subscribe(searchSpy);
    const searchInput = searchInputEl();

    searchInput.value = 'a';
    searchInput.dispatchEvent(new Event('input'));
    searchInput.value = 'al';
    searchInput.dispatchEvent(new Event('input'));

    expect(searchSpy).toHaveBeenCalledTimes(2);
    expect(searchSpy).toHaveBeenNthCalledWith(1, 'a');
    expect(searchSpy).toHaveBeenNthCalledWith(2, 'al');
  });

  it('links the logo to the home route', () => {
    fixture.detectChanges();

    const logoLink = fixture.nativeElement.querySelector('a.nav-logo') as HTMLAnchorElement;
    expect(logoLink.getAttribute('href')).toBe('/');
  });

  it('links the cart control to /carrinho', () => {
    fixture.detectChanges();

    const cartLink = fixture.nativeElement.querySelector('a.nav-cart') as HTMLAnchorElement;
    expect(cartLink.getAttribute('href')).toBe('/carrinho');
  });

  it('links the account control to /perfil', () => {
    fixture.detectChanges();

    const userLink = fixture.nativeElement.querySelector('a.nav-user') as HTMLAnchorElement;
    expect(userLink.getAttribute('href')).toBe('/perfil');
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
