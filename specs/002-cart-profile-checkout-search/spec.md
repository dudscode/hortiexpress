# Feature Specification: Shopping Journey — Cart Management, Profile, Simulated Checkout, Product Search & Formal Visual Identity

**Feature Branch**: `002-cart-profile-checkout-search`

**Created**: 2026-06-11

**Status**: Draft

**Input**: User description: "Evoluir e finalizar as funcionalidades do app (que permanece estático): cenários de incluir no carrinho, alterar/editar perfil, finalizar pagamento e busca de produtos funcionando; usar menos ícones e adotar visual formal, não infantil/amador." (consolidated via `spdd/prompt/GGQPA-XXX-202606111100-[Feat]-frontend-cart-profile-checkout-search.md`)

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Manage the Shopping Cart (Priority: P1)

A shopper who has added products from the catalog opens a dedicated cart view where they see every selected product with its photo, name, unit, unit price, quantity, and line subtotal. They can increase or decrease quantities, remove items entirely, and always see an up-to-date order total in Brazilian Reais. From the cart they can proceed to checkout or return to the catalog.

**Why this priority**: The cart is the backbone of the purchase journey — without a visible, editable cart, the existing "add to cart" action is a dead end and neither checkout nor any purchase completion is possible.

**Independent Test**: Add two different products from the catalog, open the cart, verify both lines and the total; increase one quantity and verify the total and the header badge update; remove all items and verify the empty-cart state appears with a path back to the catalog and the header badge disappears.

**Acceptance Scenarios**:

1. **Given** two different products were added to the cart, **When** the shopper opens the cart view, **Then** each product appears as a line with photo, name, unit, unit price, quantity, and line subtotal, and the order total equals the sum of all line subtotals.
2. **Given** the cart view is open with an item at quantity 1, **When** the shopper increases its quantity, **Then** the line subtotal, the order total, and the header cart badge all update immediately.
3. **Given** the cart view is open with an item at quantity 1, **When** the shopper decreases that item's quantity, **Then** the item is removed from the cart entirely.
4. **Given** the cart contains items, **When** the shopper removes every item, **Then** an empty-cart message with a link back to the catalog is shown, the checkout action is unavailable, and the header badge is hidden.

---

### User Story 2 - Finalize Payment and Receive Order Confirmation (Priority: P2)

With items in the cart, the shopper proceeds to a checkout view showing an order summary (items and total), their delivery information, and a payment section where they choose between Pix and credit card (card details required only when card is chosen). Confirming the payment shows a processing indicator, then either an order confirmation with an order number — and the cart is emptied — or a payment error with the option to try again.

**Why this priority**: Completing the purchase is the goal of the entire journey; it converts the cart into a confirmed order and is the most requested missing capability ("finalizar pagamento").

**Independent Test**: With at least one item in the cart, open checkout, confirm payment with Pix, and verify the processing indicator, the confirmation screen with an order number and total, and that the cart badge is gone; separately, trigger the designated payment-failure condition and verify the error message and successful retry.

**Acceptance Scenarios**:

1. **Given** a cart with items, **When** the shopper opens checkout, **Then** they see the order summary with the same items and total as the cart, their delivery information, and the payment method options.
2. **Given** checkout with Pix selected, **When** the shopper confirms payment, **Then** a processing indicator appears, the confirm action is disabled while processing, and a confirmation screen with an order number and the paid total is shown, with the cart emptied.
3. **Given** checkout with credit card selected, **When** the card fields are empty or invalid, **Then** field-level validation messages appear and the payment is not submitted.
4. **Given** a payment attempt that fails (designated failure condition), **When** processing finishes, **Then** a clear error message with a "try again" action is shown and the cart remains intact; retrying with valid data succeeds.
5. **Given** an empty cart, **When** the shopper navigates directly to checkout, **Then** no payment form is shown — only a message that the cart is empty with a link back to the catalog.

---

### User Story 3 - Search Products by Name (Priority: P3)

The shopper types into the search field in the header and the product grid filters live to products whose names match the typed term, regardless of capitalization or accents (e.g., "limao" finds "Limão siciliano"). The search composes with the currently selected category, clearing the term restores the full category view, and a no-results state is shown when nothing matches.

**Why this priority**: Search makes the catalog usable as it grows and was explicitly requested ("buscar as frutas funcionando"); it builds on the existing grid and category filter without depending on cart or checkout.

