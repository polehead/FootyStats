# Legal Footer Links & Standalone Legal Pages Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add publicly accessible, Dark/Light-themed standalone legal pages (`terms.html`, `privacy.html`, `refunds.html`), wire them with an inline 18+ informational disclaimer into the `index.html` footer, and pre-cache them in `sw.js` for offline PWA support.

**Architecture:** Three zero-dependency static HTML5 pages reuse `style.css` and the synchronous pre-paint theme/text-scale script from `index.html` so they load without authentication or `data.js`/`app.js`. The `index.html` footer links directly to each page via relative paths, and `sw.js` pre-caches all three assets under `CACHE_NAME = "footystats-v108"`.

**Tech Stack:** Vanilla HTML5, CSS3 (existing `style.css` dark/light design tokens), Service Worker (`sw.js`), Node.js verification script.

**Spec:** [docs/superpowers/specs/2026-12-23-legal-footer-pages-design.md](../specs/2026-12-23-legal-footer-pages-design.md)

## Global Constraints

- Brand / trading name: `FootyStats Analyser`.
- Contact email placeholder: `support@yourdomain.com` (clearly marked for replacement once the custom domain is live).
- Jurisdiction: United Kingdom (England & Wales); UK GDPR / DPA 2018 privacy disclosures; cancel-anytime subscription terms with access to end of billing period + UK Consumer Contracts Regulations 14-day digital-content notice; explicit `18+` & *"statistical analytics & modelling for informational purposes only — not betting or financial advice"* disclaimer.
- Standalone pages MUST NOT load `data.js`, `fixtures.js`, `cups.js`, `model_weights.js`, or `app.js`.
- Standalone pages MUST respect Auto/Light/Dark theme (`localStorage["color-scheme"]` + `prefers-color-scheme`) with zero FOUC and support `footystats_text_scale`.
- Zero external JS dependencies; valid semantic HTML5.

## Review Focus

- **Broken relative links or missing precache targets:** Every href in `index.html` footer and legal cross-nav (`./terms.html`, `./privacy.html`, `./refunds.html`, `./`) and every `sw.js` `PRECACHE_URLS` entry must resolve to an existing non-empty file on disk (pinned in Task 3 verification).
- **Light-mode contrast & readability on legal pages:** `:root[data-theme="light"]` overrides must explicitly style `.legal-page`, `.legal-card`, `.legal-back-link`, `.footer-legal-link`, and `.footer-disclaimer` so dark-theme text colors don't become invisible on `#fbfaf7` light surfaces (pinned in Task 1 & Task 2).
- **Accidental data/app script inclusion:** Legal pages must not reference `data.js`, `fixtures.js`, `cups.js`, `model_weights.js`, or `app.js`, otherwise a future paywall gating those scripts would break legal pages (pinned in Task 2 verification).
- **Mobile footer wrapping & touch targets:** On narrow viewports (`<= 640px`) and coarse pointers, footer links must wrap cleanly without horizontal overflow and keep comfortable spacing (pinned in Task 1).
- **Zero-FOUC theme script parity:** All three legal pages must include the exact `color-scheme` + `footystats_text_scale` pre-paint `<script>` from `index.html` so navigating from the main app to a legal page never flashes the wrong theme (pinned in Task 2 verification).

---

### Task 1: Add Footer Legal Link & Standalone Legal Page Styles in `style.css`

**Files:**
- Modify: `style.css` (append new section before reduced-motion block, plus light-theme overrides right after `:root[data-theme="light"] .footer-about-btn:hover` at lines 16075-16086)

**Interfaces:**
- Produces CSS classes consumed by `index.html`, `terms.html`, `privacy.html`, `refunds.html`:
  - Footer: `.footer-primary-row`, `.footer-legal-nav`, `.footer-legal-link`, `.footer-disclaimer`
  - Legal pages: `.legal-shell`, `.legal-header`, `.legal-back-link`, `.legal-brand`, `.legal-main`, `.legal-card`, `.legal-kicker`, `.legal-title`, `.legal-updated`, `.legal-section`, `.legal-callout`, `.legal-cross-nav`, `.legal-cross-link` (with `.is-active`)

- [ ] **Step 1: Inspect exact insertion points in `style.css`**

Read the final 35 lines of `style.css` and lines `16075-16090` to confirm exact anchor text.

