import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { FooterComponent } from '../../components/footer/footer.component';
import { NavbarComponent } from '../../components/navbar/navbar.component';
import { FormFieldComponent } from '../../components/shared/form-field/form-field.component';
import { CheckoutState } from '../../core/models/checkout-state.model';
import { PaymentDetails, PaymentMethod } from '../../core/models/order.model';
import { CartService } from '../../core/services/cart.service';
import { CheckoutService } from '../../core/services/checkout.service';
import { ProfileService } from '../../core/services/profile.service';

/** 16 digits after stripping spaces; empty values are left to `required`. */
export function cardNumberValidator(control: AbstractControl): ValidationErrors | null {
  const digits = String(control.value).replace(/\s/g, '');
  if (digits === '') {
    return null;
  }
  return /^\d{16}$/.test(digits) ? null : { cardNumber: true };
}

const CARD_EXPIRY_PATTERN = /^(0[1-9]|1[0-2])\/\d{2}$/;
const CARD_CVV_PATTERN = /^\d{3,4}$/;

const CARD_CONTROL_NAMES = ['cardNumber', 'cardHolder', 'cardExpiry', 'cardCvv'] as const;
type CardControlName = (typeof CARD_CONTROL_NAMES)[number];

const CARD_VALIDATORS: Record<CardControlName, ValidatorFn[]> = {
  cardNumber: [Validators.required, cardNumberValidator],
  cardHolder: [Validators.required],
  cardExpiry: [Validators.required, Validators.pattern(CARD_EXPIRY_PATTERN)],
  cardCvv: [Validators.required, Validators.pattern(CARD_CVV_PATTERN)],
};

