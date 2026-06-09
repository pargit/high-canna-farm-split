# High Canna Farm — Cartoon Design System

A playful, sticker-style design language: thick black outlines, hard offset shadows,
bright flat colors, chunky rounded type, and bouncy press-down interactions.
This doc is the implementation spec for applying the cartoon look to the existing
Next.js catalog. Copy the tokens, then build components from the recipes below.

---

## 1. Fonts

Two Google Fonts. **Baloo 2** for headings/buttons (display), **Fredoka** for body.

```html
<!-- in <head> or app/layout -->
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;600;700;800&family=Fredoka:wght@500;600;700&display=swap" rel="stylesheet">
```

Next.js `next/font` alternative (recommended for the app router):

```js
import { Baloo_2, Fredoka } from "next/font/google";
export const baloo = Baloo_2({ subsets: ["latin"], weight: ["500","600","700","800"], variable: "--font-display" });
export const fredoka = Fredoka({ subsets: ["latin"], weight: ["500","600","700"], variable: "--font-body" });
```

| Role | Family | Weights |
|------|--------|---------|
| Display (h1, h2, brand, buttons) | Baloo 2 | 700 / 800 |
| Body / labels | Fredoka | 500 / 600 |

---

## 2. Design Tokens

Drop these CSS variables on `:root` (or a `.cartoon` theme wrapper).

```css
:root {
  /* core */
  --ink:    #1d2a1a;   /* near-black green — ALL outlines & shadows */
  --paper:  #fef7e4;   /* warm cream background */

  /* brand greens */
  --green:   #3fb950;
  --green-d: #2a8c39;  /* darker green for prices / brand text */

  /* accent palette (used to color tiles + rotate through cards) */
  --pink:   #ff7eb3;
  --blue:   #5ec6ff;
  --orange: #ff9f43;
  --yellow: #ffd23f;
  --purple: #b388ff;

  /* signature hard shadow */
  --shadow: 6px 6px 0 var(--ink);
}
```

**The three rules that make it read as "cartoon":**

1. **Borders are thick and dark** — `3px` to `4px` solid `var(--ink)`, never gray.
2. **Shadows are hard, not soft** — offset solid blocks (`6px 6px 0 var(--ink)`), no blur.
3. **Corners are very round** — `16–24px` on cards, `40px+` (pill) on buttons/tags.

---

## 3. Background

Cream base with a subtle green polka-dot grid.

```css
body {
  background: var(--paper);
  background-image: radial-gradient(var(--green) 1.4px, transparent 1.4px);
  background-size: 26px 26px;
  background-position: -13px -13px;
  color: var(--ink);
  font-family: var(--font-body), "Fredoka", sans-serif;
  font-weight: 500;
}
```

---

## 4. Motion

Three reusable animations. Keep them springy (overshoot easing).

```css
/* gentle floating — used on tiles & the mascot */
@keyframes bob { 0%,100%{transform:translateY(0) rotate(-2deg)} 50%{transform:translateY(-10px) rotate(2deg)} }

/* entrance pop — stagger with delay classes */
@keyframes pop { 0%{transform:scale(.8);opacity:0} 60%{transform:scale(1.06)} 100%{transform:scale(1);opacity:1} }
.pop { animation: pop .5s cubic-bezier(.3,1.4,.5,1) both; }
.p1{animation-delay:.08s} .p2{animation-delay:.16s} .p3{animation-delay:.24s} .p4{animation-delay:.32s}
```

**The press-down button physics** (this is the signature interaction):

```css
.btn { box-shadow: var(--shadow); transition: .15s; }
.btn:hover  { transform: translate(-2px,-2px); box-shadow: 9px 9px 0 var(--ink); } /* lifts up-left */
.btn:active { transform: translate(3px,3px);  box-shadow: 2px 2px 0 var(--ink); } /* presses down */
```

---

## 5. Components

### 5.1 Top utility bar
Dark strip with hours, delivery, phone, language.

```css
.util { background: var(--ink); color: var(--paper); display:flex; justify-content:center;
        gap:30px; flex-wrap:wrap; padding:9px 20px; font-size:.82rem; font-weight:600; }
.util a { color: var(--yellow); text-decoration: none; }
```
Content: `🕗 Open 08:00 – 00:00` · `🚚 Delivery anywhere in Thailand` · `📞 092 696 9979` · `🌐 EN`

### 5.2 Nav bar (sticky)
```css
nav { position:sticky; top:0; z-index:90; display:flex; justify-content:space-between;
      align-items:center; padding:16px 28px; background:var(--paper); border-bottom:4px solid var(--ink); }
.brand { font-family:var(--font-display); font-weight:800; font-size:1.5rem; color:var(--green-d);
         display:flex; align-items:center; gap:8px; }
.brand .badge { background:var(--green); color:#fff; border:3px solid var(--ink); border-radius:50%;
                width:38px; height:38px; display:grid; place-items:center; box-shadow:3px 3px 0 var(--ink); }
```
Brand mark: a circular green badge with `🌿` + "High Canna Farm".