- [ ] **Step 2: Add dark-theme & responsive styles for footer legal links and `.legal-*` layout in `style.css`**

Add cleanly structured rules using existing CSS variables (`--bg-base`, `--bg-card`, `--text-primary`, `--text-secondary`, `--text-muted`, `--border-subtle`, `--neon-cyan`, `--font-metrics`, `--font-mono`, `--fs-floor`):
- `.footer-primary-row` and `.footer-legal-nav`: centered flex rows with `flex-wrap: wrap` and `gap: 6px 10px`.
- `.footer-legal-link`: underlined secondary text with hover cyan and `:focus-visible` outline matching `.footer-about-btn`.
- `.footer-disclaimer`: subtle muted line below the links (`max-width: 720px; margin: 10px auto 0; line-height: 1.45;`).
- `.legal-shell` / `.legal-main`: `max-width: 820px; margin: 0 auto; padding: 28px var(--space-lg) 56px;`.
- `.legal-card`: obsidian gradient card matching FootyStats panels (`border-radius: 10px`, `padding: 28px 32px`, tighter `20px 18px` on `<= 640px`), readable `1.65` line-height prose, `16px` section spacing, `.legal-callout` left-accented notice box for the 18+ / non-betting-advice disclaimer and placeholder email note.
- `.legal-cross-nav`: horizontal pill links between `Terms`, `Privacy`, and `Refunds` with `.is-active` highlight and `min-block-size: 40px` on `@media (pointer: coarse)`.

- [ ] **Step 3: Add `:root[data-theme="light"]` overrides in `style.css`**

Right after `:root[data-theme="light"] .footer-about-btn:hover`, add light-mode rules for `.footer-legal-link`, `.footer-disclaimer`, `.legal-header`, `.legal-back-link`, `.legal-card`, `.legal-callout`, and `.legal-cross-link` using the daylight palette (`#fbfaf7`, `#ffffff`, `#14130f`, `#3b3a35`, `#5c5a52`).

- [ ] **Step 4: Verify CSS brace balance**

Run:
```sh
node -e "const css=require('fs').readFileSync('style.css','utf8'); const o=(css.match(/\{/g)||[]).length, c=(css.match(/\}/g)||[]).length; console.log('braces:', o, '/', c, 'balanced:', o===c); if(o!==c) process.exit(1);"
```
Expected: `balanced: true` with exit code `0`.

---

### Task 2: Create Standalone Legal Pages (`terms.html`, `privacy.html`, `refunds.html`)

**Files:**
- Create: `terms.html`
- Create: `privacy.html`
- Create: `refunds.html`

**Interfaces:**
- Consumes: `style.css` classes from Task 1 (`legal-shell`, `legal-header`, `legal-back-link`, `legal-main`, `legal-card`, `legal-callout`, `legal-cross-nav`, `site-footer`), Google Fonts + favicon + zero-FOUC theme script from `index.html:1-56`.
- Produces: Three standalone static HTML5 pages reachable at `./terms.html`, `./privacy.html`, `./refunds.html`.

- [ ] **Step 1: Create `terms.html`**

Include:
- Exact `<head>` structure & zero-FOUC `color-scheme` + `footystats_text_scale` script from `index.html`, `<title>Terms of Service | FootyStats Analyser</title>`, `<link rel="stylesheet" href="style.css" />`, and NO app/data `<script>` tags.
- Header with `FootyStats Analyser` brand and `← Back to FootyStats` link (`href="./"`).
- Cross-nav highlighting `Terms of Service` (`aria-current="page"`), linking to `privacy.html` and `refunds.html`.
- Concise, clear UK (England & Wales) sections:
  1. Service Overview (statistical football analytics & modelling software)
  2. Important Disclaimer & 18+ Notice (prominent `.legal-callout`: informational/entertainment statistical modelling only; not betting, gambling, or financial advice; no guarantee of outcomes; users must be 18+)
  3. Accounts & Subscriptions (personal non-transferable access, no automated scraping or redistribution of datasets/model outputs)
  4. Billing, Auto-Renewal & Cancellation (links to `refunds.html`)
  5. Data Sources & Availability (third-party match statistics provided "as is")
  6. Limitation of Liability & Governing Law (England & Wales)
  7. Contact (`support@yourdomain.com` clearly labeled as placeholder)

- [ ] **Step 2: Create `privacy.html`**

