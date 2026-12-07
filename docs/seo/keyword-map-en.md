# English Keyword Map (keyword-map-en)

**Version:** 1.0 | **Date:** 2026-11-21 | **Owner:** Agent 4 — SEO & Localization | **Requirement basis:** MASTER_PROMPT §12.5, §6.2 (international audience)
**Status:** Initial version for Gate 2/3 — the "Target page" column is a **placeholder**, finalized after the confirmed URL map (Gate 3). Doc language note: internal docs are Persian per D-002; this map keeps English keywords verbatim.

---

## 1. Method and limitations (data transparency)

| Item | Status |
| --- | --- |
| SERP tool | Web search observation via `WebSearch` — 4 English queries, run **sequentially** per RK-13, date 2026-11-21 |
| Search-volume / competition tools | **Not available** (no Keyword Planner/Ahrefs access) → per §12.5, **no volume or competition numbers are stated anywhere** |
| `Verified` label | The term or a close variant was observed in the executed SERP results (SERP observation only; pages were not individually visited) |
| `Inferred` label | Based on agri-commodity trade industry knowledge; **no volume claims** |
| Seasonality | **Unknown** — no trend tool available |

**Search intent (one primary intent per keyword):**
- **Informational (I):** wants to learn → article/resource
- **Commercial (C):** comparing suppliers/specs → catalog, category, product page
- **Transactional (T):** ready to act (RFQ, contact, sourcing request) → product page, RFQ page, contact

**Mapping rules (hard):**
1. One keyword → one target page; no two pages competing for the same query (no cannibalization).
2. Product pages are technical, commodity-focused pages (specs + document pack + RFQ CTA), matching the verified trader-page pattern (`/product/<commodity>` style observed for Scoular/Andersons/LDC in SERP).
3. Incoterms/logistics vocabulary (FOB, CIF, C&F, MT, bulk) is used in body copy and specs — not as standalone keyword pages.
4. No invented claims: origin, certification, or capacity keywords only where the owner's verified evidence exists (claims-register; RK-03/RK-04).
5. Iran-adjacency is handled honestly: the English site targets **international buyers/sellers evaluating trade with Iran** — it does not claim sanctions-compliant delivery promises; compliance text per §6.3.

---

## 2. Keyword table

Target-page placeholders follow §8/§12 structure (`/en/products/soybean-meal/` Latin slugs assumed until Gate 3).

### Group A — Head & brand terms

| # | Keyword | Intent | Target page (placeholder) | Label | Notes |
| --- | --- | --- | --- | --- | --- |
| E-01 | Animal Feed Ingredients | C | `/en/` (home) | Verified | LDC-style head term; home covers identity + head term |
| E-02 | Feed Ingredients Supplier | C | `/en/` (home) | Verified | "supplier/feed ingredients" pattern seen in SERP |
| E-03 | Livestock Feed Commodities | C | `/en/products/` (catalog hub) | Verified | commodity/trader vocabulary observed; hub for the 6 categories (§8.3) |
| E-04 | Agricultural Commodity Supply | C | `/en/` (home, value proposition section) | Inferred | head term; same page as E-01 — no separate page |
| E-05 | Feed Ingredient Trading Company | C | `/en/about/` | Verified | "commodity trading / merchandising" wording observed (APEX, J.D. Heiskell SERP results) |

### Group B — Grains & cereals

| # | Keyword | Intent | Target page (placeholder) | Label | Notes |
| --- | --- | --- | --- | --- | --- |
| E-10 | Feed Corn | C | `/en/products/corn-grain/` | Verified | "feed corn / corn trading" seen in SERP context |
| E-11 | Feed Barley | C | `/en/products/barley/` | Inferred | candidate §8.3 — publish only if in real basket |
| E-12 | Feed Wheat | C | `/en/products/wheat-grain/` | Inferred | candidate §8.3 — real-basket dependent |
| E-13 | Feed Grade Sorghum | C | `/en/products/sorghum/` | Inferred | candidate §8.3 — real-basket dependent |

### Group C — Oilseeds & oilseed meals

| # | Keyword | Intent | Target page (placeholder) | Label | Notes |
| --- | --- | --- | --- | --- | --- |
| E-20 | Oilseed Commodities | C | `/en/products/oilseeds/` (category) | Verified | category-level term |
| E-21 | Soybean Meal Suppliers | C | `/en/products/soybean-meal/` | Verified | "soybean meal supplier/exporter/wholesale" strongly present in SERP |
| E-22 | Wholesale Soybean Meal | T | `/en/products/soybean-meal/` | Verified | same page as E-21 with RFQ CTA — no separate page |
| E-23 | Soybean Meal 46-48 Protein | C | `/en/products/soybean-meal/` | Verified | protein-grade vocabulary observed in SERP; covered in specs table |
| E-24 | Rapeseed Meal Supplier / Canola Meal | C | `/en/products/canola-meal/` | Verified | both terms seen in SERP (Imperium CS results) |
| E-25 | Sunflower Meal Supplier | C | `/en/products/sunflower-meal/` | Verified | observed in SERP alongside rapeseed/canola meal |
| E-26 | Soybean Seeds / Oilseed Seeds Supply | C | `/en/products/oilseeds/` (category) | Inferred | keep at category level until real basket confirmed |

### Group D — Corn co-products (ethanol/by-products)

