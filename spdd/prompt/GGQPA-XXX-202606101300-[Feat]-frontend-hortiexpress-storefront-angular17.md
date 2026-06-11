# HortiExpress Storefront — Angular 17 Home Page

## Requirements

Implement a responsive Angular 17 storefront application for HortiExpress that recreates the home/landing experience from `hortiexpress_web_v2.html` — brand navigation with cart awareness, a promotional hero, category-based product browsing, a curated product catalog, a promotional strip, and a footer — using a strict smart-page / dumb-component architecture with reusable, composable UI building blocks that can scale to additional pages and a future real backend without restructuring.

## Entities

```mermaid
classDiagram
direction TB

class Product {
  +string id
  +string name
  +string emoji
  +string unit
  +number price
  +string categoryId
  +ProductBadge badge
}

class ProductBadge {
  <<enumeration>>
  OFERTA
  NOVIDADE
  NONE
}

class Category {
  +string id
  +string label
  +string icon
}

class CartItem {
  +string productId
  +Product product
  +number quantity
}

class Cart {
  +CartItem[] items
  +number totalCount
}

class ProductService {
  +getProducts() Product[]
  +getFeaturedProducts() Product[]
  +getProductsByCategory(categoryId: string) Product[]
}

class CategoryService {
  +getCategories() Category[]
}

class CartService {
  +items Signal~CartItem[]~
  +itemCount Signal~number~
  +addToCart(product: Product) void
  +removeFromCart(productId: string) void
  +clear() void
}

Product "0..1" -- "1" ProductBadge : tagged with
Category "1" -- "*" Product : categorizes
CartItem "*" -- "1" Product : references
Cart "1" -- "*" CartItem : aggregates
ProductService ..> Product : provides
CategoryService ..> Category : provides
CartService ..> Cart : manages state of
```

## Approach

1. Component Architecture (Smart/Dumb Separation):
   - One smart **page** component, `HomePage` (`app/pages/home/home.page.ts`), owns all application state for the landing screen. It injects `ProductService`, `CategoryService`, and `CartService`, derives a `selectedCategoryId` signal and a `computed` `filteredProducts` signal, and composes every dumb component, passing data via inputs and reacting to outputs (e.g., `(addToCart)`, `(categorySelected)`).
   - All visual sections become standalone, presentation-only ("dumb") components under `app/components/`: `Navbar`, `Hero`, `CategoryTabs`, `ProductGrid`, `ProductCard`, `PromoStrip`, `Footer`. Smaller reusable atoms are extracted where the mockup repeats patterns: `Badge` (used by `ProductCard` for "Oferta"/"Novidade" and reusable for future tags), `PriceTag` (consistent currency formatting wherever a price is shown — hero highlight cards and product cards), and `IconButton` (cart icon, user icon, search icon — consistent icon+action affordance in the navbar).
   - All dumb components use `ChangeDetectionStrategy.OnPush`, accept data exclusively via `input()`/`@Input()`, and communicate user actions exclusively via `output()`/`@Output()` — no service injection in dumb components.