**Independent Test**: Type a partial product name with wrong accents/case and verify the grid shows only matching products; combine with a selected category and verify the intersection; clear the term and verify the category view is restored.

**Acceptance Scenarios**:

1. **Given** the catalog is loaded, **When** the shopper types "limao" in the header search field, **Then** the grid shows only products whose names match (e.g., "Limão siciliano"), ignoring case and accents.
2. **Given** a non-default category is selected, **When** a search term is typed, **Then** the grid shows only products that belong to that category AND match the term; **When** there is no intersection, **Then** the "no products found" message is shown.
3. **Given** an active search term, **When** the shopper clears the field, **Then** the grid returns to showing all products of the selected category.

---

### User Story 4 - Edit the Customer Profile (Priority: P4)

The shopper opens a profile view pre-filled with their customer data (full name, e-mail, phone, street address, city, postal code), edits any fields, and saves. Invalid formats (e-mail, phone, postal code) are flagged per field with clear messages, and a successful save is confirmed. The saved delivery data is what checkout displays.

**Why this priority**: Profile editing personalizes the journey and feeds the checkout's delivery information, but the journey works with the pre-filled default data, so it comes after cart, checkout, and search.

**Independent Test**: Open the profile, change the name and e-mail, save, see the success confirmation; navigate to checkout and verify the updated delivery data appears; attempt to save an invalid e-mail and verify the field error blocks the save.

**Acceptance Scenarios**:

1. **Given** the profile view is opened, **When** it loads, **Then** all fields come pre-filled with the current customer data.
2. **Given** edited fields with valid values, **When** the shopper saves, **Then** a success confirmation is shown and the new data is reflected wherever customer data appears (e.g., checkout delivery section).
3. **Given** an invalid e-mail, phone, or postal code format, **When** the shopper tries to save, **Then** the specific fields show clear error messages and nothing is saved.

---

### User Story 5 - Experience a Formal, Professional Storefront (Priority: P5)

Every page of the storefront presents a sober, corporate visual identity: restrained color palette anchored on the brand green, consistent typography, generous spacing, no emojis in the interface, and icons used only where they carry function (search, cart, account, quantity/removal controls) — never as decoration.

**Why this priority**: The visual refinement applies across all views and is best finalized after the new flows exist, but it is an explicit requirement ("menos ícones… formal, não infantil e amador").

**Independent Test**: Review each view (catalog, cart, profile, checkout) and verify: no emojis anywhere in the interface, no decorative icons (hero tag, section arrows, footer social icons replaced by text), forms with a clean corporate layout, and the existing responsive behavior intact.

**Acceptance Scenarios**:

1. **Given** any view of the application, **When** it is rendered, **Then** no emoji characters appear in the interface and icons appear only on functional controls.
2. **Given** the refreshed visual identity, **When** the existing flows are exercised (catalog, category filter, add to cart, PDF export), **Then** they all behave exactly as before.

---

### Edge Cases

