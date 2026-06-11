# Feature Specification: HortiExpress Storefront with PDF Export

**Feature Branch**: `001-storefront-pdf-export`

**Created**: 2026-06-10

**Status**: Draft

**Input**: User description: "@spdd/prompt/GGQPA-XXX-202606101300-[Feat]-frontend-hortiexpress-storefront-angular17.md e inclua um botão salvar pdf"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Browse the Storefront Catalog (Priority: P1)

As a shopper, I want to open the HortiExpress storefront and see the brand header, a promotional banner, the category navigation, a catalog of fresh products with prices, a free-shipping promotion, and a footer, so that I can discover what's available and decide what to buy.

**Why this priority**: This is the foundational experience — without a populated, browsable storefront there is no product to deliver. Every other capability builds on top of this view.

**Independent Test**: Open the storefront and verify the brand header, promotional banner, category bar, "Destaques do dia" product grid, free-shipping promo strip, and footer are all visible and populated with realistic content.

**Acceptance Scenarios**:

1. **Given** a shopper opens the storefront, **When** the page finishes loading, **Then** they see the brand header (logo, search field, cart indicator, account icon), a promotional banner with delivery information and a row of featured items, a category navigation bar, a "Destaques do dia" section with a grid of products, a free-shipping promotion with a coupon code, and a footer with links and social icons.
2. **Given** a shopper is viewing the product catalog, **When** they look at any product card, **Then** they see the product's name, visual representation, unit of sale (e.g., "kg", "dúzia", "bandeja 300g"), price formatted as Brazilian currency (e.g., "R$ 8,90"), and — when applicable — a promotional badge such as "Oferta" or "Novidade".

---

### User Story 2 - Filter Products by Category (Priority: P2)

As a shopper, I want to filter the product catalog by selecting a category (e.g., Frutas, Legumes, Ofertas), so that I can quickly find the type of product I'm looking for without scanning the entire catalog.

**Why this priority**: Builds directly on the catalog from User Story 1 and significantly improves usability as the catalog grows, but the storefront still delivers value without it (the default "Todos" view already shows the catalog).

**Independent Test**: With the storefront loaded, select different category tabs one at a time and verify the displayed product list updates to match the selected category, with exactly one tab visually marked as active.

**Acceptance Scenarios**:

1. **Given** the shopper is viewing the "Todos" (All) category, **When** they select a specific category (e.g., "Frutas"), **Then** only products belonging to that category are displayed, and the selected category tab is visually highlighted as active.
2. **Given** the shopper selects a category that currently has no matching products, **When** the catalog refreshes, **Then** a clear message is displayed indicating that no products were found for that category, instead of an empty area.

---

### User Story 3 - Add Products to Cart (Priority: P3)

As a shopper, I want to add products to my cart directly from the catalog and see the cart indicator update, so that I can keep track of what I intend to purchase as I browse.

**Why this priority**: Enables the core "intent to purchase" action. It depends on having a catalog to add items from (User Story 1) but is independent of category filtering (User Story 2) — adding to cart works the same regardless of which category is currently shown.

**Independent Test**: From any category view, select the "add to cart" action on a product card and verify the cart indicator's item count increases accordingly.

**Acceptance Scenarios**:

1. **Given** a shopper is viewing a product in the catalog, **When** they select the "add to cart" action on that product, **Then** the cart indicator in the header updates to reflect the new total number of items.
2. **Given** the cart currently has zero items, **When** the shopper views the storefront, **Then** no item-count indicator is shown on the cart icon (it only appears once at least one item has been added).

---

### User Story 4 - Save the Current Storefront View as a PDF (Priority: P4)

As a shopper or store operator, I want to click a "Salvar em PDF" button to save the current view of the storefront as a PDF document, so that I can keep an offline record (for example, of a promotion or a product list) or share it with someone else.

**Why this priority**: This is an added-value capability layered on top of the core browsing experience (User Stories 1–3). The storefront is fully functional and independently valuable without it, so it is the lowest-priority addition.

**Independent Test**: With the storefront loaded (in any category/filter state), select "Salvar em PDF" and verify a PDF document is produced and offered for download, visually representing the page's current content.

**Acceptance Scenarios**:

1. **Given** a shopper is viewing the storefront in any category/filter state, **When** they select "Salvar em PDF", **Then** a PDF document is generated and made available for download, reflecting the content currently shown on the page.
2. **Given** the storefront's product catalog extends beyond what fits in the visible browser window, **When** the shopper generates the PDF, **Then** the PDF includes the full catalog content, not only the portion visible without scrolling.
3. **Given** the shopper has selected "Salvar em PDF", **When** the PDF is being generated, **Then** the shopper sees a visual indication that the export is in progress, so they know their action was registered.

---

### Edge Cases