### 5.3 Hero
- Cream section with 3 blurred color **blobs** (pink, blue, yellow) floating behind.
- A bobbing leaf **mascot** (SVG below).
- `h1` in Baloo 2 800, with a yellow highlight swipe behind one word.

```css
h1 .hl { color: var(--green-d); position: relative; }
h1 .hl::after { content:""; position:absolute; left:-4px; right:-4px; bottom:6px; height:14px;
                background: var(--yellow); z-index:-1; border-radius:8px; transform: rotate(-1.5deg); }
```

### 5.4 Category pill nav (sticky, horizontal scroll)
```css
.cats { position:sticky; top:71px; z-index:80; display:flex; gap:10px; overflow-x:auto;
        padding:14px 20px; background:var(--paper); border-bottom:4px solid var(--ink); }
.cats a { flex:none; font-family:var(--font-display); font-weight:700; background:#fff;
          border:3px solid var(--ink); border-radius:40px; padding:7px 16px;
          box-shadow:3px 3px 0 var(--ink); white-space:nowrap; transition:.15s; }
.cats a:hover { transform: translate(-1px,-1px) rotate(-1deg); background: var(--yellow); }
```
One pill per category (`🎁 Promotion Set`, `🍁 Premium Flowers`, `🌀 Hybrid`, `🍪 Edibles`, `🌀 Sativa`, `🌀 Indica`), each links to `#cat{i}`.

### 5.5 Section header
```css
.section-head { display:flex; align-items:center; gap:14px; margin:60px 0 28px; }
.section-head h2  { font-family:var(--font-display); font-weight:800; font-size:clamp(1.8rem,5vw,2.8rem); }
.section-head .ico { font-size:2rem; background:#fff; border:3px solid var(--ink); border-radius:16px;
                     width:54px; height:54px; display:grid; place-items:center;
                     box-shadow:var(--shadow); transform: rotate(-4deg); }
```

### 5.6 Product card (the core unit)
3-column responsive grid (`repeat(3,1fr)` → 2 → 1). White rounded card, thick border, hard shadow, tilts on hover.

```css
.grid { display:grid; grid-template-columns:repeat(3,1fr); gap:24px; }
@media(max-width:980px){ .grid{grid-template-columns:repeat(2,1fr)} }
@media(max-width:560px){ .grid{grid-template-columns:1fr} }

.card { background:#fff; border:4px solid var(--ink); border-radius:24px; padding:18px;
        box-shadow:var(--shadow); transition:.16s; display:flex; flex-direction:column; position:relative; }
.card:hover { transform: translate(-3px,-3px) rotate(-.8deg); box-shadow:10px 10px 0 var(--ink); }

.tile { aspect-ratio:1; border-radius:18px; border:3px solid var(--ink); margin-bottom:16px;
        display:grid; place-items:center; overflow:hidden; }      /* drop your product photo here */

.card h3   { font-family:var(--font-display); font-weight:700; font-size:1.35rem; }
.card .opt { font-weight:600; font-size:.88rem; color:#7c8a73; }   /* "3 options" */
.card .row { display:flex; justify-content:space-between; align-items:center; margin-top:16px; gap:10px; }
.price     { font-family:var(--font-display); font-weight:800; font-size:1.5rem; color:var(--green-d); }
.price small { font-size:.78rem; font-weight:600; color:#7c8a73; } /* the "from" prefix */
```

**Tile color:** give each tile a soft tint from the accent palette and rotate through them
card-by-card (`pink → blue → yellow → purple → orange → green`). With real photos, just set
the photo as the tile background and keep the `3px` ink border + `18px` radius.

**Out-of-stock state** — desaturate the card and add a rotated red stamp:
```css
.card.oos { filter: saturate(.65); }
.stamp { position:absolute; top:12px; right:-6px; background:#ff5c5c; color:#fff;
         font-family:var(--font-display); font-weight:800; font-size:.78rem; border:3px solid var(--ink);
         border-radius:30px; padding:5px 12px; transform: rotate(6deg); box-shadow:3px 3px 0 var(--ink); }
.card.oos .order { background:#c4ccbd; pointer-events:none; }
```

### 5.7 Order button → WhatsApp
Every card's CTA opens WhatsApp pre-filled with the product name.

```css
.order { font-family:var(--font-display); font-weight:700; font-size:.92rem; background:var(--green);
         color:#fff; text-decoration:none; border:3px solid var(--ink); border-radius:40px;
         padding:10px 16px; box-shadow:3px 3px 0 var(--ink); transition:.14s; }
.order:hover  { transform: translate(-2px,-2px); box-shadow:6px 6px 0 var(--ink); background:var(--pink); }
.order:active { transform: translate(2px,2px); box-shadow:1px 1px 0 var(--ink); }
```

