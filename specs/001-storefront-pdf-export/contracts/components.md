# Contracts: Component Interfaces (Inputs / Outputs)

**Feature**: [spec.md](../spec.md) | **Plan**: [plan.md](../plan.md) | **Data Model**: [data-model.md](../data-model.md)

All components below are **standalone**, use `ChangeDetectionStrategy.OnPush`, and follow
the smart/dumb split: `HomePage` is the only smart component (injects services, owns
signals, passes data down via `input()`, handles events via `output()`). All other
components listed are dumb/presentational — they read only from `input()` and
`output()`, with no service injection (except `IconButton`/`Badge`/`PriceTag`, which are
pure presentational atoms with no dependencies at all).

## HomePage (smart)

```ts
// pages/home/home.page.ts
export class HomePage {
  // Injected: ProductService, CategoryService, CartService, PdfExportService
  readonly categories: Signal<Category[]>;
  readonly selectedCategoryId: WritableSignal<string>; // initialized from CategoryService.defaultCategoryId()
  readonly visibleProducts: Signal<Product[]>;          // computed from selectedCategoryId + ProductService
  readonly cartItemCount: Signal<number>;               // from CartService.totalItemCount
  readonly pdfExportState: Signal<PdfExportState>;      // from PdfExportService.state

  onCategorySelected(categoryId: string): void;  // -> selectedCategoryId.set(categoryId)
  onAddToCart(productId: string): void;          // -> CartService.addItem(productId)
  onSavePdf(): void;                              // -> PdfExportService.exportCurrentView('site-shell')
}
```

Composes, in order: `Navbar`, `Hero`, `CategoryTabs`, `ProductGrid`, `PromoStrip`,
`Footer`, plus a "Salvar em PDF" `IconButton`-based control. The composed root element
carries `id="site-shell"` and wraps every section **except** the "Salvar em PDF" control,
per `PdfExportService.exportCurrentView` contract.

## Navbar (dumb)

| Member | Direction | Type | Description |
|--------|-----------|------|-------------|
| `cartItemCount` | input | `number` | Current total cart item count (FR-005) |

- **Rendering rule**: cart badge element renders only when `cartItemCount() > 0`
  (FR-006). No outputs — search field is decorative/non-functional (spec.md Assumptions).

## Hero (dumb)

No inputs/outputs — static promotional content (delivery info, CTAs, featured-item row)
per FR-001. CTAs (`Ver produtos`, `Nossas ofertas`, `Ver todos`) are non-functional
placeholders (spec.md Assumptions).

## CategoryTabs (dumb)

| Member | Direction | Type | Description |
|--------|-----------|------|-------------|
| `categories` | input | `Category[]` | Full category list (FR-003) |
| `selectedCategoryId` | input | `string` | Currently active category id |
| `categorySelected` | output | `string` (category id) | Emitted when a tab is clicked |

- **Rendering rule**: exactly one tab carries the "active" visual state, matching
  `selectedCategoryId()` (FR-003 — "exactly one category active at any time").

## ProductGrid (dumb)

| Member | Direction | Type | Description |
|--------|-----------|------|-------------|
| `products` | input | `Product[]` | Products to display (already filtered by `HomePage`) |
| `addToCart` | output | `string` (product id) | Bubbled up from a `ProductCard`'s `addToCart` output |

- **Rendering rule**: when `products().length === 0`, renders a "no products found"
  message in place of the grid (FR-004), instead of an empty grid container.

## ProductCard (dumb)

| Member | Direction | Type | Description |
|--------|-----------|------|-------------|
| `product` | input | `Product` | The product to render |
| `addToCart` | output | `string` (product id, = `product().id`) | Emitted when the "add to cart" `IconButton` is activated |

- **Rendering rule**: displays `product().name`, image (`product().imageUrl`),
  `product().unit`, price via `CurrencyPipe` (`'BRL':'symbol':'1.2-2':'pt-BR'` — FR-002,
  SC-003) using `PriceTag`, and a `Badge` only when `product().badge !== ProductBadge.NONE`
  (Edge Case: no badge → no element, no reserved space).

## PromoStrip (dumb)

No inputs/outputs — static free-shipping promotion + coupon code content (FR-001).

## Footer (dumb)

No inputs/outputs — static links (Sobre nós, Contato, Política de privacidade) and social
icons; links are non-functional placeholders (spec.md Assumptions).

## Shared Atoms (dumb, no service dependencies)

### Badge

| Member | Direction | Type | Description |
|--------|-----------|------|-------------|
| `label` | input | `string` | Badge text (e.g., "Oferta", "Novidade") |
| `variant` | input | `'oferta' \| 'novidade'` | Drives badge color/style |

### PriceTag

| Member | Direction | Type | Description |
|--------|-----------|------|-------------|
| `price` | input | `number` | Raw price value (BRL reais) |
| `unit` | input | `string` | Unit of sale label appended after the price |

- Internally applies `CurrencyPipe` with `'BRL':'symbol':'1.2-2':'pt-BR'`.

### IconButton

| Member | Direction | Type | Description |
|--------|-----------|------|-------------|
| `icon` | input | `string` | Tabler icon component name |
| `label` | input | `string` | Accessible label (`aria-label`) |
| `disabled` | input | `boolean` (default `false`) | Disables the button — used by the "Salvar em PDF" control while `pdfExportState() === 'EXPORTING'` (FR-009) |
| `pressed` | output | `void` | Emitted on click, when not `disabled` |

## "Salvar em PDF" Control (composed within HomePage using IconButton)

| Bound Input | Source | Description |
|-------------|--------|-------------|
| `icon` | static | PDF/download icon |
| `label` | static | `"Salvar em PDF"` |
| `disabled` | `pdfExportState() === 'EXPORTING'` | FR-009 overlap prevention |
| `pressed` (handler) | `onSavePdf()` | Triggers `PdfExportService.exportCurrentView('site-shell')` |

Adjacent UI (within `HomePage`'s template, not a separate component): a loading indicator
shown when `pdfExportState() === 'EXPORTING'`, and an error message with a retry
affordance (re-invokes `onSavePdf()`) shown when `pdfExportState() === 'ERROR'` (FR-009).
