# Legal Footer Links & Standalone Legal Pages — Short Design

**Date:** 2026-12-23  
**Scope:** Small change (prerequisite to paywall & payment processor onboarding)

## Intent & Why
Provide publicly accessible, standalone legal pages (`terms.html`, `privacy.html`, `refunds.html`) linked from the FootyStats Analyser footer so payment providers (Stripe / Paddle), email footers, and prospective subscribers can verify Terms of Service, Privacy Policy, Refund/Cancellation Policy, and the statistical-analytics disclaimer without logging in.

## Goals & Non-Goals
- **Goals:**
  - Add clean footer navigation links (`Terms`, `Privacy`, `Refunds`) and a compact 1-line informational disclaimer (`Statistical analytics & modelling for informational purposes only — not betting or financial advice · 18+`) to `<footer class="site-footer">` in `index.html`.
  - Create three standalone, accessible, Dark/Light-themed static pages: `terms.html`, `privacy.html`, and `refunds.html`, each with a "← Back to FootyStats" link and cross-links between all three legal pages.
  - Pre-cache the three pages in `sw.js` so they remain available offline in the installed PWA, and bump `CACHE_NAME` (`footystats-v107` → `footystats-v108`).
- **Non-Goals:**
  - No paywall gating, login screen, or Stripe/Paddle SDK integration yet (handled in the next phase).
  - Not formal legal counsel; uses clear UK / England & Wales baseline wording with `support@yourdomain.com` placeholder marked for swap once the custom domain is live.

## Constraints
- Must load standalone without requiring authentication or `data.js`/`app.js` (so they remain publicly readable once the paywall locks the app).
- Must respect existing FootyStats Auto/Light/Dark theme (`localStorage["color-scheme"]` + `prefers-color-scheme`) with zero FOUC, using existing `style.css` tokens.
- Zero external dependencies; valid semantic HTML5.

## Approaches Considered
1. **Separate Static Pages (`terms.html`, `privacy.html`, `refunds.html`) — *Selected***: Clean, dedicated URLs required by Stripe/Paddle onboarding and Customer Portal; stays accessible outside any future paywall.
2. **Single Combined `legal.html` with Hash Anchors**: Fewer files (`1` vs `3`), but less clean when payment dashboards ask for separate Terms, Privacy, and Refund URLs.
3. **In-App `<dialog>` Modals**: Rejected because payment processors require direct, publicly crawlable URLs that load without logging in.

## Decided Details
- **Brand / Trading Name:** `FootyStats Analyser`
- **Contact Email Placeholder:** `support@yourdomain.com` (clearly marked for replacement once the custom domain is configured)
- **Jurisdiction & Subscription Terms:** United Kingdom (England & Wales); UK GDPR / DPA 2018 privacy disclosures (covering Cloudflare hosting, Supabase Auth, and payment processor data handling); cancel-anytime subscription terms with access continuing to the end of the billing period, plus standard UK Consumer Contracts Regulations 14-day digital-content notice; explicit 18+ & *"statistical analytics only, not betting advice"* disclaimer.

## Left to the Builder
- Exact CSS layout for `.legal-page` container, typography, spacing, and light/dark parity in `style.css`.
- Exact footer link wrapping and mobile spacing in `index.html` / `style.css`.
- Verification of HTML structure, CSS brace balance, zero FOUC theme script parity, and `sw.js` precache manifest.