- Navigating directly to checkout with an empty cart shows the empty-cart message, never a payment form (covered by US2 scenario 5).
- Decreasing quantity at 1 removes the line; the cart badge hides when the last item leaves the cart.
- Search term with no match in the selected category shows the "no products found" state — same one already used for empty categories.
- Search terms differing only in case or accents ("LIMAO", "limão") yield identical results.
- A payment failure must leave the cart untouched so the shopper can retry without re-adding items.
- Leaving the profile form without saving discards unsaved edits silently (no confirmation dialog) — the saved data remains unchanged.
- Reloading the browser resets cart, profile edits, and orders (in-memory state) — accepted behavior for this static application.
- The "Save as PDF" export continues to capture the home/catalog view only; the new views are not part of the PDF.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-011**: The system MUST provide a dedicated cart view listing each cart item with product photo, name, unit, unit price, editable quantity, line subtotal, and a removal action, plus the order total in Brazilian Reais (R$).
- **FR-012**: Quantity changes and removals MUST be reflected immediately in line subtotals, the order total, and the header cart badge; decreasing a quantity of 1 removes the item; the badge remains hidden whenever the cart is empty (preserving FR-006 of feature 001).
- **FR-013**: The cart view MUST present an empty state with a path back to the catalog when there are no items, and MUST NOT offer checkout in that state.
- **FR-014**: The system MUST provide a checkout view showing the order summary (items and total identical to the cart), the customer's delivery information with a path to edit it, and payment method selection between Pix and credit card.
- **FR-015**: Credit card fields (number, holder, expiry, security code) MUST be required and format-validated only when the card method is selected; Pix requires no additional data.
- **FR-016**: Confirming payment MUST show a processing state that blocks duplicate submissions; success MUST produce an order confirmation with a unique order identifier and the paid total, and MUST empty the cart; failure MUST show a clear error with a retry action and leave the cart intact. A documented, deterministic condition MUST exist to exercise the failure path.
- **FR-017**: Checkout MUST be unavailable with an empty cart: direct access shows an empty-cart message with a link to the catalog instead of the payment form.
- **FR-018**: The header search field MUST filter the product grid live by product name, ignoring case and accents, composing with the active category filter (intersection); clearing the term restores the category view; no matches shows the existing "no products found" state (FR-004 of feature 001).
- **FR-019**: The system MUST provide a profile view pre-filled with the customer's data (full name, e-mail, phone, street address, city, postal code), with per-field format validation (e-mail, phone, postal code), a save action that confirms success, and rejection of invalid saves with specific field messages.
- **FR-020**: Saved profile data MUST be the delivery information displayed at checkout.
- **FR-021**: The header MUST provide navigation to the cart and profile views from any page, and the brand logo MUST return to the catalog.
- **FR-022**: The interface MUST adopt a formal visual identity: no emojis, icons restricted to functional controls (search, cart, account, quantity/removal, PDF export), decorative icons removed or replaced by text, and a sober palette/typography anchored on the existing brand green.
- **FR-023**: All flows MUST keep working entirely without a backend: catalog, cart, profile, and orders live in memory for the duration of the browser session, and no network calls are introduced.
- **FR-024**: Existing capabilities MUST NOT regress: catalog browsing, category filtering, add-to-cart with badge behavior, full-page PDF export of the catalog view, and responsive layout from 360px to 1440px.

### Key Entities

- **Cart Line**: a cart item enriched for display — the referenced product, chosen quantity, and computed line subtotal; derived from the existing Cart/CartItem, never stored separately.
- **Customer Profile**: the single shopper's editable data — full name, e-mail, phone, street address, city, postal code; starts with plausible default values; no authentication involved.
- **Order**: an immutable snapshot created on successful payment — unique identifier, copied item lines with frozen prices, paid total, delivery data at the time of purchase, and creation timestamp.
- **Payment Attempt**: transient information for one confirmation — chosen method (Pix or card) and, for card, the entered card data; never stored after processing.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-008**: A shopper can complete the full journey — add products, review and adjust the cart, and finalize payment to a confirmation with an order number — in under 3 minutes without assistance.
- **SC-009**: Cart totals are arithmetically correct in 100% of quantity-change and removal combinations (total always equals the sum of quantity × unit price across items).
- **SC-010**: Search results update within 1 second of typing, and accent/case variants of the same term ("limao", "LIMÃO") return identical results in 100% of cases.
- **SC-011**: 100% of invalid form submissions (profile and card data) are blocked with a field-specific message, and no invalid data is ever saved or submitted.
- **SC-012**: After a successful payment, the cart is empty and the confirmation displays an order identifier and a total matching the cart at the moment of confirmation, in 100% of completed purchases.
- **SC-013**: All four pre-existing user journeys from feature 001 (browse, filter, add to cart, save as PDF) plus responsive verification continue to pass their acceptance tests unchanged.
- **SC-014**: A visual review of every view finds zero emojis and zero decorative icons in the interface.

## Assumptions

- There is a single, anonymous customer profile (no authentication, login, or multiple users); its initial values are plausible fictitious data.
- All state is in-memory and session-scoped: reloading the browser resets cart, profile edits, and orders — explicitly accepted since the app must remain static (no backend, no persistent storage).
- Payment is simulated end-to-end: no payment gateway or network call; success is the default outcome and a single documented deterministic condition triggers the failure path (used for testing and demonstration).
- Search covers the entire catalog by name only ("buscar as frutas" is read as searching products in general); matching is partial (substring), case- and accent-insensitive.
- The PDF export remains scoped to the catalog (home) view; cart, profile, and checkout views are not included in the export.
- Remaining decorative elements not covered by the requested flows (hero call-to-actions, "see all" link, coupon code, footer links) stay non-functional placeholders, restyled to the formal identity.
- Unsaved profile edits are discarded silently when leaving the view; only explicitly saved data takes effect.
- Prices shown at checkout are the catalog prices at the moment of confirmation; the order snapshot freezes them thereafter.