- What happens when a shopper selects "Salvar em PDF" on a small/mobile screen? The generated PDF must still represent the full page content, not just the narrow mobile viewport.
- How does the system handle "Salvar em PDF" when the selected category has zero matching products? The PDF reflects the same "no products found" message shown on screen.
- What happens if PDF generation fails (e.g., due to a browser limitation)? The shopper sees a clear error message and can retry; the storefront remains otherwise usable.
- How does the system handle a product that has no promotional badge? The product card displays without a badge and without reserving empty space for one.
- What happens when the cart has zero items? The cart's item-count indicator is hidden rather than displaying "0".
- What happens if a shopper selects "Salvar em PDF" again while a previous export is still processing? The system MUST prevent overlapping export attempts (e.g., disable the action until the current export completes).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST display a storefront/home page containing: brand navigation, a promotional hero banner, a category navigation bar, a product catalog section, a promotional strip, and a footer.
- **FR-002**: System MUST display, for each product in the catalog, its name, visual representation, unit of sale, price formatted as Brazilian currency (R$), and — when defined for that product — a promotional badge ("Oferta" or "Novidade").
- **FR-003**: System MUST allow shoppers to filter the displayed product catalog by selecting one category from a list of available categories, with exactly one category active ("selected") at any time, defaulting to "Todos" (All) on initial load.
- **FR-004**: System MUST display a clear "no products found" message when the selected category has no matching products, instead of an empty catalog area.
- **FR-005**: System MUST allow shoppers to add a product to their cart from a product card, and MUST update a visible cart indicator to reflect the new total item count immediately.
- **FR-006**: System MUST hide the cart's item-count indicator entirely when the cart contains zero items.
- **FR-007**: System MUST provide a clearly labeled "Salvar em PDF" action, accessible from the storefront regardless of the currently selected category.
- **FR-008**: When "Salvar em PDF" is triggered, System MUST generate a PDF document that visually represents the storefront's current content — including content that extends beyond the visible browser window — and MUST make that PDF available to the shopper to download/save.
- **FR-009**: System MUST display visual feedback while a PDF export is in progress, MUST prevent a second export from being started while one is already running, and MUST inform the shopper if the export fails (with the ability to retry).
- **FR-010**: System MUST present the storefront in a layout that adapts to different screen sizes (mobile, tablet, desktop) without loss of content, overlap, or loss of functionality.

### Key Entities

- **Product**: An item available for purchase in the catalog. Represents name, a visual representation (image or icon), category, unit of sale (e.g., "kg", "dúzia", "unidade"), price, and an optional promotional badge ("Oferta"/"Novidade").
- **Category**: A grouping used to filter the product catalog. Represents a label (e.g., "Frutas", "Legumes", "Ofertas") and an associated icon/visual, with one category designated as the default/active selection.
- **Cart**: The shopper's current set of selected products for purchase. Represents a collection of added products and a total item count, used to drive the cart indicator.
- **Exported Document (PDF)**: A point-in-time, downloadable snapshot of the storefront's visual content, generated on demand when the shopper selects "Salvar em PDF".

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A first-time visitor sees the fully-populated storefront (branding, promotions, categories, products, footer) within 2 seconds of the page becoming interactive.
- **SC-002**: Shoppers can switch between any two product categories and see the catalog update in under 1 second, with no full-page reload.
- **SC-003**: 100% of products shown in the catalog display correct pricing in Brazilian currency format and the correct promotional badge (or no badge) as defined for that product.
- **SC-004**: When a shopper adds an item to the cart, the cart indicator reflects the updated count with no perceptible delay.
- **SC-005**: Shoppers can generate and receive a downloadable PDF of the current storefront view within 5 seconds of selecting "Salvar em PDF", for a catalog of up to approximately 20 products.
- **SC-006**: The generated PDF includes 100% of the storefront's catalog content for the currently selected category, including content not visible without scrolling.
- **SC-007**: The storefront layout remains fully usable — with no overlapping or cut-off content — across screen widths from 360px (mobile) to 1440px (desktop).
- **SC-008**: At least 95% of "Salvar em PDF" attempts complete successfully without an error message, for typical catalog sizes and supported browsers.

## Assumptions

- The product catalog and category list are pre-populated, representative sample data; no external inventory or pricing system integration is required for this feature.
- "Salvar em PDF" produces a visual snapshot of the storefront (a document suitable for saving, printing, or sharing), not an interactive document or a structured data export (e.g., CSV/JSON).
- "The current view"/"the screen" for PDF export purposes means the entire current page content for the selected category (including portions outside the visible viewport), not merely what is visible without scrolling.
- Footer links ("Sobre nós", "Contato", "Política de privacidade") and hero call-to-action buttons ("Ver produtos", "Nossas ofertas", "Ver todos") are placeholders in this iteration and are not required to navigate to fully built destination pages.
- The search field shown in the brand navigation is decorative/non-functional in this iteration; functional product search is out of scope.
- Cart contents are session-based (not persisted across browser sessions or devices), since no account or authentication system is part of this feature.
