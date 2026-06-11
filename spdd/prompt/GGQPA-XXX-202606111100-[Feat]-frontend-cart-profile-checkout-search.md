# HortiExpress — Carrinho Editável, Perfil, Checkout Simulado, Busca Funcional e Refinamento Visual Formal

## Requirements

Evoluir a vitrine HortiExpress (Angular 17, 100% client-side) de catálogo somente-leitura para uma jornada de compra completa **sem backend**: permitir que o shopper gerencie o carrinho (ver, ajustar quantidades, remover, ver totais em BRL), edite um perfil de cliente mock, finalize um pagamento simulado que converte o carrinho em pedido confirmado, e busque produtos por nome a partir do navbar compondo com o filtro de categoria existente — tudo sobre estado em memória (signals). Simultaneamente, elevar a identidade visual a um tom formal/corporativo, reduzindo ícones a usos estritamente funcionais, sem regressão das funcionalidades existentes (catálogo, filtro, badge do carrinho, exportação em PDF) nem dos gates de qualidade (Jest 100%, Playwright e2e, build limpo).

## Entities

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

class PaymentDetails {
    +PaymentMethod method
    +string cardNumber
    +string cardHolder
    +string cardExpiry
    +string cardCvv
}

class PaymentMethod {
    <<enumeration>>
    PIX
    CARTAO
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

CartItem "N" --> "1" Product : references
CartLine "1" --> "1" Product : projects
CartLine ..> CartItem : derived from
Order "1" --> "N" OrderItem : contains
Order --> UserProfile : delivery snapshot
PaymentDetails --> Order : finalizes into
Order --> CheckoutState : lifecycle
```

**Decisões conservadoras**: `Product`, `CartItem`, `Category`, `ProductBadge` e `PdfExportState` permanecem **inalterados**. `CartLine` é projeção *somente leitura* (computed) — não substitui `CartItem` como fonte de verdade. `Order`/`OrderItem` são snapshots imutáveis criados na confirmação (preço congelado no momento da compra). `PaymentDetails` é dado transitório de formulário — nunca armazenado.

## Approach

1. **Navegação e páginas (multi-page client-side)**:
   - Adicionar rotas `/carrinho` (CartPage), `/perfil` (ProfilePage) e `/checkout` (CheckoutPage) ao lado de `''` (HomePage), mais wildcard `**` → redirect `''`.
   - Manter o padrão smart/dumb vigente: páginas injetam serviços e compõem componentes apresentacionais `OnPush`.
   - Navbar passa a navegar: botão do carrinho → `/carrinho`; ícone de conta → `/perfil`; logo → `''`. Decisão: reaproveitar o Navbar nas novas páginas (fora do `#site-shell`, que segue exclusivo da Home para o PDF).

2. **Estado e serviços (signals, sem backend)**:
   - `CartService` evolui com `removeItem`, `decrementItem`, `clear`, e projeções `lines: Signal<CartLine[]>` e `totalPrice: Signal<number>` (injeta `ProductService` para resolver preços) — atualizações imutáveis como hoje.
   - Novo `ProfileService`: signal de `UserProfile` com mock inicial plausível + `updateProfile`.
   - Novo `CheckoutService`: máquina de estados `IDLE→PROCESSING→SUCCESS|ERROR` espelhando o padrão validado do `PdfExportService`, com atraso simulado e gatilho de erro **determinístico** (cartão terminado em `0000` falha) para testes confiáveis; sucesso gera `Order`, esvazia o carrinho e guarda `lastOrder`.
   - Novo `SearchService`: signal `term` + `normalize()` (lowercase + remoção de acentos via NFD) — fonte única do termo de busca, sobrevivendo à navegação.

3. **Busca composta (catálogo inteiro)**:
   - Navbar emite `searchChanged` a cada input; HomePage repassa ao `SearchService`.
   - `visibleProducts` da Home = categoria ativa ∩ termo normalizado (match parcial em `name`); termo vazio restaura a grade da categoria; sem interseção → reuso do estado "Nenhum produto encontrado" (FR-004).

4. **Pagamento simulado e tratamento de erro**:
   - Sem gateway/rede: `finalizePayment(details)` valida pré-condições (carrinho não vazio), simula processamento (~1,2s) e resolve para SUCCESS ou ERROR; ERROR exibe mensagem com retry (mesma UX do PDF export).
   - Erros de formulário (perfil e cartão) tratados por validação reativa no cliente com mensagens inline padronizadas — o equivalente frontend do "exception handling" unificado: um componente/padrão único de erro de campo + estado de erro de serviço por signal.

5. **Refinamento visual formal**:
   - Tokens: tipografia mais sóbria (pesos 400/600, letter-spacing discreto em headings), paleta neutra (cinzas frios) mantendo o verde da marca como acento único, raios menores (8–10px), sombras sutis.
   - Ícones reduzidos aos funcionais: busca, carrinho, conta, remover/quantidade e fechar. Remover ícones decorativos (caminhão do hero, seta do "Ver todos", sociais do footer viram links textuais, ícone do promo strip). Sem emojis na UI.
   - Copys revisadas para tom profissional; formulários com layout corporativo (labels acima, espaçamento generoso, botões primário/secundário consistentes).

6. **Qualidade (constituição)**:
   - Spec Jest por artefato novo/alterado até 100% global; e2e Playwright por fluxo novo (`cart-management`, `profile`, `checkout`, `search`) + atualização dos existentes se seletores mudarem; build de produção + serve verificados ao final; commits convencionais por tarefa.

## Structure

### Inheritance Relationships
1. Todos os componentes novos são standalone com `ChangeDetectionStrategy.OnPush` (sem NgModule, sem herança de classe).
2. `PaymentMethod`, `CheckoutState` são enums TypeScript string-backed (padrão de `ProductBadge`/`PdfExportState`).
3. `CartLine`, `Order`, `OrderItem`, `UserProfile`, `PaymentDetails` são interfaces puras em `core/models`.

### Dependencies
1. `HomePage` injeta `ProductService`, `CategoryService`, `CartService`, `PdfExportService`, `SearchService`.
2. `CartPage` injeta `CartService` e `Router`; `ProfilePage` injeta `ProfileService` e `FormBuilder`; `CheckoutPage` injeta `CartService`, `ProfileService`, `CheckoutService`, `FormBuilder`, `Router`.
3. `CartService` injeta `ProductService` (resolução de `CartLine`); `CheckoutService` injeta `CartService` e `ProfileService`.
4. `Navbar` (dumb) ganha `output searchChanged` e navegação via `routerLink` — sem injeção de serviços.
5. Páginas novas reutilizam `Navbar` e `Footer` existentes; `IconButton`/`PriceTag` reutilizados onde couber.

### Layered Architecture
1. **Pages (smart)**: HomePage, CartPage, ProfilePage, CheckoutPage — estado, composição, handlers.
2. **Components (dumb)**: Navbar, Hero, CategoryTabs, ProductGrid, ProductCard, PromoStrip, Footer + novos CartLineItem (linha do carrinho) e FormField (wrapper de campo com label/erro) — só `input()`/`output()`.
3. **Services (signals)**: Product, Category, Cart (evoluído), Search (novo), Profile (novo), Checkout (novo), PdfExport (intocado).
4. **Models**: interfaces/enums em `core/models`.
5. **Error/feedback layer**: estados de serviço via signal (PROCESSING/ERROR com retry) + validação reativa inline nos formulários — padrão único em todo o app.

## Operations

### Create Models — `core/models/user-profile.model.ts`, `core/models/order.model.ts`, `core/models/checkout-state.model.ts`
1. Responsibility: tipos do perfil, pedido e ciclo de pagamento.
2. Conteúdo:
   - `UserProfile { fullName; email; phone; street; city; zipCode }` (todos `string`).
   - `PaymentMethod` enum (`PIX`, `CARTAO`); `PaymentDetails { method: PaymentMethod; cardNumber?; cardHolder?; cardExpiry?; cardCvv? }`.
   - `OrderItem { productId; name; unit; unitPrice; quantity; lineTotal }`; `Order { id; items: OrderItem[]; total; deliveryTo: UserProfile; createdAt: Date }`.
   - `CheckoutState` enum (`IDLE`, `PROCESSING`, `SUCCESS`, `ERROR`).
3. Constraints: interfaces puras; sem classes; sem lógica.

### Update Service — `CartService` (`core/services/cart.service.ts` + spec)
1. Novos métodos (todos com atualização imutável do array interno):
   - `removeItem(productId: string): void` — remove a linha inteira.
   - `decrementItem(productId: string): void` — quantidade−1; remove a linha quando chegaria a 0.
   - `clear(): void` — esvazia.
2. Novas projeções:
   - `lines: Signal<CartLine[]>` — computed: para cada `CartItem`, resolve o `Product` via `ProductService` e calcula `lineTotal = quantity × price` (itens cujo produto não exista são ignorados — branch coberta em teste).
   - `totalPrice: Signal<number>` — computed: Σ `lineTotal`.
3. Comportamento existente (`addItem`, `totalItemCount`, badge FR-006) inalterado.
4. Spec: cobre remoção, decremento (incluindo remoção no zero), clear, lines/totalPrice (com 2+ produtos), produto inexistente, e regressão do comportamento atual — 100%.

### Create Service — `SearchService` (`core/services/search.service.ts` + spec)
1. Estado: `term: Signal<string>` (writable interno + `asReadonly`).
2. Métodos: `setTerm(term: string): void`; `clear(): void`.
3. Util exportado: `normalizeText(value: string): string` — lowercase + `normalize('NFD')` + remoção de diacríticos (regex `\p{Diacritic}` ou faixa `̀-ͯ`).
4. Spec: set/clear, normalização ("Limão" ≡ "limao"), 100%.

### Create Service — `ProfileService` (`core/services/profile.service.ts` + spec)
1. Estado: `profile: Signal<UserProfile>` inicializado com mock plausível (ex.: "Maria Oliveira", e-mail/telefone/endereço fictícios em pt-BR).
2. Método: `updateProfile(profile: UserProfile): void` — substitui o estado (imutável).
3. Spec: valor inicial completo, atualização refletida no signal, 100%.

### Create Service — `CheckoutService` (`core/services/checkout.service.ts` + spec)
1. Estado: `state: Signal<CheckoutState>` (IDLE inicial); `lastOrder: Signal<Order | null>`.
2. Método `finalizePayment(details: PaymentDetails): Promise<void>`:
   - No-op se `state() === PROCESSING`.
   - Pré-condição: `CartService.lines()` não vazio; caso vazio → `ERROR` imediato.
   - `state.set(PROCESSING)` → `await delay(1200)` (delay injetável/configurável para teste com fake timers).
   - Falha determinística: `method === CARTAO && cardNumber?.endsWith('0000')` → `ERROR`.
   - Sucesso: monta `Order` (id `ped-<timestamp>`, snapshot das lines em `OrderItem[]`, `total = totalPrice()`, `deliveryTo = ProfileService.profile()`, `createdAt = new Date()`), `lastOrder.set(order)`, `CartService.clear()`, `state.set(SUCCESS)`.
   - `reset(): void` — volta a IDLE (usado ao iniciar novo fluxo).
3. Spec: mocks de Cart/Profile, fake timers; cobre sucesso (pedido montado, carrinho limpo), erro por cartão `0000`, erro por carrinho vazio, no-op em PROCESSING, retry após ERROR, reset — 100%.

### Update Component — `Navbar` (`components/navbar/` + spec)
1. Busca funcional: remover `readonly`; `input` com `(input)` → `output searchChanged = output<string>()`; placeholder "Buscar produtos…"; `aria-label`.
2. Navegação: envolver o cart control num link/click → `routerLink="/carrinho"`; ícone de conta → `routerLink="/perfil"`; logo → `routerLink="/"`. Importar `RouterLink`.
3. Badge FR-006 inalterada.
4. Spec: emissão do termo digitado, presença dos routerLinks (via `RouterTestingHarness` ou atributo `href`), regressões da badge — 100%.

### Update Page — `HomePage` (`pages/home/` + spec)
1. Injetar `SearchService`; `visibleProducts` passa a computed de categoria ∩ termo: filtra `productsByCategory(selectedCategoryId())` por `normalizeText(p.name).includes(normalizeText(term))` quando termo não vazio.
2. Bind `(searchChanged)` do Navbar → `searchService.setTerm($event)`.
3. `#site-shell` e controle de PDF intactos.
4. Spec: busca filtra (com acento e sem), termo vazio restaura, busca+categoria compõem, estado vazio aparece — 100%.

### Create Component — `FormField` (`components/shared/form-field/` + spec)
1. Dumb wrapper de campo: inputs `label: string`, `error: string | null`; projeta o controle via `<ng-content>`; renderiza `<label>` acima e mensagem de erro abaixo apenas quando `error` não nulo.
2. Estilo corporativo (label 12px/600 uppercase discreto, erro em `--color-danger`).
3. Spec: label renderizada, erro condicional — 100%.

### Create Page — `CartPage` (`pages/cart/` + e2e `e2e/cart-management.spec.ts`)
1. Composição: `Navbar` + conteúdo + `Footer`. Título "Seu carrinho".
2. Lista de `lines()`: por linha — foto (img), nome, unidade, preço unitário (`PriceTag`/CurrencyPipe pt-BR), controles − / quantidade / + (`decrementItem`/`addItem`), remover (`removeItem`, com `aria-label="Remover <nome>"`), subtotal da linha.
3. Resumo: total (`totalPrice()` em BRL) + botão primário "Finalizar compra" → `routerLink="/checkout"`.
4. Estado vazio: mensagem formal + link "Voltar ao catálogo" (`routerLink="/"`); botão de checkout ausente.
5. Spec Jest (página) + e2e: adicionar 2 produtos na Home → ver linhas e total corretos → +/− altera total e badge → remover último item → estado vazio e badge oculta.

### Create Page — `ProfilePage` (`pages/profile/` + e2e `e2e/profile.spec.ts`)
1. Reactive Form (FormBuilder) inicializado de `ProfileService.profile()`: `fullName` (required, min 3), `email` (required, email), `phone` (required, padrão `\(\d{2}\)\s?\d{4,5}-\d{4}` ou dígitos 10–11), `street` (required), `city` (required), `zipCode` (required, `\d{5}-?\d{3}`).
2. Campos via `FormField` com mensagens de erro específicas; erros só após `touched`.
3. Salvar: válido → `updateProfile(form.value)` + feedback de sucesso ("Dados atualizados"); inválido → `markAllAsTouched`, sem salvar.
4. Spec Jest: inicialização, validações por campo, salvar válido/inválido, feedback — 100%. E2e: editar nome/e-mail, salvar, recarregar rota (estado em memória — verificar dentro da mesma sessão de navegação via voltar/entrar), validação de e-mail inválido.

### Create Page — `CheckoutPage` (`pages/checkout/` + e2e `e2e/checkout.spec.ts`)
1. Guard de conteúdo: se `lines()` vazio e `state() !== SUCCESS` → mensagem "Seu carrinho está vazio" + link ao catálogo (sem formulário).
2. Seções: (a) resumo do pedido (linhas + total BRL); (b) entrega — dados de `profile()` somente leitura + link "Editar perfil" → `/perfil`; (c) pagamento — radio PIX/Cartão; campos de cartão (número 16 dígitos, titular, validade `MM/AA`, CVV 3–4) exibidos e `required` apenas quando Cartão (validadores dinâmicos no troca de método).
3. Submit "Confirmar pagamento": desabilitado em PROCESSING (com indicador "Processando pagamento…"); ERROR → mensagem + "Tentar novamente"; SUCCESS → tela de confirmação com nº do pedido (`lastOrder().id`), total e botão "Voltar à loja" (→ `/`, com `checkoutService.reset()`).
4. Spec Jest (CheckoutService mockado por signal writable, como o padrão do PDF na Home): guard vazio, troca de método ajusta validadores, estados PROCESSING/ERROR/SUCCESS, submit chama serviço — 100%. E2e: fluxo feliz completo (add → carrinho → checkout PIX → confirmação → badge zerada) + erro determinístico com cartão `…0000` e retry.

### Update Routing — `app.routes.ts` (+ spec de `app.config`/rotas)
1. Rotas: `''` HomePage, `'carrinho'` CartPage, `'perfil'` ProfilePage, `'checkout'` CheckoutPage, `'**'` → redirectTo `''`.
2. Usar `loadComponent` (lazy) para as 3 novas páginas — mantém o bundle inicial dentro do budget.

### Refine Visual — tokens e componentes (formal, menos ícones)
1. `_tokens.scss`: neutros frios (`--color-text-primary: #1f2421`, secundário/terciário coerentes), `--radius-lg: 10px`, nova `--shadow-card: 0 1px 2px rgba(15, 23, 18, .06)`; manter verde `#3a9a2e` como acento.
2. Hero: remover ícone do caminhão (tag textual), copy mantida, botões com peso 600.
3. ProductGrid: "Ver todos" sem seta (link textual) ou removido.
4. PromoStrip: remover bloco de ícone; layout tipográfico.
5. Footer: substituir ícones sociais por links textuais "Instagram · WhatsApp · Facebook" (mantêm aria-labels).
6. Navbar: manter apenas busca/carrinho/conta (remover folha do logo → monograma "H" tipográfico no círculo verde).
7. Atualizar `core/icons.ts` removendo ícones que ficarem sem uso (manter PDF, busca, carrinho, conta, +/−/x do carrinho).
8. Specs/e2e afetados atualizados na mesma tarefa; e2e `responsive.spec.ts` deve continuar verde.

### Update Docs & Final Gates
1. `README.md`: novas rotas/fluxos, simulação de pagamento (cartão `…0000` = erro), busca, nota visual.
2. Rodar `npx jest --coverage` (threshold 100), `npx playwright test` completo, `npm run build` + `npm start` — tudo verde antes de declarar pronto.
3. Commits convencionais por tarefa; push na branch de feature; sem commits na main.

**Ordem de execução**: Models → CartService → Search/Profile/Checkout services → FormField → Navbar/HomePage (busca+navegação) → CartPage → ProfilePage → CheckoutPage → rotas lazy → refinamento visual → docs/gates. Cada bloco com testes antes de avançar.

## Norms

1. **Componentes**: standalone, `ChangeDetectionStrategy.OnPush`, `input()`/`input.required()`, `output()`; dumb components sem injeção de serviços; template strings simples no decorator (padrão do projeto) com SCSS próprio.
2. **Serviços**: `@Injectable({ providedIn: 'root' })`; estado privado em `signal()` exposto via `.asReadonly()`; derivações em `computed()`; mutações imutáveis (novos arrays/objetos).
3. **Formulários**: Reactive Forms com `NonNullableFormBuilder`; erros exibidos apenas com `touched`; mensagens pt-BR específicas por validador; padrão `FormField` para todo campo.
4. **Erros/estados assíncronos**: máquina IDLE/PROCESSING|EXPORTING/ERROR via signal de serviço; botão desabilitado durante processamento; mensagem de erro com ação de retry — mesmo padrão do `PdfExportService` (consistência app-wide).
5. **Moeda/locale**: todo valor monetário via `CurrencyPipe` `'BRL':'symbol':'1.2-2':'pt-BR'`; specs registram `localePt`.
6. **Ícones**: somente via `APP_ICONS` (`core/icons.ts`) + `TablerIconsProvider.pick(APP_ICONS)` em TestBed; nenhum ícone decorativo novo.
7. **Testes**: Jest/jest-preset-angular, spec ao lado do arquivo, `fixture.componentRef.setInput`, mocks de serviço por objeto com signals writable; e2e Playwright em `e2e/` com seletores por classe estável/aria-label.
8. **Commits**: Conventional Commits por tarefa (`feat:`, `fix:`, `test:`, `docs:`, `style:`), trailer de coautoria padrão do projeto.

## Safeguards

1. **Estaticidade (inviolável)**: nenhuma chamada HTTP/rede em runtime; estado some ao recarregar a página — comportamento aceito e documentado.
2. **Cobertura**: `jest --coverage` global 100% (statements/branches/functions/lines) — threshold já configurado; nenhuma tarefa fecha abaixo disso.
3. **Regressões proibidas**: e2e existentes (browse-catalog, category-filter, add-to-cart, save-as-pdf, responsive) devem passar sem afrouxar asserts; badge do carrinho continua oculta em 0 (FR-006); "Nenhum produto encontrado" preservado (FR-004); PDF exporta a Home (`#site-shell`) — fluxos novos não entram no PDF.
4. **Integridade do carrinho**: `quantity` inteiro ≥ 1; linha removida ao chegar a 0; totais sempre = Σ(quantity × price); nunca mutar `Product` mock.
5. **Checkout**: impossível confirmar com carrinho vazio (guard de página + pré-condição no serviço — defesa dupla); sucesso obrigatoriamente esvazia o carrinho e gera `Order` com preços congelados; cartão `…0000` deve falhar de forma determinística (contrato de teste).
6. **Validação**: e-mail/telefone/CEP/nº de cartão validados por formato no cliente; mensagens não expõem detalhes técnicos; nenhum dado de pagamento é logado ou persistido.
7. **Performance**: páginas novas via `loadComponent` (lazy); bundle inicial ≤ 500 kB (budget vigente); busca é filtro síncrono em memória (sem debounce obrigatório para 9 itens, mas input não pode travar digitação).
8. **Acessibilidade**: todos os controles com `aria-label` significativo (remover item, quantidade, busca); formulários com `<label>` associadas; estados de erro com `role="alert"`.
9. **Visual**: verde da marca preservado; fotos reais de produto mantidas; nenhum emoji em UI; ícones restritos à lista funcional definida; breakpoints 360–1440px sem overflow (e2e responsivo como verificação).
10. **Build/run gate**: `npm run build` (produção) e `npm start` sem erros antes de qualquer declaração de pronto; commits semânticos por tarefa; PR contra `main` ao final.