2. Technical Implementation:
   - Bootstrap via Angular CLI with the **standalone components** API (`ng new hortiexpress-web --standalone --routing --style=scss`), Angular 17, `bootstrapApplication` in `main.ts`.
   - **Routing**: configure `app.routes.ts` with a default route (`''`) pointing to `HomePage`, establishing the pages convention even though only one page exists today. Footer/CTA links without a defined destination (Sobre nós, Contato, Política de privacidade, Ver produtos, Nossas ofertas, Ver todos) render as inert anchors/buttons (`href="#"` or `disabled`) and are documented as out-of-scope navigation targets.
   - **State management**: Angular **signals** exclusively. `CartService` and `CategoryService`/`ProductService` are `providedIn: 'root'` injectables exposing `signal`/`computed` state — no NgRx, no RxJS subjects required for this scope.
   - **Icons**: install `@tabler/icons-angular` and use its icon components (`<TablerIconLeaf />`, `<TablerIconSearch />`, `<TablerIconShoppingCart />`, `<TablerIconUser />`, `<TablerIconTruck />`, `<TablerIconLayoutGrid />`, `<TablerIconTag />`, `<TablerIconArrowRight />`, `<TablerIconTruckDelivery />`, `<TablerIconBrandInstagram />`, `<TablerIconBrandWhatsapp />`, `<TablerIconBrandFacebook />`, `<TablerIconPlus />`) instead of the CDN `ti ti-*` font classes, preserving the exact icon set from the mockup while keeping icons tree-shakeable and dependency-free of an external CDN.
   - **Localization**: register `pt-BR` locale data (`registerLocaleData(localePt)` in `app.config.ts`) and use Angular's built-in `CurrencyPipe` (`{{ price | currency:'BRL':'symbol':'1.2-2':'pt-BR' }}`) for all monetary values, matching the mockup's "R$ 8,90" format.
   - **Styling**: component-scoped SCSS files mirroring the mockup's existing class names (`.navbar`, `.hero`, `.pcard`, etc.) for visual fidelity. A global `src/styles.scss` (plus a `_tokens.scss` partial) defines the design tokens referenced but undefined in the mockup: `--font-sans`, `--color-text-primary`, `--color-text-secondary`, `--color-text-tertiary`, plus the brand green `#3a9a2e` and supporting palette derived from the mockup's literal color values.
   - **Responsiveness**: extend the mockup's existing responsive patterns (product grid `repeat(auto-fill, minmax(140px, 1fr))`, horizontally scrollable category bar) with new media queries for `Navbar` (collapse/hide search input below ~640px, keep cart/user icons visible), `Hero` (stack `.hero-left`/`.hero-right` vertically and wrap hero highlight cards below ~768px), and `Footer` (wrap/stack footer groups below ~640px).

3. Business Logic:
   - **Category filtering**: `HomePage` holds `selectedCategoryId = signal<string>('all')`. `filteredProducts = computed(...)` returns all products when `'all'` is selected, otherwise filters `ProductService.getProducts()` by `categoryId`. `CategoryTabs` emits `categorySelected(categoryId: string)`, which `HomePage` uses to update `selectedCategoryId`.
   - **Cart interaction**: `ProductCard` emits `addToCart(product: Product)` on its add button click. `HomePage` forwards this to `CartService.addToCart(product)`, which increments quantity for an existing `CartItem` or appends a new one, and recomputes `itemCount`. `Navbar` receives `cartItemCount` as an input (bound to `cartService.itemCount()`).
   - **Conditional rendering**: `ProductCard` renders the `Badge` component only when `product.badge !== ProductBadge.NONE`; `CategoryTabs` marks the tab whose `id` matches `selectedCategoryId` as active (single-selection invariant).
   - **Empty/edge states**: if `filteredProducts` is empty for a selected category, `ProductGrid` renders a simple "Nenhum produto encontrado nesta categoria." message instead of an empty grid — handled entirely in the presentation layer (no thrown errors), since this is a UI-only concern with mock data that cannot fail.
   - **Featured/hero data**: `Hero`'s three highlight cards (Abacate, Morango, Brócolis) are rendered from `ProductService.getFeaturedProducts()`, a small curated subset of the same `Product` model — no separate entity is introduced.

## Structure

### Composition Relationships
1. `AppComponent` (root, standalone) renders `<router-outlet>` only.
2. `HomePage` (smart, routed at `''`) composes `Navbar`, `Hero`, `CategoryTabs`, `ProductGrid`, `PromoStrip`, `Footer` in that order, matching the mockup's `.site` structure.
3. `ProductGrid` composes repeated `ProductCard` instances via `@for (product of products(); track product.id)`.
4. `ProductCard` composes `Badge` (conditional) and `PriceTag`.
5. `Hero` composes repeated "hero highlight" mini-cards, reusing `PriceTag` for price display.
6. `Navbar` composes `IconButton` for the cart and user/account affordances, plus a presentational search input element.

### Dependencies
1. `HomePage` injects `ProductService`, `CategoryService`, and `CartService` via `inject()`.
2. `Navbar`, `Hero`, `CategoryTabs`, `ProductGrid`, `ProductCard`, `PromoStrip`, `Footer`, `Badge`, `PriceTag`, `IconButton` inject **no services** — they are pure presentational components driven by inputs/outputs.
3. `CartService` has no dependencies on other services; it is a self-contained signal store.
4. `ProductService` and `CategoryService` have no dependencies on other services; they return static, in-memory mock data structured to be later replaced by `HttpClient`-backed implementations without changing their public method signatures.
5. `ProductGrid` depends on `ProductCard`; `ProductCard` depends on `Badge` and `PriceTag`; `Hero` depends on `PriceTag`; `Navbar` depends on `IconButton`.