const ERROR_MESSAGES: Record<string, Record<string, string>> = {
  cardNumber: {
    required: 'Informe o número do cartão.',
    cardNumber: 'O número do cartão deve ter 16 dígitos.',
  },
  cardHolder: {
    required: 'Informe o nome do titular.',
  },
  cardExpiry: {
    required: 'Informe a validade do cartão.',
    pattern: 'Validade inválida. Use o formato MM/AA.',
  },
  cardCvv: {
    required: 'Informe o código de segurança.',
    pattern: 'O código de segurança deve ter 3 ou 4 dígitos.',
  },
};

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [
    CurrencyPipe,
    ReactiveFormsModule,
    RouterLink,
    NavbarComponent,
    FooterComponent,
    FormFieldComponent,
  ],
  template: `
    <div class="site">
      <app-navbar [cartItemCount]="cartItemCount()" />
      <main class="checkout">
        @if (state() === CheckoutState.SUCCESS && lastOrder(); as order) {
          <section class="checkout-success">
            <h1 class="checkout-title">Pedido confirmado</h1>
            <p class="checkout-success-message">
              Pagamento aprovado. Obrigado pela sua compra.
            </p>
            <dl class="checkout-success-data">
              <div class="checkout-success-row">
                <dt>Número do pedido</dt>
                <dd class="checkout-success-id">{{ order.id }}</dd>
              </div>
              <div class="checkout-success-row">
                <dt>Total pago</dt>
                <dd class="checkout-success-total">
                  {{ order.total | currency: 'BRL' : 'symbol' : '1.2-2' : 'pt-BR' }}
                </dd>
              </div>
            </dl>
            <button class="checkout-primary" type="button" (click)="onBackToStore()">
              Voltar à loja
            </button>
          </section>
        } @else if (lines().length === 0) {
          <div class="checkout-empty">
            <p class="checkout-empty-message">
              Seu carrinho está vazio. Adicione produtos do catálogo para finalizar uma compra.
            </p>
            <a class="checkout-back" routerLink="/">Voltar ao catálogo</a>
          </div>
        } @else {
          <h1 class="checkout-title">Finalizar compra</h1>

          <section class="checkout-section checkout-summary">
            <h2 class="checkout-section-title">Resumo do pedido</h2>
            <ul class="checkout-summary-lines">
              @for (line of lines(); track line.product.id) {
                <li class="checkout-summary-line">
                  <span class="checkout-summary-name">{{ line.product.name }}</span>
                  <span class="checkout-summary-quantity">{{ line.quantity }}x</span>
                  <span class="checkout-summary-line-total">
                    {{ line.lineTotal | currency: 'BRL' : 'symbol' : '1.2-2' : 'pt-BR' }}
                  </span>
                </li>
              }
            </ul>
            <div class="checkout-summary-total-row">
              <span>Total do pedido</span>
              <span class="checkout-summary-total">
                {{ totalPrice() | currency: 'BRL' : 'symbol' : '1.2-2' : 'pt-BR' }}
              </span>
            </div>
          </section>

          <section class="checkout-section checkout-delivery">
            <h2 class="checkout-section-title">Entrega</h2>
            <dl class="checkout-delivery-data">
              <div class="checkout-delivery-row">
                <dt>Nome</dt>
                <dd class="checkout-delivery-name">{{ profile().fullName }}</dd>
              </div>
              <div class="checkout-delivery-row">
                <dt>E-mail</dt>
                <dd>{{ profile().email }}</dd>
              </div>
              <div class="checkout-delivery-row">
                <dt>Telefone</dt>
                <dd>{{ profile().phone }}</dd>
              </div>
              <div class="checkout-delivery-row">
                <dt>Endereço</dt>
                <dd>{{ profile().street }}</dd>
              </div>
              <div class="checkout-delivery-row">
                <dt>Cidade</dt>
                <dd>{{ profile().city }}</dd>
              </div>
              <div class="checkout-delivery-row">
                <dt>CEP</dt>
                <dd>{{ profile().zipCode }}</dd>
              </div>
            </dl>
            <a class="checkout-edit-profile" routerLink="/perfil">Editar perfil</a>
          </section>

          <section class="checkout-section checkout-payment">
            <h2 class="checkout-section-title">Pagamento</h2>
            <form class="checkout-form" [formGroup]="paymentForm" (ngSubmit)="onConfirm()">
              <div class="checkout-methods" role="radiogroup" aria-label="Forma de pagamento">
                <label class="checkout-method">
                  <input
                    type="radio"
                    formControlName="method"
                    [value]="PaymentMethod.PIX"
                    (change)="onMethodChange(PaymentMethod.PIX)"
                  />
                  <span>Pix</span>
                </label>
                <label class="checkout-method">
                  <input
                    type="radio"
                    formControlName="method"
                    [value]="PaymentMethod.CARTAO"
                    (change)="onMethodChange(PaymentMethod.CARTAO)"
                  />
                  <span>Cartão de crédito</span>
                </label>
              </div>

              @if (paymentForm.controls.method.value === PaymentMethod.CARTAO) {
                <div class="checkout-card-fields">
                  <app-form-field label="Número do cartão" [error]="errorFor('cardNumber')">
                    <input
                      class="checkout-input"
                      type="text"
                      formControlName="cardNumber"
                      autocomplete="cc-number"
                      placeholder="0000 0000 0000 0000"
                      aria-label="Número do cartão"
                    />
                  </app-form-field>
                  <app-form-field label="Nome do titular" [error]="errorFor('cardHolder')">
                    <input
                      class="checkout-input"
                      type="text"
                      formControlName="cardHolder"
                      autocomplete="cc-name"
                      placeholder="Como impresso no cartão"
                      aria-label="Nome do titular"
                    />
                  </app-form-field>
                  <div class="checkout-card-row">
                    <app-form-field label="Validade" [error]="errorFor('cardExpiry')">
                      <input
                        class="checkout-input"
                        type="text"
                        formControlName="cardExpiry"
                        autocomplete="cc-exp"
                        placeholder="MM/AA"
                        aria-label="Validade"
                      />
                    </app-form-field>
                    <app-form-field label="CVV" [error]="errorFor('cardCvv')">
                      <input
                        class="checkout-input"
                        type="text"
                        formControlName="cardCvv"
                        autocomplete="cc-csc"
                        placeholder="000"
                        aria-label="CVV"
                      />
                    </app-form-field>
                  </div>
                </div>
              }

              @if (state() === CheckoutState.ERROR) {
                <div class="checkout-error" role="alert">
                  <p class="checkout-error-message">
                    Não foi possível processar o pagamento. Verifique os dados e tente novamente.
                  </p>
                  <button class="checkout-retry" type="button" (click)="onConfirm()">
                    Tentar novamente
                  </button>
                </div>
              }

              <div class="checkout-actions">
                <a class="checkout-back" routerLink="/carrinho">Voltar ao carrinho</a>
                <button
                  class="checkout-primary checkout-confirm"
                  type="submit"
                  [disabled]="state() === CheckoutState.PROCESSING"
                >
                  @if (state() === CheckoutState.PROCESSING) {
                    Processando pagamento…
                  } @else {
                    Confirmar pagamento
                  }
                </button>
              </div>
            </form>
          </section>
        }
      </main>
      <app-footer />
    </div>
  `,
  styleUrl: './checkout.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CheckoutPage {
  private readonly cartService = inject(CartService);
  private readonly profileService = inject(ProfileService);
  private readonly checkoutService = inject(CheckoutService);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly router = inject(Router);

  protected readonly CheckoutState = CheckoutState;
  protected readonly PaymentMethod = PaymentMethod;

  readonly lines = this.cartService.lines;
  readonly totalPrice = this.cartService.totalPrice;
  readonly cartItemCount = this.cartService.totalItemCount;
  readonly profile = this.profileService.profile;
  readonly state = this.checkoutService.state;
  readonly lastOrder = this.checkoutService.lastOrder;

  /** Card validators start cleared because PIX is the default method (FR-015). */
  readonly paymentForm = this.fb.group({
    method: [PaymentMethod.PIX],
    cardNumber: [''],
    cardHolder: [''],
    cardExpiry: [''],
    cardCvv: [''],
  });

  /** Toggles the card field validators according to the selected method (FR-015). */
  onMethodChange(method: PaymentMethod): void {
    for (const name of CARD_CONTROL_NAMES) {
      const control = this.paymentForm.controls[name];
      if (method === PaymentMethod.CARTAO) {
        control.setValidators(CARD_VALIDATORS[name]);
      } else {
        control.clearValidators();
      }
      control.updateValueAndValidity();
    }
  }

  /** pt-BR message for the control's first error, only after it was touched. */
  errorFor(controlName: string): string | null {
    const control = this.paymentForm.get(controlName);
    if (control === null || !control.touched || control.errors === null) {
      return null;
    }
    return ERROR_MESSAGES[controlName][Object.keys(control.errors)[0]];
  }

  onConfirm(): void {
    if (this.paymentForm.invalid) {
      this.paymentForm.markAllAsTouched();
      return;
    }
    void this.checkoutService.finalizePayment(this.paymentForm.getRawValue() as PaymentDetails);
  }

  onBackToStore(): void {
    this.checkoutService.reset();
    void this.router.navigate(['/']);
  }
}
