# SPDD Analysis: HortiExpress Storefront — Angular 17 Migration

## Original Business Requirement

> Preciso que com base no  hortiexpress_web_v2.html, você crie uma aplicação angula 17. Você deve sempre usar e separar em smart (pages) e dumb components, deve separar em components pensando em reaproveitamento, deve pensar em responsividade, deve  pode usar libs se necessario.

## Domain Concept Identification

#### Existing Concepts (from codebase)

The codebase is currently **greenfield** for application code — the only artifact is `hortiexpress_web_v2.html`, a static HTML/CSS mockup (no JS, no framework) of the HortiExpress storefront landing page. No Angular project, no `package.json`, no source tree exists yet. The mockup is the **specification of the UI** and defines the following conceptual building blocks:

- **Site Shell / Layout**: top-level wrapper (`.site`) containing navbar, hero, category bar, main content, and footer — the overall page composition.
- **Navbar**: brand/logo (HortiExpress), a search input (`.nav-search`, currently `readonly` — decorative in the mockup), a shopping cart icon with a numeric badge (`.cart-badge`, currently hardcoded "3"), and a user/account icon.
- **Hero / Promotional Banner**: a highlighted marketing section with a delivery-time tag ("Entrega em até 2h"), a title, a subtitle, two CTA buttons ("Ver produtos", "Nossas ofertas"), and a row of small "featured product" cards (emoji, name, price).
- **Category Tabs**: a horizontally scrollable bar of category filters (Todos, Frutas, Legumes, Verduras, Orgânicos, Ovos & laticínios, Ofertas), with one tab marked `active`.
- **Product Catalog Section**: a section header ("Destaques do dia" + "Ver todos" link) followed by a responsive grid of **Product Cards**. Each card has: an optional badge (e.g., "Oferta", "Novidade"), an emoji/visual, a name, a unit description (e.g., "kg", "dúzia", "bandeja 300g"), a price, and an "add to cart" button.
- **Promo Strip**: a banner advertising free shipping with an icon, title/subtitle text, and a coupon code (`HORTI10`).
- **Footer**: brand mark, navigational links (Sobre nós, Contato, Política de privacidade), and social media icons (Instagram, WhatsApp, Facebook).

The mockup uses **Tabler Icons** (`ti ti-*` classes, implies an external icon font/CDN dependency) and references undefined CSS custom properties (`var(--font-sans)`, `var(--color-text-primary)`, `var(--color-text-secondary)`, `var(--color-text-tertiary)`) — these are design tokens that exist outside the provided snippet and must be defined as part of the new application's global styles.

#### New Concepts Required

- **Angular Workspace/Application**: a new Angular 17 project (standalone-components style, since v17 favors standalone APIs) — does not exist yet.
- **Page (Smart) Components**: top-level route-connected components that own state and orchestrate data — at minimum a `HomePage` that composes the storefront layout.
- **Reusable (Dumb/Presentational) Components**: derived from each visual block in the mockup — e.g., `Navbar`, `Hero`, `CategoryTabs`, `ProductCard`, `ProductGrid`, `PromoStrip`, `Footer`, and smaller atoms like `Badge`, `IconButton`, `PriceTag` where reuse is evident (badges and price formatting repeat across hero cards and product cards).
- **Product Domain Model**: a `Product` entity (id, name, emoji/image, unit, price, category, badge/tag) — currently only present as static markup, needs to become a typed model + mock data source.
- **Category Domain Model**: a `Category` entity (id, label, icon) backing the category tabs and product filtering.
- **Cart State**: a cart concept (item count badge exists in the mockup) that needs a state representation (e.g., a `CartService` using Angular signals) so "add to cart" buttons and the badge are functionally connected.
- **Design Tokens / Theming**: the CSS custom properties referenced but undefined in the mockup (`--font-sans`, `--color-text-primary`, etc.) need to be formally defined in global styles for the new app.

#### Key Business Rules

- **Cart badge reflects cart item count**: the `.cart-badge` must update reactively as products are added (currently a static "3").
- **Category filter governs visible products**: selecting a category tab (Todos, Frutas, Legumes, Verduras, Orgânicos, Ovos & laticínios, Ofertas) should filter the product grid — implicit in the UI pattern, not yet wired to data.
- **Product badges are conditional/optional**: not every product has a badge ("Oferta", "Novidade") — the `ProductCard` must render this as an optional element.
- **Active category is visually distinct**: exactly one category tab is marked `active` at a time (single-selection state).
- **Responsive layout**: the product grid already uses `repeat(auto-fill, minmax(140px, 1fr))` and the category bar is horizontally scrollable — these responsive behaviors must be preserved and extended to the navbar/hero for smaller viewports (not addressed in the static mockup, which appears desktop-oriented).

## Strategic Approach

#### Solution Direction

Bootstrap a new **Angular 17 standalone-components application** (via Angular CLI) and translate the static mockup into a component tree organized under a clear **smart/dumb (pages/components)** split:

- **Pages (smart)**: `app/pages/home/home.page.ts` — owns/derives state (selected category, product list, cart) typically via injected services and signals, and passes data down to dumb components via `@Input()`/signal inputs, listening to outputs for events like "category selected" or "add to cart".
- **Shared/reusable (dumb) components**: `app/components/navbar`, `hero`, `category-tabs`, `product-grid`, `product-card`, `promo-strip`, `footer`, plus smaller shared atoms (`badge`, `price-tag`) — pure presentational components (`OnPush` change detection, inputs/outputs only, no service injection).
- **Core/shared layer**: `app/core` (services: `ProductService`, `CartService`, `CategoryService`) and `app/shared` (models/interfaces: `Product`, `Category`, `CartItem`; reusable pipes if needed, e.g., currency formatting already covered by Angular's built-in `currency` pipe with `pt-BR`/`BRL`).
- **Data flow**: `HomePage` → injects `ProductService`/`CategoryService`/`CartService` (signal-based) → derives filtered product list via a computed signal based on selected category → passes data + callbacks to `CategoryTabs`, `ProductGrid` (which composes `ProductCard`), `Navbar` (cart count via signal), `Hero`, `PromoStrip`, `Footer`.
- Each visual section of the mockup maps 1:1 to a component, each with its own scoped SCSS translated from the mockup's CSS classes, plus a shared `styles.scss`/tokens file defining the missing CSS variables (`--font-sans`, `--color-text-primary`, etc.) and any common design tokens (the green brand color `#3a9a2e`, spacing, etc.).

#### Key Design Decisions

- **State management**: Angular **signals** (built-in to v17) vs. NgRx → trade-off is NgRx adds boilerplate/dependency overhead for what is currently a small storefront with cart count + category filter. **Recommendation: use signals + simple injectable services** (`CartService`, `ProductService`) — sufficient for current scope, easy to evolve to NgRx later if state grows significantly.
- **Icon library**: keep **Tabler Icons** (as referenced by `ti ti-*` classes in the mockup, loaded via CDN `<link>` in `index.html`) vs. swap to an Angular-native icon library (e.g., `@tabler/icons-angular`, `lucide-angular`, Angular Material icons) → trade-off is visual fidelity to the mockup vs. tree-shaking/bundle control. **Recommendation: use the `@tabler/icons-angular` package** (or equivalent Tabler Angular bindings) so icons render as Angular components without relying on an external CDN font, while preserving the exact icon set used in the mockup. If no suitable package exists, fall back to the Tabler CDN font link in `index.html`.
- **Styling approach**: global CSS with custom properties (matching the mockup's structure, using plain CSS/SCSS per component) vs. utility-first framework (Tailwind) → trade-off is the mockup is already authored in hand-written semantic CSS classes (`.navbar`, `.hero`, `.pcard`, etc.), so a 1:1 SCSS translation per component preserves fidelity and is faster to verify against the mockup. **Recommendation: component-scoped SCSS mirroring the existing class names**, with shared tokens (colors, fonts, spacing) extracted into a global `styles.scss`/`_tokens.scss`. Tailwind is not necessary given the requirement only mentions "use libs se necessário" (if needed) — adding it would be an unjustified abstraction for this scope.
- **Data source**: static/mock data (in-memory array in `ProductService`) vs. real backend integration → no API or backend was provided in the requirement or mockup. **Recommendation: mock data service** returning the products/categories visible in the mockup (Morango, Banana prata, Mirtilo, Brócolis, Tomate italiano, Cenoura, Limão siciliano, Cebola roxa, plus the hero's Abacate/Morango/Brócolis), structured so it can later be swapped for an `HttpClient`-backed implementation without changing component contracts.
- **Routing**: single-page mockup vs. setting up Angular Router from the start → trade-off is the mockup currently shows one screen, but "Ver produtos", "Ver todos", "Nossas ofertas", and footer links imply future navigation targets. **Recommendation: set up Angular Router with a `HomePage` as the default/root route** even if other routes aren't built yet — this aligns with the "pages" (smart components) convention requested and avoids a costly restructure later. Footer/CTA links that have no defined destination should be implemented as inert/disabled or anchor placeholders, flagged as out of scope.
- **Responsiveness strategy**: the mockup defines responsive behavior only for the product grid (`auto-fill` grid) and category bar (horizontal scroll). For the navbar, hero, and footer (currently fixed `display: flex; justify-content: space-between` desktop layouts), **recommend adding responsive breakpoints (e.g., stacking nav-right elements, collapsing hero to a single column, wrapping footer items)** using CSS media queries per component, since the requirement explicitly calls for responsiveness beyond what the mockup shows.

#### Alternatives Considered

- **NgRx/Akita for state management**: rejected for now — overkill for cart count + category filter; adds dependency and boilerplate disproportionate to current scope. Signals are idiomatic for Angular 17 and sufficient.
- **Tailwind CSS**: rejected — mockup CSS is already well-structured with semantic class names; rewriting to utility classes adds translation risk and isn't requested. Plain SCSS per component, using "lib se necessário" only for icons, is more direct.
- **Single monolithic component (no smart/dumb split)**: rejected — explicitly contradicts the requirement's mandate to separate smart (pages) and dumb (reusable) components.

## Risk & Gap Analysis

#### Requirement Ambiguities

- **"Smart (pages)" scope is singular today**: the mockup represents one screen (the home/storefront page). It's unclear whether additional pages (product detail, cart page, checkout, login) are expected now or only the architectural capability for them. Assumed: only the `HomePage` is required now, but the architecture (routing, services) should not preclude adding more pages later.
- **Search input behavior**: the mockup's search input is `readonly` (decorative). It's unclear if functional search/filtering is required or if it should remain a visual placeholder in this iteration.
- **"Add to cart" button behavior**: it's unclear whether clicking should only update an in-memory cart count (matching the existing badge concept) or also open a cart drawer/page — no cart UI exists in the mockup beyond the badge.
- **CTA and footer link destinations**: "Ver produtos", "Nossas ofertas", "Ver todos", and footer links ("Sobre nós", "Contato", "Política de privacidade") have no defined target pages or behavior.
- **Design tokens**: `--font-sans`, `--color-text-primary`, `--color-text-secondary`, `--color-text-tertiary` are referenced but not defined anywhere in the provided mockup — their concrete values must be inferred/chosen.
- **"Libs se necessário"** is open-ended — which libraries (icon library, UI kit, state management) qualify as "necessary" is a judgment call to be made and should be limited to genuinely needed dependencies (icon handling being the clearest case).

#### Edge Cases

- **Product with no badge**: several product cards omit the `.pcard-badge` element entirely — the `ProductCard` component must conditionally render this, not just leave it empty.
- **Empty/zero cart state**: the cart badge currently always shows a number — behavior when the cart is empty (hide badge vs. show "0") is undefined.
- **Category with no matching products**: if a category filter yields zero products (e.g., "Ofertas" if no items currently have an "Oferta" badge in the underlying data set), the empty-state UI is undefined.
- **Very small viewports**: the navbar's search input has a fixed width (160px) and the hero has a fixed `max-width` for `.hero-left` plus a row of `.hero-right` cards — on narrow screens these will need to wrap/stack, which isn't specified in the mockup's CSS.
- **Long product names/units**: text overflow handling in `.pcard-name`/`.pcard-unit` for longer product names than those in the sample data.

#### Technical Risks

- **Icon dependency**: relying on Tabler Icons (`ti ti-*`) requires either a CDN `<link>` (external network dependency, potential FOUC/missing-icon flash) or an Angular-compatible icon package — needs verification of package availability and bundle size impact.
- **Currency formatting**: prices are shown as "R$ 8,90" (Brazilian Real, comma decimal) — must use Angular's `CurrencyPipe` with `pt-BR` locale registration (`registerLocaleData`), otherwise default formatting will diverge from the mockup.
- **Emoji-as-image rendering**: product visuals are emoji characters (`🍓`, `🥦`, etc.) rather than image assets — consistent rendering across platforms/browsers/fonts should be verified; if real images are later required, the `ProductCard` should be designed to swap an emoji span for an `<img>` without structural changes.
- **CSS custom property gaps**: undefined `var(--...)` tokens in the mockup mean visual output will differ from "intended" design until tokens are defined — risk of misalignment with an unseen design system if one exists elsewhere (not found in this repo).
- **Project conventions from `requirements-constitution.md`**: the repo's `README.md`/`requirements-constitution.md` mandates semantic commit/branch naming, no direct commits to `main`, mandatory PR per task, build+start verification before completion, 100% Jest unit test coverage, and Playwright MCP for e2e tests, plus README documentation updates. These are heavy process constraints that significantly affect delivery scope/timeline for the Angular bootstrap and must be planned for (test setup, CI-equivalent build/start checks) — this is a major scope driver beyond the UI translation itself.

#### Acceptance Criteria Coverage

The original requirement does not enumerate formal Acceptance Criteria (no AC list/numbering provided) — it is a single free-form instruction. The table below maps the requirement's stated mandates to addressability:

| AC# | Description | Addressable? | Gaps/Notes |
|-----|-------------|--------------|------------|
| 1 | Create an Angular 17 application based on `hortiexpress_web_v2.html` | Yes | Requires bootstrapping a new Angular 17 workspace (none exists); full mockup content must be translated. |
| 2 | Separate into smart (pages) and dumb components | Yes | Architecture defined in Strategic Approach (pages/ + components/ split); only one page (Home) is currently derivable from the mockup. |
| 3 | Separate components thinking about reuse | Yes | Reusable atoms identified (badge, price tag, product card, category tab) — concrete component boundaries to be finalized in REASONS Canvas. |
| 4 | Think about responsiveness | Partial | Mockup itself only partially addresses responsiveness (product grid, category scroll); navbar/hero/footer responsive behavior must be designed net-new, with no visual reference for mobile layout. |
| 5 | Use libraries if necessary | Yes | Icon library is the clear candidate (Tabler Icons); other libraries to be justified case-by-case during REASONS Canvas. |
