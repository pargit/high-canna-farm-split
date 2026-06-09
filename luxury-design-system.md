# High Canna Farm — Luxury Design System

A refined, high-end product language: deep forest-green-to-black, champagne gold accents,
elegant serif display, hairline borders, generous negative space, film grain, and slow
fade-ins. Think fine spirits / Aesop. This doc is the implementation spec for applying the
luxury look to the existing Next.js catalog. Copy the tokens, then build from the recipes.

---

## 1. Fonts

Two Google Fonts. **Fraunces** (an optical serif) for all display type, **Jost** (a clean
geometric sans) for body, set light.

```html
<!-- in <head> or app/layout -->
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,400;0,9..144,500;1,9..144,400&family=Jost:wght@300;400;500&display=swap" rel="stylesheet">
```

Next.js `next/font` alternative (recommended for the app router):

```js
import { Fraunces, Jost } from "next/font/google";
export const fraunces = Fraunces({ subsets:["latin"], weight:["300","400","500"], style:["normal","italic"], variable:"--font-display" });
export const jost     = Jost({ subsets:["latin"], weight:["300","400","500"], variable:"--font-body" });
```

| Role | Family | Weights |
|------|--------|---------|
| Display (h1, h2, h3, brand, prices) | Fraunces | 300 / 400, italic 400 |
| Body / labels / nav | Jost | 300 (default) / 400 / 500 |

> Body text runs at **weight 300** with generous `line-height: 1.7`. The lightness is part of the look.

---

## 2. Design Tokens

Drop these CSS variables on `:root` (or a `.luxury` theme wrapper).

```css
:root {
  /* surfaces */
  --ink:    #0d1410;   /* near-black green — page background */
  --ink-2:  #101a14;   /* slightly lifted — bars & footer */

  /* text */
  --cream:      #ece4d4;          /* primary text, warm off-white */
  --cream-soft: #a9a392;          /* secondary / muted text */

  /* accent */
  --gold:      #c8a563;           /* champagne gold — accents, prices */
  --gold-soft: #9c8350;           /* dimmer gold — borders, hover-from */

  /* lines & states */
  --line: rgba(236,228,212,.13);  /* hairline borders */
  --oos:  #7a3b3b;                /* muted red for out-of-stock */
}
```

**The three rules that make it read as "luxury":**

1. **Restraint & space** — large padding (`140px` section vertical), few elements, lots of breathing room.
2. **Hairlines + serif** — `1px` borders at `rgba(cream,.13)`, never heavy; elegant Fraunces headings.
3. **Gold on near-black, with texture** — a faint film grain over everything keeps the dark from feeling flat.

---

## 3. Background & grain

Base is `--ink`. A fixed, very-low-opacity SVG noise layer sits over the whole page.

```css
body {
  background: var(--ink);
  color: var(--cream);
  font-family: var(--font-body), "Jost", sans-serif;
  font-weight: 300;
  line-height: 1.7;
}
/* film grain — fixed overlay, ignore pointer events */
body::before {
  content:""; position:fixed; inset:0; z-index:9999; pointer-events:none; opacity:.035;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
}
```

Hero gets a soft radial wash instead of flat color:
```css
header { background: radial-gradient(120% 90% at 82% 0%, #1a261c 0%, var(--ink) 55%); }
```

---

## 4. Motion

Quiet and slow. One entrance animation, no bounce — everything eases in and rises.

```css
.fade { opacity:0; transform:translateY(22px); animation:rise 1s cubic-bezier(.2,.7,.2,1) forwards; }
@keyframes rise { to { opacity:1; transform:none; } }
.d1{animation-delay:.12s} .d2{animation-delay:.28s} .d3{animation-delay:.46s} .d4{animation-delay:.64s}
```

**Hover behavior is subtle** — cards lift a few pixels and their border warms to gold; links
widen their letter-gap. No shadows, no rotation.

```css
.card:hover  { transform: translateY(-5px); border-color: var(--gold-soft); }
.cta:hover   { gap: 24px; color: var(--gold); }   /* the arrow drifts right */
```

---

## 5. Type scale

```css
h1 { font-family:var(--font-display); font-weight:300; font-size:clamp(2.8rem,8vw,7rem); line-height:.96; letter-spacing:-.01em; }
h1 em { font-style:italic; color:var(--gold); }                /* one italic gold word */
h2 { font-family:var(--font-display); font-weight:300; font-size:clamp(1.8rem,4vw,3rem); }
h3 { font-family:var(--font-display); font-weight:400; font-size:1.35rem; }

/* small caps labels — used for eyebrows, tags, nav, buttons */
.label { font-size:.72rem; letter-spacing:.18em; text-transform:uppercase; color:var(--cream-soft); }
.eyebrow { letter-spacing:.5em; color:var(--gold); }           /* widest tracking, gold */
```

> Headings are **light** (300) and large; labels are **uppercase with wide letter-spacing**.
> That contrast — airy serif vs. tight tracked-out sans — carries the whole aesthetic.

---

## 6. Components

