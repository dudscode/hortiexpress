import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { FooterComponent } from '../../components/footer/footer.component';
import { NavbarComponent } from '../../components/navbar/navbar.component';
import { FormFieldComponent } from '../../components/shared/form-field/form-field.component';
import { SaleRecord } from '../../core/models/sale-record.model';
import { CartService } from '../../core/services/cart.service';
import { CsvColumn, CsvExportService } from '../../core/services/csv-export.service';
import { BrandingHeader, ExcelExportService } from '../../core/services/excel-export.service';
import { ProfileService } from '../../core/services/profile.service';
import { SalesHistoryService } from '../../core/services/sales-history.service';

/** Accepts "(DD) DDDDD-DDDD", "(DD) DDDD-DDDD" or 10–11 plain digits (FR-019). */
const PHONE_PATTERN = /^(\(\d{2}\) \d{4,5}-\d{4}|\d{10,11})$/;

/** CEP with optional hyphen: "01310-100" or "01310100" (FR-019). */
const CEP_PATTERN = /^\d{5}-?\d{3}$/;

/** Logo da Horti Express usado no cabeçalho do .xlsx exportado (asset local, mantém proporção 438x258). */
const SALES_HISTORY_BRANDING: BrandingHeader = {
  title: 'MINHAS VENDINHAS',
  logoAssetPath: 'assets/products/logo.jpg',
  logoExtension: 'jpeg',
  logoWidth: 160,
  logoHeight: 94,
};

