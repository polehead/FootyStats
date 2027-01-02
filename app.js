/* ═══════════════════════════════════════════════════════════════════
   FootyStats Analyser — Main Application Script (app.js)
   ═══════════════════════════════════════════════════════════════════
   Table of Contents:
   1. Compact Match Schema & Index Constants (M)
   2. Global State & Dataset References (D, F, TEAM_STATS, WINS_2PLUS_STATS, COUPON_SLIP)
   3. Historical Team Stats & Performance Engine (computeTeamStats)
   4. Predictive Math & Goal Expectancy Model (Bivariate Poisson + H2H)
   5. Odds & Formatting Utilities (decimalToFractional, esc)
   6. Coupon & Bet Builder State Management
   7. View Renderers:
      - Wins 2+ Goals / 10+ Corners / Custom Scorelines
      - Upcoming Fixtures View
      - Coupon & Bet Builder View
   8. Main Dispatcher (render)
   9. Event Handlers & User Interaction Delegation (bindEvents)
   10. Application Bootstrap (init)
   11. PWA Service Worker & Install/Update Management
   ═══════════════════════════════════════════════════════════════════ */

// ── Shared Top-Layer Dialog & Animation Helpers ────────────────────
const FootyDialogs = (function () {
  "use strict";

  const hasNativePopover = Object.hasOwn(HTMLElement.prototype, "popover");
  let supportsDisplayTransition;

  // Reliably probe discrete `display` transition support (guards against Firefox bug 1882408
  // where CSS.supports('transition-behavior', 'allow-discrete') returns true without animating display)
  function canTransitionDisplay() {
    if (supportsDisplayTransition !== undefined)
      return supportsDisplayTransition;
    if (
      !window.CSS ||
      !window.CSS.supports ||
      !window.CSS.supports("transition-behavior", "allow-discrete") ||
      !document.body
    ) {
      return false;
    }
    const probe = document.createElement("div");
    probe.style.cssText =
      "transition: display 1s allow-discrete !important; display: block;";
    document.body.appendChild(probe);
    getComputedStyle(probe).display;
    probe.style.display = "none";
    supportsDisplayTransition = getComputedStyle(probe).display === "block";
    probe.remove();
    return supportsDisplayTransition;
  }

  function supportsTopLayerExit() {
    return (
      Boolean(
        window.CSS &&
        window.CSS.supports &&
        window.CSS.supports("overlay", "auto"),
      ) && canTransitionDisplay()
    );
  }

  function isPopoverDialog(el) {
    return hasNativePopover && el.hasAttribute("popover");
  }

  function isOpen(el) {
    if (!el) return false;
    if (isPopoverDialog(el)) {
      try {
        return el.matches(":popover-open");
      } catch (_) {
        return Boolean(el.open);
      }
    }
    return Boolean(el.open);
  }

  function open(el, opts) {
    if (!el) return;
    const modal = Boolean(opts && opts.modal);
    el.removeAttribute("data-closing");
    if (modal) {
      if (!el.open && typeof el.showModal === "function") {
        el.showModal();
      }
      return;
    }
    if (isPopoverDialog(el)) {
      if (!isOpen(el)) {
        el.showPopover();
      }
    } else if (!el.open && typeof el.show === "function") {
      el.show();
    }
  }

  async function close(el) {
    if (!el || !isOpen(el)) return;
    if (el.hasAttribute("data-closing")) return;

    if (!supportsTopLayerExit()) {
      el.setAttribute("data-closing", "");
      const animations =
        typeof el.getAnimations === "function"
          ? el.getAnimations({ subtree: true })
          : [];
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map((a) => a.finished)),
          new Promise((r) => setTimeout(r, 2000)),
        ]);
      }
      if (!el.hasAttribute("data-closing")) return;
      el.removeAttribute("data-closing");
    }

    if (isPopoverDialog(el)) {
      if (isOpen(el)) el.hidePopover();
    } else if (el.open && typeof el.close === "function") {
      el.close();
    }
  }

  // Enhance modal dialogs:
  // 1) Route native cancel (Esc / closedby) through close() when top-layer exit fallback is needed
  // 2) Provide bounding-rect pointerdown/pointerup light-dismiss fallback when closedBy is unsupported
  function enhanceModal(dialog) {
    if (!dialog || dialog.dataset.modalEnhanced) return;
    dialog.dataset.modalEnhanced = "1";

    dialog.addEventListener("cancel", (event) => {
      if (!supportsTopLayerExit()) {
        event.preventDefault();
        close(dialog);
      }
    });

    if (
      !("closedBy" in HTMLDialogElement.prototype) &&
      dialog.getAttribute("closedby") === "any"
    ) {
      const outside = (e) => {
        const r = dialog.getBoundingClientRect();
        return (
          e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom
        );
      };
      let pressedOutside = false;
      dialog.addEventListener("pointerdown", (e) => {
        pressedOutside = outside(e);
      });
      dialog.addEventListener("pointerup", (e) => {
        if (pressedOutside && outside(e)) {
          close(dialog);
        }
        pressedOutside = false;
      });
    }
  }

  return { open, close, isOpen, enhanceModal };
})();

// ── Color Theme Controller (OS Auto-Detect + Light / Dark Override) ─
const FootyTheme = (function () {
  "use strict";

  const STORAGE_KEY = "color-scheme";
  const THEME_COLOR_LIGHT = "#fbfaf7";
  const THEME_COLOR_DARK = "#0a0e18";
  let initialized = false;
  let mediaQuery = null;

  function getStoredPreference() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "light" || saved === "dark") return saved;
    } catch (_) {}
    return "system";
  }

  function getSystemScheme() {
    try {
      if (
        window.matchMedia &&
        window.matchMedia("(prefers-color-scheme: light)").matches
      ) {
        return "light";
      }
    } catch (_) {}
    return "dark";
  }

  function resolveTheme(pref) {
    return pref === "light" || pref === "dark" ? pref : getSystemScheme();
  }

  function syncButtons(pref, sysScheme) {
    const btns = document.querySelectorAll(".theme-btn[data-theme-choice]");
    if (!btns || !btns.length) return;
    const sysLabel = sysScheme === "light" ? "Light" : "Dark";
    btns.forEach((btn) => {
      const choice = btn.dataset.themeChoice;
      const isActive = choice === pref;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-pressed", isActive ? "true" : "false");
      if (choice === "system") {
        const autoTip = "Auto (OS: " + sysLabel + ")";
        btn.setAttribute("title", autoTip);
        btn.setAttribute("aria-label", autoTip);
      }
    });
    const mobileSwitcher = document.getElementById("mobile-theme-switcher");
    if (mobileSwitcher) {
      const activeIdx = pref === "light" ? 1 : pref === "dark" ? 2 : 0;
      mobileSwitcher.setAttribute("data-active-index", String(activeIdx));
    }
  }

  function applyTheme(pref, opts) {
    const persist = Boolean(opts && opts.persist);
    const normalized = pref === "light" || pref === "dark" ? pref : "system";
    if (persist) {
      try {
        if (normalized === "system") {
          localStorage.removeItem(STORAGE_KEY);
        } else {
          localStorage.setItem(STORAGE_KEY, normalized);
        }
      } catch (_) {}
    }

    const schemeMeta = document.querySelector('meta[name="color-scheme"]');
    if (schemeMeta) {
      schemeMeta.content = normalized === "system" ? "light dark" : normalized;
    }

    const sysScheme = getSystemScheme();
    const resolved = normalized === "system" ? sysScheme : normalized;
    document.documentElement.dataset.theme = resolved;
    document.documentElement.dataset.themePref = normalized;

    const themeColorMeta = document.querySelector('meta[name="theme-color"]');
    if (themeColorMeta) {
      themeColorMeta.content =
        resolved === "light" ? THEME_COLOR_LIGHT : THEME_COLOR_DARK;
    }

    syncButtons(normalized, sysScheme);
    return { preference: normalized, resolved, system: sysScheme };
  }

  function setPreference(pref) {
    return applyTheme(pref, { persist: true });
  }

  function init() {
    applyTheme(getStoredPreference(), { persist: false });
    if (initialized) return;
    initialized = true;

    ["theme-switcher", "mobile-theme-switcher"].forEach((id) => {
      const switcher = document.getElementById(id);
      if (!switcher) return;
      switcher.addEventListener("click", (e) => {
        const btn =
          e.target && e.target.closest
            ? e.target.closest(".theme-btn[data-theme-choice]")
            : null;
        if (!btn) return;
        setPreference(btn.dataset.themeChoice);
      });
    });

    // Track live OS theme changes without erasing an explicit user override
    if (window.matchMedia) {
      mediaQuery = window.matchMedia("(prefers-color-scheme: light)");
      const handleSystemChange = () => {
        applyTheme(getStoredPreference(), { persist: false });
      };
      if (typeof mediaQuery.addEventListener === "function") {
        mediaQuery.addEventListener("change", handleSystemChange);
      } else if (typeof mediaQuery.addListener === "function") {
        mediaQuery.addListener(handleSystemChange);
      }
    }

    // Stay in sync when another tab updates the stored color-scheme preference
    window.addEventListener("storage", (e) => {
      if (!e || e.key === STORAGE_KEY || e.key === null) {
        applyTheme(getStoredPreference(), { persist: false });
      }
    });
  }

  return {
    init,
    applyTheme,
    setPreference,
    getStoredPreference,
    getSystemScheme,
    resolveTheme,
  };
})();

// ── Accessible Text-Size Controller (OS-Native Auto + L / XL / XXL) ──
const FootyTextScale = (function () {
  "use strict";

  const STORAGE_KEY = "footystats_text_scale";
  const LABELS = {
    auto: { badge: "", aria: "Text size: Auto (follow device)" },
    lg: { badge: "L", aria: "Text size: Large (115%)" },
    xl: { badge: "XL", aria: "Text size: Extra Large (130%)" },
    xxl: { badge: "XXL", aria: "Text size: XXL (150%)" },
  };
  let initialized = false;

  function normalize(pref) {
    return pref === "lg" || pref === "xl" || pref === "xxl" ? pref : "auto";
  }

  function getStoredPreference() {
    try {
      return normalize(localStorage.getItem(STORAGE_KEY));
    } catch (_) {
      return "auto";
    }
  }

  function syncUi(pref) {
    const meta = LABELS[pref] || LABELS.auto;
    const trigger = document.getElementById("btn-text-scale");
    const badge = document.getElementById("text-scale-badge");
    if (trigger) {
      trigger.setAttribute("aria-label", meta.aria);
      trigger.classList.toggle("has-override", pref !== "auto");
    }
    if (badge) {
      badge.textContent = meta.badge;
      badge.hidden = !meta.badge;
    }
    ["text-scale-menu", "mobile-text-scale-group"].forEach((id) => {
      const container = document.getElementById(id);
      if (!container || typeof container.querySelectorAll !== "function")
        return;
      const btns = container.querySelectorAll("[data-text-scale-choice]");
      btns.forEach((btn) => {
        const isActive = btn.dataset.textScaleChoice === pref;
        btn.classList.toggle("active", isActive);
        btn.setAttribute("aria-pressed", String(isActive));
      });
    });
    const mobileScaleGroup = document.getElementById("mobile-text-scale-group");
    if (mobileScaleGroup) {
      const scaleIdx =
        pref === "lg" ? 1 : pref === "xl" ? 2 : pref === "xxl" ? 3 : 0;
      mobileScaleGroup.setAttribute("data-active-index", String(scaleIdx));
    }
  }

  function applyScale(pref, opts) {
    const persist = Boolean(opts && opts.persist);
    const normalized = normalize(pref);
    if (persist) {
      try {
        if (normalized === "auto") {
          localStorage.removeItem(STORAGE_KEY);
        } else {
          localStorage.setItem(STORAGE_KEY, normalized);
        }
      } catch (_) {}
    }

    if (normalized === "auto") {
      delete document.documentElement.dataset.textScale;
    } else {
      document.documentElement.dataset.textScale = normalized;
    }

    syncUi(normalized);
    return normalized;
  }

  function setPreference(pref) {
    return applyScale(pref, { persist: true });
  }

  function supportsNativePopover(menu) {
    return Boolean(
      typeof HTMLElement !== "undefined" &&
      Object.hasOwn(HTMLElement.prototype, "popover") &&
      menu &&
      typeof menu.showPopover === "function" &&
      typeof menu.hidePopover === "function",
    );
  }

  function supportsAnchorPositioning() {
    return Boolean(
      typeof CSS !== "undefined" &&
      typeof CSS.supports === "function" &&
      CSS.supports("position-area", "block-end"),
    );
  }

  function isMenuOpen(menu) {
    if (!menu) return false;
    if (supportsNativePopover(menu)) {
      return (
        typeof menu.matches === "function" && menu.matches(":popover-open")
      );
    }
    return !menu.hidden;
  }

  function positionMenuFallback(trigger, menu) {
    if (!trigger || !menu || !menu.style) return;
    if (supportsAnchorPositioning()) {
      menu.style.left = "";
      menu.style.top = "";
      return;
    }
    if (
      typeof trigger.getBoundingClientRect !== "function" ||
      typeof menu.getBoundingClientRect !== "function"
    ) {
      return;
    }
    const margin = 12;
    const gap = 6;
    const vw =
      (typeof window !== "undefined" && window.innerWidth) ||
      (document.documentElement && document.documentElement.clientWidth) ||
      0;
    const vh =
      (typeof window !== "undefined" && window.innerHeight) ||
      (document.documentElement && document.documentElement.clientHeight) ||
      0;
    if (!vw || !vh) return;

    const tr = trigger.getBoundingClientRect();
    const mr = menu.getBoundingClientRect();
    const menuW = mr.width || menu.offsetWidth || 216;
    const menuH = mr.height || menu.offsetHeight || 220;

    let left = tr.right - menuW;
    if (left < margin) {
      left = tr.left;
    }
    left = Math.max(margin, Math.min(left, vw - menuW - margin));

    let top = tr.bottom + gap;
    if (top + menuH > vh - margin && tr.top - menuH - gap >= margin) {
      top = tr.top - menuH - gap;
    }
    top = Math.max(margin, Math.min(top, vh - menuH - margin));

    menu.style.left = Math.round(left) + "px";
    menu.style.top = Math.round(top) + "px";
  }

  function setMenuOpen(open, opts) {
    const trigger = document.getElementById("btn-text-scale");
    const menu = document.getElementById("text-scale-menu");
    if (!trigger || !menu) return false;
    const next = Boolean(open);
    if (supportsNativePopover(menu)) {
      try {
        if (next) {
          if (!isMenuOpen(menu)) menu.showPopover();
        } else if (isMenuOpen(menu)) {
          menu.hidePopover();
        }
      } catch (_) {}
      trigger.setAttribute("aria-expanded", String(isMenuOpen(menu)));
      if (isMenuOpen(menu)) {
        positionMenuFallback(trigger, menu);
      } else if (menu.style) {
        menu.style.left = "";
        menu.style.top = "";
      }
    } else {
      menu.hidden = !next;
      if (menu.classList) menu.classList.toggle("is-open", next);
      trigger.setAttribute("aria-expanded", String(next));
      if (next) {
        positionMenuFallback(trigger, menu);
      } else if (menu.style) {
        menu.style.left = "";
        menu.style.top = "";
      }
    }
    if (
      !next &&
      opts &&
      opts.restoreFocus &&
      typeof trigger.focus === "function"
    ) {
      try {
        trigger.focus();
      } catch (_) {}
    }
    return next;
  }

  function init() {
    applyScale(getStoredPreference(), { persist: false });
    if (initialized) return;
    initialized = true;

    const wrap = document.getElementById("text-scale-wrap");
    const trigger = document.getElementById("btn-text-scale");
    const menu = document.getElementById("text-scale-menu");

    if (trigger && menu) {
      const nativePopover = supportsNativePopover(menu);

      if (nativePopover) {
        menu.hidden = false;
        menu.addEventListener("toggle", (e) => {
          const open = Boolean(e && e.newState === "open");
          trigger.setAttribute("aria-expanded", String(open));
          if (open) {
            positionMenuFallback(trigger, menu);
          } else if (menu.style) {
            menu.style.left = "";
            menu.style.top = "";
          }
        });
      } else {
        menu.hidden = true;
        trigger.addEventListener("click", (e) => {
          if (e && typeof e.stopPropagation === "function") e.stopPropagation();
          setMenuOpen(menu.hidden);
        });

        document.addEventListener("click", (e) => {
          if (menu.hidden) return;
          if (
            wrap &&
            typeof wrap.contains === "function" &&
            e &&
            wrap.contains(e.target)
          ) {
            return;
          }
          setMenuOpen(false);
        });

        document.addEventListener("keydown", (e) => {
          if (e && e.key === "Escape" && !menu.hidden) {
            setMenuOpen(false, { restoreFocus: true });
          }
        });
      }

      menu.addEventListener("click", (e) => {
        const btn =
          e && e.target && e.target.closest
            ? e.target.closest(".text-scale-option[data-text-scale-choice]")
            : null;
        if (!btn) return;
        setPreference(btn.dataset.textScaleChoice);
        setMenuOpen(false, { restoreFocus: true });
      });

      const repositionIfOpen = () => {
        if (isMenuOpen(menu) && !supportsAnchorPositioning()) {
          positionMenuFallback(trigger, menu);
        }
      };
      window.addEventListener("resize", repositionIfOpen);
      window.addEventListener("scroll", repositionIfOpen, { passive: true });

      if (typeof window.matchMedia === "function") {
        const mobileMq = window.matchMedia("(max-width: 768px)");
        const onMobileChange = (ev) => {
          if (ev && ev.matches && isMenuOpen(menu)) {
            setMenuOpen(false);
          }
        };
        if (typeof mobileMq.addEventListener === "function") {
          mobileMq.addEventListener("change", onMobileChange);
        }
      }
    }

    const mobileScaleGroup = document.getElementById("mobile-text-scale-group");
    if (mobileScaleGroup) {
      mobileScaleGroup.addEventListener("click", (e) => {
        const btn =
          e && e.target && e.target.closest
            ? e.target.closest(".mobile-scale-btn[data-text-scale-choice]")
            : null;
        if (!btn) return;
        setPreference(btn.dataset.textScaleChoice);
      });
    }

    window.addEventListener("storage", (e) => {
      if (!e || e.key === STORAGE_KEY || e.key === null) {
        applyScale(getStoredPreference(), { persist: false });
      }
    });
  }

  return {
    init,
    applyScale,
    setPreference,
    getStoredPreference,
    setMenuOpen,
    positionMenuFallback,
  };
})();

// ── Application Engine ─────────────────────────────────────────────
(function () {
  "use strict";

  /* ────────────────────────────────────────────────────────────────
           Compact match array indices:
             0=date  1=home  2=away  3=fthg  4=ftag  5=ftr
             6=hthg  7=htag  8=hc    9=ac    10=tc
             11=win2plus_home  12=win2plus_away  13=corners10plus
             14=league_idx
        ──────────────────────────────────────────────────────────────── */
  const M = {
    DATE: 0,
    HOME: 1,
    AWAY: 2,
    FTHG: 3,
    FTAG: 4,
    FTR: 5,
    HTHG: 6,
    HTAG: 7,
    HC: 8,
    AC: 9,
    TC: 10,
    W2H: 11,
    W2A: 12,
    C10: 13,
    LG: 14,
  };

  // ── State ─────────────────────────────────────────────────────
  const D = typeof FOOTYDATA !== "undefined" ? FOOTYDATA : null;
  const F = typeof FOOTYFIXTURES !== "undefined" ? FOOTYFIXTURES : null;
  const C = typeof FOOTYCUPS !== "undefined" ? FOOTYCUPS : null;
  const ML = typeof FOOTYMODEL !== "undefined" ? FOOTYMODEL : null;
  const TEAM_STATS = {};
  const WINS_2PLUS_STATS = {};
  const CORNERS_10PLUS_STATS = {};
  const CUP_FORM_2627 = {};

  function hasTrackedCorners(m, lgName) {
    const tc = (m[M.HC] || 0) + (m[M.AC] || 0);
    if (tc > 0 || (m[M.TC] || 0) > 0) return true;
    const lg = lgName || (D && D.l ? D.l[m[M.LG]] : "");
    if (D && D.bsd2627 && lg && lg.includes("26/27")) {
      const mk = `${lg}|${m[M.DATE]}|${teamName(m[M.HOME])}|${teamName(m[M.AWAY])}`;
      const meta = D.bsd2627[mk];
      if (meta && meta.no_cnr) return false;
      if (meta) return true;
    }
    return false;
  }

  // ── Team Crests & Badges ───────────────────────────────────────
  function getTeamInitials(team) {
    if (!team) return "";
    const words = team.trim().split(/\s+/);
    if (words.length > 1) {
      return (words[0][0] + words[1][0]).toUpperCase();
    }
    return team.substring(0, 3).toUpperCase();
  }

  function getTeamBadgeHtml(teamName, className) {
    className = className || "team-badge";
    const logoUrl =
      (typeof TEAM_LOGOS !== "undefined" &&
        TEAM_LOGOS &&
        TEAM_LOGOS[teamName]) ||
      "";
    const darkMode =
      typeof TEAM_DARK_CRESTS !== "undefined" && TEAM_DARK_CRESTS
        ? TEAM_DARK_CRESTS[teamName] || ""
        : "";
    const darkCls =
      darkMode === "invert"
        ? " is-dark-crest-invert"
        : darkMode === "medallion"
          ? " is-dark-crest-medallion"
          : "";
    const fullClass =
      (className === "team-badge" ? "team-badge" : "team-badge " + className) +
      darkCls;
    const fullFallbackClass =
      className === "team-badge"
        ? "team-badge-fallback"
        : "team-badge-fallback " + className + "-fallback";
    if (logoUrl) {
      return (
        `<img class="${esc(fullClass)}" src="${esc(logoUrl)}" alt="${esc(teamName)}" loading="lazy" decoding="async" ` +
        `onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='inline-flex';">` +
        `<span class="${esc(fullFallbackClass)}" style="display:none;" aria-hidden="true">${esc(getTeamInitials(teamName))}</span>`
      );
    }
    return `<span class="${esc(fullFallbackClass)}" aria-hidden="true">${esc(getTeamInitials(teamName))}</span>`;
  }
  const getTeamCrestHtml = getTeamBadgeHtml;

  function getTeamColor(teamName) {
    const c =
      typeof TEAM_COLORS !== "undefined" && TEAM_COLORS
        ? TEAM_COLORS[teamName]
        : "";
    return c && /^#[0-9a-fA-F]{6}$/.test(c) ? c : "";
  }

  function getLeagueInitials(leagueName) {
    const base = String(leagueName || "")
      .replace(/\s+\d{2}\/\d{2}$/, "")
      .trim();
    if (!base) return "LG";
    const words = base.split(/\s+/);
    if (words.length >= 2) {
      const last = words[words.length - 1];
      if (/^[0-9A-Z]{1,2}$/i.test(last)) {
        return (words[0][0] + last).toUpperCase().slice(0, 2);
      }
      return (words[0][0] + words[1][0]).toUpperCase();
    }
    return base.substring(0, 2).toUpperCase();
  }

  function getLeagueCrestHtml(leagueName, className) {
    className = className || "league-logo";
    const base = String(leagueName || "")
      .replace(/\s+\d{2}\/\d{2}$/, "")
      .trim();
    const logoUrl =
      typeof LEAGUE_LOGOS !== "undefined" && LEAGUE_LOGOS
        ? LEAGUE_LOGOS[base]
        : null;
    const isHeader = className.includes("league-header-logo");
    const dim = isHeader ? 26 : 17;
    const fallbackClass =
      className === "league-logo"
        ? "league-logo-fallback"
        : "league-logo-fallback " + className + "-fallback";
    if (logoUrl) {
      const fullClass =
        className === "league-logo"
          ? "league-logo"
          : "league-logo " + className;
      return (
        `<img class="${esc(fullClass)}" src="${esc(logoUrl)}" alt="${esc(base)}" width="${dim}" height="${dim}"${isHeader ? "" : ' loading="lazy"'} decoding="async" ` +
        `onerror="if(!this.dataset.retried){this.dataset.retried='1';this.src=this.src.split('?')[0]+'?r=1';return;}this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='inline-flex';">` +
        `<span class="${esc(fallbackClass)}" style="display:none;" aria-hidden="true">${esc(getLeagueInitials(base))}</span>`
      );
    }
    return `<span class="${esc(fallbackClass)}" aria-hidden="true">${esc(getLeagueInitials(base))}</span>`;
  }
  let activeTab = "fixtures";
  let fTeam = "",
    fOpp = "",
    fLeague = "";
  let fShowHT00Only = false;
  let fHtHome = null; // null = any, number = exact HT home goals
  let fHtAway = null; // null = any, number = exact HT away goals
  let fFtHome = null; // null = any, number = exact FT home goals
  let fFtAway = null; // null = any, number = exact FT away goals
  let fTodayOnly = false; // legacy boolean synced with fDateWindow === "today"
  let fDateWindow = "all"; // "all" | "today" | "3d" (today + next 3 days)
  let fDrawOnly = false; // filter fixtures to strong draw / draw watch potential

  function formatLocalDDMMYYYY(d) {
    return (
      String(d.getDate()).padStart(2, "0") +
      "/" +
      String(d.getMonth() + 1).padStart(2, "0") +
      "/" +
      d.getFullYear()
    );
  }

  function getFixtureDateWindowSet(daysAhead, refDate) {
    const base = refDate ? new Date(refDate) : new Date();
    base.setHours(0, 0, 0, 0);
    const set = new Set();
    for (let i = 0; i <= daysAhead; i++) {
      const d = new Date(base);
      d.setDate(base.getDate() + i);
      set.add(formatLocalDDMMYYYY(d));
    }
    return set;
  }

  function matchesFixtureDateWindow(dateStr, mode, refDate) {
    if (!mode || mode === "all") return true;
    const days = mode === "today" ? 0 : mode === "3d" ? 3 : null;
    if (days === null) return true;
    return getFixtureDateWindowSet(days, refDate).has(String(dateStr || ""));
  }
  let todayGroupBy = (function () {
    try {
      const saved = localStorage.getItem("footystats_today_group_by");
      if (saved === "tier" || saved === "country" || saved === "time") {
        return saved;
      }
    } catch (_) {}
    return "tier";
  })();
  let todaySectionCollapsed = false;

  // ── League Tier Ranking & Country Metadata (Today's Fixtures) ───
  const FIXTURE_LEAGUE_META = {
    "Premier League": {
      tier: 1,
      tierLabel: "Top Flight",
      rank: 1,
      country: "England",
      countryCode: "ENG",
      countryRank: 1,
    },
    "La Liga": {
      tier: 1,
      tierLabel: "Top Flight",
      rank: 2,
      country: "Spain",
      countryCode: "ESP",
      countryRank: 2,
    },
    Bundesliga: {
      tier: 1,
      tierLabel: "Top Flight",
      rank: 3,
      country: "Germany",
      countryCode: "GER",
      countryRank: 3,
    },
    "Serie A": {
      tier: 1,
      tierLabel: "Top Flight",
      rank: 4,
      country: "Italy",
      countryCode: "ITA",
      countryRank: 4,
    },
    "Ligue 1": {
      tier: 1,
      tierLabel: "Top Flight",
      rank: 5,
      country: "France",
      countryCode: "FRA",
      countryRank: 5,
    },
    Eredivisie: {
      tier: 1,
      tierLabel: "Top Flight",
      rank: 6,
      country: "Netherlands",
      countryCode: "NED",
      countryRank: 6,
    },
    "Primeira Liga": {
      tier: 1,
      tierLabel: "Top Flight",
      rank: 7,
      country: "Portugal",
      countryCode: "POR",
      countryRank: 7,
    },
    "Belgium First Division A": {
      tier: 1,
      tierLabel: "Top Flight",
      rank: 8,
      country: "Belgium",
      countryCode: "BEL",
      countryRank: 8,
    },
    "Super Lig": {
      tier: 1,
      tierLabel: "Top Flight",
      rank: 9,
      country: "Turkey",
      countryCode: "TUR",
      countryRank: 9,
    },
    "Scottish Premiership": {
      tier: 1,
      tierLabel: "Top Flight",
      rank: 10,
      country: "Scotland",
      countryCode: "SCO",
      countryRank: 10,
    },
    "Super League Greece": {
      tier: 1,
      tierLabel: "Top Flight",
      rank: 11,
      country: "Greece",
      countryCode: "GRE",
      countryRank: 11,
    },
    "Danish Superliga": {
      tier: 1,
      tierLabel: "Top Flight",
      rank: 12,
      country: "Denmark",
      countryCode: "DEN",
      countryRank: 12,
    },
    "Swiss Super League": {
      tier: 1,
      tierLabel: "Top Flight",
      rank: 13,
      country: "Switzerland",
      countryCode: "SUI",
      countryRank: 13,
    },
    Championship: {
      tier: 2,
      tierLabel: "Second Division",
      rank: 14,
      country: "England",
      countryCode: "ENG",
      countryRank: 1,
    },
    "La Liga 2": {
      tier: 2,
      tierLabel: "Second Division",
      rank: 15,
      country: "Spain",
      countryCode: "ESP",
      countryRank: 2,
    },
    "Bundesliga 2": {
      tier: 2,
      tierLabel: "Second Division",
      rank: 16,
      country: "Germany",
      countryCode: "GER",
      countryRank: 3,
    },
    "Serie B": {
      tier: 2,
      tierLabel: "Second Division",
      rank: 17,
      country: "Italy",
      countryCode: "ITA",
      countryRank: 4,
    },
    "Ligue 2": {
      tier: 2,
      tierLabel: "Second Division",
      rank: 18,
      country: "France",
      countryCode: "FRA",
      countryRank: 5,
    },
    "Eerste Divisie": {
      tier: 2,
      tierLabel: "Second Division",
      rank: 19,
      country: "Netherlands",
      countryCode: "NED",
      countryRank: 6,
    },
    "League One": {
      tier: 3,
      tierLabel: "Lower Divisions",
      rank: 20,
      country: "England",
      countryCode: "ENG",
      countryRank: 1,
    },
    "Scottish League One": {
      tier: 3,
      tierLabel: "Lower Divisions",
      rank: 21,
      country: "Scotland",
      countryCode: "SCO",
      countryRank: 10,
    },
    "League Two": {
      tier: 3,
      tierLabel: "Lower Divisions",
      rank: 22,
      country: "England",
      countryCode: "ENG",
      countryRank: 1,
    },
    "National League": {
      tier: 3,
      tierLabel: "Lower Divisions",
      rank: 23,
      country: "England",
      countryCode: "ENG",
      countryRank: 1,
    },
  };

  function getFixtureLeagueMeta(leagueName) {
    return (
      FIXTURE_LEAGUE_META[leagueName] || {
        tier: 4,
        tierLabel: "Other Leagues",
        rank: 99,
        country: "Other",
        countryCode: "INT",
        countryRank: 99,
      }
    );
  }

  function parseKickoffMins(timeStr) {
    if (!timeStr || typeof timeStr !== "string") return 9999;
    const m = timeStr.match(/^(\d{1,2}):(\d{2})/);
    if (!m) return 9999;
    return parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
  }

  let cupSubView = "upcoming"; // "upcoming" | "completed"
  let cupLeagueOptionsActive = false;
  let currentViewData = null;

  // ── Analytics Card View State (Wins 2+, Corners 10+, Custom) ───
  let analyticsSort = "pct"; // "pct" (default highest %) | "home" | "away" | "az"
  let analyticsQualOnly = false; // default drawer filter: qualifying matches only
  let standoutsVenue = "overall"; // "overall" | "home" | "away"
  let standoutsCollapsed = false;
  let currentStandoutCtx = null; // cached candidates for in-place venue toggling

  // ── Results View State ─────────────────────────────────────────
  const RESULTS_PAGE_SIZE = 36;
  const RESULTS_PAGE_STEP = 48;
  let rLeague = ""; // "" = all 26/27 leagues
  let rTimeframe = "gameweek"; // "gameweek" (latest 7 days), "month" (last 30 days), "season" (all 26/27)
  let rFilter = "all"; // "all", "hits", "misses", "high_conf"
  let rSearch = ""; // search team filter
  let rVisibleLimit = RESULTS_PAGE_SIZE;
  let resultsEvalCache = null;

  // ── DOM ───────────────────────────────────────────────────────
  const $ = (id) => document.getElementById(id);
  const $main = $("main-content");
  const $stats = $("stats-strip");
  const $team = $("search-team");
  const $opp = $("search-opponent");
  const $lg = $("filter-league");
  const $reset = $("btn-reset");
  const $ht00 = $("filter-ht-00");
  const $htHomeIn = $("ht-home-goals");
  const $htAwayIn = $("ht-away-goals");
  const $htPreview = $("ht-score-preview");
  const $clearHt = $("btn-clear-ht");
  const $ftHomeIn = $("ft-home-goals");
  const $ftAwayIn = $("ft-away-goals");
  const $ftPreview = $("ft-score-preview");
  const $clearFt = $("btn-clear-ft");
  const $filterBar = $("filter-bar");
  const $searchPanel = document.querySelector(".search-panel");
  const $filterCount = $("filter-active-count");
  const $customBanner = $("custom-result-banner");
  const $customCount = $("custom-result-count");
  const $customBadge = $("custom-match-badge");

  if (!D) {
    $main.innerHTML =
      '<div class="empty-state"><h2>DATA NOT LOADED</h2><p>Could not find data.js. Run export_data.py first.</p></div>';
    return;
  }

  // ── Helpers ────────────────────────────────────────────────────
  // Strip season suffix: "Premier League 25/26" → "Premier League"
  function baseLeague(name) {
    return name.replace(/\s+\d{2}\/\d{2}$/, "");
  }

  // Resolve dictionary-encoded team index to team name (supports both int & string)
  function teamName(t) {
    return typeof t === "number" ? D.t[t] : t;
  }

  // Precompute neutral predictive & venue performance rates (decoupled from 2+ win filters)
  function computeTeamStats() {
    if (!D || !D.m) return;
    D.t.forEach((name) => {
      TEAM_STATS[name] = {
        total: 0,
        homeMatches: 0,
        awayMatches: 0,
        c10: 0,
        hW: 0,
        hD: 0,
        hL: 0,
        hGF: 0,
        hGA: 0,
        aW: 0,
        aD: 0,
        aL: 0,
        aGF: 0,
        aGA: 0,
        hHtGoal: 0,
        aHtGoal: 0,
        hC10: 0,
        aC10: 0,
        hCF: 0,
        hCA: 0,
        hCornerMatches: 0,
        aCF: 0,
        aCA: 0,
        aCornerMatches: 0,
      };
    });
    for (let i = 0, len = D.m.length; i < len; i++) {
      const m = D.m[i];
      const h = teamName(m[M.HOME]);
      const a = teamName(m[M.AWAY]);
      const lgName = D.l[m[M.LG]];
      const fthg = m[M.FTHG] || 0;
      const ftag = m[M.FTAG] || 0;
      const ftr = m[M.FTR];
      const htGoal = (m[M.HTHG] || 0) + (m[M.HTAG] || 0) > 0;
      const trackedCorners = hasTrackedCorners(m, lgName);
      const hc = m[M.HC] || 0;
      const ac = m[M.AC] || 0;
      const c10Hit = m[M.C10] === 1 || hc + ac >= 10;
      if (TEAM_STATS[h]) {
        const tsH = TEAM_STATS[h];
        tsH.total++;
        tsH.homeMatches++;
        if (m[M.C10]) tsH.c10++;
        tsH.hGF += fthg;
        tsH.hGA += ftag;
        if (htGoal) tsH.hHtGoal++;
        if (c10Hit) tsH.hC10++;
        if (trackedCorners) {
          tsH.hCF += hc;
          tsH.hCA += ac;
          tsH.hCornerMatches++;
        }
        if (ftr === "H") tsH.hW++;
        else if (ftr === "D") tsH.hD++;
        else if (ftr === "A") tsH.hL++;
      }
      if (TEAM_STATS[a]) {
        const tsA = TEAM_STATS[a];
        tsA.total++;
        tsA.awayMatches++;
        if (m[M.C10]) tsA.c10++;
        tsA.aGF += ftag;
        tsA.aGA += fthg;
        if (htGoal) tsA.aHtGoal++;
        if (c10Hit) tsA.aC10++;
        if (trackedCorners) {
          tsA.aCF += ac;
          tsA.aCA += hc;
          tsA.aCornerMatches++;
        }
        if (ftr === "A") tsA.aW++;
        else if (ftr === "D") tsA.aD++;
        else if (ftr === "H") tsA.aL++;
      }
    }
  }

  function _recordWin2Side(bucket, isHome, isHit) {
    if (isHome) {
      bucket.homeMatches++;
      if (isHit) bucket.w2h++;
    } else {
      bucket.awayMatches++;
      if (isHit) bucket.w2a++;
    }
  }

  // Isolated 2+ goal win rate aggregator used strictly by the Wins 2+ Goals tab
  function computeWins2PlusStats() {
    if (!D || !D.m) return;
    D.t.forEach((name) => {
      WINS_2PLUS_STATS[name] = {
        homeMatches: 0,
        awayMatches: 0,
        w2h: 0,
        w2a: 0,
        byLeague: {},
      };
    });
    for (let i = 0, len = D.m.length; i < len; i++) {
      const m = D.m[i];
      const h = teamName(m[M.HOME]);
      const a = teamName(m[M.AWAY]);
      const lgName = D.l[m[M.LG]];
      const sides = [
        [h, true, m[M.W2H]],
        [a, false, m[M.W2A]],
      ];
      for (let s = 0; s < sides.length; s++) {
        const [team, isHome, isHit] = sides[s];
        const ts = WINS_2PLUS_STATS[team];
        if (!ts) continue;
        _recordWin2Side(ts, isHome, isHit);
        if (lgName) {
          if (!ts.byLeague[lgName]) {
            ts.byLeague[lgName] = {
              homeMatches: 0,
              awayMatches: 0,
              w2h: 0,
              w2a: 0,
            };
          }
          _recordWin2Side(ts.byLeague[lgName], isHome, isHit);
        }
      }
    }
  }

  function _recordCorner10Side(bucket, isHome, isHit) {
    if (isHome) {
      bucket.homeMatches++;
      if (isHit) bucket.c10h++;
    } else {
      bucket.awayMatches++;
      if (isHit) bucket.c10a++;
    }
  }

  // Isolated 10+ corners rate aggregator used strictly by the Corners tab
  function computeCorners10PlusStats() {
    if (!D || !D.m) return;
    D.t.forEach((name) => {
      CORNERS_10PLUS_STATS[name] = {
        homeMatches: 0,
        awayMatches: 0,
        c10h: 0,
        c10a: 0,
        byLeague: {},
      };
    });
    for (let i = 0, len = D.m.length; i < len; i++) {
      const m = D.m[i];
      const lgName = D.l[m[M.LG]];
      // Exclude matches where corner statistics were untracked (e.g. National League / unreported BSD matches)
      if (!hasTrackedCorners(m, lgName)) continue;
      const h = teamName(m[M.HOME]);
      const a = teamName(m[M.AWAY]);
      const isC10 = m[M.C10] ? 1 : 0;
      const sides = [
        [h, true, isC10],
        [a, false, isC10],
      ];
      for (let s = 0; s < sides.length; s++) {
        const [team, isHome, isHit] = sides[s];
        const ts = CORNERS_10PLUS_STATS[team];
        if (!ts) continue;
        _recordCorner10Side(ts, isHome, isHit);
        if (lgName) {
          if (!ts.byLeague[lgName]) {
            ts.byLeague[lgName] = {
              homeMatches: 0,
              awayMatches: 0,
              c10h: 0,
              c10a: 0,
            };
          }
          _recordCorner10Side(ts.byLeague[lgName], isHome, isHit);
        }
      }
    }
  }

  // ── Factorial & Poisson Distribution ──────────────────────────
  var FACT_CACHE = [1, 1, 2, 6, 24, 120, 720, 5040, 40320];
  function fact(n) {
    if (n < FACT_CACHE.length) return FACT_CACHE[n];
    var res = FACT_CACHE[FACT_CACHE.length - 1];
    for (var i = FACT_CACHE.length; i <= n; i++) res *= i;
    return res;
  }

  function poissonProb(k, lambda) {
    if (lambda <= 0) return k === 0 ? 1 : 0;
    return (Math.exp(-lambda) * Math.pow(lambda, k)) / fact(k);
  }

  // ── Chronological xG + Underlying Stats + Elo + 1H Tempo Rating Engine ──
  const MODEL_RATINGS = {
    teams: {},
    leagues: {},
    preMatch2627: {},
    h2hByPair: {},
  };

  function parseDateKeyInt(dateStr) {
    if (!dateStr) return 0;
    const p = dateStr.split("/");
    if (p.length !== 3) return 0;
    return (
      parseInt(p[2], 10) * 10000 + parseInt(p[1], 10) * 100 + parseInt(p[0], 10)
    );
  }

  function h2hPairKey(teamA, teamB) {
    return teamA < teamB ? teamA + "|" + teamB : teamB + "|" + teamA;
  }

  function negBinTailProb(lam, kMin, r) {
    const L = Math.max(0.15, Math.min(25, lam));
    const k = r || 12;
    const p = k / (k + L);
    let prob = Math.pow(p, k);
    let cdf = kMin > 0 ? prob : 0;
    const q = 1 - p;
    for (let i = 1; i < kMin; i++) {
      prob = prob * ((i - 1 + k) / i) * q;
      cdf += prob;
    }
    return Math.max(0.02, Math.min(0.97, 1 - cdf));
  }

  function applyTemp3(pH, pD, pA, temp) {
    const t = Math.max(0.5, Math.min(2.0, temp || 1.0));
    if (Math.abs(t - 1.0) < 0.001) return [pH, pD, pA];
    const eps = 1e-6;
    const lH = Math.log(Math.max(eps, pH)) / t;
    const lD = Math.log(Math.max(eps, pD)) / t;
    const lA = Math.log(Math.max(eps, pA)) / t;
    const mx = Math.max(lH, lD, lA);
    const eH = Math.exp(lH - mx);
    const eD = Math.exp(lD - mx);
    const eA = Math.exp(lA - mx);
    const s = eH + eD + eA;
    return [eH / s, eD / s, eA / s];
  }

  function applyLogitBias(p, bias) {
    if (!bias || Math.abs(bias) < 1e-5)
      return Math.max(0.02, Math.min(0.97, p));
    const pc = Math.max(1e-5, Math.min(1 - 1e-5, p));
    const z = Math.log(pc / (1 - pc)) + bias;
    return Math.max(
      0.02,
      Math.min(0.97, 1 / (1 + Math.exp(-Math.max(-12, Math.min(12, z))))),
    );
  }

  function computeModelRatings() {
    MODEL_RATINGS.teams = {};
    MODEL_RATINGS.leagues = {};
    MODEL_RATINGS.preMatch2627 = {};
    MODEL_RATINGS.h2hByPair = {};
    if (!D || !D.m || !D.m.length) return;

    const bsdMeta = D.bsd2627 || {};
    const rows = new Array(D.m.length);
    for (let i = 0, len = D.m.length; i < len; i++) {
      const m = D.m[i];
      rows[i] = { m, dk: parseDateKeyInt(m[M.DATE]), idx: i };
    }
    rows.sort((a, b) => a.dk - b.dk || a.idx - b.idx);

    const teams = MODEL_RATINGS.teams;
    const leagues = MODEL_RATINGS.leagues;
    const h2hByPair = MODEL_RATINGS.h2hByPair;
    const h2hVenueAcc = {};
    const h2hPairAcc = {};

    const ensureT = (name) =>
      teams[name] ||
      (teams[name] = {
        att: 1.0,
        def: 1.0,
        elo: 1500,
        n: 0,
        lastSeason: "",
        // 1st-half opponent-adjusted ratings & team 1H goal share
        att1H: 1.0,
        def1H: 1.0,
        g1: 0,
        gft: 0,
        // Opponent-adjusted corner ratings & rolling 5-match corners
        attC: 1.0,
        defC: 1.0,
        rTC: [],
        // Current-season 1H & corner tempo (resets on new season)
        curSeason: "",
        curN: 0,
        curGf1: 0,
        curGa1: 0,
        curHN: 0,
        curHGf1: 0,
        curHGa1: 0,
        curAN: 0,
        curAGf1: 0,
        curAGa1: 0,
        curCN: 0,
        curCF: 0,
        curCA: 0,
        curCHN: 0,
        curCHC: 0,
        curCAN: 0,
        curCAC: 0,
        curXgN: 0,
        curXgF: 0,
        curXgA: 0,
      });
    const ensureL = (bl) =>
      leagues[bl] ||
      (leagues[bl] = {
        w: 0,
        hg: 0,
        ag: 0,
        w1: 0,
        hg1: 0,
        ag1: 0,
        curW1: 0,
        curG1: 0,
        wc: 0,
        hc: 0,
        ac: 0,
        curWC: 0,
        curTC: 0,
        // Tier 1 causal online Hedge (Log-Loss bandit) tracking DC vs Elo
        hedgeDcLoss: 0,
        hedgeEloLoss: 0,
        hedgeN: 0,
      });

    const SEASON_REG = 0.3;
    const SEASON_REG_1H = 0.35;
    const SEASON_REG_C = 0.35;
    const LR = 0.05;
    const LR_1H = 0.045;
    const LR_C = 0.045;
    const ELO_K = 20;
    const HOME_ELO = 55;
    const ELO_XG_W = 0.45;
    const HEDGE_DECAY = 0.985;

    const avgArr = (arr, fallback) => {
      if (!arr || !arr.length) return fallback;
      let s = 0;
      for (let k = 0; k < arr.length; k++) s += arr[k];
      return s / arr.length;
    };

    for (let i = 0, len = rows.length; i < len; i++) {
      const m = rows[i].m;
      const lgName = D.l[m[M.LG]] || "";
      const bl = baseLeague(lgName);
      const season = lgName.slice(-5);
      const is2627 = lgName.includes("26/27");
      const h = teamName(m[M.HOME]);
      const a = teamName(m[M.AWAY]);
      const fthg = m[M.FTHG] || 0;
      const ftag = m[M.FTAG] || 0;
      const hthg = m[M.HTHG] || 0;
      const htag = m[M.HTAG] || 0;
      const htTot = hthg + htag;
      const hc = m[M.HC] || 0;
      const ac = m[M.AC] || 0;
      const tc = hc + ac;
      const hasCorners = hasTrackedCorners(m, lgName);
      const ftr = m[M.FTR];

      const ht = ensureT(h);
      const at = ensureT(a);
      const lt = ensureL(bl);

      // Inter-season mean regression for squad turnover & promotion/relegation
      if (ht.lastSeason && ht.lastSeason !== season) {
        ht.att = 1.0 + (ht.att - 1.0) * (1 - SEASON_REG);
        ht.def = 1.0 + (ht.def - 1.0) * (1 - SEASON_REG);
        ht.elo = 1500 + (ht.elo - 1500) * (1 - SEASON_REG);
        ht.att1H = 1.0 + (ht.att1H - 1.0) * (1 - SEASON_REG_1H);
        ht.def1H = 1.0 + (ht.def1H - 1.0) * (1 - SEASON_REG_1H);
        ht.attC = 1.0 + (ht.attC - 1.0) * (1 - SEASON_REG_C);
        ht.defC = 1.0 + (ht.defC - 1.0) * (1 - SEASON_REG_C);
      }
      ht.lastSeason = season;
      if (ht.curSeason !== season) {
        ht.curSeason = season;
        ht.curN = 0;
        ht.curGf1 = 0;
        ht.curGa1 = 0;
        ht.curHN = 0;
        ht.curHGf1 = 0;
        ht.curHGa1 = 0;
        ht.curAN = 0;
        ht.curAGf1 = 0;
        ht.curAGa1 = 0;
        ht.curCN = 0;
        ht.curCF = 0;
        ht.curCA = 0;
        ht.curCHN = 0;
        ht.curCHC = 0;
        ht.curCAN = 0;
        ht.curCAC = 0;
        ht.curXgN = 0;
        ht.curXgF = 0;
        ht.curXgA = 0;
      }

      if (at.lastSeason && at.lastSeason !== season) {
        at.att = 1.0 + (at.att - 1.0) * (1 - SEASON_REG);
        at.def = 1.0 + (at.def - 1.0) * (1 - SEASON_REG);
        at.elo = 1500 + (at.elo - 1500) * (1 - SEASON_REG);
        at.att1H = 1.0 + (at.att1H - 1.0) * (1 - SEASON_REG_1H);
        at.def1H = 1.0 + (at.def1H - 1.0) * (1 - SEASON_REG_1H);
        at.attC = 1.0 + (at.attC - 1.0) * (1 - SEASON_REG_C);
        at.defC = 1.0 + (at.defC - 1.0) * (1 - SEASON_REG_C);
      }
      at.lastSeason = season;
      if (at.curSeason !== season) {
        at.curSeason = season;
        at.curN = 0;
        at.curGf1 = 0;
        at.curGa1 = 0;
        at.curHN = 0;
        at.curHGf1 = 0;
        at.curHGa1 = 0;
        at.curAN = 0;
        at.curAGf1 = 0;
        at.curAGa1 = 0;
        at.curCN = 0;
        at.curCF = 0;
        at.curCA = 0;
        at.curCHN = 0;
        at.curCHC = 0;
        at.curCAN = 0;
        at.curCAC = 0;
        at.curXgN = 0;
        at.curXgF = 0;
        at.curXgA = 0;
      }

      const baseH = lt.w >= 30 ? lt.hg / lt.w : 1.48;
      const baseA = lt.w >= 30 ? lt.ag / lt.w : 1.18;
      const base1H = lt.w1 >= 30 ? lt.hg1 / lt.w1 : 0.65;
      const base1A = lt.w1 >= 30 ? lt.ag1 / lt.w1 : 0.51;
      const baseLg1Hist = base1H + base1A;
      const baseLg1Tot =
        is2627 && lt.curW1 > 0
          ? (lt.curG1 + 40 * baseLg1Hist) / (lt.curW1 + 40)
          : baseLg1Hist;
      const htShare =
        lt.w1 >= 30 && lt.w >= 30
          ? (lt.hg1 + lt.ag1) / Math.max(1, lt.hg + lt.ag)
          : 0.438;

      const baseCH = lt.wc >= 30 ? lt.hc / lt.wc : 5.45;
      const baseCA = lt.wc >= 30 ? lt.ac / lt.wc : 4.55;
      const baseLgCHist = baseCH + baseCA;
      const baseLgCTot =
        is2627 && lt.curWC > 0
          ? (lt.curTC + 40 * baseLgCHist) / (lt.curWC + 40)
          : baseLgCHist;

      // Tier 1 causal online Hedge delta (bounded +-0.06 around Tier 2 dcWeight)
      const hedgeDcDelta =
        lt.hedgeN >= 25
          ? Math.max(
              -0.06,
              Math.min(0.06, (lt.hedgeEloLoss - lt.hedgeDcLoss) * 0.08),
            )
          : 0;

      const matchKey = is2627
        ? lgName + "|" + m[M.DATE] + "|" + h + "|" + a
        : "";
      const meta = matchKey ? bsdMeta[matchKey] : null;
      const venueKey = h + "|" + a;
      const pairKey = h2hPairKey(h, a);

      // Snapshot strict pre-match ratings, 1H, corners & online Hedge for zero-lookahead Results backtesting
      if (is2627) {
        const hvPre = h2hVenueAcc[venueKey];
        const hpPre = h2hPairAcc[pairKey];
        const nV = hvPre ? hvPre.n : 0;
        const gV = hvPre ? hvPre.g1Sum : 0;
        const nAll = hpPre ? hpPre.n : 0;
        const gAll = hpPre ? hpPre.g1Sum : 0;
        const nRev = Math.max(0, nAll - nV);
        const gRev = Math.max(0, gAll - gV);
        const preH2hEffN = nV * 1.2 + nRev * 0.6;
        const preH2hLam =
          preH2hEffN > 0
            ? (gV * 1.2 + gRev * 0.6 + 8 * baseLg1Tot) / (preH2hEffN + 8)
            : baseLg1Tot;

        const nVC = hvPre ? hvPre.nc : 0;
        const cV = hvPre ? hvPre.tcSum : 0;
        const nAllC = hpPre ? hpPre.nc : 0;
        const cAll = hpPre ? hpPre.tcSum : 0;
        const nRevC = Math.max(0, nAllC - nVC);
        const cRev = Math.max(0, cAll - cV);
        const preH2hEffNC = nVC * 1.2 + nRevC * 0.6;
        const preH2hLamC =
          preH2hEffNC > 0
            ? (cV * 1.2 + cRev * 0.6 + 8 * baseLgCTot) / (preH2hEffNC + 8)
            : baseLgCTot;

        const hEffG1 = ht.curGf1 + ht.curGa1 + 0.5 * (ht.curHGf1 + ht.curHGa1);
        const hEffN1 = ht.curN + 0.5 * ht.curHN;
        const aEffG1 = at.curGf1 + at.curGa1 + 0.5 * (at.curAGf1 + at.curAGa1);
        const aEffN1 = at.curN + 0.5 * at.curAN;

        const hEffGC = ht.curCF + ht.curCA + 0.5 * ht.curCHC;
        const hEffNC = ht.curCN + 0.5 * ht.curCHN;
        const aEffGC = at.curCF + at.curCA + 0.5 * at.curCAC;
        const aEffNC = at.curCN + 0.5 * at.curCAN;

        const rollC5 =
          0.5 * (avgArr(ht.rTC, baseLgCTot) + avgArr(at.rTC, baseLgCTot));

        MODEL_RATINGS.preMatch2627[matchKey] = {
          hAtt: ht.att,
          hDef: ht.def,
          hElo: ht.elo,
          aAtt: at.att,
          aDef: at.def,
          aElo: at.elo,
          baseH: baseH,
          baseA: baseA,
          derby: Boolean(meta && meta.derby),
          hedgeDcDelta: hedgeDcDelta,
          hAtt1H: ht.att1H,
          hDef1H: ht.def1H,
          aAtt1H: at.att1H,
          aDef1H: at.def1H,
          base1H: base1H,
          base1A: base1A,
          baseLg1Tot: baseLg1Tot,
          htShare: htShare,
          hShare: (ht.g1 + 25 * htShare) / (ht.gft + 25),
          aShare: (at.g1 + 25 * htShare) / (at.gft + 25),
          hCur1H: (hEffG1 + 10 * baseLg1Tot) / (hEffN1 + 10),
          aCur1H: (aEffG1 + 10 * baseLg1Tot) / (aEffN1 + 10),
          hCurN: ht.curN,
          aCurN: at.curN,
          h2hEffN: preH2hEffN,
          h2hLam: preH2hLam,
          h2hLocalN: nAll,
          hAttC: ht.attC,
          hDefC: ht.defC,
          aAttC: at.attC,
          aDefC: at.defC,
          baseCH: baseCH,
          baseCA: baseCA,
          baseLgCTot: baseLgCTot,
          hCurC: (hEffGC + 8 * baseLgCTot) / (hEffNC + 8),
          aCurC: (aEffGC + 8 * baseLgCTot) / (aEffNC + 8),
          rollC5: rollC5,
          h2hEffNC: preH2hEffNC,
          h2hLamC: preH2hLamC,
          hXgN: ht.curXgN,
          hXgF: ht.curXgF,
          hXgA: ht.curXgA,
          aXgN: at.curXgN,
          aXgF: at.curXgF,
          aXgA: at.curXgA,
        };
      }

      // Tier 1 causal online Hedge update (measure DC vs Elo log-loss on completed outcome)
      if (is2627) {
        const expHc = Math.max(0.25, Math.min(4.2, baseH * ht.att * at.def));
        const expAc = Math.max(0.25, Math.min(4.2, baseA * at.att * ht.def));
        const pDcH = expHc / (expHc + expAc + 0.85);
        const pDcA = expAc / (expHc + expAc + 0.85);
        const pDcD = Math.max(0.05, 1 - pDcH - pDcA);
        const dElC = ht.elo + (meta && meta.derby ? 35 : HOME_ELO) - at.elo;
        const eHc = 1 / (1 + Math.pow(10, -dElC / 400));
        const eDc =
          (meta && meta.derby ? 0.29 : 0.27) *
          Math.exp(-Math.pow(dElC / 320, 2));
        const pElH = eHc * (1 - eDc);
        const pElA = (1 - eHc) * (1 - eDc);
        const obsDc = ftr === "H" ? pDcH : ftr === "D" ? pDcD : pDcA;
        const obsEl = ftr === "H" ? pElH : ftr === "D" ? eDc : pElA;
        lt.hedgeDcLoss =
          lt.hedgeDcLoss * HEDGE_DECAY - Math.log(Math.max(0.02, obsDc));
        lt.hedgeEloLoss =
          lt.hedgeEloLoss * HEDGE_DECAY - Math.log(Math.max(0.02, obsEl));
        lt.hedgeN += 1;
      }

      // Build composite underlying attacking output (actual xG + xGOT/shots/big-chances + goals)
      const hasXg = Boolean(meta && meta.hxg != null && meta.axg != null);
      let obsH = fthg;
      let obsA = ftag;
      if (hasXg) {
        const hasXgot = meta.hxgot != null && meta.axgot != null;
        const hasShots = meta.hsot != null && meta.asot != null;
        if (hasXgot || hasShots) {
          const qH = hasXgot
            ? meta.hxgot
            : Math.min(5, 0.09 * meta.hsot + 0.32 * (meta.hbc || 0));
          const qA = hasXgot
            ? meta.axgot
            : Math.min(5, 0.09 * meta.asot + 0.32 * (meta.abc || 0));
          obsH = 0.55 * meta.hxg + 0.15 * qH + 0.3 * fthg;
          obsA = 0.55 * meta.axg + 0.15 * qA + 0.3 * ftag;
        } else {
          obsH = 0.7 * meta.hxg + 0.3 * fthg;
          obsA = 0.7 * meta.axg + 0.3 * ftag;
        }
      } else if (meta && meta.hsot != null && meta.asot != null) {
        const qH = Math.min(5, 0.09 * meta.hsot + 0.32 * (meta.hbc || 0));
        const qA = Math.min(5, 0.09 * meta.asot + 0.32 * (meta.abc || 0));
        obsH = 0.3 * qH + 0.7 * fthg;
        obsA = 0.3 * qA + 0.7 * ftag;
      }

      // Opponent-adjusted multiplicative attack/defense update (outlier-clipped)
      const expH = Math.max(0.25, baseH * ht.att * at.def);
      const expA = Math.max(0.25, baseA * at.att * ht.def);
      const errH = Math.max(-2.5, Math.min(2.5, obsH - expH));
      const errA = Math.max(-2.5, Math.min(2.5, obsA - expA));

      ht.att = Math.max(
        0.45,
        Math.min(2.1, ht.att * Math.exp((LR * errH) / Math.max(0.8, expH))),
      );
      at.def = Math.max(
        0.45,
        Math.min(2.1, at.def * Math.exp((LR * errH) / Math.max(0.8, expH))),
      );
      at.att = Math.max(
        0.45,
        Math.min(2.1, at.att * Math.exp((LR * errA) / Math.max(0.8, expA))),
      );
      ht.def = Math.max(
        0.45,
        Math.min(2.1, ht.def * Math.exp((LR * errA) / Math.max(0.8, expA))),
      );

      // Opponent-adjusted 1st-half attack/defense update (blended with xG * htShare on 26/27)
      const obs1H = hasXg ? 0.6 * hthg + 0.4 * (meta.hxg * htShare) : hthg;
      const obs1A = hasXg ? 0.6 * htag + 0.4 * (meta.axg * htShare) : htag;
      const exp1H = Math.max(0.15, base1H * ht.att1H * at.def1H);
      const exp1A = Math.max(0.15, base1A * at.att1H * ht.def1H);
      const err1H = Math.max(-1.8, Math.min(1.8, obs1H - exp1H));
      const err1A = Math.max(-1.8, Math.min(1.8, obs1A - exp1A));

      ht.att1H = Math.max(
        0.5,
        Math.min(
          1.9,
          ht.att1H * Math.exp((LR_1H * err1H) / Math.max(0.6, exp1H)),
        ),
      );
      at.def1H = Math.max(
        0.5,
        Math.min(
          1.9,
          at.def1H * Math.exp((LR_1H * err1H) / Math.max(0.6, exp1H)),
        ),
      );
      at.att1H = Math.max(
        0.5,
        Math.min(
          1.9,
          at.att1H * Math.exp((LR_1H * err1A) / Math.max(0.6, exp1A)),
        ),
      );
      ht.def1H = Math.max(
        0.5,
        Math.min(
          1.9,
          ht.def1H * Math.exp((LR_1H * err1A) / Math.max(0.6, exp1A)),
        ),
      );

      // Opponent-adjusted corners attack/defense update
      if (hasCorners) {
        const expCH = Math.max(1.5, baseCH * ht.attC * at.defC);
        const expCA = Math.max(1.5, baseCA * at.attC * ht.defC);
        const errCH = Math.max(-5.0, Math.min(5.0, hc - expCH));
        const errCA = Math.max(-5.0, Math.min(5.0, ac - expCA));
        ht.attC = Math.max(
          0.55,
          Math.min(
            1.75,
            ht.attC * Math.exp((LR_C * errCH) / Math.max(3.5, expCH)),
          ),
        );
        at.defC = Math.max(
          0.55,
          Math.min(
            1.75,
            at.defC * Math.exp((LR_C * errCH) / Math.max(3.5, expCH)),
          ),
        );
        at.attC = Math.max(
          0.55,
          Math.min(
            1.75,
            at.attC * Math.exp((LR_C * errCA) / Math.max(3.5, expCA)),
          ),
        );
        ht.defC = Math.max(
          0.55,
          Math.min(
            1.75,
            ht.defC * Math.exp((LR_C * errCA) / Math.max(3.5, expCA)),
          ),
        );
      }

      // xG-enhanced Elo update
      const dElo = ht.elo + (meta && meta.derby ? 35 : HOME_ELO) - at.elo;
      const eScore = 1 / (1 + Math.pow(10, -dElo / 400));
      const actRes = ftr === "H" ? 1 : ftr === "D" ? 0.5 : 0;
      let perf = actRes;
      if (hasXg) {
        const xgScore = 1 / (1 + Math.exp(-(meta.hxg - meta.axg) * 1.1));
        perf = (1 - ELO_XG_W) * actRes + ELO_XG_W * xgScore;
      }
      const margin = Math.log(Math.abs(fthg - ftag) + 1) * 0.4 + 1;
      const delta = ELO_K * margin * (perf - eScore);
      ht.elo += delta;
      at.elo -= delta;

      // Update 1H goal share & current-season 1H tempo accumulators
      ht.g1 += htTot;
      ht.gft += fthg + ftag;
      at.g1 += htTot;
      at.gft += fthg + ftag;

      ht.curN += 1;
      ht.curGf1 += hthg;
      ht.curGa1 += htag;
      ht.curHN += 1;
      ht.curHGf1 += hthg;
      ht.curHGa1 += htag;

      at.curN += 1;
      at.curGf1 += htag;
      at.curGa1 += hthg;
      at.curAN += 1;
      at.curAGf1 += htag;
      at.curAGa1 += hthg;

      if (hasCorners) {
        ht.curCN += 1;
        ht.curCF += hc;
        ht.curCA += ac;
        ht.curCHN += 1;
        ht.curCHC += tc;
        at.curCN += 1;
        at.curCF += ac;
        at.curCA += hc;
        at.curCAN += 1;
        at.curCAC += tc;
        ht.rTC.push(tc);
        if (ht.rTC.length > 5) ht.rTC.shift();
        at.rTC.push(tc);
        if (at.rTC.length > 5) at.rTC.shift();
      }
      if (is2627 && hasXg) {
        ht.curXgN += 1;
        ht.curXgF += meta.hxg;
        ht.curXgA += meta.axg;
        at.curXgN += 1;
        at.curXgF += meta.axg;
        at.curXgA += meta.hxg;
      }

      ht.n++;
      at.n++;
      lt.w += 1;
      lt.hg += fthg;
      lt.ag += ftag;
      lt.w1 += 1;
      lt.hg1 += hthg;
      lt.ag1 += htag;
      if (is2627) {
        lt.curW1 += 1;
        lt.curG1 += htTot;
      }
      if (hasCorners) {
        lt.wc += 1;
        lt.hc += hc;
        lt.ac += ac;
        if (is2627) {
          lt.curWC += 1;
          lt.curTC += tc;
        }
      }

      // Chronological local H2H index (same-venue & pair totals + compact records for upcoming fixtures)
      const hv =
        h2hVenueAcc[venueKey] ||
        (h2hVenueAcc[venueKey] = { n: 0, g1Sum: 0, nc: 0, tcSum: 0 });
      hv.n += 1;
      hv.g1Sum += htTot;
      if (hasCorners) {
        hv.nc += 1;
        hv.tcSum += tc;
      }
      const hp =
        h2hPairAcc[pairKey] ||
        (h2hPairAcc[pairKey] = { n: 0, g1Sum: 0, nc: 0, tcSum: 0 });
      hp.n += 1;
      hp.g1Sum += htTot;
      if (hasCorners) {
        hp.nc += 1;
        hp.tcSum += tc;
      }

      const list = h2hByPair[pairKey] || (h2hByPair[pairKey] = []);
      list.push({
        date: m[M.DATE] || "",
        home: h,
        hthg: hthg,
        htag: htag,
        tc: hasCorners ? tc : 0,
      });
    }
  }

  // ── Live 26/27 League Standings (Points -> GD -> GF -> Name) ──
  const LEAGUE_STANDINGS_2627 = {};

  function computeLeagueStandings2627() {
    for (const k of Object.keys(LEAGUE_STANDINGS_2627)) {
      delete LEAGUE_STANDINGS_2627[k];
    }
    if (!D || !D.m || !D.m.length) return;

    const raw = {};
    for (let i = 0, len = D.m.length; i < len; i++) {
      const m = D.m[i];
      const lgName = D.l[m[M.LG]] || "";
      if (!lgName.includes("26/27")) continue;
      const bl = baseLeague(lgName);
      const tbl = raw[bl] || (raw[bl] = {});
      const h = teamName(m[M.HOME]);
      const a = teamName(m[M.AWAY]);
      const hg = m[M.FTHG] || 0;
      const ag = m[M.FTAG] || 0;

      if (!tbl[h])
        tbl[h] = { name: h, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 };
      if (!tbl[a])
        tbl[a] = { name: a, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 };

      tbl[h].p++;
      tbl[a].p++;
      tbl[h].gf += hg;
      tbl[h].ga += ag;
      tbl[a].gf += ag;
      tbl[a].ga += hg;

      if (hg > ag) {
        tbl[h].w++;
        tbl[h].pts += 3;
        tbl[a].l++;
      } else if (ag > hg) {
        tbl[a].w++;
        tbl[a].pts += 3;
        tbl[h].l++;
      } else {
        tbl[h].d++;
        tbl[a].d++;
        tbl[h].pts += 1;
        tbl[a].pts += 1;
      }
    }

    Object.keys(raw).forEach((bl) => {
      const rows = Object.values(raw[bl]).sort(
        (x, y) =>
          y.pts - x.pts ||
          y.gf - y.ga - (x.gf - x.ga) ||
          y.gf - x.gf ||
          x.name.localeCompare(y.name),
      );
      const map = {};
      const total = rows.length;
      for (let i = 0; i < total; i++) {
        const r = rows[i];
        map[r.name] = {
          rank: i + 1,
          total: total,
          pts: r.pts,
          p: r.p,
          w: r.w,
          d: r.d,
          l: r.l,
          gd: r.gf - r.ga,
        };
      }
      LEAGUE_STANDINGS_2627[bl] = map;
    });
  }

  function formatOrdinal(n) {
    var mod100 = n % 100;
    if (mod100 >= 11 && mod100 <= 13) return n + "th";
    var mod10 = n % 10;
    if (mod10 === 1) return n + "st";
    if (mod10 === 2) return n + "nd";
    if (mod10 === 3) return n + "rd";
    return n + "th";
  }

  function renderLeagueRankPill(leagueName, team) {
    var bl = baseLeague(leagueName || "");
    var tbl = LEAGUE_STANDINGS_2627[bl];
    var info = tbl && tbl[team];
    if (!info) return "";

    var ord = formatOrdinal(info.rank);
    var zoneCls = "";
    if (info.rank === 1) {
      zoneCls = " rank-leader";
    } else if (info.rank <= 4) {
      zoneCls = " rank-top";
    } else if (info.total >= 6 && info.rank >= info.total - 2) {
      zoneCls = " rank-bottom";
    }

    var gdStr = info.gd > 0 ? "+" + info.gd : String(info.gd);
    var titleAttr =
      ord +
      " in " +
      bl +
      " (26/27) \u00b7 " +
      info.pts +
      " pts (P" +
      info.p +
      " \u00b7 " +
      info.w +
      "W-" +
      info.d +
      "D-" +
      info.l +
      "L \u00b7 GD " +
      gdStr +
      ")";

    return (
      '<span class="fixture-rank-pill' +
      zoneCls +
      '" title="' +
      esc(titleAttr) +
      '">' +
      ord +
      "</span>"
    );
  }

  // ── 26/27 Cup Form, Cross-Tier Helpers & Domestic Tier Pills ────
  function cupTierElo(tier) {
    var table = { 1: 0, 2: -110, 3: -210, 4: -310, 5: -365, 6: -410 };
    if (Object.prototype.hasOwnProperty.call(table, tier)) return table[tier];
    return Math.max(-460, -410 - 40 * (tier - 6));
  }

  function getCupTieBreakerWinner(rec) {
    if (rec && rec.pen && rec.pen.h != null && rec.pen.a != null) {
      if (rec.pen.h > rec.pen.a) return "H";
      if (rec.pen.a > rec.pen.h) return "A";
    }
    if (rec && rec.et && rec.et.h != null && rec.et.a != null) {
      if (rec.et.h > rec.et.a) return "H";
      if (rec.et.a > rec.et.h) return "A";
    }
    return null;
  }

  function computeCupForm2627() {
    for (const k of Object.keys(CUP_FORM_2627)) {
      delete CUP_FORM_2627[k];
    }
    if (!C || !Array.isArray(C.results) || !C.results.length) return;

    const ensure = (t) =>
      CUP_FORM_2627[t] ||
      (CUP_FORM_2627[t] = {
        n: 0,
        w90: 0,
        d90: 0,
        l90: 0,
        gf: 0,
        ga: 0,
        htG: 0,
        shockPts: 0,
        giantKiller: false,
        shockNote: "",
        lastNote: "",
      });

    const ordered = C.results
      .slice()
      .sort(
        (a, b) =>
          parseDateKeyInt(a.date) - parseDateKeyInt(b.date) ||
          (Number(a.event_id) || 0) - (Number(b.event_id) || 0),
      );

    for (let i = 0; i < ordered.length; i++) {
      const r = ordered[i];
      if (!r.home || !r.away) continue;
      const fthg = Number(r.fthg) || 0;
      const ftag = Number(r.ftag) || 0;
      const htTot = (Number(r.hthg) || 0) + (Number(r.htag) || 0);
      const hTier = Number(r.home_tier) || 4;
      const aTier = Number(r.away_tier) || 4;
      const tbWin = fthg === ftag ? getCupTieBreakerWinner(r) : null;

      const hs = ensure(r.home);
      const as_ = ensure(r.away);
      hs.n++;
      as_.n++;
      hs.gf += fthg;
      hs.ga += ftag;
      as_.gf += ftag;
      as_.ga += fthg;
      hs.htG += htTot;
      as_.htG += htTot;

      let suffix = "";
      if (r.pen) suffix = " (Pen " + r.pen.h + "-" + r.pen.a + ")";
      else if (r.et) suffix = " (ET " + r.et.h + "-" + r.et.a + ")";
      hs.lastNote = fthg + "-" + ftag + " vs " + r.away + suffix;
      as_.lastNote = ftag + "-" + fthg + " @ " + r.home + suffix;

      if (fthg > ftag) {
        hs.w90++;
        as_.l90++;
        if (hTier > aTier) {
          hs.shockPts += 1.0;
          hs.giantKiller = true;
          hs.shockNote = "Beat " + r.away + " " + fthg + "-" + ftag;
        }
      } else if (ftag > fthg) {
        as_.w90++;
        hs.l90++;
        if (aTier > hTier) {
          as_.shockPts += 1.0;
          as_.giantKiller = true;
          as_.shockNote = "Beat " + r.home + " " + ftag + "-" + fthg;
        }
      } else {
        hs.d90++;
        as_.d90++;
        if (hTier > aTier) {
          if (tbWin === "H") {
            hs.shockPts += 0.85;
            hs.giantKiller = true;
            hs.shockNote =
              "Knocked out " + r.away + " (" + fthg + "-" + ftag + suffix + ")";
          } else {
            hs.shockPts += 0.45;
          }
        } else if (aTier > hTier) {
          if (tbWin === "A") {
            as_.shockPts += 0.85;
            as_.giantKiller = true;
            as_.shockNote =
              "Knocked out " + r.home + " (" + ftag + "-" + fthg + suffix + ")";
          } else {
            as_.shockPts += 0.45;
          }
        }
      }
    }
  }

  function renderTeamDomesticTierPill(fix, side) {
    if (!fix || !fix.is_cup) return "";
    var team = side === "home" ? fix.home : fix.away;
    var tierNum = Number(side === "home" ? fix.home_tier : fix.away_tier) || 4;
    var tierLabel = String(
      (side === "home" ? fix.home_tier_label : fix.away_tier_label) ||
        "Lower Tier",
    );
    var tbl = LEAGUE_STANDINGS_2627[tierLabel];
    var info = tbl && tbl[team];
    var tierCls =
      tierNum === 1
        ? " cup-tier-1"
        : tierNum === 2
          ? " cup-tier-2"
          : " cup-tier-lower";
    var cupRec = CUP_FORM_2627[team];
    var cupTip =
      cupRec && cupRec.lastNote ? " \u00b7 Cup: " + cupRec.lastNote : "";
    if (info) {
      var ord = formatOrdinal(info.rank);
      var tip =
        ord +
        " in " +
        tierLabel +
        " (26/27 \u00b7 " +
        info.pts +
        " pts)" +
        cupTip;
      return (
        '<span class="fixture-tier-pill' +
        tierCls +
        '" title="' +
        esc(tip) +
        '">' +
        esc(tierLabel) +
        " \u00b7 " +
        ord +
        "</span>"
      );
    }
    var shortLbl = tierLabel === "Lower Tier (Hist)" ? "Lower Tier" : tierLabel;
    var lowerTip =
      tierLabel === "Lower Tier (Hist)"
        ? "Lower domestic tier (past La Liga/2 history in DB)" + cupTip
        : "Lower domestic tier (0 domestic league matches in DB)" + cupTip;
    return (
      '<span class="fixture-tier-pill' +
      tierCls +
      '" title="' +
      esc(lowerTip) +
      '">' +
      esc(shortLbl) +
      "</span>"
    );
  }

  // Fixture injury tooltip: headcount + key starters out + fresh suspensions (Stage 3 weighted context)
  function injTooltip(inj, side, count) {
    var parts = [count + " unavailable player" + (count === 1 ? "" : "s")];
    var key = inj && inj["ko_" + side];
    if (key && key.length) parts.push("Key starters out: " + key.join(", "));
    var susp = inj && inj[side + "s"];
    if (susp) parts.push(susp + " suspended");
    return parts.join(" \u00b7 ");
  }

  // ── Draw Potential Signal (Model Draw % + 26/27 xG & xGA Parity) ──
  const DRAW_PICK_THRESH = 31;

  function computeDrawSignal(
    probH,
    probD,
    probA,
    hXgRec,
    aXgRec,
    edgeD,
    probDrawSpec,
    fallbackLam,
    fallbackMu,
  ) {
    var effDraw =
      probDrawSpec != null && Number.isFinite(probDrawSpec)
        ? probDrawSpec
        : probD;
    var balanceGap = Math.abs(probH - probA);
    var hasXgSample = Boolean(
      hXgRec && aXgRec && hXgRec.n >= 3 && aXgRec.n >= 3,
    );
    var hXg = hasXgSample
      ? hXgRec.f / hXgRec.n
      : fallbackLam != null
        ? fallbackLam
        : 1.3;
    var hXgA = hasXgSample
      ? hXgRec.a / hXgRec.n
      : fallbackMu != null
        ? fallbackMu
        : 1.2;
    var aXg = hasXgSample
      ? aXgRec.f / aXgRec.n
      : fallbackMu != null
        ? fallbackMu
        : 1.2;
    var aXgA = hasXgSample
      ? aXgRec.a / aXgRec.n
      : fallbackLam != null
        ? fallbackLam
        : 1.3;
    var xgDiff = Math.abs(hXg - aXg);
    var xgaDiff = Math.abs(hXgA - aXgA);
    var balancedXg = hasXgSample && xgDiff <= 0.35 && xgaDiff <= 0.35;

    // Self-learned Draw Specialist qualification OR balanced 26/27 xG parity
    var qualifiesSpec = effDraw >= DRAW_PICK_THRESH && balanceGap <= 15;
    var qualifiesXg = balancedXg && effDraw >= 25.5 && balanceGap <= 17;
    if (!qualifiesSpec && !qualifiesXg) return null;

    var isStrong =
      (effDraw >= 33 && balanceGap <= 11) ||
      (balancedXg && effDraw >= 27.5 && balanceGap <= 14);
    return {
      level: isStrong ? "strong" : "watch",
      label: isStrong ? "Strong Draw" : "Draw Watch",
      probD: probD,
      probDrawSpec: Math.round(effDraw * 10) / 10,
      hXg: Math.round(hXg * 100) / 100,
      hXgA: Math.round(hXgA * 100) / 100,
      aXg: Math.round(aXg * 100) / 100,
      aXgA: Math.round(aXgA * 100) / 100,
      xgDiff: Math.round(xgDiff * 100) / 100,
      xgaDiff: Math.round(xgaDiff * 100) / 100,
      balanceGap: Math.round(balanceGap * 10) / 10,
      edgeD: edgeD,
    };
  }

  // Unified BTTS Yes & Over 2.5 Goals qualifying thresholds (aligned with train_model.py)
  const BTTS_PICK_THRESH = 58;
  const O25_PICK_THRESH = 58;

  // Exact closed-form Dixon-Coles P(H >= 1 and A >= 1), matching train_model.py
  function dixonColesBtts(lam, mu, rho) {
    lam = Math.max(0.25, Math.min(4.2, lam));
    mu = Math.max(0.25, Math.min(4.2, mu));
    rho = rho != null ? rho : -0.1;
    var pH0 = Math.exp(-lam);
    var pA0 = Math.exp(-mu);
    var pH1 = lam * pH0;
    var pA1 = mu * pA0;
    var t00 = Math.max(0.01, 1 - lam * mu * rho);
    var t01 = Math.max(0.01, 1 + lam * rho);
    var t10 = Math.max(0.01, 1 + mu * rho);
    var t11 = Math.max(0.01, 1 - rho);
    var d00 = pH0 * pA0 * (t00 - 1);
    var d01 = pH0 * pA1 * (t01 - 1);
    var d10 = pH1 * pA0 * (t10 - 1);
    var d11 = pH1 * pA1 * (t11 - 1);
    var z = 1 + d00 + d01 + d10 + d11;
    if (z <= 0) return 0.52;
    var pYes = ((1 - pH0) * (1 - pA0) + d11) / z;
    return Math.max(0.02, Math.min(0.97, pYes));
  }

  // Exact closed-form Dixon-Coles P(H + A >= 3) (Over 2.5 Goals), matching train_model.py
  function dixonColesO25(lam, mu, rho) {
    lam = Math.max(0.25, Math.min(4.2, lam));
    mu = Math.max(0.25, Math.min(4.2, mu));
    rho = rho != null ? rho : -0.1;
    var pH0 = Math.exp(-lam);
    var pA0 = Math.exp(-mu);
    var pH1 = lam * pH0;
    var pA1 = mu * pA0;
    var pH2 = 0.5 * lam * lam * pH0;
    var pA2 = 0.5 * mu * mu * pA0;
    var t00 = Math.max(0.01, 1 - lam * mu * rho);
    var t01 = Math.max(0.01, 1 + lam * rho);
    var t10 = Math.max(0.01, 1 + mu * rho);
    var t11 = Math.max(0.01, 1 - rho);
    var c00 = pH0 * pA0 * t00;
    var c01 = pH0 * pA1 * t01;
    var c10 = pH1 * pA0 * t10;
    var c11 = pH1 * pA1 * t11;
    var c20 = pH2 * pA0;
    var c02 = pH0 * pA2;
    var z =
      1 +
      (c00 - pH0 * pA0) +
      (c01 - pH0 * pA1) +
      (c10 - pH1 * pA0) +
      (c11 - pH1 * pA1);
    if (z <= 0) return 0.54;
    var pUnder = (c00 + c01 + c10 + c11 + c20 + c02) / z;
    return Math.max(0.02, Math.min(0.97, 1 - pUnder));
  }

  // ── Predictive Model: Tier 1 (Online Hedge + Physics) + Tier 2 (Per-League Learned) + Tier 3 (Calibrated GBDT+LogReg) ──
  function predictMatchOutright(homeTeam, awayTeam, h2h, odds, ctx) {
    ctx = ctx || {};
    var hStats = TEAM_STATS[homeTeam];
    var aStats = TEAM_STATS[awayTeam];

    var snap = ctx.preMatch || null;
    var ht = snap
      ? {
          att: snap.hAtt,
          def: snap.hDef,
          elo: snap.hElo,
          att1H: snap.hAtt1H != null ? snap.hAtt1H : 1.0,
          def1H: snap.hDef1H != null ? snap.hDef1H : 1.0,
          attC: snap.hAttC != null ? snap.hAttC : 1.0,
          defC: snap.hDefC != null ? snap.hDefC : 1.0,
        }
      : MODEL_RATINGS.teams[homeTeam] || {
          att: 1.0,
          def: 1.0,
          elo: 1500,
          att1H: 1.0,
          def1H: 1.0,
          attC: 1.0,
          defC: 1.0,
          rTC: [],
          g1: 0,
          gft: 0,
          curSeason: "",
          curN: 0,
          curGf1: 0,
          curGa1: 0,
          curHN: 0,
          curHGf1: 0,
          curHGa1: 0,
          curCN: 0,
          curCF: 0,
          curCA: 0,
          curCHN: 0,
          curCHC: 0,
        };
    var at = snap
      ? {
          att: snap.aAtt,
          def: snap.aDef,
          elo: snap.aElo,
          att1H: snap.aAtt1H != null ? snap.aAtt1H : 1.0,
          def1H: snap.aDef1H != null ? snap.aDef1H : 1.0,
          attC: snap.aAttC != null ? snap.aAttC : 1.0,
          defC: snap.aDefC != null ? snap.aDefC : 1.0,
        }
      : MODEL_RATINGS.teams[awayTeam] || {
          att: 1.0,
          def: 1.0,
          elo: 1500,
          att1H: 1.0,
          def1H: 1.0,
          attC: 1.0,
          defC: 1.0,
          rTC: [],
          g1: 0,
          gft: 0,
          curSeason: "",
          curN: 0,
          curGf1: 0,
          curGa1: 0,
          curAN: 0,
          curAGf1: 0,
          curAGa1: 0,
          curCN: 0,
          curCF: 0,
          curCA: 0,
          curCAN: 0,
          curCAC: 0,
        };

    var isCup = Boolean(ctx.isCup);
    var isNeutral = Boolean(ctx.neutral);
    var hTier = isCup ? Number(ctx.homeTier) || 4 : 1;
    var aTier = isCup ? Number(ctx.awayTier) || 4 : 1;

    // For inactive/relegated clubs in cup ties (0 games in 26/27 domestic leagues), regress stale ratings 60% toward neutral
    if (isCup && !snap) {
      if (ht.curSeason !== "26/27" || !ht.curN) {
        ht = Object.assign({}, ht, {
          att: 1.0 + (ht.att - 1.0) * 0.4,
          def: 1.0 + (ht.def - 1.0) * 0.4,
          elo: 1500 + (ht.elo - 1500) * 0.4,
          att1H: 1.0 + ((ht.att1H || 1.0) - 1.0) * 0.4,
          def1H: 1.0 + ((ht.def1H || 1.0) - 1.0) * 0.4,
          attC: 1.0 + ((ht.attC || 1.0) - 1.0) * 0.4,
          defC: 1.0 + ((ht.defC || 1.0) - 1.0) * 0.4,
        });
      }
      if (at.curSeason !== "26/27" || !at.curN) {
        at = Object.assign({}, at, {
          att: 1.0 + (at.att - 1.0) * 0.4,
          def: 1.0 + (at.def - 1.0) * 0.4,
          elo: 1500 + (at.elo - 1500) * 0.4,
          att1H: 1.0 + ((at.att1H || 1.0) - 1.0) * 0.4,
          def1H: 1.0 + ((at.def1H || 1.0) - 1.0) * 0.4,
          attC: 1.0 + ((at.attC || 1.0) - 1.0) * 0.4,
          defC: 1.0 + ((at.defC || 1.0) - 1.0) * 0.4,
        });
      }
    }

    var blName = ctx.league ? baseLeague(ctx.league) : "";
    if (
      isCup &&
      C &&
      C.competition_meta &&
      C.competition_meta[blName] &&
      Array.isArray(C.competition_meta[blName].domestic_tiers) &&
      C.competition_meta[blName].domestic_tiers.length
    ) {
      blName = C.competition_meta[blName].domestic_tiers[0];
    }
    var lgInfo = blName ? MODEL_RATINGS.leagues[blName] : null;
    // Tier 2: Learned per-league empirical-Bayes parameters (falls back safely to global defaults)
    var lp = ML && ML.leagues && blName ? ML.leagues[blName] || {} : {};
    var mkCfg = ML && ML.markets ? ML.markets : {};

    // Lookup strictly causal Tier 3 ML vector:
    //  - Completed 26/27 Results: ML.oof2627[matchKey] (expanding temporal fold, zero lookahead)
    //  - Upcoming Cup Fixtures:   ML.upcomingCups[date|home|away]
    //  - Upcoming League Fixtures: ML.upcoming[date|home|away]
    var mlVec = null;
    if (ML) {
      if (snap && ctx.matchKey && ML.oof2627 && ML.oof2627[ctx.matchKey]) {
        mlVec = ML.oof2627[ctx.matchKey];
      } else if (!snap && ctx.fixDate) {
        var fixKey = ctx.fixDate + "|" + homeTeam + "|" + awayTeam;
        if (isCup && ML.upcomingCups && ML.upcomingCups[fixKey]) {
          mlVec = ML.upcomingCups[fixKey];
        } else if (ML.upcoming && ML.upcoming[fixKey]) {
          mlVec = ML.upcoming[fixKey];
        }
      }
    }

    var baseHomeGoals = snap
      ? snap.baseH
      : lgInfo && lgInfo.w >= 30
        ? lgInfo.hg / lgInfo.w
        : 1.48;
    var baseAwayGoals = snap
      ? snap.baseA
      : lgInfo && lgInfo.w >= 30
        ? lgInfo.ag / lgInfo.w
        : 1.18;

    var isDerby = Boolean(ctx.derby || (snap && snap.derby));
    var learnedHomeAdv = lp.homeEloAdv != null ? lp.homeEloAdv : 55;
    var homeEloAdv = isNeutral
      ? 0
      : isDerby
        ? Math.max(25, learnedHomeAdv - 20)
        : learnedHomeAdv;

    // Cross-tier bridge & 26/27 cup giant-killer credit (strictly odds-free, active on cup ties)
    var hCupRec = isCup ? CUP_FORM_2627[homeTeam] || null : null;
    var aCupRec = isCup ? CUP_FORM_2627[awayTeam] || null : null;
    var hShock = hCupRec ? hCupRec.shockPts || 0 : 0;
    var aShock = aCupRec ? aCupRec.shockPts || 0 : 0;
    var tierAdvHome = 0;
    var homeTierMult = 1.0;
    var awayTierMult = 1.0;
    var cupEloHBoost = 0;
    var cupEloABoost = 0;
    var cupHomeResilience = 0;
    var cupDrawLift = 0;
    if (isCup) {
      tierAdvHome = cupTierElo(hTier) - cupTierElo(aTier);
      var tierFactor = Math.max(-1.2, Math.min(1.2, tierAdvHome / 260));
      homeTierMult = Math.exp(0.42 * tierFactor);
      awayTierMult = Math.exp(-0.55 * tierFactor);
      cupEloHBoost = Math.min(45, hShock * 35);
      cupEloABoost = Math.min(45, aShock * 35);
      homeTierMult *= Math.exp(0.08 * Math.min(1.5, hShock));
      awayTierMult *= Math.exp(0.08 * Math.min(1.5, aShock));
      if (hTier > aTier && !isNeutral) {
        cupHomeResilience = 15;
        cupDrawLift = 0.025;
      } else if (aTier > hTier) {
        cupDrawLift = 0.015;
      }
    }

    // Context modifier: unavailable/injured player net imbalance (capped)
    var injH = ctx.inj && ctx.inj.h ? ctx.inj.h : 0;
    var injA = ctx.inj && ctx.inj.a ? ctx.inj.a : 0;
    var netInj = injA - injH; // positive favors home
    var injEloAdj = Math.max(-24, Math.min(24, netInj * 6));
    var injAttMultH = Math.max(
      0.92,
      Math.min(
        1.08,
        1 + Math.max(-4, Math.min(4, -injH * 0.012 + injA * 0.008)),
      ),
    );
    var injAttMultA = Math.max(
      0.92,
      Math.min(
        1.08,
        1 + Math.max(-4, Math.min(4, -injA * 0.012 + injH * 0.008)),
      ),
    );

    // Expected Goals (lambda / mu) from opponent-adjusted xG/underlying ratings (+ cup tier bridge)
    var lambda = baseHomeGoals * ht.att * at.def * injAttMultH * homeTierMult;
    var mu = baseAwayGoals * at.att * ht.def * injAttMultA * awayTierMult;

    lambda = Math.max(0.25, Math.min(4.2, lambda));
    mu = Math.max(0.25, Math.min(4.2, mu));

    // Dixon-Coles low-score correlation adjustment (Tier 2 per-league rho)
    var baseRho = lp.rho != null ? lp.rho : -0.1;
    var rho = isDerby ? baseRho - 0.03 : baseRho;
    var pH = 0,
      pD = 0,
      pA = 0;
    for (var i = 0; i <= 6; i++) {
      var probI = poissonProb(i, lambda);
      for (var j = 0; j <= 6; j++) {
        var cell = probI * poissonProb(j, mu);
        var tau = 1;
        if (i === 0 && j === 0) tau = 1 - lambda * mu * rho;
        else if (i === 0 && j === 1) tau = 1 + lambda * rho;
        else if (i === 1 && j === 0) tau = 1 + mu * rho;
        else if (i === 1 && j === 1) tau = 1 - rho;
        cell *= Math.max(0.01, tau);
        if (i > j) pH += cell;
        else if (i === j) pD += cell;
        else pA += cell;
      }
    }

    var totalP = pH + pD + pA;
    if (totalP > 0) {
      pH /= totalP;
      pD /= totalP;
      pA /= totalP;
    }

    // Tier 1 (online Hedge delta) + Tier 2 (learned per-league dcWeight & baseDraw)
    var hedgeDelta =
      snap && snap.hedgeDcDelta != null
        ? snap.hedgeDcDelta
        : lgInfo && lgInfo.hedgeN >= 25
          ? Math.max(
              -0.06,
              Math.min(0.06, (lgInfo.hedgeEloLoss - lgInfo.hedgeDcLoss) * 0.08),
            )
          : 0;
    var dcW = Math.max(
      0.45,
      Math.min(0.82, (lp.dcWeight != null ? lp.dcWeight : 0.65) + hedgeDelta),
    );
    var eloW = 1 - dcW;

    var dElo =
      ht.elo +
      cupEloHBoost +
      homeEloAdv +
      cupHomeResilience +
      tierAdvHome +
      injEloAdj -
      (at.elo + cupEloABoost);
    var eH = 1 / (1 + Math.pow(10, -dElo / 400));
    var baseDrawRate =
      (lp.baseDraw != null ? lp.baseDraw : 0.27) +
      (isDerby ? 0.02 : 0) +
      cupDrawLift;
    var eDraw = baseDrawRate * Math.exp(-Math.pow(dElo / 320, 2));
    var pHE = eH * (1 - eDraw);
    var pAE = (1 - eH) * (1 - eDraw);
    pH = dcW * pH + eloW * pHE;
    pD = dcW * pD + eloW * eDraw;
    pA = dcW * pA + eloW * pAE;

    var normElo = pH + pD + pA;
    pH /= normElo;
    pD /= normElo;
    pA /= normElo;

    // Sample-shrunk venue H2H calibration (max 6% at 6+ historical meetings)
    var h2hLen = h2h ? h2h.length : 0;
    if (h2hLen >= 2) {
      var hWins = 0,
        draws = 0,
        aWins = 0;
      for (var k = 0; k < h2hLen; k++) {
        var r = h2h[k][M.FTR];
        if (r === "H") hWins++;
        else if (r === "D") draws++;
        else if (r === "A") aWins++;
      }
      var h2hW = (0.06 * Math.min(h2hLen, 6)) / 6;
      pH = (1 - h2hW) * pH + h2hW * (hWins / h2hLen);
      pD = (1 - h2hW) * pD + h2hW * (draws / h2hLen);
      pA = (1 - h2hW) * pA + h2hW * (aWins / h2hLen);

      var normH2H = pH + pD + pA;
      pH /= normH2H;
      pD /= normH2H;
      pA /= normH2H;
    }

    // Tier 2 per-league 1X2 temperature calibration
    if (lp.temp1X2 != null) {
      var t2p = applyTemp3(pH, pD, pA, lp.temp1X2);
      pH = t2p[0];
      pD = t2p[1];
      pA = t2p[2];
    }
    var pDrawT2 = applyLogitBias(pD, lp.drawBias || 0);

    // Tier 3 calibrated GBDT + LogReg meta-model blend (strictly odds-independent, champion-validated wML)
    var usedSelfLearning = false;
    var m1Params =
      mkCfg["1x2"] && mkCfg["1x2"].params ? mkCfg["1x2"].params : null;
    if (mlVec && m1Params && m1Params.wML > 0) {
      var w1 = m1Params.wML;
      var mlH = mlVec[0] / 1000;
      var mlD = mlVec[1] / 1000;
      var mlA = mlVec[2] / 1000;
      pH = (1 - w1) * pH + w1 * mlH;
      pD = (1 - w1) * pD + w1 * mlD;
      pA = (1 - w1) * pA + w1 * mlA;
      var nMl1 = pH + pD + pA;
      pH /= nMl1;
      pD /= nMl1;
      pA /= nMl1;
      var cal1 = applyTemp3(pH, pD, pA, m1Params.temp || 1.0);
      pH = cal1[0];
      pD = cal1[1];
      pA = cal1[2];
      usedSelfLearning = true;
    }

    // Ensemble blend: 70% FootyStats (Self-Learning Tier 1-3) + 30% BSD AI ML (strictly independent of bookmaker odds)
    var usedEnsemble = false;
    var ai = ctx.aiPred;
    if (ai && ai.ph != null && ai.pd != null && ai.pa != null) {
      var aiSum = ai.ph + ai.pd + ai.pa;
      if (aiSum > 0) {
        pH = 0.7 * pH + 0.3 * (ai.ph / aiSum);
        pD = 0.7 * pD + 0.3 * (ai.pd / aiSum);
        pA = 0.7 * pA + 0.3 * (ai.pa / aiSum);
        var normEns = pH + pD + pA;
        pH /= normEns;
        pD /= normEns;
        pA /= normEns;
        if (ai.xhg != null && ai.xag != null) {
          lambda = 0.7 * lambda + 0.3 * ai.xhg;
          mu = 0.7 * mu + 0.3 * ai.xag;
        }
        usedEnsemble = true;
      }
    }

    // Cup Knockout Variance Safeguard & Underdog Upset Risk Assessment (strictly odds-free)
    var cupSafeguard = null;
    if (isCup) {
      var hasGkAny = Boolean(
        (hCupRec && hCupRec.giantKiller) || (aCupRec && aCupRec.giantKiller),
      );
      var favInjCup =
        hTier > aTier ? injA : aTier > hTier ? injH : Math.max(injH, injA);
      var cupTemp = hTier !== aTier ? 1.14 : 1.1;
      if (hasGkAny || favInjCup >= 3) {
        cupTemp = Math.min(1.22, cupTemp + 0.05);
      }
      if (Math.max(pH, pD, pA) > 0.58) {
        var softCup = applyTemp3(pH, pD, pA, cupTemp);
        pH = softCup[0];
        pD = softCup[1];
        pA = softCup[2];
      }

      var tierGap = Math.abs(hTier - aTier);
      var underdogSide =
        hTier > aTier ? "H" : aTier > hTier ? "A" : pH < pA ? "H" : "A";
      var underdogName = underdogSide === "H" ? homeTeam : awayTeam;
      var dogCup = underdogSide === "H" ? hCupRec : aCupRec;
      var favInjCount = underdogSide === "H" ? injA : injH;
      var favStandTbl =
        LEAGUE_STANDINGS_2627[
          underdogSide === "H"
            ? ctx.awayTierLabel || ""
            : ctx.homeTierLabel || ""
        ];
      var favStandInfo =
        favStandTbl && favStandTbl[underdogSide === "H" ? awayTeam : homeTeam];
      var favPpg =
        favStandInfo && favStandInfo.p > 0
          ? favStandInfo.pts / favStandInfo.p
          : 1.38;

      var uScore = 0;
      var uReasons = [];
      if (tierGap > 0 && underdogSide === "H" && !isNeutral) {
        uScore += 22;
        uReasons.push("Lower-tier host");
      }
      if (tierGap === 1) {
        uScore += 18;
        uReasons.push("1-tier gap");
      } else if (tierGap === 2) {
        uScore += 8;
      }
      if (dogCup && dogCup.giantKiller) {
        uScore += 28;
        uReasons.push(dogCup.shockNote || "Round 1 giant-killer");
      } else if (dogCup && dogCup.shockPts > 0) {
        uScore += 14;
        uReasons.push("Held higher-tier club in cup");
      }
      if (favInjCount > 0) {
        uScore += Math.min(20, favInjCount * 5);
        if (favInjCount >= 2)
          uReasons.push("Favourite " + favInjCount + " out");
      }
      if (Math.abs(dElo) < 140) {
        uScore += 12;
        uReasons.push("Tight rating gap");
      }
      if (favPpg < 1.15) {
        uScore += 10;
        uReasons.push("Favourite poor league PPG");
      }
      var dogDC =
        Math.round(((underdogSide === "H" ? pH : pA) + pD) * 1000) / 10;
      if (tierGap > 0 && dogDC >= 32) {
        uScore += 10;
      }
      uScore = Math.min(98, uScore);

      var uLevel =
        uScore >= 55 || (dogCup && dogCup.giantKiller)
          ? "high"
          : uScore >= 35
            ? "moderate"
            : "low";
      cupSafeguard = {
        underdogSide: underdogSide,
        underdogName: underdogName,
        doubleChanceCode: underdogSide === "H" ? "1X" : "X2",
        underdogDoubleChance: dogDC,
        tierGap: tierGap,
        upsetScore: uScore,
        upsetLevel: uLevel,
        giantKiller: Boolean(dogCup && dogCup.giantKiller),
        giantKillerNote: dogCup && dogCup.shockNote ? dogCup.shockNote : "",
        limitedData:
          !hStats || !aStats || !hStats.homeMatches || !aStats.awayMatches,
        reasons: uReasons,
      };
    }

    // ── Calibrated First-Half Goals Engine (1H O0.5 + 1H O1.5: Tier 1-3 + Local & API H2H) ──
    var base1H =
      snap && snap.base1H != null
        ? snap.base1H
        : lgInfo && lgInfo.w1 >= 30
          ? lgInfo.hg1 / lgInfo.w1
          : 0.65;
    var base1A =
      snap && snap.base1A != null
        ? snap.base1A
        : lgInfo && lgInfo.w1 >= 30
          ? lgInfo.ag1 / lgInfo.w1
          : 0.51;
    var baseLg1Hist = base1H + base1A;
    var baseLg1Tot =
      snap && snap.baseLg1Tot != null
        ? snap.baseLg1Tot
        : lgInfo && lgInfo.curW1 > 0
          ? (lgInfo.curG1 + 40 * baseLg1Hist) / (lgInfo.curW1 + 40)
          : baseLg1Hist;
    var lgHtShare =
      snap && snap.htShare != null
        ? snap.htShare
        : lgInfo && lgInfo.w1 >= 30 && lgInfo.w >= 30
          ? (lgInfo.hg1 + lgInfo.ag1) / Math.max(1, lgInfo.hg + lgInfo.ag)
          : 0.438;

    var hShare =
      snap && snap.hShare != null
        ? snap.hShare
        : ((ht.g1 || 0) + 25 * lgHtShare) / ((ht.gft || 0) + 25);
    var aShare =
      snap && snap.aShare != null
        ? snap.aShare
        : ((at.g1 || 0) + 25 * lgHtShare) / ((at.gft || 0) + 25);
    var matchShare = 0.5 * (hShare + aShare);

    var lgDrift = Math.max(
      0.88,
      Math.min(1.15, baseLg1Tot / Math.max(0.5, baseLg1Hist)),
    );
    var lamFTShare = (lambda + mu) * matchShare * lgDrift;
    var lam1HOpp =
      (base1H *
        (ht.att1H || 1.0) *
        (at.def1H || 1.0) *
        injAttMultH *
        homeTierMult +
        base1A *
          (at.att1H || 1.0) *
          (ht.def1H || 1.0) *
          injAttMultA *
          awayTierMult) *
      lgDrift;

    var hCurN = 0,
      aCurN = 0,
      curLamH = baseLg1Tot,
      curLamA = baseLg1Tot;
    if (snap && snap.hCur1H != null && snap.aCur1H != null) {
      curLamH = snap.hCur1H;
      curLamA = snap.aCur1H;
      hCurN = snap.hCurN || 0;
      aCurN = snap.aCurN || 0;
    } else {
      if (ht.curSeason === "26/27" && ht.curN > 0) {
        hCurN = ht.curN;
        var hEffG1 =
          (ht.curGf1 || 0) +
          (ht.curGa1 || 0) +
          0.5 * ((ht.curHGf1 || 0) + (ht.curHGa1 || 0));
        var hEffN1 = ht.curN + 0.5 * (ht.curHN || 0);
        curLamH = (hEffG1 + 10 * baseLg1Tot) / (hEffN1 + 10);
      }
      if (at.curSeason === "26/27" && at.curN > 0) {
        aCurN = at.curN;
        var aEffG1 =
          (at.curGf1 || 0) +
          (at.curGa1 || 0) +
          0.5 * ((at.curAGf1 || 0) + (at.curAGa1 || 0));
        var aEffN1 = at.curN + 0.5 * (at.curAN || 0);
        curLamA = (aEffG1 + 10 * baseLg1Tot) / (aEffN1 + 10);
      }
    }
    var curLam1H = 0.5 * (curLamH + curLamA);
    if (isCup && hTier !== aTier) {
      curLam1H *= Math.max(
        0.85,
        Math.min(1.45, 0.5 * (homeTierMult + awayTierMult)),
      );
    }

    // Dual-source H2H fusion: local DB (same-venue 1.2x + reversed 0.6x exact HT & corner totals) + deduplicated BSD API H2H
    var h2hEffN = 0;
    var h2hLam = baseLg1Tot;
    var h2hLocalN = 0;
    var h2hApiN = 0;
    var h2hEffNC = 0;
    var h2hWeightedTC = 0;
    if (snap && snap.h2hLam != null) {
      h2hEffN = snap.h2hEffN || 0;
      h2hLam = snap.h2hLam;
      h2hLocalN = snap.h2hLocalN || 0;
      h2hEffNC = snap.h2hEffNC || 0;
    } else {
      var h2hWeightedG1 = 0;
      var seenDates = {};
      var localMeetings =
        MODEL_RATINGS.h2hByPair[h2hPairKey(homeTeam, awayTeam)] || [];
      for (var lmIdx = 0; lmIdx < localMeetings.length; lmIdx++) {
        var lm = localMeetings[lmIdx];
        var wLoc = lm.home === homeTeam ? 1.2 : 0.6;
        h2hWeightedG1 += wLoc * ((lm.hthg || 0) + (lm.htag || 0));
        h2hEffN += wLoc;
        h2hLocalN++;
        if (lm.tc > 0) {
          h2hWeightedTC += wLoc * lm.tc;
          h2hEffNC += wLoc;
        }
        if (lm.date) seenDates[lm.date] = true;
      }

      var apiH2H = ctx.apiH2H || null;
      if (apiH2H) {
        var apiRows = Array.isArray(apiH2H.m) ? apiH2H.m : [];
        var apiAddedRecent = 0;
        for (var aiIdx = 0; aiIdx < apiRows.length; aiIdx++) {
          var ar = apiRows[aiIdx];
          var aDate = ar && ar[0] ? String(ar[0]) : "";
          if (aDate && seenDates[aDate]) continue;
          var aAtHome = ar[1] === 1;
          var aFtGoals = (Number(ar[2]) || 0) + (Number(ar[3]) || 0);
          var wApi = aAtHome ? 0.75 : 0.45;
          h2hWeightedG1 += wApi * aFtGoals * matchShare;
          h2hEffN += wApi;
          h2hApiN++;
          apiAddedRecent++;
          if (aDate) seenDates[aDate] = true;
        }
        var apiTotalN = Number(apiH2H.n) || 0;
        var observedUnique = Math.max(
          h2hLocalN + apiAddedRecent,
          apiRows.length,
        );
        if (apiTotalN > observedUnique && apiH2H.ag != null) {
          var remApi = Math.min(6, apiTotalN - observedUnique);
          var wRemApi = remApi * 0.35;
          h2hWeightedG1 += wRemApi * Number(apiH2H.ag) * matchShare;
          h2hEffN += wRemApi;
          h2hApiN += remApi;
        }
      }

      if (h2hEffN > 0) {
        h2hLam = (h2hWeightedG1 + 8 * baseLg1Tot) / (h2hEffN + 8);
      }
    }

    var wH2H1H = Math.min(0.08, (h2hEffN / 6) * 0.08);
    var wRem1H = 1 - wH2H1H;
    var lambda1H =
      wRem1H * (0.65 * lamFTShare + 0.2 * lam1HOpp + 0.15 * curLam1H) +
      wH2H1H * h2hLam;

    var pHt05 = applyLogitBias(
      negBinTailProb(lambda1H, 1, 12),
      lp.ht05Bias || 0,
    );
    var pHtO15 = applyLogitBias(
      negBinTailProb(lambda1H, 2, 12),
      lp.ht15Bias || 0,
    );

    var mh05Params = mkCfg.ht05 && mkCfg.ht05.params ? mkCfg.ht05.params : null;
    if (mlVec && mh05Params && mh05Params.wML > 0) {
      var wh05 = mh05Params.wML;
      pHt05 = applyLogitBias(
        (1 - wh05) * pHt05 + wh05 * (mlVec[3] / 1000),
        mh05Params.bias || 0,
      );
    }
    var mh15Params = mkCfg.ht15 && mkCfg.ht15.params ? mkCfg.ht15.params : null;
    if (mlVec && mh15Params && mh15Params.wML > 0) {
      var wh15 = mh15Params.wML;
      pHtO15 = applyLogitBias(
        (1 - wh15) * pHtO15 + wh15 * (mlVec[4] / 1000),
        mh15Params.bias || 0,
      );
    }

    // ── Calibrated Self-Learning 10+ Corners Engine (Tier 1-3: Opp-Adjusted + 26/27 Tempo + Rolling + H2H + ML) ──
    var baseCH =
      snap && snap.baseCH != null
        ? snap.baseCH
        : lgInfo && lgInfo.wc >= 30
          ? lgInfo.hc / lgInfo.wc
          : 5.45;
    var baseCA =
      snap && snap.baseCA != null
        ? snap.baseCA
        : lgInfo && lgInfo.wc >= 30
          ? lgInfo.ac / lgInfo.wc
          : 4.55;
    var baseLgCHist = baseCH + baseCA;
    var baseLgCTot =
      snap && snap.baseLgCTot != null
        ? snap.baseLgCTot
        : lgInfo && lgInfo.curWC > 0
          ? (lgInfo.curTC + 40 * baseLgCHist) / (lgInfo.curWC + 40)
          : baseLgCHist;
    var lgCDrift = Math.max(
      0.88,
      Math.min(1.14, baseLgCTot / Math.max(4.0, baseLgCHist)),
    );

    var lamCOpp =
      (baseCH * (ht.attC || 1.0) * (at.defC || 1.0) +
        baseCA * (at.attC || 1.0) * (ht.defC || 1.0)) *
      lgCDrift;
    var curLamCH = baseLgCTot;
    var curLamCA = baseLgCTot;
    var rollC5 = baseLgCTot;
    if (snap && snap.hCurC != null && snap.aCurC != null) {
      curLamCH = snap.hCurC;
      curLamCA = snap.aCurC;
      rollC5 = snap.rollC5 != null ? snap.rollC5 : baseLgCTot;
    } else {
      if (ht.curSeason === "26/27" && ht.curCN > 0) {
        curLamCH =
          ((ht.curCF || 0) +
            (ht.curCA || 0) +
            0.5 * (ht.curCHC || 0) +
            8 * baseLgCTot) /
          (ht.curCN + 0.5 * (ht.curCHN || 0) + 8);
      }
      if (at.curSeason === "26/27" && at.curCN > 0) {
        curLamCA =
          ((at.curCF || 0) +
            (at.curCA || 0) +
            0.5 * (at.curCAC || 0) +
            8 * baseLgCTot) /
          (at.curCN + 0.5 * (at.curCAN || 0) + 8);
      }
      var rHMean =
        ht.rTC && ht.rTC.length
          ? ht.rTC.reduce(function (s, v) {
              return s + v;
            }, 0) / ht.rTC.length
          : baseLgCTot;
      var rAMean =
        at.rTC && at.rTC.length
          ? at.rTC.reduce(function (s, v) {
              return s + v;
            }, 0) / at.rTC.length
          : baseLgCTot;
      rollC5 = 0.5 * (rHMean + rAMean);
    }
    var curLamC = 0.5 * (curLamCH + curLamCA);
    var h2hLamC =
      snap && snap.h2hLamC != null
        ? snap.h2hLamC
        : h2hEffNC > 0
          ? (h2hWeightedTC + 8 * baseLgCTot) / (h2hEffNC + 8)
          : baseLgCTot;
    var wH2HC = Math.min(0.08, (h2hEffNC / 6) * 0.08);
    var lambdaCorners =
      (1 - wH2HC) * (0.58 * lamCOpp + 0.27 * curLamC + 0.15 * rollC5) +
      wH2HC * h2hLamC;
    var pC10 = applyLogitBias(
      negBinTailProb(lambdaCorners, 10, 18),
      lp.c10Bias || 0,
    );

    var mc10Params = mkCfg.c10 && mkCfg.c10.params ? mkCfg.c10.params : null;
    if (mlVec && mc10Params && mc10Params.wML > 0) {
      var wc10 = mc10Params.wML;
      pC10 = applyLogitBias(
        (1 - wc10) * pC10 + wc10 * (mlVec[5] / 1000),
        mc10Params.bias || 0,
      );
    }

    // ── Calibrated Self-Learning BTTS Engine (Tier 1 Dixon-Coles + Tier 2 Per-League Bias + Tier 3 ML Stack) ──
    var pBtts = applyLogitBias(
      dixonColesBtts(lambda, mu, rho),
      lp.bttsBias || 0,
    );
    var mbParams = mkCfg.btts && mkCfg.btts.params ? mkCfg.btts.params : null;
    if (
      mlVec &&
      mlVec.length > 6 &&
      mlVec[6] != null &&
      mbParams &&
      mbParams.wML > 0
    ) {
      var wb = mbParams.wML;
      pBtts = applyLogitBias(
        (1 - wb) * pBtts + wb * (mlVec[6] / 1000),
        mbParams.bias || 0,
      );
    }
    var probBttsVal = Math.round(pBtts * 1000) / 10;
    var probBttsNoVal = Math.round((100 - probBttsVal) * 10) / 10;
    var fairBttsYes = pBtts > 0 ? (1 / pBtts).toFixed(2) : "—";
    var fairBttsNo = pBtts < 1 ? (1 / (1 - pBtts)).toFixed(2) : "—";

    var edgeBttsYes = null,
      edgeBttsNo = null;
    var bttsOdds = ctx.btts;
    if (bttsOdds && bttsOdds.yes > 1 && bttsOdds.no > 1) {
      var bOver = 1 / bttsOdds.yes + 1 / bttsOdds.no;
      var mktBYes = 1 / bttsOdds.yes / bOver;
      var mktBNo = 1 / bttsOdds.no / bOver;
      edgeBttsYes = Math.round((pBtts - mktBYes) * 1000) / 10;
      edgeBttsNo = Math.round((1 - pBtts - mktBNo) * 1000) / 10;
    }

    // ── Calibrated Self-Learning Over/Under 2.5 Goals (7th Market: Dixon-Coles + Per-League o25Bias + Tier 3 ML) ──
    var pO25 = applyLogitBias(dixonColesO25(lambda, mu, rho), lp.o25Bias || 0);
    var mo25Params = mkCfg.o25 && mkCfg.o25.params ? mkCfg.o25.params : null;
    if (
      mlVec &&
      mlVec.length > 9 &&
      mlVec[9] != null &&
      mo25Params &&
      mo25Params.wML > 0
    ) {
      var wo25 = mo25Params.wML;
      pO25 = applyLogitBias(
        (1 - wo25) * pO25 + wo25 * (mlVec[9] / 1000),
        mo25Params.bias || 0,
      );
    }
    var probO25Val = Math.round(pO25 * 1000) / 10;
    var probU25Val = Math.round((100 - probO25Val) * 10) / 10;
    var fairO25 = pO25 > 0 ? (1 / pO25).toFixed(2) : "—";
    var fairU25 = pO25 < 1 ? (1 / (1 - pO25)).toFixed(2) : "—";

    var edgeO25 = null,
      edgeU25 = null;
    var ouOdds = ctx.ou;
    if (ouOdds && ouOdds.o25 > 1 && ouOdds.u25 > 1) {
      var oOver = 1 / ouOdds.o25 + 1 / ouOdds.u25;
      var mktO25 = 1 / ouOdds.o25 / oOver;
      var mktU25 = 1 / ouOdds.u25 / oOver;
      edgeO25 = Math.round((pO25 - mktO25) * 1000) / 10;
      edgeU25 = Math.round((1 - pO25 - mktU25) * 1000) / 10;
    }

    // Fair decimal odds under the hood (displayed via decimalToFractional)
    var fairH = pH > 0 ? (1 / pH).toFixed(2) : "—";
    var fairD = pD > 0 ? (1 / pD).toFixed(2) : "—";
    var fairA = pA > 0 ? (1 / pA).toFixed(2) : "—";

    // ── Ledger-calibrated context residual (Stage 3): importance-weighted missing players ──
    var ctxP = ML && ML.contextParams ? ML.contextParams : null;
    if (ctxP && ctxP.injK && ctx.inj && pH > 0.001 && pA > 0.001) {
      var impactOf = function (side) {
        var w = ctx.inj[side + "w"];
        return w != null ? Number(w) : Number(ctx.inj[side] || 0) * 0.45;
      };
      var lrShift = ctxP.injK * (impactOf("a") - impactOf("h"));
      var lrHA = Math.log(pH / pA) + lrShift;
      var shareH = 1 / (1 + Math.exp(-lrHA));
      pH = (pH + pA) * shareH;
      pA = pH / shareH - pH;
    }

    // Calculate pure Value Edge strictly vs bookmaker market odds
    var edgeH = null,
      edgeD = null,
      edgeA = null;
    if (odds && odds.h && odds.d && odds.a) {
      var overround = 1 / odds.h + 1 / odds.d + 1 / odds.a;
      var mktH = 1 / odds.h / overround;
      var mktD = 1 / odds.d / overround;
      var mktA = 1 / odds.a / overround;

      edgeH = Math.round((pH - mktH) * 1000) / 10;
      edgeD = Math.round((pD - mktD) * 1000) / 10;
      edgeA = Math.round((pA - mktA) * 1000) / 10;
    }

    // ── Calibrated Self-Learning Draw Specialist (6th Market: Tier 2 drawBias + Tier 3 Stalemate Stack) ──
    var pDrawSpec = pDrawT2;
    var mdParams = mkCfg.draw && mkCfg.draw.params ? mkCfg.draw.params : null;
    if (
      mlVec &&
      mlVec.length > 8 &&
      mlVec[8] != null &&
      mdParams &&
      mdParams.wML > 0
    ) {
      var wDr = mdParams.wML;
      pDrawSpec = applyLogitBias(
        (1 - wDr) * pDrawT2 + wDr * (mlVec[8] / 1000),
        mdParams.bias || 0,
      );
    }
    if (ctxP && ctxP.fmtDrawK && ctx.fmt) {
      var hasBack5 =
        String(ctx.fmt.h || "").indexOf("5-") === 0 ||
        String(ctx.fmt.a || "").indexOf("5-") === 0;
      if (hasBack5) pDrawSpec = applyLogitBias(pDrawSpec, ctxP.fmtDrawK);
    }
    var probDrawSpecVal = Math.round(pDrawSpec * 1000) / 10;

    var probHVal = Math.round(pH * 1000) / 10;
    var probDVal = Math.round(pD * 1000) / 10;
    var probAVal = Math.round(pA * 1000) / 10;

    // ── Double Chance (1X / X2) & Draw No Bet (DNB) derived from calibrated 1X2 ──
    var p1X = Math.min(0.98, Math.max(0.02, pH + pD));
    var pX2 = Math.min(0.98, Math.max(0.02, pD + pA));
    var prob1XVal = Math.round(p1X * 1000) / 10;
    var probX2Val = Math.round(pX2 * 1000) / 10;
    var dcPickVal = p1X >= pX2 ? "1X" : "X2";
    var dcProbVal = p1X >= pX2 ? prob1XVal : probX2Val;
    var fair1X = (1 / p1X).toFixed(2);
    var fairX2 = (1 / pX2).toFixed(2);

    var dnbDenom = pH + pA > 0.001 ? pH + pA : 1;
    var pDnbH = Math.min(0.98, Math.max(0.02, pH / dnbDenom));
    var pDnbA = Math.min(0.98, Math.max(0.02, pA / dnbDenom));
    var probDnbHVal = Math.round(pDnbH * 1000) / 10;
    var probDnbAVal = Math.round(pDnbA * 1000) / 10;
    var dnbPickVal = pDnbH >= pDnbA ? "DNB1" : "DNB2";
    var dnbProbVal = pDnbH >= pDnbA ? probDnbHVal : probDnbAVal;
    var fairDnbH = (1 / pDnbH).toFixed(2);
    var fairDnbA = (1 / pDnbA).toFixed(2);
    var hXgRec = snap
      ? { n: snap.hXgN || 0, f: snap.hXgF || 0, a: snap.hXgA || 0 }
      : { n: ht.curXgN || 0, f: ht.curXgF || 0, a: ht.curXgA || 0 };
    var aXgRec = snap
      ? { n: snap.aXgN || 0, f: snap.aXgF || 0, a: snap.aXgA || 0 }
      : { n: at.curXgN || 0, f: at.curXgF || 0, a: at.curXgA || 0 };
    var drawSignal = computeDrawSignal(
      probHVal,
      probDVal,
      probAVal,
      hXgRec,
      aXgRec,
      edgeD,
      probDrawSpecVal,
      lambda,
      mu,
    );

    return {
      probH: probHVal,
      probD: probDVal,
      probA: probAVal,
      probDrawSpec: probDrawSpecVal,
      drawSignal: drawSignal,
      fairOddsH: fairH,
      fairOddsD: fairD,
      fairOddsA: fairA,
      oddsH: odds && odds.h ? odds.h : null,
      oddsD: odds && odds.d ? odds.d : null,
      oddsA: odds && odds.a ? odds.a : null,
      edgeH: edgeH,
      edgeD: edgeD,
      edgeA: edgeA,
      lambda: Math.round(lambda * 100) / 100,
      mu: Math.round(mu * 100) / 100,
      lambda1H: Math.round(lambda1H * 100) / 100,
      probHt05: Math.round(pHt05 * 1000) / 10,
      probHtO15: Math.round(pHtO15 * 1000) / 10,
      lambdaCorners: Math.round(lambdaCorners * 10) / 10,
      probC10: Math.round(pC10 * 1000) / 10,
      probBtts: probBttsVal,
      probBttsNo: probBttsNoVal,
      fairOddsBttsYes: fairBttsYes,
      fairOddsBttsNo: fairBttsNo,
      edgeBttsYes: edgeBttsYes,
      edgeBttsNo: edgeBttsNo,
      probO25: probO25Val,
      probU25: probU25Val,
      fairOddsO25: fairO25,
      fairOddsU25: fairU25,
      edgeO25: edgeO25,
      edgeU25: edgeU25,
      prob1X: prob1XVal,
      probX2: probX2Val,
      dcPick: dcPickVal,
      dcProb: dcProbVal,
      fairOdds1X: fair1X,
      fairOddsX2: fairX2,
      probDnbH: probDnbHVal,
      probDnbA: probDnbAVal,
      dnbPick: dnbPickVal,
      dnbProb: dnbProbVal,
      fairOddsDnbH: fairDnbH,
      fairOddsDnbA: fairDnbA,
      htO15Meta: {
        localH2H: h2hLocalN,
        apiH2H: h2hApiN,
        curSeasonH: hCurN,
        curSeasonA: aCurN,
      },
      h2hLen: h2hLen,
      homeMatches: hStats ? hStats.homeMatches : 0,
      awayMatches: aStats ? aStats.awayMatches : 0,
      usedEnsemble: usedEnsemble,
      usedSelfLearning: usedSelfLearning,
      cupSafeguard: cupSafeguard,
      modelVersion: ML
        ? "self-learn-v3-gen" + (ML.generation || 1)
        : "xg-dc-elo-v2",
    };
  }

  // ── Coupon Slip State & Persistence ───────────────────────────
  var COUPON_SLIP = [];
  var couponStake = 10;
  var couponOverviewMode = (function () {
    try {
      return localStorage.getItem("footystats_coupon_view") === "table"
        ? "table"
        : "cards";
    } catch (_) {
      return "cards";
    }
  })();
  var couponStandoutCat = "all";
  var couponStandoutLimit = 8;
  var couponStandoutLeague = "";
  var couponPickerQuery = "";
  var couponPickerLeague = "";
  var couponPickerScope = "all";
  var couponPickerTodayOnly = false;
  var couponFeedCache = null;

  function getCouponPickMeta(leg) {
    var p = leg && leg.pick ? leg.pick : "1";
    var home = (leg && leg.home) || "Home";
    var away = (leg && leg.away) || "Away";
    switch (p) {
      case "1":
        return {
          code: "1",
          short: "Home Win",
          full: "Home Win (" + home + ")",
          market: "1X2",
          tone: "blue",
        };
      case "X":
        return {
          code: "X",
          short: "Draw",
          full: "Draw",
          market: "1X2",
          tone: "amber",
        };
      case "2":
        return {
          code: "2",
          short: "Away Win",
          full: "Away Win (" + away + ")",
          market: "1X2",
          tone: "purple",
        };
      case "BTTS":
        return {
          code: "BTTS",
          short: "BTTS Yes",
          full: "Both Teams to Score (Yes)",
          market: "BTTS",
          tone: "green",
        };
      case "HT05":
        return {
          code: "1H 0.5+",
          short: "1H Goal",
          full: "First-Half Goal (O0.5)",
          market: "1H Goals",
          tone: "cyan",
        };
      case "HTO15":
        return {
          code: "1H 1.5+",
          short: "1H O1.5",
          full: "Over 1.5 First-Half Goals",
          market: "1H Goals",
          tone: "orange",
        };
      case "C10":
        return {
          code: "10+ Crn",
          short: "10+ Corners",
          full: "10+ Match Corners",
          market: "Corners",
          tone: "cyan",
        };
      case "O25":
        return {
          code: "O2.5",
          short: "Over 2.5",
          full: "Over 2.5 Goals",
          market: "Goals O/U",
          tone: "green",
        };
      case "U25":
        return {
          code: "U2.5",
          short: "Under 2.5",
          full: "Under 2.5 Goals",
          market: "Goals O/U",
          tone: "amber",
        };
      case "1X":
        return {
          code: "1X",
          short: "Home / Draw",
          full: "Double Chance: Home or Draw (1X)",
          market: "Double Chance",
          tone: "blue",
        };
      case "X2":
        return {
          code: "X2",
          short: "Away / Draw",
          full: "Double Chance: Away or Draw (X2)",
          market: "Double Chance",
          tone: "blue",
        };
      case "DNB1":
        return {
          code: "DNB 1",
          short: "Home DNB",
          full: "Draw No Bet: Home",
          market: "Draw No Bet",
          tone: "blue",
        };
      case "DNB2":
        return {
          code: "DNB 2",
          short: "Away DNB",
          full: "Draw No Bet: Away",
          market: "Draw No Bet",
          tone: "blue",
        };
      default:
        return {
          code: p,
          short: p,
          full: p,
          market: "Market",
          tone: "blue",
        };
    }
  }

  function getCouponTodayStr() {
    var now = new Date();
    return (
      String(now.getDate()).padStart(2, "0") +
      "/" +
      String(now.getMonth() + 1).padStart(2, "0") +
      "/" +
      now.getFullYear()
    );
  }

  function buildCouponFeedCache() {
    var todayStr = getCouponTodayStr();
    var items = [];
    var byMatchId = new Map();

    function ingestList(list, isCup) {
      if (!Array.isArray(list)) return;
      list.forEach(function (fix) {
        if (!fix || !fix.home || !fix.away) return;
        var matchId = (fix.date || "") + "_" + fix.home + "_" + fix.away;
        if (byMatchId.has(matchId)) return;
        var h2h = getH2HAtHome(fix.home, fix.away);
        var pred = predictMatchOutright(fix.home, fix.away, h2h, fix.odds, {
          league: fix.league,
          fixDate: fix.date,
          aiPred: fix.ai_pred,
          apiH2H: fix.api_h2h,
          btts: fix.btts,
          ou: fix.ou,
          derby: fix.derby,
          inj: fix.inj,
          fmt: fix.fmt,
          isCup: isCup,
        });
        var htGoalPct =
          pred.probHt05 != null
            ? Math.round(pred.probHt05)
            : calcFirstHalfGoalPct(fix.home, fix.away, h2h);
        var htO15Pct =
          pred.probHtO15 != null ? Math.round(pred.probHtO15) : null;
        var bttsPct = pred.probBtts != null ? Math.round(pred.probBtts) : null;
        var o25Pct = pred.probO25 != null ? Math.round(pred.probO25) : null;
        var u25Pct = pred.probU25 != null ? Math.round(pred.probU25) : null;
        var c10Pct =
          pred.probC10 != null
            ? Math.round(pred.probC10)
            : calcCorners10PlusPct(fix.home, fix.away, h2h);
        var item = {
          matchId: matchId,
          fix: fix,
          isCup: isCup,
          h2h: h2h,
          pred: pred,
          htGoalPct: htGoalPct,
          htO15Pct: htO15Pct,
          bttsPct: bttsPct,
          o25Pct: o25Pct,
          u25Pct: u25Pct,
          c10Pct: c10Pct,
          isToday: fix.date === todayStr,
        };
        items.push(item);
        byMatchId.set(matchId, item);
      });
    }

    if (F && Array.isArray(F.fixtures)) ingestList(F.fixtures, false);
    if (C && Array.isArray(C.fixtures)) ingestList(C.fixtures, true);

    couponFeedCache = {
      items: items,
      byMatchId: byMatchId,
      todayStr: todayStr,
    };
    return couponFeedCache;
  }

  function getCouponFeedCache() {
    if (!couponFeedCache) return buildCouponFeedCache();
    return couponFeedCache;
  }

  function buildCouponLegFromItem(item, pick) {
    var fix = item.fix;
    var pred = item.pred;
    var prob = 50;
    var odds = null;
    var fairOdds = null;
    var edge = null;

    if (pick === "1") {
      prob = pred.probH;
      odds = pred.oddsH || null;
      fairOdds = pred.fairOddsH;
      edge = pred.edgeH;
    } else if (pick === "X") {
      prob = pred.probD;
      odds = pred.oddsD || null;
      fairOdds = pred.fairOddsD;
      edge = pred.edgeD;
    } else if (pick === "2") {
      prob = pred.probA;
      odds = pred.oddsA || null;
      fairOdds = pred.fairOddsA;
      edge = pred.edgeA;
    } else if (pick === "BTTS") {
      prob = item.bttsPct != null ? item.bttsPct : 50;
      odds = fix.btts && fix.btts.yes > 1 ? fix.btts.yes : null;
      fairOdds =
        pred.fairOddsBttsYes || (prob > 0 ? +(100 / prob).toFixed(2) : null);
      edge = pred.edgeBttsYes != null ? pred.edgeBttsYes : null;
    } else if (pick === "HT05") {
      prob = item.htGoalPct != null ? item.htGoalPct : 50;
      fairOdds = prob > 0 ? +(100 / prob).toFixed(2) : null;
    } else if (pick === "HTO15") {
      prob = item.htO15Pct != null ? item.htO15Pct : 35;
      fairOdds = prob > 0 ? +(100 / prob).toFixed(2) : null;
    } else if (pick === "C10") {
      prob = item.c10Pct != null ? item.c10Pct : 50;
      fairOdds = prob > 0 ? +(100 / prob).toFixed(2) : null;
    } else if (pick === "O25") {
      prob = pred.probO25 != null ? pred.probO25 : 54;
      odds = fix.ou && fix.ou.o25 > 1 ? fix.ou.o25 : null;
      fairOdds =
        pred.fairOddsO25 || (prob > 0 ? +(100 / prob).toFixed(2) : null);
      edge = pred.edgeO25 != null ? pred.edgeO25 : null;
    } else if (pick === "U25") {
      prob = pred.probU25 != null ? pred.probU25 : 46;
      odds = fix.ou && fix.ou.u25 > 1 ? fix.ou.u25 : null;
      fairOdds =
        pred.fairOddsU25 || (prob > 0 ? +(100 / prob).toFixed(2) : null);
      edge = pred.edgeU25 != null ? pred.edgeU25 : null;
    } else if (pick === "1X") {
      prob = pred.prob1X != null ? pred.prob1X : 68;
      fairOdds =
        pred.fairOdds1X || (prob > 0 ? +(100 / prob).toFixed(2) : null);
    } else if (pick === "X2") {
      prob = pred.probX2 != null ? pred.probX2 : 55;
      fairOdds =
        pred.fairOddsX2 || (prob > 0 ? +(100 / prob).toFixed(2) : null);
    } else if (pick === "DNB1") {
      prob = pred.probDnbH != null ? pred.probDnbH : 55;
      fairOdds =
        pred.fairOddsDnbH || (prob > 0 ? +(100 / prob).toFixed(2) : null);
    } else if (pick === "DNB2") {
      prob = pred.probDnbA != null ? pred.probDnbA : 45;
      fairOdds =
        pred.fairOddsDnbA || (prob > 0 ? +(100 / prob).toFixed(2) : null);
    }

    return {
      matchId: item.matchId,
      home: fix.home,
      away: fix.away,
      league: fix.league,
      date: fix.date || "",
      time: fix.time || "",
      pick: pick,
      prob: prob,
      odds: odds,
      fairOdds: fairOdds,
      edge: edge,
      isCup: Boolean(item.isCup),
    };
  }

  function loadCouponSlip() {
    try {
      var stored = localStorage.getItem("footystats_coupon_slip");
      if (stored) {
        COUPON_SLIP = JSON.parse(stored) || [];
      }
      var storedStake = localStorage.getItem("footystats_coupon_stake");
      if (storedStake) {
        var parsedStake = parseFloat(storedStake);
        if (!isNaN(parsedStake) && parsedStake > 0) couponStake = parsedStake;
      }
    } catch (e) {
      COUPON_SLIP = [];
    }
    updateCouponBadge();
  }

  function saveCouponSlip() {
    try {
      localStorage.setItem(
        "footystats_coupon_slip",
        JSON.stringify(COUPON_SLIP),
      );
      localStorage.setItem("footystats_coupon_stake", couponStake.toString());
    } catch (e) {}
    updateCouponBadge();
  }

  function updateCouponBadge() {
    var count = COUPON_SLIP.length;
    [
      "coupon-count-badge",
      "mobile-nav-coupon-badge",
      "mobile-nav-trigger-badge",
    ].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.textContent = count;
      el.hidden = count === 0;
    });
  }

  function getCouponLeg(matchId) {
    for (var i = 0; i < COUPON_SLIP.length; i++) {
      if (COUPON_SLIP[i].matchId === matchId) return COUPON_SLIP[i];
    }
    return null;
  }

  function updateCouponMatchCard(matchId) {
    var cur = getCouponLeg(matchId);

    // 1. Standard Coupon Outcome Buttons
    var outcomeBtns = document.querySelectorAll(
      '.coupon-outcome-btn[data-mid="' + CSS.escape(matchId) + '"]',
    );
    outcomeBtns.forEach(function (btn) {
      var pick = btn.getAttribute("data-pick");
      if (cur && cur.pick === pick) {
        btn.classList.add("active");
      } else {
        btn.classList.remove("active");
      }
    });

    var matchCards = document.querySelectorAll(
      '.coupon-card[data-match-id="' + CSS.escape(matchId) + '"]',
    );
    if (matchCards.length > 0) {
      matchCards.forEach(function (card) {
        if (cur) card.classList.add("has-selected");
        else card.classList.remove("has-selected");
      });
    } else {
      outcomeBtns.forEach(function (btn) {
        var card = btn.closest(".coupon-card");
        if (card) {
          if (cur) card.classList.add("has-selected");
          else card.classList.remove("has-selected");
        }
      });
    }

    // 2. Standout / Hot Pick Cards & Buttons
    var hotPickBtns = document.querySelectorAll(
      '.hot-pick-btn[data-mid="' +
        CSS.escape(matchId) +
        '"], .standout-pick-btn[data-mid="' +
        CSS.escape(matchId) +
        '"]',
    );
    hotPickBtns.forEach(function (btn) {
      var pick = btn.getAttribute("data-pick");
      var isSelected = cur && cur.pick === pick;
      var card = btn.closest(".standout-pick-card, .hot-pick-card");

      if (isSelected) {
        btn.classList.add("active");
        btn.setAttribute("aria-pressed", "true");
        btn.innerHTML = "&#10003; In Overview";
        if (card) card.classList.add("has-selected");
      } else {
        btn.classList.remove("active");
        btn.setAttribute("aria-pressed", "false");
        var odds = btn.getAttribute("data-odds");
        var fair = btn.getAttribute("data-fair");
        var effNum = odds && odds !== "" ? parseFloat(odds) : parseFloat(fair);
        var eff =
          effNum && !isNaN(effNum) ? decimalToFractional(effNum) : fair || "—";
        btn.innerHTML = "+ Add to Overview @ " + eff;
        if (card) card.classList.remove("has-selected");
      }
    });

    // 3. Picker Dialog buttons (if open)
    var pickerBtns = document.querySelectorAll(
      '.coupon-picker-pick-btn[data-mid="' + CSS.escape(matchId) + '"]',
    );
    pickerBtns.forEach(function (btn) {
      var pick = btn.getAttribute("data-pick");
      var isSelected = cur && cur.pick === pick;
      btn.classList.toggle("active", Boolean(isSelected));
      btn.setAttribute("aria-pressed", isSelected ? "true" : "false");
      var row = btn.closest(".coupon-picker-row");
      if (row) row.classList.toggle("is-selected", Boolean(cur));
    });
  }

  function computeCouponAccumulator() {
    var accProb = 1.0;
    var combinedFairOdds = 1.0;
    var combinedMktOdds = 1.0;
    var hasMarketOdds = false;
    var weakestLeg = null;

    for (var i = 0; i < COUPON_SLIP.length; i++) {
      var leg = COUPON_SLIP[i];
      var legProb = Number(leg.prob) || 50;
      var pFraction = Math.max(0.01, Math.min(0.99, legProb / 100));
      accProb *= pFraction;

      var fo = parseFloat(leg.fairOdds) || 1 / pFraction;
      combinedFairOdds *= fo;

      if (leg.odds && parseFloat(leg.odds) > 1) {
        combinedMktOdds *= parseFloat(leg.odds);
        hasMarketOdds = true;
      } else {
        combinedMktOdds *= fo;
      }

      if (!weakestLeg || legProb < (Number(weakestLeg.prob) || 50)) {
        weakestLeg = leg;
      }
    }

    if (COUPON_SLIP.length === 0) {
      accProb = 0;
      combinedFairOdds = 0;
      combinedMktOdds = 0;
      weakestLeg = null;
    }

    var accProbPct = accProb * 100;
    var formattedProbPct =
      accProbPct >= 10 ? accProbPct.toFixed(1) : accProbPct.toFixed(2);
    if (COUPON_SLIP.length === 0) formattedProbPct = "0.0";

    var displayFairOdds =
      combinedFairOdds > 0 ? decimalToFractional(combinedFairOdds) : "—";
    var displayMktOdds =
      combinedMktOdds > 0 ? decimalToFractional(combinedMktOdds) : "—";
    var effectiveCombined =
      combinedMktOdds > 0 ? combinedMktOdds : combinedFairOdds;
    var potentialReturn = (couponStake * effectiveCombined).toFixed(2);
    var potentialProfit = (parseFloat(potentialReturn) - couponStake).toFixed(
      2,
    );
    if (COUPON_SLIP.length === 0) {
      potentialReturn = "0.00";
      potentialProfit = "0.00";
    }

    var portfolioEvPct =
      COUPON_SLIP.length > 0 && hasMarketOdds && combinedMktOdds > 0
        ? Math.round((accProb * combinedMktOdds - 1) * 1000) / 10
        : null;

    var probWithoutWeakest = null;
    if (COUPON_SLIP.length >= 2 && weakestLeg) {
      var wp = Math.max(0.01, (Number(weakestLeg.prob) || 50) / 100);
      probWithoutWeakest = Math.min(99.9, (accProb / wp) * 100);
    }

    var meterColor = "var(--neon-green)";
    var riskTier = "High Confidence";
    var riskTone = "strong";
    if (COUPON_SLIP.length === 0) {
      riskTier = "No Selections";
      riskTone = "neutral";
    } else if (accProbPct < 10) {
      meterColor = "var(--neon-red)";
      riskTier = "Longshot";
      riskTone = "high-risk";
    } else if (accProbPct < 25) {
      meterColor = "var(--neon-orange)";
      riskTier = "Speculative";
      riskTone = "speculative";
    } else if (accProbPct < 45) {
      meterColor = "var(--neon-yellow)";
      riskTier = "Balanced";
      riskTone = "balanced";
    } else if (accProbPct < 65) {
      meterColor = "var(--neon-blue)";
      riskTier = "Solid";
      riskTone = "solid";
    }

    return {
      accProb: accProb,
      accProbPct: accProbPct,
      formattedProbPct: formattedProbPct,
      combinedFairOdds: combinedFairOdds,
      combinedMktOdds: combinedMktOdds,
      hasMarketOdds: hasMarketOdds,
      portfolioEvPct: portfolioEvPct,
      displayFairOdds: displayFairOdds,
      displayMktOdds: displayMktOdds,
      potentialReturn: potentialReturn,
      potentialProfit: potentialProfit,
      meterColor: meterColor,
      riskTier: riskTier,
      riskTone: riskTone,
      weakestLeg: COUPON_SLIP.length >= 2 ? weakestLeg : null,
      probWithoutWeakest: probWithoutWeakest,
    };
  }

  function updateCouponSlipView() {
    var metrics = computeCouponAccumulator();

    var overviewHost = document.getElementById("coupon-overview-section");
    if (overviewHost) {
      overviewHost.classList.toggle("has-selections", COUPON_SLIP.length > 0);
      overviewHost.innerHTML = renderCouponOverviewInnerHtml(
        getCouponFeedCache(),
        metrics,
      );
    }

    var zoneDivider = document.getElementById("coupon-zone-divider");
    if (zoneDivider) {
      zoneDivider.hidden = COUPON_SLIP.length === 0;
    }

    var pickerCountEl = document.getElementById("coupon-picker-count");
    if (pickerCountEl) {
      pickerCountEl.textContent =
        COUPON_SLIP.length === 1
          ? "1 fixture selected"
          : COUPON_SLIP.length + " fixtures selected";
    }

    var slipChip = document.getElementById("coupon-stats-in-slip");
    if (slipChip) {
      var valEl = slipChip.querySelector(".stat-kpi-val");
      var metaEl = slipChip.querySelector(".stat-kpi-meta");
      if (valEl) valEl.textContent = String(COUPON_SLIP.length);
      if (metaEl) {
        metaEl.textContent =
          COUPON_SLIP.length === 0
            ? "Add fixtures below"
            : COUPON_SLIP.length === 1
              ? "Single selection"
              : COUPON_SLIP.length + "-fold accumulator";
      }
    }

    var probChip = document.getElementById("coupon-stats-win-prob");
    if (probChip) {
      var pValEl = probChip.querySelector(".stat-kpi-val");
      var pMetaEl = probChip.querySelector(".stat-kpi-meta");
      if (pValEl) {
        pValEl.textContent =
          COUPON_SLIP.length > 0 ? metrics.formattedProbPct + "%" : "—";
      }
      if (pMetaEl) pMetaEl.textContent = metrics.riskTier;
    }

    var oddsChip = document.getElementById("coupon-stats-odds");
    if (oddsChip) {
      var oValEl = oddsChip.querySelector(".stat-kpi-val");
      var oMetaEl = oddsChip.querySelector(".stat-kpi-meta");
      if (oValEl) {
        oValEl.textContent =
          COUPON_SLIP.length > 0
            ? metrics.displayMktOdds !== "—"
              ? metrics.displayMktOdds
              : metrics.displayFairOdds
            : "—";
      }
      if (oMetaEl) {
        oMetaEl.textContent =
          COUPON_SLIP.length === 0
            ? "Combined market / fair"
            : metrics.portfolioEvPct != null
              ? (metrics.portfolioEvPct >= 0 ? "+" : "") +
                metrics.portfolioEvPct.toFixed(1) +
                "% Model EV"
              : "Fair " + metrics.displayFairOdds;
      }
    }

    updateCouponBadge();
  }

  function toggleCouponLeg(leg) {
    var existingIdx = -1;
    for (var i = 0; i < COUPON_SLIP.length; i++) {
      if (COUPON_SLIP[i].matchId === leg.matchId) {
        existingIdx = i;
        break;
      }
    }

    if (existingIdx !== -1) {
      if (COUPON_SLIP[existingIdx].pick === leg.pick) {
        COUPON_SLIP.splice(existingIdx, 1);
      } else {
        COUPON_SLIP[existingIdx] = leg;
      }
    } else {
      COUPON_SLIP.push(leg);
    }

    saveCouponSlip();

    if (activeTab === "coupon") {
      updateCouponMatchCard(leg.matchId);
      updateCouponSlipView();
    } else if (activeTab === "fixtures" || activeTab === "cups") {
      updateFixtureCouponChips(leg.matchId);
    }
  }

  function removeCouponLeg(matchId) {
    COUPON_SLIP = COUPON_SLIP.filter(function (l) {
      return l.matchId !== matchId;
    });
    saveCouponSlip();
    if (activeTab === "coupon") {
      updateCouponMatchCard(matchId);
      updateCouponSlipView();
    } else if (activeTab === "fixtures" || activeTab === "cups") {
      updateFixtureCouponChips(matchId);
    }
  }

  function clearCouponSlip() {
    COUPON_SLIP = [];
    saveCouponSlip();
    if (activeTab === "coupon") {
      document
        .querySelectorAll(".coupon-outcome-btn.active")
        .forEach(function (el) {
          el.classList.remove("active");
        });
      document
        .querySelectorAll(".coupon-card.has-selected")
        .forEach(function (el) {
          el.classList.remove("has-selected");
        });
      document
        .querySelectorAll(".hot-pick-btn, .standout-pick-btn")
        .forEach(function (btn) {
          btn.classList.remove("active");
          btn.setAttribute("aria-pressed", "false");
          var odds = btn.getAttribute("data-odds");
          var fair = btn.getAttribute("data-fair");
          var effNum =
            odds && odds !== "" ? parseFloat(odds) : parseFloat(fair);
          var eff =
            effNum && !isNaN(effNum)
              ? decimalToFractional(effNum)
              : fair || "—";
          btn.innerHTML = "+ Add to Overview @ " + eff;
        });
      document
        .querySelectorAll(
          ".hot-pick-card.has-selected, .standout-pick-card.has-selected",
        )
        .forEach(function (el) {
          el.classList.remove("has-selected");
        });
      document
        .querySelectorAll(".coupon-picker-pick-btn.active")
        .forEach(function (btn) {
          btn.classList.remove("active");
          btn.setAttribute("aria-pressed", "false");
        });
      document
        .querySelectorAll(".coupon-picker-row.is-selected")
        .forEach(function (row) {
          row.classList.remove("is-selected");
        });
      updateCouponSlipView();
    } else if (activeTab === "fixtures" || activeTab === "cups") {
      document
        .querySelectorAll(".fixture-coupon-chip.active")
        .forEach(function (el) {
          el.classList.remove("active");
        });
    }
  }

  function updateFixtureCouponChips(matchId) {
    var containers = document.querySelectorAll(
      '[data-fixture-id="' + CSS.escape(matchId) + '"]',
    );
    if (!containers.length) return;
    var cur = getCouponLeg(matchId);
    containers.forEach(function (container) {
      container
        .querySelectorAll(".fixture-coupon-chip")
        .forEach(function (btn) {
          var p = btn.getAttribute("data-pick");
          if (cur && cur.pick === p) {
            btn.classList.add("active");
          } else {
            btn.classList.remove("active");
          }
        });
    });
  }

  function copyCouponSummary(btn) {
    if (COUPON_SLIP.length === 0) return;
    var text = "=== FOOTYSTATS ACCUMULATOR ===\n";
    var accProb = 1.0;
    var combinedOdds = 1.0;
    COUPON_SLIP.forEach(function (leg, i) {
      var pickStr = getCouponPickMeta(leg).full;
      var effOdds = decimalToFractional(leg.odds ? leg.odds : leg.fairOdds);
      text +=
        i + 1 + ". " + leg.home + " vs " + leg.away + " (" + leg.league + ")\n";
      text +=
        "   Pick: " +
        pickStr +
        " | Win Prob: " +
        leg.prob +
        "% | Odds: " +
        effOdds +
        "\n";
      accProb *= leg.prob / 100;
      combinedOdds *= leg.odds || parseFloat(leg.fairOdds) || 2.0;
    });
    var probPct = (accProb * 100).toFixed(1);
    var combOddsStr = decimalToFractional(combinedOdds);
    var retStr = (couponStake * combinedOdds).toFixed(2);
    text += "\nAccumulator (" + COUPON_SLIP.length + " Fold):\n";
    text += "Overall Win Probability: " + probPct + "%\n";
    text += "Combined Odds: " + combOddsStr + "\n";
    text +=
      "Stake: £" + couponStake + " -> Potential Return: £" + retStr + "\n";
    text += "Generated via FootyStats Predictive Model";

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        var orig = btn.innerHTML;
        btn.innerHTML = "&#10003; Copied to Clipboard!";
        setTimeout(function () {
          btn.innerHTML = orig;
        }, 2000);
      });
    } else {
      var ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      var orig2 = btn.innerHTML;
      btn.innerHTML = "&#10003; Copied to Clipboard!";
      setTimeout(function () {
        btn.innerHTML = orig2;
      }, 2000);
    }
  }

  // Build deduplicated base league list preserving order
  const BASE_LEAGUES = [];
  const blSet = new Set();
  D.l.forEach((lg) => {
    const bl = baseLeague(lg);
    if (!blSet.has(bl)) {
      blSet.add(bl);
      BASE_LEAGUES.push(bl);
    }
  });

  // ── Mobile Navigation Peek / Scroll Discovery ──────────────────
  function initMobileNavPeek() {
    try {
      // 1. Skip if user has already experienced the peek animation
      if (localStorage.getItem("footystats_nav_peek_seen")) return;

      // 2. Skip if user prefers reduced motion
      if (
        window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        return;
      }

      const $tabBar = document.querySelector(".tab-bar");
      if (!$tabBar) return;

      // 3. Wait for initial DOM layout to settle, then verify horizontal overflow
      setTimeout(() => {
        // Only run on mobile/narrow viewports where the nav bar actually overflows
        if ($tabBar.scrollWidth <= $tabBar.clientWidth + 12) return;

        let aborted = false;
        const markSeenAndCleanup = () => {
          aborted = true;
          try {
            localStorage.setItem("footystats_nav_peek_seen", "1");
          } catch (_) {}
          $tabBar.classList.remove("is-peeking");
          $tabBar.removeEventListener("pointerdown", markSeenAndCleanup);
          $tabBar.removeEventListener("touchstart", markSeenAndCleanup);
        };

        // If user interacts with the tabs before/during peek, abort immediately
        $tabBar.addEventListener("pointerdown", markSeenAndCleanup, {
          once: true,
          passive: true,
        });
        $tabBar.addEventListener("touchstart", markSeenAndCleanup, {
          once: true,
          passive: true,
        });

        // Add visual peek class
        $tabBar.classList.add("is-peeking");

        // Step 1: Smoothly nudge to the right (~130px) to reveal hidden tabs
        $tabBar.scrollTo({ left: 130, behavior: "smooth" });

        // Step 2: Pause briefly so the user sees Upcoming Fixtures & Results, then glide back
        setTimeout(() => {
          if (aborted) return;
          $tabBar.scrollTo({ left: 0, behavior: "smooth" });

          // Cleanup and mark as seen
          setTimeout(() => {
            markSeenAndCleanup();
          }, 500);
        }, 550);
      }, 700);
    } catch (_) {
      // Graceful fallback if localStorage is restricted
    }
  }

  const CUP_COMP_META = {
    "Champions League": {
      group: "europe",
      shortCode: "UCL",
      tone: "ucl",
      order: 1,
    },
    "Europa League": {
      group: "europe",
      shortCode: "UEL",
      tone: "uel",
      order: 2,
    },
    "Conference League": {
      group: "europe",
      shortCode: "UECL",
      tone: "uecl",
      order: 3,
    },
    "FA Cup": {
      group: "domestic",
      shortCode: "FAC",
      tone: "domestic",
      order: 10,
    },
    "Carabao Cup": {
      group: "domestic",
      shortCode: "EFL",
      tone: "domestic",
      order: 11,
    },
    "Copa del Rey": {
      group: "domestic",
      shortCode: "CDR",
      tone: "domestic",
      order: 12,
    },
    "Coppa Italia": {
      group: "domestic",
      shortCode: "CIT",
      tone: "domestic",
      order: 13,
    },
    "DFB Pokal": {
      group: "domestic",
      shortCode: "DFB",
      tone: "domestic",
      order: 14,
    },
    "Coupe de France": {
      group: "domestic",
      shortCode: "CDF",
      tone: "domestic",
      order: 15,
    },
    "Taça de Portugal": {
      group: "domestic",
      shortCode: "TDP",
      tone: "domestic",
      order: 16,
    },
    "Taça da Liga": {
      group: "domestic",
      shortCode: "TDL",
      tone: "domestic",
      order: 17,
    },
    "Ziraat Turkiye Kupasi": {
      group: "domestic",
      shortCode: "ZTK",
      tone: "domestic",
      order: 18,
    },
  };

  function getCupCompMeta(name) {
    const preset = CUP_COMP_META[name] || null;
    const feedMeta =
      C && C.competition_meta && C.competition_meta[name]
        ? C.competition_meta[name]
        : null;
    const group =
      (feedMeta && feedMeta.group) || (preset && preset.group) || "domestic";
    const shortCode =
      (feedMeta && feedMeta.short_code) || (preset && preset.shortCode) || "";
    const tone =
      preset && preset.tone
        ? preset.tone
        : group === "europe"
          ? "ucl"
          : "domestic";
    const listIdx =
      C && Array.isArray(C.competitions) ? C.competitions.indexOf(name) : -1;
    const order =
      listIdx >= 0
        ? listIdx
        : preset
          ? preset.order
          : group === "europe"
            ? 9
            : 99;
    return { group, shortCode, tone, order };
  }

  function buildLeagueOptionInnerHtml(name, isAllOpt) {
    if (isAllOpt) {
      return (
        '<svg class="league-opt-crest league-opt-globe" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<circle cx="12" cy="12" r="9.5"></circle>' +
        '<path d="M2.5 12h19M12 2.5a14 14 0 0 1 0 19M12 2.5a14 14 0 0 0 0 19"></path>' +
        "</svg>" +
        '<span class="league-opt-name">' +
        esc(name) +
        "</span>"
      );
    }
    const base = String(name || "")
      .replace(/\s+\d{2}\/\d{2}$/, "")
      .trim();
    const logoUrl =
      typeof LEAGUE_LOGOS !== "undefined" && LEAGUE_LOGOS
        ? LEAGUE_LOGOS[base]
        : null;
    const iconHtml = logoUrl
      ? `<img class="league-opt-crest" src="${esc(logoUrl)}" alt="" width="18" height="18" decoding="async" aria-hidden="true" onerror="this.style.visibility='hidden'">`
      : '<svg class="league-opt-crest league-opt-globe" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle></svg>';
    return iconHtml + '<span class="league-opt-name">' + esc(name) + "</span>";
  }

  function syncLeagueDropdown(forCups) {
    const wantCups = Boolean(forCups);
    if ($lg.options.length > 1 && cupLeagueOptionsActive === wantCups) return;
    cupLeagueOptionsActive = wantCups;
    const list = wantCups
      ? C && Array.isArray(C.competitions)
        ? C.competitions
        : []
      : BASE_LEAGUES;

    let html =
      '<button type="button"><selectedcontent></selectedcontent></button>' +
      '<option value="">' +
      buildLeagueOptionInnerHtml(
        wantCups ? "All Cup Competitions" : "All Leagues",
        true,
      ) +
      "</option>";

    if (wantCups) {
      const euro = [];
      const dom = [];
      list.forEach((name) => {
        const meta = getCupCompMeta(name);
        (meta.group === "europe" ? euro : dom).push({
          name,
          order: meta.order,
        });
      });
      euro.sort((a, b) => a.order - b.order);
      dom.sort((a, b) => a.order - b.order);
      if (euro.length) {
        html +=
          '<optgroup label="European Competitions">' +
          euro
            .map(
              (x) =>
                `<option value="${esc(x.name)}">${buildLeagueOptionInnerHtml(x.name, false)}</option>`,
            )
            .join("") +
          "</optgroup>";
      }
      if (dom.length) {
        html +=
          '<optgroup label="Domestic Cups">' +
          dom
            .map(
              (x) =>
                `<option value="${esc(x.name)}">${buildLeagueOptionInnerHtml(x.name, false)}</option>`,
            )
            .join("") +
          "</optgroup>";
      }
    } else {
      // Group domestic leagues by country (ordered by countryRank, then division tier/rank)
      const byCountry = new Map();
      list.forEach((name) => {
        const meta = getFixtureLeagueMeta(name);
        const key = meta.country || "Other";
        if (!byCountry.has(key)) {
          byCountry.set(key, {
            country: key,
            countryRank: meta.countryRank != null ? meta.countryRank : 99,
            leagues: [],
          });
        }
        byCountry.get(key).leagues.push({
          name,
          tier: meta.tier != null ? meta.tier : 99,
          rank: meta.rank != null ? meta.rank : 99,
        });
      });
      const sortedGroups = Array.from(byCountry.values()).sort(
        (a, b) =>
          a.countryRank - b.countryRank || a.country.localeCompare(b.country),
      );
      sortedGroups.forEach((grp) => {
        grp.leagues.sort(
          (a, b) =>
            a.tier - b.tier || a.rank - b.rank || a.name.localeCompare(b.name),
        );
        html +=
          `<optgroup label="${esc(grp.country)}">` +
          grp.leagues
            .map(
              (x) =>
                `<option value="${esc(x.name)}">${buildLeagueOptionInnerHtml(x.name, false)}</option>`,
            )
            .join("") +
          "</optgroup>";
      });
    }

    $lg.innerHTML = html;
    const lbl = document.querySelector('label[for="filter-league"]');
    if (lbl) lbl.textContent = wantCups ? "Cup Competition" : "League";
  }

  // ── Welcome / First-Visit Briefing Dialog ────────────────────
  const FootyWelcome = (function () {
    const SEEN_KEY = "footystats_welcome_seen";
    let initialized = false;
    let deferredPeek = false;
    let lastTrigger = null;

    function hasSeen() {
      try {
        return localStorage.getItem(SEEN_KEY) === "1";
      } catch (_) {
        return false;
      }
    }

    function markSeen() {
      try {
        localStorage.setItem(SEEN_KEY, "1");
      } catch (_) {}
    }

    function populateTelemetry() {
      const fm =
        typeof FOOTYMODEL !== "undefined" && FOOTYMODEL ? FOOTYMODEL : null;
      const nTrain =
        fm && typeof fm.nTrain === "number"
          ? fm.nTrain
          : D && Array.isArray(D.m)
            ? D.m.length
            : null;
      const nLeagues =
        fm && fm.leagues
          ? Object.keys(fm.leagues).length
          : Array.isArray(BASE_LEAGUES)
            ? BASE_LEAGUES.length
            : null;
      const nUpLeague =
        fm && typeof fm.nUpcoming === "number"
          ? fm.nUpcoming
          : F && Array.isArray(F.fixtures)
            ? F.fixtures.length
            : 0;
      const nUpCups =
        fm && typeof fm.nUpcomingCups === "number"
          ? fm.nUpcomingCups
          : C && Array.isArray(C.fixtures)
            ? C.fixtures.length
            : 0;
      const nUpcoming = nUpLeague + nUpCups;
      const gen = fm && fm.generation != null ? fm.generation : null;

      const elMatches = $("welcome-stat-matches");
      const elLeagues = $("welcome-stat-leagues");
      const elUpcoming = $("welcome-stat-upcoming");
      const elGen = $("welcome-stat-gen");
      const elPill = $("welcome-model-pill");

      if (elMatches && nTrain != null) {
        elMatches.textContent = nTrain.toLocaleString("en-GB");
      }
      if (elLeagues && nLeagues != null) {
        elLeagues.textContent = String(nLeagues);
      }
      if (elUpcoming && nUpcoming > 0) {
        elUpcoming.textContent = nUpcoming.toLocaleString("en-GB");
      }
      if (elGen && gen != null) {
        elGen.textContent = "GEN #" + gen;
      }
      if (elPill && gen != null) {
        elPill.textContent =
          "GEN #" +
          gen +
          (fm && fm.oddsIndependent
            ? " · ODDS-INDEPENDENT"
            : " · SELF-LEARNING");
      }
    }

    function open(triggerEl) {
      const dlg = $("welcome-dialog");
      if (!dlg || typeof dlg.showModal !== "function") return false;
      lastTrigger = triggerEl || null;
      populateTelemetry();
      FootyDialogs.enhanceModal(dlg);
      FootyDialogs.open(dlg, { modal: true });
      return true;
    }

    function close() {
      const dlg = $("welcome-dialog");
      if (dlg) FootyDialogs.close(dlg);
    }

    function init() {
      if (initialized) return false;
      initialized = true;

      const dlg = $("welcome-dialog");
      const openBtn = $("btn-open-welcome");
      const closeBtn = $("welcome-close-btn");
      const enterBtn = $("welcome-enter-btn");

      if (openBtn) openBtn.addEventListener("click", () => open(openBtn));
      if (closeBtn) closeBtn.addEventListener("click", close);
      if (enterBtn) enterBtn.addEventListener("click", close);

      if (!dlg) return false;

      dlg.addEventListener("close", () => {
        markSeen();
        if (deferredPeek) {
          deferredPeek = false;
          initMobileNavPeek();
        }
        if (lastTrigger && typeof lastTrigger.focus === "function") {
          try {
            lastTrigger.focus();
          } catch (_) {}
        }
        lastTrigger = null;
      });

      populateTelemetry();

      if (!hasSeen() && typeof dlg.showModal === "function") {
        deferredPeek = true;
        return open(null);
      }
      return false;
    }

    return { init, open, close };
  })();

  // ── Mobile Slim Auto-Hide Bar & Native Bottom Navigation Sheet ──
  const FootyMobileNav = (function () {
    const TAB_META = {
      fixtures: { short: "Fixtures", full: "Upcoming Fixtures" },
      cups: { short: "Cups", full: "Cup Fixtures" },
      results: { short: "Results", full: "Results" },
      wins: { short: "Wins 2+", full: "Wins 2+ Goals" },
      corners: { short: "Corners", full: "10+ Corners" },
      custom: { short: "Custom", full: "Custom" },
      coupon: { short: "Hot Picks", full: "Hot Picks" },
    };

    let initialized = false;
    let handoffToWelcome = false;
    let openedByKeyboard = false;
    let headerHidden = false;

    function getHeader() {
      return document.querySelector(".site-header");
    }

    function isMobileViewport() {
      return Boolean(
        window.matchMedia && window.matchMedia("(max-width: 768px)").matches,
      );
    }

    function hasKeyboardFocusInHeader(header) {
      const active = document.activeElement;
      if (!active || !header.contains(active)) return false;
      if (typeof active.matches === "function") {
        try {
          return active.matches(":focus-visible");
        } catch (_) {}
      }
      return true;
    }

    function setHeaderHidden(hidden) {
      const header = getHeader();
      if (!header) return;
      const dlg = $("mobile-nav-dialog");
      const shouldHide =
        Boolean(hidden) &&
        isMobileViewport() &&
        !(dlg && FootyDialogs.isOpen(dlg)) &&
        !hasKeyboardFocusInHeader(header) &&
        typeof window.getComputedStyle === "function" &&
        window.getComputedStyle(header).position === "sticky";
      if (
        shouldHide &&
        document.activeElement &&
        header.contains(document.activeElement) &&
        typeof document.activeElement.blur === "function"
      ) {
        try {
          document.activeElement.blur();
        } catch (_) {}
      }
      if (shouldHide === headerHidden) return;
      headerHidden = shouldHide;
      header.classList.toggle("is-nav-hidden", shouldHide);
    }

    function syncActiveTab(tabKey) {
      const meta = TAB_META[tabKey] || { short: "Menu", full: "Navigation" };
      const labelEl = $("mobile-nav-current-label");
      const triggerBtn = $("btn-mobile-nav");
      if (labelEl) labelEl.textContent = meta.short;
      if (triggerBtn) {
        triggerBtn.setAttribute(
          "aria-label",
          "Open navigation menu — current section: " + meta.full,
        );
      }
      document
        .querySelectorAll(".mobile-nav-item[data-tab]")
        .forEach((item) => {
          const isActive = item.dataset.tab === tabKey;
          item.classList.toggle("active", isActive);
          item.setAttribute("aria-current", isActive ? "page" : "false");
        });
    }

    function open(fromKeyboard) {
      const dlg = $("mobile-nav-dialog");
      const triggerBtn = $("btn-mobile-nav");
      if (!dlg || typeof dlg.showModal !== "function") return false;
      handoffToWelcome = false;
      openedByKeyboard = Boolean(fromKeyboard);
      setHeaderHidden(false);
      syncActiveTab(activeTab);
      FootyDialogs.enhanceModal(dlg);
      FootyDialogs.open(dlg, { modal: true });
      if (triggerBtn) triggerBtn.setAttribute("aria-expanded", "true");
      if (openedByKeyboard) {
        const activeItem =
          dlg.querySelector(".mobile-nav-item.active") ||
          $("mobile-nav-close-btn");
        if (activeItem && typeof activeItem.focus === "function") {
          try {
            activeItem.focus();
          } catch (_) {}
        }
      }
      return true;
    }

    function close() {
      const dlg = $("mobile-nav-dialog");
      if (!dlg) return Promise.resolve();
      return Promise.resolve(FootyDialogs.close(dlg));
    }

    function initScrollAutoHide() {
      let lastY = Math.max(0, window.scrollY || window.pageYOffset || 0);
      let anchorY = lastY;
      let lastDir = 0; // 1 = down, -1 = up
      let rafId = 0;

      const onFrame = () => {
        rafId = 0;
        if (!isMobileViewport()) {
          setHeaderHidden(false);
          return;
        }
        const y = Math.max(0, window.scrollY || window.pageYOffset || 0);
        if (y <= 56) {
          setHeaderHidden(false);
          lastY = y;
          anchorY = y;
          lastDir = 0;
          return;
        }
        const delta = y - lastY;
        if (Math.abs(delta) < 2) return;

        if (delta > 0) {
          if (lastDir !== 1) {
            anchorY = lastY;
            lastDir = 1;
          }
          if (y > 72 && y - anchorY >= 18) {
            setHeaderHidden(true);
          }
        } else {
          if (lastDir !== -1) {
            anchorY = lastY;
            lastDir = -1;
          }
          if (anchorY - y >= 10) {
            setHeaderHidden(false);
          }
        }
        lastY = y;
      };

      window.addEventListener(
        "scroll",
        () => {
          if (rafId) return;
          if (typeof window.requestAnimationFrame === "function") {
            rafId = window.requestAnimationFrame(onFrame);
          } else {
            onFrame();
          }
        },
        { passive: true },
      );

      if (window.matchMedia) {
        const mq = window.matchMedia("(max-width: 768px)");
        const onViewportChange = () => {
          if (!mq.matches) {
            setHeaderHidden(false);
            const dlg = $("mobile-nav-dialog");
            if (dlg && FootyDialogs.isOpen(dlg)) {
              close();
            }
          }
        };
        if (typeof mq.addEventListener === "function") {
          mq.addEventListener("change", onViewportChange);
        } else if (typeof mq.addListener === "function") {
          mq.addListener(onViewportChange);
        }
      }
    }

    function init() {
      if (initialized) return;
      initialized = true;

      const triggerBtn = $("btn-mobile-nav");
      const dlg = $("mobile-nav-dialog");
      const closeBtn = $("mobile-nav-close-btn");
      const aboutBtn = $("mobile-btn-open-welcome");

      if (triggerBtn) {
        triggerBtn.addEventListener("click", (e) => {
          if (dlg && FootyDialogs.isOpen(dlg)) {
            close();
          } else {
            const isKeyboard = Boolean(e && e.detail === 0);
            open(isKeyboard);
          }
        });
      }

      if (closeBtn) {
        closeBtn.addEventListener("click", () => close());
      }

      if (dlg) {
        dlg.addEventListener("click", (e) => {
          const item =
            e.target && e.target.closest
              ? e.target.closest(".mobile-nav-item[data-tab]")
              : null;
          if (!item) return;
          const tabKey = item.dataset.tab;
          const isNewTab = tabKey !== activeTab;
          close();
          setHeaderHidden(false);
          try {
            const reduced =
              window.matchMedia &&
              window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            window.scrollTo({
              top: 0,
              behavior: isNewTab || reduced ? "auto" : "smooth",
            });
          } catch (_) {}
          const canonicalBtn = document.querySelector(
            '.tab-btn[data-tab="' + tabKey + '"]',
          );
          if (canonicalBtn && typeof canonicalBtn.click === "function") {
            canonicalBtn.click();
          }
        });

        dlg.addEventListener("close", () => {
          const restoreKeyboardFocus = openedByKeyboard;
          openedByKeyboard = false;
          if (triggerBtn) triggerBtn.setAttribute("aria-expanded", "false");
          if (handoffToWelcome) {
            handoffToWelcome = false;
            FootyWelcome.open(
              restoreKeyboardFocus && triggerBtn ? triggerBtn : null,
            );
            return;
          }
          if (
            restoreKeyboardFocus &&
            triggerBtn &&
            typeof triggerBtn.focus === "function"
          ) {
            try {
              triggerBtn.focus();
            } catch (_) {}
          } else if (
            triggerBtn &&
            document.activeElement === triggerBtn &&
            typeof triggerBtn.blur === "function"
          ) {
            try {
              triggerBtn.blur();
            } catch (_) {}
          }
        });
      }

      if (aboutBtn) {
        aboutBtn.addEventListener("click", () => {
          handoffToWelcome = true;
          close();
        });
      }

      syncActiveTab(activeTab);
      initScrollAutoHide();
    }

    return { init, open, close, syncActiveTab, setHeaderHidden };
  })();

  // ── Init ──────────────────────────────────────────────────────
  (function init() {
    computeTeamStats();
    computeModelRatings();
    computeLeagueStandings2627();
    computeCupForm2627();
    computeWins2PlusStats();
    computeCorners10PlusStats();
    loadCouponSlip();

    // Also include any leagues from upcoming fixtures if not yet in BASE_LEAGUES
    if (F && F.leagues) {
      F.leagues.forEach((flg) => {
        if (!blSet.has(flg)) {
          blSet.add(flg);
          BASE_LEAGUES.push(flg);
        }
      });
    }

    syncLeagueDropdown(activeTab === "cups");

    // Populate datalists (domestic + cup clubs)
    const teamSet = new Set(D.t);
    if (C && Array.isArray(C.fixtures)) {
      C.fixtures.forEach((cf) => {
        if (cf.home) teamSet.add(cf.home);
        if (cf.away) teamSet.add(cf.away);
      });
    }
    const frag = document.createDocumentFragment();
    Array.from(teamSet)
      .sort()
      .forEach((t) => {
        const o = document.createElement("option");
        o.value = t;
        frag.appendChild(o);
      });
    $("dl-teams").appendChild(frag.cloneNode(true));
    $("dl-opps").appendChild(frag);

    FootyTheme.init();
    FootyTextScale.init();
    bindEvents();
    FootyMobileNav.init();
    render();
    if (!FootyWelcome.init()) {
      initMobileNavPeek();
    }
  })();

  // ── Events ────────────────────────────────────────────────────
  function triggerPageSwitchAnimation() {
    if (!$main) return;
    if (
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      $main.classList.remove("page-switch-enter");
      return;
    }
    $main.classList.remove("page-switch-enter");
    void $main.offsetWidth;
    $main.classList.add("page-switch-enter");
  }

  function bindEvents() {
    if ($main) {
      const clearPageSwitchAnim = (e) => {
        if (e.target !== $main) return;
        $main.classList.remove("page-switch-enter");
      };
      $main.addEventListener("animationend", clearPageSwitchAnim);
      $main.addEventListener("animationcancel", clearPageSwitchAnim);
    }

    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const prevTab = activeTab;
        const prevIsCup = activeTab === "cups";
        document.querySelectorAll(".tab-btn").forEach((b) => {
          b.classList.remove("active");
          b.setAttribute("aria-selected", "false");
        });
        btn.classList.add("active");
        btn.setAttribute("aria-selected", "true");
        if ($main && btn.id) $main.setAttribute("aria-labelledby", btn.id);
        activeTab = btn.dataset.tab;
        FootyMobileNav.syncActiveTab(activeTab);
        FootyMobileNav.setHeaderHidden(false);
        const nowIsCup = activeTab === "cups";
        if (prevIsCup !== nowIsCup) {
          fLeague = "";
          $lg.value = "";
          syncLeagueDropdown(nowIsCup);
        }
        try {
          btn.scrollIntoView({
            block: "nearest",
            inline: "nearest",
            container: "nearest",
          });
        } catch (_) {
          btn.scrollIntoView({ block: "nearest", inline: "nearest" });
        }
        render();
        if (prevTab !== activeTab) {
          triggerPageSwitchAnimation();
        }
      });
    });

    let t;
    const deb = () => {
      clearTimeout(t);
      t = setTimeout(() => {
        fTeam = $team.value.trim().toLowerCase();
        fOpp = $opp.value.trim().toLowerCase();
        render();
      }, 200);
    };
    $team.addEventListener("input", deb);
    $opp.addEventListener("input", deb);
    $lg.addEventListener("change", () => {
      fLeague = $lg.value;
      render();
    });

    // Dismiss any open customizable <select> picker when the main page scrolls
    // (scrolling inside the picker list itself does not trigger window scroll;
    // ::picker(select) is a native popover="auto" in Chromium, so a transient auto-popover triggers native light-dismiss)
    let lastSelectScrollY = window.scrollY;
    window.addEventListener(
      "scroll",
      () => {
        const curY = window.scrollY;
        if (Math.abs(curY - lastSelectScrollY) < 4) return;
        lastSelectScrollY = curY;
        let hasOpenSelect = false;
        document.querySelectorAll("select").forEach((sel) => {
          try {
            if (sel.matches(":open")) hasOpenSelect = true;
          } catch (_) {}
        });
        if (!hasOpenSelect) return;
        try {
          const dismissEl = document.createElement("div");
          dismissEl.popover = "auto";
          dismissEl.style.cssText =
            "position:fixed;width:0;height:0;margin:0;padding:0;border:0;opacity:0;pointer-events:none;background:transparent;";
          document.body.appendChild(dismissEl);
          dismissEl.showPopover();
          dismissEl.hidePopover();
          dismissEl.remove();
        } catch (_) {}
      },
      { passive: true },
    );
    $reset.addEventListener("click", () => {
      $team.value = "";
      $opp.value = "";
      $lg.value = "";
      fTeam = "";
      fOpp = "";
      fLeague = "";
      fShowHT00Only = false;
      fHtHome = null;
      fHtAway = null;
      fFtHome = null;
      fFtAway = null;
      fTodayOnly = false;
      fDateWindow = "all";
      fDrawOnly = false;
      analyticsSort = "pct";
      analyticsQualOnly = false;
      $ht00.checked = false;
      $htHomeIn.value = "";
      $htAwayIn.value = "";
      $ftHomeIn.value = "";
      $ftAwayIn.value = "";
      syncHTScoreUI();
      syncFTScoreUI();
      updateFilterCount();
      render();
    });

    // ── Scoreline filter events ──
    const $filterHeader = $("filter-bar-header");
    const toggleFilterBar = () => {
      const collapsed = $filterBar.classList.toggle("collapsed");
      $filterHeader.setAttribute("aria-expanded", String(!collapsed));
    };
    $filterHeader.addEventListener("click", toggleFilterBar);
    $filterHeader.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggleFilterBar();
      }
    });

    $ht00.addEventListener("change", () => {
      fShowHT00Only = $ht00.checked;
      updateFilterCount();
      render();
    });

    function onHTInput() {
      const hv = $htHomeIn.value.trim();
      const av = $htAwayIn.value.trim();
      fHtHome = hv !== "" ? parseInt(hv, 10) : null;
      fHtAway = av !== "" ? parseInt(av, 10) : null;
      syncHTScoreUI();
      updateFilterCount();
      render();
    }
    $htHomeIn.addEventListener("input", onHTInput);
    $htAwayIn.addEventListener("input", onHTInput);

    $clearHt.addEventListener("click", () => {
      fHtHome = null;
      fHtAway = null;
      $htHomeIn.value = "";
      $htAwayIn.value = "";
      syncHTScoreUI();
      updateFilterCount();
      render();
    });

    function onFTInput() {
      const hv = $ftHomeIn.value.trim();
      const av = $ftAwayIn.value.trim();
      fFtHome = hv !== "" ? parseInt(hv, 10) : null;
      fFtAway = av !== "" ? parseInt(av, 10) : null;
      syncFTScoreUI();
      updateFilterCount();
      render();
    }
    $ftHomeIn.addEventListener("input", onFTInput);
    $ftAwayIn.addEventListener("input", onFTInput);

    $clearFt.addEventListener("click", () => {
      fFtHome = null;
      fFtAway = null;
      $ftHomeIn.value = "";
      $ftAwayIn.value = "";
      syncFTScoreUI();
      updateFilterCount();
      render();
    });

    function handleStakeInput(e) {
      if (e.target && e.target.classList.contains("coupon-stake-input")) {
        var val = parseFloat(e.target.value);
        if (!isNaN(val) && val > 0) {
          couponStake = val;
          saveCouponSlip();
          var metrics = computeCouponAccumulator();
          document.querySelectorAll(".coupon-stake-input").forEach((inp) => {
            if (inp !== e.target) inp.value = couponStake;
          });
          document.querySelectorAll(".coupon-payout-amount").forEach((el) => {
            el.textContent = "£" + metrics.potentialReturn;
          });
          document.querySelectorAll(".coupon-profit-amount").forEach((el) => {
            el.textContent = "£" + metrics.potentialProfit;
          });
        }
      }
    }

    $main.addEventListener("input", handleStakeInput);

    // Native Modal Add-Fixture Picker Dialog event delegation & lifecycle
    const $couponPickerDialog = $("coupon-picker-dialog");
    if ($couponPickerDialog) {
      FootyDialogs.enhanceModal($couponPickerDialog);

      const $pickerSearch = $("coupon-picker-search");
      const $pickerLeague = $("coupon-picker-league");
      const $pickerToday = $("coupon-picker-today-btn");

      if ($pickerSearch) {
        $pickerSearch.addEventListener("input", () => {
          couponPickerQuery = $pickerSearch.value.trim().toLowerCase();
          renderCouponPickerList();
        });
      }
      if ($pickerLeague) {
        $pickerLeague.addEventListener("change", () => {
          couponPickerLeague = $pickerLeague.value;
          renderCouponPickerList();
        });
      }
      if ($pickerToday) {
        $pickerToday.addEventListener("click", () => {
          couponPickerTodayOnly = !couponPickerTodayOnly;
          $pickerToday.classList.toggle("active", couponPickerTodayOnly);
          $pickerToday.setAttribute(
            "aria-pressed",
            couponPickerTodayOnly ? "true" : "false",
          );
          populateCouponPickerLeagueOptions(getCouponFeedCache());
          renderCouponPickerList();
        });
      }

      $couponPickerDialog.addEventListener("click", (e) => {
        if (e.target.closest('[data-action="close-coupon-picker"]')) {
          closeCouponPickerDialog();
          return;
        }
        const scopeBtn = e.target.closest("[data-picker-scope]");
        if (scopeBtn) {
          couponPickerScope =
            scopeBtn.getAttribute("data-picker-scope") || "all";
          $couponPickerDialog
            .querySelectorAll("[data-picker-scope]")
            .forEach((b) => {
              const isAct =
                b.getAttribute("data-picker-scope") === couponPickerScope;
              b.classList.toggle("active", isAct);
              b.setAttribute("aria-pressed", isAct ? "true" : "false");
            });
          populateCouponPickerLeagueOptions(getCouponFeedCache());
          renderCouponPickerList();
          return;
        }
        const pickBtn = e.target.closest('[data-action="picker-toggle-pick"]');
        if (pickBtn) {
          const mid = pickBtn.getAttribute("data-mid");
          const pick = pickBtn.getAttribute("data-pick");
          const cache = getCouponFeedCache();
          const item = cache.byMatchId.get(mid);
          if (item && pick) {
            toggleCouponLeg(buildCouponLegFromItem(item, pick));
          }
          return;
        }
      });

      $couponPickerDialog.addEventListener("close", () => {
        $couponPickerDialog.returnValue = "";
      });
    }

    $main.addEventListener("change", (e) => {
      if (e.target && e.target.id === "coupon-standouts-league") {
        couponStandoutLeague = e.target.value;
        couponStandoutLimit = 8;
        refreshCouponStandoutsInPlace();
      }
    });

    $main.addEventListener("click", (e) => {
      // Open Add Fixture Picker Dialog (Coupon Hub)
      const openPickerBtn = e.target.closest(
        '[data-action="open-coupon-picker"]',
      );
      if (openPickerBtn) {
        openCouponPickerDialog();
        return;
      }

      // Coupon Overview View Toggle (Cards | Table)
      const viewModeBtn = e.target.closest("[data-coupon-view-mode]");
      if (viewModeBtn) {
        const nextMode =
          viewModeBtn.getAttribute("data-coupon-view-mode") === "table"
            ? "table"
            : "cards";
        if (nextMode !== couponOverviewMode) {
          couponOverviewMode = nextMode;
          try {
            localStorage.setItem("footystats_coupon_view", couponOverviewMode);
          } catch (_) {}
          updateCouponSlipView();
        }
        return;
      }

      // Switch Market/Outcome inline on a Decision Card
      const switchPickBtn = e.target.closest('[data-action="switch-leg-pick"]');
      if (switchPickBtn) {
        const smid = switchPickBtn.getAttribute("data-mid");
        const spick = switchPickBtn.getAttribute("data-pick");
        const cache = getCouponFeedCache();
        const sitem = cache.byMatchId.get(smid);
        if (sitem && spick) {
          const curLeg = getCouponLeg(smid);
          if (!curLeg || curLeg.pick !== spick) {
            toggleCouponLeg(buildCouponLegFromItem(sitem, spick));
          }
        }
        return;
      }

      // Drop Weakest Leg one-click helper
      const dropWeakestBtn = e.target.closest(
        '[data-action="drop-weakest-leg"]',
      );
      if (dropWeakestBtn) {
        const wmid = dropWeakestBtn.getAttribute("data-mid");
        if (wmid) removeCouponLeg(wmid);
        return;
      }

      // Standouts Category Tab Switch
      const standoutCatBtn = e.target.closest("[data-standout-cat]");
      if (standoutCatBtn) {
        const nextCat =
          standoutCatBtn.getAttribute("data-standout-cat") || "all";
        if (nextCat !== couponStandoutCat) {
          couponStandoutCat = nextCat;
          couponStandoutLimit = 8;
          refreshCouponStandoutsInPlace();
        }
        return;
      }

      // Standouts Show More / Show All / Show Less
      const standoutMoreBtn = e.target.closest("[data-standout-more]");
      if (standoutMoreBtn) {
        const mode = standoutMoreBtn.getAttribute("data-standout-more");
        if (mode === "all") couponStandoutLimit = 999;
        else if (mode === "reset") couponStandoutLimit = 8;
        else couponStandoutLimit += 8;
        refreshCouponStandoutsInPlace();
        return;
      }

      // Coupon Outcome Toggle or Quick-Add Chip
      const couponBtn = e.target.closest(
        '[data-action="toggle-leg"], [data-action="quick-coupon"]',
      );
      if (couponBtn) {
        const mid = couponBtn.getAttribute("data-mid");
        const pick = couponBtn.getAttribute("data-pick");
        const home = couponBtn.getAttribute("data-home");
        const away = couponBtn.getAttribute("data-away");
        const lg = couponBtn.getAttribute("data-lg");
        const date = couponBtn.getAttribute("data-date");
        const time = couponBtn.getAttribute("data-time");
        const prob = parseFloat(couponBtn.getAttribute("data-prob")) || 0;
        const oddsStr = couponBtn.getAttribute("data-odds");
        const odds = oddsStr ? parseFloat(oddsStr) : null;
        const fairOdds = couponBtn.getAttribute("data-fair") || "—";
        const edgeStr = couponBtn.getAttribute("data-edge");
        const edge =
          edgeStr !== null && edgeStr !== "" ? parseFloat(edgeStr) : null;
        const isCupFlag = couponBtn.getAttribute("data-cup") === "1";

        toggleCouponLeg({
          matchId: mid,
          home: home,
          away: away,
          league: lg,
          date: date,
          time: time,
          pick: pick,
          prob: prob,
          odds: odds,
          fairOdds: fairOdds,
          edge: edge,
          isCup: isCupFlag,
        });
        return;
      }

      // Remove Leg from Slip
      const removeBtn = e.target.closest('[data-action="remove-leg"]');
      if (removeBtn) {
        const rmid = removeBtn.getAttribute("data-mid");
        removeCouponLeg(rmid);
        return;
      }

      // Clear Slip
      const clearBtn = e.target.closest('[data-action="clear-slip"]');
      if (clearBtn) {
        clearCouponSlip();
        return;
      }

      // Copy Slip Summary
      const copyBtn = e.target.closest('[data-action="copy-slip"]');
      if (copyBtn) {
        copyCouponSummary(copyBtn);
        return;
      }

      // Model Standouts venue switch (Overall / Home / Away) in place
      const soVenueBtn = e.target.closest("[data-standouts-venue]");
      if (soVenueBtn) {
        const nextVenue = soVenueBtn.dataset.standoutsVenue || "overall";
        if (nextVenue !== standoutsVenue) {
          standoutsVenue = nextVenue;
          refreshModelStandoutsInPlace();
        }
        return;
      }

      // Model Standouts collapse / expand toggle
      const soToggleBtn = e.target.closest('[data-action="toggle-standouts"]');
      if (soToggleBtn) {
        standoutsCollapsed = !standoutsCollapsed;
        const sec = soToggleBtn.closest(".standouts-section");
        if (sec) {
          sec.classList.toggle("collapsed", standoutsCollapsed);
        }
        soToggleBtn.setAttribute(
          "aria-expanded",
          standoutsCollapsed ? "false" : "true",
        );
        return;
      }

      // Model Standouts click-to-jump to team card & expand drawer
      const soCardBtn = e.target.closest("[data-standout-team]");
      if (soCardBtn) {
        jumpToStandoutTeam(
          soCardBtn.dataset.standoutTeam || "",
          soCardBtn.dataset.standoutLeague || "",
        );
        return;
      }

      // Analytics sort pill click (in-place DOM reorder preserving focus & expanded cards)
      const sortBtn = e.target.closest("[data-asort]");
      if (sortBtn) {
        reorderAnalyticsCardsInPlace(sortBtn.dataset.asort || "pct");
        return;
      }

      // Global qualifying-only toggle (syncs all hydrated drawers & Custom zero-hit cards)
      const globalQualBtn = e.target.closest(
        '[data-action="toggle-global-qual"]',
      );
      if (globalQualBtn) {
        analyticsQualOnly = !analyticsQualOnly;
        syncGlobalQualToggle();
        return;
      }

      // Per-drawer venue filter pill (All / Home / Away)
      const drawerVenueBtn = e.target.closest("[data-drawer-venue]");
      if (drawerVenueBtn) {
        const drawer = drawerVenueBtn.closest(".team-fixtures-drawer");
        const controls =
          drawer && drawer.querySelector(".team-drawer-controls");
        if (controls) {
          controls.dataset.venueFilter =
            drawerVenueBtn.dataset.drawerVenue || "all";
          applyDrawerFilter(drawer);
        }
        return;
      }

      // Per-drawer qualifying-only toggle pill
      const drawerQualBtn = e.target.closest('[data-drawer-qual="toggle"]');
      if (drawerQualBtn) {
        const drawer = drawerQualBtn.closest(".team-fixtures-drawer");
        const controls =
          drawer && drawer.querySelector(".team-drawer-controls");
        if (controls) {
          controls.dataset.qualFilter =
            controls.dataset.qualFilter === "1" ? "0" : "1";
          applyDrawerFilter(drawer);
        }
        return;
      }

      // League collapse / expand
      const h = e.target.closest(".league-header");
      if (h) {
        h.parentElement.classList.toggle("collapsed");
        return;
      }

      // Bento team card expand / collapse (with lazy match-cards hydration)
      const th = e.target.closest(".team-bento-card .team-name-header");
      if (th) {
        const card = th.closest(".team-bento-card");
        if (card) {
          const willExpand = !card.classList.contains("expanded");
          if (willExpand) {
            ensureDrawerHydrated(card);
          }
          const isExpanded = card.classList.toggle("expanded");
          th.setAttribute("aria-expanded", isExpanded ? "true" : "false");
          if (isExpanded) {
            // Smoothly scroll so the team block and name remain fully visible below the site header with a clean breathing gap
            setTimeout(() => {
              const header = document.querySelector(".site-header");
              const headerHeight = header
                ? header.getBoundingClientRect().height
                : 70;
              const gap = 16; // breathing space between sticky site header and team block
              const cardTop =
                card.getBoundingClientRect().top + window.pageYOffset;
              window.scrollTo({
                top: Math.max(0, Math.round(cardTop - headerHeight - gap)),
                behavior: "smooth",
              });
            }, 60);
          }
        }
        return;
      }

      // Toggle all teams in a league
      const toggleAllBtn = e.target.closest('[data-action="toggle-all-teams"]');
      if (toggleAllBtn) {
        e.stopPropagation();
        const section = toggleAllBtn.closest(".league-section");
        if (!section) return;
        const activePanel = section.querySelector(".season-panel:not(.hidden)");
        if (!activePanel) return;
        const cards = activePanel.querySelectorAll(".team-bento-card");
        const anyCollapsed = Array.from(cards).some(
          (c) => !c.hidden && !c.classList.contains("expanded"),
        );
        cards.forEach((c) => {
          if (anyCollapsed && !c.hidden) {
            ensureDrawerHydrated(c);
          }
          c.classList.toggle("expanded", anyCollapsed && !c.hidden);
          const header = c.querySelector(".team-name-header");
          if (header)
            header.setAttribute(
              "aria-expanded",
              anyCollapsed && !c.hidden ? "true" : "false",
            );
        });
        const textSpan = toggleAllBtn.querySelector(".toggle-text");
        const iconSpan = toggleAllBtn.querySelector(".toggle-icon");
        if (textSpan)
          textSpan.textContent = anyCollapsed ? "Collapse All" : "Expand All";
        if (iconSpan)
          iconSpan.innerHTML = anyCollapsed ? "&#x2921;" : "&#x2922;";
        return;
      }

      // Season tab switch
      const st = e.target.closest(".season-tab-btn");
      if (st) {
        const section = st.closest(".league-section");
        const idx = st.dataset.seasonIdx;
        const panel = section.querySelector(
          `.season-panel[data-season-idx="${idx}"]`,
        );
        const isWins = activeTab === "wins";
        const isCustom = activeTab === "custom";
        const modeCfg = getAnalyticsModeConfig(isWins, isCustom);
        if (panel && panel.dataset.rendered !== "true") {
          const lg = panel.dataset.league;
          if (currentViewData && currentViewData[lg]) {
            const teams = currentViewData[lg];
            const sorted = sortTeamNames(teams, isWins, isCustom, lg);
            panel.innerHTML = sorted.names
              .map((t) =>
                renderTeam(
                  t,
                  teams[t],
                  isWins,
                  isCustom,
                  lg,
                  sorted.metricsMap[t],
                ),
              )
              .join("");
            panel.dataset.rendered = "true";
          }
        }
        section.querySelectorAll(".season-tab-btn").forEach((b) => {
          b.classList.toggle("active", b.dataset.seasonIdx === idx);
        });
        section.querySelectorAll(".season-panel").forEach((p) => {
          p.classList.toggle("hidden", p.dataset.seasonIdx !== idx);
        });
        // Update league badge to reflect the now-active season
        const badge = section.querySelector(".league-badge");
        if (badge) {
          badge.textContent =
            st.dataset.teams +
            " teams \u00b7 " +
            st.dataset.qual +
            " " +
            modeCfg.badgeNoun;
        }
        // Reset the expand/collapse button for this league section
        const toggleAllBtn = section.querySelector(
          '[data-action="toggle-all-teams"]',
        );
        if (toggleAllBtn) {
          const textSpan = toggleAllBtn.querySelector(".toggle-text");
          const iconSpan = toggleAllBtn.querySelector(".toggle-icon");
          if (textSpan) textSpan.textContent = "Expand All";
          if (iconSpan) iconSpan.innerHTML = "&#x2922;";
        }
      }
    });

    $main.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        const th = e.target.closest(".team-bento-card .team-name-header");
        if (th && th.tagName !== "BUTTON") {
          e.preventDefault();
          th.click();
          return;
        }
        const lh = e.target.closest(".league-header");
        if (lh && lh.tagName !== "BUTTON") {
          e.preventDefault();
          lh.click();
        }
      }
    });
  }

  // ── HT score input UI sync ────────────────────────────────────
  function syncHTScoreUI() {
    const hasHome = fHtHome !== null;
    const hasAway = fHtAway !== null;
    const hasAny = hasHome || hasAway;

    $htHomeIn.classList.toggle("has-value", hasHome);
    $htAwayIn.classList.toggle("has-value", hasAway);

    if (hasAny) {
      const hLabel = hasHome ? String(fHtHome) : "?";
      const aLabel = hasAway ? String(fHtAway) : "?";
      $htPreview.textContent = hLabel + " – " + aLabel;
      $htPreview.classList.add("visible");
      $clearHt.hidden = false;
    } else {
      $htPreview.classList.remove("visible");
      $clearHt.hidden = true;
    }
  }

  // ── FT score input UI sync ────────────────────────────────────
  function syncFTScoreUI() {
    const hasHome = fFtHome !== null;
    const hasAway = fFtAway !== null;
    const hasAny = hasHome || hasAway;

    $ftHomeIn.classList.toggle("has-value", hasHome);
    $ftAwayIn.classList.toggle("has-value", hasAway);

    if (hasAny) {
      const hLabel = hasHome ? String(fFtHome) : "?";
      const aLabel = hasAway ? String(fFtAway) : "?";
      $ftPreview.textContent = hLabel + " – " + aLabel;
      $ftPreview.classList.add("visible");
      $clearFt.hidden = false;
    } else {
      $ftPreview.classList.remove("visible");
      $clearFt.hidden = true;
    }
  }

  function updateFilterCount() {
    const count =
      (fShowHT00Only ? 1 : 0) +
      (fHtHome !== null ? 1 : 0) +
      (fHtAway !== null ? 1 : 0) +
      (fFtHome !== null ? 1 : 0) +
      (fFtAway !== null ? 1 : 0);
    if (count > 0) {
      $filterCount.textContent = count + " active";
      $filterCount.hidden = false;
    } else {
      $filterCount.hidden = true;
    }
  }

  // ── Scoreline filter predicate (show-only / filter logic) ────
  function passesScorelineFilter(m) {
    // Scoreline filters are only active in Custom mode (where scores highlight matching fixtures)
    if (activeTab !== "custom") return true;
    return true;
  }

  // ── Does a match satisfy the custom highlight scoreline? ──────
  function matchesCustomScoreline(m) {
    const htMatch =
      (fHtHome === null || m[M.HTHG] === fHtHome) &&
      (fHtAway === null || m[M.HTAG] === fHtAway);
    const ftMatch =
      (fFtHome === null || m[M.FTHG] === fFtHome) &&
      (fFtAway === null || m[M.FTAG] === fFtAway);
    // Must have at least one scoreline filter active AND both that are active must match
    const anyActive =
      fHtHome !== null ||
      fHtAway !== null ||
      fFtHome !== null ||
      fFtAway !== null;
    return anyActive && htMatch && ftMatch;
  }

  // ── Build filtered view ───────────────────────────────────────
  function buildView() {
    const isWins = activeTab === "wins";
    const isCustom = activeTab === "custom";
    const lgMap = {}; // league_name -> { team -> { home: [{m,q,cx}], away: [{m,q,cx}] } }
    const lgOrder = [];
    const lgSet = new Set();

    for (let i = 0, len = D.m.length; i < len; i++) {
      const m = D.m[i];
      const lgName = D.l[m[M.LG]];

      // League filter (matches all seasons of the selected base league)
      if (fLeague && baseLeague(lgName) !== fLeague) continue;

      // Scoreline filters (no-op in custom mode)
      if (!passesScorelineFilter(m)) continue;
      if (!isWins && !isCustom && !hasTrackedCorners(m, lgName)) continue;

      if (!lgSet.has(lgName)) {
        lgOrder.push(lgName);
        lgSet.add(lgName);
      }
      if (!lgMap[lgName]) lgMap[lgName] = {};

      const home = teamName(m[M.HOME]),
        away = teamName(m[M.AWAY]);

      // q = qualifying flag for wins/corners tabs
      // cx = custom highlight flag
      const homeQ = isWins ? m[M.W2H] : isCustom ? false : m[M.C10];
      const awayQ = isWins ? m[M.W2A] : isCustom ? false : m[M.C10];
      const cx = isCustom ? matchesCustomScoreline(m) : false;

      // Add to home team
      if (!lgMap[lgName][home]) lgMap[lgName][home] = { home: [], away: [] };
      lgMap[lgName][home].home.push({ m, q: homeQ, cx });

      // Add to away team
      if (!lgMap[lgName][away]) lgMap[lgName][away] = { home: [], away: [] };
      lgMap[lgName][away].away.push({ m, q: awayQ, cx });
    }

    // Filter teams + prune
    const out = {};
    const outLg = [];

    lgOrder.forEach((lg) => {
      if (!lgMap[lg]) return;
      const teams = {};
      const names = Object.keys(lgMap[lg]).sort();

      names.forEach((team) => {
        if (fTeam && !team.toLowerCase().includes(fTeam)) return;

        let rec = lgMap[lg][team];

        if (!isCustom) {
          // Must have at least 1 qualifying match on wins/corners tabs
          if (!rec.home.some((e) => e.q) && !rec.away.some((e) => e.q)) return;
        }

        // Opponent filter
        if (fOpp) {
          rec = {
            home: rec.home.filter((e) =>
              teamName(e.m[M.AWAY]).toLowerCase().includes(fOpp),
            ),
            away: rec.away.filter((e) =>
              teamName(e.m[M.HOME]).toLowerCase().includes(fOpp),
            ),
          };
          if (!rec.home.length && !rec.away.length) return;
        }

        teams[team] = rec;
      });

      if (Object.keys(teams).length) {
        out[lg] = teams;
        outLg.push(lg);
      }
    });

    return { data: out, leagues: outLg };
  }

  // ── Shared KPI Stats Strip Renderers (matches Results KPI Cards) ──
  function renderStatKpiCard(opts) {
    const accent = (opts && opts.accent) || "cyan";
    const idAttr = opts && opts.id ? ` id="${esc(opts.id)}"` : "";
    const extraCls = opts && opts.extraClass ? ` ${opts.extraClass}` : "";
    const titleAttr = opts && opts.title ? ` title="${esc(opts.title)}"` : "";
    const valCls =
      opts && opts.valueHtml
        ? "stat-kpi-val is-html"
        : opts && opts.compactValue
          ? "stat-kpi-val is-compact"
          : "stat-kpi-val";
    const valContent =
      opts && opts.valueHtml ? opts.valueHtml : esc(String(opts.value));
    const metaHtml =
      opts && opts.meta ? `<div class="stat-kpi-meta">${opts.meta}</div>` : "";
    const hasPct =
      opts && typeof opts.pct === "number" && Number.isFinite(opts.pct);
    const barWidth = hasPct
      ? Math.min(100, Math.max(opts.pct > 0 ? 4 : 0, Math.round(opts.pct)))
      : 0;
    const barHtml = hasPct
      ? `<div class="stat-kpi-bar"><div class="stat-kpi-bar-fill" style="width:${barWidth}%"></div></div>`
      : "";
    return (
      `<div class="stat-kpi-card accent-${esc(accent)}${extraCls}"${idAttr}${titleAttr}>` +
      `<div class="stat-kpi-label">${esc(opts.label)}</div>` +
      `<div class="${valCls}">${valContent}</div>` +
      metaHtml +
      barHtml +
      `</div>`
    );
  }

  function renderTodayToggleKpiCard(opts) {
    const isCoupon = Boolean(opts && opts.isCoupon);
    const mode =
      opts && (opts.mode === "today" || opts.mode === "3d")
        ? opts.mode
        : opts && opts.checked
          ? "today"
          : "all";
    const allCount =
      opts && typeof opts.allCount === "number" ? opts.allCount : null;
    const todayCount =
      opts && typeof opts.todayCount === "number" ? opts.todayCount : null;
    const next3Count =
      opts && typeof opts.next3Count === "number" ? opts.next3Count : null;
    const accent = isCoupon ? "blue" : "purple";
    const extraCls =
      (isCoupon ? " coupon-toggle" : "") + (mode !== "all" ? " is-active" : "");
    const statusTxt =
      mode === "today"
        ? "Today Only"
        : mode === "3d"
          ? "Next 3 Days"
          : "All Upcoming Fixtures";
    let countMeta = "Filter upcoming slate";
    if (mode === "today" && todayCount !== null) {
      countMeta = `<span class="kpi-count">${todayCount.toLocaleString()}</span> Matches`;
    } else if (mode === "3d" && next3Count !== null) {
      countMeta = `<span class="kpi-count">${next3Count.toLocaleString()}</span> Matches`;
    } else if (allCount !== null) {
      countMeta = `<span class="kpi-count">${allCount.toLocaleString()}</span> Matches`;
    } else if (todayCount !== null) {
      countMeta = `<span class="kpi-count">${todayCount.toLocaleString()}</span> Matches`;
    }
    return (
      `<div class="stat-kpi-card stat-kpi-toggle stat-kpi-date-filter accent-${accent}${extraCls}" title="Filter matches by date window (All, Today, or Next 3 Days)">` +
      `<span class="stat-kpi-label">Match Filter</span>` +
      `<div class="kpi-seg-group" role="group" aria-label="Match date filter">` +
      `<button type="button" class="kpi-seg-btn${mode === "all" ? " is-active" : ""}" data-date-window="all" aria-pressed="${mode === "all" ? "true" : "false"}">All</button>` +
      `<button type="button" class="kpi-seg-btn${mode === "today" ? " is-active" : ""}" data-date-window="today" aria-pressed="${mode === "today" ? "true" : "false"}">Today</button>` +
      `<button type="button" class="kpi-seg-btn${mode === "3d" ? " is-active" : ""}" data-date-window="3d" aria-pressed="${mode === "3d" ? "true" : "false"}">3 Days</button>` +
      `</div>` +
      `<span class="stat-kpi-meta"><span class="stat-kpi-toggle-state">${esc(statusTxt)}</span> &middot; ${countMeta}</span>` +
      `</div>`
    );
  }

  function bindDateWindowKpiEvents() {
    document
      .querySelectorAll(".kpi-seg-btn[data-date-window]")
      .forEach((btn) => {
        btn.addEventListener("click", () => {
          const next = btn.getAttribute("data-date-window") || "all";
          if (next === fDateWindow) return;
          fDateWindow = next;
          fTodayOnly = fDateWindow === "today";
          render();
        });
      });
  }

  function renderDrawToggleKpiCard(opts) {
    const checked = Boolean(opts && opts.checked);
    const isCup = Boolean(opts && opts.isCup);
    const strongCount =
      opts && typeof opts.strongCount === "number" ? opts.strongCount : 0;
    const totalCount =
      opts && typeof opts.totalCount === "number" ? opts.totalCount : 0;
    const statusTxt = checked ? "Active \u00b7 Draws" : "All Outcomes";
    const countMeta = `<span class="kpi-count">${strongCount}</span> strong &middot; ${totalCount} watch+`;
    const titleTip = isCup
      ? "Highlight &amp; filter cup ties with 90m Draw % &ge; 25% and balanced 26/27 xG/xGA"
      : "Highlight &amp; filter fixtures with Draw % &ge; 25% and balanced 26/27 xG/xGA";
    return (
      `<label class="stat-kpi-card stat-kpi-toggle draw-toggle accent-blue" for="filter-draw-only" title="${titleTip}">` +
      `<input type="checkbox" role="switch" id="filter-draw-only"${checked ? " checked" : ""}>` +
      `<span class="stat-kpi-label">Model Signal</span>` +
      `<span class="stat-kpi-toggle-row">` +
      `<span class="today-toggle-track" aria-hidden="true"></span>` +
      `<span class="stat-kpi-toggle-title">Draw Potential</span>` +
      `</span>` +
      `<span class="stat-kpi-meta"><span class="stat-kpi-toggle-state">${esc(statusTxt)}</span> &middot; ${countMeta}</span>` +
      `</label>`
    );
  }

  // ── Analytics Card Helpers (Wins 2+, Corners 10+, Custom) ─────
  function hasCustomScorelineCriteria() {
    return (
      fHtHome !== null ||
      fHtAway !== null ||
      fFtHome !== null ||
      fFtAway !== null
    );
  }

  function getAnalyticsModeConfig(isWins, isCustom) {
    if (isWins) {
      return {
        mode: "wins",
        primarySortLabel: "Highest 2+ Win %",
        qualToggleLabel: "2+ Wins Only",
        qualChipText: "2+ WIN",
        homeMeterLabel: "HOME 2+ W",
        awayMeterLabel: "AWAY 2+ W",
        badgeNoun: "2+ wins",
        primaryTipPrefix: "Selected season wins scoring 2+ goals",
      };
    }
    if (isCustom) {
      return {
        mode: "custom",
        primarySortLabel: "Highest Match %",
        qualToggleLabel: "Hits Only",
        qualChipText: "MATCH",
        homeMeterLabel: "HOME HITS",
        awayMeterLabel: "AWAY HITS",
        badgeNoun: "matches highlighted",
        primaryTipPrefix:
          "Selected season matches matching custom HT/FT criteria",
      };
    }
    return {
      mode: "corners",
      primarySortLabel: "Highest 10+ Crn %",
      qualToggleLabel: "10+ Crn Only",
      qualChipText: "10+ CRN",
      homeMeterLabel: "HOME 10+ CRN",
      awayMeterLabel: "AWAY 10+ CRN",
      badgeNoun: "10+ corner games",
      primaryTipPrefix: "Selected season matches with 10+ total corners",
    };
  }

  function getAnalyticsTierClass(pct, played, isWins, isCustom) {
    if (!played) return "tier-empty";
    if (isWins) {
      return pct >= 55 ? "tier-elite" : pct >= 35 ? "tier-mid" : "tier-low";
    }
    if (isCustom) {
      return pct >= 30 ? "tier-elite" : pct > 0 ? "tier-mid" : "tier-low";
    }
    return pct >= 65 ? "tier-elite" : pct >= 45 ? "tier-mid" : "tier-low";
  }

  function computeTeamCardMetrics(name, rec, isWins, isCustom, lg) {
    const homeList = (rec && rec.home) || [];
    const awayList = (rec && rec.away) || [];
    const allEntries = [];
    let homeHits = 0;
    let awayHits = 0;

    for (let i = 0; i < homeList.length; i++) {
      const e = homeList[i];
      const hit = isCustom ? Boolean(e.cx) : Boolean(e.q);
      if (hit) homeHits++;
      allEntries.push({
        m: e.m,
        isHome: true,
        hit,
        dk: parseDateKeyInt(e.m[M.DATE]),
        idx: i,
      });
    }
    for (let i = 0; i < awayList.length; i++) {
      const e = awayList[i];
      const hit = isCustom ? Boolean(e.cx) : Boolean(e.q);
      if (hit) awayHits++;
      allEntries.push({
        m: e.m,
        isHome: false,
        hit,
        dk: parseDateKeyInt(e.m[M.DATE]),
        idx: homeList.length + i,
      });
    }

    // Newest match first for drawer cards; slice & reverse for chronological Last-5 pips
    allEntries.sort((a, b) => b.dk - a.dk || b.idx - a.idx);
    const last5 = allEntries.slice(0, 5).reverse();

    const homePlayed = homeList.length;
    const awayPlayed = awayList.length;
    const totalPlayed = homePlayed + awayPlayed;
    const totalHits = homeHits + awayHits;

    const homeRate = homePlayed > 0 ? homeHits / homePlayed : -1;
    const awayRate = awayPlayed > 0 ? awayHits / awayPlayed : -1;
    const totalRate = totalPlayed > 0 ? totalHits / totalPlayed : -1;

    const homePct = homePlayed > 0 ? Math.round(homeRate * 100) : 0;
    const awayPct = awayPlayed > 0 ? Math.round(awayRate * 100) : 0;
    const totalPct = totalPlayed > 0 ? Math.round(totalRate * 100) : 0;

    let allTime = null;
    if (isWins && WINS_2PLUS_STATS[name]) {
      const st = WINS_2PLUS_STATS[name];
      allTime = {
        homePlayed: st.homeMatches || 0,
        homeHits: st.w2h || 0,
        homePct: st.homeMatches
          ? Math.round((st.w2h / st.homeMatches) * 100)
          : null,
        awayPlayed: st.awayMatches || 0,
        awayHits: st.w2a || 0,
        awayPct: st.awayMatches
          ? Math.round((st.w2a / st.awayMatches) * 100)
          : null,
      };
    } else if (!isWins && !isCustom && CORNERS_10PLUS_STATS[name]) {
      const st = CORNERS_10PLUS_STATS[name];
      allTime = {
        homePlayed: st.homeMatches || 0,
        homeHits: st.c10h || 0,
        homePct: st.homeMatches
          ? Math.round((st.c10h / st.homeMatches) * 100)
          : null,
        awayPlayed: st.awayMatches || 0,
        awayHits: st.c10a || 0,
        awayPct: st.awayMatches
          ? Math.round((st.c10a / st.awayMatches) * 100)
          : null,
      };
    }

    return {
      name,
      lg,
      homePlayed,
      homeHits,
      homeRate,
      homePct,
      awayPlayed,
      awayHits,
      awayRate,
      awayPct,
      totalPlayed,
      totalHits,
      totalRate,
      totalPct,
      allTime,
      allEntries,
      last5,
    };
  }

  function compareAnalyticsSortRows(a, b, sortMode) {
    if (sortMode === "az") {
      return a.name.localeCompare(b.name);
    }
    if (sortMode === "home") {
      if (b.homeRate !== a.homeRate) return b.homeRate - a.homeRate;
      if (b.homeHits !== a.homeHits) return b.homeHits - a.homeHits;
      if (b.totalRate !== a.totalRate) return b.totalRate - a.totalRate;
      return a.name.localeCompare(b.name);
    }
    if (sortMode === "away") {
      if (b.awayRate !== a.awayRate) return b.awayRate - a.awayRate;
      if (b.awayHits !== a.awayHits) return b.awayHits - a.awayHits;
      if (b.totalRate !== a.totalRate) return b.totalRate - a.totalRate;
      return a.name.localeCompare(b.name);
    }
    if (b.totalRate !== a.totalRate) return b.totalRate - a.totalRate;
    if (b.totalHits !== a.totalHits) return b.totalHits - a.totalHits;
    if (b.totalPlayed !== a.totalPlayed) return b.totalPlayed - a.totalPlayed;
    return a.name.localeCompare(b.name);
  }

  function sortTeamNames(teamsObj, isWins, isCustom, lg) {
    const names = Object.keys(teamsObj || {});
    const metricsMap = {};
    names.forEach((n) => {
      metricsMap[n] = computeTeamCardMetrics(
        n,
        teamsObj[n],
        isWins,
        isCustom,
        lg,
      );
    });
    names.sort((a, b) =>
      compareAnalyticsSortRows(metricsMap[a], metricsMap[b], analyticsSort),
    );
    return { names, metricsMap };
  }

  function reorderChildrenInPlace(container, orderedNodes) {
    const canMoveBefore =
      typeof Element !== "undefined" &&
      Object.hasOwn(Element.prototype, "moveBefore") &&
      typeof container.moveBefore === "function";
    if (canMoveBefore) {
      for (let i = 0; i < orderedNodes.length; i++) {
        container.moveBefore(orderedNodes[i], null);
      }
    } else {
      for (let i = 0; i < orderedNodes.length; i++) {
        container.append(orderedNodes[i]);
      }
    }
  }

  function getSortOptionLabel(sortMode, isWins, isCustom) {
    const cfg = getAnalyticsModeConfig(isWins, isCustom);
    if (sortMode === "home") return "Home %";
    if (sortMode === "away") return "Away %";
    if (sortMode === "az") return "A to Z";
    return cfg.primarySortLabel;
  }

  // ── Model Standouts (Top 20 Performing Teams — Wins 2+ & 10+ Corners) ─
  function collectStandoutCandidates(data, baseOrder, baseGroups, isWins) {
    const byTeam = new Map();
    const seasonsSeen = new Set();

    baseOrder.forEach((bl) => {
      const seasons = baseGroups[bl].slice().sort((a, b) => {
        const la = a.slice(bl.length).trim();
        const lb = b.slice(bl.length).trim();
        return la.localeCompare(lb);
      });
      const activeLg = seasons[seasons.length - 1];
      if (!activeLg || !data[activeLg]) return;
      const seasonTag = activeLg.slice(bl.length).trim() || "26/27";
      seasonsSeen.add(seasonTag);

      const teamsObj = data[activeLg];
      Object.keys(teamsObj).forEach((name) => {
        const met = computeTeamCardMetrics(
          name,
          teamsObj[name],
          isWins,
          false,
          activeLg,
        );
        if (met.totalPlayed <= 0) return;
        const entry = { met, baseLeagueName: bl, seasonTag };
        const prev = byTeam.get(name);
        if (!prev || met.totalPlayed > prev.met.totalPlayed) {
          byTeam.set(name, entry);
        }
      });
    });

    const singleLeagueName = baseOrder.length === 1 ? baseOrder[0] : "";
    const seasonTag =
      seasonsSeen.size === 1 ? Array.from(seasonsSeen)[0] : "Latest";

    return {
      candidates: Array.from(byTeam.values()),
      singleLeagueName,
      seasonTag,
    };
  }

  function rankStandoutCandidates(candidates, venue) {
    const isHome = venue === "home";
    const isAway = venue === "away";
    const minSample = isHome || isAway ? 2 : 3;

    const getMetric = (c) => {
      const m = c.met;
      if (isHome) {
        return {
          rate: m.homeRate,
          pct: m.homePct,
          hits: m.homeHits,
          played: m.homePlayed,
        };
      }
      if (isAway) {
        return {
          rate: m.awayRate,
          pct: m.awayPct,
          hits: m.awayHits,
          played: m.awayPlayed,
        };
      }
      return {
        rate: m.totalRate,
        pct: m.totalPct,
        hits: m.totalHits,
        played: m.totalPlayed,
      };
    };

    let pool = candidates.filter((c) => getMetric(c).played >= minSample);
    if (!pool.length) {
      pool = candidates.filter((c) => getMetric(c).played >= 1);
    }

    const ranked = pool
      .map((c) => ({ ...c, active: getMetric(c) }))
      .sort((a, b) => {
        if (b.active.rate !== a.active.rate)
          return b.active.rate - a.active.rate;
        if (b.active.hits !== a.active.hits)
          return b.active.hits - a.active.hits;
        if (b.active.played !== a.active.played)
          return b.active.played - a.active.played;
        if (b.met.totalRate !== a.met.totalRate)
          return b.met.totalRate - a.met.totalRate;
        return a.met.name.localeCompare(b.met.name);
      });

    return ranked.slice(0, 20);
  }

  function renderStandoutLast5Html(last5, modeCfg) {
    return last5
      .map((item) => {
        const m = item.m;
        const opp = item.isHome ? teamName(m[M.AWAY]) : teamName(m[M.HOME]);
        const venueTxt = item.isHome ? "H vs" : "A @";
        const scoreTxt = `${m[M.FTHG]}-${m[M.FTAG]}`;
        const hitTxt = item.hit ? ` \u00b7 \u2713 ${modeCfg.qualChipText}` : "";
        const tip = `${m[M.DATE]} \u00b7 ${venueTxt} ${opp} \u00b7 ${scoreTxt}${hitTxt}`;
        return `<span class="af-pip ${item.hit ? "hit" : "miss"}" title="${esc(tip)}"></span>`;
      })
      .join("");
  }

  function renderModelStandoutsBody(ctx, isWins, modeCfg) {
    const topList = rankStandoutCandidates(ctx.candidates, standoutsVenue);
    if (!topList.length) return "";

    const podium = topList.slice(0, 3);
    const rest = topList.slice(3);
    const venueWord =
      standoutsVenue === "home"
        ? "Home"
        : standoutsVenue === "away"
          ? "Away"
          : "Overall";

    const podiumHtml =
      `<div class="standouts-podium">` +
      podium
        .map((item, idx) => {
          const rank = idx + 1;
          const met = item.met;
          const act = item.active;
          const crestHtml = getTeamBadgeHtml(met.name, "so-podium-crest");
          const lgCrestHtml = getLeagueCrestHtml(
            item.baseLeagueName,
            "so-league-logo",
          );
          const last5Html = renderStandoutLast5Html(met.last5, modeCfg);
          const hPctTxt = met.homePlayed ? `${met.homePct}%` : "\u2014";
          const aPctTxt = met.awayPlayed ? `${met.awayPct}%` : "\u2014";
          const ariaTxt = `Rank ${rank}: ${met.name}, ${item.baseLeagueName}, ${act.pct}% ${venueWord} (${act.hits} of ${act.played}). Jump to team match cards.`;

          return (
            `<button type="button" class="so-podium-card rank-${rank}" ` +
            `data-standout-team="${esc(met.name)}" data-standout-league="${esc(met.lg)}" ` +
            `aria-label="${esc(ariaTxt)}">` +
            `<span class="so-podium-top">` +
            `<span class="so-rank-badge rank-${rank}" aria-hidden="true">${rank === 1 ? "&#9733; " : ""}#${rank}</span>` +
            `<span class="so-league-chip">${lgCrestHtml}<span class="so-league-txt">${esc(item.baseLeagueName)}</span></span>` +
            `</span>` +
            `<span class="so-podium-main">` +
            `<span class="so-podium-identity">` +
            crestHtml +
            `<span class="so-podium-name-wrap">` +
            `<span class="so-podium-name" title="${esc(met.name)}">${esc(met.name)}</span>` +
            `<span class="so-podium-frac">${act.hits} / ${act.played} ${esc(isWins ? "2+ goal wins" : "10+ corner games")}</span>` +
            `</span>` +
            `</span>` +
            `<span class="so-podium-pct-wrap">` +
            `<strong class="so-podium-pct">${act.pct}%</strong>` +
            `<span class="so-podium-scope">${esc(venueWord)}</span>` +
            `</span>` +
            `</span>` +
            `<span class="so-progress-track" aria-hidden="true"><span class="so-progress-fill" style="width:${act.pct}%"></span></span>` +
            `<span class="so-podium-foot">` +
            `<span class="so-split-pills">` +
            `<span class="so-split-pill${standoutsVenue === "home" ? " is-focus" : ""}">H <strong>${hPctTxt}</strong></span>` +
            `<span class="so-split-pill${standoutsVenue === "away" ? " is-focus" : ""}">A <strong>${aPctTxt}</strong></span>` +
            `</span>` +
            `<span class="so-pips" aria-label="Last 5 matches">${last5Html}</span>` +
            `</span>` +
            `</button>`
          );
        })
        .join("") +
      `</div>`;

    const gridHtml = rest.length
      ? `<div class="standouts-grid">` +
        rest
          .map((item, idx) => {
            const rank = idx + 4;
            const rankStr = String(rank).padStart(2, "0");
            const met = item.met;
            const act = item.active;
            const crestHtml = getTeamBadgeHtml(met.name, "so-row-crest");
            const hPctTxt = met.homePlayed ? `${met.homePct}%` : "\u2014";
            const aPctTxt = met.awayPlayed ? `${met.awayPct}%` : "\u2014";
            const last5Html = renderStandoutLast5Html(met.last5, modeCfg);
            const ariaTxt = `Rank ${rank}: ${met.name}, ${item.baseLeagueName}, ${act.pct}% ${venueWord} (${act.hits} of ${act.played}). Jump to team match cards.`;

            return (
              `<button type="button" class="so-row-card" ` +
              `data-standout-team="${esc(met.name)}" data-standout-league="${esc(met.lg)}" ` +
              `aria-label="${esc(ariaTxt)}">` +
              `<span class="so-row-main">` +
              `<span class="so-row-rank" aria-hidden="true">${rankStr}</span>` +
              crestHtml +
              `<span class="so-row-info">` +
              `<span class="so-row-name" title="${esc(met.name)}">${esc(met.name)}</span>` +
              `<span class="so-row-sub">` +
              `<span class="so-row-league">${esc(item.baseLeagueName)}</span>` +
              `<span class="so-row-dot" aria-hidden="true">&middot;</span>` +
              `<span class="so-row-split">H ${hPctTxt} &middot; A ${aPctTxt}</span>` +
              `</span>` +
              `</span>` +
              `<span class="so-row-right">` +
              `<span class="so-row-metric">` +
              `<strong class="so-row-pct">${act.pct}%</strong>` +
              `<span class="so-row-frac">${act.hits}/${act.played}</span>` +
              `</span>` +
              `<span class="so-pips so-pips-compact" aria-hidden="true">${last5Html}</span>` +
              `</span>` +
              `</span>` +
              `<span class="so-row-bar" aria-hidden="true"><span class="so-row-bar-fill" style="width:${act.pct}%"></span></span>` +
              `</button>`
            );
          })
          .join("") +
        `</div>`
      : "";

    return podiumHtml + gridHtml;
  }

  function renderModelStandoutsSection(ctx, isWins, modeCfg) {
    if (!ctx || !ctx.candidates || ctx.candidates.length < 2) return "";
    const shownCount = Math.min(
      20,
      rankStandoutCandidates(ctx.candidates, standoutsVenue).length,
    );
    if (shownCount < 2) return "";

    const metricLabel = isWins ? "Win 2+ Rate" : "10+ Corners Rate";
    const scopeLabel = ctx.singleLeagueName
      ? `${ctx.singleLeagueName} \u00b7 ${ctx.seasonTag}`
      : `${ctx.seasonTag} Across All Leagues`;
    const venueBtns = [
      { id: "overall", label: "Overall" },
      { id: "home", label: "Home" },
      { id: "away", label: "Away" },
    ]
      .map((v) => {
        const active = standoutsVenue === v.id;
        return (
          `<button type="button" class="so-venue-btn${active ? " active" : ""}" ` +
          `data-standouts-venue="${v.id}" aria-pressed="${active ? "true" : "false"}">${v.label}</button>`
        );
      })
      .join("");

    return (
      `<section class="standouts-section mode-${modeCfg.mode}${standoutsCollapsed ? " collapsed" : ""}" id="model-standouts" aria-labelledby="standouts-heading">` +
      `<div class="standouts-header">` +
      `<div class="standouts-title-wrap">` +
      `<span class="standouts-spark" aria-hidden="true">&#10022;</span>` +
      `<div class="standouts-title-block">` +
      `<div class="standouts-title-row">` +
      `<h2 class="standouts-title" id="standouts-heading">Model Standouts</h2>` +
      `<span class="standouts-pill">Top ${shownCount} &middot; ${esc(metricLabel)}</span>` +
      `</div>` +
      `<p class="standouts-sub">${esc(scopeLabel)} &middot; Click any club to inspect match cards</p>` +
      `</div>` +
      `</div>` +
      `<div class="standouts-actions">` +
      `<div class="standouts-venue-group" role="group" aria-label="Standouts venue split">${venueBtns}</div>` +
      `<button type="button" class="standouts-toggle-btn" data-action="toggle-standouts" aria-expanded="${standoutsCollapsed ? "false" : "true"}" aria-label="Toggle Model Standouts">&#9660;</button>` +
      `</div>` +
      `</div>` +
      `<div class="standouts-body" id="standouts-body">` +
      renderModelStandoutsBody(ctx, isWins, modeCfg) +
      `</div>` +
      `</section>`
    );
  }

  function refreshModelStandoutsInPlace() {
    if (!currentStandoutCtx) return;
    const isWins = activeTab === "wins";
    const modeCfg = getAnalyticsModeConfig(isWins, false);
    const sec = document.getElementById("model-standouts");
    if (!sec) return;

    sec.querySelectorAll("[data-standouts-venue]").forEach((btn) => {
      const active = btn.dataset.standoutsVenue === standoutsVenue;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });

    const body = sec.querySelector("#standouts-body");
    if (body) {
      body.innerHTML = renderModelStandoutsBody(
        currentStandoutCtx,
        isWins,
        modeCfg,
      );
    }
  }

  function jumpToStandoutTeam(teamName, leagueName) {
    if (!teamName) return;
    const cards = $main.querySelectorAll(".analytics-team-card");
    let targetCard = null;
    for (let i = 0; i < cards.length; i++) {
      const c = cards[i];
      if (
        c.dataset.team === teamName &&
        (!leagueName || c.dataset.league === leagueName)
      ) {
        targetCard = c;
        break;
      }
    }
    if (!targetCard) return;

    // Ensure enclosing league section & season panel are visible
    const leagueSec = targetCard.closest(".league-section");
    if (leagueSec && leagueSec.classList.contains("collapsed")) {
      leagueSec.classList.remove("collapsed");
    }
    const panel = targetCard.closest(".season-panel");
    if (panel && panel.classList.contains("hidden")) {
      const body = panel.parentElement;
      if (body) {
        body
          .querySelectorAll(".season-panel")
          .forEach((p) => p.classList.add("hidden"));
      }
      panel.classList.remove("hidden");
    }

    // Expand & hydrate the team card
    ensureDrawerHydrated(targetCard);
    targetCard.classList.add("expanded");
    const trigger = targetCard.querySelector(".analytics-card-trigger");
    if (trigger) trigger.setAttribute("aria-expanded", "true");

    // Highlight flash + smooth scroll below sticky header
    targetCard.classList.remove("standout-jump-flash");
    void targetCard.offsetWidth;
    targetCard.classList.add("standout-jump-flash");
    setTimeout(() => targetCard.classList.remove("standout-jump-flash"), 1600);

    const prefersReduced =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTimeout(() => {
      const header = document.querySelector(".site-header");
      const headerHeight = header ? header.getBoundingClientRect().height : 70;
      const cardTop =
        targetCard.getBoundingClientRect().top + window.pageYOffset;
      window.scrollTo({
        top: Math.max(0, Math.round(cardTop - headerHeight - 16)),
        behavior: prefersReduced ? "auto" : "smooth",
      });
    }, 60);
  }

  function reorderAnalyticsCardsInPlace(sortMode) {
    analyticsSort = sortMode;
    const isWins = activeTab === "wins";
    const isCustom = activeTab === "custom";
    let totalMoved = 0;

    $main.querySelectorAll(".analytics-sort-pill").forEach((btn) => {
      const isActive = btn.dataset.asort === sortMode;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-pressed", isActive ? "true" : "false");
    });

    $main
      .querySelectorAll('.season-panel[data-rendered="true"]')
      .forEach((panel) => {
        const cards = Array.from(
          panel.querySelectorAll(".analytics-team-card"),
        );
        if (!cards.length) return;
        const rows = cards.map((el) => ({
          el,
          name: el.dataset.team || "",
          totalRate: parseFloat(el.dataset.rate || "-1"),
          totalHits: parseInt(el.dataset.hits || "0", 10),
          totalPlayed: parseInt(el.dataset.played || "0", 10),
          homeRate: parseFloat(el.dataset.hrate || "-1"),
          homeHits: parseInt(el.dataset.hhits || "0", 10),
          awayRate: parseFloat(el.dataset.arate || "-1"),
          awayHits: parseInt(el.dataset.ahits || "0", 10),
        }));
        rows.sort((a, b) => compareAnalyticsSortRows(a, b, sortMode));
        reorderChildrenInPlace(
          panel,
          rows.map((r) => r.el),
        );
        totalMoved += rows.length;
      });

    const statusEl = $("analytics-sort-status");
    if (statusEl) {
      const label = getSortOptionLabel(sortMode, isWins, isCustom);
      statusEl.textContent = `Sorted by ${label}, ${totalMoved} teams`;
    }
  }

  function applyDrawerFilter(drawer) {
    if (!drawer) return;
    const controls = drawer.querySelector(".team-drawer-controls");
    if (!controls) return;
    const venue = controls.dataset.venueFilter || "all";
    const qualOnly = controls.dataset.qualFilter === "1";

    let visibleCount = 0;
    drawer.querySelectorAll(".am-card").forEach((card) => {
      const venueMatch = venue === "all" || card.dataset.venue === venue;
      const qualMatch = !qualOnly || card.dataset.qual === "1";
      const show = venueMatch && qualMatch;
      card.hidden = !show;
      if (show) visibleCount++;
    });

    controls.querySelectorAll("[data-drawer-venue]").forEach((btn) => {
      const active = btn.dataset.drawerVenue === venue;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });

    const qBtn = controls.querySelector('[data-drawer-qual="toggle"]');
    if (qBtn) {
      qBtn.classList.toggle("active", qualOnly);
      qBtn.setAttribute("aria-pressed", qualOnly ? "true" : "false");
    }

    const cntEl = controls.querySelector(".tdc-visible-count");
    if (cntEl) cntEl.textContent = String(visibleCount);

    const emptyEl = drawer.querySelector(".tdc-empty-msg");
    if (emptyEl) emptyEl.hidden = visibleCount > 0;
  }

  function syncGlobalQualToggle() {
    const isCustom = activeTab === "custom";
    const hasCriteria = isCustom && hasCustomScorelineCriteria();

    $main
      .querySelectorAll('[data-action="toggle-global-qual"]')
      .forEach((btn) => {
        btn.classList.toggle("active", analyticsQualOnly);
        btn.setAttribute("aria-pressed", analyticsQualOnly ? "true" : "false");
      });

    $main
      .querySelectorAll('.team-fixtures-drawer[data-loaded="true"]')
      .forEach((drawer) => {
        const controls = drawer.querySelector(".team-drawer-controls");
        if (controls) {
          controls.dataset.qualFilter = analyticsQualOnly ? "1" : "0";
          applyDrawerFilter(drawer);
        }
      });

    if (isCustom) {
      $main.querySelectorAll(".analytics-team-card").forEach((card) => {
        const hits = parseInt(card.dataset.hits || "0", 10);
        card.hidden = Boolean(analyticsQualOnly && hasCriteria && hits === 0);
      });
    }
  }

  function ensureDrawerHydrated(card) {
    if (!card) return null;
    const drawer = card.querySelector(".team-fixtures-drawer");
    if (!drawer) return null;
    if (drawer.dataset.loaded === "true") return drawer;

    const lg = card.dataset.league || "";
    const name = card.dataset.team || "";
    const rec =
      currentViewData && currentViewData[lg] && currentViewData[lg][name];
    if (!rec) return drawer;

    const isWins = activeTab === "wins";
    const isCustom = activeTab === "custom";
    drawer.innerHTML = renderTeamDrawerHtml(name, rec, isWins, isCustom, lg);
    drawer.dataset.loaded = "true";
    applyDrawerFilter(drawer);
    return drawer;
  }

  // ── Render ────────────────────────────────────────────────────
  function render() {
    const isResults = activeTab === "results";
    if ($searchPanel) {
      $searchPanel.hidden =
        isResults ||
        activeTab === "fixtures" ||
        activeTab === "cups" ||
        activeTab === "coupon";
    }
    if ($stats) {
      $stats.style.display = isResults ? "none" : "";
    }
    if (activeTab === "coupon") {
      renderCouponView();
      return;
    }
    if (activeTab === "fixtures") {
      renderFixturesView(false);
      return;
    }
    if (activeTab === "cups") {
      renderFixturesView(true);
      return;
    }
    if (activeTab === "results") {
      renderResultsView();
      return;
    }
    // Only display the Scoreline Filters bar on the Custom tab
    $filterBar.hidden = activeTab !== "custom";

    const { data, leagues } = buildView();
    currentViewData = data;
    const isWins = activeTab === "wins";
    const isCustom = activeTab === "custom";
    const modeCfg = getAnalyticsModeConfig(isWins, isCustom);

    // Group season-specific league names by their base league name
    const baseGroups = {}; // baseName -> [lgName, ...]
    const baseOrder = [];
    leagues.forEach((lg) => {
      const bl = baseLeague(lg);
      if (!baseGroups[bl]) {
        baseGroups[bl] = [];
        baseOrder.push(bl);
      }
      baseGroups[bl].push(lg);
    });

    // Aggregate stats across all season variants
    let nTeams = 0,
      nQual = 0,
      nCustom = 0,
      nTotal = 0,
      nHomeEntries = 0;
    leagues.forEach((lg) => {
      const tn = Object.keys(data[lg]);
      nTeams += tn.length;
      tn.forEach((t) => {
        const r = data[lg][t];
        nHomeEntries += r.home.length;
        nTotal += r.home.length + r.away.length;
        if (isWins) {
          nQual +=
            r.home.filter((e) => e.q).length + r.away.filter((e) => e.q).length;
        } else if (!isCustom) {
          nQual += r.home.filter((e) => e.q).length;
        }
        nCustom += r.home.filter((e) => e.cx).length;
      });
    });

    // Update custom badge
    $customBadge.textContent = nCustom;
    const $mobileCustomBadge = $("mobile-nav-custom-badge");
    if ($mobileCustomBadge) $mobileCustomBadge.textContent = nCustom;
    const hasCriteria = isCustom && hasCustomScorelineCriteria();
    if (isCustom) {
      $customBanner.classList.toggle("visible", hasCriteria);
      $customCount.textContent = nCustom.toLocaleString();
    } else {
      $customBanner.classList.remove("visible");
    }

    let qualLabel, qualAccent, qualMeta, qualPct;
    if (isCustom) {
      nQual = nCustom;
      qualLabel = "Fixtures Highlighted";
      qualAccent = "orange";
      if (hasCriteria) {
        qualPct = nHomeEntries ? Math.round((nQual / nHomeEntries) * 100) : 0;
        qualMeta = `<span class="kpi-count">${qualPct}%</span> of ${nHomeEntries.toLocaleString()} matches`;
      } else {
        qualMeta = "Set HT / FT filter above";
      }
    } else if (isWins) {
      qualLabel = "Qualifying Wins (2+)";
      qualAccent = "green";
      qualPct = nTotal ? Math.round((nQual / nTotal) * 100) : 0;
      qualMeta = `<span class="kpi-count">${qualPct}%</span> of ${nTotal.toLocaleString()} team games`;
    } else {
      qualLabel = "10+ Corner Matches";
      qualAccent = "amber";
      qualPct = nHomeEntries ? Math.round((nQual / nHomeEntries) * 100) : 0;
      qualMeta = `<span class="kpi-count">${qualPct}%</span> of ${nHomeEntries.toLocaleString()} matches`;
    }

    $stats.innerHTML =
      renderStatKpiCard({
        label: "Leagues",
        value: baseOrder.length.toLocaleString(),
        meta:
          leagues.length === baseOrder.length
            ? "Active competitions"
            : `${leagues.length} season tables`,
        accent: "cyan",
      }) +
      renderStatKpiCard({
        label: "Teams",
        value: nTeams.toLocaleString(),
        meta: isWins
          ? "With 2+ goal wins"
          : isCustom
            ? "Across filtered seasons"
            : "With 10+ corner games",
        accent: "purple",
      }) +
      renderStatKpiCard({
        label: qualLabel,
        value: nQual.toLocaleString(),
        meta: qualMeta,
        accent: qualAccent,
        pct: qualPct,
      }) +
      renderStatKpiCard({
        label: "Fixtures Shown",
        value: nTotal.toLocaleString(),
        meta: `${nHomeEntries.toLocaleString()} completed matches`,
        accent: "blue",
      });

    if (!leagues.length) {
      $main.innerHTML =
        '<div class="empty-state"><h2>No matches found</h2><p>Try adjusting your search or filters.</p></div>';
      return;
    }

    const sortOptions = [
      { id: "pct", label: modeCfg.primarySortLabel },
      { id: "home", label: "Home %" },
      { id: "away", label: "Away %" },
      { id: "az", label: "A\u2013Z" },
    ];

    const controlsBarHtml =
      `<div class="analytics-controls-bar mode-${modeCfg.mode}">` +
      `<div class="analytics-sort-group" role="group" aria-label="Sort team cards">` +
      `<span class="analytics-controls-label">SORT BY</span>` +
      `<div class="analytics-pill-row">` +
      sortOptions
        .map((opt) => {
          const active = analyticsSort === opt.id;
          return (
            `<button type="button" class="analytics-sort-pill${active ? " active" : ""}" ` +
            `data-asort="${opt.id}" aria-pressed="${active ? "true" : "false"}">${esc(opt.label)}</button>`
          );
        })
        .join("") +
      `</div></div>` +
      `<div class="analytics-filter-group">` +
      `<button type="button" class="analytics-qual-toggle${analyticsQualOnly ? " active" : ""}" ` +
      `data-action="toggle-global-qual" aria-pressed="${analyticsQualOnly ? "true" : "false"}" ` +
      `title="Filter match drawers to qualifying matches only">` +
      `<span class="aqt-dot" aria-hidden="true"></span>` +
      `<span class="aqt-label">${esc(modeCfg.qualToggleLabel)}</span>` +
      `</button>` +
      `</div>` +
      `<p id="analytics-sort-status" role="status" class="visually-hidden"></p>` +
      `</div>`;

    const parts = [controlsBarHtml];

    if (!isCustom) {
      currentStandoutCtx = collectStandoutCandidates(
        data,
        baseOrder,
        baseGroups,
        isWins,
      );
      const standoutsHtml = renderModelStandoutsSection(
        currentStandoutCtx,
        isWins,
        modeCfg,
      );
      if (standoutsHtml) parts.push(standoutsHtml);
    } else {
      currentStandoutCtx = null;
    }

    baseOrder.forEach((bl, bli) => {
      const seasons = baseGroups[bl];

      // Sort seasons ascending by label: "23/24" < "24/25" < "25/26"
      seasons.sort((a, b) => {
        const la = a.slice(bl.length).trim();
        const lb = b.slice(bl.length).trim();
        return la.localeCompare(lb);
      });

      const defaultIdx = seasons.length - 1; // latest season active by default

      // Badge reflects the ACTIVE (latest) season only
      const activeLg = seasons[defaultIdx];
      const activeTeams = Object.keys(data[activeLg]);
      let activeQual = 0;
      activeTeams.forEach((t) => {
        const r = data[activeLg][t];
        if (isCustom) activeQual += r.home.filter((e) => e.cx).length;
        else if (isWins)
          activeQual +=
            r.home.filter((e) => e.q).length + r.away.filter((e) => e.q).length;
        else activeQual += r.home.filter((e) => e.q).length;
      });

      // Season tab strip (omit when only one season)
      let tabsHtml = "";
      if (seasons.length > 1) {
        tabsHtml =
          '<div class="league-tabs">' +
          seasons
            .map((lg, si) => {
              const season = lg.slice(bl.length).trim() || lg;
              const active = si === defaultIdx ? " active" : "";
              const sTeams = Object.keys(data[lg]);
              let sQual = 0;
              sTeams.forEach((t) => {
                const r = data[lg][t];
                if (isCustom) sQual += r.home.filter((e) => e.cx).length;
                else if (isWins)
                  sQual +=
                    r.home.filter((e) => e.q).length +
                    r.away.filter((e) => e.q).length;
                else sQual += r.home.filter((e) => e.q).length;
              });
              return `<button class="season-tab-btn${active}" data-season-idx="${si}" data-teams="${sTeams.length}" data-qual="${sQual}" type="button">${esc(season)}</button>`;
            })
            .join("") +
          "</div>";
      }

      // One panel per season — lazily render inactive seasons on tab switch
      const panelsHtml = seasons
        .map((lg, si) => {
          const hidden = si !== defaultIdx ? " hidden" : "";
          if (si === defaultIdx) {
            const teams = data[lg];
            const sorted = sortTeamNames(teams, isWins, isCustom, lg);
            return (
              `<div class="season-panel${hidden}" data-season-idx="${si}" data-league="${esc(lg)}" data-rendered="true">` +
              sorted.names
                .map((t) =>
                  renderTeam(
                    t,
                    teams[t],
                    isWins,
                    isCustom,
                    lg,
                    sorted.metricsMap[t],
                  ),
                )
                .join("") +
              "</div>"
            );
          }
          return `<div class="season-panel hidden" data-season-idx="${si}" data-league="${esc(lg)}" data-rendered="false"></div>`;
        })
        .join("");

      const toolbarHtml =
        `<div class="league-toolbar">` +
        tabsHtml +
        `<button type="button" class="league-teams-toggle-btn" data-action="toggle-all-teams" title="Expand or collapse all teams in this league">` +
        `<span class="toggle-icon">&#x2922;</span> <span class="toggle-text">Expand All</span>` +
        `</button>` +
        `</div>`;

      const deferredCls = bli >= 2 ? " analytics-league-deferred" : "";
      parts.push(
        `<section class="league-section analytics-league-section mode-${modeCfg.mode}${deferredCls}" style="animation-delay:${Math.min(bli, 8) * 25}ms">` +
          `<div class="league-header analytics-league-header" role="button" tabindex="0" aria-label="Toggle ${esc(bl)}">` +
          `<div class="league-title-group">` +
          getLeagueCrestHtml(bl, "league-header-logo") +
          `<h2 class="league-name">${esc(bl)}</h2>` +
          `</div>` +
          `<span class="league-badge">${activeTeams.length} teams &middot; ${activeQual} ${esc(modeCfg.badgeNoun)}</span>` +
          `<span class="league-toggle">&#9660;</span></div>` +
          `<div class="league-body">${toolbarHtml}${panelsHtml}</div>` +
          `</section>`,
      );
    });

    $main.innerHTML = parts.join("");
  }

  function renderTeam(name, rec, isWins, isCustom, lg, precomputedMet) {
    const met =
      precomputedMet || computeTeamCardMetrics(name, rec, isWins, isCustom, lg);
    const modeCfg = getAnalyticsModeConfig(isWins, isCustom);
    const crestHtml = getTeamBadgeHtml(name, "atc-crest");
    const rankPillHtml =
      lg && lg.includes("26/27") ? renderLeagueRankPill(lg, name) : "";

    const primaryTier = getAnalyticsTierClass(
      met.totalPct,
      met.totalPlayed,
      isWins,
      isCustom,
    );
    const homeTier = getAnalyticsTierClass(
      met.homePct,
      met.homePlayed,
      isWins,
      isCustom,
    );
    const awayTier = getAnalyticsTierClass(
      met.awayPct,
      met.awayPlayed,
      isWins,
      isCustom,
    );

    const primaryTip = `${modeCfg.primaryTipPrefix} in ${lg}: ${met.totalHits}/${met.totalPlayed} (${met.totalPct}%)`;

    let baselineHtml = "";
    if (met.allTime) {
      const hAll =
        met.allTime.homePct !== null ? `${met.allTime.homePct}%` : "\u2014";
      const aAll =
        met.allTime.awayPct !== null ? `${met.allTime.awayPct}%` : "\u2014";
      baselineHtml =
        `<span class="ab-label">All-Time</span>` +
        `<span class="ab-val">H <strong>${hAll}</strong> &middot; A <strong>${aAll}</strong></span>`;
    } else if (isCustom) {
      if (hasCustomScorelineCriteria()) {
        baselineHtml =
          `<span class="ab-label">Matched</span>` +
          `<span class="ab-val"><strong>${met.totalHits}</strong> of ${met.totalPlayed} games</span>`;
      } else {
        baselineHtml = `<span class="ab-label">Set HT / FT scoreline above</span>`;
      }
    } else {
      baselineHtml =
        `<span class="ab-label">Season</span>` +
        `<span class="ab-val"><strong>${met.totalHits}</strong> / ${met.totalPlayed}</span>`;
    }

    const last5Html = met.last5
      .map((item) => {
        const m = item.m;
        const opp = item.isHome ? teamName(m[M.AWAY]) : teamName(m[M.HOME]);
        const venueTxt = item.isHome ? "H vs" : "A @";
        const scoreTxt = `${m[M.FTHG]}-${m[M.FTAG]}`;
        const extraTxt =
          !isWins && !isCustom
            ? ` \u00b7 Crn ${m[M.TC]} (${m[M.HC]}-${m[M.AC]})`
            : ` (HT ${m[M.HTHG]}-${m[M.HTAG]})`;
        const hitTxt = item.hit ? ` \u00b7 \u2713 ${modeCfg.qualChipText}` : "";
        const tip = `${m[M.DATE]} \u00b7 ${venueTxt} ${opp} \u00b7 ${scoreTxt}${extraTxt}${hitTxt}`;
        return `<span class="af-pip ${item.hit ? "hit" : "miss"}" title="${esc(tip)}"></span>`;
      })
      .join("");

    const hideZeroHitCustom =
      isCustom &&
      hasCustomScorelineCriteria() &&
      analyticsQualOnly &&
      met.totalHits === 0;
    const clubColor = getTeamColor(name);

    return (
      `<article class="team-block team-bento-card analytics-team-card mode-${modeCfg.mode}${clubColor ? " has-club-color" : ""}"` +
      `${clubColor ? ` style="--club-color:${clubColor}"` : ""}` +
      ` data-team="${esc(name)}"` +
      ` data-league="${esc(lg || "")}"` +
      ` data-rate="${met.totalRate.toFixed(6)}"` +
      ` data-hits="${met.totalHits}"` +
      ` data-played="${met.totalPlayed}"` +
      ` data-hrate="${met.homeRate.toFixed(6)}"` +
      ` data-hhits="${met.homeHits}"` +
      ` data-hplayed="${met.homePlayed}"` +
      ` data-arate="${met.awayRate.toFixed(6)}"` +
      ` data-ahits="${met.awayHits}"` +
      ` data-aplayed="${met.awayPlayed}"` +
      `${hideZeroHitCustom ? " hidden" : ""}>` +
      `<button type="button" class="team-name-header analytics-card-trigger" aria-expanded="false" aria-label="Toggle ${esc(name)} match cards">` +
      `<span class="atc-top-row">` +
      `<span class="atc-identity">` +
      crestHtml +
      `<span class="atc-name-stack">` +
      `<span class="team-name-title atc-team-name" title="${esc(name)}">${esc(name)}</span>` +
      rankPillHtml +
      `</span>` +
      `</span>` +
      `<span class="atc-top-right">` +
      `<span class="atc-primary-pill ${primaryTier}" title="${esc(primaryTip)}">` +
      `<strong class="atc-primary-pct">${met.totalPlayed ? met.totalPct + "%" : "\u2014"}</strong>` +
      `<span class="atc-primary-frac">${met.totalHits}/${met.totalPlayed}</span>` +
      `</span>` +
      `<span class="team-expand-toggle" aria-hidden="true">&#9660;</span>` +
      `</span>` +
      `</span>` +
      `<span class="analytics-meters-grid">` +
      `<span class="analytics-meter-cell ${homeTier}">` +
      `<span class="analytics-meter-top">` +
      `<span class="analytics-meter-label">${esc(modeCfg.homeMeterLabel)}</span>` +
      `<span class="analytics-meter-val">` +
      `<strong class="analytics-meter-pct">${met.homePlayed ? met.homePct + "%" : "\u2014"}</strong>` +
      `<span class="analytics-meter-frac">${met.homeHits}/${met.homePlayed}</span>` +
      `</span>` +
      `</span>` +
      `<span class="analytics-meter-track">` +
      `<span class="analytics-meter-fill" style="width:${met.homePlayed ? met.homePct : 0}%"></span>` +
      `</span>` +
      `</span>` +
      `<span class="analytics-meter-cell ${awayTier}">` +
      `<span class="analytics-meter-top">` +
      `<span class="analytics-meter-label">${esc(modeCfg.awayMeterLabel)}</span>` +
      `<span class="analytics-meter-val">` +
      `<strong class="analytics-meter-pct">${met.awayPlayed ? met.awayPct + "%" : "\u2014"}</strong>` +
      `<span class="analytics-meter-frac">${met.awayHits}/${met.awayPlayed}</span>` +
      `</span>` +
      `</span>` +
      `<span class="analytics-meter-track">` +
      `<span class="analytics-meter-fill" style="width:${met.awayPlayed ? met.awayPct : 0}%"></span>` +
      `</span>` +
      `</span>` +
      `</span>` +
      `<span class="analytics-card-footer">` +
      `<span class="analytics-baseline">${baselineHtml}</span>` +
      `<span class="analytics-footer-right">` +
      `<span class="analytics-form-pips" aria-label="Last ${met.last5.length} matches">${last5Html}</span>` +
      `<span class="analytics-expand-hint">${met.totalPlayed}g</span>` +
      `</span>` +
      `</span>` +
      `</button>` +
      `<div class="team-fixtures-drawer" data-loaded="false"></div>` +
      `</article>`
    );
  }

  function renderTeamDrawerHtml(name, rec, isWins, isCustom, lg) {
    const met = computeTeamCardMetrics(name, rec, isWins, isCustom, lg);
    const modeCfg = getAnalyticsModeConfig(isWins, isCustom);
    const qualActive = analyticsQualOnly;
    const initialVisible = qualActive ? met.totalHits : met.totalPlayed;

    const controlsHtml =
      `<div class="team-drawer-controls mode-${modeCfg.mode}" data-venue-filter="all" data-qual-filter="${qualActive ? "1" : "0"}">` +
      `<div class="tdc-venue-group" role="group" aria-label="Filter ${esc(name)} matches by venue">` +
      `<button type="button" class="tdc-pill active" data-drawer-venue="all" aria-pressed="true">All <span class="tdc-cnt">${met.totalPlayed}</span></button>` +
      `<button type="button" class="tdc-pill" data-drawer-venue="H" aria-pressed="false">Home <span class="tdc-cnt">${met.homePlayed}</span></button>` +
      `<button type="button" class="tdc-pill" data-drawer-venue="A" aria-pressed="false">Away <span class="tdc-cnt">${met.awayPlayed}</span></button>` +
      `</div>` +
      `<div class="tdc-right-group">` +
      `<button type="button" class="tdc-qual-btn${qualActive ? " active" : ""}" data-drawer-qual="toggle" aria-pressed="${qualActive ? "true" : "false"}">` +
      `<span class="aqt-dot" aria-hidden="true"></span> ${esc(modeCfg.qualToggleLabel)}` +
      `</button>` +
      `<span class="tdc-showing">Showing <strong class="tdc-visible-count">${initialVisible}</strong> of ${met.totalPlayed}</span>` +
      `</div>` +
      `</div>`;

    const cardsHtml = met.allEntries
      .map((entry) =>
        renderAnalyticsMatchCard(entry, name, isWins, isCustom, modeCfg),
      )
      .join("");

    return (
      controlsHtml +
      `<div class="analytics-matches-grid">${cardsHtml}</div>` +
      `<div class="tdc-empty-msg" hidden>No matches match the active venue or qualifying filter.</div>`
    );
  }

  function renderAnalyticsMatchCard(
    entry,
    focusTeam,
    isWins,
    isCustom,
    modeCfg,
  ) {
    const m = entry.m;
    const hTeam = teamName(m[M.HOME]);
    const aTeam = teamName(m[M.AWAY]);
    const fthg = m[M.FTHG] != null ? m[M.FTHG] : "\u2013";
    const ftag = m[M.FTAG] != null ? m[M.FTAG] : "\u2013";
    const hthg = m[M.HTHG] != null ? m[M.HTHG] : "\u2013";
    const htag = m[M.HTAG] != null ? m[M.HTAG] : "\u2013";

    const res = entry.isHome
      ? m[M.FTR] === "H"
        ? "W"
        : m[M.FTR] === "A"
          ? "L"
          : "D"
      : m[M.FTR] === "A"
        ? "W"
        : m[M.FTR] === "H"
          ? "L"
          : "D";
    const resCls = res === "W" ? "bw" : res === "L" ? "bl" : "bd";

    const qualChipHtml = entry.hit
      ? `<span class="am-qual-chip mode-${modeCfg.mode}">\u2713 ${esc(modeCfg.qualChipText)}</span>`
      : "";

    let cornersFooterHtml = "";
    if (!isWins && !isCustom) {
      const hc = m[M.HC] != null ? m[M.HC] : "\u2013";
      const ac = m[M.AC] != null ? m[M.AC] : "\u2013";
      const tc = m[M.TC] != null ? m[M.TC] : "\u2013";
      cornersFooterHtml =
        `<div class="am-corners-bar">` +
        `<span class="am-crn-label">CORNERS</span>` +
        `<span class="am-crn-split">${hc}H &ndash; ${ac}A</span>` +
        `<strong class="am-crn-tot${entry.hit ? " hit" : ""}">${tc} tot</strong>` +
        `</div>`;
    }

    return (
      `<article class="am-card${entry.hit ? " am-qual mode-" + modeCfg.mode : " am-nonqual"}" ` +
      `data-venue="${entry.isHome ? "H" : "A"}" data-qual="${entry.hit ? "1" : "0"}">` +
      `<div class="am-top">` +
      `<span class="am-date" title="${esc(m[M.DATE])}">${esc(formatFixtureDateShort(m[M.DATE]))}</span>` +
      `<span class="am-top-badges">` +
      `<span class="am-venue-pill ${entry.isHome ? "venue-h" : "venue-a"}">${entry.isHome ? "HOME" : "AWAY"}</span>` +
      `<span class="am-res-badge b ${resCls}">${res}</span>` +
      qualChipHtml +
      `</span>` +
      `</div>` +
      `<div class="am-scoreboard">` +
      `<div class="am-team-row${entry.isHome ? " is-focus-team" : ""}">` +
      `<span class="am-team-id">` +
      getTeamBadgeHtml(hTeam, "am-team-logo") +
      `<span class="am-team-name" title="${esc(hTeam)}">${esc(hTeam)}</span>` +
      `</span>` +
      `<span class="am-scores">` +
      `<strong class="am-ft-num">${fthg}</strong>` +
      `<span class="am-ht-num" title="Half-Time">(${hthg})</span>` +
      `</span>` +
      `</div>` +
      `<div class="am-team-row${!entry.isHome ? " is-focus-team" : ""}">` +
      `<span class="am-team-id">` +
      getTeamBadgeHtml(aTeam, "am-team-logo") +
      `<span class="am-team-name" title="${esc(aTeam)}">${esc(aTeam)}</span>` +
      `</span>` +
      `<span class="am-scores">` +
      `<strong class="am-ft-num">${ftag}</strong>` +
      `<span class="am-ht-num" title="Half-Time">(${htag})</span>` +
      `</span>` +
      `</div>` +
      `</div>` +
      cornersFooterHtml +
      `</article>`
    );
  }

  // ── Coupon Decision Hub & Expanded Model Standouts ────────────
  function buildCouponLegContext(leg, item) {
    var pickMeta = getCouponPickMeta(leg);
    var pred = item ? item.pred : null;
    var fix = item ? item.fix : null;
    var prob = Number(leg.prob) || 50;
    var odds =
      leg.odds && parseFloat(leg.odds) > 1 ? parseFloat(leg.odds) : null;
    var fair = parseFloat(leg.fairOdds) || (prob > 0 ? 100 / prob : 2);
    var edge =
      leg.edge != null && !isNaN(parseFloat(leg.edge))
        ? parseFloat(leg.edge)
        : null;

    if (pred) {
      if (leg.pick === "1" && pred.edgeH != null) edge = pred.edgeH;
      else if (leg.pick === "X" && pred.edgeD != null) edge = pred.edgeD;
      else if (leg.pick === "2" && pred.edgeA != null) edge = pred.edgeA;
      else if (leg.pick === "BTTS" && pred.edgeBttsYes != null)
        edge = pred.edgeBttsYes;
    }

    var injH = fix && fix.inj && fix.inj.h ? fix.inj.h.length : 0;
    var injA = fix && fix.inj && fix.inj.a ? fix.inj.a.length : 0;
    var isDerby = Boolean(fix && fix.derby);
    var isCupTie = Boolean((item && item.isCup) || leg.isCup);
    var strongDraw = Boolean(
      pred && pred.drawSignal && pred.drawSignal.level === "strong",
    );
    var cupUpsetHigh = Boolean(
      isCupTie &&
      pred &&
      pred.cupSafeguard &&
      pred.cupSafeguard.upsetLevel === "high",
    );

    // Risk & value flags
    var flags = [];
    if (edge != null && edge >= 3.0) {
      flags.push({
        label: "+" + edge.toFixed(1) + "% Edge",
        tone: "value",
      });
    }
    if (strongDraw && (leg.pick === "1" || leg.pick === "2")) {
      flags.push({ label: "Draw Risk", tone: "warn" });
    } else if (strongDraw && leg.pick === "X") {
      flags.push({ label: "Strong Draw Signal", tone: "value" });
    }
    if (injH >= 3 || injA >= 3) {
      flags.push({
        label: "Inj: " + injH + " / " + injA + " out",
        tone: "warn",
      });
    }
    if (isDerby) {
      flags.push({ label: "Derby", tone: "info" });
    }
    if (cupUpsetHigh) {
      flags.push({ label: "Cup Upset Risk", tone: "warn" });
    } else if (isCupTie) {
      flags.push({ label: "Cup Tie", tone: "info" });
    }

    // Verdict tier for this individual selection
    var verdictLabel = "Balanced";
    var verdictTone = "balanced";
    if (prob >= 60 && (edge == null || edge >= -2)) {
      verdictLabel = "High Confidence";
      verdictTone = "strong";
    } else if (edge != null && edge >= 4.0 && prob >= 40) {
      verdictLabel = "Strong Value";
      verdictTone = "value";
    } else if (prob < 38) {
      verdictLabel = "High Risk";
      verdictTone = "risk";
    } else if (prob >= 50) {
      verdictLabel = "Solid Pick";
      verdictTone = "solid";
    }

    // Concise factual reasoning bullets
    var reasons = [];
    var fairFrac = decimalToFractional(fair);
    if (odds) {
      var mktFrac = decimalToFractional(odds);
      var edgePart =
        edge != null
          ? " (" + (edge >= 0 ? "+" : "") + edge.toFixed(1) + "% vs market)"
          : "";
      reasons.push(
        "Model rates " +
          pickMeta.full +
          " at " +
          prob +
          "% (Fair " +
          fairFrac +
          ") against bookmaker " +
          mktFrac +
          edgePart +
          ".",
      );
    } else {
      reasons.push(
        "Model probability is " +
          prob +
          "% (implied fair odds " +
          fairFrac +
          "; no bookmaker line available).",
      );
    }

    if (pred) {
      var totalXg = (pred.lambda + pred.mu).toFixed(2);
      reasons.push(
        "Expected Goals: " +
          leg.home +
          " " +
          pred.lambda.toFixed(2) +
          " vs " +
          leg.away +
          " " +
          pred.mu.toFixed(2) +
          " (Total " +
          totalXg +
          " xG · 1H " +
          (pred.lambda1H != null ? pred.lambda1H.toFixed(2) : "—") +
          ").",
      );
      if (leg.pick === "BTTS" && item && item.bttsPct != null) {
        reasons.push(
          "Self-learning BTTS signal is " +
            item.bttsPct +
            "% (threshold " +
            BTTS_PICK_THRESH +
            "%) driven by dual scoring rates.",
        );
      } else if ((leg.pick === "HT05" || leg.pick === "HTO15") && item) {
        reasons.push(
          "First-half profile: 1H Goal " +
            (item.htGoalPct != null ? item.htGoalPct + "%" : "—") +
            " · 1H O1.5 " +
            (item.htO15Pct != null ? item.htO15Pct + "%" : "—") +
            " (Exp 1H: " +
            (pred.lambda1H != null ? pred.lambda1H.toFixed(2) : "—") +
            "g).",
        );
      } else if (leg.pick === "C10" && item) {
        reasons.push(
          "Corner projection: " +
            (pred.lambdaCorners != null
              ? pred.lambdaCorners.toFixed(1) + " expected corners"
              : "projected high") +
            " · 10+ Corners rated " +
            (item.c10Pct != null ? item.c10Pct + "%" : "—") +
            ".",
        );
      }
      reasons.push(
        (pred.h2hLen > 0
          ? "Calibrated on " + pred.h2hLen + " H2H meetings"
          : "Form & Poisson baseline (no recent H2H)") +
          " · Venue sample: H " +
          pred.homeMatches +
          " / A " +
          pred.awayMatches +
          " games.",
      );
      if (strongDraw && (leg.pick === "1" || leg.pick === "2")) {
        reasons.push(
          "Caution: Strong Draw Signal active (" +
            pred.drawSignal.probD +
            "% draw probability with evenly matched xG/xGA).",
        );
      }
      if (injH > 0 || injA > 0) {
        reasons.push(
          "Availability watch: " +
            leg.home +
            " " +
            injH +
            " out · " +
            leg.away +
            " " +
            injA +
            " out.",
        );
      }
      if (isCupTie && pred.cupSafeguard) {
        reasons.push(
          "Cup Underdog Safeguard: " +
            pred.cupSafeguard.doubleChanceCode +
            " " +
            pred.cupSafeguard.underdogDoubleChance.toFixed(1) +
            "% (Upset score " +
            pred.cupSafeguard.upsetScore +
            ").",
        );
      }
    } else {
      reasons.push(
        "Fixture is no longer in the live upcoming feed; showing saved selection metrics.",
      );
    }

    return {
      pickMeta: pickMeta,
      pred: pred,
      fix: fix,
      prob: prob,
      odds: odds,
      fair: fair,
      edge: edge,
      injH: injH,
      injA: injA,
      isDerby: isDerby,
      isCupTie: isCupTie,
      strongDraw: strongDraw,
      cupUpsetHigh: cupUpsetHigh,
      flags: flags,
      verdictLabel: verdictLabel,
      verdictTone: verdictTone,
      reasons: reasons,
    };
  }

  function renderCouponPortfolioBarHtml(cache, metrics, legContexts) {
    var accTypeTitle =
      COUPON_SLIP.length === 1
        ? "Single Selection"
        : COUPON_SLIP.length + "-Fold Overview";

    var valueCount = 0;
    var cautionCount = 0;
    legContexts.forEach(function (ctx) {
      if (ctx.edge != null && ctx.edge >= 3.0) valueCount++;
      if (
        ctx.injH >= 3 ||
        ctx.injA >= 3 ||
        ctx.cupUpsetHigh ||
        (ctx.strongDraw &&
          (ctx.pickMeta.code === "1" || ctx.pickMeta.code === "2"))
      ) {
        cautionCount++;
      }
    });

    var evBadgeHtml =
      metrics.portfolioEvPct != null
        ? '<span class="coupon-ev-pill ' +
          (metrics.portfolioEvPct >= 0 ? "is-pos" : "is-neg") +
          '">' +
          (metrics.portfolioEvPct >= 0 ? "+" : "") +
          metrics.portfolioEvPct.toFixed(1) +
          "% Model EV</span>"
        : '<span class="coupon-ev-pill is-neutral">Fair Odds Basis</span>';

    var weakestHtml = "";
    if (metrics.weakestLeg && metrics.probWithoutWeakest != null) {
      var wLeg = metrics.weakestLeg;
      var wMeta = getCouponPickMeta(wLeg);
      var liftStr =
        metrics.probWithoutWeakest >= 10
          ? metrics.probWithoutWeakest.toFixed(1)
          : metrics.probWithoutWeakest.toFixed(2);
      weakestHtml =
        '<div class="coupon-weakest-alert" role="status">' +
        '<div class="coupon-weakest-text">' +
        '<span class="coupon-weakest-tag">WEAKEST LEG</span>' +
        "<span><strong>" +
        esc(wLeg.home) +
        " vs " +
        esc(wLeg.away) +
        "</strong> (" +
        esc(wMeta.short) +
        " · " +
        wLeg.prob +
        "%) — dropping lifts win chance from <strong>" +
        metrics.formattedProbPct +
        "%</strong> &rarr; <strong>" +
        liftStr +
        "%</strong></span>" +
        "</div>" +
        '<button type="button" class="coupon-drop-weakest-btn" data-action="drop-weakest-leg" data-mid="' +
        esc(wLeg.matchId) +
        '">Drop Weakest</button>' +
        "</div>";
    }

    return (
      '<div class="coupon-portfolio-bar">' +
      '<div class="coupon-portfolio-grid">' +
      '<div class="coupon-portfolio-cell is-prob">' +
      '<div class="coupon-portfolio-head">' +
      '<span class="coupon-portfolio-label">' +
      esc(accTypeTitle) +
      " Win Chance</span>" +
      '<span class="coupon-risk-pill is-' +
      metrics.riskTone +
      '">' +
      esc(metrics.riskTier) +
      "</span>" +
      "</div>" +
      '<div class="coupon-portfolio-big-row">' +
      '<strong class="coupon-portfolio-prob-val">' +
      metrics.formattedProbPct +
      "%</strong>" +
      '<span class="coupon-portfolio-sub">' +
      valueCount +
      " value " +
      (valueCount === 1 ? "edge" : "edges") +
      " · " +
      cautionCount +
      " caution " +
      (cautionCount === 1 ? "flag" : "flags") +
      "</span>" +
      "</div>" +
      '<div class="coupon-acc-meter-bg">' +
      '<div class="coupon-acc-meter-fill" style="width:' +
      Math.min(100, Math.max(2, metrics.accProbPct)) +
      "%;background:" +
      metrics.meterColor +
      ';"></div>' +
      "</div>" +
      "</div>" +
      '<div class="coupon-portfolio-cell is-odds">' +
      '<div class="coupon-portfolio-head">' +
      '<span class="coupon-portfolio-label">Combined Odds vs Model</span>' +
      evBadgeHtml +
      "</div>" +
      '<div class="coupon-odds-pair">' +
      '<div class="coupon-odds-stat">' +
      '<span class="coupon-odds-stat-lbl">Combined</span>' +
      '<strong class="coupon-odds-stat-val is-primary">' +
      esc(
        metrics.displayMktOdds !== "—"
          ? metrics.displayMktOdds
          : metrics.displayFairOdds,
      ) +
      "</strong>" +
      "</div>" +
      '<div class="coupon-odds-stat">' +
      '<span class="coupon-odds-stat-lbl">Model Fair</span>' +
      '<strong class="coupon-odds-stat-val">' +
      esc(metrics.displayFairOdds) +
      "</strong>" +
      "</div>" +
      "</div>" +
      "</div>" +
      '<div class="coupon-portfolio-cell is-stake">' +
      '<div class="coupon-portfolio-head">' +
      '<label class="coupon-portfolio-label" for="coupon-overview-stake-input">Stake &amp; Return</label>' +
      '<span class="coupon-profit-chip">Profit <strong class="coupon-profit-amount">£' +
      metrics.potentialProfit +
      "</strong></span>" +
      "</div>" +
      '<div class="coupon-inline-stake">' +
      '<div class="coupon-stake-input-wrap is-compact">' +
      '<span class="coupon-currency-symbol">£</span>' +
      '<input type="number" id="coupon-overview-stake-input" class="coupon-stake-input" min="1" step="1" value="' +
      couponStake +
      '" />' +
      "</div>" +
      '<div class="coupon-inline-payout">' +
      '<span class="coupon-inline-payout-lbl">Payout</span>' +
      '<strong class="coupon-payout-amount">£' +
      metrics.potentialReturn +
      "</strong>" +
      "</div>" +
      "</div>" +
      "</div>" +
      "</div>" +
      weakestHtml +
      "</div>"
    );
  }

  function renderCouponDecisionCardHtml(leg, item, ctx, isWeakest) {
    var pred = ctx.pred;
    var effOddsFrac = decimalToFractional(ctx.odds ? ctx.odds : ctx.fair);
    var fairOddsFrac = decimalToFractional(ctx.fair);

    var marketOptions = item
      ? [
          { pick: "1", label: "1", prob: pred.probH },
          { pick: "X", label: "X", prob: pred.probD },
          { pick: "2", label: "2", prob: pred.probA },
          { pick: "BTTS", label: "BTTS", prob: item.bttsPct },
          { pick: "HT05", label: "1H", prob: item.htGoalPct },
          { pick: "HTO15", label: "O1.5", prob: item.htO15Pct },
          { pick: "C10", label: "10+ Crn", prob: item.c10Pct },
        ]
      : [];

    var marketSwitcherHtml = item
      ? '<div class="cdc-market-switcher" role="group" aria-label="Change selected market for ' +
        esc(leg.home) +
        " vs " +
        esc(leg.away) +
        '">' +
        marketOptions
          .filter(function (opt) {
            return opt.prob != null;
          })
          .map(function (opt) {
            var act = leg.pick === opt.pick;
            return (
              '<button type="button" class="cdc-market-pill' +
              (act ? " active" : "") +
              '" data-action="switch-leg-pick" data-mid="' +
              esc(leg.matchId) +
              '" data-pick="' +
              opt.pick +
              '" aria-pressed="' +
              (act ? "true" : "false") +
              '">' +
              '<span class="cdc-mp-code">' +
              opt.label +
              "</span>" +
              '<span class="cdc-mp-pct">' +
              opt.prob +
              "%</span>" +
              "</button>"
            );
          })
          .join("") +
        "</div>"
      : "";

    var flagsHtml = ctx.flags.length
      ? '<div class="cdc-flags">' +
        ctx.flags
          .map(function (fl) {
            return (
              '<span class="cdc-flag is-' +
              fl.tone +
              '">' +
              esc(fl.label) +
              "</span>"
            );
          })
          .join("") +
        "</div>"
      : "";

    var xgBlockHtml = pred
      ? '<div class="cdc-xg-block">' +
        '<div class="cdc-xg-row">' +
        "<span>xG <strong>" +
        pred.lambda.toFixed(2) +
        "</strong> &ndash; <strong>" +
        pred.mu.toFixed(2) +
        "</strong></span>" +
        '<span class="cdc-xg-split">1X2: ' +
        pred.probH +
        "% / " +
        pred.probD +
        "% / " +
        pred.probA +
        "%</span>" +
        "</div>" +
        '<div class="coupon-xg-bar-container" aria-hidden="true">' +
        '<div class="coupon-xg-bar-home" style="width:' +
        pred.probH +
        '%;"></div>' +
        '<div class="coupon-xg-bar-draw" style="width:' +
        pred.probD +
        '%;"></div>' +
        '<div class="coupon-xg-bar-away" style="width:' +
        pred.probA +
        '%;"></div>' +
        "</div>" +
        "</div>"
      : "";

    var signalsHtml = item
      ? '<div class="cdc-signals-grid">' +
        '<div class="cdc-sig-item"><span class="cdc-sig-lbl">1H Goal</span><strong class="cdc-sig-val' +
        (item.htGoalPct != null && item.htGoalPct >= 70 ? " is-high" : "") +
        '">' +
        (item.htGoalPct != null ? item.htGoalPct + "%" : "—") +
        "</strong></div>" +
        '<div class="cdc-sig-item"><span class="cdc-sig-lbl">1H O1.5</span><strong class="cdc-sig-val' +
        (item.htO15Pct != null && item.htO15Pct >= 45 ? " is-high" : "") +
        '">' +
        (item.htO15Pct != null ? item.htO15Pct + "%" : "—") +
        "</strong></div>" +
        '<div class="cdc-sig-item"><span class="cdc-sig-lbl">BTTS</span><strong class="cdc-sig-val' +
        (item.bttsPct != null && item.bttsPct >= BTTS_PICK_THRESH
          ? " is-high"
          : "") +
        '">' +
        (item.bttsPct != null ? item.bttsPct + "%" : "—") +
        "</strong></div>" +
        '<div class="cdc-sig-item"><span class="cdc-sig-lbl">10+ Crn</span><strong class="cdc-sig-val' +
        (item.c10Pct != null && item.c10Pct >= 55 ? " is-alt" : "") +
        '">' +
        (item.c10Pct != null ? item.c10Pct + "%" : "—") +
        "</strong></div>" +
        '<div class="cdc-sig-item"><span class="cdc-sig-lbl">H2H</span><strong class="cdc-sig-val">' +
        (pred.h2hLen > 0 ? pred.h2hLen + " gms" : "Form") +
        "</strong></div>" +
        "</div>"
      : "";

    return (
      '<article class="coupon-decision-card' +
      (isWeakest ? " is-weakest" : "") +
      '" data-match-id="' +
      esc(leg.matchId) +
      '">' +
      '<header class="cdc-header">' +
      '<div class="cdc-meta-left">' +
      '<span class="cdc-league">' +
      getLeagueCrestHtml(leg.league, "coupon-league-logo") +
      "<span>" +
      esc(leg.league) +
      "</span></span>" +
      '<span class="cdc-kickoff">' +
      esc(leg.date) +
      (leg.time ? " · " + esc(leg.time) : "") +
      "</span>" +
      "</div>" +
      '<div class="cdc-meta-right">' +
      (isWeakest
        ? '<span class="cdc-verdict-pill is-weakest">Weakest Leg</span>'
        : '<span class="cdc-verdict-pill is-' +
          ctx.verdictTone +
          '">' +
          esc(ctx.verdictLabel) +
          "</span>") +
      '<button type="button" class="cdc-remove-btn" data-action="remove-leg" data-mid="' +
      esc(leg.matchId) +
      '" aria-label="Remove ' +
      esc(leg.home) +
      " vs " +
      esc(leg.away) +
      ' from overview">&times;</button>' +
      "</div>" +
      "</header>" +
      '<div class="cdc-matchup">' +
      '<div class="cdc-team is-home">' +
      getTeamBadgeHtml(leg.home, "cdc-team-crest") +
      '<h3 class="cdc-team-name">' +
      esc(leg.home) +
      "</h3>" +
      "</div>" +
      '<span class="cdc-vs" aria-hidden="true">VS</span>' +
      '<div class="cdc-team is-away">' +
      getTeamBadgeHtml(leg.away, "cdc-team-crest") +
      '<h3 class="cdc-team-name">' +
      esc(leg.away) +
      "</h3>" +
      "</div>" +
      "</div>" +
      '<div class="cdc-pick-banner">' +
      '<div class="cdc-pick-main">' +
      '<span class="cdc-pick-tag is-' +
      ctx.pickMeta.tone +
      '">' +
      esc(ctx.pickMeta.market) +
      "</span>" +
      '<strong class="cdc-pick-title">' +
      esc(ctx.pickMeta.full) +
      "</strong>" +
      "</div>" +
      '<div class="cdc-pick-nums">' +
      '<span class="cdc-prob-val">' +
      ctx.prob +
      "%</span>" +
      '<span class="cdc-odds-val" title="Market odds (or model fair odds)">' +
      (ctx.odds ? "Mkt " + effOddsFrac : "Fair " + fairOddsFrac) +
      "</span>" +
      "</div>" +
      "</div>" +
      flagsHtml +
      marketSwitcherHtml +
      xgBlockHtml +
      signalsHtml +
      '<details class="coupon-reason-details">' +
      '<summary class="coupon-reason-summary"><span>Model Reasoning &amp; Context</span></summary>' +
      '<div class="coupon-reason-body">' +
      '<ul class="coupon-reason-list">' +
      ctx.reasons
        .map(function (r) {
          return "<li>" + esc(r) + "</li>";
        })
        .join("") +
      "</ul>" +
      "</div>" +
      "</details>" +
      "</article>"
    );
  }

  function renderCouponCompareTableHtml(cache, metrics, legContexts) {
    var rowsHtml = COUPON_SLIP.map(function (leg, idx) {
      var item = cache.byMatchId.get(leg.matchId) || null;
      var ctx = legContexts[idx];
      var pred = ctx.pred;
      var isWeakest = Boolean(
        metrics.weakestLeg && metrics.weakestLeg.matchId === leg.matchId,
      );
      var oddsHtml = ctx.odds
        ? '<span class="cct-odds-val"><span class="cct-odds-main">' +
          esc(decimalToFractional(ctx.odds)) +
          '</span><span class="cct-odds-fair">(Fair ' +
          esc(decimalToFractional(ctx.fair)) +
          ")</span></span>"
        : '<span class="cct-odds-val"><span class="cct-odds-main">Fair ' +
          esc(decimalToFractional(ctx.fair)) +
          "</span></span>";
      var edgeTxt =
        ctx.edge != null
          ? (ctx.edge >= 0 ? "+" : "") + ctx.edge.toFixed(1) + "%"
          : "—";
      var edgeCls =
        ctx.edge != null && ctx.edge >= 2.5
          ? " is-pos"
          : ctx.edge != null && ctx.edge <= -4
            ? " is-neg"
            : "";
      var xgTxt = pred
        ? pred.lambda.toFixed(2) + " – " + pred.mu.toFixed(2)
        : "—";
      var secTxt = item
        ? (item.bttsPct != null ? item.bttsPct + "%" : "—") +
          " · " +
          (item.htGoalPct != null ? item.htGoalPct + "%" : "—") +
          " · " +
          (item.c10Pct != null ? item.c10Pct + "%" : "—")
        : "—";
      var flagsTxt = ctx.flags.length
        ? ctx.flags
            .map(function (f) {
              return (
                '<span class="cdc-flag is-' +
                f.tone +
                '">' +
                esc(f.label) +
                "</span>"
              );
            })
            .join("")
        : '<span class="cct-muted">Clean</span>';

      return (
        '<tr class="' +
        (isWeakest ? "is-weakest-row" : "") +
        '">' +
        '<th scope="row">' +
        '<div class="cct-fixture-cell">' +
        '<span class="cct-match-name">' +
        esc(leg.home) +
        " vs " +
        esc(leg.away) +
        "</span>" +
        '<span class="cct-match-meta">' +
        getLeagueCrestHtml(leg.league, "cct-league-crest") +
        "<span>" +
        esc(leg.league) +
        " · " +
        esc(leg.date) +
        (leg.time ? " " + esc(leg.time) : "") +
        "</span></span>" +
        "</div>" +
        "</th>" +
        '<td><span class="cdc-pick-tag is-' +
        ctx.pickMeta.tone +
        '">' +
        esc(ctx.pickMeta.short) +
        "</span></td>" +
        '<td><span class="cct-prob-val">' +
        (isWeakest ? '<span class="cct-weak-tag">Weakest</span>' : "") +
        '<strong class="cct-prob' +
        (isWeakest ? " is-weakest" : "") +
        '">' +
        ctx.prob +
        "%</strong></span></td>" +
        '<td class="cct-mono cct-odds-cell">' +
        oddsHtml +
        "</td>" +
        '<td class="cct-mono' +
        edgeCls +
        '">' +
        esc(edgeTxt) +
        "</td>" +
        '<td class="cct-mono">' +
        esc(xgTxt) +
        "</td>" +
        '<td class="cct-mono">' +
        esc(secTxt) +
        "</td>" +
        '<td class="cct-signals-cell"><div class="cct-flags">' +
        flagsTxt +
        "</div></td>" +
        '<td class="cct-action-cell"><button type="button" class="cdc-remove-btn" data-action="remove-leg" data-mid="' +
        esc(leg.matchId) +
        '" aria-label="Remove ' +
        esc(leg.home) +
        " vs " +
        esc(leg.away) +
        '">&times;</button></td>' +
        "</tr>"
      );
    }).join("");

    return (
      '<div tabindex="0" role="region" aria-labelledby="coupon-compare-caption" class="coupon-compare-wrap">' +
      '<table class="coupon-compare-table">' +
      '<caption id="coupon-compare-caption" class="sr-only">Side-by-side decision overview of selected Hot Picks fixtures</caption>' +
      "<thead><tr>" +
      '<th scope="col">Fixture</th>' +
      '<th scope="col">Selection</th>' +
      '<th scope="col">Model %</th>' +
      '<th scope="col">Odds / Fair</th>' +
      '<th scope="col">Edge</th>' +
      '<th scope="col">xG Split</th>' +
      '<th scope="col">BTTS · 1H · Crn</th>' +
      '<th scope="col">Signals</th>' +
      '<th scope="col"><span class="sr-only">Remove</span></th>' +
      "</tr></thead>" +
      "<tbody>" +
      rowsHtml +
      "</tbody>" +
      "</table>" +
      "</div>"
    );
  }

  function renderCouponOverviewInnerHtml(cache, metrics) {
    var hasLegs = COUPON_SLIP.length > 0;
    var legContexts = COUPON_SLIP.map(function (leg) {
      return buildCouponLegContext(
        leg,
        cache.byMatchId.get(leg.matchId) || null,
      );
    });

    var headerHtml =
      '<div class="coupon-overview-header">' +
      '<div class="coupon-overview-title-wrap">' +
      '<h2 class="coupon-section-title">My Selections Overview</h2>' +
      '<span class="coupon-count-pill">' +
      COUPON_SLIP.length +
      (COUPON_SLIP.length === 1 ? " fixture" : " fixtures") +
      "</span>" +
      "</div>" +
      (hasLegs
        ? '<div class="coupon-overview-actions">' +
          '<div class="coupon-view-toggle" role="group" aria-label="Selections view mode">' +
          '<button type="button" class="coupon-view-btn' +
          (couponOverviewMode === "cards" ? " active" : "") +
          '" data-coupon-view-mode="cards" aria-pressed="' +
          (couponOverviewMode === "cards" ? "true" : "false") +
          '">Cards</button>' +
          '<button type="button" class="coupon-view-btn' +
          (couponOverviewMode === "table" ? " active" : "") +
          '" data-coupon-view-mode="table" aria-pressed="' +
          (couponOverviewMode === "table" ? "true" : "false") +
          '">Table</button>' +
          "</div>" +
          '<button type="button" class="coupon-action-btn is-copy" id="coupon-copy-btn" data-action="copy-slip">Copy Summary</button>' +
          '<button type="button" class="coupon-action-btn is-clear" data-action="clear-slip">Clear All</button>' +
          '<button type="button" class="coupon-add-fixture-btn" data-action="open-coupon-picker">+ Add Fixture</button>' +
          "</div>"
        : "") +
      "</div>";

    if (!hasLegs) {
      return (
        headerHtml +
        '<div class="coupon-overview-empty">' +
        '<div class="coupon-overview-empty-body">' +
        "<h3>Match Intelligence &amp; Analytics</h3>" +
        '<p class="coupon-overview-empty-lead">Construct a personalised fixture analysis board to evaluate model forecasts, market efficiency and statistical performance across domestic leagues and cup competitions.</p>' +
        "<p>Compare predictive probabilities, model-derived fair odds, bookmaker market prices, expected goals (xG), BTTS projections, first-half goal metrics, corner forecasts, injury impact and multi-leg exposure \u2014 All within a unified analytical dashboard.</p>" +
        '<div class="coupon-overview-empty-actions">' +
        '<button type="button" class="coupon-add-fixture-btn" data-action="open-coupon-picker">+ Add Fixtures Now</button>' +
        "</div>" +
        '<div class="coupon-overview-empty-hints">' +
        '<p class="coupon-overview-empty-hint">Explore high-confidence model selections or assess upcoming fixtures using 1/X/2 outcome probabilities, statistical indicators and predictive strength ratings.</p>' +
        '<p class="coupon-overview-empty-tagline">Data-driven insights. Probability-led analysis. Smarter decisions.</p>' +
        "</div>" +
        "</div>" +
        "</div>"
      );
    }

    var portfolioHtml = renderCouponPortfolioBarHtml(
      cache,
      metrics,
      legContexts,
    );
    var bodyHtml =
      couponOverviewMode === "table"
        ? renderCouponCompareTableHtml(cache, metrics, legContexts)
        : '<div class="coupon-decision-grid">' +
          COUPON_SLIP.map(function (leg, idx) {
            var item = cache.byMatchId.get(leg.matchId) || null;
            var isWeakest = Boolean(
              metrics.weakestLeg && metrics.weakestLeg.matchId === leg.matchId,
            );
            return renderCouponDecisionCardHtml(
              leg,
              item,
              legContexts[idx],
              isWeakest,
            );
          }).join("") +
          "</div>";

    return headerHtml + portfolioHtml + bodyHtml;
  }

  function computeCouponStandoutBuckets(items) {
    var buckets = {
      all: [],
      value: [],
      confidence: [],
      o25: [],
      safe: [],
      btts: [],
      ht: [],
      corners: [],
      draw: [],
    };

    items.forEach(function (item) {
      var fix = item.fix;
      var pred = item.pred;

      // 1. 1X2 candidates (Value & High Confidence)
      var outrights = [
        {
          pick: "1",
          prob: pred.probH,
          odds: pred.oddsH,
          fair: pred.fairOddsH,
          edge: pred.edgeH || 0,
        },
        {
          pick: "X",
          prob: pred.probD,
          odds: pred.oddsD,
          fair: pred.fairOddsD,
          edge: pred.edgeD || 0,
        },
        {
          pick: "2",
          prob: pred.probA,
          odds: pred.oddsA,
          fair: pred.fairOddsA,
          edge: pred.edgeA || 0,
        },
      ];

      var bestVal = outrights.slice().sort(function (a, b) {
        return b.edge * 2.2 + b.prob * 0.45 - (a.edge * 2.2 + a.prob * 0.45);
      })[0];
      if (bestVal && bestVal.edge >= 2.5 && bestVal.prob >= 36) {
        var valLeg = buildCouponLegFromItem(item, bestVal.pick);
        buckets.value.push({
          cat: "value",
          badge: "VALUE 1X2",
          tone: "value",
          item: item,
          leg: valLeg,
          score: bestVal.edge * 2.4 + bestVal.prob * 0.55,
          highlight:
            "+" +
            bestVal.edge.toFixed(1) +
            "% edge over bookmaker · Model " +
            bestVal.prob +
            "%",
        });
      }

      var bestConf = outrights.slice().sort(function (a, b) {
        return (
          b.prob +
          (b.edge > 0 ? b.edge * 1.4 : 0) -
          (a.prob + (a.edge > 0 ? a.edge * 1.4 : 0))
        );
      })[0];
      if (bestConf && bestConf.prob >= 54) {
        var confLeg = buildCouponLegFromItem(item, bestConf.pick);
        buckets.confidence.push({
          cat: "confidence",
          badge: "HIGH CONF",
          tone: "strong",
          item: item,
          leg: confLeg,
          score: bestConf.prob + (bestConf.edge > 0 ? bestConf.edge * 1.4 : 0),
          highlight:
            "Model " +
            bestConf.prob +
            "% win probability · xG " +
            pred.lambda.toFixed(2) +
            " vs " +
            pred.mu.toFixed(2),
        });
      }

      // 2. BTTS (58%+)
      if (item.bttsPct != null && item.bttsPct >= BTTS_PICK_THRESH) {
        var bttsLeg = buildCouponLegFromItem(item, "BTTS");
        var bEdge =
          pred.edgeBttsYes != null && pred.edgeBttsYes > 0
            ? pred.edgeBttsYes
            : 0;
        buckets.btts.push({
          cat: "btts",
          badge: "BTTS YES",
          tone: "green",
          item: item,
          leg: bttsLeg,
          score: item.bttsPct + bEdge * 1.8,
          highlight:
            "BTTS Yes " +
            item.bttsPct +
            "% · Exp Goals " +
            pred.lambda.toFixed(2) +
            " & " +
            pred.mu.toFixed(2),
        });
      }

      // 2b. Over / Under 2.5 Goals (self-learned O2.5 >= 60% or U2.5 >= 58%)
      if (pred.probO25 != null && pred.probO25 >= 60) {
        var o25Leg = buildCouponLegFromItem(item, "O25");
        var oEdge = pred.edgeO25 != null && pred.edgeO25 > 0 ? pred.edgeO25 : 0;
        buckets.o25.push({
          cat: "o25",
          badge: "OVER 2.5",
          tone: "green",
          item: item,
          leg: o25Leg,
          score: pred.probO25 + oEdge * 1.8,
          highlight:
            "Over 2.5 " +
            pred.probO25.toFixed(1) +
            "% · Exp Goals " +
            (pred.lambda + pred.mu).toFixed(2),
        });
      } else if (pred.probU25 != null && pred.probU25 >= 58) {
        var u25Leg = buildCouponLegFromItem(item, "U25");
        var uEdge = pred.edgeU25 != null && pred.edgeU25 > 0 ? pred.edgeU25 : 0;
        buckets.o25.push({
          cat: "o25",
          badge: "UNDER 2.5",
          tone: "amber",
          item: item,
          leg: u25Leg,
          score: pred.probU25 + uEdge * 1.8,
          highlight:
            "Under 2.5 " +
            pred.probU25.toFixed(1) +
            "% · Exp Goals " +
            (pred.lambda + pred.mu).toFixed(2),
        });
      }

      // 2c. Safe Picks: Double Chance (1X/X2 >= 78%) & Draw No Bet (DNB >= 72%)
      if (pred.dcProb != null && pred.dcProb >= 78) {
        var dcLeg = buildCouponLegFromItem(item, pred.dcPick);
        var dnbNote =
          pred.dnbProb != null && pred.dnbProb >= 70
            ? " · " +
              (pred.dnbPick === "DNB1" ? "Home" : "Away") +
              " DNB " +
              pred.dnbProb.toFixed(0) +
              "%"
            : "";
        buckets.safe.push({
          cat: "safe",
          badge: "SAFE " + pred.dcPick,
          tone: "blue",
          item: item,
          leg: dcLeg,
          score: pred.dcProb + (pred.dnbProb ? (pred.dnbProb - 50) * 0.25 : 0),
          highlight:
            "Double Chance " +
            pred.dcPick +
            " " +
            pred.dcProb.toFixed(1) +
            "%" +
            dnbNote,
        });
      } else if (pred.dnbProb != null && pred.dnbProb >= 72) {
        var dnbLeg = buildCouponLegFromItem(item, pred.dnbPick);
        buckets.safe.push({
          cat: "safe",
          badge: pred.dnbPick === "DNB1" ? "HOME DNB" : "AWAY DNB",
          tone: "blue",
          item: item,
          leg: dnbLeg,
          score: pred.dnbProb,
          highlight:
            "Draw No Bet " +
            pred.dnbProb.toFixed(1) +
            "% · Draw " +
            pred.probD +
            "% (void)",
        });
      }

      // 3. First-Half Goals (1H O1.5 >= 42% or 1H Goal >= 74%)
      if (
        (item.htO15Pct != null && item.htO15Pct >= 42) ||
        (item.htGoalPct != null && item.htGoalPct >= 74)
      ) {
        var useO15 = item.htO15Pct != null && item.htO15Pct >= 46;
        var htPick = useO15 ? "HTO15" : "HT05";
        var htLeg = buildCouponLegFromItem(item, htPick);
        buckets.ht.push({
          cat: "ht",
          badge: useO15 ? "1H OVER 1.5" : "1H GOAL",
          tone: "orange",
          item: item,
          leg: htLeg,
          score:
            (item.htO15Pct || 0) * 1.45 +
            (item.htGoalPct || 0) * 0.45 +
            (pred.lambda1H || 0) * 8,
          highlight:
            "1H Goal " +
            (item.htGoalPct != null ? item.htGoalPct + "%" : "—") +
            " · 1H O1.5 " +
            (item.htO15Pct != null ? item.htO15Pct + "%" : "—") +
            " (λ1H " +
            (pred.lambda1H != null ? pred.lambda1H.toFixed(2) : "—") +
            ")",
        });
      }

      // 4. 10+ Corners
      if (item.c10Pct != null && item.c10Pct >= 55) {
        var c10Leg = buildCouponLegFromItem(item, "C10");
        buckets.corners.push({
          cat: "corners",
          badge: "10+ CORNERS",
          tone: "cyan",
          item: item,
          leg: c10Leg,
          score: item.c10Pct + (pred.lambdaCorners || 0) * 1.2,
          highlight:
            "10+ Corners " +
            item.c10Pct +
            "% · Exp " +
            (pred.lambdaCorners != null
              ? pred.lambdaCorners.toFixed(1)
              : "10+") +
            " corners",
        });
      }

      // 5. Draw Watch / Strong Draw
      if (pred.drawSignal) {
        var drawLeg = buildCouponLegFromItem(item, "X");
        var isStrongD = pred.drawSignal.level === "strong";
        buckets.draw.push({
          cat: "draw",
          badge: isStrongD ? "STRONG DRAW" : "DRAW WATCH",
          tone: "amber",
          item: item,
          leg: drawLeg,
          score:
            (isStrongD ? 25 : 0) +
            pred.probD +
            (pred.edgeD && pred.edgeD > 0 ? pred.edgeD * 1.6 : 0),
          highlight:
            "Model Draw " +
            pred.probD +
            "% · Balanced xG (" +
            pred.drawSignal.hXg.toFixed(2) +
            " vs " +
            pred.drawSignal.aXg.toFixed(2) +
            ")",
        });
      }
    });

    [
      "value",
      "confidence",
      "o25",
      "safe",
      "btts",
      "ht",
      "corners",
      "draw",
    ].forEach(function (key) {
      buckets[key].sort(function (a, b) {
        return b.score - a.score;
      });
    });

    // Build balanced cross-market "All Standouts" blend (deduplicated per matchId+pick)
    var seenKeys = new Set();
    var interleaveOrder = [
      "value",
      "confidence",
      "o25",
      "safe",
      "btts",
      "ht",
      "corners",
      "draw",
    ];
    var maxRounds = 8;
    for (var round = 0; round < maxRounds; round++) {
      interleaveOrder.forEach(function (k) {
        var cand = buckets[k][round];
        if (!cand) return;
        var dedupKey = cand.item.matchId + "|" + cand.leg.pick;
        if (seenKeys.has(dedupKey)) return;
        seenKeys.add(dedupKey);
        buckets.all.push(cand);
      });
    }

    return buckets;
  }

  function renderStandoutCardHtml(cand) {
    var item = cand.item;
    var leg = cand.leg;
    var pred = item.pred;
    var ctx = buildCouponLegContext(leg, item);
    var cur = getCouponLeg(item.matchId);
    var isSelected = Boolean(cur && cur.pick === leg.pick);
    var effOdds = decimalToFractional(leg.odds ? leg.odds : leg.fairOdds);
    var edgeBadgeHtml =
      ctx.edge != null && ctx.edge > 0
        ? '<span class="hot-pick-edge-tag" title="Model edge vs bookmaker">+' +
          ctx.edge.toFixed(1) +
          "% Edge</span>"
        : "";

    return (
      '<article class="standout-pick-card' +
      (isSelected ? " has-selected" : "") +
      '" data-match-id="' +
      esc(item.matchId) +
      '">' +
      '<header class="spc-top">' +
      '<div class="spc-cat-row">' +
      '<span class="spc-cat-badge is-' +
      cand.tone +
      '">' +
      esc(cand.badge) +
      "</span>" +
      "</div>" +
      '<div class="spc-meta-row">' +
      '<span class="spc-league">' +
      getLeagueCrestHtml(leg.league, "hot-pick-league-logo") +
      "<span>" +
      esc(leg.league) +
      "</span></span>" +
      renderKickoffBadgeHtml(leg.date, leg.time || "", {
        variant: "fixture",
        extraClass: "spc-kickoff-badge",
      }) +
      "</div>" +
      "</header>" +
      '<div class="spc-matchup">' +
      (() => {
        const hc = getTeamColor(leg.home);
        return (
          '<div class="spc-team is-home' +
          (hc ? " has-club-color" : "") +
          '"' +
          (hc ? ' style="--club-color:' + hc + '"' : "") +
          ">" +
          getTeamBadgeHtml(leg.home, "spc-team-crest") +
          '<span class="spc-team-name">' +
          esc(leg.home) +
          "</span></div>"
        );
      })() +
      '<span class="spc-vs" aria-hidden="true">VS</span>' +
      (() => {
        const ac = getTeamColor(leg.away);
        return (
          '<div class="spc-team is-away' +
          (ac ? " has-club-color" : "") +
          '"' +
          (ac ? ' style="--club-color:' + ac + '"' : "") +
          ">" +
          getTeamBadgeHtml(leg.away, "spc-team-crest") +
          '<span class="spc-team-name">' +
          esc(leg.away) +
          "</span></div>"
        );
      })() +
      "</div>" +
      '<div class="hot-pick-recommendation spc-rec">' +
      '<div class="hot-pick-selection-title">' +
      '<span class="hot-pick-selection-name">' +
      esc(ctx.pickMeta.full) +
      "</span>" +
      "</div>" +
      '<div class="hot-pick-metrics-row">' +
      '<strong class="spc-prob">' +
      leg.prob +
      "%</strong>" +
      edgeBadgeHtml +
      "</div>" +
      "</div>" +
      '<p class="spc-highlight">' +
      esc(cand.highlight) +
      "</p>" +
      '<div class="spc-mini-signals">' +
      "<span>xG <strong>" +
      pred.lambda.toFixed(2) +
      "–" +
      pred.mu.toFixed(2) +
      "</strong></span>" +
      "<span>1H <strong>" +
      (item.htGoalPct != null ? item.htGoalPct + "%" : "—") +
      "</strong></span>" +
      "<span>BTTS <strong>" +
      (item.bttsPct != null ? item.bttsPct + "%" : "—") +
      "</strong></span>" +
      "<span>Crn <strong>" +
      (item.c10Pct != null ? item.c10Pct + "%" : "—") +
      "</strong></span>" +
      "</div>" +
      '<details class="coupon-reason-details is-compact">' +
      '<summary class="coupon-reason-summary"><span>Why the model likes this</span></summary>' +
      '<div class="coupon-reason-body">' +
      '<ul class="coupon-reason-list">' +
      ctx.reasons
        .map(function (r) {
          return "<li>" + esc(r) + "</li>";
        })
        .join("") +
      "</ul>" +
      "</div>" +
      "</details>" +
      '<footer class="spc-footer">' +
      '<button type="button" class="standout-pick-btn' +
      (isSelected ? " active" : "") +
      '" data-action="toggle-leg" data-mid="' +
      esc(item.matchId) +
      '" data-pick="' +
      esc(leg.pick) +
      '" data-home="' +
      esc(leg.home) +
      '" data-away="' +
      esc(leg.away) +
      '" data-lg="' +
      esc(leg.league) +
      '" data-date="' +
      esc(leg.date) +
      '" data-time="' +
      esc(leg.time) +
      '" data-prob="' +
      leg.prob +
      '" data-odds="' +
      (leg.odds || "") +
      '" data-fair="' +
      (leg.fairOdds || "") +
      '" data-edge="' +
      (ctx.edge != null ? ctx.edge : "") +
      '" data-cup="' +
      (item.isCup ? "1" : "0") +
      '" aria-pressed="' +
      (isSelected ? "true" : "false") +
      '">' +
      (isSelected
        ? "&#10003; In Overview"
        : "+ Add to Overview @ " + esc(effOdds)) +
      "</button>" +
      "</footer>" +
      "</article>"
    );
  }

  function renderCouponStandoutsInnerHtml(cache) {
    var baseItems =
      fDateWindow !== "all"
        ? cache.items.filter(function (it) {
            return matchesFixtureDateWindow(it.fix.date, fDateWindow);
          })
        : cache.items;

    var compList = Array.from(
      new Set(
        baseItems.map(function (it) {
          return it.fix.league;
        }),
      ),
    ).sort(function (a, b) {
      var ma = getFixtureLeagueMeta(a);
      var mb = getFixtureLeagueMeta(b);
      if (ma.tier !== mb.tier) return ma.tier - mb.tier;
      if (ma.rank !== mb.rank) return ma.rank - mb.rank;
      return a.localeCompare(b);
    });

    if (couponStandoutLeague && compList.indexOf(couponStandoutLeague) === -1) {
      couponStandoutLeague = "";
    }

    var scopedItems = couponStandoutLeague
      ? baseItems.filter(function (it) {
          return it.fix.league === couponStandoutLeague;
        })
      : baseItems;

    var buckets = computeCouponStandoutBuckets(scopedItems);
    var catDefs = [
      { id: "all", label: "All Standouts" },
      { id: "value", label: "Top Value 1X2" },
      { id: "confidence", label: "High Confidence" },
      { id: "o25", label: "O/U 2.5 Goals" },
      { id: "safe", label: "Safe (DC / DNB)" },
      { id: "btts", label: "BTTS " + BTTS_PICK_THRESH + "%+" },
      { id: "ht", label: "1H Goals" },
      { id: "corners", label: "10+ Corners" },
      { id: "draw", label: "Draw Watch" },
    ];

    var activeList = buckets[couponStandoutCat] || buckets.all;
    var visibleList = activeList.slice(0, couponStandoutLimit);
    var remaining = Math.max(0, activeList.length - visibleList.length);

    var tabsHtml =
      '<div class="coupon-standouts-tabs" role="group" aria-label="Standout market categories">' +
      catDefs
        .map(function (cat) {
          var cnt = (buckets[cat.id] || []).length;
          var act = couponStandoutCat === cat.id;
          return (
            '<button type="button" class="coupon-standout-tab' +
            (act ? " active" : "") +
            '" data-standout-cat="' +
            cat.id +
            '" aria-pressed="' +
            (act ? "true" : "false") +
            '">' +
            "<span>" +
            esc(cat.label) +
            "</span>" +
            '<span class="coupon-standout-tab-cnt">' +
            cnt +
            "</span>" +
            "</button>"
          );
        })
        .join("") +
      "</div>";

    // Group Hot Picks competitions by country (domestic) + Cup Competitions, with crests
    var hpByCountry = new Map();
    var hpCups = [];
    compList.forEach(function (lg) {
      if (FIXTURE_LEAGUE_META[lg]) {
        var meta = getFixtureLeagueMeta(lg);
        var key = meta.country || "Other";
        if (!hpByCountry.has(key)) {
          hpByCountry.set(key, {
            country: key,
            countryRank: meta.countryRank != null ? meta.countryRank : 99,
            leagues: [],
          });
        }
        hpByCountry.get(key).leagues.push({
          name: lg,
          tier: meta.tier != null ? meta.tier : 99,
          rank: meta.rank != null ? meta.rank : 99,
        });
      } else {
        hpCups.push({ name: lg, order: getCupCompMeta(lg).order });
      }
    });
    var hpGroupsHtml = Array.from(hpByCountry.values())
      .sort(function (a, b) {
        return (
          a.countryRank - b.countryRank || a.country.localeCompare(b.country)
        );
      })
      .map(function (grp) {
        grp.leagues.sort(function (a, b) {
          return (
            a.tier - b.tier || a.rank - b.rank || a.name.localeCompare(b.name)
          );
        });
        return (
          '<optgroup label="' +
          esc(grp.country) +
          '">' +
          grp.leagues
            .map(function (x) {
              return (
                '<option value="' +
                esc(x.name) +
                '"' +
                (couponStandoutLeague === x.name ? " selected" : "") +
                ">" +
                buildLeagueOptionInnerHtml(x.name, false) +
                "</option>"
              );
            })
            .join("") +
          "</optgroup>"
        );
      })
      .join("");
    if (hpCups.length) {
      hpCups.sort(function (a, b) {
        return a.order - b.order || a.name.localeCompare(b.name);
      });
      hpGroupsHtml +=
        '<optgroup label="Cup Competitions">' +
        hpCups
          .map(function (x) {
            return (
              '<option value="' +
              esc(x.name) +
              '"' +
              (couponStandoutLeague === x.name ? " selected" : "") +
              ">" +
              buildLeagueOptionInnerHtml(x.name, false) +
              "</option>"
            );
          })
          .join("") +
        "</optgroup>";
    }

    var leagueFilterHtml =
      '<div class="coupon-standouts-league-wrap">' +
      '<label class="sr-only" for="coupon-standouts-league">Filter standouts by competition</label>' +
      '<select id="coupon-standouts-league" class="coupon-standouts-league-select league-rich-select" name="coupon-standouts-league">' +
      '<button type="button"><selectedcontent></selectedcontent></button>' +
      '<option value=""' +
      (!couponStandoutLeague ? " selected" : "") +
      ">" +
      buildLeagueOptionInnerHtml(
        "All Competitions (" + compList.length + ")",
        true,
      ) +
      "</option>" +
      hpGroupsHtml +
      "</select>" +
      "</div>";

    var gridHtml =
      visibleList.length > 0
        ? '<div class="coupon-standouts-grid">' +
          visibleList.map(renderStandoutCardHtml).join("") +
          "</div>"
        : '<div class="coupon-standouts-empty"><p>No fixtures meet the threshold for this standout category under the current filters.</p></div>';

    var moreBarHtml = "";
    if (remaining > 0 || (activeList.length > 8 && visibleList.length > 8)) {
      moreBarHtml =
        '<div class="coupon-standouts-more-bar">' +
        (remaining > 0
          ? '<button type="button" class="coupon-standouts-more-btn" data-standout-more="more">Show More (+' +
            Math.min(8, remaining) +
            ")</button>" +
            (remaining > 8
              ? '<button type="button" class="coupon-standouts-more-btn is-subtle" data-standout-more="all">Show All (' +
                activeList.length +
                ")</button>"
              : "")
          : '<button type="button" class="coupon-standouts-more-btn is-subtle" data-standout-more="reset">Show Top 8</button>') +
        '<span class="coupon-standouts-showing">Showing ' +
        visibleList.length +
        " of " +
        activeList.length +
        "</span>" +
        "</div>";
    }

    return (
      '<div class="coupon-standouts-head">' +
      '<div class="hot-picks-header">' +
      '<span class="hot-picks-icon" aria-hidden="true">' +
      '<img class="hot-picks-icon-img" src="icons/hot-picks-emblem.png" alt="" width="52" height="52" decoding="async">' +
      "</span>" +
      '<div class="hot-picks-title-group">' +
      '<h2 class="hot-picks-title">HOT PICKS &amp; MODEL STANDOUTS <span class="hot-picks-badge">MULTI-MARKET ENGINE</span></h2>' +
      '<span class="hot-picks-subtitle">Expanded domestic &amp; cup standouts across 1X2 Value, Confidence, BTTS, First-Half Goals, Corners, and Draw Signals</span>' +
      "</div>" +
      "</div>" +
      leagueFilterHtml +
      "</div>" +
      tabsHtml +
      gridHtml +
      moreBarHtml
    );
  }

  function refreshCouponStandoutsInPlace() {
    var host = document.getElementById("coupon-standouts-section");
    if (!host) return;
    host.innerHTML = renderCouponStandoutsInnerHtml(getCouponFeedCache());
  }

  function populateCouponPickerLeagueOptions(cache) {
    var $league = document.getElementById("coupon-picker-league");
    if (!$league || !cache) return;

    var compCounts = {};
    var domSet = new Set();
    var cupSet = new Set();
    var scopedTotal = 0;

    cache.items.forEach(function (it) {
      if (couponPickerScope === "leagues" && it.isCup) return;
      if (couponPickerScope === "cups" && !it.isCup) return;
      if (it.isCup) cupSet.add(it.fix.league);
      else domSet.add(it.fix.league);
      if (couponPickerTodayOnly && !it.isToday) return;
      compCounts[it.fix.league] = (compCounts[it.fix.league] || 0) + 1;
      scopedTotal++;
    });

    var domLeagues = Array.from(domSet).sort(function (a, b) {
      var ma = getFixtureLeagueMeta(a);
      var mb = getFixtureLeagueMeta(b);
      if (ma.tier !== mb.tier) return ma.tier - mb.tier;
      if (ma.rank !== mb.rank) return ma.rank - mb.rank;
      return a.localeCompare(b);
    });
    var cupLeagues = Array.from(cupSet).sort(function (a, b) {
      return getCupCompMeta(a).order - getCupCompMeta(b).order;
    });

    if (
      couponPickerLeague &&
      !domSet.has(couponPickerLeague) &&
      !cupSet.has(couponPickerLeague)
    ) {
      couponPickerLeague = "";
    }

    function renderCompOption(lg) {
      var cnt = compCounts[lg] || 0;
      var logoUrl =
        typeof LEAGUE_LOGOS !== "undefined" && LEAGUE_LOGOS
          ? LEAGUE_LOGOS[lg]
          : null;
      var crestHtml = logoUrl
        ? '<img class="fixtures-league-opt-crest" src="' +
          esc(logoUrl) +
          '" alt="" width="18" height="18" decoding="async">'
        : "";
      return (
        '<option value="' +
        esc(lg) +
        '"' +
        (couponPickerLeague === lg ? " selected" : "") +
        ">" +
        crestHtml +
        '<span class="fixtures-league-opt-name">' +
        esc(lg) +
        "</span>" +
        '<span class="fixtures-league-opt-count"> (' +
        cnt +
        ")</span>" +
        "</option>"
      );
    }

    var allOptHtml =
      '<option value=""' +
      (!couponPickerLeague ? " selected" : "") +
      ">" +
      '<svg class="fixtures-league-opt-globe" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8M12 3a13.5 13.5 0 0 1 0 18M12 3a13.5 13.5 0 0 0 0 18"/></svg>' +
      '<span class="fixtures-league-opt-name">All Competitions</span>' +
      '<span class="fixtures-league-opt-count"> (' +
      scopedTotal +
      ")</span>" +
      "</option>";

    $league.innerHTML =
      '<button type="button"><selectedcontent></selectedcontent></button>' +
      allOptHtml +
      (domLeagues.length
        ? '<optgroup label="Domestic Leagues">' +
          domLeagues.map(renderCompOption).join("") +
          "</optgroup>"
        : "") +
      (cupLeagues.length
        ? '<optgroup label="Cup Competitions">' +
          cupLeagues.map(renderCompOption).join("") +
          "</optgroup>"
        : "");
  }

  function openCouponPickerDialog() {
    var dlg = document.getElementById("coupon-picker-dialog");
    if (!dlg) return;
    var cache = getCouponFeedCache();
    couponPickerTodayOnly = fTodayOnly;

    var $search = document.getElementById("coupon-picker-search");
    var $todayBtn = document.getElementById("coupon-picker-today-btn");
    var $countEl = document.getElementById("coupon-picker-count");

    if ($search) $search.value = couponPickerQuery;
    if ($todayBtn) {
      $todayBtn.classList.toggle("active", couponPickerTodayOnly);
      $todayBtn.setAttribute(
        "aria-pressed",
        couponPickerTodayOnly ? "true" : "false",
      );
    }

    populateCouponPickerLeagueOptions(cache);

    if ($countEl) {
      $countEl.textContent =
        COUPON_SLIP.length === 1
          ? "1 fixture selected"
          : COUPON_SLIP.length + " fixtures selected";
    }

    renderCouponPickerList();
    FootyDialogs.open(dlg, { modal: true });
  }

  function closeCouponPickerDialog() {
    var dlg = document.getElementById("coupon-picker-dialog");
    if (dlg) FootyDialogs.close(dlg);
  }

  function renderCouponPickerList() {
    var listEl = document.getElementById("coupon-picker-list");
    if (!listEl) return;
    var cache = getCouponFeedCache();
    var q = couponPickerQuery;

    var matches = cache.items.filter(function (it) {
      if (couponPickerScope === "leagues" && it.isCup) return false;
      if (couponPickerScope === "cups" && !it.isCup) return false;
      if (couponPickerTodayOnly && !it.isToday) return false;
      if (couponPickerLeague && it.fix.league !== couponPickerLeague)
        return false;
      if (q) {
        var hay = (
          it.fix.home +
          " " +
          it.fix.away +
          " " +
          it.fix.league
        ).toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (matches.length === 0) {
      listEl.innerHTML =
        '<div class="coupon-picker-empty"><p>No matching fixtures found. Try clearing your search or switching scope.</p></div>';
      return;
    }

    var capped = matches.slice(0, 40);
    var capNoteHtml =
      matches.length > 40
        ? '<div class="coupon-picker-cap-note">Showing first 40 of ' +
          matches.length +
          " matching fixtures — type a team or pick a competition to narrow down.</div>"
        : '<div class="coupon-picker-cap-note">' +
          matches.length +
          (matches.length === 1 ? " fixture" : " fixtures") +
          " available · tap any market to add/toggle</div>";

    listEl.innerHTML =
      capNoteHtml +
      capped
        .map(function (it) {
          var fix = it.fix;
          var pred = it.pred;
          var cur = getCouponLeg(it.matchId);
          var pickBtns = [
            { pick: "1", lbl: "1", pct: pred.probH },
            { pick: "X", lbl: "X", pct: pred.probD },
            { pick: "2", lbl: "2", pct: pred.probA },
            { pick: "BTTS", lbl: "BTTS", pct: it.bttsPct },
            { pick: "HT05", lbl: "1H", pct: it.htGoalPct },
            { pick: "C10", lbl: "Crn", pct: it.c10Pct },
          ]
            .filter(function (b) {
              return b.pct != null;
            })
            .map(function (b) {
              var isAct = cur && cur.pick === b.pick;
              return (
                '<button type="button" class="coupon-picker-pick-btn' +
                (isAct ? " active" : "") +
                '" data-action="picker-toggle-pick" data-mid="' +
                esc(it.matchId) +
                '" data-pick="' +
                b.pick +
                '" aria-pressed="' +
                (isAct ? "true" : "false") +
                '">' +
                '<span class="cppb-code">' +
                b.lbl +
                "</span>" +
                '<span class="cppb-pct">' +
                b.pct +
                "%</span>" +
                "</button>"
              );
            })
            .join("");

          return (
            '<div class="coupon-picker-row' +
            (cur ? " is-selected" : "") +
            '">' +
            '<div class="coupon-picker-row-info">' +
            '<div class="coupon-picker-row-meta">' +
            getLeagueCrestHtml(fix.league, "coupon-picker-crest") +
            '<span class="coupon-picker-row-league">' +
            esc(fix.league) +
            "</span>" +
            '<span class="coupon-picker-row-time">' +
            esc(fix.date) +
            (fix.time ? " · " + esc(fix.time) : "") +
            "</span>" +
            "</div>" +
            '<div class="coupon-picker-row-teams">' +
            "<strong>" +
            esc(fix.home) +
            "</strong> vs <strong>" +
            esc(fix.away) +
            "</strong>" +
            '<span class="coupon-picker-row-xg">xG ' +
            pred.lambda.toFixed(2) +
            "–" +
            pred.mu.toFixed(2) +
            "</span>" +
            "</div>" +
            "</div>" +
            '<div class="coupon-picker-row-picks">' +
            pickBtns +
            "</div>" +
            "</div>"
          );
        })
        .join("");
  }

  function renderCouponView() {
    $filterBar.hidden = true;
    $customBanner.classList.remove("visible");

    var cache = buildCouponFeedCache();
    if (!cache.items.length) {
      $stats.innerHTML = renderStatKpiCard({
        label: "Selected Fixtures",
        value: "0",
        meta: "No fixtures loaded",
        accent: "blue",
      });
      $main.innerHTML =
        '<div class="empty-state"><h2>NO FIXTURES LOADED</h2><p>Could not find fixtures in fixtures.js. Run <code>python footyapi.py --export-fixtures</code> to download upcoming matches.</p></div>';
      return;
    }

    var couponTodayCount = cache.items.filter(function (it) {
      return it.isToday;
    }).length;
    var couponNext3Count = cache.items.filter(function (it) {
      return matchesFixtureDateWindow(it.fix.date, "3d");
    }).length;
    var metrics = computeCouponAccumulator();
    var legsCount = COUPON_SLIP.length;

    // 4-Card Decision KPI Strip
    $stats.innerHTML =
      renderStatKpiCard({
        id: "coupon-stats-in-slip",
        label: "In Overview",
        value: legsCount,
        meta:
          legsCount === 0
            ? "Add fixtures below"
            : legsCount === 1
              ? "Single selection"
              : legsCount + "-fold accumulator",
        accent: "blue",
      }) +
      renderStatKpiCard({
        id: "coupon-stats-win-prob",
        label: "Overall Win Chance",
        value: legsCount > 0 ? metrics.formattedProbPct + "%" : "—",
        meta: metrics.riskTier,
        accent: "cyan",
      }) +
      renderStatKpiCard({
        id: "coupon-stats-odds",
        label: "Combined Odds",
        value:
          legsCount > 0
            ? metrics.displayMktOdds !== "—"
              ? metrics.displayMktOdds
              : metrics.displayFairOdds
            : "—",
        meta:
          legsCount === 0
            ? "Combined market / fair"
            : metrics.portfolioEvPct != null
              ? (metrics.portfolioEvPct >= 0 ? "+" : "") +
                metrics.portfolioEvPct.toFixed(1) +
                "% Model EV"
              : "Fair " + metrics.displayFairOdds,
        accent: "green",
      }) +
      renderTodayToggleKpiCard({
        isCoupon: true,
        mode: fDateWindow,
        allCount: cache.items.length,
        todayCount: couponTodayCount,
        next3Count: couponNext3Count,
      });

    bindDateWindowKpiEvents();

    $main.innerHTML =
      '<div class="coupon-container">' +
      '<section class="coupon-overview-section' +
      (COUPON_SLIP.length > 0 ? " has-selections" : "") +
      '" id="coupon-overview-section" aria-label="My Selections Decision Overview">' +
      renderCouponOverviewInnerHtml(cache, metrics) +
      "</section>" +
      '<div class="coupon-zone-divider" id="coupon-zone-divider"' +
      (COUPON_SLIP.length === 0 ? " hidden" : "") +
      ">" +
      '<span class="coupon-zone-divider-line" aria-hidden="true"></span>' +
      '<span class="coupon-zone-divider-pill">' +
      '<span class="coupon-zone-divider-dot" aria-hidden="true"></span>' +
      "Discover More Picks" +
      "</span>" +
      '<span class="coupon-zone-divider-line" aria-hidden="true"></span>' +
      "</div>" +
      '<section class="coupon-hot-picks-section coupon-standouts-section" id="coupon-standouts-section" aria-label="Hot Picks and Model Standouts">' +
      renderCouponStandoutsInnerHtml(cache) +
      "</section>" +
      "</div>";
  }

  // ── Today's Fixtures Section Renderer ───────────────────────────
  function renderTodayFixturesSection(todayList, todayDateLabel, isMobile) {
    if (!todayList || !todayList.length) return "";

    const mode =
      todayGroupBy === "country" || todayGroupBy === "time"
        ? todayGroupBy
        : "tier";
    const bucketMap = new Map();

    todayList.forEach((fix) => {
      const meta = getFixtureLeagueMeta(fix.league);
      let key, title, badgeCode, badgeCls, sortOrder;
      if (mode === "tier") {
        key = "tier-" + meta.tier;
        title = meta.tierLabel;
        badgeCode =
          meta.tier <= 2 ? "T" + meta.tier : meta.tier === 3 ? "T3+" : "OTH";
        badgeCls =
          meta.tier === 1
            ? "tier-1"
            : meta.tier === 2
              ? "tier-2"
              : "tier-lower";
        sortOrder = meta.tier;
      } else if (mode === "country") {
        key = "country-" + meta.country;
        title = meta.country;
        badgeCode = meta.countryCode;
        badgeCls = "country";
        sortOrder = meta.countryRank;
      } else {
        const slot = fix.time && fix.time.trim() ? fix.time.trim() : "TBD";
        key = "time-" + slot;
        title = slot === "TBD" ? "Kick-off TBD" : slot + " GMT";
        badgeCode = slot === "TBD" ? "TBD" : slot;
        badgeCls = "time";
        sortOrder = parseKickoffMins(slot);
      }

      if (!bucketMap.has(key)) {
        bucketMap.set(key, {
          key,
          title,
          badgeCode,
          badgeCls,
          sortOrder,
          items: [],
          leagues: new Set(),
        });
      }
      const b = bucketMap.get(key);
      b.items.push(fix);
      if (fix.league) b.leagues.add(fix.league);
    });

    const buckets = Array.from(bucketMap.values()).sort(
      (a, b) => a.sortOrder - b.sortOrder || a.title.localeCompare(b.title),
    );

    const subGroupsHtml = buckets
      .map((bucket, idx) => {
        bucket.items.sort((a, b) => {
          const ma = getFixtureLeagueMeta(a.league);
          const mb = getFixtureLeagueMeta(b.league);
          if (mode === "time") {
            return (
              ma.tier - mb.tier ||
              ma.rank - mb.rank ||
              a.home.localeCompare(b.home)
            );
          }
          if (mode === "country") {
            return (
              ma.tier - mb.tier ||
              ma.rank - mb.rank ||
              parseKickoffMins(a.time) - parseKickoffMins(b.time) ||
              a.home.localeCompare(b.home)
            );
          }
          // tier mode: prestige rank -> kickoff time
          return (
            ma.rank - mb.rank ||
            parseKickoffMins(a.time) - parseKickoffMins(b.time) ||
            a.home.localeCompare(b.home)
          );
        });

        const leagueCount = bucket.leagues.size;
        const subMetaText =
          leagueCount === 1
            ? Array.from(bucket.leagues)[0]
            : `${leagueCount} leagues`;
        const subCollapse = isMobile && idx > 0 ? " collapsed" : "";
        const cardsHtml = bucket.items
          .map((fix) => renderFixtureCard(fix, { showLeagueBadge: true }))
          .join("");

        return (
          `<section class="league-section today-subgroup${subCollapse}">` +
          `<div class="league-header fixtures-league-header today-subgroup-header" role="button" tabindex="0" aria-label="Toggle ${esc(bucket.title)}">` +
          `<div class="league-title-group">` +
          `<span class="today-group-pill ${bucket.badgeCls}">${esc(bucket.badgeCode)}</span>` +
          `<h3 class="league-name today-subgroup-name">${esc(bucket.title)}</h3>` +
          `<span class="today-subgroup-meta">${esc(subMetaText)}</span>` +
          `</div>` +
          `<span class="league-badge">${bucket.items.length} ${bucket.items.length === 1 ? "match" : "matches"}</span>` +
          `<span class="league-toggle" aria-hidden="true">&#9660;</span>` +
          `</div>` +
          `<div class="league-body"><div class="fixtures-grid">${cardsHtml}</div></div>` +
          `</section>`
        );
      })
      .join("");

    const modeBtns = [
      { id: "tier", label: "League Tier" },
      { id: "country", label: "Country" },
      { id: "time", label: "Kick-off Time" },
    ]
      .map(
        (m) =>
          `<button type="button" class="today-group-btn${mode === m.id ? " active" : ""}" data-today-group="${m.id}" role="tab" aria-selected="${mode === m.id ? "true" : "false"}">${m.label}</button>`,
      )
      .join("");

    return (
      `<section class="today-fixtures-section${todaySectionCollapsed ? " is-collapsed" : ""}" aria-label="Today's fixtures">` +
      `<div class="today-fixtures-header">` +
      `<div class="today-fixtures-title-wrap">` +
      `<span class="today-live-dot" aria-hidden="true"></span>` +
      `<h2 class="today-fixtures-title">Today&rsquo;s Fixtures</h2>` +
      `<span class="today-date-pill">${esc(todayDateLabel)}</span>` +
      `<span class="today-count-pill">${todayList.length} ${todayList.length === 1 ? "match" : "matches"}</span>` +
      `</div>` +
      `<div class="today-fixtures-controls">` +
      `<div class="today-group-switcher" role="tablist" aria-label="Group today's fixtures by">` +
      modeBtns +
      `</div>` +
      `<button type="button" class="today-collapse-btn" id="today-collapse-btn" aria-expanded="${todaySectionCollapsed ? "false" : "true"}" title="${todaySectionCollapsed ? "Expand" : "Collapse"} Today's Fixtures">` +
      `${todaySectionCollapsed ? "Expand" : "Collapse"} <span class="today-collapse-arrow" aria-hidden="true">&#9660;</span>` +
      `</button>` +
      `</div>` +
      `</div>` +
      `<div class="today-fixtures-body">${subGroupsHtml}</div>` +
      `</section>`
    );
  }

  function bindTodayFixturesEvents() {
    document.querySelectorAll(".today-group-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextMode = btn.getAttribute("data-today-group");
        if (
          (nextMode === "tier" ||
            nextMode === "country" ||
            nextMode === "time") &&
          nextMode !== todayGroupBy
        ) {
          todayGroupBy = nextMode;
          todaySectionCollapsed = false;
          try {
            localStorage.setItem("footystats_today_group_by", todayGroupBy);
          } catch (_) {}
          render();
        }
      });
    });

    const $collapseBtn = document.getElementById("today-collapse-btn");
    if ($collapseBtn) {
      $collapseBtn.addEventListener("click", () => {
        todaySectionCollapsed = !todaySectionCollapsed;
        const sec = $collapseBtn.closest(".today-fixtures-section");
        if (sec) {
          sec.classList.toggle("is-collapsed", todaySectionCollapsed);
          $collapseBtn.setAttribute(
            "aria-expanded",
            todaySectionCollapsed ? "false" : "true",
          );
          $collapseBtn.innerHTML =
            (todaySectionCollapsed ? "Expand" : "Collapse") +
            ' <span class="today-collapse-arrow" aria-hidden="true">&#9660;</span>';
        }
      });
    }
  }

  // ── Upcoming Fixtures & Cup Fixtures View ───────────────────────
  function renderFixturesView(isCup) {
    isCup = Boolean(isCup);
    $filterBar.hidden = true;
    $customBanner.classList.remove("visible");

    const sourceObj = isCup ? C : F;
    const rawFixtures =
      sourceObj && Array.isArray(sourceObj.fixtures) ? sourceObj.fixtures : [];
    const rawCupResults =
      isCup && C && Array.isArray(C.results) ? C.results : [];

    if (!rawFixtures.length && (!isCup || !rawCupResults.length)) {
      $stats.innerHTML = renderStatKpiCard({
        label: isCup ? "Cup Fixtures" : "Upcoming Fixtures",
        value: "0",
        meta: isCup ? "No cup fixtures loaded" : "No fixtures loaded",
        accent: isCup ? "amber" : "cyan",
      });
      $main.innerHTML = isCup
        ? '<div class="empty-state"><h2>NO CUP FIXTURES LOADED</h2><p>Could not find cup fixtures in cups.js. Run <code>python footyapi.py --export-cups</code> to download cup competitions.</p></div>'
        : '<div class="empty-state"><h2>NO FIXTURES LOADED</h2><p>Could not find fixtures in fixtures.js. Run <code>python footyapi.py --export-fixtures</code> to download upcoming matches.</p></div>';
      return;
    }

    // Build today's date string in DD/MM/YYYY to match fixture format
    const _now = new Date();
    const _todayStr =
      String(_now.getDate()).padStart(2, "0") +
      "/" +
      String(_now.getMonth() + 1).padStart(2, "0") +
      "/" +
      _now.getFullYear();

    const getFixtureDrawSignal = (fix) => {
      const h2h = getH2HAtHome(fix.home, fix.away);
      const pred = predictMatchOutright(fix.home, fix.away, h2h, fix.odds, {
        league: fix.league,
        fixDate: fix.date,
        aiPred: fix.ai_pred,
        apiH2H: fix.api_h2h,
        btts: fix.btts,
        derby: fix.derby,
        inj: fix.inj,
        fmt: fix.fmt,
        isCup: isCup,
        homeTier: fix.home_tier,
        awayTier: fix.away_tier,
        homeTierLabel: fix.home_tier_label,
        awayTierLabel: fix.away_tier_label,
        neutral: fix.neutral,
      });
      return pred ? pred.drawSignal : null;
    };

    const drawSigByFix = new Map();
    rawFixtures.forEach((fix) => {
      const sig = getFixtureDrawSignal(fix);
      if (sig) drawSigByFix.set(fix, sig);
    });

    const baseFiltered = rawFixtures.filter((fix) => {
      if (fLeague && fix.league !== fLeague) return false;
      return true;
    });

    const next3Set = getFixtureDateWindowSet(3, _now);
    const matchesWin = (fix) =>
      fDateWindow === "all"
        ? true
        : fDateWindow === "today"
          ? fix.date === _todayStr
          : next3Set.has(fix.date);

    let drawStrongCount = 0;
    let drawTotalCount = 0;
    if (drawSigByFix) {
      const scopeForCounts =
        fDateWindow !== "all" ? baseFiltered.filter(matchesWin) : baseFiltered;
      scopeForCounts.forEach((fix) => {
        const sig = drawSigByFix.get(fix);
        if (sig) {
          drawTotalCount++;
          if (sig.level === "strong") drawStrongCount++;
        }
      });
    }

    const activePool =
      fDrawOnly && drawSigByFix
        ? baseFiltered.filter((fix) => drawSigByFix.has(fix))
        : baseFiltered;

    const todayList = activePool.filter((fix) => fix.date === _todayStr);
    const todayMatchCount = todayList.length;
    const next3List = activePool.filter((fix) => next3Set.has(fix.date));
    const next3MatchCount = next3List.length;

    const filtered =
      fDateWindow === "today"
        ? todayList
        : fDateWindow === "3d"
          ? next3List
          : activePool;

    // For Upcoming Fixtures (non-cup), show the grouped Today's Fixtures panel
    // at top while always keeping complete league sections in view below—even
    // when Today's Fixtures is collapsed or Today Only is active.
    const showTodaySection = !isCup && todayList.length > 0;
    const leagueListSource = filtered;

    // Pre-league-filter counts for Upcoming Fixtures League Dropdown so switching
    // leagues keeps every league's live fixture count visible (respecting Today / Draw filters).
    let fixturesLeagueBarHtml = "";
    if (!isCup) {
      const leagueCountsMap = {};
      const allFeedLeaguesSet = new Set();
      let allLeaguesFilteredTotal = 0;
      rawFixtures.forEach((fix) => {
        const lgName = fix.league || "";
        if (!lgName) return;
        allFeedLeaguesSet.add(lgName);
        if (fDrawOnly && drawSigByFix && !drawSigByFix.has(fix)) return;
        if (!matchesWin(fix)) return;
        leagueCountsMap[lgName] = (leagueCountsMap[lgName] || 0) + 1;
        allLeaguesFilteredTotal++;
      });
      if (fLeague && !allFeedLeaguesSet.has(fLeague)) {
        allFeedLeaguesSet.add(fLeague);
      }
      fixturesLeagueBarHtml = renderFixturesLeagueBarHtml(
        Array.from(allFeedLeaguesSet),
        leagueCountsMap,
        allLeaguesFilteredTotal,
        fLeague,
        filtered.length,
        fDateWindow !== "all",
        fDrawOnly,
      );
    }

    // Pre-league-filter counts for Cup Competition Filter Dropdown so switching
    // between UCL / UEL / UECL / domestic cups keeps every competition's live count visible.
    const cupUpcomingCounts = {};
    let cupUpcomingTotal = 0;
    if (isCup) {
      rawFixtures.forEach((fix) => {
        if (fDrawOnly && drawSigByFix && !drawSigByFix.has(fix)) return;
        if (!matchesWin(fix)) return;
        const k = fix.league || "";
        if (!k) return;
        cupUpcomingCounts[k] = (cupUpcomingCounts[k] || 0) + 1;
        cupUpcomingTotal++;
      });
    }

    // Group by league / cup competition preserving display order
    const groups = {};
    const leaguesOrder = [];
    leagueListSource.forEach((fix) => {
      if (!groups[fix.league]) {
        groups[fix.league] = [];
        leaguesOrder.push(fix.league);
      }
      groups[fix.league].push(fix);
    });
    if (isCup && leaguesOrder.length > 1) {
      leaguesOrder.sort(
        (a, b) => getCupCompMeta(a).order - getCupCompMeta(b).order,
      );
    }
    const activeLeagueCount = new Set(filtered.map((fix) => fix.league)).size;

    // Stats strip — identical KPI card architecture for domestic & cup fixtures
    const updatedObj =
      sourceObj && sourceObj.updated ? new Date(sourceObj.updated) : null;
    const hasValidUpdated = updatedObj && !isNaN(updatedObj.getTime());
    const syncBadgeHtml = hasValidUpdated
      ? renderKickoffBadgeHtml(
          String(updatedObj.getDate()).padStart(2, "0") +
            "/" +
            String(updatedObj.getMonth() + 1).padStart(2, "0") +
            "/" +
            updatedObj.getFullYear(),
          String(updatedObj.getHours()).padStart(2, "0") +
            ":" +
            String(updatedObj.getMinutes()).padStart(2, "0"),
          { variant: "fixture", extraClass: "kpi-sync-badge" },
        )
      : "";

    $stats.innerHTML =
      renderStatKpiCard({
        label: isCup ? "Cup Competitions" : "Leagues",
        value: (isCup && C && Array.isArray(C.competitions)
          ? C.competitions.length
          : activeLeagueCount
        ).toLocaleString(),
        meta: isCup
          ? `${rawCupResults.length} completed 26/27 cup games`
          : "Active schedules",
        accent: "cyan",
      }) +
      renderStatKpiCard({
        label: isCup ? "Upcoming Cup Ties" : "Upcoming Fixtures",
        value: filtered.length.toLocaleString(),
        meta:
          fDateWindow === "today"
            ? "Filtered to today"
            : fDateWindow === "3d"
              ? "Filtered to next 3 days"
              : `${baseFiltered.length.toLocaleString()} total in feed`,
        accent: "green",
      }) +
      (syncBadgeHtml
        ? renderStatKpiCard({
            label: "Feed Synced",
            valueHtml: syncBadgeHtml,
            meta: isCup
              ? '<span class="kpi-live-dot" aria-hidden="true"></span>Cup safeguard active'
              : "Latest fixtures snapshot",
            accent: "amber",
          })
        : "") +
      renderTodayToggleKpiCard({
        isCoupon: false,
        mode: fDateWindow,
        allCount: activePool.length,
        todayCount: todayMatchCount,
        next3Count: next3MatchCount,
      }) +
      renderDrawToggleKpiCard({
        checked: fDrawOnly,
        strongCount: drawStrongCount,
        totalCount: drawTotalCount,
        isCup: isCup,
      });

    // Re-bind the Match Filter segmented buttons & Draw Potential checkbox after each render
    bindDateWindowKpiEvents();
    const $drawCb = document.getElementById("filter-draw-only");
    if ($drawCb) {
      $drawCb.addEventListener("change", () => {
        fDrawOnly = $drawCb.checked;
        if (isCup && fDrawOnly && cupSubView === "completed") {
          cupSubView = "upcoming";
        }
        render();
      });
    }

    // Cup Fixtures view switch: Upcoming Ties vs Completed Results & Model Insights
    let cupSubNavHtml = "";
    let cupFilterBarHtml = "";
    const cupCompList =
      isCup && C && Array.isArray(C.competitions) ? C.competitions : [];
    if (isCup) {
      const upActive = cupSubView !== "completed";
      cupSubNavHtml =
        `<div class="cup-subnav" role="tablist" aria-label="Cup view mode">` +
        `<button type="button" class="cup-subnav-btn${upActive ? " active" : ""}" data-cup-sub="upcoming" role="tab" aria-selected="${upActive ? "true" : "false"}">` +
        `Upcoming Ties <span class="cup-subnav-count">${filtered.length}</span>` +
        `</button>` +
        `<button type="button" class="cup-subnav-btn${!upActive ? " active" : ""}" data-cup-sub="completed" role="tab" aria-selected="${!upActive ? "true" : "false"}">` +
        `Completed &amp; Model Backtest <span class="cup-subnav-count">${rawCupResults.length}</span>` +
        `</button>` +
        `</div>`;
      if (upActive && cupCompList.length) {
        cupFilterBarHtml = renderCupFilterBarHtml(
          cupCompList,
          cupUpcomingCounts,
          cupUpcomingTotal,
          fLeague,
          filtered.length,
          "upcoming",
          fTodayOnly,
          fDrawOnly,
        );
      }
    }

    if (isCup && cupSubView === "completed") {
      const cupCompletedCounts = {};
      let cupCompletedTotal = 0;
      rawCupResults.forEach((r) => {
        const k = r.comp || "";
        if (!k) return;
        cupCompletedCounts[k] = (cupCompletedCounts[k] || 0) + 1;
        cupCompletedTotal++;
      });
      const completedVisibleCount = fLeague
        ? cupCompletedCounts[fLeague] || 0
        : cupCompletedTotal;
      const completedFilterBarHtml = cupCompList.length
        ? renderCupFilterBarHtml(
            cupCompList,
            cupCompletedCounts,
            cupCompletedTotal,
            fLeague,
            completedVisibleCount,
            "completed",
            false,
          )
        : "";
      $main.innerHTML =
        completedFilterBarHtml +
        cupSubNavHtml +
        renderCupCompletedPanel(rawCupResults);
      bindFixturesLeagueBarEvents();
      bindCupSubNavEvents();
      return;
    }

    if (!filtered.length) {
      const resetLeagueBtnHtml = fLeague
        ? `<button type="button" class="fixtures-league-empty-reset" id="btn-empty-clear-fixtures-league">${isCup ? "Show All Cups" : "Show All Leagues"}</button>`
        : "";
      $main.innerHTML =
        cupFilterBarHtml +
        cupSubNavHtml +
        fixturesLeagueBarHtml +
        (fDrawOnly
          ? `<div class="empty-state"><h2>No draw potential matches</h2><p>No ${isCup ? "cup ties" : "fixtures"} match the Draw Potential criteria (${isCup ? "90m " : ""}Draw % &ge; 25% with similar 26/27 xG &amp; xGA) in the current filters.</p>${resetLeagueBtnHtml}</div>`
          : fDateWindow === "today"
            ? `<div class="empty-state"><h2>No fixtures today</h2><p>There are no matches scheduled for today in the current filters.</p>${resetLeagueBtnHtml}</div>`
            : fDateWindow === "3d"
              ? `<div class="empty-state"><h2>No fixtures in the next 3 days</h2><p>There are no matches scheduled within the next 3 days in the current filters.</p>${resetLeagueBtnHtml}</div>`
              : `<div class="empty-state"><h2>No fixtures match filters</h2><p>Try resetting the competition filter.</p>${resetLeagueBtnHtml}</div>`);
      bindFixturesLeagueBarEvents();
      if (isCup) bindCupSubNavEvents();
      return;
    }

    const isMobile = window.matchMedia("(max-width: 768px)").matches;
    const initialCollapse = isMobile && !fLeague ? " collapsed" : "";

    const parts = [];
    if (showTodaySection) {
      const todayDateLabel = _now.toLocaleDateString("en-GB", {
        weekday: "short",
        day: "numeric",
        month: "short",
      });
      parts.push(
        renderTodayFixturesSection(todayList, todayDateLabel, isMobile),
      );
      if (leaguesOrder.length > 0) {
        const dividerLabel =
          fDateWindow === "today"
            ? "Today&rsquo;s Fixtures by League"
            : fDateWindow === "3d"
              ? "Next 3 Days by League"
              : "All League Fixtures";
        parts.push(
          `<div class="upcoming-section-divider">` +
            `<h2 class="upcoming-divider-title">${dividerLabel}</h2>` +
            `<span class="upcoming-divider-meta">${leagueListSource.length} ${leagueListSource.length === 1 ? "match" : "matches"} &middot; ${leaguesOrder.length} ${leaguesOrder.length === 1 ? "league" : "leagues"}</span>` +
            `</div>`,
        );
      }
    }

    const cupEuroVisible = isCup
      ? leaguesOrder.filter((lg) => getCupCompMeta(lg).group === "europe")
      : [];
    const cupDomVisible = isCup
      ? leaguesOrder.filter((lg) => getCupCompMeta(lg).group !== "europe")
      : [];
    const showCupGroupDividers =
      isCup &&
      !fLeague &&
      cupEuroVisible.length > 0 &&
      cupDomVisible.length > 0;
    const cupEuroMatchSum = showCupGroupDividers
      ? cupEuroVisible.reduce((s, lg) => s + groups[lg].length, 0)
      : 0;
    const cupDomMatchSum = showCupGroupDividers
      ? cupDomVisible.reduce((s, lg) => s + groups[lg].length, 0)
      : 0;
    let lastCupGroup = "";

    leaguesOrder.forEach((lg, idx) => {
      const list = groups[lg];
      const cardsHtml = list.map((fix) => renderFixtureCard(fix)).join("");
      const deferredCls = idx >= 2 ? " fixtures-league-deferred" : "";
      const cMeta = isCup ? getCupCompMeta(lg) : null;
      if (showCupGroupDividers && cMeta && cMeta.group !== lastCupGroup) {
        lastCupGroup = cMeta.group;
        const isEuroBand = cMeta.group === "europe";
        const bandComps = isEuroBand
          ? cupEuroVisible.length
          : cupDomVisible.length;
        const bandMatches = isEuroBand ? cupEuroMatchSum : cupDomMatchSum;
        parts.push(
          `<div class="cup-group-divider ${isEuroBand ? "is-europe" : "is-domestic"}">` +
            `<div class="cup-group-divider-left">` +
            `<span class="cup-group-eyebrow ${isEuroBand ? "is-europe" : "is-domestic"}">${isEuroBand ? "UEFA" : "Domestic"}</span>` +
            `<h2 class="cup-group-divider-title">${isEuroBand ? "UEFA European Competitions" : "Domestic Cups"}</h2>` +
            `</div>` +
            `<span class="cup-group-divider-meta">${bandMatches} ${bandMatches === 1 ? "tie" : "ties"} &middot; ${bandComps} ${bandComps === 1 ? "competition" : "competitions"}</span>` +
            `</div>`,
        );
      }
      const euroHeaderCls =
        cMeta && cMeta.group === "europe" ? ` is-${cMeta.tone}` : "";
      const euroCodeTag =
        cMeta && cMeta.group === "europe" && cMeta.shortCode
          ? `<span class="cup-code-tag is-${cMeta.tone}">${esc(cMeta.shortCode)}</span>`
          : "";

      parts.push(
        `<section class="league-section fixtures-league-section${initialCollapse}${deferredCls}" style="animation-delay:${Math.min(idx, 8) * 24}ms">` +
          `<div class="league-header fixtures-league-header${euroHeaderCls}" role="button" tabindex="0" aria-label="Toggle ${esc(lg)}">` +
          `<div class="league-title-group">` +
          getLeagueCrestHtml(lg, "league-header-logo") +
          euroCodeTag +
          `<h2 class="league-name">${esc(lg)}</h2>` +
          `</div>` +
          `<span class="league-badge">${list.length} ${list.length === 1 ? "match" : "matches"}</span>` +
          `<span class="league-toggle" aria-hidden="true">&#9660;</span></div>` +
          `<div class="league-body"><div class="fixtures-grid">${cardsHtml}</div></div>` +
          `</section>`,
      );
    });

    $main.innerHTML =
      cupFilterBarHtml + cupSubNavHtml + fixturesLeagueBarHtml + parts.join("");
    bindFixturesLeagueBarEvents();
    if (isCup) bindCupSubNavEvents();
    if (showTodaySection) bindTodayFixturesEvents();
  }

  function renderFixturesLeagueBarHtml(
    leaguesList,
    countsMap,
    totalCount,
    activeLeague,
    visibleCount,
    todayOnly,
    drawOnly,
  ) {
    const ordered = leaguesList.slice().sort((a, b) => {
      const ma = getFixtureLeagueMeta(a);
      const mb = getFixtureLeagueMeta(b);
      if (ma.tier !== mb.tier) return ma.tier - mb.tier;
      if (ma.rank !== mb.rank) return ma.rank - mb.rank;
      return a.localeCompare(b);
    });

    const tierGroups = new Map();
    ordered.forEach((lgName) => {
      const meta = getFixtureLeagueMeta(lgName);
      const label = meta.tierLabel || "Other Leagues";
      if (!tierGroups.has(label)) tierGroups.set(label, []);
      tierGroups.get(label).push(lgName);
    });

    const renderOption = (lgName) => {
      const cnt = countsMap[lgName] || 0;
      const logoUrl =
        typeof LEAGUE_LOGOS !== "undefined" && LEAGUE_LOGOS
          ? LEAGUE_LOGOS[lgName]
          : null;
      const crestHtml = logoUrl
        ? `<img class="fixtures-league-opt-crest" src="${esc(logoUrl)}" alt="" width="18" height="18" decoding="async">`
        : "";
      return (
        `<option value="${esc(lgName)}"${activeLeague === lgName ? " selected" : ""}>` +
        crestHtml +
        `<span class="fixtures-league-opt-name">${esc(lgName)}</span>` +
        `<span class="fixtures-league-opt-count"> (${cnt})</span>` +
        `</option>`
      );
    };

    const allOptionHtml =
      `<option value=""${!activeLeague ? " selected" : ""}>` +
      `<svg class="fixtures-league-opt-globe" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8M12 3a13.5 13.5 0 0 1 0 18M12 3a13.5 13.5 0 0 0 0 18"/></svg>` +
      `<span class="fixtures-league-opt-name">All Leagues</span>` +
      `<span class="fixtures-league-opt-count"> (${totalCount})</span>` +
      `</option>`;

    const optgroupsHtml = Array.from(tierGroups.entries())
      .map(
        ([tierLabel, list]) =>
          `<optgroup label="${esc(tierLabel)}">${list.map(renderOption).join("")}</optgroup>`,
      )
      .join("");

    const activeLeaguesWithMatches = ordered.filter(
      (lgName) => (countsMap[lgName] || 0) > 0,
    ).length;
    const scopeParts = [];
    if (todayOnly) scopeParts.push("Today");
    if (drawOnly) scopeParts.push("Draw Potential");
    const scopeSuffix = scopeParts.length
      ? ` &middot; ${scopeParts.join(" &middot; ")}`
      : "";

    const summaryHtml = activeLeague
      ? `Showing <strong>${esc(activeLeague)}</strong> &middot; ${visibleCount} ${visibleCount === 1 ? "match" : "matches"}${scopeSuffix}`
      : `${activeLeaguesWithMatches} ${activeLeaguesWithMatches === 1 ? "league" : "leagues"} &middot; ${totalCount} ${totalCount === 1 ? "match" : "matches"}${scopeSuffix}`;

    const clearBtnHtml = activeLeague
      ? `<button type="button" class="fixtures-league-clear-btn" id="btn-clear-fixtures-league" aria-label="Clear league filter and show all leagues">` +
        `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>` +
        `<span>All Leagues</span>` +
        `</button>`
      : "";

    return (
      `<section class="fixtures-league-bar${activeLeague ? " is-filtered" : ""}" id="fixtures-league-bar" aria-label="League filter">` +
      `<div class="fixtures-league-bar-info">` +
      `<span class="fixtures-league-bar-icon" aria-hidden="true">` +
      `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>` +
      `</span>` +
      `<div class="fixtures-league-bar-text">` +
      `<label class="fixtures-league-label" for="fixtures-league-select">League Filter</label>` +
      `<span class="fixtures-league-summary">${summaryHtml}</span>` +
      `</div>` +
      `</div>` +
      `<div class="fixtures-league-bar-controls">` +
      `<div class="fixtures-league-select-wrap">` +
      `<select class="fixtures-league-select" id="fixtures-league-select" name="fixtures-league">` +
      `<button type="button"><selectedcontent></selectedcontent></button>` +
      allOptionHtml +
      optgroupsHtml +
      `</select>` +
      `<svg class="fixtures-league-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>` +
      `</div>` +
      clearBtnHtml +
      `</div>` +
      `</section>`
    );
  }

  function bindFixturesLeagueBarEvents() {
    const $sel = document.getElementById("fixtures-league-select");
    if ($sel) {
      $sel.addEventListener("change", () => {
        const wasFocused = document.activeElement === $sel;
        fLeague = $sel.value;
        if ($lg && $lg.value !== fLeague) $lg.value = fLeague;
        render();
        if (wasFocused) {
          const nextSel = document.getElementById("fixtures-league-select");
          if (nextSel && typeof nextSel.focus === "function") {
            nextSel.focus({ preventScroll: true });
          }
        }
      });
    }
    const clearLeague = () => {
      fLeague = "";
      if ($lg) $lg.value = "";
      render();
      const nextSel = document.getElementById("fixtures-league-select");
      if (nextSel && typeof nextSel.focus === "function") {
        nextSel.focus({ preventScroll: true });
      }
    };
    const $clearBtn = document.getElementById("btn-clear-fixtures-league");
    if ($clearBtn) $clearBtn.addEventListener("click", clearLeague);
    const $emptyClearBtn = document.getElementById(
      "btn-empty-clear-fixtures-league",
    );
    if ($emptyClearBtn) $emptyClearBtn.addEventListener("click", clearLeague);
  }

  function renderCupFilterBarHtml(
    allComps,
    countsMap,
    totalCount,
    activeComp,
    visibleCount,
    modeLabel,
    todayOnly,
    drawOnly,
  ) {
    const ordered = allComps
      .slice()
      .sort((a, b) => getCupCompMeta(a).order - getCupCompMeta(b).order);
    if (activeComp && !ordered.includes(activeComp)) {
      ordered.push(activeComp);
    }
    const euroComps = ordered.filter(
      (name) => getCupCompMeta(name).group === "europe",
    );
    const domComps = ordered.filter(
      (name) => getCupCompMeta(name).group !== "europe",
    );

    const renderOption = (compName) => {
      const cnt = countsMap[compName] || 0;
      const logoUrl =
        typeof LEAGUE_LOGOS !== "undefined" && LEAGUE_LOGOS
          ? LEAGUE_LOGOS[compName]
          : null;
      const crestHtml = logoUrl
        ? `<img class="fixtures-league-opt-crest" src="${esc(logoUrl)}" alt="" width="18" height="18" decoding="async">`
        : "";
      return (
        `<option value="${esc(compName)}"${activeComp === compName ? " selected" : ""}>` +
        crestHtml +
        `<span class="fixtures-league-opt-name">${esc(compName)}</span>` +
        `<span class="fixtures-league-opt-count"> (${cnt})</span>` +
        `</option>`
      );
    };

    const allOptionHtml =
      `<option value=""${!activeComp ? " selected" : ""}>` +
      `<svg class="fixtures-league-opt-globe" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8M12 3a13.5 13.5 0 0 1 0 18M12 3a13.5 13.5 0 0 0 0 18"/></svg>` +
      `<span class="fixtures-league-opt-name">All Cup Competitions</span>` +
      `<span class="fixtures-league-opt-count"> (${totalCount})</span>` +
      `</option>`;

    const optgroupsHtml =
      (euroComps.length
        ? `<optgroup label="UEFA Europe">${euroComps.map(renderOption).join("")}</optgroup>`
        : "") +
      (domComps.length
        ? `<optgroup label="Domestic Cups">${domComps.map(renderOption).join("")}</optgroup>`
        : "");

    const activeCompsWithMatches = ordered.filter(
      (c) => (countsMap[c] || 0) > 0,
    ).length;
    const isCompleted = modeLabel === "completed";
    const nounSingular = isCompleted ? "result" : "tie";
    const nounPlural = isCompleted ? "results" : "ties";
    const scopeParts = [];
    if (!isCompleted && todayOnly) scopeParts.push("Today");
    if (!isCompleted && drawOnly) scopeParts.push("Draw Potential");
    const scopeSuffix = scopeParts.length
      ? ` &middot; ${scopeParts.join(" &middot; ")}`
      : "";

    const summaryHtml = activeComp
      ? `Showing <strong>${esc(activeComp)}</strong> &middot; ${visibleCount} ${visibleCount === 1 ? nounSingular : nounPlural}${scopeSuffix}`
      : `${activeCompsWithMatches} ${activeCompsWithMatches === 1 ? "cup" : "cups"} &middot; ${totalCount} ${totalCount === 1 ? nounSingular : nounPlural}${scopeSuffix}`;

    const clearBtnHtml = activeComp
      ? `<button type="button" class="fixtures-league-clear-btn" id="btn-clear-fixtures-league" aria-label="Clear cup filter and show all competitions">` +
        `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>` +
        `<span>All Cups</span>` +
        `</button>`
      : "";

    return (
      `<section class="fixtures-league-bar${activeComp ? " is-filtered" : ""}" id="fixtures-league-bar" aria-label="Cup competition filter">` +
      `<div class="fixtures-league-bar-info">` +
      `<span class="fixtures-league-bar-icon" aria-hidden="true">` +
      `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>` +
      `</span>` +
      `<div class="fixtures-league-bar-text">` +
      `<label class="fixtures-league-label" for="fixtures-league-select">Cup Filter</label>` +
      `<span class="fixtures-league-summary">${summaryHtml}</span>` +
      `</div>` +
      `</div>` +
      `<div class="fixtures-league-bar-controls">` +
      `<div class="fixtures-league-select-wrap">` +
      `<select class="fixtures-league-select" id="fixtures-league-select" name="cup-competition">` +
      `<button type="button"><selectedcontent></selectedcontent></button>` +
      allOptionHtml +
      optgroupsHtml +
      `</select>` +
      `<svg class="fixtures-league-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>` +
      `</div>` +
      clearBtnHtml +
      `</div>` +
      `</section>`
    );
  }

  function renderCupBadgeGroupsHtml(
    allComps,
    countsMap,
    totalCount,
    activeComp,
    modeLabel,
  ) {
    const ordered = allComps
      .slice()
      .sort((a, b) => getCupCompMeta(a).order - getCupCompMeta(b).order);
    const euroComps = ordered.filter(
      (name) => getCupCompMeta(name).group === "europe",
    );
    const domComps = ordered.filter(
      (name) => getCupCompMeta(name).group !== "europe",
    );
    const euroTotal = euroComps.reduce((s, n) => s + (countsMap[n] || 0), 0);
    const domTotal = domComps.reduce((s, n) => s + (countsMap[n] || 0), 0);
    const isAllActive = !activeComp;
    const noun = modeLabel === "completed" ? "completed" : "upcoming";

    const renderPill = (name, isEuro) => {
      const meta = getCupCompMeta(name);
      const cnt = countsMap[name] || 0;
      const isAct = activeComp === name;
      const toneCls = isEuro ? ` is-${meta.tone}` : " is-domestic";
      const stateCls =
        (isAct ? " is-active" : "") + (cnt === 0 ? " is-empty" : "");
      const codeHtml =
        isEuro && meta.shortCode
          ? `<span class="cup-code-tag is-${meta.tone}">${esc(meta.shortCode)}</span>`
          : "";
      return (
        `<button type="button" class="cup-comp-pill${toneCls}${stateCls}" data-cup-filter="${esc(name)}" aria-pressed="${isAct ? "true" : "false"}" title="${esc(name)} (${cnt} ${noun})">` +
        getLeagueCrestHtml(name, "cup-comp-pill-logo") +
        codeHtml +
        `<span class="cup-comp-pill-name">${esc(name)}</span>` +
        `<span class="cup-comp-pill-count">${cnt}</span>` +
        `</button>`
      );
    };

    const topRowHtml =
      `<div class="cup-badge-toolbar">` +
      `<button type="button" class="cup-comp-pill is-all${isAllActive ? " is-active" : ""}" data-cup-filter="" aria-pressed="${isAllActive ? "true" : "false"}">` +
      `<span class="cup-comp-pill-name">All Competitions</span>` +
      `<span class="cup-comp-pill-count">${totalCount}</span>` +
      `</button>` +
      (activeComp
        ? `<span class="cup-badge-active-hint">Showing <strong>${esc(activeComp)}</strong> &middot; click badge again to clear</span>`
        : `<span class="cup-badge-active-hint">${ordered.length} competitions &middot; click any badge to filter</span>`) +
      `</div>`;

    const euroRowHtml = euroComps.length
      ? `<div class="cup-badge-group is-europe" role="group" aria-label="UEFA European competitions">` +
        `<div class="cup-badge-group-head">` +
        `<span class="cup-badge-group-label is-europe">UEFA Europe</span>` +
        `<span class="cup-badge-group-total">${euroTotal}</span>` +
        `</div>` +
        `<div class="cup-badge-row">${euroComps.map((n) => renderPill(n, true)).join("")}</div>` +
        `</div>`
      : "";

    const domRowHtml = domComps.length
      ? `<div class="cup-badge-group is-domestic" role="group" aria-label="Domestic cup competitions">` +
        `<div class="cup-badge-group-head">` +
        `<span class="cup-badge-group-label is-domestic">Domestic Cups</span>` +
        `<span class="cup-badge-group-total">${domTotal}</span>` +
        `</div>` +
        `<div class="cup-badge-row">${domComps.map((n) => renderPill(n, false)).join("")}</div>` +
        `</div>`
      : "";

    return (
      `<div class="cup-badge-groups" role="region" aria-label="Filter by cup competition">` +
      topRowHtml +
      `<div class="cup-badge-groups-stack">${euroRowHtml}${domRowHtml}</div>` +
      `</div>`
    );
  }

  function bindCupSubNavEvents() {
    document.querySelectorAll(".cup-subnav-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextMode = btn.getAttribute("data-cup-sub") || "upcoming";
        if (nextMode !== cupSubView) {
          cupSubView = nextMode;
          render();
        }
      });
    });
    document.querySelectorAll(".cup-comp-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-cup-filter") || "";
        const nextLeague = target && fLeague === target ? "" : target;
        if (nextLeague !== fLeague) {
          fLeague = nextLeague;
          if ($lg) $lg.value = fLeague;
          render();
        }
      });
    });
  }

  function renderCupCompletedPanel(allResults) {
    const filtered = allResults.filter((r) => {
      if (fLeague && r.comp !== fLeague) return false;
      return true;
    });

    const n = filtered.length;
    let totGoals = 0,
      ht05Hits = 0,
      ht15Hits = 0,
      draws90 = 0,
      upsets = 0;
    filtered.forEach((r) => {
      const fthg = Number(r.fthg) || 0;
      const ftag = Number(r.ftag) || 0;
      const htTot = (Number(r.hthg) || 0) + (Number(r.htag) || 0);
      totGoals += fthg + ftag;
      if (htTot >= 1) ht05Hits++;
      if (htTot >= 2) ht15Hits++;
      if (fthg === ftag) draws90++;
      const ht = Number(r.home_tier) || 4;
      const at = Number(r.away_tier) || 4;
      const tb = fthg === ftag ? getCupTieBreakerWinner(r) : null;
      if (
        (ht > at && (fthg > ftag || (fthg === ftag && tb === "H"))) ||
        (at > ht && (ftag > fthg || (fthg === ftag && tb === "A")))
      ) {
        upsets++;
      }
    });

    const cm = ML && ML.cupMetrics ? ML.cupMetrics : null;
    let backtestHtml = "";
    if (cm && cm["1x2"] && cm["1x2"].cupAware) {
      const allRaw = cm["1x2"].raw;
      const allSafe = cm["1x2"].cupAware;
      const ct =
        cm.crossTier1x2 && cm.crossTier1x2.cupAware ? cm.crossTier1x2 : null;
      const ht05m = cm.ht05 && cm.ht05.cupAware ? cm.ht05.cupAware : null;
      const bttsm = cm.btts && cm.btts.cupAware ? cm.btts.cupAware : null;
      backtestHtml =
        `<div class="cup-insights-banner">` +
        `<div class="cup-insights-head">` +
        `<span class="cup-insights-title">Cup-Aware Safeguard Backtest (26/27 Completed Ties)</span>` +
        `<span class="cup-insights-tag">Strictly Odds-Free</span>` +
        `</div>` +
        `<div class="cup-insights-grid">` +
        `<div class="cup-insight-box">` +
        `<span class="cup-insight-lbl">All Cup 1X2 (n=${cm.nCompleted})</span>` +
        `<strong class="cup-insight-val">${allSafe.acc}% <span class="cup-insight-delta">vs ${allRaw.acc}% raw</span></strong>` +
        `<span class="cup-insight-sub">Log-Loss ${allRaw.ll} &rarr; <strong>${allSafe.ll}</strong> &middot; Brier ${allSafe.brier}</span>` +
        `</div>` +
        (ct
          ? `<div class="cup-insight-box">` +
            `<span class="cup-insight-lbl">Cross-Tier Ties (n=${ct.n})</span>` +
            `<strong class="cup-insight-val">${ct.cupAware.acc}% <span class="cup-insight-delta">vs ${ct.raw.acc}% raw</span></strong>` +
            `<span class="cup-insight-sub">Log-Loss ${ct.raw.ll} &rarr; <strong>${ct.cupAware.ll}</strong> &middot; Brier ${ct.cupAware.brier}</span>` +
            `</div>`
          : "") +
        (ht05m
          ? `<div class="cup-insight-box">` +
            `<span class="cup-insight-lbl">1st Half O0.5 Goals</span>` +
            `<strong class="cup-insight-val">${ht05m.q_hit}% Hit</strong>` +
            `<span class="cup-insight-sub">Actual ${ht05m.actual}% vs Model ${ht05m.mean_p}% &middot; LL ${ht05m.ll}</span>` +
            `</div>`
          : "") +
        (bttsm
          ? `<div class="cup-insight-box">` +
            `<span class="cup-insight-lbl">BTTS Yes (&ge;${bttsm.thresh || BTTS_PICK_THRESH}%)</span>` +
            `<strong class="cup-insight-val">${bttsm.q_n ? bttsm.q_hit + "% Hit" : "—"}</strong>` +
            `<span class="cup-insight-sub">Actual ${bttsm.actual}% vs Model ${bttsm.mean_p}% &middot; LL ${bttsm.ll}</span>` +
            `</div>`
          : "") +
        `<div class="cup-insight-box">` +
        `<span class="cup-insight-lbl">Cup Empirical Profile</span>` +
        `<strong class="cup-insight-val">${n ? (totGoals / n).toFixed(2) : "—"} g/m</strong>` +
        `<span class="cup-insight-sub">${n ? Math.round((draws90 / n) * 100) : 0}% 90m draws &middot; ${upsets} giant-killing${upsets === 1 ? "" : "s"}</span>` +
        `</div>` +
        `</div>` +
        `</div>`;
    }

    if (!n) {
      return (
        backtestHtml +
        '<div class="empty-state"><h2>No completed cup matches</h2><p>Try clearing your search or competition filter.</p></div>'
      );
    }

    // Group completed matches by competition + round (newest first)
    const groups = {};
    const groupOrder = [];
    filtered
      .slice()
      .sort((a, b) => parseDateKeyInt(b.date) - parseDateKeyInt(a.date))
      .forEach((r) => {
        const gk = `${r.comp || "Cup"} — ${r.round_name || (r.round != null ? "Round " + r.round : "Completed")}`;
        if (!groups[gk]) {
          groups[gk] = [];
          groupOrder.push(gk);
        }
        groups[gk].push(r);
      });

    const sectionsHtml = groupOrder
      .map((gk, idx) => {
        const rows = groups[gk];
        const compName = rows[0].comp || "";
        const initialCollapse =
          !fLeague && !fTeam && !fOpp && idx >= 2 ? " collapsed" : "";
        const deferredCls = idx >= 2 ? " fixtures-league-deferred" : "";
        const trHtml = rows
          .map((r) => {
            const fthg = Number(r.fthg) || 0;
            const ftag = Number(r.ftag) || 0;
            const ht = Number(r.home_tier) || 4;
            const at = Number(r.away_tier) || 4;
            const tb = fthg === ftag ? getCupTieBreakerWinner(r) : null;
            const isShock =
              (ht > at && (fthg > ftag || (fthg === ftag && tb === "H"))) ||
              (at > ht && (ftag > fthg || (fthg === ftag && tb === "A")));
            const isCloseDraw = fthg === ftag && ht !== at && !isShock;
            let extraNote = "";
            if (r.pen) extraNote = `Pen ${r.pen.h}-${r.pen.a}`;
            else if (r.et) extraNote = `ET ${r.et.h}-${r.et.a}`;
            const shockBadge = isShock
              ? '<span class="fixture-tag cup-giant-killer">Upset</span>'
              : isCloseDraw
                ? '<span class="fixture-tag cup-upset-watch">90m Draw</span>'
                : "";
            const cnrTxt = r.tc > 0 ? `${r.hc}-${r.ac} (${r.tc})` : "\u2014";
            return (
              `<tr class="${isShock ? "cup-res-shock" : ""}">` +
              `<td class="cup-res-date">${esc(formatFixtureDateShort(r.date))}</td>` +
              `<td class="cup-res-team home"><span class="cup-res-team-inner"><span class="cup-res-tier">${esc(r.home_tier_label === "Lower Tier (Hist)" ? "Lower" : r.home_tier_label || "Lower")}</span><span class="cup-res-tname">${esc(r.home)}</span>${getTeamBadgeHtml(r.home, "cup-res-logo")}</span></td>` +
              `<td class="cup-res-score"><strong>${fthg}&ndash;${ftag}</strong>${extraNote ? `<span class="cup-res-et">${esc(extraNote)}</span>` : ""}</td>` +
              `<td class="cup-res-team away"><span class="cup-res-team-inner">${getTeamBadgeHtml(r.away, "cup-res-logo")}<span class="cup-res-tname">${esc(r.away)}</span><span class="cup-res-tier">${esc(r.away_tier_label === "Lower Tier (Hist)" ? "Lower" : r.away_tier_label || "Lower")}</span></span></td>` +
              `<td class="cup-res-ht">${r.hthg}&ndash;${r.htag}</td>` +
              `<td class="cup-res-cnr">${cnrTxt}</td>` +
              `<td class="cup-res-flag">${shockBadge}</td>` +
              `</tr>`
            );
          })
          .join("");

        const compMeta = getCupCompMeta(compName);
        const compEuroCls =
          compMeta.group === "europe" ? ` is-${compMeta.tone}` : "";
        const compCodeTag =
          compMeta.group === "europe" && compMeta.shortCode
            ? `<span class="cup-code-tag is-${compMeta.tone}">${esc(compMeta.shortCode)}</span>`
            : "";

        return (
          `<section class="league-section fixtures-league-section${initialCollapse}${deferredCls}">` +
          `<div class="league-header fixtures-league-header${compEuroCls}" role="button" tabindex="0" aria-label="Toggle ${esc(gk)}">` +
          `<div class="league-title-group">` +
          getLeagueCrestHtml(compName, "league-header-logo") +
          compCodeTag +
          `<h2 class="league-name">${esc(gk)}</h2>` +
          `</div>` +
          `<span class="league-badge">${rows.length} completed</span>` +
          `<span class="league-toggle" aria-hidden="true">&#9660;</span></div>` +
          `<div class="league-body"><div class="cup-results-table-wrap">` +
          `<table class="cup-results-table"><thead><tr>` +
          `<th>Date</th><th>Home</th><th>90m FT</th><th>Away</th><th>HT</th><th>Corners</th><th>Note</th>` +
          `</tr></thead><tbody>${trHtml}</tbody></table>` +
          `</div></div></section>`
        );
      })
      .join("");

    return backtestHtml + sectionsHtml;
  }

  // ── Results & Backtesting View ──────────────────────────────────
  function parseMatchDateTs(dStr) {
    if (!dStr) return 0;
    const p = dStr.split("/");
    if (p.length === 3) return new Date(p[2], p[1] - 1, p[0]).getTime();
    return 0;
  }

  function formatResultDisplayDate(dStr) {
    if (!dStr) return "";
    const p = dStr.split("/");
    if (p.length === 3) {
      const d = new Date(p[2], p[1] - 1, p[0]);
      const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      const months = [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
      ];
      return `${days[d.getDay()]} ${p[0]} ${months[d.getMonth()]} ${p[2]}`;
    }
    return dStr;
  }

  function getResultTeamCrestHtml(team) {
    return getTeamCrestHtml(team, "result-team-logo");
  }

  function getEvaluated2627Matches() {
    const cacheKey =
      (D && D.m ? D.m.length : 0) +
      "|" +
      ((ML && ML.generation) || 0) +
      "|" +
      ((ML && ML.updated) || "");
    if (resultsEvalCache && resultsEvalCache.key === cacheKey) {
      return resultsEvalCache;
    }

    const leagues2627 = [];
    D.l.forEach((lg) => {
      if (lg.includes("26/27")) {
        leagues2627.push(lg);
      }
    });

    let maxDateTs = 0;
    const raw2627 = [];
    for (let i = 0, len = D.m.length; i < len; i++) {
      const m = D.m[i];
      const lgName = D.l[m[M.LG]];
      if (lgName && lgName.includes("26/27")) {
        const ts = parseMatchDateTs(m[M.DATE]);
        if (ts > maxDateTs) maxDateTs = ts;
        raw2627.push({ m, ts, lgName });
      }
    }

    const evaluated2627 = raw2627.map((item) => {
      const m = item.m;
      const home = teamName(m[M.HOME]);
      const away = teamName(m[M.AWAY]);
      const baseLg = baseLeague(item.lgName);
      const matchKey = item.lgName + "|" + m[M.DATE] + "|" + home + "|" + away;
      const preMatch = MODEL_RATINGS.preMatch2627[matchKey] || null;
      const pred = predictMatchOutright(home, away, null, null, {
        league: item.lgName,
        preMatch: preMatch,
        matchKey: matchKey,
      });
      let pick = "H",
        pickLabel = "Home Win",
        pickProb = pred.probH;
      if (pred.probA > pred.probH && pred.probA >= pred.probD) {
        pick = "A";
        pickLabel = "Away Win";
        pickProb = pred.probA;
      } else if (pred.probD > pred.probH && pred.probD > pred.probA) {
        pick = "D";
        pickLabel = "Draw";
        pickProb = pred.probD;
      }

      const actualFTR = m[M.FTR];
      const isHit = pick === actualFTR;
      const isHighConf = pickProb >= 50;

      const htGoalProb = pred.probHt05 != null ? pred.probHt05 : 0;
      const htGoalPick = htGoalProb >= 65;
      const actualHtGoal = (m[M.HTHG] || 0) + (m[M.HTAG] || 0) > 0;

      const htO15Prob = pred.probHtO15 != null ? pred.probHtO15 : 0;
      const htO15Pick = htO15Prob >= 45;
      const actualHtO15 = (m[M.HTHG] || 0) + (m[M.HTAG] || 0) >= 2;

      const c10Prob = pred.probC10 != null ? pred.probC10 : 0;
      const totalCorners = (m[M.HC] || 0) + (m[M.AC] || 0);
      const hasCorners = hasTrackedCorners(m, item.lgName);
      const c10Pick = hasCorners && c10Prob >= 50;
      const actualC10 = hasCorners && (m[M.C10] === 1 || totalCorners >= 10);

      const bttsProb = pred.probBtts != null ? pred.probBtts : 0;
      const bttsPick = bttsProb >= BTTS_PICK_THRESH;
      const actualBtts = (m[M.FTHG] || 0) >= 1 && (m[M.FTAG] || 0) >= 1;

      const o25Prob = pred.probO25 != null ? pred.probO25 : 0;
      const o25Pick = o25Prob >= O25_PICK_THRESH;
      const actualO25 = (m[M.FTHG] || 0) + (m[M.FTAG] || 0) >= 3;

      const dcProb = pred.dcProb != null ? pred.dcProb : 0;
      const dcPick = pred.dcPick || "1X";
      const dcQual = dcProb >= 75;
      const actualDcHit =
        dcPick === "1X"
          ? actualFTR === "H" || actualFTR === "D"
          : actualFTR === "A" || actualFTR === "D";

      const drawSpecProb =
        pred.probDrawSpec != null ? pred.probDrawSpec : pred.probD;
      const drawSignalPick =
        drawSpecProb >= DRAW_PICK_THRESH &&
        Math.abs(pred.probH - pred.probA) <= 15;
      const actualDraw = actualFTR === "D";

      let actualLabel = "Draw";
      if (actualFTR === "H") actualLabel = "Home Win";
      else if (actualFTR === "A") actualLabel = "Away Win";

      return {
        m,
        ts: item.ts,
        lgName: item.lgName,
        baseLg,
        home,
        away,
        homeLow: home.toLowerCase(),
        awayLow: away.toLowerCase(),
        fthg: m[M.FTHG],
        ftag: m[M.FTAG],
        hthg: m[M.HTHG],
        htag: m[M.HTAG],
        hc: m[M.HC] || 0,
        ac: m[M.AC] || 0,
        totalCorners,
        hasCorners,
        pred,
        pick,
        pickLabel,
        pickProb,
        actualFTR,
        actualLabel,
        isHit,
        isHighConf,
        htGoalPick,
        actualHtGoal,
        htO15Prob,
        htO15Pick,
        actualHtO15,
        c10Pick,
        actualC10,
        bttsProb,
        bttsPick,
        actualBtts,
        o25Prob,
        o25Pick,
        actualO25,
        dcProb,
        dcPick,
        dcQual,
        actualDcHit,
        drawSpecProb,
        drawSignalPick,
        actualDraw,
      };
    });

    evaluated2627.sort((a, b) => b.ts - a.ts);

    resultsEvalCache = {
      key: cacheKey,
      leagues2627,
      maxDateTs,
      evaluated2627,
    };
    return resultsEvalCache;
  }

  function renderResultsMoreBtnHtml(shownCount, totalCount) {
    const remaining = Math.max(0, totalCount - shownCount);
    if (remaining <= 0) return "";
    const step = Math.min(RESULTS_PAGE_STEP, remaining);
    return (
      `<div class="results-more-wrap" id="results-more-wrap">` +
      `<button type="button" class="results-more-btn" id="btn-results-show-more">` +
      `Show ${step} More ${step === 1 ? "Result" : "Results"} ` +
      `<span class="results-more-meta">(Showing ${shownCount} of ${totalCount})</span>` +
      `</button>` +
      `</div>`
    );
  }

  function renderResultsView(fullRebuild) {
    $filterBar.hidden = true;
    $customBanner.classList.remove("visible");
    if ($stats) $stats.innerHTML = "";

    if (!D || !D.m || !D.m.length) {
      $main.innerHTML =
        '<div class="empty-state"><h2>DATA NOT LOADED</h2><p>Could not find match data in data.js.</p></div>';
      return;
    }

    const { leagues2627, maxDateTs, evaluated2627 } = getEvaluated2627Matches();

    if (!evaluated2627.length) {
      $main.innerHTML =
        '<div class="empty-state"><h2>NO 26/27 MATCHES FOUND</h2><p>No completed matches were found for the 26/27 season.</p></div>';
      return;
    }

    // 1. Timeframe, league & search filtering over memoized 26/27 predictions
    const gwCutoff = maxDateTs - 7 * 86400 * 1000;
    const monthCutoff = maxDateTs - 30 * 86400 * 1000;
    const searchLow = (rSearch || "").trim().toLowerCase();
    const evaluatedAll = [];

    for (let i = 0, len = evaluated2627.length; i < len; i++) {
      const item = evaluated2627[i];
      if (rTimeframe === "gameweek" && item.ts < gwCutoff) continue;
      if (rTimeframe === "month" && item.ts < monthCutoff) continue;
      if (rLeague && item.lgName !== rLeague && item.baseLg !== rLeague) {
        continue;
      }
      if (
        searchLow &&
        !item.homeLow.includes(searchLow) &&
        !item.awayLow.includes(searchLow)
      ) {
        continue;
      }
      evaluatedAll.push(item);
    }

    // Check if search yields matches across full season if 0 in current timeframe
    let seasonMatchesForSearchCount = 0;
    if (searchLow && rTimeframe !== "season") {
      for (let i = 0, len = evaluated2627.length; i < len; i++) {
        const item = evaluated2627[i];
        if (
          item.homeLow.includes(searchLow) ||
          item.awayLow.includes(searchLow)
        ) {
          seasonMatchesForSearchCount++;
        }
      }
    }

    // 4. Compute Executive KPIs across all evaluated matches for this timeframe & league
    const totalEval = evaluatedAll.length;
    const hitsCount = evaluatedAll.filter((x) => x.isHit).length;
    const accPct = totalEval
      ? ((hitsCount / totalEval) * 100).toFixed(1)
      : "0.0";

    const hcMatches = evaluatedAll.filter((x) => x.isHighConf);
    const hcHits = hcMatches.filter((x) => x.isHit).length;
    const hcPct = hcMatches.length
      ? ((hcHits / hcMatches.length) * 100).toFixed(1)
      : "0.0";

    const htPicks = evaluatedAll.filter((x) => x.htGoalPick);
    const htHits = htPicks.filter((x) => x.actualHtGoal).length;
    const htPct = htPicks.length
      ? ((htHits / htPicks.length) * 100).toFixed(1)
      : "0.0";

    const htO15Picks = evaluatedAll.filter((x) => x.htO15Pick);
    const htO15Hits = htO15Picks.filter((x) => x.actualHtO15).length;
    const htO15Pct = htO15Picks.length
      ? ((htO15Hits / htO15Picks.length) * 100).toFixed(1)
      : "0.0";

    const c10Picks = evaluatedAll.filter((x) => x.c10Pick);
    const c10Hits = c10Picks.filter((x) => x.actualC10).length;
    const c10Pct = c10Picks.length
      ? ((c10Hits / c10Picks.length) * 100).toFixed(1)
      : "0.0";

    const bttsPicks = evaluatedAll.filter((x) => x.bttsPick);
    const bttsHits = bttsPicks.filter((x) => x.actualBtts).length;
    const bttsPct = bttsPicks.length
      ? ((bttsHits / bttsPicks.length) * 100).toFixed(1)
      : "0.0";

    const o25Picks = evaluatedAll.filter((x) => x.o25Pick);
    const o25Hits = o25Picks.filter((x) => x.actualO25).length;
    const o25Pct = o25Picks.length
      ? ((o25Hits / o25Picks.length) * 100).toFixed(1)
      : "0.0";

    const dcPicks = evaluatedAll.filter((x) => x.dcQual);
    const dcHits = dcPicks.filter((x) => x.actualDcHit).length;
    const dcPct = dcPicks.length
      ? ((dcHits / dcPicks.length) * 100).toFixed(1)
      : "0.0";

    const drawSignalPicks = evaluatedAll.filter((x) => x.drawSignalPick);
    const drawSignalHits = drawSignalPicks.filter((x) => x.actualDraw).length;
    const drawSignalPct = drawSignalPicks.length
      ? ((drawSignalHits / drawSignalPicks.length) * 100).toFixed(1)
      : "0.0";

    // 5. Outcome filtering for display feed (already sorted newest first)
    const displayMatches = evaluatedAll.filter((x) => {
      if (rFilter === "hits") return x.isHit;
      if (rFilter === "misses") return !x.isHit;
      if (rFilter === "high_conf") return x.isHighConf;
      if (rFilter === "draw_signals") return x.drawSignalPick;
      return true; // "all"
    });

    // 6. Build KPI Grid HTML
    const kpisGridHtml =
      // KPI 1: 1X2 Accuracy
      `<div class="results-kpi-card accent-green">` +
      `<div class="results-kpi-label">Overall 1X2 Accuracy</div>` +
      `<div class="results-kpi-val">${accPct}%</div>` +
      `<div class="results-kpi-meta"><span class="kpi-count">${hitsCount} ${hitsCount === 1 ? "Hit" : "Hits"}</span> / ${totalEval} Finished</div>` +
      `<div class="results-kpi-bar"><div class="results-kpi-bar-fill green" style="width:${Math.min(100, Math.max(5, accPct))}%"></div></div>` +
      `</div>` +
      // KPI 2: High Confidence Accuracy
      `<div class="results-kpi-card accent-amber">` +
      `<div class="results-kpi-label">High-Confidence Picks (≥50%)</div>` +
      `<div class="results-kpi-val">${hcPct}%</div>` +
      `<div class="results-kpi-meta"><span class="kpi-count">${hcHits} ${hcHits === 1 ? "Hit" : "Hits"}</span> / ${hcMatches.length} Qualified</div>` +
      `<div class="results-kpi-bar"><div class="results-kpi-bar-fill amber" style="width:${Math.min(100, Math.max(5, hcPct))}%"></div></div>` +
      `</div>` +
      // KPI 3: 10+ Corners Hit Rate
      `<div class="results-kpi-card accent-cyan">` +
      `<div class="results-kpi-label">10+ Corners Hit Rate</div>` +
      `<div class="results-kpi-val">${c10Pct}%</div>` +
      `<div class="results-kpi-meta"><span class="kpi-count">${c10Hits} ${c10Hits === 1 ? "Hit" : "Hits"}</span> / ${c10Picks.length} Qualified (≥50%)</div>` +
      `<div class="results-kpi-bar"><div class="results-kpi-bar-fill cyan" style="width:${Math.min(100, Math.max(5, c10Pct))}%"></div></div>` +
      `</div>` +
      // KPI 4: 1st Half Goal Hit Rate
      `<div class="results-kpi-card accent-purple">` +
      `<div class="results-kpi-label">1st Half Goal Hit Rate</div>` +
      `<div class="results-kpi-val">${htPct}%</div>` +
      `<div class="results-kpi-meta"><span class="kpi-count">${htHits} ${htHits === 1 ? "Hit" : "Hits"}</span> / ${htPicks.length} Qualified (≥65%)</div>` +
      `<div class="results-kpi-bar"><div class="results-kpi-bar-fill purple" style="width:${Math.min(100, Math.max(5, htPct))}%"></div></div>` +
      `</div>` +
      // KPI 5: 1st Half Over 1.5 Goals Hit Rate
      `<div class="results-kpi-card accent-magenta" title="Zero-lookahead Over 1.5 First-Half Goals hit rate on ≥45% model picks">` +
      `<div class="results-kpi-label">1st Half Over 1.5 Goals</div>` +
      `<div class="results-kpi-val">${htO15Picks.length ? htO15Pct + "%" : "—"}</div>` +
      `<div class="results-kpi-meta"><span class="kpi-count">${htO15Hits} ${htO15Hits === 1 ? "Hit" : "Hits"}</span> / ${htO15Picks.length} Qualified (≥45%)</div>` +
      `<div class="results-kpi-bar"><div class="results-kpi-bar-fill magenta" style="width:${htO15Picks.length ? Math.min(100, Math.max(5, Number(htO15Pct))) : 0}%"></div></div>` +
      `</div>` +
      // KPI 6: BTTS Yes Hit Rate
      `<div class="results-kpi-card accent-blue" title="Zero-lookahead Both Teams to Score (Yes) hit rate on ≥${BTTS_PICK_THRESH}% self-learning model picks">` +
      `<div class="results-kpi-label">BTTS Yes Hit Rate</div>` +
      `<div class="results-kpi-val">${bttsPicks.length ? bttsPct + "%" : "—"}</div>` +
      `<div class="results-kpi-meta"><span class="kpi-count">${bttsHits} ${bttsHits === 1 ? "Hit" : "Hits"}</span> / ${bttsPicks.length} Qualified (≥${BTTS_PICK_THRESH}%)</div>` +
      `<div class="results-kpi-bar"><div class="results-kpi-bar-fill blue" style="width:${bttsPicks.length ? Math.min(100, Math.max(5, Number(bttsPct))) : 0}%"></div></div>` +
      `</div>` +
      // KPI 7: Over 2.5 Goals Hit Rate
      `<div class="results-kpi-card accent-green" title="Zero-lookahead Over 2.5 Goals hit rate on ≥${O25_PICK_THRESH}% self-learning model picks">` +
      `<div class="results-kpi-label">Over 2.5 Goals</div>` +
      `<div class="results-kpi-val">${o25Picks.length ? o25Pct + "%" : "—"}</div>` +
      `<div class="results-kpi-meta"><span class="kpi-count">${o25Hits} ${o25Hits === 1 ? "Hit" : "Hits"}</span> / ${o25Picks.length} Qualified (≥${O25_PICK_THRESH}%)</div>` +
      `<div class="results-kpi-bar"><div class="results-kpi-bar-fill green" style="width:${o25Picks.length ? Math.min(100, Math.max(5, Number(o25Pct))) : 0}%"></div></div>` +
      `</div>` +
      // KPI 8: Double Chance (1X/X2) Hit Rate
      `<div class="results-kpi-card accent-cyan" title="Zero-lookahead Double Chance (1X / X2) hit rate on ≥75% calibrated 1X2 model picks">` +
      `<div class="results-kpi-label">Double Chance (1X / X2)</div>` +
      `<div class="results-kpi-val">${dcPicks.length ? dcPct + "%" : "—"}</div>` +
      `<div class="results-kpi-meta"><span class="kpi-count">${dcHits} ${dcHits === 1 ? "Hit" : "Hits"}</span> / ${dcPicks.length} Qualified (≥75%)</div>` +
      `<div class="results-kpi-bar"><div class="results-kpi-bar-fill cyan" style="width:${dcPicks.length ? Math.min(100, Math.max(5, Number(dcPct))) : 0}%"></div></div>` +
      `</div>`;

    // Outcome Tabs HTML
    const drawTabMeta = drawSignalPicks.length
      ? `${drawSignalHits}/${drawSignalPicks.length} · ${drawSignalPct}%`
      : "0";
    const outcomeTabsHtml =
      `<button type="button" class="results-outcome-tab${rFilter === "all" ? " active" : ""}" data-rfilter="all">All (${totalEval})</button>` +
      `<button type="button" class="results-outcome-tab hit${rFilter === "hits" ? " active" : ""}" data-rfilter="hits">✓ Hits (${hitsCount})</button>` +
      `<button type="button" class="results-outcome-tab miss${rFilter === "misses" ? " active" : ""}" data-rfilter="misses">✕ Misses (${totalEval - hitsCount})</button>` +
      `<button type="button" class="results-outcome-tab high-conf${rFilter === "high_conf" ? " active" : ""}" data-rfilter="high_conf">★ High Conf (${hcMatches.length})</button>` +
      `<button type="button" class="results-outcome-tab draw-sig${rFilter === "draw_signals" ? " active" : ""}" data-rfilter="draw_signals" title="Self-learned Draw Specialist signals (≥${DRAW_PICK_THRESH}% draw probability &amp; balanced matchup)">Draw (${drawTabMeta})</button>`;

    // Match Cards HTML
    let cardsHtml = "";
    if (!displayMatches.length) {
      if (
        searchLow &&
        seasonMatchesForSearchCount > 0 &&
        rTimeframe !== "season"
      ) {
        cardsHtml =
          `<div class="results-empty-card">` +
          `<div class="results-empty-icon" aria-hidden="true">⚽</div>` +
          `<h3>No matches for "${esc(searchLow)}" in ${rTimeframe === "gameweek" ? "Latest Gameweek" : "Last 30 Days"}</h3>` +
          `<p>Found <strong>${seasonMatchesForSearchCount}</strong> completed matches across the full 26/27 season.</p>` +
          `<button type="button" class="results-switch-season-btn" id="btn-switch-season">View All ${seasonMatchesForSearchCount} Season Matches</button>` +
          `</div>`;
      } else {
        cardsHtml =
          `<div class="results-empty-card">` +
          `<div class="results-empty-icon" aria-hidden="true">⚽</div>` +
          `<h3>No match results found</h3>` +
          `<p>No finished matches matched your current timeframe, competition, or search filters.</p>` +
          `</div>`;
      }
    } else {
      const visibleMatches = displayMatches.slice(0, rVisibleLimit);
      cardsHtml =
        `<div class="results-feed" id="results-feed">` +
        visibleMatches.map(renderResultMatchCard).join("") +
        `</div>` +
        renderResultsMoreBtnHtml(visibleMatches.length, displayMatches.length);
    }

    // 7. Check if results container is already mounted
    const $container = $("results-container");
    const canDoTargetedUpdate = $container && fullRebuild !== true;

    if (canDoTargetedUpdate) {
      // Targeted DOM update: never recreate search input or filter panel
      const $kpiGrid = $("results-kpi-grid");
      if ($kpiGrid) $kpiGrid.innerHTML = kpisGridHtml;

      const $outcomeTabs = $("results-outcome-tabs");
      if ($outcomeTabs) $outcomeTabs.innerHTML = outcomeTabsHtml;

      const $feedWrap = $("results-feed-wrap");
      if ($feedWrap) $feedWrap.innerHTML = cardsHtml;

      // Update clear button visibility
      const $clearBtn = $("results-search-clear");
      if ($clearBtn) {
        $clearBtn.style.display = rSearch ? "inline-flex" : "none";
      }

      // Re-bind outcome tabs, Show More button, and season switch button
      bindResultsOutcomeTabs();
      bindResultsMoreBtn(displayMatches);
      bindSeasonSwitchBtn();
      return;
    }

    // Full Rebuild (initial render or switching views)
    // Capture existing search focus and caret position if rebuilding
    const $existingSearch = $("results-search-input");
    const searchHadFocus =
      $existingSearch && document.activeElement === $existingSearch;
    const selStart = searchHadFocus ? $existingSearch.selectionStart : null;
    const selEnd = searchHadFocus ? $existingSearch.selectionEnd : null;

    let leagueOptionsHtml = '<option value="">All Leagues</option>';
    leagues2627.forEach((lg) => {
      const selected = rLeague === lg ? ' selected="selected"' : "";
      leagueOptionsHtml += `<option value="${esc(lg)}"${selected}>${esc(baseLeague(lg))}</option>`;
    });

    const renderModelLearningStatusHtml = () => {
      if (!ML || !ML.markets) {
        return (
          `<details class="model-learning-status">` +
          `<summary class="mls-summary">` +
          `<span class="mls-title">Model Learning Status</span>` +
          `<span class="mls-badge online">TIER 1 ONLINE</span>` +
          `<span class="mls-meta">Chronological xG + Online Hedge Active · Odds-Independent</span>` +
          `</summary>` +
          `<div class="mls-body"><p class="mls-note">Run <code>python train_model.py</code> (or wait for the scheduled GitHub Action) to generate Tier 2 + Tier 3 walk-forward weights.</p></div>` +
          `</details>`
        );
      }

      const marketOrder = [
        { key: "1x2", label: "1X2 Outright" },
        { key: "o25", label: "Over 2.5 Goals" },
        { key: "draw", label: "Draw Specialist" },
        { key: "ht05", label: "1H Over 0.5" },
        { key: "ht15", label: "1H Over 1.5" },
        { key: "btts", label: "BTTS Yes" },
        { key: "c10", label: "10+ Corners" },
      ];
      let promotedCnt = 0;
      let totalMktCnt = 0;
      const cardsHtmlMls = marketOrder
        .map((mDef) => {
          const mk = ML.markets[mDef.key];
          if (!mk) return "";
          totalMktCnt++;
          if (mk.promoted) promotedCnt++;
          const bLL = mk.baseline ? Number(mk.baseline.ll) : null;
          const cLL = mk.challenger ? Number(mk.challenger.ll) : null;
          const cBr = mk.challenger ? Number(mk.challenger.brier) : null;
          const deltaLL = bLL != null && cLL != null ? cLL - bLL : null;
          const deltaStr =
            deltaLL != null
              ? (deltaLL <= 0 ? "" : "+") + deltaLL.toFixed(4)
              : "—";
          const mlPct =
            mk.params && mk.params.wML != null
              ? Math.round(mk.params.wML * 100)
              : 0;
          const paramPct = 100 - mlPct;
          const extraStat =
            mDef.key === "1x2" && mk.challenger
              ? `Acc ${mk.challenger.acc}% · HC ${mk.challenger.hc_acc}%`
              : mk.challenger && mk.challenger.q_hit != null
                ? `≥${mk.challenger.thresh}% Hit ${mk.challenger.q_hit}% (${mk.challenger.q_n})`
                : "";
          return (
            `<div class="mls-market-card">` +
            `<div class="mls-market-top">` +
            `<span class="mls-market-name">${esc(mDef.label)}</span>` +
            `<span class="mls-status-pill ${mk.promoted ? "promoted" : "kept"}">${mk.promoted ? "PROMOTED" : "CHAMPION"}</span>` +
            `</div>` +
            `<div class="mls-metrics-row">` +
            `<span title="Log-Loss on unseen 26/27 test matches (lower is better; delta vs static baseline)">LL <strong>${cLL != null ? cLL.toFixed(4) : "—"}</strong> <em class="mls-delta ${deltaLL != null && deltaLL <= 0 ? "good" : ""}">(${deltaStr})</em></span>` +
            `<span title="Brier Score calibration error on unseen 26/27 test matches (lower is better)">Brier <strong>${cBr != null ? cBr.toFixed(4) : "—"}</strong></span>` +
            `</div>` +
            `<div class="mls-blend-row">` +
            `<span>Blend: <strong>${paramPct}%</strong> Physics / <strong>${mlPct}%</strong> ML</span>` +
            (extraStat
              ? `<span class="mls-extra">${esc(extraStat)}</span>`
              : "") +
            `</div>` +
            `</div>`
          );
        })
        .join("");

      // Standout learned per-league priors from Tier 2
      const lgEntries = Object.entries(ML.leagues || {});
      let leagueHighlightsHtml = "";
      if (lgEntries.length) {
        const byHA = lgEntries
          .slice()
          .sort((a, b) => (b[1].homeEloAdv || 55) - (a[1].homeEloAdv || 55));
        const byDC = lgEntries
          .slice()
          .sort((a, b) => (b[1].dcWeight || 0.65) - (a[1].dcWeight || 0.65));
        const byDraw = lgEntries
          .slice()
          .sort((a, b) => (b[1].baseDraw || 0.27) - (a[1].baseDraw || 0.27));
        const chips = [
          byHA[0]
            ? `Top Home Edge: <strong>${esc(byHA[0][0])}</strong> (+${byHA[0][1].homeEloAdv} Elo)`
            : "",
          byHA[byHA.length - 1]
            ? `Lowest Home Edge: <strong>${esc(byHA[byHA.length - 1][0])}</strong> (+${byHA[byHA.length - 1][1].homeEloAdv} Elo)`
            : "",
          byDC[0]
            ? `Highest xG/Poisson Weight: <strong>${esc(byDC[0][0])}</strong> (${Math.round(byDC[0][1].dcWeight * 100)}%)`
            : "",
          byDraw[0]
            ? `Highest Draw Prior: <strong>${esc(byDraw[0][0])}</strong> (${(byDraw[0][1].baseDraw * 100).toFixed(1)}%)`
            : "",
        ].filter(Boolean);
        leagueHighlightsHtml =
          `<div class="mls-league-chips">` +
          chips
            .map((c) => `<span class="mls-league-chip">${c}</span>`)
            .join("") +
          `</div>`;
      }

      const updShort = (() => {
        if (!ML.updated) return "—";
        const d = new Date(ML.updated);
        if (Number.isNaN(d.getTime())) return String(ML.updated);
        const pad2 = (n) => String(n).padStart(2, "0");
        return `${pad2(d.getUTCDate())}/${pad2(d.getUTCMonth() + 1)}/${d.getUTCFullYear()} ${pad2(d.getUTCHours())}:${pad2(d.getUTCMinutes())} GMT`;
      })();
      const lStats = ML.ledgerStats || {};
      const ledgerStr = lStats.total
        ? `Ledger: ${lStats.total} tracked (${lStats.graded || 0} graded)`
        : "Ledger ready";
      const histArr = Array.isArray(ML.history)
        ? ML.history.slice(-3).reverse()
        : [];
      const histHtml = histArr.length
        ? `<div class="mls-history-bar">` +
          `<span class="mls-hist-label">Recent Runs:</span>` +
          histArr
            .map((h) => {
              const pCnt = h.promoted
                ? Object.values(h.promoted).filter(Boolean).length
                : 0;
              const dShort = String(h.ts || "").slice(0, 10);
              return `<span class="mls-hist-chip">Gen #${h.gen} (${esc(dShort)}) · ${pCnt}/4 promoted · 1X2 LL ${h.ll && h.ll["1x2"] ? h.ll["1x2"].toFixed(4) : "—"}</span>`;
            })
            .join("") +
          `</div>`
        : "";

      return (
        `<details class="model-learning-status">` +
        `<summary class="mls-summary">` +
        `<span class="mls-title">Model Learning Status</span>` +
        `<span class="mls-badge">GEN #${ML.generation || 1} · Polehead</span>` +
        `<span class="mls-badge odds-free" title="Bookmaker odds are strictly excluded from prediction inputs so Value Edge remains genuine">ODDS-INDEPENDENT</span>` +
        `<span class="mls-meta">${promotedCnt}/${totalMktCnt || marketOrder.length} Markets Promoted · ${(ML.nTrain || 0).toLocaleString()} Matches · Updated ${esc(updShort)}</span>` +
        `</summary>` +
        `<div class="mls-body">` +
        `<div class="mls-markets-grid">${cardsHtmlMls}</div>` +
        leagueHighlightsHtml +
        `<div class="mls-footer-bar">` +
        `<span title="Out-of-Fold (OOF) walk-forward validation: every 26/27 match is scored strictly using data prior to kickoff with zero hindsight">Walk-Forward Eval: <strong>${(ML.nEval2627 || 0).toLocaleString()}</strong> 26/27 unseen test matches · <strong>${ML.nUpcoming || 0}</strong> upcoming scored</span>` +
        `<span>${esc(ledgerStr)}</span>` +
        `</div>` +
        histHtml +
        `</div>` +
        `</details>`
      );
    };

    const kpisHtml =
      `<div class="results-header-panel">` +
      `<div class="results-title-row">` +
      `<div class="results-title-group">` +
      `<div class="results-headline">` +
      `<span class="results-pulse-dot" aria-hidden="true"></span>` +
      `<h2>Model Performance & Verification</h2>` +
      `</div>` +
      `<p class="results-subtext">` +
      `Continuous empirical validation of our bivariate Poisson models against completed fixtures. Evaluating predictive calibration, value edge integrity, and real-world outcomes across the 2026/27 football season.` +
      `</p>` +
      `</div>` +
      `</div>` +
      `<div class="results-kpi-grid" id="results-kpi-grid">${kpisGridHtml}</div>` +
      renderModelLearningStatusHtml() +
      `</div>`;

    const filterControlsHtml =
      `<div class="results-filter-panel" id="results-filter-panel">` +
      `<div class="results-filter-top">` +
      // Timeframe Selector
      `<div class="results-timeframe-group">` +
      `<span class="results-filter-label">Timeframe:</span>` +
      `<div class="results-pill-group">` +
      `<button type="button" class="results-pill-btn${rTimeframe === "gameweek" ? " active" : ""}" data-rtimeframe="gameweek">Latest Gameweek</button>` +
      `<button type="button" class="results-pill-btn${rTimeframe === "month" ? " active" : ""}" data-rtimeframe="month">Last 30 Days</button>` +
      `<button type="button" class="results-pill-btn${rTimeframe === "season" ? " active" : ""}" data-rtimeframe="season">Current Season</button>` +
      `</div>` +
      `</div>` +
      // League Selector
      `<div class="results-league-group">` +
      `<span class="results-filter-label">Competition:</span>` +
      `<select class="results-select" id="results-league-select" aria-label="Filter competition">${leagueOptionsHtml}</select>` +
      `</div>` +
      `</div>` +
      // Filter Sub-bar: Outcome filter tabs + Search box
      `<div class="results-filter-bottom">` +
      `<div class="results-outcome-tabs" id="results-outcome-tabs">${outcomeTabsHtml}</div>` +
      `<div class="results-search-wrap">` +
      `<span class="results-search-icon" aria-hidden="true">🔍</span>` +
      `<input type="text" id="results-search-input" class="results-search-input" placeholder="Search team (e.g. Liverpool)..." autocomplete="on" spellcheck="false" aria-label="Search team by name" value="${esc(rSearch)}">` +
      `<button type="button" class="results-search-clear" id="results-search-clear" aria-label="Clear search" style="${rSearch ? "display:inline-flex;" : "display:none;"}">✕</button>` +
      `</div>` +
      `</div>` +
      `</div>`;

    $main.innerHTML =
      `<div class="results-container" id="results-container">` +
      kpisHtml +
      filterControlsHtml +
      `<div class="results-feed-wrap" id="results-feed-wrap">${cardsHtml}</div>` +
      `</div>`;

    // 8. Bind interactive events
    bindResultsEvents();
    bindResultsMoreBtn(displayMatches);
    bindSeasonSwitchBtn();

    // Restore search focus and cursor selection if it had focus
    if (searchHadFocus) {
      const $newSearch = $("results-search-input");
      if ($newSearch) {
        $newSearch.focus();
        if (selStart !== null && selEnd !== null) {
          $newSearch.setSelectionRange(selStart, selEnd);
        }
      }
    }
  }

  function renderResultMatchCard(res, idx) {
    const isHit = res.isHit;
    const verdictClass = isHit ? "verdict-hit" : "verdict-miss";
    const verdictIcon = isHit ? "✓" : "✕";
    const verdictText = isHit ? "HIT" : "MISS";
    const deferredCls =
      typeof idx === "number" && idx >= 6 ? " result-card-deferred" : "";

    const homeCrestHtml = getResultTeamCrestHtml(res.home);
    const awayCrestHtml = getResultTeamCrestHtml(res.away);
    const fullDate = formatResultDisplayDate(res.m[M.DATE]);
    const shortDate = formatFixtureDateShort(res.m[M.DATE]) || fullDate;
    const lgNameClean = baseLeague(res.lgName);

    // Probability segments
    const pH = res.pred.probH;
    const pD = res.pred.probD;
    const pA = res.pred.probA;
    const actualFtr = res.m[M.FTR];

    const isHighConfBadge = res.isHighConf
      ? `<span class="result-highconf-badge" title="High confidence prediction (≥50% probability)">★ HC ${res.pickProb}%</span>`
      : "";

    // Submarket chips
    const actualHtText = res.actualHtGoal
      ? `Yes (${res.hthg}-${res.htag})`
      : "0-0";
    const htPickBadge = res.htGoalPick
      ? res.actualHtGoal
        ? `<span class="res-sub-badge hit" title="1st Half Goal pick hit">✓</span>`
        : `<span class="res-sub-badge miss" title="1st Half Goal pick miss">✕</span>`
      : "";

    const htTotGoals = (res.hthg || 0) + (res.htag || 0);
    const htO15Disp = Math.round(res.htO15Prob != null ? res.htO15Prob : 0);
    const htO15PickBadge = res.htO15Pick
      ? res.actualHtO15
        ? `<span class="res-sub-badge hit" title="Over 1.5 1st Half Goals pick hit (${res.htO15Prob}% model, ${htTotGoals} HT goals)">✓</span>`
        : `<span class="res-sub-badge miss" title="Over 1.5 1st Half Goals pick miss (${res.htO15Prob}% model, ${htTotGoals} HT goals)">✕</span>`
      : res.actualHtO15
        ? `<span class="res-sub-badge info" title="2+ HT goals occurred (${res.htO15Prob}% model)">2+</span>`
        : "";

    const actualC10Text = res.hasCorners
      ? `${res.totalCorners} (${res.hc}-${res.ac})`
      : "\u2014";
    const c10PickBadge = res.c10Pick
      ? res.actualC10
        ? `<span class="res-sub-badge hit" title="10+ Corners pick hit">✓ 10+</span>`
        : `<span class="res-sub-badge miss" title="10+ Corners pick miss">✕ 10+</span>`
      : "";

    const bttsDisp = Math.round(res.bttsProb != null ? res.bttsProb : 0);
    const actualBttsText = res.actualBtts ? "Yes" : "No";
    const bttsPickBadge = res.bttsPick
      ? res.actualBtts
        ? `<span class="res-sub-badge hit" title="BTTS Yes pick hit (${res.bttsProb}% model)">✓</span>`
        : `<span class="res-sub-badge miss" title="BTTS Yes pick miss (${res.bttsProb}% model)">✕</span>`
      : `<span class="res-sub-badge info" title="Model BTTS Yes ${res.bttsProb}%">${bttsDisp}%</span>`;

    const totFtGoals = (res.fthg || 0) + (res.ftag || 0);
    const o25Disp = Math.round(res.o25Prob != null ? res.o25Prob : 0);
    const actualO25Text = res.actualO25 ? "Yes" : "No";
    const o25PickBadge = res.o25Pick
      ? res.actualO25
        ? `<span class="res-sub-badge hit" title="Over 2.5 Goals pick hit (${res.o25Prob}% model, ${totFtGoals} goals)">✓</span>`
        : `<span class="res-sub-badge miss" title="Over 2.5 Goals pick miss (${res.o25Prob}% model, ${totFtGoals} goals)">✕</span>`
      : `<span class="res-sub-badge info" title="Model Over 2.5 Goals ${res.o25Prob}%">${o25Disp}%</span>`;

    return (
      `<article class="result-match-card ${verdictClass}${deferredCls}">` +
      // Top header row: League, Date, HC badge, Verdict Pill
      `<div class="result-match-header">` +
      `<div class="result-match-meta">` +
      `${renderKickoffBadgeHtml(res.m[M.DATE], "", { variant: "result", extraClass: "result-kickoff-badge", title: fullDate })}` +
      `<span class="result-league-badge">${getLeagueCrestHtml(lgNameClean, "result-league-logo")}<span class="result-league-text">${esc(lgNameClean)}</span></span>` +
      `</div>` +
      `<div class="result-header-bottom">` +
      isHighConfBadge +
      `<div class="result-verdict-pill ${verdictClass}">` +
      `<span class="result-verdict-icon" aria-hidden="true">${verdictIcon}</span>` +
      `<span class="result-verdict-text">${verdictText}</span>` +
      `</div>` +
      `</div>` +
      `</div>` +
      // Broadcast symmetric scoreboard (crest above team name)
      `<div class="result-scoreboard">` +
      (() => {
        const hc = getTeamColor(res.home);
        return (
          `<div class="result-team home${hc ? " has-club-color" : ""}"${hc ? ` style="--club-color:${hc}"` : ""}>` +
          homeCrestHtml +
          `<span class="result-team-name">${esc(res.home)}</span>` +
          `</div>`
        );
      })() +
      `<div class="result-score-block">` +
      `<div class="result-ft-score">${res.fthg}–${res.ftag}</div>` +
      `<div class="result-ht-score">HT ${res.hthg}–${res.htag}</div>` +
      `</div>` +
      (() => {
        const ac = getTeamColor(res.away);
        return (
          `<div class="result-team away${ac ? " has-club-color" : ""}"${ac ? ` style="--club-color:${ac}"` : ""}>` +
          awayCrestHtml +
          `<span class="result-team-name">${esc(res.away)}</span>` +
          `</div>`
        );
      })() +
      `</div>` +
      // Prediction calibration panel
      `<div class="result-pred-banner">` +
      `<div class="result-pred-line">` +
      `<div class="result-pred-pick-group">` +
      `<span class="result-pred-tag">Pick</span>` +
      `<strong class="result-pred-pick-name">${esc(res.pickLabel)} <span class="result-pred-pct">${res.pickProb}%</span></strong>` +
      `</div>` +
      `<div class="result-actual-line">` +
      `<span class="result-pred-tag">Actual</span>` +
      `<strong>${esc(res.actualLabel)}</strong>` +
      `</div>` +
      `</div>` +
      // Precision 4px proportional bar + unclipped 3-column tabular legend
      `<div class="result-prob-wrap">` +
      `<div class="result-prob-bar" aria-hidden="true">` +
      `<div class="result-prob-segment seg-h${res.pick === "H" ? " selected" : ""}" style="flex:${pH} 1 0%;"></div>` +
      `<div class="result-prob-segment seg-d${res.pick === "D" ? " selected" : ""}" style="flex:${pD} 1 0%;"></div>` +
      `<div class="result-prob-segment seg-a${res.pick === "A" ? " selected" : ""}" style="flex:${pA} 1 0%;"></div>` +
      `</div>` +
      `<div class="result-prob-legend">` +
      `<span class="result-prob-cell seg-h${res.pick === "H" ? " selected" : ""}${actualFtr === "H" ? " is-actual" : ""}">1 <strong>${pH}%</strong></span>` +
      `<span class="result-prob-cell seg-d${res.pick === "D" ? " selected" : ""}${actualFtr === "D" ? " is-actual" : ""}">X <strong>${pD}%</strong></span>` +
      `<span class="result-prob-cell seg-a${res.pick === "A" ? " selected" : ""}${actualFtr === "A" ? " is-actual" : ""}">2 <strong>${pA}%</strong></span>` +
      `</div>` +
      `</div>` +
      // Sub-markets detail strip (2x2 balanced grid)
      `<div class="result-submarkets-strip">` +
      `<div class="result-sub-item">` +
      `<span class="sub-dim">xG</span><span class="result-sub-val"><strong>${res.pred.lambda.toFixed(2)}–${res.pred.mu.toFixed(2)}</strong></span>` +
      `</div>` +
      `<div class="result-sub-item">` +
      `<span class="sub-dim">1H</span><span class="result-sub-val"><strong>${actualHtText}</strong>${htPickBadge}</span>` +
      `</div>` +
      `<div class="result-sub-item" title="Over 1.5 First-Half Goals: Model ${res.htO15Prob}% · Actual ${htTotGoals} HT goal${htTotGoals === 1 ? "" : "s"}">` +
      `<span class="sub-dim">1H O1.5</span><span class="result-sub-val"><strong>${htO15Disp}%</strong>${htO15PickBadge}</span>` +
      `</div>` +
      `<div class="result-sub-item">` +
      `<span class="sub-dim">Crn</span><span class="result-sub-val"><strong>${actualC10Text}</strong>${c10PickBadge}</span>` +
      `</div>` +
      `<div class="result-sub-item" title="Both Teams to Score: Model ${res.bttsProb}% Yes · Actual ${actualBttsText} (${res.fthg}-${res.ftag})">` +
      `<span class="sub-dim">BTTS</span><span class="result-sub-val"><strong>${actualBttsText}</strong>${bttsPickBadge}</span>` +
      `</div>` +
      `<div class="result-sub-item" title="Over 2.5 Goals: Model ${res.o25Prob}% · Actual ${actualO25Text} (${totFtGoals} goal${totFtGoals === 1 ? "" : "s"})">` +
      `<span class="sub-dim">O2.5</span><span class="result-sub-val"><strong>${actualO25Text}</strong>${o25PickBadge}</span>` +
      `</div>` +
      `</div>` +
      `</div>` +
      `</article>`
    );
  }

  function bindResultsMoreBtn(displayMatches) {
    const $moreBtn = $("btn-results-show-more");
    if (!$moreBtn || !Array.isArray(displayMatches)) return;
    $moreBtn.addEventListener("click", () => {
      const prevLimit = rVisibleLimit;
      rVisibleLimit = Math.min(
        displayMatches.length,
        rVisibleLimit + RESULTS_PAGE_STEP,
      );
      const $feed = $("results-feed");
      const $moreWrap = $("results-more-wrap");
      if ($feed && typeof $feed.insertAdjacentHTML === "function") {
        const nextSlice = displayMatches.slice(prevLimit, rVisibleLimit);
        const appendHtml = nextSlice
          .map((res, i) => renderResultMatchCard(res, prevLimit + i))
          .join("");
        $feed.insertAdjacentHTML("beforeend", appendHtml);
        if ($moreWrap) {
          if (rVisibleLimit >= displayMatches.length) {
            $moreWrap.remove();
          } else {
            $moreWrap.outerHTML = renderResultsMoreBtnHtml(
              rVisibleLimit,
              displayMatches.length,
            );
            bindResultsMoreBtn(displayMatches);
          }
        }
      } else {
        renderResultsView(false);
      }
    });
  }

  function bindResultsOutcomeTabs() {
    document
      .querySelectorAll("#results-outcome-tabs [data-rfilter]")
      .forEach((tab) => {
        tab.addEventListener("click", () => {
          const filt = tab.dataset.rfilter;
          if (rFilter !== filt) {
            rFilter = filt;
            rVisibleLimit = RESULTS_PAGE_SIZE;
            renderResultsView(false);
          }
        });
      });
  }

  function bindSeasonSwitchBtn() {
    const $switchBtn = $("btn-switch-season");
    if ($switchBtn) {
      $switchBtn.addEventListener("click", () => {
        rTimeframe = "season";
        rVisibleLimit = RESULTS_PAGE_SIZE;
        renderResultsView(true);
      });
    }
  }

  function bindResultsEvents() {
    // Timeframe selector
    document.querySelectorAll("[data-rtimeframe]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tf = btn.dataset.rtimeframe;
        if (rTimeframe !== tf) {
          rTimeframe = tf;
          rVisibleLimit = RESULTS_PAGE_SIZE;
          renderResultsView(true);
        }
      });
    });

    // Competition selector
    const $lgSelect = $("results-league-select");
    if ($lgSelect) {
      $lgSelect.addEventListener("change", (e) => {
        rLeague = e.target.value;
        rVisibleLimit = RESULTS_PAGE_SIZE;
        renderResultsView(true);
      });
    }

    // Outcome filter tabs
    bindResultsOutcomeTabs();

    // Team search input: non-destructive updates with keystroke debounce
    const $search = $("results-search-input");
    if ($search) {
      let debTimer;
      $search.addEventListener("input", (e) => {
        clearTimeout(debTimer);
        rSearch = e.target.value; // Store raw value, preserving spaces!
        rVisibleLimit = RESULTS_PAGE_SIZE;
        debTimer = setTimeout(() => {
          renderResultsView(false); // Non-destructive targeted update
        }, 150);
      });

      $search.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          clearTimeout(debTimer);
          rSearch = e.target.value;
          rVisibleLimit = RESULTS_PAGE_SIZE;
          renderResultsView(false);
        } else if (e.key === "Escape") {
          e.preventDefault();
          clearTimeout(debTimer);
          rSearch = "";
          $search.value = "";
          rVisibleLimit = RESULTS_PAGE_SIZE;
          renderResultsView(false);
        }
      });
    }

    const $clearBtn = $("results-search-clear");
    if ($clearBtn) {
      $clearBtn.addEventListener("click", () => {
        rSearch = "";
        rVisibleLimit = RESULTS_PAGE_SIZE;
        const $sInp = $("results-search-input");
        if ($sInp) {
          $sInp.value = "";
          $sInp.focus();
        }
        renderResultsView(false);
      });
    }
  }

  // ── Decimal → Fractional odds conversion ─────────────────────
  function decimalToFractional(dec) {
    var d = parseFloat(dec);
    if (!Number.isFinite(d) || d <= 1) return "—";
    var num = Math.round((d - 1) * 100);
    if (num <= 0) return "1/100";
    var den = 100;
    var g = gcd(num, den);
    return num / g + "/" + den / g;
  }

  function gcd(a, b) {
    return b === 0 ? a : gcd(b, a % b);
  }

  // ── H2H history: home team at home vs away team ───────────────
  function getH2HAtHome(homeTeam, awayTeam) {
    if (!D || !D.m) return [];
    var results = [];
    for (var i = 0, len = D.m.length; i < len; i++) {
      var m = D.m[i];
      var h = teamName(m[M.HOME]);
      var a = teamName(m[M.AWAY]);
      if (h === homeTeam && a === awayTeam) {
        results.push(m);
      }
    }
    results.sort(function (a, b) {
      var pa = a[M.DATE].split("/");
      var pb = b[M.DATE].split("/");
      var da = pa[2] + pa[1] + pa[0];
      var db = pb[2] + pb[1] + pb[0];
      return db.localeCompare(da);
    });
    return results;
  }

  // ── First-half goal % calculation ─────────────────────────────
  function calcFirstHalfGoalPct(homeTeam, awayTeam, h2h) {
    var homeHtRate = null;
    var awayHtRate = null;

    if (D && D.m) {
      var homeHtTotal = 0,
        homeHtGoal = 0;
      var awayHtTotal = 0,
        awayHtGoal = 0;

      for (var i = 0, len = D.m.length; i < len; i++) {
        var m = D.m[i];
        var h = teamName(m[M.HOME]);
        var a = teamName(m[M.AWAY]);

        if (h === homeTeam) {
          homeHtTotal++;
          if (m[M.HTHG] + m[M.HTAG] > 0) homeHtGoal++;
        }
        if (a === awayTeam) {
          awayHtTotal++;
          if (m[M.HTHG] + m[M.HTAG] > 0) awayHtGoal++;
        }
      }

      if (homeHtTotal >= 3) homeHtRate = homeHtGoal / homeHtTotal;
      if (awayHtTotal >= 3) awayHtRate = awayHtGoal / awayHtTotal;
    }

    var h2hHtRate = null;
    if (h2h.length >= 2) {
      var h2hGoal = h2h.filter(function (m) {
        return m[M.HTHG] + m[M.HTAG] > 0;
      }).length;
      h2hHtRate = h2hGoal / h2h.length;
    }

    var signals = [];
    if (homeHtRate !== null) signals.push(homeHtRate);
    if (awayHtRate !== null) signals.push(awayHtRate);
    if (h2hHtRate !== null) signals.push(h2hHtRate);
    if (!signals.length) return null;

    var avg =
      signals.reduce(function (s, v) {
        return s + v;
      }, 0) / signals.length;
    return Math.round(avg * 100);
  }

  // ── 10+ Corners % calculation ──────────────────────────────────
  function calcCorners10PlusPct(homeTeam, awayTeam, h2h) {
    var homeRate = null;
    var awayRate = null;

    if (D && D.m) {
      var homeTotal = 0,
        homeC10 = 0;
      var awayTotal = 0,
        awayC10 = 0;

      for (var i = 0, len = D.m.length; i < len; i++) {
        var m = D.m[i];
        if (!hasTrackedCorners(m)) continue;
        var h = teamName(m[M.HOME]);
        var a = teamName(m[M.AWAY]);

        if (h === homeTeam) {
          homeTotal++;
          if (m[M.C10]) homeC10++;
        }
        if (a === awayTeam) {
          awayTotal++;
          if (m[M.C10]) awayC10++;
        }
      }

      if (homeTotal >= 3) homeRate = homeC10 / homeTotal;
      if (awayTotal >= 3) awayRate = awayC10 / awayTotal;
    }

    var h2hRate = null;
    var h2hTracked = h2h.filter(function (m) {
      return hasTrackedCorners(m);
    });
    if (h2hTracked.length >= 2) {
      var h2hC10 = h2hTracked.filter(function (m) {
        return m[M.C10];
      }).length;
      h2hRate = h2hC10 / h2hTracked.length;
    }

    var signals = [];
    if (homeRate !== null) signals.push(homeRate);
    if (awayRate !== null) signals.push(awayRate);
    if (h2hRate !== null) signals.push(h2hRate);
    if (!signals.length) return null;

    var avg =
      signals.reduce(function (s, v) {
        return s + v;
      }, 0) / signals.length;
    return Math.round(avg * 100);
  }

  function formatFixtureDateShort(dStr) {
    if (!dStr) return "";
    var p = String(dStr).split("/");
    if (p.length === 3) {
      var d = new Date(p[2], p[1] - 1, p[0]);
      if (!isNaN(d.getTime())) {
        var days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
        var months = [
          "Jan",
          "Feb",
          "Mar",
          "Apr",
          "May",
          "Jun",
          "Jul",
          "Aug",
          "Sep",
          "Oct",
          "Nov",
          "Dec",
        ];
        return (
          days[d.getDay()] +
          " " +
          parseInt(p[0], 10) +
          " " +
          months[d.getMonth()]
        );
      }
    }
    return String(dStr);
  }

  function renderKickoffBadgeHtml(dateStr, timeStr, opts) {
    opts = opts || {};
    var variant = opts.variant || "fixture";
    var extraClass = opts.extraClass ? " " + opts.extraClass : "";
    var rawDate = String(dateStr || "").trim();
    var rawTime = String(timeStr || "").trim();

    var y = 0,
      m = 0,
      day = 0;
    var slash = rawDate.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
    var iso = rawDate.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (slash) {
      day = parseInt(slash[1], 10);
      m = parseInt(slash[2], 10);
      y = parseInt(slash[3], 10);
      if (y < 100) y += 2000;
    } else if (iso) {
      y = parseInt(iso[1], 10);
      m = parseInt(iso[2], 10);
      day = parseInt(iso[3], 10);
    }

    var d = y && m && day ? new Date(y, m - 1, day) : null;
    if (!d || isNaN(d.getTime())) {
      var fallbackTxt = rawDate + (rawTime ? " · " + rawTime : "");
      return (
        '<span class="kickoff-badge kickoff-badge--fallback' +
        esc(extraClass) +
        '">' +
        esc(fallbackTxt || "TBD") +
        "</span>"
      );
    }

    var monthsShort = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    var monthsFull = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ];
    var weekdaysFull = [
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ];
    var weekdaysShort = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    var dayNum = d.getDate();
    var monShort = monthsShort[d.getMonth()];
    var monFull = monthsFull[d.getMonth()];
    var wkFull = weekdaysFull[d.getDay()];
    var wkShort = weekdaysShort[d.getDay()];

    var isoDate =
      y +
      "-" +
      String(m).padStart(2, "0") +
      "-" +
      String(dayNum).padStart(2, "0");
    var hasClock = /^\d{1,2}:\d{2}/.test(rawTime);
    var dtAttr = hasClock ? isoDate + "T" + rawTime.slice(0, 5) : isoDate;
    var ariaLabel =
      wkFull + " " + dayNum + " " + monFull + (rawTime ? ", " + rawTime : "");

    var cls = "kickoff-badge";
    if (variant === "compact") cls += " is-compact";
    else if (variant === "result") cls += " is-result";
    cls += extraClass;

    var infoHtml = "";
    if (variant === "result") {
      infoHtml =
        '<span class="kickoff-badge__info">' +
        '<span class="kickoff-badge__weekday is-primary">' +
        esc(wkShort) +
        "</span>" +
        '<span class="kickoff-badge__sub">' +
        esc(String(y)) +
        "</span>" +
        "</span>";
    } else {
      infoHtml =
        '<span class="kickoff-badge__info">' +
        '<span class="kickoff-badge__time">' +
        esc(rawTime || "TBD") +
        "</span>" +
        '<span class="kickoff-badge__weekday">' +
        esc(variant === "compact" ? wkShort : wkFull) +
        "</span>" +
        "</span>";
    }

    var titleAttr = opts.title ? ' title="' + esc(opts.title) + '"' : "";

    return (
      '<time class="' +
      esc(cls) +
      '" datetime="' +
      esc(dtAttr) +
      '" aria-label="' +
      esc(ariaLabel) +
      '"' +
      titleAttr +
      ">" +
      '<span class="kickoff-badge__date" aria-hidden="true">' +
      '<span class="kickoff-badge__day">' +
      dayNum +
      "</span>" +
      '<span class="kickoff-badge__month">' +
      monShort +
      "</span>" +
      "</span>" +
      infoHtml +
      "</time>"
    );
  }

  var _cupTeamStatsCache = null;
  function getCupTeamStats() {
    if (_cupTeamStatsCache) return _cupTeamStatsCache;
    var map = {};
    var rows =
      typeof FOOTYCUPS !== "undefined" &&
      FOOTYCUPS &&
      Array.isArray(FOOTYCUPS.results)
        ? FOOTYCUPS.results
        : [];
    function ensure(name) {
      if (!map[name]) {
        map[name] = {
          homeMatches: 0,
          awayMatches: 0,
          hW: 0,
          hD: 0,
          hL: 0,
          hGF: 0,
          hGA: 0,
          aW: 0,
          aD: 0,
          aL: 0,
          aGF: 0,
          aGA: 0,
          hCF: 0,
          hCA: 0,
          hCornerMatches: 0,
          aCF: 0,
          aCA: 0,
          aCornerMatches: 0,
        };
      }
      return map[name];
    }
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      if (!r || !r.home || !r.away) continue;
      var hg = Number(r.fthg);
      var ag = Number(r.ftag);
      if (isNaN(hg) || isNaN(ag)) continue;
      var h = ensure(r.home);
      var a = ensure(r.away);
      h.homeMatches++;
      h.hGF += hg;
      h.hGA += ag;
      a.awayMatches++;
      a.aGF += ag;
      a.aGA += hg;
      var hc = r.hc != null ? Number(r.hc) : NaN;
      var ac = r.ac != null ? Number(r.ac) : NaN;
      if (!isNaN(hc) && !isNaN(ac) && hc + ac > 0) {
        h.hCF += hc;
        h.hCA += ac;
        h.hCornerMatches++;
        a.aCF += ac;
        a.aCA += hc;
        a.aCornerMatches++;
      }
      if (hg > ag) {
        h.hW++;
        a.aL++;
      } else if (hg < ag) {
        h.hL++;
        a.aW++;
      } else {
        h.hD++;
        a.aD++;
      }
    }
    _cupTeamStatsCache = map;
    return map;
  }

  function renderVenueFormHint(team, isHome) {
    var st = TEAM_STATS[team];
    var played = st ? (isHome ? st.homeMatches : st.awayMatches) : 0;
    var isCupFallback = false;
    var useOverallCup = false;

    if (!played) {
      var cupSt = getCupTeamStats()[team];
      if (!cupSt) return "";
      var cupVenuePlayed = isHome ? cupSt.homeMatches : cupSt.awayMatches;
      var cupTotalPlayed = cupSt.homeMatches + cupSt.awayMatches;
      if (cupVenuePlayed > 0) {
        st = cupSt;
        played = cupVenuePlayed;
        isCupFallback = true;
      } else if (cupTotalPlayed > 0) {
        st = cupSt;
        played = cupTotalPlayed;
        isCupFallback = true;
        useOverallCup = true;
      } else {
        return "";
      }
    }

    var w = useOverallCup ? st.hW + st.aW : isHome ? st.hW : st.aW;
    var d = useOverallCup ? st.hD + st.aD : isHome ? st.hD : st.aD;
    var l = useOverallCup ? st.hL + st.aL : isHome ? st.hL : st.aL;
    var gf = useOverallCup ? st.hGF + st.aGF : isHome ? st.hGF : st.aGF;
    var ga = useOverallCup ? st.hGA + st.aGA : isHome ? st.hGA : st.aGA;
    var cMatches = useOverallCup
      ? (st.hCornerMatches || 0) + (st.aCornerMatches || 0)
      : isHome
        ? st.hCornerMatches || 0
        : st.aCornerMatches || 0;
    var cf = useOverallCup
      ? (st.hCF || 0) + (st.aCF || 0)
      : isHome
        ? st.hCF || 0
        : st.aCF || 0;
    var ca = useOverallCup
      ? (st.hCA || 0) + (st.aCA || 0)
      : isHome
        ? st.hCA || 0
        : st.aCA || 0;
    var winPct = Math.round((w / played) * 100);
    var avgGf = (gf / played).toFixed(2);
    var avgGa = (ga / played).toFixed(2);
    var avgCf = cMatches > 0 ? (cf / cMatches).toFixed(1) : null;
    var avgCa = cMatches > 0 ? (ca / cMatches).toFixed(1) : null;
    var venueLabel = isCupFallback
      ? useOverallCup
        ? "Cup (" + played + "m)"
        : "Cup " + (isHome ? "Home" : "Away") + " (" + played + "m)"
      : isHome
        ? "Home"
        : "Away";
    var titleAttr =
      venueLabel +
      " record: " +
      w +
      "W-" +
      d +
      "D-" +
      l +
      "L \u00b7 Avg " +
      avgGf +
      " GF / " +
      avgGa +
      " GA" +
      (avgCf !== null ? " \u00b7 Avg " + avgCf + " CF / " + avgCa + " CA" : "");
    return (
      '<span class="fixture-stats-hint' +
      (isCupFallback ? " is-cup-fallback" : "") +
      '" title="' +
      esc(titleAttr) +
      '">' +
      '<span class="fsh-line"><strong>' +
      winPct +
      "%</strong> W \u00b7 " +
      avgGf +
      " GF</span>" +
      (avgCf !== null
        ? '<span class="fsh-line"><strong>' + avgCf + "</strong> Corners</span>"
        : "") +
      "</span>"
    );
  }

  function renderFixtureCard(fix, opts) {
    var home = fix.home;
    var away = fix.away;
    var isCup = Boolean(fix.is_cup);
    var showLeagueBadge = Boolean(
      opts && typeof opts === "object" && opts.showLeagueBadge,
    );

    var homeStats = renderVenueFormHint(home, true);
    var awayStats = renderVenueFormHint(away, false);
    var homeRankHtml = isCup
      ? renderTeamDomesticTierPill(fix, "home")
      : renderLeagueRankPill(fix.league, home);
    var awayRankHtml = isCup
      ? renderTeamDomesticTierPill(fix, "away")
      : renderLeagueRankPill(fix.league, away);
    var injH = fix.inj && fix.inj.h ? Number(fix.inj.h) : 0;
    var injA = fix.inj && fix.inj.a ? Number(fix.inj.a) : 0;
    var homeInjHtml =
      injH > 0
        ? '<span class="fixture-inj-tag" title="' +
          esc(injTooltip(fix.inj, "h", injH)) +
          '">' +
          injH +
          " out</span>"
        : "";
    var awayInjHtml =
      injA > 0
        ? '<span class="fixture-inj-tag" title="' +
          esc(injTooltip(fix.inj, "a", injA)) +
          '">' +
          injA +
          " out</span>"
        : "";

    // H2H (home team at home vs away team) & unified self-learning probabilities
    var h2h = getH2HAtHome(home, away);

    // Unified 1X2 Market Odds + Self-Learning Model Probabilities + 1-click Coupon Matrix
    var matchId = (fix.date || "") + "_" + home + "_" + away;
    var outrightPred = predictMatchOutright(home, away, h2h, fix.odds, {
      league: fix.league,
      fixDate: fix.date,
      aiPred: fix.ai_pred,
      apiH2H: fix.api_h2h,
      btts: fix.btts,
      ou: fix.ou,
      derby: fix.derby,
      inj: fix.inj,
      fmt: fix.fmt,
      isCup: isCup,
      homeTier: fix.home_tier,
      awayTier: fix.away_tier,
      homeTierLabel: fix.home_tier_label,
      awayTierLabel: fix.away_tier_label,
      neutral: fix.neutral,
    });
    var htGoalPct =
      outrightPred.probHt05 != null
        ? Math.round(outrightPred.probHt05)
        : calcFirstHalfGoalPct(home, away, h2h);
    var c10Pct =
      outrightPred.probC10 != null
        ? Math.round(outrightPred.probC10)
        : calcCorners10PlusPct(home, away, h2h);
    var curLeg = getCouponLeg(matchId);

    var leadPick = "1";
    if (
      outrightPred.probA > outrightPred.probH &&
      outrightPred.probA >= outrightPred.probD
    ) {
      leadPick = "2";
    } else if (
      outrightPred.probD > outrightPred.probH &&
      outrightPred.probD > outrightPred.probA
    ) {
      leadPick = "X";
    }

    var aiPred = fix && fix.ai_pred ? fix.ai_pred : null;
    var tiles = [
      {
        pick: "1",
        code: "Home",
        shortLabel: "Home Win",
        prob: outrightPred.probH,
        aiProb: aiPred && aiPred.ph != null ? Math.round(aiPred.ph) : null,
        odds: outrightPred.oddsH,
        fair: outrightPred.fairOddsH,
        edge: outrightPred.edgeH,
      },
      {
        pick: "X",
        code: "Draw",
        shortLabel: "Draw",
        prob: outrightPred.probD,
        aiProb: aiPred && aiPred.pd != null ? Math.round(aiPred.pd) : null,
        odds: outrightPred.oddsD,
        fair: outrightPred.fairOddsD,
        edge: outrightPred.edgeD,
      },
      {
        pick: "2",
        code: "Away",
        shortLabel: "Away Win",
        prob: outrightPred.probA,
        aiProb: aiPred && aiPred.pa != null ? Math.round(aiPred.pa) : null,
        odds: outrightPred.oddsA,
        fair: outrightPred.fairOddsA,
        edge: outrightPred.edgeA,
      },
    ];

    var drawSig = outrightPred.drawSignal;
    var isStrongDraw = Boolean(drawSig && drawSig.level === "strong");

    var modelPickName =
      leadPick === "1" ? home : leadPick === "2" ? away : "Draw";
    var modelXgStr =
      outrightPred.lambda != null && outrightPred.mu != null
        ? outrightPred.lambda.toFixed(2) + "\u2013" + outrightPred.mu.toFixed(2)
        : "\u2014";
    var modelO25Str =
      outrightPred.probO25 != null
        ? Math.round(outrightPred.probO25) + "%"
        : "\u2014";
    var modelBttsStr =
      outrightPred.probBtts != null
        ? Math.round(outrightPred.probBtts) + "%"
        : "\u2014";
    var modelBannerTitle =
      (outrightPred.usedSelfLearning
        ? "Self-Learning Model " + outrightPred.modelVersion
        : "Dixon-Coles Physics Model") +
      " \u00b7 1X2: " +
      outrightPred.probH +
      "% / " +
      outrightPred.probD +
      "% / " +
      outrightPred.probA +
      "% \u00b7 xG " +
      modelXgStr;
    var modelBannerHtml =
      '<div class="fixture-model-banner" title="' +
      esc(modelBannerTitle) +
      '">' +
      '<div class="fmb-left">' +
      '<span class="fmb-kicker">Model pick</span>' +
      '<strong class="fmb-pick">' +
      esc(modelPickName) +
      "</strong>" +
      "</div>" +
      '<div class="fmb-right">' +
      '<div class="fmb-stat-line">xG <strong>' +
      modelXgStr +
      "</strong></div>" +
      '<div class="fmb-stat-line">O2.5 <strong>' +
      modelO25Str +
      "</strong> \u00b7 BTTS <strong>" +
      modelBttsStr +
      "</strong></div>" +
      "</div>" +
      "</div>";

    var marketTilesHtml = tiles
      .map(function (t) {
        var isActive = curLeg && curLeg.pick === t.pick;
        var isLead = leadPick === t.pick;
        var isDrawHighlight = isStrongDraw && t.pick === "X";
        var fracOdds = t.odds ? decimalToFractional(t.odds) : "\u2014";
        var hasEdge = t.edge != null && t.edge >= 3.0;
        var edgeHtml = hasEdge
          ? '<span class="fmt-edge" title="Model value edge vs bookmaker implied probability">+' +
            t.edge.toFixed(1) +
            "% edge</span>"
          : "";
        var aiValHtml =
          t.aiProb != null
            ? '<strong class="fmt-kv-val">' + t.aiProb + "%</strong>"
            : '<span class="fmt-kv-val is-muted">\u2014</span>';
        return (
          '<button type="button" class="fixture-coupon-chip fixture-market-tile' +
          (isActive ? " active" : "") +
          (isLead ? " model-lead" : "") +
          (hasEdge ? " has-edge" : "") +
          (isDrawHighlight ? " draw-signal-tile" : "") +
          '" data-action="quick-coupon" data-mid="' +
          esc(matchId) +
          '" data-pick="' +
          t.pick +
          '" data-home="' +
          esc(home) +
          '" data-away="' +
          esc(away) +
          '" data-lg="' +
          esc(fix.league) +
          '" data-date="' +
          esc(fix.date) +
          '" data-time="' +
          esc(fix.time) +
          '" data-prob="' +
          t.prob +
          '" data-odds="' +
          (t.odds || "") +
          '" data-fair="' +
          t.fair +
          '" data-edge="' +
          (t.edge != null ? t.edge : "") +
          '" data-cup="' +
          (isCup ? "1" : "0") +
          '" title="' +
          t.shortLabel +
          " \u00b7 Model " +
          t.prob +
          "%" +
          (t.aiProb != null ? " \u00b7 AI " + t.aiProb + "%" : "") +
          (t.odds ? " \u00b7 Market " + fracOdds : "") +
          ' (click to add/remove from Hot Picks)">' +
          '<span class="fmt-top"><span class="fmt-code">' +
          t.code +
          '</span><span class="fmt-check" aria-hidden="true">&#10003;</span></span>' +
          '<span class="fmt-odds' +
          (t.odds ? "" : " is-empty") +
          '">' +
          esc(fracOdds) +
          "</span>" +
          '<span class="fmt-kv"><span class="fmt-kv-label">Model</span><strong class="fmt-kv-val fmt-model-val">' +
          t.prob +
          "%</strong></span>" +
          '<span class="fmt-kv"><span class="fmt-kv-label">AI</span>' +
          aiValHtml +
          "</span>" +
          '<span class="fmt-edge-slot">' +
          edgeHtml +
          "</span>" +
          "</button>"
        );
      })
      .join("");

    var cupSafeguardBarHtml = "";
    var sg = outrightPred.cupSafeguard;
    if (isCup && sg) {
      var sgCls =
        sg.upsetLevel === "high"
          ? " is-high"
          : sg.upsetLevel === "moderate"
            ? " is-moderate"
            : "";
      var sgReasonsTxt = sg.reasons.length
        ? sg.reasons.slice(0, 3).join(" \u00b7 ")
        : "Knockout variance applied";
      cupSafeguardBarHtml =
        '<div class="cup-safeguard-strip' +
        sgCls +
        '" title="Odds-free Cup Underdog Safeguard: ' +
        esc(sgReasonsTxt) +
        '">' +
        '<span class="cup-sg-main">' +
        '<span class="cup-sg-code">' +
        esc(sg.doubleChanceCode) +
        " Safeguard</span>" +
        '<strong class="cup-sg-pct">' +
        sg.underdogDoubleChance.toFixed(1) +
        "%</strong>" +
        '<span class="cup-sg-risk">Upset Risk ' +
        sg.upsetScore +
        "</span>" +
        "</span>" +
        '<span class="cup-sg-reasons">' +
        esc(sgReasonsTxt) +
        "</span>" +
        "</div>";
    }

    var marketBlockHtml =
      '<section class="fixture-market-block" data-fixture-id="' +
      esc(matchId) +
      '">' +
      '<div class="fixture-market-kicker">' +
      "<span>" +
      (isCup ? "Match result (90m) \u00b7 Cup" : "Match result (1X2)") +
      "</span>" +
      '<span class="fixture-market-hint">Click to add to Hot Picks</span>' +
      "</div>" +
      '<div class="fixture-market-grid">' +
      marketTilesHtml +
      "</div>" +
      cupSafeguardBarHtml +
      "</section>";

    // Compact 5-Column Goals & Corners KPI Strip
    var meterCellsHtml = "";
    if (htGoalPct !== null) {
      var htColor =
        htGoalPct >= 70
          ? "var(--neon-green)"
          : htGoalPct >= 45
            ? "var(--neon-yellow)"
            : "var(--neon-red)";
      var ht05Title =
        "1st Half Goal (O0.5): " +
        (outrightPred.probHt05 != null
          ? outrightPred.probHt05.toFixed(1)
          : htGoalPct) +
        "% \u00b7 Exp 1H: " +
        (outrightPred.lambda1H != null
          ? outrightPred.lambda1H.toFixed(2)
          : "—") +
        "g \u00b7 " +
        (outrightPred.usedSelfLearning
          ? "Self-Learning " + outrightPred.modelVersion
          : "Online Physics");
      meterCellsHtml +=
        '<div class="fixture-meter-cell" style="--meter-accent:' +
        htColor +
        '" title="' +
        esc(ht05Title) +
        '">' +
        '<strong class="fixture-meter-pct">' +
        htGoalPct +
        "%</strong>" +
        '<span class="fixture-meter-label">1H goal</span>' +
        "</div>";
    }

    if (outrightPred.probHtO15 != null) {
      var htO15Val = outrightPred.probHtO15;
      var htO15Pct = Math.round(htO15Val);
      var htO15Color =
        htO15Val >= 45
          ? "var(--neon-green)"
          : htO15Val >= 35
            ? "var(--neon-yellow)"
            : "var(--neon-red)";
      var o15Meta = outrightPred.htO15Meta || {};
      var o15Parts = [
        "Over 1.5 1st-Half Goals: " + htO15Val.toFixed(1) + "%",
        "Exp 1H: " +
          (outrightPred.lambda1H != null
            ? outrightPred.lambda1H.toFixed(2)
            : "—") +
          "g",
      ];
      if (o15Meta.curSeasonH || o15Meta.curSeasonA) {
        o15Parts.push(
          "26/27 Form: " +
            (o15Meta.curSeasonH || 0) +
            "H / " +
            (o15Meta.curSeasonA || 0) +
            "A",
        );
      }
      var h2hBreakdown = [];
      if (o15Meta.localH2H) h2hBreakdown.push(o15Meta.localH2H + " DB");
      if (o15Meta.apiH2H) h2hBreakdown.push(o15Meta.apiH2H + " API");
      if (h2hBreakdown.length) {
        o15Parts.push("H2H: " + h2hBreakdown.join(" + "));
      }
      meterCellsHtml +=
        '<div class="fixture-meter-cell" style="--meter-accent:' +
        htO15Color +
        '" title="' +
        esc(o15Parts.join(" \u00b7 ")) +
        '">' +
        '<strong class="fixture-meter-pct">' +
        htO15Pct +
        "%</strong>" +
        '<span class="fixture-meter-label">1H O1.5</span>' +
        "</div>";
    }

    if (outrightPred.probBtts != null) {
      var bttsVal = outrightPred.probBtts;
      var bttsNoVal =
        outrightPred.probBttsNo != null
          ? outrightPred.probBttsNo
          : Math.round((100 - bttsVal) * 10) / 10;
      var bttsPctM = Math.round(bttsVal);
      var bttsColor =
        bttsVal >= BTTS_PICK_THRESH
          ? "var(--neon-green)"
          : bttsVal >= 48
            ? "var(--neon-yellow)"
            : "var(--neon-red)";
      var bttsTitle =
        "Both Teams to Score: Yes " +
        bttsVal.toFixed(1) +
        "% (fair " +
        decimalToFractional(outrightPred.fairOddsBttsYes) +
        ") / No " +
        bttsNoVal.toFixed(1) +
        "% (fair " +
        decimalToFractional(outrightPred.fairOddsBttsNo) +
        ") \u00b7 Exp: " +
        outrightPred.lambda.toFixed(2) +
        "\u2013" +
        outrightPred.mu.toFixed(2) +
        "g \u00b7 " +
        (outrightPred.usedSelfLearning
          ? "Self-Learning " + outrightPred.modelVersion
          : "Dixon-Coles Physics");
      meterCellsHtml +=
        '<div class="fixture-meter-cell" style="--meter-accent:' +
        bttsColor +
        '" title="' +
        esc(bttsTitle) +
        '">' +
        '<strong class="fixture-meter-pct">' +
        bttsPctM +
        "%</strong>" +
        '<span class="fixture-meter-label">BTTS</span>' +
        "</div>";
    }

    if (outrightPred.probO25 != null) {
      var o25PctM = Math.round(outrightPred.probO25);
      var o25Color =
        o25PctM >= O25_PICK_THRESH
          ? "var(--neon-green)"
          : o25PctM >= 46
            ? "var(--neon-yellow)"
            : "var(--neon-red)";
      var o25Title =
        "Over 2.5 Goals: " +
        outrightPred.probO25.toFixed(1) +
        "% (Under 2.5: " +
        (outrightPred.probU25 != null
          ? outrightPred.probU25.toFixed(1) + "%"
          : "—") +
        ") \u00b7 Exp Goals: " +
        (outrightPred.lambda + outrightPred.mu).toFixed(2) +
        " \u00b7 Fair O2.5: " +
        decimalToFractional(outrightPred.fairOddsO25);
      meterCellsHtml +=
        '<div class="fixture-meter-cell" style="--meter-accent:' +
        o25Color +
        '" title="' +
        esc(o25Title) +
        '">' +
        '<strong class="fixture-meter-pct">' +
        o25PctM +
        "%</strong>" +
        '<span class="fixture-meter-label">Over 2.5</span>' +
        "</div>";
    }

    if (c10Pct !== null) {
      var c10Color =
        c10Pct >= 60
          ? "var(--neon-green)"
          : c10Pct >= 48
            ? "var(--neon-yellow)"
            : "var(--neon-red)";
      var c10Title =
        "10+ Match Corners: " +
        (outrightPred.probC10 != null
          ? outrightPred.probC10.toFixed(1)
          : c10Pct) +
        "% \u00b7 Exp Corners: " +
        (outrightPred.lambdaCorners != null
          ? outrightPred.lambdaCorners.toFixed(1)
          : "—") +
        " \u00b7 " +
        (outrightPred.usedSelfLearning
          ? "Self-Learning " + outrightPred.modelVersion
          : "Online Physics");
      meterCellsHtml +=
        '<div class="fixture-meter-cell" style="--meter-accent:' +
        c10Color +
        '" title="' +
        esc(c10Title) +
        '">' +
        '<strong class="fixture-meter-pct">' +
        c10Pct +
        "%</strong>" +
        '<span class="fixture-meter-label">10+ crn</span>' +
        "</div>";
    }

    var hasBttsOdds = Boolean(fix.btts && (fix.btts.yes || fix.btts.no));
    var hasOuOdds = Boolean(fix.ou && (fix.ou.o25 || fix.ou.u25));
    var hasOddsRows = hasBttsOdds || hasOuOdds;
    var secRows = [];

    if (hasBttsOdds) {
      var bttsYesHtml = fix.btts.yes
        ? '<span class="fso-val" role="cell">' +
          esc(decimalToFractional(fix.btts.yes)) +
          "</span>"
        : '<span class="fso-dash" role="cell">\u2014</span>';
      var bttsNoHtml = fix.btts.no
        ? '<span class="fso-val" role="cell">' +
          esc(decimalToFractional(fix.btts.no)) +
          "</span>"
        : '<span class="fso-dash" role="cell">\u2014</span>';
      var bttsEdgeHtml = '<span class="fso-dash" role="cell">\u2014</span>';
      var eBY = outrightPred.edgeBttsYes;
      var eBN = outrightPred.edgeBttsNo;
      if (eBY != null && eBN != null) {
        if (eBY >= 3.0 && eBY >= eBN) {
          bttsEdgeHtml =
            '<span class="fso-edge" role="cell"><span class="fixture-sec-edge" title="Model BTTS Yes value edge vs overround-stripped bookmaker odds">+' +
            eBY.toFixed(1) +
            "% Y</span></span>";
        } else if (eBN >= 3.0 && eBN > eBY) {
          bttsEdgeHtml =
            '<span class="fso-edge" role="cell"><span class="fixture-sec-edge" title="Model BTTS No value edge vs overround-stripped bookmaker odds">+' +
            eBN.toFixed(1) +
            "% N</span></span>";
        }
      }
      secRows.push(
        '<div class="fixture-sec-row" role="row" title="Both Teams to Score odds (fractional) &amp; model value edge">' +
          '<span class="fso-market" role="rowheader">BTTS</span>' +
          bttsYesHtml +
          bttsNoHtml +
          bttsEdgeHtml +
          "</div>",
      );
    }

    if (hasOuOdds) {
      var ouOverHtml = fix.ou.o25
        ? '<span class="fso-val" role="cell">' +
          esc(decimalToFractional(fix.ou.o25)) +
          "</span>"
        : '<span class="fso-dash" role="cell">\u2014</span>';
      var ouUnderHtml = fix.ou.u25
        ? '<span class="fso-val" role="cell">' +
          esc(decimalToFractional(fix.ou.u25)) +
          "</span>"
        : '<span class="fso-dash" role="cell">\u2014</span>';
      var ouEdgeHtml = '<span class="fso-dash" role="cell">\u2014</span>';
      var eO25 = outrightPred.edgeO25;
      var eU25 = outrightPred.edgeU25;
      if (eO25 != null && eU25 != null) {
        if (eO25 >= 3.0 && eO25 >= eU25) {
          ouEdgeHtml =
            '<span class="fso-edge" role="cell"><span class="fixture-sec-edge" title="Model Over 2.5 value edge vs overround-stripped bookmaker odds">+' +
            eO25.toFixed(1) +
            "% O</span></span>";
        } else if (eU25 >= 3.0 && eU25 > eO25) {
          ouEdgeHtml =
            '<span class="fso-edge" role="cell"><span class="fixture-sec-edge" title="Model Under 2.5 value edge vs overround-stripped bookmaker odds">+' +
            eU25.toFixed(1) +
            "% U</span></span>";
        }
      }
      secRows.push(
        '<div class="fixture-sec-row" role="row" title="Over / Under 2.5 Goals odds (fractional) &amp; model value edge">' +
          '<span class="fso-market" role="rowheader">2.5 goals</span>' +
          ouOverHtml +
          ouUnderHtml +
          ouEdgeHtml +
          "</div>",
      );
    }

    if (outrightPred.dcProb != null && outrightPred.dcProb >= 75) {
      secRows.push(
        '<div class="fixture-sec-row" role="row" title="Calibrated Double Chance (' +
          esc(outrightPred.dcPick) +
          ') safe probability">' +
          '<span class="fso-market" role="rowheader">' +
          esc(outrightPred.dcPick) +
          "</span>" +
          '<span class="fso-val" role="cell">' +
          Math.round(outrightPred.dcProb) +
          "%</span>" +
          (hasOddsRows
            ? '<span class="fso-dash" role="cell">\u2014</span>' +
              '<span class="fso-dash" role="cell">\u2014</span>'
            : "") +
          "</div>",
      );
    }

    if (outrightPred.dnbProb != null && outrightPred.dnbProb >= 70) {
      var dnbLabel = outrightPred.dnbPick === "DNB1" ? "DNB 1" : "DNB 2";
      secRows.push(
        '<div class="fixture-sec-row" role="row" title="Calibrated Draw No Bet (' +
          dnbLabel +
          ') safe probability">' +
          '<span class="fso-market" role="rowheader">' +
          dnbLabel +
          "</span>" +
          '<span class="fso-val" role="cell">' +
          Math.round(outrightPred.dnbProb) +
          "%</span>" +
          (hasOddsRows
            ? '<span class="fso-dash" role="cell">\u2014</span>' +
              '<span class="fso-dash" role="cell">\u2014</span>'
            : "") +
          "</div>",
      );
    }

    var signalsStripHtml = meterCellsHtml
      ? '<section class="fixture-signals-strip">' +
        '<div class="fixture-section-kicker"><span>Model Numbers</span></div>' +
        '<div class="fixture-meters-grid">' +
        meterCellsHtml +
        "</div>" +
        "</section>"
      : "";

    var secondaryOddsHtml = "";
    if (secRows.length) {
      var secHeadHtml = hasOddsRows
        ? '<div class="fixture-sec-row is-head" role="row">' +
          '<span class="fso-market" role="columnheader">Market</span>' +
          '<span class="fso-col" role="columnheader">Yes / Over</span>' +
          '<span class="fso-col" role="columnheader">No / Under</span>' +
          '<span class="fso-col" role="columnheader">Edge</span>' +
          "</div>"
        : '<div class="fixture-sec-row is-head" role="row">' +
          '<span class="fso-market" role="columnheader">Safe Market</span>' +
          '<span class="fso-col" role="columnheader">Model</span>' +
          "</div>";
      secondaryOddsHtml =
        '<section class="fixture-secondary-odds">' +
        '<div class="fixture-section-kicker"><span>Markets</span></div>' +
        '<div class="fixture-sec-table' +
        (hasOddsRows ? "" : " is-safe-only") +
        '" role="table" aria-label="Other markets">' +
        secHeadHtml +
        secRows.join("") +
        "</div>" +
        "</section>";
    }

    var intelHtml = renderFixtureIntelHtml(fix, home, away, h2h);

    var metaTagsHtml = "";
    if (fix.round_name) {
      metaTagsHtml +=
        '<span class="fixture-tag">' + esc(String(fix.round_name)) + "</span>";
    } else if (fix.round != null && fix.round !== "") {
      metaTagsHtml +=
        '<span class="fixture-tag">R' + esc(String(fix.round)) + "</span>";
    }
    if (fix.derby) {
      metaTagsHtml += '<span class="fixture-tag derby">Derby</span>';
    }
    var drawStripHtml = "";
    if (drawSig) {
      var drawTip =
        drawSig.label +
        " Potential \u00b7 Model Draw " +
        drawSig.probD +
        "% \u00b7 26/27 xG " +
        drawSig.hXg.toFixed(2) +
        " vs " +
        drawSig.aXg.toFixed(2) +
        " (\u0394" +
        drawSig.xgDiff.toFixed(2) +
        ") \u00b7 xGA " +
        drawSig.hXgA.toFixed(2) +
        " vs " +
        drawSig.aXgA.toFixed(2) +
        " (\u0394" +
        drawSig.xgaDiff.toFixed(2) +
        ")";
      metaTagsHtml +=
        '<span class="fixture-tag ' +
        (isStrongDraw ? "draw-strong" : "draw-watch") +
        '" title="' +
        esc(drawTip) +
        '">' +
        esc(drawSig.label) +
        "</span>";
      if (isStrongDraw) {
        drawStripHtml =
          '<div class="fixture-draw-strip" title="' +
          esc(drawTip) +
          '">' +
          '<span class="fds-badge">Strong Draw</span>' +
          '<span class="fds-metrics">D <strong>' +
          drawSig.probD +
          "%</strong> &middot; xG <strong>" +
          drawSig.hXg.toFixed(2) +
          "</strong> vs <strong>" +
          drawSig.aXg.toFixed(2) +
          "</strong> &middot; xGA <strong>" +
          drawSig.hXgA.toFixed(2) +
          "</strong> vs <strong>" +
          drawSig.aXgA.toFixed(2) +
          "</strong></span>" +
          "</div>";
      }
    }
    if (isCup && !showLeagueBadge && fix.league) {
      var fixCupMeta = getCupCompMeta(fix.league);
      if (fixCupMeta.group === "europe" && fixCupMeta.shortCode) {
        metaTagsHtml +=
          '<span class="fixture-tag cup-euro-tag is-' +
          fixCupMeta.tone +
          '" title="' +
          esc(fix.league) +
          '">' +
          esc(fixCupMeta.shortCode) +
          "</span>";
      }
    }
    if (isCup && sg) {
      if (sg.giantKiller) {
        metaTagsHtml +=
          '<span class="fixture-tag cup-giant-killer" title="' +
          esc(sg.giantKillerNote || "Giant-killer in earlier 26/27 cup round") +
          '">Giant-Killer</span>';
      } else if (sg.upsetLevel === "high") {
        metaTagsHtml +=
          '<span class="fixture-tag cup-upset-high" title="Elevated cup upset risk (' +
          sg.upsetScore +
          "/100): " +
          esc(sg.reasons.join(" · ")) +
          '">Upset Alert</span>';
      } else if (sg.upsetLevel === "moderate") {
        metaTagsHtml +=
          '<span class="fixture-tag cup-upset-watch" title="Moderate cup upset risk (' +
          sg.upsetScore +
          "/100): " +
          esc(sg.reasons.join(" · ")) +
          '">Upset Watch</span>';
      }
      if (sg.limitedData) {
        metaTagsHtml +=
          '<span class="fixture-tag cup-tier-prior" title="Lower-tier club has 0 domestic league matches in DB — cross-tier prior + cup form applied">Tier Prior</span>';
      }
    }
    var venueTitle = fix.venue ? String(fix.venue).trim() : "";
    var homeMetaLineHtml =
      homeRankHtml || homeInjHtml
        ? '<div class="fixture-team-meta">' +
          homeRankHtml +
          (homeRankHtml && homeInjHtml
            ? '<span class="fixture-team-meta-sep" aria-hidden="true">\u00b7</span>'
            : "") +
          homeInjHtml +
          "</div>"
        : '<div class="fixture-team-meta is-empty" aria-hidden="true"></div>';
    var awayMetaLineHtml =
      awayRankHtml || awayInjHtml
        ? '<div class="fixture-team-meta">' +
          awayRankHtml +
          (awayRankHtml && awayInjHtml
            ? '<span class="fixture-team-meta-sep" aria-hidden="true">\u00b7</span>'
            : "") +
          awayInjHtml +
          "</div>"
        : '<div class="fixture-team-meta is-empty" aria-hidden="true"></div>';
    var hasAnyStats = Boolean(homeStats || awayStats);

    var leagueChipHtml =
      showLeagueBadge && fix.league
        ? '<span class="fixture-league-chip" title="' +
          esc(fix.league) +
          '">' +
          getLeagueCrestHtml(fix.league, "fixture-league-chip-logo") +
          '<span class="fixture-league-chip-name">' +
          esc(fix.league) +
          "</span></span>"
        : "";

    var hc = getTeamColor(home);
    var ac = getTeamColor(away);

    return (
      '<article class="fixture-card' +
      (isCup ? " is-cup" : "") +
      (isStrongDraw ? " is-strong-draw" : "") +
      '">' +
      '<header class="fixture-header"' +
      (venueTitle ? ' title="Venue: ' + esc(venueTitle) + '"' : "") +
      ">" +
      renderKickoffBadgeHtml(fix.date, fix.time || "TBD", {
        variant: "fixture",
        extraClass: "fixture-kickoff-badge",
      }) +
      (leagueChipHtml || metaTagsHtml
        ? '<div class="fixture-meta-tags">' +
          leagueChipHtml +
          metaTagsHtml +
          "</div>"
        : "") +
      "</header>" +
      '<section class="fixture-teams" aria-label="Teams">' +
      '<div class="fixture-team home' +
      (hc ? " has-club-color" : "") +
      '"' +
      (hc ? ' style="--club-color:' + hc + '"' : "") +
      ">" +
      '<div class="fixture-team-row">' +
      getTeamBadgeHtml(home, "fixture-team-badge") +
      '<span class="fixture-team-name">' +
      esc(home) +
      "</span>" +
      homeMetaLineHtml +
      (hasAnyStats
        ? homeStats || '<span class="fixture-stats-hint is-empty">\u2014</span>'
        : "") +
      "</div>" +
      "</div>" +
      '<div class="fixture-vs" aria-hidden="true">VS</div>' +
      '<div class="fixture-team away' +
      (ac ? " has-club-color" : "") +
      '"' +
      (ac ? ' style="--club-color:' + ac + '"' : "") +
      ">" +
      '<div class="fixture-team-row">' +
      getTeamBadgeHtml(away, "fixture-team-badge") +
      '<span class="fixture-team-name">' +
      esc(away) +
      "</span>" +
      awayMetaLineHtml +
      (hasAnyStats
        ? awayStats || '<span class="fixture-stats-hint is-empty">\u2014</span>'
        : "") +
      "</div>" +
      "</div>" +
      "</section>" +
      drawStripHtml +
      modelBannerHtml +
      marketBlockHtml +
      signalsStripHtml +
      secondaryOddsHtml +
      intelHtml +
      "</article>"
    );
  }

  // ── BSD API Intel: AI Prediction, H2H Drawer, Fun Facts & AI Preview ──
  function formatInlineMd(escapedText) {
    return escapedText.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  }

  function extractAiScoreTeaser(rawText) {
    if (!rawText) return "";
    const m = String(rawText).match(
      /Prediction:\s*(?:\r?\n)+\s*\*\*([^*]{3,42}?)\*\*/i,
    );
    return m ? m[1].replace(/\.$/, "").trim() : "";
  }

  function formatAiPreviewHtml(rawText) {
    if (!rawText) return "";
    const blocks = String(rawText)
      .split(/\r?\n\s*\r?\n/)
      .map((b) => b.trim())
      .filter(Boolean);
    const out = [];
    for (let i = 0; i < blocks.length; i++) {
      const lines = blocks[i]
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      const isBulletBlock = lines.every((l) => /^[-•]\s+/.test(l));
      if (isBulletBlock) {
        out.push(
          '<ul class="ai-preview-list">' +
            lines
              .map(
                (l) =>
                  "<li>" +
                  formatInlineMd(esc(l.replace(/^[-•]\s+/, ""))) +
                  "</li>",
              )
              .join("") +
            "</ul>",
        );
      } else if (
        lines.length === 1 &&
        /^(Key storylines|Expected lineups|Prediction):$/i.test(lines[0])
      ) {
        out.push(
          '<div class="ai-preview-subhead">' +
            esc(lines[0].replace(/:$/, "")) +
            "</div>",
        );
      } else {
        const joined = lines.map((l) => formatInlineMd(esc(l))).join("<br />");
        const isPredCallout =
          i === blocks.length - 1 &&
          out.length > 0 &&
          out[out.length - 1].includes(">Prediction<");
        out.push(
          '<p class="ai-preview-para' +
            (isPredCallout ? " ai-preview-verdict" : "") +
            '">' +
            joined +
            "</p>",
        );
      }
    }
    return out.join("");
  }

  function renderFixtureH2HDrawerHtml(h2h, apiH2H, home, away) {
    if (!h2h || !h2h.length) {
      if (apiH2H && ((apiH2H.m && apiH2H.m.length) || apiH2H.n > 0)) {
        var apiRows = (apiH2H.m || [])
          .map(function (row) {
            var dStr = row[0] || "";
            var atHome = row[1] === 1;
            var hs = row[2];
            var as_ = row[3];
            var res = row[4] || "D";
            var resCls = res === "W" ? "bw" : res === "L" ? "bl" : "bd";
            var venueLabel = atHome ? "H" : "A";
            var venueCls = atHome ? "is-home" : "is-away";
            var matchTitle = atHome
              ? home + " " + hs + "\u2013" + as_ + " " + away + " (Home)"
              : away + " " + hs + "\u2013" + as_ + " " + home + " (Away)";
            return (
              '<tr title="' +
              esc(matchTitle) +
              '">' +
              '<td class="h2h-date">' +
              '<span class="h2h-date-full">' +
              esc(dStr) +
              "</span>" +
              '<span class="h2h-date-year">' +
              esc(dStr.slice(-4)) +
              "</span>" +
              "</td>" +
              '<td><span class="h2h-venue-pill ' +
              venueCls +
              '">' +
              venueLabel +
              "</span></td>" +
              '<td class="h2h-score">' +
              hs +
              "\u2013" +
              as_ +
              "</td>" +
              '<td><span class="b ' +
              resCls +
              '">' +
              res +
              "</span></td>" +
              "</tr>"
            );
          })
          .join("");

        var summaryStat =
          (apiH2H.w || 0) +
          "W-" +
          (apiH2H.d || 0) +
          "D-" +
          (apiH2H.l || 0) +
          "L" +
          (apiH2H.ag != null
            ? " \u00b7 " + Number(apiH2H.ag).toFixed(1) + " g/m"
            : "");

        var apiCount = apiH2H.n || (apiH2H.m ? apiH2H.m.length : 0);
        return (
          '<details class="fixture-intel-details h2h-details api-h2h">' +
          '<summary class="fixture-intel-summary">' +
          '<span class="fixture-intel-title">H2H (' +
          apiCount +
          ')<span class="fixture-intel-pill api-src" title="Historical H2H from Bzzoiro Sports Data API (all venues)">API</span></span>' +
          '<span class="fixture-h2h-summary-stat">' +
          esc(summaryStat) +
          "</span>" +
          "</summary>" +
          '<div class="fixture-intel-body">' +
          (apiRows
            ? '<div class="fixture-h2h-table-wrap">' +
              '<table class="h2h-table"><thead><tr>' +
              "<th>Date</th><th>Venue</th><th>FT</th><th>Res</th>" +
              "</tr></thead><tbody>" +
              apiRows +
              "</tbody></table>" +
              "</div>"
            : "") +
          "</div>" +
          "</details>"
        );
      }

      return (
        '<div class="fixture-h2h-empty">' +
        '<span class="fixture-intel-title">H2H at home</span>' +
        '<span class="fixture-h2h-summary-stat">No previous meetings</span>' +
        "</div>"
      );
    }

    var htHits = 0;
    var c10Hits = 0;
    for (var i = 0; i < h2h.length; i++) {
      if ((h2h[i][M.HTHG] || 0) + (h2h[i][M.HTAG] || 0) > 0) htHits++;
      if (h2h[i][M.C10]) c10Hits++;
    }

    var recent = h2h.slice(0, 6);
    var rows = recent
      .map(function (m) {
        var res = m[M.FTR] === "H" ? "W" : m[M.FTR] === "A" ? "L" : "D";
        var resCls = res === "W" ? "bw" : res === "L" ? "bl" : "bd";
        var htGoals = (m[M.HTHG] || 0) + (m[M.HTAG] || 0);
        var htFlag =
          htGoals > 0
            ? '<span class="h2h-ht-goal">1H</span>'
            : '<span class="h2h-ht-nil">0-0</span>';
        var c10Flag = m[M.C10]
          ? '<span class="h2h-c10-pill" title="Home: ' +
            m[M.HC] +
            " \u00b7 Away: " +
            m[M.AC] +
            '">' +
            m[M.TC] +
            "</span>"
          : '<span class="h2h-c10-sub" title="Home: ' +
            m[M.HC] +
            " \u00b7 Away: " +
            m[M.AC] +
            '">' +
            m[M.TC] +
            "</span>";
        return (
          "<tr>" +
          '<td class="h2h-date">' +
          '<span class="h2h-date-full">' +
          esc(m[M.DATE]) +
          "</span>" +
          '<span class="h2h-date-year">' +
          esc(m[M.DATE].slice(-4)) +
          "</span>" +
          "</td>" +
          '<td class="h2h-score">' +
          m[M.FTHG] +
          "\u2013" +
          m[M.FTAG] +
          "</td>" +
          '<td class="h2h-ht">' +
          m[M.HTHG] +
          "\u2013" +
          m[M.HTAG] +
          "</td>" +
          "<td>" +
          htFlag +
          "</td>" +
          '<td class="h2h-corners">' +
          c10Flag +
          "</td>" +
          '<td><span class="b ' +
          resCls +
          '">' +
          res +
          "</span></td>" +
          "</tr>"
        );
      })
      .join("");

    return (
      '<details class="fixture-intel-details h2h-details">' +
      '<summary class="fixture-intel-summary">' +
      '<span class="fixture-intel-title">H2H at home (' +
      h2h.length +
      ")</span>" +
      '<span class="fixture-h2h-summary-stat">' +
      htHits +
      "/" +
      h2h.length +
      " HT \u00b7 " +
      c10Hits +
      "/" +
      h2h.length +
      " 10+C</span>" +
      "</summary>" +
      '<div class="fixture-intel-body">' +
      '<div class="fixture-h2h-table-wrap">' +
      '<table class="h2h-table"><thead><tr>' +
      "<th>Date</th><th>FT</th><th>HT</th><th>1H</th><th>Crn</th><th>Res</th>" +
      "</tr></thead><tbody>" +
      rows +
      "</tbody></table>" +
      "</div>" +
      "</div>" +
      "</details>"
    );
  }

  function renderFixtureIntelHtml(fix, home, away, h2h) {
    const funfacts =
      fix && Array.isArray(fix.funfacts) && fix.funfacts.length
        ? fix.funfacts
        : null;
    const preview = fix && fix.ai_preview ? fix.ai_preview : null;

    let accordionsHtml = "";
    if (typeof h2h !== "undefined") {
      accordionsHtml += renderFixtureH2HDrawerHtml(
        h2h,
        fix && fix.api_h2h ? fix.api_h2h : null,
        home,
        away,
      );
    }

    if (funfacts) {
      accordionsHtml +=
        '<details class="fixture-intel-details">' +
        '<summary class="fixture-intel-summary">' +
        '<span class="fixture-intel-title">Intel</span>' +
        '<span class="fixture-h2h-summary-stat">' +
        funfacts.length +
        (funfacts.length === 1 ? " item" : " items") +
        "</span>" +
        "</summary>" +
        '<div class="fixture-intel-body">' +
        '<ul class="fixture-funfacts-list">' +
        funfacts.map((s) => "<li>" + esc(s) + "</li>").join("") +
        "</ul>" +
        "</div>" +
        "</details>";
    }

    if (preview) {
      const teaser = extractAiScoreTeaser(preview);
      accordionsHtml +=
        '<details class="fixture-intel-details ai-preview">' +
        '<summary class="fixture-intel-summary">' +
        '<span class="fixture-intel-title">Match preview</span>' +
        '<span class="fixture-h2h-summary-stat">' +
        esc(teaser || "Read preview") +
        "</span>" +
        "</summary>" +
        '<div class="fixture-intel-body ai-preview-body">' +
        formatAiPreviewHtml(preview) +
        "</div>" +
        "</details>";
    }

    return accordionsHtml
      ? '<div class="fixture-intel-wrap"><div class="fixture-intel-accordions">' +
          accordionsHtml +
          "</div></div>"
      : "";
  }
  function esc(s) {
    const d = document.createElement("div");
    d.textContent = s;
    return d.innerHTML;
  }
})();

// ── PWA: Service Worker & Install/Update Management ────────────────
(function () {
  var $updateBanner = document.getElementById("pwa-update-banner");
  var $updateBtn = document.getElementById("pwa-update-btn");
  var $updateDismiss = document.getElementById("pwa-update-dismiss");
  var $installBanner = document.getElementById("pwa-install-banner");
  var $installBtn = document.getElementById("pwa-install-btn");
  var $installDismiss = document.getElementById("pwa-dismiss-btn");

  if ("serviceWorker" in navigator) {
    var waitingSW = null;

    function showUpdateBanner() {
      FootyDialogs.open($updateBanner);
    }
    function hideUpdateBanner() {
      FootyDialogs.close($updateBanner);
    }

    // Watch a registration for a waiting SW
    function trackRegistration(reg) {
      if (reg.waiting) {
        waitingSW = reg.waiting;
        showUpdateBanner();
      }
      reg.addEventListener("updatefound", function () {
        var newSW = reg.installing;
        if (!newSW) return;
        newSW.addEventListener("statechange", function () {
          if (
            newSW.state === "installed" &&
            navigator.serviceWorker.controller
          ) {
            waitingSW = newSW;
            showUpdateBanner();
          }
        });
      });
    }

    // Update banner: tell SW to skip waiting, then reload when it takes control
    if ($updateBtn) {
      $updateBtn.addEventListener("click", function () {
        if (waitingSW) {
          waitingSW.postMessage({ type: "SKIP_WAITING" });
        }
      });
    }
    if ($updateDismiss) {
      $updateDismiss.addEventListener("click", hideUpdateBanner);
    }

    // When the active SW changes, reload to get the new version
    navigator.serviceWorker.addEventListener("controllerchange", function () {
      window.location.reload();
    });

    // Register SW, track for updates, poll every 60s for long-lived sessions
    window.addEventListener("load", function () {
      navigator.serviceWorker
        .register("./sw.js")
        .then(function (reg) {
          console.log("[FootyStats SW] Registered, scope:", reg.scope);
          trackRegistration(reg);
          setInterval(function () {
            reg.update().catch(function () {
              /* offline, ignore */
            });
          }, 60000);
        })
        .catch(function (err) {
          console.warn("[FootyStats SW] Registration failed:", err);
        });
    });
  }

  // ── PWA Install Banner & A2HS Prompt Logic ────────────────────
  if (!$installBanner) return;

  var deferredPrompt = null;
  var DISMISS_KEY = "pwa-install-dismissed";

  var isStandalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true;

  var isIOS =
    (/iphone|ipad|ipod/i.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) &&
    !window.MSStream;

  function isDismissedRecently() {
    try {
      var t = parseInt(localStorage.getItem(DISMISS_KEY) || "0", 10);
      return Date.now() - t < 7 * 24 * 60 * 60 * 1000; // 7-day cooldown
    } catch (e) {
      return false;
    }
  }

  function markDismissed() {
    try {
      localStorage.setItem(DISMISS_KEY, Date.now().toString());
    } catch (e) {}
  }

  // Handle Chromium beforeinstallprompt event
  window.addEventListener("beforeinstallprompt", function (e) {
    // Prevent browser default mini-infobar so custom styled dialog is used
    e.preventDefault();
    deferredPrompt = e;

    if (!isStandalone && !isDismissedRecently()) {
      setTimeout(function () {
        if (deferredPrompt && !isStandalone && !isDismissedRecently()) {
          FootyDialogs.open($installBanner);
        }
      }, 3000);
    }
  });

  // Fallback for iOS / iPadOS Safari (beforeinstallprompt is unsupported on Apple WebKit)
  if (isIOS && !isStandalone && !isDismissedRecently()) {
    var $sub = $installBanner.querySelector(".pwa-banner-sub");
    if ($sub) {
      $sub.textContent = "Tap Share then 'Add to Home Screen'";
    }
    if ($installBtn) {
      $installBtn.style.display = "none";
    }
    setTimeout(function () {
      if (!isStandalone && !isDismissedRecently()) {
        FootyDialogs.open($installBanner);
      }
    }, 4000);
  }

  // Install button click handler (Chromium) — consume prompt immediately to prevent double-tap errors
  if ($installBtn) {
    $installBtn.addEventListener("click", function () {
      var promptEvent = deferredPrompt;
      if (!promptEvent) {
        FootyDialogs.close($installBanner);
        return;
      }
      deferredPrompt = null;
      $installBtn.disabled = true;

      Promise.resolve()
        .then(function () {
          return promptEvent.prompt();
        })
        .then(function () {
          return promptEvent.userChoice;
        })
        .then(function (choice) {
          if (choice && choice.outcome === "dismissed") {
            markDismissed();
          }
        })
        .catch(function (err) {
          console.warn("[FootyStats PWA] Install prompt failed:", err);
        })
        .finally(function () {
          $installBtn.disabled = false;
          FootyDialogs.close($installBanner);
        });
    });
  }

  // Dismiss button click handler
  if ($installDismiss) {
    $installDismiss.addEventListener("click", function () {
      FootyDialogs.close($installBanner);
      deferredPrompt = null;
      markDismissed();
    });
  }

  // When successfully installed, remove dialog and mark dismissed
  window.addEventListener("appinstalled", function () {
    FootyDialogs.close($installBanner);
    deferredPrompt = null;
    markDismissed();
  });
})();