### Layered Architecture
1. **Routing Layer**: `app.routes.ts` — maps `''` to `HomePage`; placeholder for future routes (product detail, cart, etc.).
2. **Page Layer (Smart)**: `app/pages/home/home.page.ts` — owns state (`selectedCategoryId`, `filteredProducts`, cart interactions), orchestrates child components, contains zero presentational markup logic beyond composition.
3. **Component Layer (Dumb)**: `app/components/{navbar,hero,category-tabs,product-grid,product-card,promo-strip,footer}` and `app/components/shared/{badge,price-tag,icon-button}` — pure presentation, `OnPush`, inputs/outputs only.
4. **Core/Service Layer**: `app/core/services/{product.service.ts,category.service.ts,cart.service.ts}` — signal-based state and mock data providers, `providedIn: 'root'`.
5. **Domain/Model Layer**: `app/core/models/{product.model.ts,category.model.ts,cart-item.model.ts}` — `Product`, `Category`, `CartItem`, `ProductBadge` enum.
6. **Styling/Tokens Layer**: `src/styles.scss`, `src/styles/_tokens.scss` — global design tokens, resets, and shared mixins (e.g., responsive breakpoint mixins) consumed by component-scoped SCSS.
7. **State/UX Edge-Case Handling Layer**: handled inline within `ProductGrid`/`HomePage` via conditional template rendering (`@if`/`@else`) for empty filtered results — no dedicated error-handling service is needed since there are no I/O operations that can fail in this scope.

## Operations

### Create Angular Workspace
1. Responsibility: Bootstrap a new Angular 17 standalone application as the foundation for all subsequent components.
2. Steps:
   - Run `ng new hortiexpress-web --standalone --routing --style=scss --skip-git` (skip git since the workspace already has its own repo).
   - Verify `angular.json`, `tsconfig.json`, and `package.json` reflect Angular 17.
   - Install `@tabler/icons-angular` as a dependency.
3. Constraints: Project must use standalone components (no `NgModule`-based bootstrapping); strict TypeScript mode enabled (`strict: true` in `tsconfig.json`).

### Create Domain Models
1. `app/core/models/product.model.ts`
   - Define `enum ProductBadge { OFERTA = 'Oferta', NOVIDADE = 'Novidade', NONE = '' }`.
   - Define `interface Product { id: string; name: string; emoji: string; unit: string; price: number; categoryId: string; badge: ProductBadge; }`.
2. `app/core/models/category.model.ts`
   - Define `interface Category { id: string; label: string; icon: string; }` where `icon` is a Tabler icon identifier or emoji string (categories mix emoji like "🍎" and Tabler icons like "layout-grid"/"tag" in the mockup).
3. `app/core/models/cart-item.model.ts`
   - Define `interface CartItem { productId: string; product: Product; quantity: number; }`.
4. Constraints: Models are plain TypeScript interfaces/enums — no classes, no decorators, no ORM annotations (frontend-only, no persistence layer).

### Implement ProductService
1. Responsibility: Provide the catalog of products and a curated featured subset, as static mock data matching the mockup's content.
2. Attributes:
   - `private readonly products: Product[]` — seeded with all 8 catalog products from the mockup (Morango/Oferta, Banana prata, Mirtilo/Novidade, Brócolis, Tomate italiano/Oferta, Cenoura, Limão siciliano, Cebola roxa), each assigned a `categoryId` consistent with `CategoryService`'s categories (e.g., Morango/Mirtilo/Banana/Limão → `frutas`; Brócolis/Tomate/Cenoura/Cebola → `legumes`).
   - `private readonly featured: Product[]` — seeded with the 3 hero highlight items (Abacate R$4,90, Morango R$8,90, Brócolis R$4,99).
3. Methods:
   - `getProducts(): Product[]`
     - Logic: return a shallow copy of `this.products` (avoid external mutation of internal state).
   - `getFeaturedProducts(): Product[]`
     - Logic: return a shallow copy of `this.featured`.
   - `getProductsByCategory(categoryId: string): Product[]`
     - Logic: if `categoryId === 'all'`, return `getProducts()`; otherwise filter `this.products` where `product.categoryId === categoryId`; return empty array (not an error) if no matches.
