# Quickstart: Histórico de Vendas no Perfil

## Run locally

```bash
cd hortiexpress-web
npm install
npm start
```

Navigate to `/perfil` (existing route) while authenticated. Scroll past the existing
"Meu perfil" form — the new "Minhas vendas" section appears below it with a table
header followed by 60 mocked sale rows.

## Verify manually

1. Open `/perfil`.
2. Confirm the "Minhas vendas" section is visible below the profile form.
3. Confirm the table header shows: Produto, Quantidade, Preço unitário, Total, Data
   da venda.
4. Count rows (or check via DevTools) — exactly 60 `<tr>` in `<tbody>`.
5. Resize the viewport to 320px width — table should scroll horizontally rather than
   break the page layout.

## Run tests

```bash
cd hortiexpress-web
npm test                  # Jest unit tests, 100% coverage gate
npm run e2e                # Playwright e2e, includes profile.spec.ts
```
