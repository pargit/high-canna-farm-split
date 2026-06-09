# Product Requirement Document (PRD) – Customer-Facing Web App Specification
**Target AI Developer Environment:** Claude Code / Full-Stack Agent  
**Application Context:** User-Side Interface & Experience Design (Ported and Optimized from `menusa.app` Architecture)

---

## 1. Interface Design System & Visual Identity
The user-facing side of the application features a clean, high-contrast, mobile-first design layout with soft shadows, prominent border-radii, and vivid semantic action colors.

*   **Backgrounds:** Pure white (`#FFFFFF`) for detail containers and cards, layered against a light neutral background (`#F9FAFB`) for the global view page layout.
*   **Typography:** Clean sans-serif system stack configured for maximum cross-platform scannability on small screens.
*   **Primary Accent Colors:**
    *   `Interactive Blue` (`#3B82F6`) for catalog navigation selectors and implicit primary add-to-cart operations.
    *   `Cart Orange` (`#F97316`) for persistent shopping cart system banners and real-time state alerts.
    *   `WhatsApp Green` (`#22C55E`) specifically allocated to terminal conversion checkout actions.

---

## 2. Component Layout Hierarchy
┌────────────────────────────────────────────────────────┐
│  💚 High Canna Farm 💚  [Language/Flag Selectors]     │  <-- 2.1 Brand Header Block
├────────────────────────────────────────────────────────┤
│                       [ MEDIA ]                        │
│             ◄      Cover Image Carousel     ►          │  <-- 2.2 Hero Media Module (Optimized)
├────────────────────────────────────────────────────────┤
│ ⏰ 08:00 - 00:00   📍 Location Info  📞 0926969979     │  <-- 2.3 Store Metadata Row
├────────────────────────────────────────────────────────┤
│ [🎁 Promo]  [🍽️ etc.]  [🍁 Premium Flowers]  [🌀 Hybrid] │  <-- 2.4 Sticky Category Selector
├────────────────────────────────────────────────────────┤
│  ┌───────────────────┐       ┌───────────────────┐     │
│  │ ┌───────────────┐ │       │ ┌───────────────┐ │     │
│  │ │  [ PRODUCT ]  │ │       │ │  [ PRODUCT ]  │ │     │
│  │ └───────────────┘ │       │ └───────────────┘ │     │
│  │ 4,000 ฿       [+] │       │ 350 ฿         [+] │     │  <-- 2.5 Product Masonry Grid
│  └───────────────────┘       └───────────────────┘     │
├────────────────────────────────────────────────────────┤
│  🛒 cart                                     370 ฿  ►  │  <-- 2.6 Floating Cart Tracker
└────────────────────────────────────────────────────────┘
### 2.1 Brand Header Block
*   **Aesthetics:** High-profile sticky top banner displaying the brand name flanked by matching emoji accents (e.g., `💚 High Canna Farm 💚`). 
*   **Language Utilities:** Integrates a right-aligned floating dropdown menu selector populated with standard emoji flag indicators mapping active translation configurations.

### 2.2 Hero Media Module (Optimized)
*   **Design & Mechanics:** Replaces the legacy static single image with a layout-width adaptive, swipe-responsive horizontal image slider component.
*   **Indicators:** Features overlayed navigation chevrons displayed strictly over edge borders when the item array contains multiple elements, complete with active pagination dots centered along the bottom boundary.

### 2.3 Store Metadata Row
*   **Layout:** Vertical stacking grid layout parsing core business metadata strings with crisp icon indicators:
    *   Clock element parsing explicit active store operational hours.
    *   Pin drop element detailing regional delivery parameters.
    *   Telephone element mapping the business hotline.
    *   Explicit deep-link shortcut icon routing straight to the native WhatsApp account domain.

### 2.4 Sticky Category Selector
*   **Mechanics:** Seamlessly locks to the top viewport threshold directly beneath the brand header when scrolling vertically.
*   **Behaviors:** Horizontal scroll-overflow matrix using sleek pill-shaped button containers. Each container encapsulates an explicit context emoji alongside text identifying the target category name (e.g., `🎁 Promotion Set`, `Premium Flowers 🍁`). Interacting with a category container automatically scrolls the document viewport to focus directly on that section.

### 2.5 Product Masonry Grid
*   **Grid Specs:** Multi-column vertical list view splitting structural cards based on active mobile breakpoints.
*   **Card Architecture:** 
    *   Crisp square product image frame with smooth matching corner radii.
    *   Top-left floating price badge overlay showing formatted currency elements (e.g., `4,000 ฿`).
    *   Semantically explicit label strings mapping variants, weights, and tag items directly beneath the graphic viewport container.
    *   Bottom-right positioned call-to-action button colored interactive blue displaying an overlayed plus symbol (`+`) or explicit buy text to execute immediate addition routines.

