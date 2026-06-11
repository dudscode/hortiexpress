# SPDD Analysis: HortiExpress — Fluxos de Carrinho, Perfil, Pagamento e Busca (estático) + Refinamento Visual Formal

## Original Business Requirement

> Preciso que agora evolua e  finalize todas as funcionalidades desse app, por enquanto ta estatico e deve continuar assim, mas crie os cenarios de incluir no carrinho, alterar/editar perfil, finalizar pagamento, buscar as frutas funcionando... use menos icones, precisa ser algo formal também não infantil e amador

*(Fonte: `requirements-v2.md`, preservado na íntegra.)*

## Domain Concept Identification

### Existing Concepts (from codebase)

- **Product**: item do catálogo (id, nome, foto, categoria, unidade, preço BRL, badge) — fonte estática em `ProductService` (9 produtos, signals); relaciona-se a Category (N:1) e a CartItem (1:N referencial).
- **Category**: agrupamento de filtragem (7 categorias, "Todos" default) — `CategoryService`; governa a grade visível via `HomePage.selectedCategoryId`.
- **Cart / CartItem**: carrinho em memória — `CartService` expõe `items`, `totalItemCount` (computed) e **apenas `addItem`**; hoje o carrinho não é visualizável nem editável; o ícone do navbar mostra somente a contagem.
- **PdfExportState / PdfExportService**: exportação da vitrine em PDF — deve continuar funcionando após qualquer mudança de layout/rotas (captura o `#site-shell` da Home).
- **Site Shell / HomePage**: única página roteada (`''`); compõe Navbar, Hero, CategoryTabs, ProductGrid, PromoStrip, Footer. O campo de busca do Navbar é **decorativo** (input `readonly`, sem output).

### New Concepts Required

- **UserProfile**: dados do cliente (ex.: nome, e-mail, telefone, endereço de entrega) — inexistente no código; novo serviço com estado em memória, editável; alimenta o Checkout (endereço/identificação do pedido).
- **Checkout / Order**: consolidação do carrinho em um pedido (itens, subtotal por linha, total em BRL, dados de entrega e pagamento) — novo; consome Cart + UserProfile; "finalizar pagamento" é **simulado** (sem gateway), resultando em confirmação e esvaziamento do carrinho.
- **PaymentMethod / PaymentResult (simulados)**: representação estática do meio de pagamento (ex.: cartão/Pix fictícios) e do desfecho (sucesso/erro simulado) — estado transitório de UI, sem persistência.
- **ProductSearch (query de busca)**: termo digitado no Navbar que filtra o catálogo por nome — novo estado da Home/serviço; precisa compor com o filtro de categoria já existente.
- **CartView (carrinho editável)**: visualização do carrinho com quantidade por item, remoção e totais monetários — exige evolução do `CartService` (remover/decrementar/limpar, total em R$) que hoje só incrementa.

### Key Business Rules

- **Estaticidade preservada**: nenhuma chamada de rede/backend; todos os novos fluxos operam sobre dados mock em memória (regra explícita do requisito). Estado não persiste entre sessões (consistente com o spec original).
- **Integridade do carrinho**: quantidades inteiras ≥ 1; item com quantidade 0 sai do carrinho; total monetário = Σ(quantidade × preço do Product referenciado); badge do navbar continua oculta com carrinho vazio (FR-006 vigente).
- **Pedido só com carrinho não vazio**: "finalizar pagamento" exige ≥ 1 item; após confirmação simulada, o carrinho é esvaziado e o usuário recebe confirmação do pedido.
- **Busca compõe com categoria**: o resultado visível = produtos da categoria ativa ∩ termo de busca (match por nome, insensível a maiúsculas/acentos); busca vazia restaura a grade da categoria; sem resultados → reutiliza o estado "Nenhum produto encontrado" (FR-004).
- **Perfil válido para checkout**: campos essenciais do perfil (nome, e-mail, endereço) validados em formato no cliente; o checkout reutiliza esses dados.
- **Identidade visual formal**: reduzir uso de ícones (manter apenas os funcionais: carrinho, busca, fechar/voltar), tipografia e cores mais sóbrias, sem emojis na UI; as fotos reais de produtos (assets locais) permanecem.

