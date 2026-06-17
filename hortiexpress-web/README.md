# HortiExpress Web

Storefront da HortiExpress — uma vitrine de hortifrúti construída em **Angular 17**
(standalone components + signals) que implementa uma jornada de compra completa:
catálogo com busca ao vivo, filtro por categoria, carrinho editável, perfil do cliente,
checkout simulado e exportação da tela em PDF.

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

## Rotas

| Rota | Componente | Descrição |
|------|-----------|-----------|
| `/` | `HomePage` | Catálogo com busca ao vivo e filtro por categoria |
| `/carrinho` | `CartPage` | Carrinho editável com totais em BRL |
| `/checkout` | `CheckoutPage` | Checkout simulado (Pix ou cartão) |
| `/perfil` | `ProfilePage` | Edição dos dados do cliente + histórico de vendas (mock) |

As páginas de carrinho, checkout e perfil são carregadas de forma lazy (`loadComponent`)
para manter o bundle inicial abaixo de 500 kB (atualmente ~275 kB).

## Arquitetura

### Smart / dumb components

Páginas *smart* (injetam serviços, mantêm estado): `HomePage`, `CartPage`,
`CheckoutPage`, `ProfilePage`. Componentes *dumb* / apresentacionais (somente
`input()`/`output()`, `OnPush`): `Navbar`, `Hero`, `CategoryTabs`, `ProductGrid`,
`ProductCard`, `CartLineItem`, `PromoStrip`, `Footer` e os átomos compartilhados
`Badge`, `PriceTag`, `IconButton`, `FormField`.

### Serviços baseados em signals (`providedIn: 'root'`)

- **`ProductService`** — catálogo estático, `products: Signal<Product[]>` e `productsByCategory`.
- **`CategoryService`** — 7 categorias, `categories: Signal<Category[]>` e `defaultCategoryId`.
- **`CartService`** — itens em memória, `items`, `totalItemCount`, `lines: Signal<CartLine[]>`,
  `totalPrice`, `addItem`, `decrementItem`, `removeItem`, `clear`.
- **`SearchService`** — termo de busca, `term: Signal<string>`, `setTerm`, `clear`, e a
  função utilitária exportada `normalizeText` (lowercase + NFD + remoção de diacríticos).
- **`ProfileService`** — perfil editável do cliente com dados fictícios pt-BR como padrão.
- **`SalesHistoryService`** — gera 60 registros fictícios de vendas (`records: Signal<SaleRecord[]>`)
  a partir do catálogo do `ProductService`, exibidos na seção "Minhas vendas" do perfil.
- **`CheckoutService`** — máquina de estados de pagamento: `state: Signal<CheckoutState>`
  (IDLE → PROCESSING → SUCCESS | ERROR), `lastOrder: Signal<Order | null>`,
  `finalizePayment(details)` e `reset`. Delay simulado de ~1,2s.
- **`PdfExportService`** — exportação da tela em PDF.

### Busca ao vivo (US3)

O campo de busca no Navbar emite o termo a cada tecla. `HomePage` filtra os produtos da
categoria selecionada usando `normalizeText` em ambos os lados — a comparação é
insensível a caixa e a acentuação ('limao' encontra 'Limão siciliano'). Termo vazio
restaura a visão da categoria sem recarregar nada.

### Checkout simulado (US2)

O `CheckoutService` simula o processamento de pagamento com um delay de ~1,2s:

- **Pix** → sempre conclui com sucesso após o delay.
- **Cartão** → número de 16 dígitos; um número terminando em `0000` dispara uma falha
  determinística (útil para testar o fluxo de erro e retentar).
- Cart vazio → erro imediato sem formulário (guard `lines().length === 0 && state() !== SUCCESS`).
- Em `SUCCESS`, o carrinho é zerado e o `lastOrder` retém um snapshot imutável do pedido
  (id `ped-<epoch>`, preços congelados, snapshot do perfil de entrega).

### Histórico de vendas no perfil

A página `/perfil` exibe, abaixo do formulário de dados pessoais, a seção "Minhas
vendas": uma tabela somente leitura com cabeçalho (Produto, Quantidade, Preço
unitário, Total, Data da venda) e exatamente 60 linhas geradas pelo
`SalesHistoryService` a partir do catálogo de produtos existente. Valores em BRL
(`CurrencyPipe`) e datas em `dd/MM/yyyy` (`DatePipe`); a tabela rola horizontalmente
em telas estreitas (a partir de 320px).

### Identidade visual formal (US5)

- Paleta cool-neutral: texto primário `#1f2937`, secundário `#4b5563`, acento verde
  `#3a9a2e` como única cor de marca.
- Ícones restritos a controles funcionais: busca, carrinho, usuário, PDF, categorias, "+".
- Sem emojis em nenhuma parte da interface.
- Monograma "H" tipográfico no logotipo do Navbar; links de texto no rodapé.

## "Salvar em PDF"

O botão flutuante **Salvar em PDF** captura o elemento `#site-shell` (Home apenas)
com `html2canvas` + `jsPDF` e baixa `hortiexpress-storefront.pdf`. O botão é excluído
do PDF e a geração é 100% client-side.

## Pagamento simulado — contrato de teste

| Método | Condição | Resultado |
|--------|---------|-----------|
| Pix | qualquer | Sucesso após ~1,2s |
| Cartão | número válido (não termina em 0000) | Sucesso após ~1,2s |
| Cartão | número terminando em `0000` | Falha determinística (estado ERROR) |
| Qualquer | carrinho vazio | Erro imediato (sem formulário) |

## Testes

- **Unitários (Jest + jest-preset-angular)**: 26 suites, 229 testes; cobertura global de
  100% (statements, branches, functions e lines) — `npm run test:coverage`.
- **End-to-end (Playwright)**: 9 specs, 34 cenários:
  - `browse-catalog.spec.ts` — catálogo completo + campo de busca editável
  - `category-filter.spec.ts` — filtro por categoria + estado vazio
  - `add-to-cart.spec.ts` — carrinho e badge no navbar
  - `save-as-pdf.spec.ts` — download do PDF, estados de loading/disabled, viewport 360px
  - `responsive.spec.ts` — larguras 360/640/768/1440px sem overflow
  - `cart-management.spec.ts` — carrinho editável, totais, estado vazio
  - `checkout.spec.ts` — fluxo Pix/cartão, falha e retentar, guard de carrinho vazio
  - `search.spec.ts` — busca ao vivo insensível a acento/caixa, interseção com categoria
  - `profile.spec.ts` — edição do perfil, validações, dados na entrega do checkout,
    histórico de vendas (header + 60 linhas, layout sem overflow a 375px)

## Notas

- Todo o estado (carrinho, perfil, pedidos, busca) é em memória; recarregar a página
  reinicia o estado (sem backend, sem persistência).
- As fotos dos produtos vêm do Wikimedia Commons e são servidas como assets locais em
  `src/assets/products/` — fontes e licenças em `src/assets/products/ATTRIBUTION.md`.
- `npm audit` reporta avisos herdados do Angular 17 e de tooling de desenvolvimento;
  a versão do framework é um requisito do projeto.
