# Feature Specification: Histórico de Vendas no Perfil

**Feature Branch**: `003-sales-history-profile`

**Created**: 2026-06-16

**Status**: Draft

**Input**: User description: "adicione uma sessão no perfil do usuario onde deve ter uma tabela de todas as vendas, a tabela deve ter os header e 60 itens simulando que foi vendido"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Visualizar histórico de vendas no perfil (Priority: P1)

Como usuário autenticado, ao acessar minha página de perfil, quero ver uma nova seção "Minhas vendas" contendo uma tabela com o histórico de itens vendidos, para acompanhar o que já foi vendido sem precisar sair da página de perfil.

**Why this priority**: É a única funcionalidade pedida nesta feature; sem ela não há entrega.

**Independent Test**: Acessar `/perfil`, rolar até a nova seção e confirmar que uma tabela é exibida com cabeçalho de colunas e múltiplas linhas de itens vendidos.

**Acceptance Scenarios**:

1. **Given** o usuário está na página de perfil, **When** a página termina de carregar, **Then** uma seção "Minhas vendas" é exibida abaixo da seção de dados pessoais, contendo uma tabela.
2. **Given** a seção "Minhas vendas" está visível, **When** o usuário observa a tabela, **Then** a primeira linha exibe o cabeçalho com o nome de cada coluna (ex.: produto, quantidade, preço unitário, total, data da venda) e as linhas seguintes exibem 60 itens vendidos simulados.
3. **Given** a tabela tem 60 linhas de dados, **When** o usuário rola a tabela, **Then** todas as 60 linhas permanecem acessíveis (por rolagem ou paginação) sem quebrar o layout da página.

---

### Edge Cases

- O que acontece se a tela for estreita (mobile)? A tabela deve permanecer legível, com rolagem horizontal/vertical se necessário, sem sobrepor outros elementos do perfil.
- O que acontece se o usuário não tiver nenhuma venda real? Como os dados são simulados nesta versão, a tabela sempre exibe os 60 itens fixos, independentemente de o usuário ter ou não vendas reais.
- O que acontece se os valores monetários forem grandes ou com muitas casas decimais? Os valores devem ser exibidos formatados como moeda (ex.: R$ 0,00).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O sistema DEVE exibir, na página de perfil do usuário, uma nova seção identificada como "Minhas vendas" (ou título equivalente), posicionada após a seção de dados pessoais existente.
- **FR-002**: A seção DEVE conter uma tabela com uma linha de cabeçalho indicando o nome de cada coluna.
- **FR-003**: As colunas da tabela DEVEM incluir, no mínimo: produto vendido, quantidade, preço unitário, valor total da linha e data da venda.
- **FR-004**: A tabela DEVE exibir exatamente 60 itens (linhas de dados) simulando vendas já realizadas.
- **FR-005**: Os dados dos 60 itens são simulados/estáticos (mock), não exigindo integração com um backend real de vendas nesta versão.
- **FR-006**: Os valores monetários exibidos na tabela DEVEM estar formatados como moeda brasileira (R$).
- **FR-007**: As datas exibidas na tabela DEVEM estar formatadas em padrão de data brasileiro (dd/mm/aaaa).
- **FR-008**: A tabela DEVE permanecer legível e utilizável em telas de largura reduzida (mobile), permitindo rolagem quando necessário.
- **FR-009**: A seção de histórico de vendas DEVE ser visível apenas para o usuário autenticado em sua própria página de perfil, seguindo o mesmo controle de acesso já aplicado ao restante da página de perfil.

### Key Entities *(include if feature involves data)*

- **Item de Venda (linha da tabela)**: Representa um registro simulado de venda, com atributos: nome do produto, quantidade vendida, preço unitário, valor total da venda e data da venda. Não possui relação persistida com produtos ou pedidos reais nesta versão — é um conjunto de dados fixo gerado para demonstração.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% dos usuários que acessam a página de perfil conseguem visualizar a seção "Minhas vendas" sem ações adicionais.
- **SC-002**: A tabela exibe corretamente o cabeçalho e exatamente 60 linhas de itens simulados em todos os carregamentos da página.
- **SC-003**: A seção de vendas não aumenta o tempo de carregamento perceptível da página de perfil (carregamento permanece abaixo de 2 segundos em condições normais).
- **SC-004**: A tabela permanece totalmente legível e sem quebra de layout em larguras de tela a partir de 320px.

## Assumptions

- Os 60 itens de venda são dados estáticos/mockados embutidos no frontend, sem necessidade de criar endpoint de backend nesta versão.
- "Tabela de todas as vendas" refere-se a uma lista única e simples (sem filtros, ordenação ou paginação avançada) nesta primeira versão — esses recursos podem ser adicionados em iterações futuras.
- Os nomes de produtos usados nos dados simulados seguirão o catálogo de produtos já existente no sistema (ex.: hortifrúti), mantendo consistência visual com o restante da aplicação.
- Não há requisito de exportação (PDF/CSV) da tabela de vendas nesta versão.
- A seção é somente leitura; não há ações de edição ou exclusão de itens de venda nesta versão.
