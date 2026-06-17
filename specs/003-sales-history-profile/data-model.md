# Data Model: Histórico de Vendas no Perfil

## SaleRecord (new model — `core/models/sale-record.model.ts`)

Represents one mocked row in the "Minhas vendas" table. Read-only, generated in
memory; not persisted and not linked to a real `Order`.

| Field        | Type     | Notes                                                            |
|--------------|----------|-------------------------------------------------------------------|
| `id`         | `string` | `venda-<index>` (1–60), stable key for `@for` tracking.          |
| `productName`| `string` | Sourced from `ProductService` catalog (FR-003).                  |
| `quantity`   | `number` | Integer ≥ 1, varied per row.                                      |
| `unitPrice`  | `number` | Copied from the source product's `price` (FR-003).               |
| `total`      | `number` | `quantity * unitPrice`, rounded to 2 decimals (FR-003).           |
| `soldAt`     | `Date`   | Distinct date per row, spread across the past ~60 days (FR-003, FR-007). |

**Validation rules**:
- `quantity >= 1` (no zero/negative mock quantities).
- `total` MUST equal `quantity * unitPrice` (rounded to cents) — enforced at
  generation time, not user-editable (read-only feature, FR — Assumptions).
- Exactly 60 records are generated per app session (FR-004).

**State transitions**: None — `SaleRecord` is immutable once generated for the
session; the section is read-only (no create/update/delete, per spec Assumptions).

**Relationships**: `productName`/`unitPrice` are derived from `Product` (existing
`core/models/product.model.ts`) at generation time but `SaleRecord` does not hold a
live reference — it's a frozen snapshot, mirroring how `OrderItem` already freezes
product data in `order.model.ts`.
