# Contracts: Services (Feature 002)

**Feature**: [spec.md](../spec.md) | **Plan**: [plan.md](../plan.md) | **Data Model**: [data-model.md](../data-model.md)

No network API exists (FR-023). Contracts are the public injectable service surfaces.
All services are `providedIn: 'root'`, expose read state as `Signal<T>`/`computed()`,
and mutations as plain methods with immutable updates. Feature-001 contracts for
`ProductService`, `CategoryService`, and `PdfExportService` are unchanged.

## CartService (evolved — additions only)

```ts
@Injectable({ providedIn: 'root' })
export class CartService {
  // ——— existing (unchanged) ———
  readonly items: Signal<CartItem[]>;
  readonly totalItemCount: Signal<number>;
  addItem(productId: string): void;

  // ——— new in feature 002 ———
  /** Display projection: each CartItem joined to its Product with lineTotal. */
  readonly lines: Signal<CartLine[]>;

  /** Σ lineTotal across lines; 0 when empty. */
  readonly totalPrice: Signal<number>;

  /** Removes the entire line for the product, regardless of quantity. */
  removeItem(productId: string): void;

  /** Decrements quantity by 1; removes the line when quantity would reach 0. */
  decrementItem(productId: string): void;

  /** Empties the cart. */
  clear(): void;
}
```

- **Post-conditions**: after any mutation, `lines()`, `totalPrice()`, and
  `totalItemCount()` are mutually consistent (FR-012/SC-009); `decrementItem` on a
  quantity-1 line removes it; `removeItem`/`decrementItem` on an absent productId is a
  no-op; `lines()` silently skips items whose product no longer exists in the catalog.
- **Errors**: none — synchronous state updates.

## SearchService (new)

```ts
/** Pure helper, exported standalone: lowercase + NFD + diacritic removal. */
export function normalizeText(value: string): string;

@Injectable({ providedIn: 'root' })
export class SearchService {
  /** Raw search term as typed (un-normalized). '' = no filter. */
  readonly term: Signal<string>;

  setTerm(term: string): void;
  clear(): void; // equivalent to setTerm('')
}
```

- **Post-conditions**: `term()` reflects the last `setTerm` value verbatim; consumers
  normalize via `normalizeText` on both sides (FR-018: 'limao' ≡ 'LIMÃO').
- **Errors**: none.

## ProfileService (new)

```ts
@Injectable({ providedIn: 'root' })
export class ProfileService {
  /** Current customer profile; initialized with plausible pt-BR mock data. */
  readonly profile: Signal<UserProfile>;

  /** Replaces the whole profile (immutable swap). */
  updateProfile(profile: UserProfile): void;
}
```

- **Pre-conditions**: callers (ProfilePage) only invoke with form-validated data
  (FR-019); the service itself does not re-validate.
- **Post-conditions**: `profile()` returns the updated object; CheckoutPage reads the
  same signal for delivery display (FR-020).

## CheckoutService (new)

```ts
@Injectable({ providedIn: 'root' })
export class CheckoutService {
  readonly state: Signal<CheckoutState>;        // IDLE initial
  readonly lastOrder: Signal<Order | null>;     // null until first SUCCESS

  /**
   * Simulates payment processing for the current cart (FR-016).
   * - No-op if state() === PROCESSING (duplicate-submission block).
   * - Empty cart (lines().length === 0) → state ERROR immediately.
   * - Otherwise: PROCESSING → (injectable ~1.2s delay) →
   *   - method CARTAO && cardNumber ends with '0000' → ERROR (documented
   *     deterministic failure trigger; cart untouched)
   *   - else SUCCESS: builds immutable Order (id `ped-<timestamp>`, frozen
   *     OrderItem snapshot of lines, total = totalPrice(), deliveryTo =
   *     profile() snapshot, createdAt now), sets lastOrder, clears the cart.
   */
  finalizePayment(details: PaymentDetails): Promise<void>;

  /** Returns state to IDLE (e.g., leaving the confirmation screen). */
  reset(): void;
}
```

- **Dependencies**: injects `CartService` (lines/totalPrice/clear) and
  `ProfileService` (delivery snapshot).
- **Errors**: never throws to callers; outcomes surface via `state()` (same contract
  style as `PdfExportService`). The processing delay is injectable/overridable so unit
  tests can use fake timers.
