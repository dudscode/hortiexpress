# HortiExpress Web

Storefront da HortiExpress — uma vitrine de hortifrúti construída em **Angular 17**
(standalone components + signals) que recria o mockup `hortiexpress_web_v2.html`, com
catálogo de produtos, filtro por categoria, carrinho e exportação da tela atual em PDF
("Salvar em PDF").

## Pré-requisitos

- Node.js 18.19+ ou 20.9+
- npm 10+

## Setup

```bash
cd hortiexpress-web
npm install
```

## Scripts npm

| Script | Comando | Descrição |
|--------|---------|-----------|
| `npm start` | `ng serve` | Servidor de desenvolvimento em http://localhost:4200 |
| `npm run build` | `ng build` | Build de produção em `dist/hortiexpress-web` |
| `npm test` | `jest` | Testes unitários (Jest) |
| `npm run test:coverage` | `jest --coverage` | Testes com cobertura (threshold global de 100%) |
| `npm run e2e` | `playwright test` | Testes end-to-end (sobe o `ng serve` automaticamente) |

## Arquitetura

### Smart / dumb components

- **`pages/home/home.page.ts`** (`HomePage`) é o único componente *smart*: injeta os
  serviços, possui o estado da página (categoria selecionada, produtos visíveis,
  contagem do carrinho, estado da exportação de PDF) e compõe as seções dentro de um
  elemento `#site-shell`.
- Todos os demais componentes são *dumb*/apresentacionais (`OnPush`, somente
  `input()`/`output()`): `Navbar`, `Hero`, `CategoryTabs`, `ProductGrid`, `ProductCard`,
  `PromoStrip`, `Footer` e os átomos compartilhados `Badge`, `PriceTag`, `IconButton`.

### Serviços baseados em signals (`providedIn: 'root'`)

- **`ProductService`** — catálogo estático (mock) com `products: Signal<Product[]>` e
  `productsByCategory(categoryId)`.
- **`CategoryService`** — as 7 categorias (`Todos` é a default) com
  `categories: Signal<Category[]>` e `defaultCategoryId`.
- **`CartService`** — itens do carrinho em memória, `totalItemCount` (`computed`) e
  `addItem(productId)`.
- **`PdfExportService`** — exportação da tela em PDF com
  `state: Signal<PdfExportState>` (`IDLE | EXPORTING | ERROR`).

Ícones: [angular-tabler-icons](https://www.npmjs.com/package/angular-tabler-icons)
(conjunto Tabler Icons), registrados uma única vez em `src/app/core/icons.ts` e
providos em `app.config.ts`. Preços formatados com `CurrencyPipe`
(`'BRL':'symbol':'1.2-2':'pt-BR'`).

## "Salvar em PDF"

O botão flutuante **Salvar em PDF** (canto inferior direito) captura todo o conteúdo
atual do elemento `#site-shell` — incluindo o conteúdo fora da viewport e respeitando a
categoria/filtro ativo — e baixa o arquivo `hortiexpress-storefront.pdf`:

1. `html2canvas` renderiza o `#site-shell` em um canvas com a altura total do documento
   (não apenas a viewport).
2. `jsPDF` pagina a captura em folhas A4 e dispara o download no navegador.
3. O estado da exportação é exposto como signal: durante `EXPORTING` o botão fica
   desabilitado (impede exportações simultâneas) e um indicador "Gerando PDF…" é
   exibido; em caso de falha, uma mensagem de erro com "Tentar novamente" aparece.

A geração é 100% client-side (nenhum conteúdo é enviado a serviços externos) e as
bibliotecas são carregadas sob demanda (`import()` dinâmico), mantendo o bundle inicial
pequeno. O próprio botão fica fora do `#site-shell` e não aparece no PDF.

## Testes

- **Unitários (Jest + jest-preset-angular)**: todo componente/serviço tem um `*.spec.ts`
  ao lado do código; a cobertura global exigida é 100% (statements, branches, functions
  e lines) — `npm run test:coverage`.
- **End-to-end (Playwright)**: specs em `e2e/` cobrindo as quatro user stories e a
  verificação responsiva:
  - `browse-catalog.spec.ts` — vitrine completa carregada
  - `category-filter.spec.ts` — filtro por categoria + estado vazio
  - `add-to-cart.spec.ts` — carrinho e badge no navbar
  - `save-as-pdf.spec.ts` — download do PDF, estados de loading/disabled, viewport 360px
  - `responsive.spec.ts` — larguras 360/640/768/1440px sem overflow

## Notas

- Dados de produtos/categorias são estáticos e em memória (sem backend); o carrinho não
  é persistido entre sessões.
- As fotos dos produtos vêm do Wikimedia Commons (licenças livres) e são servidas como
  assets locais em `src/assets/products/` — fontes e licenças em
  `src/assets/products/ATTRIBUTION.md`.
- `npm audit` reporta avisos herdados do próprio Angular 17 e de tooling de
  desenvolvimento; a major do framework é um requisito do projeto e não deve ser
  alterada via `npm audit fix --force`.