---

## 3. Product Overlay / Details View Modal
Interacting with an item card card opens a modal overlay from the screen center with a subtle drop-shadow blur covering the background layout viewport.

### 3.1 Media Gallery Carousel (Optimized)
*   Instead of a single fixed image, the modal details panel initializes with a full-width swipe-responsive multimedia gallery.
*   **Type Parsing Logic:** If an asset string references standard image parameters, parse the file inside responsive layout containers. If an asset references native `MP4` strings, handle rendering via full HTML5 `<video>` blocks equipped with `muted`, `playsinline`, and `loop` configurations to maximize media playback performance.

### 3.2 Product Reviews Architecture (New Implementation)
*   **Interface Placement:** Injected cleanly beneath the product description copy block.
*   **Summary Container:** Computes and displays the numeric average calculation alongside half-star SVG assets and total item entry tallies.
*   **UGC List:** Vertical timeline container scrolling through verified entries. Reviews contain user names, timestamps, text explanations, and a row of thumbnail images uploaded by customers.
*   **Interaction Point:** Includes a "Write Review" modal dialog button. The form requires user name input, star selection tracking, text entry space up to 500 characters, and includes a media attachment area allowing users to capture photos directly via mobile camera hooks.

### 3.3 Target Variant Strategy Matrix
*   Renders available size, volume, or weight criteria below the asset canvas. 
*   **Sticky Footer Action CTA:** The modal includes a full-width footer button displaying context-aware action labels (e.g., `add for 5,000 ฿`). Clicking this button pushes the item into active application state containers and closes the active modal view.

---

## 4. Shopping Cart Drawer & Checkout Funnel
When an item is added to the cart, a persistent floating navigation block animates up from the bottom screen margin.

### 4.1 Persistent Floating Tracker Bar
*   **Visuals:** Styled in high-visibility orange containing clear text strings reading `cart` on the left border, alongside real-time calculations tracking the aggregate subtotal value on the right border.
*   **Trigger:** Interacting with this bar slides open the comprehensive shopping cart drawer sheet layout.

### 4.2 Your Cart Sheet Layout
*   **Header:** Layout tracking element displaying `"Your Cart"` beside a prominent close window action button (`X`).
*   **Item Breakdown Table:** Lists added items line-by-line. Every line item displays a miniature image asset preview, description string, variant subtitle text, line-item price totals, and an interactive stepper component (`[-] 1 [+]`) allowing quick order adjustments.

### 4.3 Integrated Checkout Form Input Group (New Implementation)
Directly beneath the order list, embed the following high-priority data intake form:
*   `Your Name` text field (Required, text validation).
*   `Delivery Address / Hotel & Room Number` text field (Required, alphanumeric validation).
*   `Special Instructions` textarea input box (Optional, sanitized string validation).

### 4.4 Conversion Hand-Off Logic to WhatsApp Business
*   **Primary CTA Button:** A persistent bottom button colored WhatsApp Green displaying a native brand logo asset along with clear text: `"Send Order via WhatsApp"`.
*   **Interception Handling:** Upon submission, the client-side system verifies that the required contact fields contain valid input strings. If valid, the system loops over active cart items, builds a beautifully formatted checkout message string, applies complete URL encoding protocols, and redirects the client device via deep-linking protocols:
    `https://wa.me/{business_phone_number}?text={url_encoded_message_string}`

---

## 5. Universal Checkout Message Payload Format
The generated string payload mapping directly to the client's WhatsApp chat frame must conform strictly to the layout structure below:

```text
====================================
🛍️ NEW ORDER FROM CATALOG APP
====================================

👤 CUSTOMER DETAILS:
------------------------------------
Name: [Customer Name Name]
Delivery Location: [Address / Hotel & Room Input Details]
Timestamp: [DD/MM/YYYY HH:MM]

🛒 ORDER SUMMARY:
------------------------------------
• [Product Name Title] ([Selected Variant Text Entry])
  Qty: [Selected Item Stepper Value Quantity] x [Unit Variant Price Match]
  Subtotal: [Calculated Row Cost Multiplication] ฿

------------------------------------
💰 TOTAL AMOUNT DUE: [Aggregate Subtotal Cost Summation] ฿
------------------------------------

📝 CUSTOMER NOTES:
"[Optional Text Entries or 'None Specified']"

====================================
👉 Please confirm availability and send payment instructions.
====================================