Link pattern:
```
https://wa.me/66926969979?text=Hi!%20I'd%20love%20to%20order:%20{PRODUCT_NAME}%20🌿
```

### 5.8 Footer
Dark `--ink` block, centered, yellow brand text, two pill buttons (WhatsApp + Call), dashed-rule legal line.
Include the responsibility note: `For adults 20+ only · Please enjoy responsibly and keep out of reach of children.`

---

## 6. SVG assets

**Leaf mascot** (hero) — bobbing, with a smiley face:
```html
<svg class="mascot" viewBox="0 0 120 120">
  <g stroke="#1d2a1a" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
    <path d="M60 108C60 74 36 58 60 18c24 40 0 56 0 90Z" fill="#3fb950"/>
    <path d="M60 92c-14-6-24-16-30-30M60 92c14-6 24-16 30-30" fill="none"/>
    <circle cx="50" cy="62" r="4.5" fill="#1d2a1a" stroke="none"/>
    <circle cx="70" cy="62" r="4.5" fill="#1d2a1a" stroke="none"/>
    <path d="M51 74c5 5 13 5 18 0" fill="none"/>
  </g>
</svg>
```
Apply `animation: bob 4s ease-in-out infinite;` to float it.

---

## 7. React / JSX component examples

Matching the existing catalog data shape. Adapt class handling to your setup
(CSS Modules, global CSS, or Tailwind `@apply` for the tokens).

```jsx
function ProductCard({ product, tint }) {
  const { name, price, from, opt, oos } = product;
  const msg = encodeURIComponent(`Hi! I'd love to order: ${name} 🌿`);
  const href = `https://wa.me/66926969979?text=${msg}`;
  return (
    <div className={`card pop ${oos ? "oos" : ""}`}>
      <div className="tile" style={{ background: `${tint}33` }}>
        {/* <Image src={product.image} alt={name} fill /> */}
        {oos && <span className="stamp">Sold out!</span>}
      </div>
      <h3>{name}</h3>
      <div className="opt">{opt}</div>
      <div className="row">
        <div className="price">{from && <small>from </small>}{price} ฿</div>
        {oos
          ? <span className="order">Sold out</span>
          : <a className="order" href={href}>Add 🛒</a>}
      </div>
    </div>
  );
}

function Category({ cat, index, tints }) {
  return (
    <section id={`cat${index}`}>
      <div className="section-head">
        <span className="ico">{cat.icon}</span>
        <h2>{cat.name}</h2>
      </div>
      <div className="grid">
        {cat.products.map((p, i) => (
          <ProductCard key={p.name} product={p} tint={tints[i % tints.length]} />
        ))}
      </div>
    </section>
  );
}
```

```js
// rotate tile tints in this order
const TINTS = ["#ff7eb3", "#5ec6ff", "#ffd23f", "#b388ff", "#ff9f43", "#3fb950"];
```

---

## 8. Catalog content (reference)

| Category | Product | Price (฿) | Options | Note |
|----------|---------|-----------|---------|------|
| 🎁 Promotion Set | CBD Oil | 590 | 1 | |
| 🎁 Promotion Set | License | 3,000 | 1 | |
| 🎁 Promotion Set | Welcome Bundle | from 4,000 | 2 | |
| 🍁 Premium Flowers | Northern Lights | from 350 | 3 | |
| 🌀 Hybrid | Double Cherry Pie | 590 | 1 | |
| 🌀 Hybrid | Cake Crusher | 420 | 1 | |
| 🍪 Edibles | Mango THC Gummies | from 600 | 2 | |
| 🌀 Sativa | Sun Dart | 350 | 1 | |
| 🌀 Sativa | Lemon Haze | from 400 | 2 | **out of stock** |
| 🌀 Indica | Dark Matter | 500 | 1 | |

**Contact:** WhatsApp `https://wa.me/66926969979` · Phone `092 696 9979` · Hours `08:00 – 00:00` · Delivery anywhere in Thailand · EN/TH/HE language toggle.

---

## 9. Implementation checklist

- [ ] Load Baloo 2 + Fredoka (via `next/font` or `<link>`)
- [ ] Add tokens to `:root` (or a `.cartoon` wrapper if theme-switching)
- [ ] Set the cream + polka-dot background on `body`
- [ ] Add the three keyframes (`bob`, `pop`) + press-down button rule
- [ ] Build: utility bar → nav → hero → category pills → sections → footer
- [ ] Swap tile tints for real product images (keep the `3px` ink border)
- [ ] Wire each card CTA to the WhatsApp link with encoded product name
- [ ] Add `.oos` handling for out-of-stock items (Lemon Haze)
- [ ] Confirm responsive grid (3 → 2 → 1 columns)