## Strategic Approach

### Solution Direction

Evoluir a SPA Angular 17 existente de uma vitrine de página única para um fluxo multi-página **totalmente client-side**, reaproveitando a arquitetura vigente (standalone components, smart pages + dumb components, serviços `providedIn: 'root'` com signals):

1. **Novas rotas/páginas smart**: `/carrinho` (CartPage), `/perfil` (ProfilePage), `/checkout` (CheckoutPage) ao lado da Home — navegação via Router (o ícone do carrinho no navbar passa a navegar; CTAs deixam de ser placeholders onde fizer sentido).
2. **Evolução de serviços**: `CartService` ganha remoção/decremento/limpeza e totais monetários (computed); novos `ProfileService` (perfil mock editável) e `CheckoutService`/estado de pedido (simulação de pagamento com estados IDLE→PROCESSING→SUCCESS|ERROR, espelhando o padrão já validado no `PdfExportService`).
3. **Busca funcional**: o Navbar emite o termo digitado (deixa de ser readonly); a Home compõe `searchTerm` + `selectedCategoryId` num único `visibleProducts` computed — mesmo fluxo unidirecional smart/dumb já usado no filtro de categoria.
4. **Refinamento visual formal**: revisão dos tokens (`_tokens.scss`) e dos componentes para reduzir ícones decorativos (hero tag, "Ver todos", sociais do footer), adotar tom mais sóbrio (paleta, pesos tipográficos, espaçamentos) mantendo o verde da marca; formulários (perfil/checkout) com visual corporativo usando Reactive Forms.
5. **Qualidade sob a constituição vigente**: cada novo serviço/componente com spec Jest (cobertura 100%) e cada fluxo novo com spec Playwright e2e, como nas fases anteriores; o e2e de PDF e os existentes não podem regredir.

### Key Design Decisions

- **Páginas roteadas vs. modais/drawers para carrinho-perfil-checkout**: páginas roteadas dão URLs testáveis, simplificam e2e e mantêm o padrão smart-page existente; modais economizariam navegação mas concentrariam estado na Home → **recomendação: páginas roteadas** (carrinho pode ter atalho visual no navbar).
- **Onde vive o termo de busca**: estado local da Home (simples, mas a busca some ao navegar) vs. signal em serviço (`ProductService`/novo `SearchService`) → **recomendação: signal em serviço**, consistente com o restante do estado global e testável isoladamente.
- **Simulação de pagamento**: resolução imediata vs. assíncrona com atraso artificial e possibilidade de erro → **recomendação: assíncrona simulada** (Promise + estados), pois exercita loading/erro/retry exigidos pelo padrão do app e melhora o realismo sem backend.
- **Escopo da busca**: "buscar as frutas" — limitar a frutas vs. catálogo inteiro → **recomendação: catálogo inteiro** (interpreta-se "frutas" como sinédoque dos produtos; busca composta com categoria cobre o caso literal selecionando a categoria Frutas). Registrado como ambiguidade a confirmar.
- **Redução de ícones**: remover biblioteca de ícones vs. manter e usar pontualmente → **recomendação: manter `angular-tabler-icons`** apenas para ícones funcionais (carrinho, busca, remoção), eliminando os decorativos; trocar a biblioteca inteira seria custo sem ganho.

### Alternatives Considered

- **NgRx/store dedicado para pedido e perfil**: rejeitado — signals em serviços já cobrem o escopo (decisão registrada no research.md original) e a constituição preza simplicidade testável.
- **Persistência em `localStorage`**: rejeitada por ora — o requisito pede que continue estático e o spec original assume estado por sessão; pode ser evolução futura isolada nos serviços.
- **Gateway de pagamento fake via API externa**: rejeitado — violaria a restrição de estaticidade (sem rede).

## Risk & Gap Analysis