4. Annotations: `@Injectable({ providedIn: 'root' })`.
5. Constraints: No HTTP calls in this iteration; method signatures must be stable so a future `HttpClient`-backed implementation is a drop-in replacement.

### Implement CategoryService
1. Responsibility: Provide the list of category tabs shown in `CategoryTabs`.
2. Attributes:
   - `private readonly categories: Category[]` — seeded with: `{ id: 'all', label: 'Todos', icon: 'layout-grid' }`, `{ id: 'frutas', label: 'Frutas', icon: '🍎' }`, `{ id: 'legumes', label: 'Legumes', icon: '🥦' }`, `{ id: 'verduras', label: 'Verduras', icon: '🥬' }`, `{ id: 'organicos', label: 'Orgânicos', icon: '🌿' }`, `{ id: 'ovos-laticinios', label: 'Ovos & laticínios', icon: '🥚' }`, `{ id: 'ofertas', label: 'Ofertas', icon: 'tag' }`.
3. Methods:
   - `getCategories(): Category[]`
     - Logic: return a shallow copy of `this.categories`.
4. Annotations: `@Injectable({ providedIn: 'root' })`.
5. Constraints: `'all'` must always be the first category and is the default `selectedCategoryId` in `HomePage`.

### Implement CartService
1. Responsibility: Maintain in-memory cart state (items and total count) shared across the application.
2. Attributes:
   - `private readonly _items = signal<CartItem[]>([])`.
   - `readonly items = this._items.asReadonly()`.
   - `readonly itemCount = computed(() => this._items().reduce((sum, item) => sum + item.quantity, 0))`.
3. Methods:
   - `addToCart(product: Product): void`
     - Logic: read current items; if a `CartItem` with `productId === product.id` exists, return a new array with that item's `quantity` incremented by 1 (immutable update); otherwise append a new `CartItem` with `quantity: 1`. Call `this._items.set(updatedArray)`.
   - `removeFromCart(productId: string): void`
     - Logic: filter out the item with matching `productId` (or decrement quantity to a minimum of 0 and remove at 0 — decrement-then-remove-at-zero is the chosen behavior for future cart-management UI); set the updated array.
   - `clear(): void`
     - Logic: `this._items.set([])`.
4. Annotations: `@Injectable({ providedIn: 'root' })`.
5. Constraints: All state mutations must go through `signal.set()`/`signal.update()` with new array references (no in-place mutation), to ensure `computed()` and template bindings recompute correctly.

### Create Shared Atom — Badge
1. Responsibility: Render a small pill-style label, reused for product badges ("Oferta", "Novidade") in `ProductCard`.
2. Inputs:
   - `label = input.required<string>()`.
   - `variant = input<'oferta' | 'novidade'>('oferta')` — drives the color scheme (mockup shows "Oferta" with an orange/amber palette `#fff3e0`/`#bf360c`; "Novidade" should use a complementary but distinct palette defined in the tokens file).
3. Template: a single `<span class="badge badge--{{ variant() }}">{{ label() }}</span>`.
4. Annotations: `@Component({ selector: 'app-badge', standalone: true, changeDetection: ChangeDetectionStrategy.OnPush })`.
5. Constraints: No internal state; purely derived from inputs.

### Create Shared Atom — PriceTag
1. Responsibility: Render a price consistently formatted as Brazilian currency, reused in `ProductCard` and `Hero` highlight cards.
2. Inputs:
   - `price = input.required<number>()`.
   - `size = input<'sm' | 'md'>('md')` — controls font-size class to match the mockup's differing price sizes (hero cards: 13px; product cards: 14px).
3. Template: `<span class="price price--{{ size() }}">{{ price() | currency:'BRL':'symbol':'1.2-2':'pt-BR' }}</span>`.
4. Annotations: `@Component({ selector: 'app-price-tag', standalone: true, changeDetection: ChangeDetectionStrategy.OnPush })`.
5. Constraints: Must rely on Angular's `CurrencyPipe` with `pt-BR` locale (registered globally) — no manual string formatting of currency values.

