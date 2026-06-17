import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TablerIconsProvider } from 'angular-tabler-icons';

import { routes } from '../../app.routes';
import { APP_ICONS } from '../../core/icons';
import { CartService } from '../../core/services/cart.service';
import { ProfileService } from '../../core/services/profile.service';
import { ProfilePage } from './profile.page';

registerLocaleData(localePt);

describe('ProfilePage', () => {
  let fixture: ComponentFixture<ProfilePage>;
  let component: ProfilePage;
  let profileService: ProfileService;
  let cartService: CartService;
  let updateProfileSpy: jest.SpyInstance;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProfilePage],
      providers: [provideRouter([]), TablerIconsProvider.pick(APP_ICONS)],
    }).compileComponents();

    profileService = TestBed.inject(ProfileService);
    cartService = TestBed.inject(CartService);
    updateProfileSpy = jest.spyOn(profileService, 'updateProfile');

    fixture = TestBed.createComponent(ProfilePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  function el(): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  function input(ariaLabel: string): HTMLInputElement {
    return el().querySelector(`input[aria-label="${ariaLabel}"]`) as HTMLInputElement;
  }

  function setInput(ariaLabel: string, value: string): void {
    const control = input(ariaLabel);
    control.value = value;
    control.dispatchEvent(new Event('input'));
    control.dispatchEvent(new Event('blur'));
    fixture.detectChanges();
  }

  function submitForm(): void {
    (el().querySelector('form.profile-form') as HTMLFormElement).dispatchEvent(
      new Event('submit'),
    );
    fixture.detectChanges();
  }

  function errorMessages(): string[] {
    return Array.from(el().querySelectorAll('.form-field-error')).map(
      (error) => error.textContent?.trim() ?? '',
    );
  }

  function savedFeedback(): HTMLElement | null {
    return el().querySelector('.profile-saved');
  }

  describe('routing', () => {
    it('is lazily loaded by the /perfil route', async () => {
      const route = routes.find((candidate) => candidate.path === 'perfil');

      expect(route).toBeDefined();
      await expect(route?.loadComponent?.()).resolves.toBe(ProfilePage);
    });

    it('keeps every other lazy route loadable', async () => {
      const lazyRoutes = routes.filter(
        (candidate) => candidate.loadComponent !== undefined && candidate.path !== 'perfil',
      );

      expect(lazyRoutes.length).toBe(2);
      for (const route of lazyRoutes) {
        await expect(route.loadComponent?.()).resolves.toBeDefined();
      }
    });
  });

  describe('layout', () => {
    it('composes the navbar and footer around the main content', () => {
      expect(el().querySelector('app-navbar')).toBeTruthy();
      expect(el().querySelector('main.profile')).toBeTruthy();
      expect(el().querySelector('app-footer')).toBeTruthy();
    });

    it('binds the cart item count to the navbar badge', () => {
      expect(el().querySelector('.cart-badge')).toBeNull();

      cartService.addItem('morango');
      cartService.addItem('morango');
      fixture.detectChanges();

      expect(el().querySelector('.cart-badge')?.textContent?.trim()).toBe('2');
    });
  });

  describe('initialization (US4 scenario 1)', () => {
    it('pre-fills every field with the current profile data', () => {
      const profile = profileService.profile();

      expect(input('Nome completo').value).toBe(profile.fullName);
      expect(input('E-mail').value).toBe(profile.email);
      expect(input('Telefone').value).toBe(profile.phone);
      expect(input('Endereço').value).toBe(profile.street);
      expect(input('Cidade').value).toBe(profile.city);
      expect(input('CEP').value).toBe(profile.zipCode);
    });

    it('starts valid, untouched and without success feedback or error messages', () => {
      expect(component.form.valid).toBe(true);
      expect(component.saved()).toBe(false);
      expect(savedFeedback()).toBeNull();
      expect(errorMessages()).toEqual([]);
    });
  });

  describe('field validation (FR-019)', () => {
    it('requires the full name', () => {
      setInput('Nome completo', '');

      expect(errorMessages()).toEqual(['Informe o nome completo.']);
    });

    it('rejects a full name shorter than 3 characters', () => {
      setInput('Nome completo', 'Jo');

      expect(errorMessages()).toEqual(['O nome deve ter pelo menos 3 caracteres.']);
    });

    it('accepts a full name with at least 3 characters', () => {
      setInput('Nome completo', 'Ana');

      expect(component.errorFor('fullName')).toBeNull();
      expect(errorMessages()).toEqual([]);
    });

    it('requires the e-mail', () => {
      setInput('E-mail', '');

      expect(errorMessages()).toEqual(['Informe o e-mail.']);
    });

    it('rejects an e-mail with an invalid format', () => {
      setInput('E-mail', 'maria.oliveira');

      expect(errorMessages()).toEqual(['E-mail inválido. Use o formato nome@dominio.com.']);
    });

    it('accepts a well-formed e-mail', () => {
      setInput('E-mail', 'ana.souza@example.com');

      expect(component.errorFor('email')).toBeNull();
    });

    it('requires the phone', () => {
      setInput('Telefone', '');

      expect(errorMessages()).toEqual(['Informe o telefone.']);
    });

    it('rejects a phone outside the accepted formats', () => {
      setInput('Telefone', '12345');

      expect(errorMessages()).toEqual(['Telefone inválido. Use o formato (11) 98765-4321.']);
    });

    it.each(['(11) 98765-4321', '(11) 8765-4321', '11987654321', '1187654321'])(
      'accepts the phone format "%s"',
      (phone) => {
        setInput('Telefone', phone);

        expect(component.errorFor('phone')).toBeNull();
      },
    );

    it('requires the street address', () => {
      setInput('Endereço', '');

      expect(errorMessages()).toEqual(['Informe o endereço.']);
    });

    it('accepts a non-empty street address', () => {
      setInput('Endereço', 'Rua das Laranjeiras, 45');

      expect(component.errorFor('street')).toBeNull();
    });

    it('requires the city', () => {
      setInput('Cidade', '');

      expect(errorMessages()).toEqual(['Informe a cidade.']);
    });

    it('accepts a non-empty city', () => {
      setInput('Cidade', 'Campinas');

      expect(component.errorFor('city')).toBeNull();
    });

    it('requires the zip code', () => {
      setInput('CEP', '');

      expect(errorMessages()).toEqual(['Informe o CEP.']);
    });

    it('rejects a zip code that does not match the CEP format', () => {
      setInput('CEP', '1310-100');

      expect(errorMessages()).toEqual(['CEP inválido. Use o formato 01310-100.']);
    });

    it.each(['01310-100', '01310100'])('accepts the CEP format "%s"', (zipCode) => {
      setInput('CEP', zipCode);

      expect(component.errorFor('zipCode')).toBeNull();
    });

    it('shows no message for an invalid field while it is untouched', () => {
      component.form.controls.email.setValue('invalido');
      fixture.detectChanges();

      expect(component.errorFor('email')).toBeNull();
      expect(errorMessages()).toEqual([]);
    });

    it('returns null for an unknown control name', () => {
      expect(component.errorFor('inexistente')).toBeNull();
    });
  });

  describe('sales history (US1)', () => {
    function salesSection(): HTMLElement | null {
      return el().querySelector('section.sales-history');
    }

    function headerCells(): string[] {
      return Array.from(el().querySelectorAll('.sales-history thead th')).map(
        (cell) => cell.textContent?.trim() ?? '',
      );
    }

    function rows(): NodeListOf<HTMLTableRowElement> {
      return el().querySelectorAll('.sales-history tbody tr');
    }

    it('renders the "Minhas vendas" section', () => {
      expect(salesSection()).toBeTruthy();
      expect(salesSection()?.querySelector('h2')?.textContent?.trim()).toBe('Minhas vendas');
    });

    it('renders the expected column headers', () => {
      expect(headerCells()).toEqual([
        'Produto',
        'Quantidade',
        'Preço unitário',
        'Total',
        'Data da venda',
      ]);
    });

    it('renders exactly 60 sale rows sourced from SalesHistoryService', () => {
      expect(rows().length).toBe(60);
      expect(rows().length).toBe(component.salesRecords().length);
    });

    it('renders each row with five formatted cells', () => {
      const firstRow = rows()[0];
      const cells = firstRow.querySelectorAll('td');
      const record = component.salesRecords()[0];

      expect(cells.length).toBe(5);
      expect(cells[0].textContent?.trim()).toBe(record.productName);
      expect(cells[1].textContent?.trim()).toBe(String(record.quantity));
    });
  });

  describe('saving (US4 scenarios 2 and 3)', () => {
    it('updates the profile with the form value and confirms with "Dados atualizados"', () => {
      setInput('Nome completo', 'Ana Souza');
      setInput('E-mail', 'ana.souza@example.com');

      submitForm();

      expect(updateProfileSpy).toHaveBeenCalledTimes(1);
      expect(updateProfileSpy).toHaveBeenCalledWith({
        fullName: 'Ana Souza',
        email: 'ana.souza@example.com',
        phone: '(11) 98765-4321',
        street: 'Avenida Paulista, 1578',
        city: 'São Paulo',
        zipCode: '01310-100',
      });
      expect(profileService.profile().fullName).toBe('Ana Souza');
      expect(savedFeedback()?.textContent?.trim()).toBe('Dados atualizados');
      expect(savedFeedback()?.getAttribute('role')).toBe('status');
    });

    it('marks every control as touched and saves nothing when invalid', () => {
      setInput('E-mail', 'invalido');
      component.form.markAsUntouched();
      fixture.detectChanges();

      submitForm();

      expect(component.form.controls.fullName.touched).toBe(true);
      expect(component.form.controls.email.touched).toBe(true);
      expect(component.form.controls.phone.touched).toBe(true);
      expect(component.form.controls.street.touched).toBe(true);
      expect(component.form.controls.city.touched).toBe(true);
      expect(component.form.controls.zipCode.touched).toBe(true);
      expect(updateProfileSpy).not.toHaveBeenCalled();
      expect(savedFeedback()).toBeNull();
      expect(errorMessages()).toContain('E-mail inválido. Use o formato nome@dominio.com.');
      expect(profileService.profile().email).toBe('maria.oliveira@example.com');
    });

    it('hides the success feedback as soon as a field is edited after saving', () => {
      submitForm();
      expect(savedFeedback()).toBeTruthy();

      setInput('Cidade', 'Campinas');

      expect(component.saved()).toBe(false);
      expect(savedFeedback()).toBeNull();
    });
  });
});