### Requirement Ambiguities

- **"Finalizar pagamento"**: não define meios de pagamento, campos do formulário nem o que constitui sucesso; assumida simulação com validação de formato e confirmação fictícia — confirmar expectativa.
- **"Buscar as frutas"**: literalmente só frutas ou todo o catálogo? Assumido catálogo inteiro composto com o filtro de categoria.
- **"Alterar/editar perfil"**: campos do perfil não especificados (assumidos: nome, e-mail, telefone, endereço de entrega); não há autenticação — perfil único mock.
- **"Menos ícones / formal"**: critério estético subjetivo; necessário checkpoint visual com o usuário após o refinamento (quais ícones sobrevivem, tom da paleta).
- **"Finalize todas as funcionalidades"**: itens decorativos remanescentes (CTAs do hero, "Ver todos", links do footer, cupom HORTI10) — quais devem ganhar comportamento e quais permanecem estáticos?

### Edge Cases

- **Checkout com carrinho vazio**: acesso direto à rota `/checkout` sem itens — deve redirecionar/bloquear com mensagem.
- **Busca + categoria sem interseção**: termo válido numa categoria errada → estado vazio claro (reuso do FR-004) sem confundir com "categoria vazia".
- **Remoção do último item no carrinho**: badge do navbar deve sumir (FR-006) e a página de carrinho mostrar estado vazio com caminho de volta ao catálogo.
- **Normalização de acentos na busca**: "limao" deve encontrar "Limão siciliano"; definir normalização NFD no comparador.
- **PDF pós-mudanças**: a captura do `#site-shell` deve continuar íntegra com a Home refinada (e, decisão a tomar: o PDF exporta apenas a Home ou também as novas páginas?).
- **Edição de perfil descartada**: navegação para fora do formulário com alterações não salvas — definir se há confirmação ou descarte silencioso.

### Technical Risks

- **Regressão de cobertura/e2e**: a constituição exige 100% Jest + e2e por fluxo; o crescimento (3 páginas + 2 serviços + formulários) multiplica a superfície de teste — mitigar implementando por user story com checkpoints, como nas fases 1–7.
- **Composição de filtros reativa**: busca + categoria num único computed pode gerar estados inconsistentes se o termo viver em dois lugares — mitigar centralizando o termo num único signal de serviço.
- **Formulários e validação**: primeiro uso de Reactive Forms no projeto (nenhum form real existe hoje); padrão de validação/erro precisa ser definido e replicado em perfil e checkout.
- **Refinamento visual amplo**: tocar tokens e SCSS de quase todos os componentes pode quebrar asserts visuais dos e2e existentes (classes/breakpoints) — mitigar mantendo seletores estáveis e rodando a suíte completa após cada etapa.

### Acceptance Criteria Coverage

*(O requisito não traz ACs formais; os critérios abaixo são derivados das funcionalidades pedidas.)*

| AC# | Description | Addressable? | Gaps/Notes |
|-----|-------------|--------------|------------|
| 1 | Incluir no carrinho com cenário completo (ver itens, ajustar quantidade, remover, totais em BRL) | Yes | Exige evolução do CartService (hoje só incrementa) + nova CartPage |
| 2 | Alterar/editar perfil com dados mock editáveis e validação de formato | Yes | Campos assumidos (nome, e-mail, telefone, endereço) — confirmar lista |
| 3 | Finalizar pagamento simulado (formulário, processamento, confirmação, carrinho esvaziado) | Yes | Sucesso/erro simulados; sem gateway real (restrição de estaticidade) |
| 4 | Busca de produtos funcionando no navbar, composta com filtro de categoria | Yes | Assumido catálogo inteiro, match por nome sem acentos — confirmar escopo "frutas" |
| 5 | App permanece 100% estático (sem backend/rede) | Yes | Todos os novos estados em signals/memória |
| 6 | Visual formal com menos ícones (não infantil/amador) | Partial | Critério subjetivo — requer validação visual do usuário após refinamento dos tokens/componentes |
