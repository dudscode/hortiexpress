# Phase 1 Data Model: HortiExpress Storefront with PDF Export

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md) | **Research**: [research.md](./research.md)

All entities are client-side TypeScript types/interfaces backed by static, in-memory mock
data (Storage = N/A — see plan.md Technical Context). No persistence layer exists; state
lives in signals within `ProductService`, `CategoryService`, `CartService`, and
`PdfExportService`.

## Entity Overview

```mermaid
classDiagram
direction TB

class Product {
    +string id
    +string name
    +string imageUrl
    +string categoryId
    +string unit
    +number price
    +ProductBadge badge
}

class ProductBadge {
    <<enumeration>>
    OFERTA
    NOVIDADE
    NONE
}

class Category {
    +string id
    +string label
    +string icon
    +boolean isDefault
}

class CartItem {
    +string productId
    +number quantity
}

class Cart {
    +CartItem[] items
    +totalItemCount() number
}

class PdfExportState {
    <<enumeration>>
    IDLE
    EXPORTING
    ERROR
}

Product "many" --> "1" Category : belongs to
CartItem "many" --> "1" Product : references
Cart "1" --> "many" CartItem : contains
Product --> ProductBadge : has
```

## Entities

### Product

Represents an item available for purchase in the catalog (FR-002, Key Entity "Product").

| Field | Type | Description | Validation Rules |
|-------|------|-------------|-------------------|
| `id` | `string` | Stable unique identifier (e.g., `'tomate-italiano'`) | Required, non-empty, unique across the catalog |
| `name` | `string` | Display name (e.g., "Tomate Italiano") | Required, non-empty |
| `imageUrl` | `string` | Path/URL to the product's visual representation | Required, non-empty |
| `categoryId` | `string` | FK to `Category.id` | Required; must match an existing `Category.id` |
| `unit` | `string` | Unit of sale (e.g., `"kg"`, `"dúzia"`, `"bandeja 300g"`, `"unidade"`) | Required, non-empty |
| `price` | `number` | Price in BRL (decimal reais, e.g., `8.90`) | Required, `> 0`; rendered via `CurrencyPipe` as `'BRL':'symbol':'1.2-2':'pt-BR'` |
| `badge` | `ProductBadge` | Optional promotional badge | Defaults to `ProductBadge.NONE`; when `NONE`, no badge element is rendered and no space is reserved (Edge Case, FR-002) |

### ProductBadge (enum)

```ts
export enum ProductBadge {
  OFERTA = 'OFERTA',
  NOVIDADE = 'NOVIDADE',
  NONE = 'NONE',
}
```

Maps to the mockup's "Oferta" / "Novidade" pill labels. `NONE` is a first-class value
(rather than `undefined`/`null`) so that `ProductCard`'s template logic
(`@if (badge() !== ProductBadge.NONE)`) is simple and 100%-branch-coverable.

### Category

Represents a grouping used to filter the product catalog (FR-003, Key Entity "Category").

| Field | Type | Description | Validation Rules |
|-------|------|-------------|-------------------|
| `id` | `string` | Stable unique identifier (e.g., `'frutas'`, `'todos'`) | Required, non-empty, unique |
| `label` | `string` | Display label (e.g., "Frutas", "Legumes", "Ofertas", "Todos") | Required, non-empty |
| `icon` | `string` | Tabler icon name used in the category tab (e.g., `'IconApple'`) | Required, non-empty |
| `isDefault` | `boolean` | Marks the category selected on initial load | Exactly one `Category` in the mock data set MUST have `isDefault: true` (the "Todos" category, per FR-003) |

### CartItem

Represents one product line within the shopper's cart (Key Entity "Cart").

| Field | Type | Description | Validation Rules |
|-------|------|-------------|-------------------|
| `productId` | `string` | FK to `Product.id` | Required; must match an existing `Product.id` |
| `quantity` | `number` | Number of units of this product added to the cart | Integer `>= 1` (a `CartItem` is removed from `Cart.items` entirely when its quantity would drop to 0 — not modeled in this iteration since only "add to cart" is in scope per FR-005) |

### Cart

Represents the shopper's current set of selected products (Key Entity "Cart").

| Field | Type | Description |
|-------|------|-------------|
| `items` | `CartItem[]` | Collection of cart line items, session-scoped (in-memory signal; not persisted, per spec.md Assumptions) |

**Derived value — `totalItemCount`**: `computed()` signal = sum of `quantity` across all
`items`. Drives the cart indicator (FR-005, FR-006):
- `totalItemCount === 0` → cart indicator badge is hidden entirely (FR-006, Edge Case).
- `totalItemCount > 0` → cart indicator badge displays the count.

### PdfExportState (enum)

Represents the in-progress/result state of a "Salvar em PDF" action (Key Entity "Exported
Document (PDF)" — modeled as transient UI state rather than a persisted entity, since the
PDF itself is generated on-demand and immediately handed to the browser's download
mechanism).

```ts
export enum PdfExportState {
  IDLE = 'IDLE',
  EXPORTING = 'EXPORTING',
  ERROR = 'ERROR',
}
```

| State | Meaning | UI Behavior |
|-------|---------|-------------|
| `IDLE` | No export in progress; ready to start | "Salvar em PDF" button enabled, no progress indicator |
| `EXPORTING` | `html2canvas`/`jspdf` capture in progress | Button disabled (prevents overlapping exports per FR-009), loading indicator shown |
| `ERROR` | Last export attempt failed | Button re-enabled, error message shown with retry affordance (FR-009) |

State transitions: `IDLE → EXPORTING` (on click) → `IDLE` (on success) | `ERROR` (on
failure) → `EXPORTING` (on retry click).

## Mock Data Scope

Per plan.md Scale/Scope: ~8 `Product` records spread across the 7 `Category` records
(`Todos` [default], `Frutas`, `Legumes`, `Verduras`, `Ofertas`, `Laticínios`, `Padaria` —
exact labels/icons drawn from `hortiexpress_web_v2.html`), provided as static arrays
returned by `ProductService.products` / `CategoryService.categories` signals. No runtime
mutation of `Product`/`Category` data occurs; only `Cart.items` and `PdfExportState` are
mutated at runtime.
