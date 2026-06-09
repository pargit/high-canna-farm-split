```markdown
# Product Requirement Document (PRD) & Architecture Specification
**Target AI Developer Environment:** Claude Code / Full-Stack Agent  
**Application Name:** High Canna Farm WhatsApp Ordering System
**Source Analysis Reference:** WhatsApp Video 2026-05-18 at 17.48.22.mp4

---

## 1. Project Overview & Objectives
This document defines a mobile-first, full-stack web application designed for business owners to manage an interactive product catalog and for customers to browse, view product details, and check out directly via WhatsApp Business. 

The application replaces a legacy application (**Menusa**) by porting its base functionalities while resolving specific architectural limitations regarding media handling, trust features, and order routing.

### Key Enhancements over Legacy App:
1. **Dynamic Media Support:** Transition from single static images to media carousels (images + video) for both the business cover and individual product listings.
2. **Social Proof Architecture:** Integrated user-generated content (UGC) reviews system with star ratings and photo uploads.
3. **Optimized Order Funnel:** Dynamic checkout payload transformation routing explicitly to WhatsApp Business API/Deep-links.
4. **Automated Inventory States:** Dynamic UI rendering based on stock availability rather than manual categorization workarounds.

---

## 2. Tech Stack Recommendation
To allow a codebase generator like Claude Code to maximize development speed, safety, and performance, the following modern architecture is specified:
* **Frontend:** Next.js (App Router), React, Tailwind CSS, Lucide React (Icons).
* **State Management:** React Context API or Zustand (Cart State persistent via `localStorage`).
* **Backend/Database:** Supabase (PostgreSQL) for Relational Data, Authentication, and Real-time mutations, combined with Supabase Storage for Media uploads.

---

## 3. Data Models & Database Schema (PostgreSQL)

```sql
-- 1. Businesses Table (Supports multi-tenant expansion, current single vendor focus)
CREATE TABLE businesses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    cover_media_urls TEXT[] NOT NULL, -- Array of image/video URLs for the main carousel
    menu_language VARCHAR(50) DEFAULT 'English',
    show_translate_button BOOLEAN DEFAULT TRUE,
    currency VARCHAR(10) DEFAULT 'THB',
    working_hours VARCHAR(100) DEFAULT '08:00 - 00:00',
    location_text TEXT,
    phone_number VARCHAR(50),
    whatsapp_link TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Categories Table
CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    business_id UUID REFERENCES businesses(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    emoji VARCHAR(10), -- e.g., "🍁", "🎁"
    sort_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Products Table
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category_id UUID REFERENCES categories(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    unit_type VARCHAR(20) NOT NULL CHECK (unit_type IN ('weight_g', 'volume_ml', 'quantity_pcs')),
    media_urls TEXT[] NOT NULL, -- Array supporting up to 5 URLs (images and/or 15s MP4 video)
    is_hidden BOOLEAN DEFAULT FALSE,
    is_out_of_stock BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Product Variations / Pricing Table
CREATE TABLE product_variations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID REFERENCES products(id) ON DELETE CASCADE,
    name VARCHAR(100) NULL, -- Optional name (e.g., "20g Set", "30g Set")
    value DECIMAL(10,2) NOT NULL, -- Numeric value matching unit_type
    price DECIMAL(10,2) NOT NULL, -- Price in chosen currency
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Product Reviews Table
CREATE TABLE product_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID REFERENCES products(id) ON DELETE CASCADE,
    customer_name VARCHAR(100) NOT NULL,
    rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    review_media_urls TEXT[], -- Array of URLs for user-uploaded photos
    is_approved BOOLEAN DEFAULT FALSE, -- Admin moderation step
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

```

---

## 4. Feature Breakdown & Implementation Rules

### Feature 1: Multi-Media Carousel System

#### Admin Panel Requirements:

* Under `Add/Edit Product`, replace the static single image placeholder with a Drag-and-Drop Dropzone block.
* Accept file formats: `JPEG`, `PNG`, `WEBP`, and `MP4` (Max video duration: 15 seconds, max size 10MB).
* Constrain uploads to a maximum of **5 assets**.
* Expose a grid display of uploaded assets with a handles icon enabling layout reordering via drag-and-drop actions.
* Expose a delete icon on each thumbnail card to purge the file from the database array.
* Provide an identical implementation layout for the **Main Business Cover** system in the Settings view.

#### Client-Facing Interface Requirements:

* Render the media collection using a Touch-responsive Carousel Component (`Embla Carousel` or `Framer Motion`).
* Display UI navigation chevron arrows over the left/right container thresholds when media length is greater than 1.
* Render progress indicators (Pagination indicator dots) anchored to the bottom horizontal center.
* **Video Logic:** When an `MP4` URL string is parsed in the array, inject a HTML5 `<video>` primitive element with attributes `muted`, `playsinline`, and a visual video play button overlay. The video must autoplay on swipe view transition and loop continuously.

---

### Feature 2: User Reviews & Social Proof Engine

#### Product Detail View Integration (Customer Interface):

* Render a semantic partition directly below the Product Description container titled: `"Customer Reviews"`.
* Display an aggregate review score summary module layout:
| Renders Element | Behavioral Specification |
| --- | --- |
| **Numeric Average Score** | Large bold format text expression (e.g., `4.8 / 5`) computed strictly from approved items. |
| **Interactive Stars Graphic** | Horizontal arrangement of 5 star assets partially filled tracking the explicit float fraction. |
| **Review Total Count Text** | e.g., `"Based on 24 reviews"`. |


* Below the summary module layout, render a list stack showing verified client review entries. Every card must contain: Client Name string, Stars Rating indicator, Relative timestamp string (e.g., "3 days ago"), Text comment paragraph, and a horizontal grid of thumbnail images showing user-uploaded photos. Clicking these thumbnails opens a fullscreen photo modal.

#### "Write Review" Modal Dialog Component:

* Instantiate via a persistent Action Button element: `"Write a Review"`.
* **Form Inputs:**
* **Name Input:** Standard text field (Sanitized string constraint, required).
* **Rating Input:** Interactive 5-star rating matrix (hover-fill and click-bind tracking selection state, required).
* **Comment Box:** Textarea wrapper restricting entries to a maximum of 500 characters.
* **Photo Attachment Zone:** File selection handler accepting up to 3 static image payloads (`JPEG`, `PNG`). Files must immediately compress to max `1200px` width/height client-side prior to storage dispatch.


* **Submission Workflow:** On submission, intercept the request payload and explicitly flag the target payload state parameter `is_approved = false`. Render a toast layout messaging: `"Thank you! Your review is pending approval."`

#### Admin Dashboard Moderation Interface:

* Provide a single page management view parsing data instances querying state filter conditions where `is_approved == false`.
* Render condensed layout cards containing product thumbnails, original entry metrics, text, and media strings.
* Provide clear UI element controls: a green **"Approve Review"** action button (toggles `is_approved = true`), and a red **"Delete"** destructive action button (permanently purges instance).

---

### Feature 3: Dynamic Inventory & Visibility Rules

* **The "Out of Stock" Pipeline:**
* When an admin toggles a product state to `is_out_of_stock = true`, do **not** force manual structural changes to categories.
* The interface must automatically append a localized semitransparent grey visual overlay layer block displaying a prominent, non-obtrusive dynamic layout badge parsing: `"OUT OF STOCK"`.
* The corresponding client-side action button container template changes state from `"Add to Cart"` to a grayed out, disabled state rendering text: `"Unavailable"`.


* **The "Hidden From Menu" Pipeline:**
* When an admin sets `is_hidden = true`, the server query framework must filter the dataset to completely exclude that product record from any customer-facing application route instances, while maintaining standard editing access within the admin workspace.



---

### Feature 4: High-Conversion Checkout to WhatsApp Business

#### Shopping Cart UI (Your Cart Panel):

* Maintain a persistent floating footer state tracker updating cart quantities and subtotal value in real-time. Clicking it opens the slide-over panel interface.
* Within the cart view, render line items detailing selected variant titles, baseline cost parameters, increment/decrement input actions, and line-item totals.
* Directly beneath the line items table, embed a **Checkout Form Input Group**:
1. **Your Name:** (Input Text string, required validation).
2. **Delivery Address / Hotel Room:** (Input Text string, required validation).
3. **Special Notes:** (Textarea string, optional validation).



#### Form Submission & Deep-Link Generator Protocol:

* Modify the primary submission call-to-action button to display a green badge template rendering: `[WhatsApp Logo Asset] + "Send Order via WhatsApp"`.
* Upon interaction validation failure (empty required fields), trigger immediate focus on error fields.
* Upon interaction validation success, parse all current cart object arrays, global pricing sums, and customer input states into an explicit text template block string payload.
* Execute URL encoding on the string payload and construct the redirect deep link endpoint matching schema properties:
`https://wa.me/{business_phone_number}?text={url_encoded_message_string}`
* Trigger an immediate window event location dispatch targeting the generated deep link to hand off user context processing safely to the external messaging architecture.

#### Universal Message Formatting Protocol (UTF-8 Strict):

The text payload format string generated must explicitly structure content matching the exact layout profile block below:

```text
====================================
🛍️ NEW ORDER FROM CATALOG APP
====================================

👤 CUSTOMER DETAILS:
------------------------------------
Name: [Customer Name]
Delivery Location: [Address / Hotel & Room Details]
Timestamp: [DD/MM/YYYY HH:MM]

🛒 ORDER SUMMARY:
------------------------------------
[For Each Item in Cart Loop]:
• [Product Name] ([Selected Variant Name, e.g., 20g Set])
  Qty: [Selected Quantity] x [Unit Variant Price]
  Subtotal: [Quantity x Variant Price] [Currency Symbol]

------------------------------------
💰 TOTAL AMOUNT DUE: [Sum Total Calculations] [Currency Symbol]
------------------------------------

📝 CUSTOMER NOTES:
"[Any Optional Text Entered or 'None']"

====================================
👉 Please confirm availability and send payment instructions.
====================================

```

---

## 5. System Workflows & User Interface Matrix

### 5.1 Business Logic Navigation Grid

```
[Client Interface]
 └── Landing Main View ──► Business Header Media Carousel
      └── Category Horizontal Scroll Navigator (Sticky UI Element)
           └── Vertical Product Masonry Grid Layout Card View
                └── Card Click Interaction ──► Product Details Modal view (Carousels, Pricing Matrices, Review Feed Stack)
                     └── Add to Cart Action ──► Persisted Drawer View Overlay ──► Form Validation ──► WhatsApp API Dispatched

[Admin Dashboard Interface]
 ├── Authentication Gate (Secure Email/Pass Handler)
 ├── Store Core Configurations Workspace (Hours, Currencies, Brand Cover Carousels array)
 ├── Category Control Grid (Create / Sort Order Drag Handles Actions)
 ├── Inventory Items Registry Matrix (New Item, Multi-media handling, Unit matrix controls, Multi-prices, Visibility Toggles)
 └── Review Queue Gateway Manager (Pending Status verification view processing workflows)

```

### 5.2 Mandatory UI & Interaction Specifications

* **State Operations Execution Rules:** Reordering categories or shifting item lines must fire lightweight debounce hooks scheduling discrete async state modification updates (`PATCH` queries) updating only the `sort_order` database columns without causing total page interface redraw blocks.
* **UX Continuity Execution Rules:** When closing product detailed interaction overlays via escape buttons or swipe downs, return the viewport precisely to the historical parent window scroll index coordinate context to optimize app browsing behavior.
* **Performance Constraints:** Optimize image performance across all view containers using modern standard responsive layouts (`sizes="(max-width: 768px) 100vw, 50vw"`) combined with explicit modern formats (`image/webp`) to minimize mobile performance latency metrics.

```

```