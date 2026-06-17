# Contract: SalesHistoryService

No external/network API — this is an internal Angular service contract consumed by
`ProfilePage`.

## `SalesHistoryService` (`core/services/sales-history.service.ts`)

```ts
@Injectable({ providedIn: 'root' })
export class SalesHistoryService {
  /** Exactly 60 mocked sale records, generated once per service instance. */
  readonly records: Signal<SaleRecord[]>;
}
```

**Guarantees**:
- `records()` always returns exactly 60 items (FR-004).
- Each item's `productName`/`unitPrice` corresponds to a product known to
  `ProductService` (FR-003, spec Assumptions).
- `total === quantity * unitPrice` (rounded to 2 decimals) for every record.
- `soldAt` values are distinct `Date` instances usable directly with `DatePipe`.
- Pure read — no methods to mutate `records()` (read-only section).

## `ProfilePage` template contract (additive)

- Renders a `<section>` titled "Minhas vendas" after the existing profile form
  section (FR-001).
- Renders a `<table>` with a `<thead>` row containing column headers: Produto,
  Quantidade, Preço unitário, Total, Data da venda (FR-002, FR-003).
- Renders exactly 60 `<tbody>` rows, one per `SalesHistoryService.records()` item
  (FR-004), each formatted with `CurrencyPipe` (BRL) and `DatePipe` (`dd/MM/yyyy`)
  (FR-006, FR-007).
- Table is wrapped in a horizontally-scrollable container for narrow viewports
  (FR-008).