Include same shell/head/cross-nav (`aria-current="page"` on `Privacy Policy`) and clear UK GDPR / Data Protection Act 2018 sections:
  1. Who We Are & Contact (`FootyStats Analyser`, `support@yourdomain.com`)
  2. Data We Collect (account email & auth identifiers via Supabase Auth; subscription status & billing IDs via payment processor — we do not store full card numbers; local browser preferences in `localStorage` such as `color-scheme`, `footystats_text_scale`, and local UI state)
  3. Lawful Bases & How We Use Data (contract performance to deliver subscribed access, legitimate interests for security/abuse prevention, legal obligation for tax/accounting records)
  4. Third-Party Processors (Cloudflare for hosting/edge delivery, Supabase for authentication/subscriber records, Stripe or payment provider for checkout/billing, transactional email provider for login links)
  5. Data Retention & Security
  6. Your UK GDPR Rights (access, rectification, erasure, portability, objection, right to complain to the UK ICO)

- [ ] **Step 3: Create `refunds.html`**

Include same shell/head/cross-nav (`aria-current="page"` on `Refund & Cancellation Policy`) and clear sections:
  1. Cancel Anytime (cancel directly via the Billing / Customer Portal; access continues until the end of the current paid billing period with no further renewals)
  2. UK 14-Day Right to Cancel for Digital Content (Consumer Contracts Regulations 2013: explains that subscribing for immediate access to live digital data/models waives the 14-day cooling-off period once acknowledged at checkout, while still allowing cancellation of future renewals anytime)
  3. Billing Errors & Goodwill Refunds (duplicate charges, accidental renewals, or extended service outages — contact `support@yourdomain.com` within 14 days with account email and receipt/date)
  4. Processing Time (5–10 business days back to the original payment method)

- [ ] **Step 4: Verify all three legal pages**

Write and run a quick Node check verifying:
- `terms.html`, `privacy.html`, and `refunds.html` all exist and are non-empty.
- Each includes `color-scheme`, `footystats_text_scale`, `style.css`, `support@yourdomain.com`, `FootyStats Analyser`, `href="./"`, and cross-links to the other two pages.
- None of them include `data.js`, `fixtures.js`, `cups.js`, `model_weights.js`, or `app.js`.
Expected: all assertions PASS.

---

### Task 3: Wire Legal Footer Links in `index.html` & Pre-Cache in `sw.js`

**Files:**
- Modify: `index.html:542-549`
- Modify: `sw.js:9-26`

**Interfaces:**
- Consumes: `./terms.html`, `./privacy.html`, `./refunds.html` from Task 2; `.footer-*` CSS classes from Task 1.
- Produces: Updated footer in `index.html` and offline-cached legal routes in `sw.js` (`footystats-v108`).

- [ ] **Step 1: Update `<footer class="site-footer">` in `index.html`**

Keep `FootyStats Analyser Made with 💜 by polehead · Welcome & About` (`#btn-footer-welcome`) intact in `.footer-primary-row`, add `<nav class="footer-legal-nav" aria-label="Legal">` with links to `./terms.html` (`Terms`), `./privacy.html` (`Privacy`), and `./refunds.html` (`Refunds`), and add `<p class="footer-disclaimer">Statistical analytics &amp; modelling for informational purposes only — not betting or financial advice &middot; 18+</p>`.

- [ ] **Step 2: Update `sw.js`**

Add `"./terms.html"`, `"./privacy.html"`, and `"./refunds.html"` to `PRECACHE_URLS`, and bump `CACHE_NAME` from `"footystats-v107"` to `"footystats-v108"` (preserving `IMAGE_CACHE_NAME = "footystats-logos-v1"`).

- [ ] **Step 3: Run full verification suite**

Run:
- `node --check app.js && node --check sw.js`
- CSS brace balance check on `style.css`
- Node verification script asserting:
  - Every `PRECACHE_URLS` entry (excluding `"./"`) and every `LEAGUE_LOGO_URLS` entry in `sw.js` exists on disk.
  - `index.html` footer contains `#btn-footer-welcome`, `./terms.html`, `./privacy.html`, `./refunds.html`, and the `18+` disclaimer.
  - All 3 legal pages pass the standalone/theme/no-data-script assertions.
- `git status -s` to confirm only expected files changed.

Expected: All checks PASS with exit code `0`.