### Create Shared Atom — IconButton
1. Responsibility: Render a circular icon affordance (used for cart and user/account icons in `Navbar`), optionally with a numeric badge overlay (cart count).
2. Inputs:
   - `ariaLabel = input.required<string>()`.
   - `badgeCount = input<number | null>(null)` — when non-null and > 0, renders the small red count badge (`.cart-badge` style from the mockup).
3. Outputs:
   - `clicked = output<void>()`.
4. Template: a `<button>` with `[attr.aria-label]="ariaLabel()"`, a `<ng-content>` slot for the icon (so the parent supplies the specific Tabler icon component), and a conditionally-rendered badge `<span>` showing `badgeCount()`.
5. Annotations: `@Component({ selector: 'app-icon-button', standalone: true, changeDetection: ChangeDetectionStrategy.OnPush })`.
6. Constraints: Badge must be hidden entirely (not rendered as "0") when `badgeCount()` is `null` or `0`, resolving the "empty cart badge" edge case from the prior analysis.

### Create Component — Navbar
1. Responsibility: Render the top brand bar with logo, search input (decorative/disabled in this iteration), cart icon button (with item count), and user icon button.
2. Inputs:
   - `cartItemCount = input<number>(0)`.
3. Outputs:
   - `cartClicked = output<void>()`.
   - `userIconClicked = output<void>()`.
4. Template/Logic:
   - Render logo (`HortiExpress` wordmark, leaf icon via `@tabler/icons-angular`).
   - Render a search `<input>` with `placeholder="Buscar produtos..."` and `[readonly]="true"` (preserving the mockup's decorative state — functional search is out of scope per the prior analysis's open question).
   - Render `app-icon-button` for the cart, passing `[badgeCount]="cartItemCount()"`, emitting `cartClicked` on click.
   - Render `app-icon-button` for the user/account icon, emitting `userIconClicked` on click.
5. Annotations: `@Component({ selector: 'app-navbar', standalone: true, changeDetection: ChangeDetectionStrategy.OnPush })`.
6. Constraints: Below ~640px viewport width, the search input is hidden (`display: none`) while logo and icon buttons remain visible, per the responsive strategy.

### Create Component — Hero
1. Responsibility: Render the promotional hero section with delivery tag, title, subtitle, two CTA buttons, and a row of featured product highlight cards.
2. Inputs:
   - `featuredProducts = input.required<Product[]>()`.
3. Outputs:
   - `primaryCtaClicked = output<void>()` (for "Ver produtos").
   - `secondaryCtaClicked = output<void>()` (for "Nossas ofertas").
4. Template/Logic:
   - Render the static tag ("Entrega em até 2h" with truck icon), title ("Fresquinho direto do produtor para sua mesa"), and subtitle text exactly as in the mockup.
   - Render two buttons emitting the respective outputs.
   - `@for (product of featuredProducts(); track product.id)` render a hero highlight card showing `product.emoji`, `product.name`, and `<app-price-tag [price]="product.price" size="sm" />`.
5. Annotations: `@Component({ selector: 'app-hero', standalone: true, changeDetection: ChangeDetectionStrategy.OnPush })`.
6. Constraints: Below ~768px viewport width, `.hero-left` and `.hero-right` stack vertically (column layout) and hero highlight cards wrap onto multiple lines instead of overflowing.

### Create Component — CategoryTabs
1. Responsibility: Render the horizontally-scrollable list of category tabs and indicate the active selection.
2. Inputs:
   - `categories = input.required<Category[]>()`.
   - `selectedCategoryId = input<string>('all')`.
3. Outputs:
   - `categorySelected = output<string>()`.
4. Template/Logic:
   - `@for (category of categories(); track category.id)` render a tab with `[class.active]="category.id === selectedCategoryId()"`, displaying `category.icon` (rendered as either an emoji string or a Tabler icon component depending on whether `icon` matches a known icon-name token, e.g., `'layout-grid'`/`'tag'`) and `category.label`.
   - `(click)="categorySelected.emit(category.id)"` on each tab.
5. Annotations: `@Component({ selector: 'app-category-tabs', standalone: true, changeDetection: ChangeDetectionStrategy.OnPush })`.
6. Constraints: Exactly one tab has the `active` class at any time (driven solely by `selectedCategoryId` input — no internal selection state).