### 6.1 Top utility bar
Lifted dark strip, tracked-out uppercase, gold links, a small gold dot before "Open".

```css
.util { display:flex; justify-content:space-between; align-items:center; gap:20px; padding:11px 48px;
        font-size:.7rem; letter-spacing:.18em; text-transform:uppercase; color:var(--cream-soft);
        border-bottom:1px solid var(--line); background:var(--ink-2); }
.util a { color:var(--gold); text-decoration:none; }
.util .dot { width:5px; height:5px; border-radius:50%; background:var(--gold); display:inline-block; margin-right:9px; }
```
Content: `• Open 08:00 – 00:00` · `Delivery anywhere in Thailand` (left) — `092 696 9979` · `WhatsApp` · `EN ▾` (right).

### 6.2 Nav bar (sticky, blurred)
```css
nav { position:sticky; top:0; z-index:90; display:flex; justify-content:space-between; align-items:center;
      padding:22px 48px; backdrop-filter:blur(10px); background:rgba(13,20,16,.82); border-bottom:1px solid var(--line); }
.brand { font-family:var(--font-display); font-weight:400; letter-spacing:.34em; font-size:1.1rem; padding-left:.34em; }
.brand span { color: var(--gold); }                            /* "CANNA" in gold */
.nav-cta { font-size:.72rem; letter-spacing:.22em; text-transform:uppercase; color:var(--cream);
           border:1px solid var(--gold-soft); padding:11px 22px; border-radius:40px; text-decoration:none; transition:.4s; }
.nav-cta:hover { background:var(--gold); color:var(--ink); }
```
Brand renders as letter-spaced caps: `HIGH ` + `<span>CANNA</span>` + ` FARM`.

### 6.3 Hero
- Radial-wash section, lots of top/bottom padding.
- `eyebrow` (widest tracking, gold) → `h1` (light serif, one italic gold word) → `lede` (muted, max-width ~440px).
- A thin **line-art leaf SVG** sits low-opacity on the right (asset in §7).
- Single text CTA with a drifting arrow:

```css
.cta { display:inline-flex; align-items:center; gap:14px; font-size:.78rem; letter-spacing:.26em;
       text-transform:uppercase; color:var(--cream); text-decoration:none;
       border-bottom:1px solid var(--gold); padding-bottom:8px; width:fit-content; transition:gap .4s, color .4s; }
```

### 6.4 Category nav (sticky, horizontal scroll)
Hairline pills, hover warms to gold. No fills.

```css
.cats { position:sticky; top:73px; z-index:80; display:flex; gap:10px; overflow-x:auto; padding:18px 48px;
        background:rgba(13,20,16,.9); backdrop-filter:blur(10px); border-bottom:1px solid var(--line); }
.cats a { flex:none; font-size:.74rem; letter-spacing:.16em; text-transform:uppercase; color:var(--cream-soft);
          border:1px solid var(--line); padding:9px 18px; border-radius:40px; text-decoration:none;
          white-space:nowrap; transition:.35s; }
.cats a:hover { border-color:var(--gold); color:var(--gold); }
```
One pill per category, links to `#cat{i}`.

### 6.5 Section header
Title + icon on the left, item count on the right, hairline rule beneath.

```css
.section-head { display:flex; align-items:baseline; gap:18px; margin:72px 0 36px;
                border-bottom:1px solid var(--line); padding-bottom:22px; }
.section-head .ico { font-size:1.4rem; filter:saturate(.6); }   /* category emoji, desaturated */
.section-head .ct  { margin-left:auto; font-size:.72rem; letter-spacing:.2em; text-transform:uppercase; color:var(--gold-soft); }
```
Count reads e.g. `3 selections` / `1 selection`.

### 6.6 Product card (the core unit)
3-column responsive grid (`repeat(3,1fr)` → 2 → 1). Hairline border, faint gold gradient, lifts on hover.

```css
.grid { display:grid; grid-template-columns:repeat(3,1fr); gap:26px; }
@media(max-width:980px){ .grid{grid-template-columns:repeat(2,1fr)} }
@media(max-width:600px){ .grid{grid-template-columns:1fr} }

.card { border:1px solid var(--line); padding:24px; transition:.5s; position:relative;
        background:linear-gradient(180deg, rgba(200,165,99,.025), transparent);
        display:flex; flex-direction:column; }
.card:hover { border-color:var(--gold-soft); transform:translateY(-5px); }

.tile { aspect-ratio:1; border-radius:4px; margin-bottom:22px; position:relative; overflow:hidden;
        background:radial-gradient(120% 120% at 30% 20%, #22311f, #0c130e);
        display:flex; align-items:center; justify-content:center; }   /* drop product photo here */

.card h3   { font-family:var(--font-display); font-weight:400; font-size:1.35rem; line-height:1.2; }
.card .opt { font-size:.72rem; letter-spacing:.14em; text-transform:uppercase; color:var(--cream-soft); margin-top:6px; }
.card .row { display:flex; justify-content:space-between; align-items:flex-end; margin-top:20px; gap:12px; }
.price     { font-family:var(--font-display); font-size:1.5rem; color:var(--gold); }
.price small { display:block; font-family:var(--font-body); font-size:.72rem; letter-spacing:.1em;
               text-transform:uppercase; color:var(--cream-soft); margin-bottom:2px; }  /* the "From" prefix */
```

