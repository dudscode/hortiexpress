# Phase 1 Data Model: Shopping Journey — Cart, Profile, Checkout, Search

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md) | **Research**: [research.md](./research.md)

All entities are client-side TypeScript types backed by in-memory signal state
(Storage = N/A, FR-023). Feature-001 entities (`Product`, `Category`, `CartItem`,
`Cart`, `ProductBadge`, `PdfExportState`) remain **unchanged**; this feature adds
projections and new entities around them.

## Entity Overview

```mermaid
classDiagram
direction TB

class CartItem {
    +string productId
    +number quantity
}

class CartLine {
    +Product product
    +number quantity
    +number lineTotal
}

class UserProfile {
    +string fullName
    +string email
    +string phone
    +string street
    +string city
    +string zipCode
}

class PaymentMethod {
    <<enumeration>>
    PIX
    CARTAO
}

class PaymentDetails {
    +PaymentMethod method
    +string cardNumber?
    +string cardHolder?
    +string cardExpiry?
    +string cardCvv?
}

class OrderItem {
    +string productId
    +string name
    +string unit
    +number unitPrice
    +number quantity
    +number lineTotal
}

class Order {
    +string id
    +OrderItem[] items
    +number total
    +UserProfile deliveryTo
    +Date createdAt
}

class CheckoutState {
    <<enumeration>>
    IDLE
    PROCESSING
    SUCCESS
    ERROR
}

CartLine ..> CartItem : computed projection
CartLine "1" --> "1" Product : resolves
Order "1" --> "*" OrderItem : contains
Order --> UserProfile : delivery snapshot
PaymentDetails ..> Order : finalizes into
```

## Entities

### CartLine (projection — `core/models/cart-line.model.ts`)

Read-only display projection joining a `CartItem` to its `Product` (FR-011). Never
stored; produced by `CartService.lines` computed.

| Field | Type | Description | Rules |
|-------|------|-------------|-------|
| `product` | `Product` | The resolved catalog product | Items whose `productId` matches no product are skipped |
| `quantity` | `number` | Units in the cart | Integer ≥ 1 (invariant inherited from CartItem) |
| `lineTotal` | `number` | `quantity × product.price` | Recomputed reactively (FR-012) |

### UserProfile (`core/models/user-profile.model.ts`)

The single anonymous shopper's editable data (FR-019); initial mock values are
plausible pt-BR fictitious data. Lives in `ProfileService` signal.

| Field | Type | Validation (form-level) |
|-------|------|--------------------------|
| `fullName` | `string` | required, minLength 3 |
| `email` | `string` | required, e-mail format |
| `phone` | `string` | required, `(DD) DDDDD-DDDD`/`(DD) DDDD-DDDD` or 10–11 digits |
| `street` | `string` | required |
| `city` | `string` | required |
| `zipCode` | `string` | required, CEP `\d{5}-?\d{3}` |

### PaymentMethod / PaymentDetails (`core/models/order.model.ts`)

```ts
export enum PaymentMethod { PIX = 'PIX', CARTAO = 'CARTAO' }
```

`PaymentDetails` is transient form output — consumed by
`CheckoutService.finalizePayment` and never stored (FR-016, Safeguard 6).

| Field | Type | Rules |
|-------|------|-------|
| `method` | `PaymentMethod` | required |
| `cardNumber` | `string?` | required iff CARTAO; 16 digits (spaces stripped); ending `0000` = deterministic failure trigger |
| `cardHolder` | `string?` | required iff CARTAO |
| `cardExpiry` | `string?` | required iff CARTAO; `MM/AA`, month 01–12 |
| `cardCvv` | `string?` | required iff CARTAO; 3–4 digits |

### OrderItem / Order (`core/models/order.model.ts`)

Immutable snapshot created on successful payment (FR-016); prices frozen at
confirmation time. Held in `CheckoutService.lastOrder` signal (latest order only —
no order history this iteration).

| Order field | Type | Rules |
|-------------|------|-------|
| `id` | `string` | `ped-<epoch-millis>`, unique per session |
| `items` | `OrderItem[]` | copied from `CartLine[]` at confirmation (`productId`, `name`, `unit`, `unitPrice`, `quantity`, `lineTotal`) |
| `total` | `number` | equals `CartService.totalPrice()` at confirmation (SC-012) |
| `deliveryTo` | `UserProfile` | snapshot of `ProfileService.profile()` (FR-020) |
| `createdAt` | `Date` | confirmation timestamp |

### CheckoutState (enum — `core/models/checkout-state.model.ts`)

```ts
export enum CheckoutState { IDLE = 'IDLE', PROCESSING = 'PROCESSING', SUCCESS = 'SUCCESS', ERROR = 'ERROR' }
```

| State | UI behavior (CheckoutPage) |
|-------|----------------------------|
| `IDLE` | Form enabled, confirm button active |
| `PROCESSING` | Confirm disabled, "Processando pagamento…" indicator (FR-016) |
| `SUCCESS` | Confirmation screen: order id + total, "Voltar à loja" (resets to IDLE) |
| `ERROR` | Error message + "Tentar novamente"; cart untouched |

Transitions: `IDLE|ERROR → PROCESSING → SUCCESS | ERROR`; `SUCCESS → IDLE` via
`reset()`. Calls while `PROCESSING` are no-ops (duplicate-submission block).

### Search term (state, not an entity)

`SearchService.term: Signal<string>` — raw user input; comparison uses
`normalizeText()` (lowercase + NFD diacritic strip) on both term and product names
(FR-018). Empty term = no search filter.

## State Ownership Summary

| State | Owner service | Mutations |
|-------|---------------|-----------|
| Cart items | `CartService` (existing signal) | `addItem` (existing), `decrementItem`, `removeItem`, `clear` (new) |
| Cart lines / totals | `CartService` computeds | derived only |
| Search term | `SearchService` | `setTerm`, `clear` |
| Profile | `ProfileService` | `updateProfile` |
| Checkout state / last order | `CheckoutService` | `finalizePayment`, `reset` |