const ERROR_MESSAGES: Record<string, Record<string, string>> = {
  fullName: {
    required: 'Informe o nome completo.',
    minlength: 'O nome deve ter pelo menos 3 caracteres.',
  },
  email: {
    required: 'Informe o e-mail.',
    email: 'E-mail inválido. Use o formato nome@dominio.com.',
  },
  phone: {
    required: 'Informe o telefone.',
    pattern: 'Telefone inválido. Use o formato (11) 98765-4321.',
  },
  street: {
    required: 'Informe o endereço.',
  },
  city: {
    required: 'Informe a cidade.',
  },
  zipCode: {
    required: 'Informe o CEP.',
    pattern: 'CEP inválido. Use o formato 01310-100.',
  },
};

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    NavbarComponent,
    FooterComponent,
    FormFieldComponent,
    CurrencyPipe,
    DatePipe,
  ],
  template: `
    <div class="site">
      <app-navbar [cartItemCount]="cartItemCount()" />
      <main class="profile">
        <h1 class="profile-title">Meu perfil</h1>
        <p class="profile-subtitle">
          Mantenha seus dados de contato e entrega atualizados. Eles são usados na finalização
          da compra.
        </p>

        <section class="profile-section">
          <form class="profile-form" [formGroup]="form" (ngSubmit)="onSubmit()">
            <app-form-field label="Nome completo" [error]="errorFor('fullName')">
              <input
                class="profile-input"
                type="text"
                formControlName="fullName"
                autocomplete="name"
                aria-label="Nome completo"
              />
            </app-form-field>

            <div class="profile-row">
              <app-form-field label="E-mail" [error]="errorFor('email')">
                <input
                  class="profile-input"
                  type="email"
                  formControlName="email"
                  autocomplete="email"
                  aria-label="E-mail"
                />
              </app-form-field>
              <app-form-field label="Telefone" [error]="errorFor('phone')">
                <input
                  class="profile-input"
                  type="tel"
                  formControlName="phone"
                  autocomplete="tel-national"
                  placeholder="(11) 98765-4321"
                  aria-label="Telefone"
                />
              </app-form-field>
            </div>

            <app-form-field label="Endereço" [error]="errorFor('street')">
              <input
                class="profile-input"
                type="text"
                formControlName="street"
                autocomplete="street-address"
                aria-label="Endereço"
              />
            </app-form-field>

            <div class="profile-row">
              <app-form-field label="Cidade" [error]="errorFor('city')">
                <input
                  class="profile-input"
                  type="text"
                  formControlName="city"
                  autocomplete="address-level2"
                  aria-label="Cidade"
                />
              </app-form-field>
              <app-form-field label="CEP" [error]="errorFor('zipCode')">
                <input
                  class="profile-input"
                  type="text"
                  formControlName="zipCode"
                  autocomplete="postal-code"
                  placeholder="01310-100"
                  aria-label="CEP"
                />
              </app-form-field>
            </div>

            <div class="profile-actions">
              @if (saved()) {
                <p class="profile-saved" role="status">Dados atualizados</p>
              }
              <button class="profile-save" type="submit">Salvar alterações</button>
            </div>
          </form>
        </section>

        <section class="sales-history">
          <div class="sales-history-header">
            <h2>Minhas vendas</h2>
            <div class="sales-history-actions">
              <button
                class="sales-history-export"
                type="button"
                (click)="exportSalesHistoryToCsv()"
              >
                Exportar CSV
              </button>
              <button
                class="sales-history-export"
                type="button"
                (click)="exportSalesHistoryToExcel()"
              >
                Exportar Excel
              </button>
            </div>
          </div>
          <div class="sales-history-scroll">
            <table>
              <thead>
                <tr>
                  <th>Produto</th>
                  <th>Quantidade</th>
                  <th>Preço unitário</th>
                  <th>Total</th>
                  <th>Data da venda</th>
                </tr>
              </thead>
              <tbody>
                @for (record of salesRecords(); track record.id) {
                  <tr>
                    <td>{{ record.productName }}</td>
                    <td>{{ record.quantity }}</td>
                    <td>{{ record.unitPrice | currency: 'BRL' : 'symbol' : '1.2-2' : 'pt-BR' }}</td>
                    <td>{{ record.total | currency: 'BRL' : 'symbol' : '1.2-2' : 'pt-BR' }}</td>
                    <td>{{ record.soldAt | date: 'dd/MM/yyyy' }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </section>
      </main>
      <app-footer />
    </div>
  `,
  styleUrl: './profile.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfilePage {
  private readonly profileService = inject(ProfileService);
  private readonly cartService = inject(CartService);
  private readonly salesHistoryService = inject(SalesHistoryService);
  private readonly csvExportService = inject(CsvExportService);
  private readonly excelExportService = inject(ExcelExportService);
  private readonly fb = inject(NonNullableFormBuilder);

  /** Colunas exportadas em "Minhas vendas" — somente campos exibidos na tabela. */
  private readonly salesHistoryColumns: CsvColumn<SaleRecord>[] = [
    { header: 'Produto', value: (record) => record.productName },
    { header: 'Quantidade', value: (record) => record.quantity },
    { header: 'Preço unitário', value: (record) => record.unitPrice },
    { header: 'Total', value: (record) => record.total },
    { header: 'Data da venda', value: (record) => record.soldAt },
  ];

  readonly cartItemCount = this.cartService.totalItemCount;

  /** 60 mocked sale records shown in the "Minhas vendas" table (FR-004). */
  readonly salesRecords = this.salesHistoryService.records;

  private readonly savedState = signal(false);

  /** Success feedback flag; shown after a valid save, hidden on the next edit. */
  readonly saved = this.savedState.asReadonly();

  /** Form pre-filled with the current customer data (FR-019, US4 scenario 1). */
  readonly form = this.fb.group({
    fullName: [
      this.profileService.profile().fullName,
      [Validators.required, Validators.minLength(3)],
    ],
    email: [this.profileService.profile().email, [Validators.required, Validators.email]],
    phone: [
      this.profileService.profile().phone,
      [Validators.required, Validators.pattern(PHONE_PATTERN)],
    ],
    street: [this.profileService.profile().street, [Validators.required]],
    city: [this.profileService.profile().city, [Validators.required]],
    zipCode: [
      this.profileService.profile().zipCode,
      [Validators.required, Validators.pattern(CEP_PATTERN)],
    ],
  });

  constructor() {
    // Editing any field after a save hides the success feedback again.
    this.form.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.savedState.set(false));
  }

  /** pt-BR message for the control's first error, only after it was touched. */
  errorFor(controlName: string): string | null {
    const control = this.form.get(controlName);
    if (control === null || !control.touched || control.errors === null) {
      return null;
    }
    return ERROR_MESSAGES[controlName][Object.keys(control.errors)[0]];
  }

  /** Valid form: persists the profile and confirms; invalid: flags every field (FR-019). */
  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.profileService.updateProfile(this.form.getRawValue());
    this.savedState.set(true);
  }

  /** Baixa "Minhas vendas" como CSV usando os dados já carregados (sem nova requisição). */
  exportSalesHistoryToCsv(): void {
    this.csvExportService.exportData(
      this.salesRecords(),
      this.salesHistoryColumns,
      'minhas-vendas.csv',
    );
  }

  /** Baixa "Minhas vendas" como .xlsx com logo e título no cabeçalho (sem nova requisição de dados). */
  exportSalesHistoryToExcel(): void {
    void this.excelExportService.exportDataWithBranding(
      this.salesRecords(),
      this.salesHistoryColumns,
      SALES_HISTORY_BRANDING,
      'minhas-vendas.xlsx',
    );
  }
}