**Tile:** a dark radial "specimen" panel with a faint gold leaf centered. With real photos, set
the image as the tile background and keep the subtle `4px` radius — borders stay off the image, on the card.

**Out-of-stock state** — dim the tile, add a hairline gold-red chip:
```css
.card.oos .tile { filter: grayscale(.7) brightness(.6); }
.stamp { position:absolute; top:14px; right:14px; font-size:.6rem; letter-spacing:.2em; text-transform:uppercase;
         color:var(--oos); border:1px solid var(--oos); padding:5px 10px; border-radius:30px; background:rgba(0,0,0,.4); }
.card.oos .order { opacity:.4; pointer-events:none; }
```

### 6.7 Order button → WhatsApp
Outlined pill, fills gold on hover. Every card CTA opens WhatsApp pre-filled with the product name.

```css
.order { font-size:.7rem; letter-spacing:.16em; text-transform:uppercase; color:var(--cream);
         border:1px solid var(--gold-soft); padding:11px 16px; border-radius:40px; text-decoration:none;
         white-space:nowrap; transition:.4s; }
.order:hover { background:var(--gold); color:var(--ink); border-color:var(--gold); }
```
Link pattern:
```
https://wa.me/66926969979?text=Hello%20High%20Canna%20Farm,%20I'd%20like%20to%20order:%20{PRODUCT_NAME}
```

### 6.8 Footer
`--ink-2` block, hairline top border. Brand + three link columns (Order / Catalog / Delivery) with gold
uppercase headings, then a hairline legal row. Include the responsibility note:
`For adults 20+ only · Please consume responsibly. Keep out of reach of children.`

---

## 7. SVG assets

**Line-art leaf** (hero + tile) — stroke only, no fill, low opacity:
```html
<svg viewBox="0 0 200 200" fill="none" stroke="var(--gold)" stroke-width="1">
  <path d="M100 190 C100 120 60 70 100 10 C140 70 100 120 100 190Z"/>
  <path d="M100 150 C70 130 45 110 30 80 M100 150 C130 130 155 110 170 80"/>
  <path d="M100 120 C78 105 60 92 50 70 M100 120 C122 105 140 92 150 70"/>
</svg>
```
Hero: place absolutely on the right at `opacity:.45`. Tile: smaller, centered, `opacity:.5`.

---

## 8. React / JSX component examples

Matching the existing catalog data shape. Adapt class handling to your setup
(CSS Modules, global CSS, or Tailwind `@apply` for the tokens).

```jsx
function ProductCard({ product }) {
  const { name, price, from, opt, oos } = product;
  const msg  = encodeURIComponent(`Hello High Canna Farm, I'd like to order: ${name}`);
  const href = `https://wa.me/66926969979?text=${msg}`;
  return (
    <div className={`card fade ${oos ? "oos" : ""}`}>
      <div className="tile">
        {/* <Image src={product.image} alt={name} fill /> */}
        {oos && <span className="stamp">Sold out</span>}
      </div>
      <h3>{name}</h3>
      <div className="opt">{opt}</div>
      <div className="row">
        <div className="price">{from && <small>From</small>}{price} ฿</div>
        <a className="order" href={href}>{oos ? "Notify me" : "Order →"}</a>
      </div>
    </div>
  );
}

function Category({ cat, index }) {
  const n = cat.products.length;
  return (
    <section id={`cat${index}`}>
      <div className="section-head">
        <span className="ico">{cat.icon}</span>
        <h2>{cat.name}</h2>
        <span className="ct">{n} {n > 1 ? "selections" : "selection"}</span>
      </div>
      <div className="grid">
        {cat.products.map((p) => <ProductCard key={p.name} product={p} />)}
      </div>
    </section>
  );
}
```

---

## 9. Catalog content (reference)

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

## 10. Implementation checklist

- [ ] Load Fraunces + Jost (via `next/font` or `<link>`); set body to Jost **300**
- [ ] Add tokens to `:root` (or a `.luxury` wrapper if theme-switching)
- [ ] Set `--ink` background + the fixed grain `body::before` overlay
- [ ] Apply the radial wash to the hero
- [ ] Add the `rise` fade animation + stagger delay classes
- [ ] Build: utility bar → nav → hero → category pills → sections → footer
- [ ] Keep borders to **1px hairlines**; reserve gold for accents/prices only
- [ ] Swap tile gradients for real product images (keep borders on the card, not the photo)
- [ ] Wire each card CTA to the WhatsApp link with encoded product name
- [ ] Add `.oos` handling for out-of-stock items (Lemon Haze)
- [ ] Confirm responsive grid (3 → 2 → 1 columns) and generous section padding
```