| # | Keyword | Intent | Target page (placeholder) | Label | Notes |
| --- | --- | --- | --- | --- | --- |
| E-30 | DDGS Suppliers | C | `/en/products/corn-ddgs/` | Verified | Andersons-style product page pattern observed |
| E-31 | Corn Distillers Dried Grains / Corn DDGS | C | `/en/products/corn-ddgs/` | Verified | full-form variant — one page with E-30 |
| E-32 | Corn Gluten Meal (CGM) | C | `/en/products/corn-gluten-meal/` | Inferred | candidate §8.3 — real-basket dependent |
| E-33 | Corn Gluten Feed | C | `/en/products/corn-gluten-feed/` | Inferred | candidate §8.3 — real-basket dependent |

### Group E — Other ingredients

| # | Keyword | Intent | Target page (placeholder) | Label | Notes |
| --- | --- | --- | --- | --- | --- |
| E-40 | Wheat Bran | C | `/en/products/wheat-bran/` | Verified | term present in commodity listings context |
| E-41 | Sugar Beet Pulp | C | `/en/products/sugar-beet-pulp/` | Inferred | candidate §8.3 |
| E-42 | Molasses Feed Grade | C | `/en/products/molasses/` | Verified | "feed-grade molasses" wording observed (LDC SERP result) |
| E-43 | Alfalfa / Forage Supply | C | `/en/products/alfalfa/` | Inferred | candidate §8.3 |

### Group F — Additives & premixes

| # | Keyword | Intent | Target page (placeholder) | Label | Notes |
| --- | --- | --- | --- | --- | --- |
| E-50 | Feed Additives | C | `/en/products/additives/` (category) | Verified/Inferred | category-level only until real SKUs exist |
| E-51 | Vitamin Mineral Premix Supplier | C | `/en/products/additives/` (category) | Inferred | no individual additive pages without real basket (no mass low-value pages) |

### Group G — Trade, inquiry & trust

| # | Keyword | Intent | Target page (placeholder) | Label | Notes |
| --- | --- | --- | --- | --- | --- |
| E-60 | Feed Ingredient Trading / Sourcing | T | `/en/rfq/` (RFQ) | Verified | trading-request intent; our conversion core is the structured RFQ |
| E-61 | Bulk Feed Ingredient Exporter (Iran origin/origin-neutral) | T | `/en/rfq/` | Verified/Inferred | "exporter, bulk, min order" language observed in SERP (Tradewheel/Global Agro style); **no origin/delivery promises without documents** (§6.3) |
| E-62 | Commodity Supplier Iran | C | `/en/about/` | Inferred | honest positioning: verified company info only; compliance-first wording |
| E-63 | Contact / Request a Quote | T | `/en/contact/` | Inferred | standard contact page |
| E-64 | Incoterms / Packing / Loading Port (page-level vocabulary) | C | body copy of product + logistics pages | Verified | trader vocabulary observed in SERP; **not** standalone keyword pages |

### Group H — Informational (limited list — no mass pages)

| # | Keyword | Intent | Target page (placeholder) | Label | Notes |
| --- | --- | --- | --- | --- | --- |
| E-70 | What is DDGS (buyer's guide) | I | `/en/articles/what-is-ddgs/` | Verified | US Grains Council buying-guide pattern observed — we write our own independent guide, no copying |
| E-71 | Feed Raw Materials Overview | I | `/en/articles/feed-raw-materials-guide/` | Inferred | mirrors fa guide F-91 as equivalent page for hreflang pairing |
| E-72 | How to Read a COA | I | `/en/articles/coa-guide/` | Inferred | pairs with F-92; supports trust positioning |

---

## 3. Keywords deliberately NOT targeted

| Term | Reason |
| --- | --- |
| Live price queries (e.g., "soybean meal price today") | Price display is an owner decision (Gate 2); no price data → no price pages, no price claims |
| Sanctions-circumvention or "shipping from Iran despite..." style queries | Absolute legal red line (§6.3, RK-04) — never targeted, never implied |
| Competitor brand names (Cargill, ADM, Scoular...) | No competitor-brand bidding/SEO targeting |
| Consumer pet food terms | Out of scope — livestock/aquaculture feed commodities only |

## 4. Unknowns (explicit)

1. **Numeric search volume / competition / CPC:** no tool access — intentionally absent everywhere.
2. **Seasonality:** unknown until field data exists.
3. **Slug language (final):** Gate 3 decision; table assumes Latin slugs.
4. **Real commodity basket:** pages E-11…E-13, E-26, E-32, E-33, E-41, E-43, E-51 depend on owner-confirmed basket (critical input #6, RK-02).
5. **Which webmaster tools are usable for an Iran-based business:** Unknown — decision in pre-launch checklist §3.
6. **English audience split (buyers *from* Iran vs buyers *selling to* Iran):** needs owner input in Gate 2 — affects tone and which of E-60/E-62 gets emphasis.

## 5. After the URL map

The "Target page" column is finalized together with `url-map.csv` (Gate 3) and kept in lockstep with IA changes so that the one-keyword-one-page rule holds. The fa/en pairs marked as equivalents (e.g., F-50↔E-30, F-91↔E-71, F-92↔E-72) are exactly the pages that get **bidirectional hreflang**; pages without an equivalent get none (§12.2-4).