### Create Component — ProductCard
1. Responsibility: Render a single product's emoji, optional badge, name, unit, price, and an "add to cart" button.
2. Inputs:
   - `product = input.required<Product>()`.
3. Outputs:
   - `addToCart = output<Product>()`.
4. Template/Logic:
   - `@if (product().badge !== ProductBadge.NONE)` render `<app-badge [label]="product().badge" [variant]="...">` (map `ProductBadge.OFERTA` → `'oferta'`, `ProductBadge.NOVIDADE` → `'novidade'`).
   - Render `product().emoji`, `product().name`, `product().unit`.
   - Render `<app-price-tag [price]="product().price" size="md" />`.
   - Render the add-to-cart `<button class="add-btn" [attr.aria-label]="'Adicionar ' + product().name">` with a Tabler "plus" icon, emitting `addToCart.emit(product())` on click.
5. Annotations: `@Component({ selector: 'app-product-card', standalone: true, changeDetection: ChangeDetectionStrategy.OnPush })`.
6. Constraints: Component must render correctly with and without a badge (no layout shift beyond the badge's own space), and must handle product names/units of arbitrary length via `text-overflow: ellipsis` with `white-space: nowrap` or controlled wrapping.

### Create Component — ProductGrid
1. Responsibility: Render the section header ("Destaques do dia" / "Ver todos") and the responsive grid of `ProductCard`s, including the empty-state message.
2. Inputs:
   - `products = input.required<Product[]>()`.
   - `title = input<string>('Destaques do dia')`.
3. Outputs:
   - `addToCart = output<Product>()`.
   - `seeAllClicked = output<void>()`.
4. Template/Logic:
   - Render section header with `title()` and a "Ver todos" link emitting `seeAllClicked`.
   - `@if (products().length === 0)` render `<p class="empty-state">Nenhum produto encontrado nesta categoria.</p>`.
   - `@else` render `<div class="products">` with `@for (product of products(); track product.id)` rendering `<app-product-card [product]="product" (addToCart)="addToCart.emit($event)" />`.
5. Annotations: `@Component({ selector: 'app-product-grid', standalone: true, changeDetection: ChangeDetectionStrategy.OnPush })`.
6. Constraints: Grid must use `display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 12px;` (preserving mockup behavior) at all viewport widths.

### Create Component — PromoStrip
1. Responsibility: Render the static free-shipping promotional banner with coupon code.
2. Inputs: none (fully static content per the mockup: "Frete grátis na primeira compra", subtitle text, and coupon code `HORTI10`).
3. Template/Logic: render icon (`truck-delivery`), title, subtitle, and coupon code badge exactly as in the mockup.
4. Annotations: `@Component({ selector: 'app-promo-strip', standalone: true, changeDetection: ChangeDetectionStrategy.OnPush })`.
5. Constraints: Below ~640px, stack `.promo-left` and `.promo-code` vertically instead of `justify-content: space-between`.

### Create Component — Footer
1. Responsibility: Render the footer brand mark, navigational links (inert in this iteration), and social media icons.
2. Inputs: none.
3. Template/Logic: render `HortiExpress © 2026` brand text, three link placeholders (`Sobre nós`, `Contato`, `Política de privacidade` as `<a href="#">` with `(click)="$event.preventDefault()"`), and three social icon buttons (Instagram, WhatsApp, Facebook via `@tabler/icons-angular`) with appropriate `aria-label`s.
4. Annotations: `@Component({ selector: 'app-footer', standalone: true, changeDetection: ChangeDetectionStrategy.OnPush })`.
5. Constraints: Below ~640px, stack the three footer groups (`footer-logo`, `footer-links`, `footer-social`) vertically with spacing, instead of `justify-content: space-between`.

### Create Page — HomePage
1. Responsibility: Smart page composing the entire home screen, owning category-selection and cart-interaction state.
2. Attributes:
   - `private readonly productService = inject(ProductService)`.
   - `private readonly categoryService = inject(CategoryService)`.
   - `private readonly cartService = inject(CartService)`.
   - `readonly categories = this.categoryService.getCategories()` (static list, no need for a signal since it never changes at runtime).
   - `readonly featuredProducts = this.productService.getFeaturedProducts()`.
   - `readonly selectedCategoryId = signal<string>('all')`.
   - `readonly filteredProducts = computed(() => this.productService.getProductsByCategory(this.selectedCategoryId()))`.
   - `readonly cartItemCount = this.cartService.itemCount`.
3. Methods:
   - `onCategorySelected(categoryId: string): void`
     - Logic: `this.selectedCategoryId.set(categoryId)`.
   - `onAddToCart(product: Product): void`
     - Logic: `this.cartService.addToCart(product)`.
4. Template/Logic: compose `<app-navbar [cartItemCount]="cartItemCount()" />`, `<app-hero [featuredProducts]="featuredProducts" />`, `<app-category-tabs [categories]="categories" [selectedCategoryId]="selectedCategoryId()" (categorySelected)="onCategorySelected($event)" />`, `<app-product-grid [products]="filteredProducts()" (addToCart)="onAddToCart($event)" />`, `<app-promo-strip />`, `<app-footer />` — wrapped in a root element with class `site` matching the mockup's top-level structure.
5. Annotations: `@Component({ selector: 'app-home-page', standalone: true, changeDetection: ChangeDetectionStrategy.OnPush })`, registered as the default route in `app.routes.ts`.
6. Constraints: `HomePage` contains no SCSS beyond layout/composition (`.site` wrapper) — all section-specific styling lives in the respective dumb components.

### Configure Application Bootstrap & Locale
1. `app.config.ts`: register `provideRouter(routes)` and call `registerLocaleData(localePt)` (from `@angular/common/locales/pt`), providing `{ provide: LOCALE_ID, useValue: 'pt-BR' }`.
2. `app.routes.ts`: `export const routes: Routes = [{ path: '', component: HomePage }];`.
3. `main.ts`: `bootstrapApplication(AppComponent, appConfig)`.
4. Constraints: Locale registration must occur before any `CurrencyPipe` usage is rendered (i.e., during app initialization, not lazily).

### Define Global Design Tokens & Styles
1. `src/styles/_tokens.scss`: define CSS custom properties on `:root` — `--font-sans` (a sans-serif system font stack), `--color-text-primary` (`#1e1e1e`, matching `.nav-logo-text`), `--color-text-secondary` (`#5f5e5a`, matching `.promo-sub`/`.footer-links a`), `--color-text-tertiary` (a lighter gray, e.g., `#9b9a96`, for placeholder text), plus brand tokens (`--color-brand: #3a9a2e`, `--color-brand-bg: #f5f8f3`, `--color-border: #e2edd9`).
2. `src/styles.scss`: global reset (`* { box-sizing: border-box; margin: 0; padding: 0; }`), import `_tokens.scss`, set `body { font-family: var(--font-sans); background: var(--color-brand-bg); }`.
3. Constraints: No component may hardcode a color/font value that already exists as a token — components reference `var(--token-name)`.

## Norms

1. **File & Naming Conventions**: Follow the Angular style guide — kebab-case file names (`product-card.component.ts`, `product-card.component.scss`, `product-card.component.html` or inline template if trivial), `PascalCase` for class names, `camelCase` for inputs/outputs/methods. Smart pages live in `app/pages/<page-name>/`; dumb components live in `app/components/<component-name>/`; shared atoms live in `app/components/shared/<atom-name>/`.
2. **Component Definition**: All components are `standalone: true` with explicit `imports: []` arrays (e.g., `CommonModule`/`CurrencyPipe`, child components, Tabler icon components). Dumb components always declare `changeDetection: ChangeDetectionStrategy.OnPush`.
3. **Dependency Injection**: Use the `inject()` function for service injection in `HomePage` (no constructor injection), consistent with modern Angular 17 idioms.
4. **State & Reactivity**: Use `signal()` for mutable state, `computed()` for derived state, and `input()`/`output()` (signal-based component APIs) for component contracts. No `RxJS` `Subject`/`BehaviorSubject` is introduced unless a future requirement demands asynchronous streams.
5. **Edge-Case & Empty-State Handling**: Presentational edge cases (empty product list, missing badge, zero cart count) are handled via Angular control-flow syntax (`@if`/`@else`) directly in templates — no custom error types, no thrown exceptions, since all data sources in this scope are synchronous and cannot fail.
6. **Currency & Locale**: All prices use `CurrencyPipe` with `'BRL':'symbol':'1.2-2':'pt-BR'` — never manually concatenate "R$" with a formatted number.
7. **Accessibility**: All icon-only interactive elements (`IconButton`, add-to-cart button, social icons) must include a descriptive `aria-label`, mirroring the `aria-label` attributes already present in the mockup.
8. **Documentation**: Each service (`ProductService`, `CategoryService`, `CartService`) and each component's public `input()`/`output()` members include a one-line JSDoc comment only where the purpose isn't obvious from naming. The project `README.md` is updated at the end of implementation with setup, run, build, and test instructions, per `requirements-constitution.md`.
9. **Testing**: Every component, service, and pipe usage has a corresponding **Jest** spec file (`*.spec.ts`) targeting 100% statement/branch coverage, per `requirements-constitution.md`. End-to-end flows (category filter changes the grid, add-to-cart updates the navbar badge, responsive layout at key breakpoints) are covered with **Playwright** (via the Playwright MCP), per `requirements-constitution.md`.
10. **Git Workflow**: Work proceeds on a feature branch (semantic naming, e.g., `feat/storefront-home-page`), with semantic commit messages per completed task; a Pull Request is opened against `main` upon completion — no direct commits to `main`, per `requirements-constitution.md`.

## Safeguards

1. **Functional Constraints**: The home page must render all sections present in `hortiexpress_web_v2.html` (navbar, hero, category tabs, product grid with section header, promo strip, footer) with equivalent content (text, icons, product data) and equivalent interactive affordances (category selection, add-to-cart, cart badge update).
2. **Performance Constraints**: All dumb components use `OnPush` change detection; no component performs synchronous work in templates beyond simple property/pipe access; initial bundle must not regress due to icon usage — only the specific Tabler icon components used are imported (no wildcard icon-set imports).
3. **Security Constraints**: No use of `innerHTML`/`bypassSecurityTrust*` APIs — all dynamic content (product names, prices, category labels) is rendered via standard Angular interpolation, which auto-sanitizes. Footer/CTA placeholder links use `(click)="$event.preventDefault()"` rather than `javascript:` hrefs.
4. **Integration Constraints**: `ProductService`, `CategoryService` method signatures (`getProducts()`, `getFeaturedProducts()`, `getProductsByCategory(categoryId)`, `getCategories()`) must remain stable so a future swap to `HttpClient`-backed (e.g., `Observable`-returning, adapted via `toSignal()`) implementations does not require changes to `HomePage` or any dumb component.
5. **Business Rule Constraints**: Exactly one category tab is active at a time, driven by `HomePage.selectedCategoryId`; `'all'` is the default and always returns the full product list; a `ProductCard` renders a `Badge` only when `product.badge !== ProductBadge.NONE`; the cart badge in `Navbar` is hidden (not shown as "0") when `cartItemCount() === 0`.
6. **Edge-Case Handling Constraints**: An empty `filteredProducts` array (e.g., a category with no matching products) must render the defined empty-state message (`"Nenhum produto encontrado nesta categoria."`) instead of an empty grid — this is a template-level conditional, not an error condition, and must not log to console or throw.
7. **Technical Constraints**: Angular 17 with standalone components only (no `NgModule` declarations anywhere in the new app); TypeScript `strict` mode enabled; Node.js version compatible with Angular CLI 17 (Node 18.13+ or 20.9+); SCSS as the styling language for all components.
8. **Data Constraints**: All prices are stored as `number` (e.g., `8.90`) and formatted only at the presentation layer via `CurrencyPipe`; `ProductBadge` is a closed enum (`OFERTA`, `NOVIDADE`, `NONE`) — no free-text badge strings.
9. **Responsive/UX Constraints**: At viewport widths below 640px, the navbar search input is hidden, the footer groups stack vertically, and the promo strip stacks vertically; below 768px, the hero stacks `.hero-left`/`.hero-right` vertically and wraps highlight cards. The product grid and category tabs retain their existing responsive behaviors (`auto-fill` grid, horizontal scroll) at all widths.
10. **Build/Verification Constraints**: Before the implementation is considered complete, `ng build` (production build) and `ng serve`/`ng start` must both succeed without errors, per `requirements-constitution.md`.
