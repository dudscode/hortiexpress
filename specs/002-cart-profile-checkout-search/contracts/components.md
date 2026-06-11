# Contracts: Component & Page Interfaces (Feature 002)

**Feature**: [spec.md](../spec.md) | **Plan**: [plan.md](../plan.md) | **Data Model**: [data-model.md](../data-model.md)

All components are standalone with `ChangeDetectionStrategy.OnPush`. Smart pages inject
services; dumb components use only `input()`/`output()`. Feature-001 contracts not
listed here (Hero, CategoryTabs, ProductGrid, ProductCard, PromoStrip, Badge, PriceTag,
IconButton) keep their interfaces — only styling/markup changes in the visual pass.

## Navbar (dumb — updated)

| Member | Direction | Type | Description |
|--------|-----------|------|-------------|
| `cartItemCount` | input | `number` | Unchanged (badge hidden when 0 — FR-006/001) |
| `searchValue` | input | `string` (default `''`) | Current term, so the field stays in sync across pages |
| `searchChanged` | output | `string` | Emitted on every input event with the raw value (FR-018) |

- **Navigation (FR-021)**: logo → `routerLink="/"`; cart control → `routerLink="/carrinho"`;
  account control → `routerLink="/perfil"`. Imports `RouterLink`; still injects no services.
- **Rendering**: search input is editable (no `readonly`), `aria-label="Buscar produtos"`.
  Visual pass: leaf icon replaced by typographic "H" monogram.

## FormField (dumb — new, `components/shared/form-field/`)

| Member | Direction | Type | Description |
|--------|-----------|------|-------------|
| `label` | input | `string` (required) | Field label rendered above the control |
| `error` | input | `string \| null` (default `null`) | Error message; rendered with `role="alert"` only when non-null |

- Projects the control via `<ng-content>`. Standardizes form layout/error UX
  (FR-015/FR-019, SC-011).

## CartLineItem (dumb — new, `components/cart-line-item/`)

| Member | Direction | Type | Description |
|--------|-----------|------|-------------|
| `line` | input | `CartLine` (required) | The cart line to render |
| `increment` | output | `string` (productId) | "+" pressed |
| `decrement` | output | `string` (productId) | "−" pressed (page maps to `decrementItem`) |
| `remove` | output | `string` (productId) | Remove pressed (`aria-label="Remover <name>"`) |

- **Rendering**: product photo, name, unit, unit price (CurrencyPipe pt-BR/BRL),
  quantity between −/+ controls, line subtotal (FR-011).

## CartPage (smart — new, route `/carrinho`)

```ts
export class CartPage {
  // Injected: CartService
  readonly lines: Signal<CartLine[]>;
  readonly totalPrice: Signal<number>;
  readonly cartItemCount: Signal<number>;

  onIncrement(productId: string): void;  // -> CartService.addItem
  onDecrement(productId: string): void;  // -> CartService.decrementItem
  onRemove(productId: string): void;     // -> CartService.removeItem
}
```

- Composes `Navbar` + content + `Footer`. With items: one `CartLineItem` per line,
  total in BRL, primary action "Finalizar compra" → `/checkout`. Empty: formal message +
  "Voltar ao catálogo" link, **no** checkout action (FR-013).

## ProfilePage (smart — new, route `/perfil`)

```ts
export class ProfilePage {
  // Injected: ProfileService, NonNullableFormBuilder
  readonly form: FormGroup;        // fullName, email, phone, street, city, zipCode
  readonly saved: Signal<boolean>; // success feedback flag

  errorFor(controlName: string): string | null; // message only when touched+invalid
  onSubmit(): void; // valid -> updateProfile + saved=true; invalid -> markAllAsTouched
}
```

- Form initialized from `profile()`; fields wrapped in `FormField` (FR-019). Composes
  `Navbar` + `Footer`. Unsaved edits discard silently on navigation (spec assumption).

## CheckoutPage (smart — new, route `/checkout`)

```ts
export class CheckoutPage {
  // Injected: CartService, ProfileService, CheckoutService, NonNullableFormBuilder, Router
  readonly lines: Signal<CartLine[]>;
  readonly totalPrice: Signal<number>;
  readonly profile: Signal<UserProfile>;
  readonly state: Signal<CheckoutState>;
  readonly lastOrder: Signal<Order | null>;
  readonly paymentForm: FormGroup;   // method + conditional card fields

  onMethodChange(method: PaymentMethod): void; // toggles card validators (FR-015)
  errorFor(controlName: string): string | null;
  onConfirm(): void;  // valid -> finalizePayment(form value); invalid -> markAllAsTouched
  onBackToStore(): void; // reset() + navigate '/'
}
```

- **Empty-cart guard (FR-017)**: when `lines().length === 0 && state() !== SUCCESS`,
  renders only "Seu carrinho está vazio" + catalog link — no form.
- **Sections**: order summary (same lines/total as cart — FR-014); delivery info from
  `profile()` read-only + "Editar perfil" link; payment (PIX/CARTAO radio, card fields
  shown+required only for CARTAO).
- **States** (FR-016): PROCESSING → confirm disabled + "Processando pagamento…";
  ERROR → message + "Tentar novamente" (`role="alert"`); SUCCESS → confirmation with
  `lastOrder().id`, total, "Voltar à loja".

## HomePage (smart — updated)

- Injects `SearchService`; binds `Navbar.searchChanged → searchService.setTerm($event)`
  and `Navbar.searchValue ← searchService.term()`.
- `visibleProducts` = `productsByCategory(selectedCategoryId())` filtered by
  `normalizeText(name).includes(normalizeText(term))` when term non-empty (FR-018).
- `#site-shell` wrapper and PDF control unchanged (FR-024).

## Routing

```ts
export const routes: Routes = [
  { path: '', component: HomePage },
  { path: 'carrinho', loadComponent: () => import('./pages/cart/cart.page').then(m => m.CartPage) },
  { path: 'perfil', loadComponent: () => import('./pages/profile/profile.page').then(m => m.ProfilePage) },
  { path: 'checkout', loadComponent: () => import('./pages/checkout/checkout.page').then(m => m.CheckoutPage) },
  { path: '**', redirectTo: '' },
];
```
