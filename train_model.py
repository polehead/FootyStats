#!/usr/bin/env python3
"""
FootyStats Self-Learning Walk-Forward Trainer (Tier 2 + Tier 3)
===============================================================
Strictly odds-independent, zero-lookahead walk-forward training across all 5 markets:
  1. 1X2 Match Outcome (Home / Draw / Away)
  2. 1H Over 0.5 Goals (HT >= 1)
  3. 1H Over 1.5 Goals (HT >= 2)
  4. 10+ Match Corners (TC >= 10)
  5. Both Teams to Score (BTTS Yes: FTHG >= 1 & FTAG >= 1)

Architecture:
  - Chronological state engine over all 53k+ matches (19/20 - 26/27) extracting
    strictly pre-match, odds-free features (xG/xGOT/shots, opponent-adjusted
    goal/1H/corner ratings, rolling 5/10 momentum, rest days, in-season standings
    PPG/GD, derby flag, H2H, league tempo drift).
  - Tier 2: Empirical-Bayes per-league parameter adaptation (home advantage,
    draw baseline, Dixon-Coles rho, DC/Elo blend, temperature, 1H & corner
    dispersion/calibration).
  - Tier 3: Stacked calibrated ML meta-models (HistGradientBoostingClassifier +
    L2 LogisticRegression) trained with strictly expanding temporal folds for
    causal 26/27 OOF scoring and full-corpus fit for upcoming fixtures.
  - Per-market Champion vs. Challenger Promotion Gate: new weights are promoted
    into model_weights.js ONLY when out-of-sample 26/27 walk-forward Log-Loss
    strictly improves without degrading Brier Score.

Outputs:
  - ./model_weights.js              (loaded by index.html & cached by sw.js)
  - ./bsd_cache/model_history.json  (audit log of training generations)
"""

from __future__ import annotations

import argparse
import collections
import datetime as dt
import json
import math
import re
import sys
import warnings
from pathlib import Path
from typing import Any

import numpy as np
from scipy.optimize import minimize_scalar
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler

warnings.filterwarnings("ignore", category=UserWarning)

BSD_CACHE_DIR = "bsd_cache"
MODEL_HISTORY_FILE = "model_history.json"
LEDGER_FILE = "prediction_ledger.json"
MODEL_WEIGHTS_JS = "model_weights.js"
SEASON_2627 = "26/27"

EPS = 1e-6
BTTS_QUAL_THRESH = 0.58
DRAW_QUAL_THRESH = 0.31
O25_QUAL_THRESH = 0.58


# ── Utilities & Math Helpers ───────────────────────────────────────

def base_league(name: str) -> str:
    return re.sub(r"\s+\d{2}/\d{2}$", "", str(name or "")).strip()


def parse_date_obj(d_str: str) -> dt.date | None:
    if not d_str:
        return None
    parts = str(d_str).split("/")
    if len(parts) != 3:
        return None
    try:
        return dt.date(int(parts[2]), int(parts[1]), int(parts[0]))
    except ValueError:
        return None


def date_key_int(d_str: str) -> int:
    parts = str(d_str or "").split("/")
    if len(parts) != 3:
        return 0
    try:
        return int(parts[2]) * 10000 + int(parts[1]) * 100 + int(parts[0])
    except ValueError:
        return 0


def pair_key(a: str, b: str) -> str:
    return f"{a}|{b}" if a < b else f"{b}|{a}"


_JS_DATA_TOKEN_RE = re.compile(
    r'("(?:\\.|[^"\\])*")'                                    # 1: double-quoted string
    r"|('(?:\\.|[^'\\])*')"                                   # 2: single-quoted string
    r"|(//[^\r\n]*|/\*[\s\S]*?\*/)"                           # 3: JS comment
    r"|(\s+)"                                                 # 4: whitespace
    r"|([A-Za-z_$\u0080-\uffff][A-Za-z0-9_$\u0080-\uffff]*)"  # 5: identifier / keyword
    r"|([,\{\}\[\]:])"                                        # 6: structural punctuation
    r"|([^\"'/\s,\{\}\[\]:]+|.)"                              # 7: number or fallback char
)


def _single_to_double_quoted_json(sq: str) -> str:
    inner = sq[1:-1]
    out: list[str] = ['"']
    i = 0
    n = len(inner)
    while i < n:
        ch = inner[i]
        if ch == "\\" and i + 1 < n:
            nxt = inner[i + 1]
            if nxt == "'":
                out.append("'")
            else:
                out.append("\\")
                out.append(nxt)
            i += 2
        elif ch == '"':
            out.append('\\"')
            i += 1
        else:
            out.append(ch)
            i += 1
    out.append('"')
    return "".join(out)


def _js_literal_to_json(body: str) -> str:
    """Convert a Prettier-formatted JS data literal (unquoted keys, trailing commas) into strict JSON."""
    tokens: list[tuple[str, str]] = []
    for m in _JS_DATA_TOKEN_RE.finditer(body):
        dq, sq, comment, ws, ident, punct, other = m.groups()
        if comment or ws:
            continue
        if dq:
            tokens.append(("str", dq))
        elif sq:
            tokens.append(("str", _single_to_double_quoted_json(sq)))
        elif ident:
            tokens.append(("id", ident))
        elif punct:
            tokens.append(("p", punct))
        elif other:
            tokens.append(("o", other))

    out: list[str] = []
    total = len(tokens)
    for idx, (kind, val) in enumerate(tokens):
        nxt = tokens[idx + 1] if idx + 1 < total else ("", "")
        prev = tokens[idx - 1] if idx > 0 else ("", "")
        if kind == "p" and val == "," and nxt[0] == "p" and nxt[1] in ("}", "]"):
            continue
        if kind == "id" and nxt == ("p", ":") and prev in (("p", "{"), ("p", ",")):
            out.append(json.dumps(val, ensure_ascii=False))
        else:
            out.append(val)
    return "".join(out)


def load_js_var(path: Path, prefix: str) -> dict[str, Any]:
    text = path.read_text(encoding="utf-8").strip()
    m = re.match(rf"^(?:var|let|const)\s+{re.escape(prefix)}\s*=\s*", text)
    if not m:
        raise ValueError(f"Could not locate `var {prefix} =` in {path.name}")
    body = text[m.end():].rstrip()
    if body.endswith(";"):
        body = body[:-1].rstrip()
    try:
        return json.loads(body)
    except json.JSONDecodeError:
        return json.loads(_js_literal_to_json(body))


def poisson_pmf(k: int, lam: float) -> float:
    L = max(0.05, min(6.0, lam))
    return math.exp(-L) * (L ** k) / math.factorial(k)


def dixon_coles_1x2(lam: float, mu: float, rho: float = -0.10) -> tuple[float, float, float]:
    lam = max(0.25, min(4.2, lam))
    mu = max(0.25, min(4.2, mu))
    p_lam = [poisson_pmf(i, lam) for i in range(7)]
    p_mu = [poisson_pmf(j, mu) for j in range(7)]
    ph = pd = pa = 0.0
    for i in range(7):
        pi = p_lam[i]
        for j in range(7):
            cell = pi * p_mu[j]
            tau = 1.0
            if i == 0 and j == 0:
                tau = 1.0 - lam * mu * rho
            elif i == 0 and j == 1:
                tau = 1.0 + lam * rho
            elif i == 1 and j == 0:
                tau = 1.0 + mu * rho
            elif i == 1 and j == 1:
                tau = 1.0 - rho
            cell *= max(0.01, tau)
            if i > j:
                ph += cell
            elif i == j:
                pd += cell
            else:
                pa += cell
    s = ph + pd + pa
    return (ph / s, pd / s, pa / s) if s > 0 else (0.42, 0.27, 0.31)


def dixon_coles_btts(lam: float, mu: float, rho: float = -0.10) -> float:
    """Exact closed-form Dixon-Coles P(H >= 1 and A >= 1) with zero grid truncation."""
    lam = max(0.25, min(4.2, lam))
    mu = max(0.25, min(4.2, mu))
    p_h0 = math.exp(-lam)
    p_a0 = math.exp(-mu)
    p_h1 = lam * p_h0
    p_a1 = mu * p_a0
    t00 = max(0.01, 1.0 - lam * mu * rho)
    t01 = max(0.01, 1.0 + lam * rho)
    t10 = max(0.01, 1.0 + mu * rho)
    t11 = max(0.01, 1.0 - rho)
    d00 = p_h0 * p_a0 * (t00 - 1.0)
    d01 = p_h0 * p_a1 * (t01 - 1.0)
    d10 = p_h1 * p_a0 * (t10 - 1.0)
    d11 = p_h1 * p_a1 * (t11 - 1.0)
    z = 1.0 + d00 + d01 + d10 + d11
    if z <= 0.0:
        return 0.52
    p_yes = ((1.0 - p_h0) * (1.0 - p_a0) + d11) / z
    return max(0.02, min(0.97, p_yes))


def dixon_coles_o25(lam: float, mu: float, rho: float = -0.10) -> float:
    """Exact closed-form Dixon-Coles P(H + A >= 3) (Over 2.5 Goals) with zero grid truncation."""
    lam = max(0.25, min(4.2, lam))
    mu = max(0.25, min(4.2, mu))
    p_h0 = math.exp(-lam)
    p_a0 = math.exp(-mu)
    p_h1 = lam * p_h0
    p_a1 = mu * p_a0
    p_h2 = 0.5 * (lam ** 2) * p_h0
    p_a2 = 0.5 * (mu ** 2) * p_a0
    t00 = max(0.01, 1.0 - lam * mu * rho)
    t01 = max(0.01, 1.0 + lam * rho)
    t10 = max(0.01, 1.0 + mu * rho)
    t11 = max(0.01, 1.0 - rho)
    c00 = p_h0 * p_a0 * t00
    c01 = p_h0 * p_a1 * t01
    c10 = p_h1 * p_a0 * t10
    c11 = p_h1 * p_a1 * t11
    c20 = p_h2 * p_a0
    c02 = p_h0 * p_a2
    z = 1.0 + (c00 - p_h0 * p_a0) + (c01 - p_h0 * p_a1) + (c10 - p_h1 * p_a0) + (c11 - p_h1 * p_a1)
    if z <= 0.0:
        return 0.54
    p_under = (c00 + c01 + c10 + c11 + c20 + c02) / z
    return max(0.02, min(0.97, 1.0 - p_under))


def build_o25_feature_vec(
    *,
    lam: float,
    mu: float,
    p_o25_dc: float,
    p_btts_dc: float,
    lam_1h: float,
    h_att_eff: float,
    h_def: float,
    a_att_eff: float,
    a_def: float,
    h_o25_5: float,
    a_o25_5: float,
    h_o25_10: float,
    a_o25_10: float,
    h_o25_venue: float,
    a_o25_venue: float,
    h_obsf5: float,
    h_obsa5: float,
    a_obsf5: float,
    a_obsa5: float,
    h_gf5: float,
    h_ga5: float,
    a_gf5: float,
    a_ga5: float,
    lg_o25_r: float,
    lg_o25_cur_r: float,
    h2h_o25_r: float,
    d_elo: float,
    dc_d: float,
    season_prog: float,
    is_derby: bool,
    min_rest: float,
    style_vec: list[float],
) -> list[float]:
    """Canonical strictly odds-free Over 2.5 Goals feature vector shared by league and cup pipelines."""
    tot_xg = lam + mu
    xg_gap = abs(lam - mu)
    return [
        p_o25_dc, p_btts_dc, lam, mu, tot_xg, xg_gap, lam * mu, lam_1h,
        h_att_eff + a_att_eff, h_def + a_def, h_att_eff * a_def + a_att_eff * h_def,
        h_o25_5, a_o25_5, 0.5 * (h_o25_5 + a_o25_5),
        h_o25_10, a_o25_10, 0.5 * (h_o25_10 + a_o25_10),
        h_o25_venue, a_o25_venue, 0.5 * (h_o25_venue + a_o25_venue),
        h_obsf5 + a_obsf5, h_obsa5 + a_obsa5,
        h_gf5 + a_gf5, h_ga5 + a_ga5,
        lg_o25_r, lg_o25_cur_r, h2h_o25_r,
        abs(d_elo) / 100.0, dc_d, season_prog, 1.0 if is_derby else 0.0, min_rest,
        *style_vec,
    ]


def build_btts_feature_vec(
    *,
    lam: float,
    mu: float,
    p_btts_dc: float,
    h_att_eff: float,
    h_def: float,
    a_att_eff: float,
    a_def: float,
    h_btts5: float,
    a_btts5: float,
    h_btts10: float,
    a_btts10: float,
    h_sc10: float,
    h_cc10: float,
    a_sc10: float,
    a_cc10: float,
    h_sc_home: float,
    h_cc_home: float,
    a_sc_away: float,
    a_cc_away: float,
    h_btts_venue: float,
    a_btts_venue: float,
    h_obsf5: float,
    h_obsa5: float,
    a_obsf5: float,
    a_obsa5: float,
    h_gf5: float,
    h_ga5: float,
    a_gf5: float,
    a_ga5: float,
    lam_1h: float,
    lg_btts_r: float,
    lg_btts_cur_r: float,
    h2h_btts_r: float,
    d_elo: float,
    dc_d: float,
    season_prog: float,
    is_derby: bool,
    min_rest: float,
) -> list[float]:
    """Canonical strictly odds-free BTTS feature vector shared by league and cup pipelines."""
    p_h_score = 1.0 - math.exp(-max(0.05, lam))
    p_a_score = 1.0 - math.exp(-max(0.05, mu))
    p_btts_indep = p_h_score * p_a_score
    m_h = h_att_eff * a_def
    m_a = a_att_eff * h_def
    p_btts_emp_prod = (0.5 * (h_sc_home + a_cc_away)) * (0.5 * (a_sc_away + h_cc_home))
    return [
        p_btts_dc, p_btts_indep, p_h_score, p_a_score, min(p_h_score, p_a_score),
        lam, mu, min(lam, mu), max(lam, mu), lam * mu, lam + mu, abs(lam - mu),
        m_h, m_a, min(m_h, m_a),
        h_btts5, a_btts5, h_btts10, a_btts10,
        h_sc10, h_cc10, a_sc10, a_cc10,
        p_btts_emp_prod, h_btts_venue, a_btts_venue,
        min(h_obsf5, a_obsf5), min(h_obsa5, a_obsa5), h_gf5 + a_gf5, h_ga5 + a_ga5,
        lam_1h, lg_btts_r, lg_btts_cur_r, h2h_btts_r,
        abs(d_elo) / 100.0, dc_d, season_prog, 1.0 if is_derby else 0.0, min_rest,
    ]


STYLE_PRIORS = {"poss": 50.0, "qps": 0.105, "fin": 0.0, "sib": 0.62, "wid": 4.2}
STYLE_SHRINK_N = 4.0
STYLE_WINDOW = 8


def style_rolling_value(seq: Any, key: str) -> float:
    """Shrunk rolling mean of a play-style stream toward the league-agnostic prior (zero-lookahead)."""
    vals = list(seq)[-STYLE_WINDOW:] if seq else []
    prior = STYLE_PRIORS[key]
    return (sum(vals) + STYLE_SHRINK_N * prior) / (len(vals) + STYLE_SHRINK_N)


def build_style_vec(ht: dict[str, Any], at: dict[str, Any]) -> list[float]:
    """Strictly odds-free play-style matchup vector (possession, shot quality, finishing, box presence, width)."""
    hp, ap = style_rolling_value(ht.get("r_poss"), "poss"), style_rolling_value(at.get("r_poss"), "poss")
    hq, aq = style_rolling_value(ht.get("r_qps"), "qps"), style_rolling_value(at.get("r_qps"), "qps")
    hf, af = style_rolling_value(ht.get("r_fin"), "fin"), style_rolling_value(at.get("r_fin"), "fin")
    hs, as_ = style_rolling_value(ht.get("r_sib"), "sib"), style_rolling_value(at.get("r_sib"), "sib")
    hw, aw = style_rolling_value(ht.get("r_wid"), "wid"), style_rolling_value(at.get("r_wid"), "wid")
    return [
        (hp - ap) / 100.0,
        abs(hp - 50.0) / 100.0 + abs(ap - 50.0) / 100.0,
        (hq - aq) * 10.0,
        hf - af,
        hs - as_,
        (hw + aw) / 8.0,
    ]


def style_update_values(meta: dict[str, Any] | None, side: str, corners: int) -> dict[str, float]:
    """Per-match play-style observations for one side from cached BSD /stats/ (empty when stats absent)."""
    if not meta:
        return {}
    o = "a" if side == "h" else "h"
    out: dict[str, float] = {}
    poss = meta.get(f"{side}poss")
    if poss is not None and meta.get(f"{o}poss") is not None:
        out["poss"] = float(poss)
    sh, sib = meta.get(f"{side}sh"), meta.get(f"{side}sib")
    xg, xgot = meta.get(f"{side}xg"), meta.get(f"{side}xgot")
    if sh is not None and float(sh) >= 3 and xg is not None:
        out["qps"] = float(xg) / float(sh)
        if sib is not None:
            out["sib"] = float(sib) / float(sh)
    if xg is not None and xgot is not None:
        out["fin"] = float(xgot) - float(xg)
    if xg is not None and float(xg) >= 0.4 and corners > 0:
        out["wid"] = min(15.0, corners / float(xg))
    return out


def build_draw_feature_vec(
    *,
    base_p_d: float,
    dc_d: float,
    el_d: float,
    lam: float,
    mu: float,
    d_elo: float,
    p_btts_param: float,
    lam_1h: float,
    h_draw10: float,
    a_draw10: float,
    h_draw_venue: float,
    a_draw_venue: float,
    h_gf5: float,
    h_ga5: float,
    a_gf5: float,
    a_ga5: float,
    h_sos_pts5: float,
    a_sos_pts5: float,
    h_rank_pct: float,
    a_rank_pct: float,
    stakes_tight: float,
    lg_draw_r: float,
    lg_draw_cur_r: float,
    h2h_d_shrunk: float,
    season_prog: float,
    is_derby: bool,
    min_rest: float,
    rest_diff_abs: float,
) -> list[float]:
    """Canonical strictly odds-free Draw Specialist feature vector shared by league and cup pipelines."""
    tot_xg = lam + mu
    xg_gap = abs(lam - mu)
    xg_sym = math.exp(-1.6 * xg_gap)
    low_tempo = 1.0 / (1.0 + 0.45 * tot_xg)
    stalemate_density = xg_sym * low_tempo
    elo_parity = math.exp(-((d_elo / 180.0) ** 2))
    return [
        base_p_d, dc_d, el_d,
        lam, mu, tot_xg, xg_gap, xg_sym, low_tempo, stalemate_density,
        abs(d_elo) / 100.0, elo_parity,
        1.0 - p_btts_param, lam_1h,
        h_draw10, a_draw10, 0.5 * (h_draw10 + a_draw10),
        h_draw_venue, a_draw_venue, 0.5 * (h_draw_venue + a_draw_venue),
        h_gf5 + a_gf5, h_ga5 + a_ga5,
        abs(h_sos_pts5 - a_sos_pts5), h_sos_pts5 - a_sos_pts5,
        abs(h_rank_pct - a_rank_pct), stakes_tight,
        lg_draw_r, lg_draw_cur_r, h2h_d_shrunk,
        season_prog, 1.0 if is_derby else 0.0, min_rest, rest_diff_abs,
    ]


def should_promote_challenger(
    *,
    market: str,
    base_metrics: dict[str, float],
    chal_metrics: dict[str, float],
    champ_oof_metrics: dict[str, float] | None,
    has_champion: bool,
    prev_params: dict[str, Any] | None = None,
    force_promote: bool = False,
) -> bool:
    """
    Apples-to-apples Champion vs. Challenger promotion gate across all markets.
    Requires Challenger to beat static baseline AND improve/match rescored active Champion
    on identical evaluation matches, with an explicit High-Confidence guardrail on 1X2.
    """
    if force_promote:
        return True
    beats_base = (
        chal_metrics["ll"] < base_metrics["ll"]
        and chal_metrics["brier"] <= base_metrics["brier"] + 0.0005
    )
    if not has_champion or champ_oof_metrics is None:
        return bool(beats_base)
    if not beats_base:
        return False

    if market == "1x2" and prev_params is not None:
        prev_temp = float(prev_params.get("temp") or 1.0)
        champ_hc = float(champ_oof_metrics.get("hc_acc") or 0.0)
        chal_hc = float(chal_metrics.get("hc_acc") or 0.0)
        # Retire legacy pre-v4 Champions that over-sharpened post-blend temp < 0.97 and diluted HC hit rate
        if prev_temp < 0.97 and (chal_hc - champ_hc) >= 0.50 and chal_metrics["brier"] <= champ_oof_metrics["brier"] + 0.0010:
            return True

    ll_gain = champ_oof_metrics["ll"] - chal_metrics["ll"]
    brier_ok = chal_metrics["brier"] <= champ_oof_metrics["brier"] + 0.0005
    if ll_gain < 0.0002 or not brier_ok:
        return False

    if market == "1x2":
        champ_hc = float(champ_oof_metrics.get("hc_acc") or 0.0)
        chal_hc = float(chal_metrics.get("hc_acc") or 0.0)
        # Prevent over-sharpened Challengers from diluting >=50% High-Confidence hit rate
        if (champ_hc - chal_hc) > 0.75 and ll_gain < 0.0020:
            return False
    return True


CONTEXT_K_BOUND = 0.20
CONTEXT_L2 = 40.0
CONTEXT_MIN_N = 150
FLAT_INJ_WEIGHT = 0.45


def injury_impact(inj: dict[str, Any] | None, side: str) -> float:
    """Importance-weighted missing impact for a side; falls back to flat headcount * mean importance."""
    if not isinstance(inj, dict):
        return 0.0
    w = inj.get(f"{side}w")
    if w is not None:
        return float(w)
    return float(inj.get(side) or 0) * FLAT_INJ_WEIGHT


def fit_context_params(
    ledger_events: dict[str, Any],
    oof_map: dict[str, list[int]],
) -> dict[str, Any]:
    """L2-regularized residual coefficients fitted on graded ledger matches against causal OOF 1X2 probabilities.

    injK:  extra home-vs-away logit shift per unit of (away_missing_impact - home_missing_impact).
    fmtDrawK: logit lift on the Draw Specialist when either side confirmed a back-5 (needs enough fmt samples).
    Both stay 0 until the graded sample is large enough (CONTEXT_MIN_N).
    """
    xs: list[float] = []
    ys: list[float] = []
    base: list[float] = []
    d_x: list[float] = []
    d_y: list[float] = []
    d_base: list[float] = []
    for ev in ledger_events.values():
        if not isinstance(ev, dict) or not ev.get("actual") or not ev.get("inj"):
            continue
        vec = oof_map.get(ev.get("match_key") or "")
        if not isinstance(vec, list) or len(vec) < 3:
            continue
        ph, pd_, pa = vec[0] / 1000.0, vec[1] / 1000.0, vec[2] / 1000.0
        ftr = ev["actual"].get("ftr")
        inj = ev["inj"]
        if ftr in ("H", "A") and ph > 0.02 and pa > 0.02:
            xs.append(injury_impact(inj, "a") - injury_impact(inj, "h"))
            ys.append(1.0 if ftr == "H" else 0.0)
            base.append(math.log(ph / pa))
        fmt = ev.get("fmt")
        if isinstance(fmt, dict) and fmt and 0.02 < pd_ < 0.98:
            back5 = 1.0 if any(str(v).startswith("5-") for v in fmt.values()) else 0.0
            d_x.append(back5)
            d_y.append(1.0 if ftr == "D" else 0.0)
            d_base.append(math.log(pd_ / (1.0 - pd_)))

    def _fit(x: list[float], y: list[float], b: list[float]) -> float:
        if len(x) < CONTEXT_MIN_N:
            return 0.0
        xa, ya, ba = np.array(x), np.array(y), np.array(b)

        def obj(k: float) -> float:
            p = np.clip(1.0 / (1.0 + np.exp(-(ba + k * xa))), EPS, 1.0 - EPS)
            return float(-np.sum(ya * np.log(p) + (1.0 - ya) * np.log(1.0 - p))) + 0.5 * CONTEXT_L2 * k * k

        res = minimize_scalar(obj, bounds=(-CONTEXT_K_BOUND, CONTEXT_K_BOUND), method="bounded")
        return round(float(res.x), 4)

    return {
        "injK": _fit(xs, ys, base),
        "injN": len(xs),
        "fmtDrawK": _fit(d_x, d_y, d_base),
        "fmtN": len(d_x),
    }


def elo_1x2(d_elo: float, base_draw: float = 0.27) -> tuple[float, float, float]:
    eh = 1.0 / (1.0 + 10.0 ** (-d_elo / 400.0))
    ed = base_draw * math.exp(-((d_elo / 320.0) ** 2))
    ph = eh * (1.0 - ed)
    pa = (1.0 - eh) * (1.0 - ed)
    s = ph + ed + pa
    return ph / s, ed / s, pa / s


def negbin_tail_prob(lam: float, k_min: int, r: float = 12.0) -> float:
    """Return P(X >= k_min) for Negative Binomial with mean lam and dispersion r."""
    L = max(0.15, min(25.0, lam))
    p = r / (r + L)
    # P(X = 0) = p^r, recurrence P(X = k) = P(X = k-1) * (k - 1 + r) / k * (1 - p)
    prob = p ** r
    cdf = prob if k_min > 0 else 0.0
    q = 1.0 - p
    for k in range(1, k_min):
        prob = prob * ((k - 1.0 + r) / k) * q
        cdf += prob
    return max(0.02, min(0.97, 1.0 - cdf))


def apply_temp_multiclass(probs: np.ndarray, temp: float) -> np.ndarray:
    p = np.clip(probs, EPS, 1.0 - EPS)
    logits = np.log(p) / max(0.5, min(2.0, temp))
    logits -= logits.max(axis=1, keepdims=True)
    e = np.exp(logits)
    return e / e.sum(axis=1, keepdims=True)


def apply_logit_cal(probs: np.ndarray, scale: float, shift: float) -> np.ndarray:
    p = np.clip(probs, EPS, 1.0 - EPS)
    z = np.log(p / (1.0 - p)) * scale + shift
    return np.clip(1.0 / (1.0 + np.exp(-np.clip(z, -12, 12))), 0.02, 0.97)


def multiclass_metrics(probs: np.ndarray, y: np.ndarray) -> dict[str, float]:
    p = np.clip(probs, EPS, 1.0 - EPS)
    p = p / p.sum(axis=1, keepdims=True)
    n = len(y)
    idx = np.arange(n)
    ll = float(-np.mean(np.log(p[idx, y])))
    oh = np.zeros_like(p)
    oh[idx, y] = 1.0
    brier = float(np.mean(np.sum((p - oh) ** 2, axis=1)))
    preds = np.argmax(p, axis=1)
    acc = float(np.mean(preds == y))
    hc_mask = np.max(p, axis=1) >= 0.50
    hc_acc = float(np.mean(preds[hc_mask] == y[hc_mask])) if np.any(hc_mask) else 0.0
    return {
        "ll": round(ll, 4),
        "brier": round(brier, 4),
        "acc": round(acc * 100.0, 2),
        "hc_acc": round(hc_acc * 100.0, 2),
        "hc_n": int(np.sum(hc_mask)),
    }


def binary_metrics(probs: np.ndarray, y: np.ndarray, thresh: float) -> dict[str, float]:
    p = np.clip(probs, EPS, 1.0 - EPS)
    ll = float(-np.mean(y * np.log(p) + (1.0 - y) * np.log(1.0 - p)))
    brier = float(np.mean((p - y) ** 2))
    q_mask = p >= thresh
    q_n = int(np.sum(q_mask))
    q_hit = float(np.mean(y[q_mask])) * 100.0 if q_n > 0 else 0.0
    return {
        "ll": round(ll, 4),
        "brier": round(brier, 4),
        "mean_p": round(float(np.mean(p)) * 100.0, 2),
        "actual": round(float(np.mean(y)) * 100.0, 2),
        "q_hit": round(q_hit, 2),
        "q_n": q_n,
        "thresh": int(round(thresh * 100)),
    }


def season_recency_weight(season: str) -> float:
    mapping = {
        "19/20": 0.55,
        "20/21": 0.65,
        "21/22": 0.80,
        "22/23": 0.95,
        "23/24": 1.15,
        "24/25": 1.45,
        "25/26": 1.80,
        "26/27": 2.40,
    }
    return mapping.get(season, 1.0)


# ── Strict Zero-Lookahead Chronological Feature Extractor ─────────

def extract_all_features(
    data: dict[str, Any],
    fixtures: list[dict[str, Any]],
    ledger_events: dict[str, Any],
) -> tuple[list[dict[str, Any]], list[dict[str, Any]], dict[str, Any]]:
    """
    Replay all historical + 26/27 matches chronologically to extract strictly
    pre-match, odds-free features, plus identical features for upcoming fixtures.
    """
    leagues_list = data.get("l") or []
    teams_list = data.get("t") or []
    matches = data.get("m") or []
    bsd_meta = data.get("bsd2627") or {}

    rows = []
    for idx, m in enumerate(matches):
        rows.append((date_key_int(m[0]), idx, m))
    rows.sort(key=lambda x: (x[0], x[1]))

    teams: dict[str, dict[str, Any]] = {}
    leagues: dict[str, dict[str, Any]] = {}
    league_tables: dict[tuple[str, str], dict[str, list[int]]] = {}
    h2h_venue: dict[str, dict[str, float]] = {}
    h2h_pair: dict[str, dict[str, float]] = {}
    h2h_dates_by_pair: dict[str, set[str]] = {}

    def get_table_context(bl_name: str, seas: str, team_name: str) -> tuple[float, float, float]:
        """Return strictly pre-match (rank_pct in [0,1], is_top_zone, is_releg_zone)."""
        tbl = league_tables.get((bl_name, seas))
        if not tbl or team_name not in tbl or tbl[team_name][3] <= 0 or len(tbl) < 4:
            return 0.50, 0.0, 0.0
        # Sort by (-pts, -gd, -gf, team_name)
        ranked = sorted(tbl.items(), key=lambda kv: (-kv[1][0], -kv[1][1], -kv[1][2], kv[0]))
        n_t = len(ranked)
        pos = next((idx for idx, (tn, _) in enumerate(ranked) if tn == team_name), n_t // 2)
        rank_pct = 1.0 - (pos / max(1, n_t - 1))
        top_z = 1.0 if pos < min(3, max(1, n_t // 5)) else 0.0
        rel_z = 1.0 if pos >= max(3, n_t - min(3, max(1, n_t // 5))) else 0.0
        return rank_pct, top_z, rel_z

    def ensure_t(name: str) -> dict[str, Any]:
        st = teams.get(name)
        if st is None:
            st = {
                "att": 1.0,
                "def": 1.0,
                "elo": 1500.0,
                "att1H": 1.0,
                "def1H": 1.0,
                "attC": 1.0,
                "defC": 1.0,
                "g1": 0.0,
                "gft": 0.0,
                "n": 0,
                "last_season": "",
                "last_date": None,
                # Current-season state
                "cur_season": "",
                "cur_n": 0,
                "cur_pts": 0,
                "cur_gf": 0,
                "cur_ga": 0,
                "cur_gf1": 0,
                "cur_ga1": 0,
                "cur_hn": 0,
                "cur_hgf1": 0,
                "cur_hga1": 0,
                "cur_h_btts": 0,
                "cur_h_o25": 0,
                "cur_h_draw": 0,
                "cur_h_sc": 0,
                "cur_h_cc": 0,
                "cur_an": 0,
                "cur_agf1": 0,
                "cur_aga1": 0,
                "cur_a_btts": 0,
                "cur_a_o25": 0,
                "cur_a_draw": 0,
                "cur_a_sc": 0,
                "cur_a_cc": 0,
                "cur_cn": 0,
                "cur_cf": 0,
                "cur_ca": 0,
                "cur_chn": 0,
                "cur_chc": 0,
                "cur_can": 0,
                "cur_cac": 0,
                # Rolling short-term windows
                "r_gf": collections.deque(maxlen=10),
                "r_ga": collections.deque(maxlen=10),
                "r_obs_f": collections.deque(maxlen=10),
                "r_obs_a": collections.deque(maxlen=10),
                "r_btts": collections.deque(maxlen=10),
                "r_o25": collections.deque(maxlen=10),
                "r_draw": collections.deque(maxlen=10),
                "r_sc": collections.deque(maxlen=10),
                "r_cc": collections.deque(maxlen=10),
                "r_pts": collections.deque(maxlen=10),
                "r_xgd": collections.deque(maxlen=10),
                "r_sos_pts": collections.deque(maxlen=10),
                "r_sos_xgd": collections.deque(maxlen=10),
                "r_poss": collections.deque(maxlen=STYLE_WINDOW),
                "r_qps": collections.deque(maxlen=STYLE_WINDOW),
                "r_fin": collections.deque(maxlen=STYLE_WINDOW),
                "r_sib": collections.deque(maxlen=STYLE_WINDOW),
                "r_wid": collections.deque(maxlen=STYLE_WINDOW),
                "r_h_pts": collections.deque(maxlen=6),
                "r_h_gd": collections.deque(maxlen=6),
                "r_a_pts": collections.deque(maxlen=6),
                "r_a_gd": collections.deque(maxlen=6),
                "r_ht": collections.deque(maxlen=10),
                "r_tc": collections.deque(maxlen=10),
                "r_c10": collections.deque(maxlen=10),
                # Legacy flat counters for baseline comparison (1H O0.5, 10+ Corners, BTTS)
                "h_n": 0,
                "h_ht05": 0,
                "h_btts": 0,
                "h_cn": 0,
                "h_c10": 0,
                "a_n": 0,
                "a_ht05": 0,
                "a_btts": 0,
                "a_cn": 0,
                "a_c10": 0,
            }
            teams[name] = st
        return st

    def ensure_l(bl: str) -> dict[str, Any]:
        st = leagues.get(bl)
        if st is None:
            st = {
                "w": 0,
                "hg": 0.0,
                "ag": 0.0,
                "h_wins": 0,
                "draws": 0,
                "a_wins": 0,
                "btts": 0,
                "o25": 0,
                "cur_wb": 0,
                "cur_btts": 0,
                "cur_o25": 0,
                "cur_draws": 0,
                "w1": 0,
                "hg1": 0.0,
                "ag1": 0.0,
                "ht05": 0,
                "ht15": 0,
                "cur_w1": 0,
                "cur_g1": 0.0,
                "wc": 0,
                "hc": 0.0,
                "ac": 0.0,
                "c10": 0,
                "cur_wc": 0,
                "cur_tc": 0.0,
            }
            leagues[bl] = st
        return st

    def reset_season_if_needed(st: dict[str, Any], season: str) -> None:
        if st["last_season"] and st["last_season"] != season:
            st["att"] = 1.0 + (st["att"] - 1.0) * 0.70
            st["def"] = 1.0 + (st["def"] - 1.0) * 0.70
            st["elo"] = 1500.0 + (st["elo"] - 1500.0) * 0.70
            st["att1H"] = 1.0 + (st["att1H"] - 1.0) * 0.65
            st["def1H"] = 1.0 + (st["def1H"] - 1.0) * 0.65
            st["attC"] = 1.0 + (st["attC"] - 1.0) * 0.65
            st["defC"] = 1.0 + (st["defC"] - 1.0) * 0.65
        st["last_season"] = season
        if st["cur_season"] != season:
            st["cur_season"] = season
            st["cur_n"] = 0
            st["cur_pts"] = 0
            st["cur_gf"] = 0
            st["cur_ga"] = 0
            st["cur_gf1"] = 0
            st["cur_ga1"] = 0
            st["cur_hn"] = 0
            st["cur_hgf1"] = 0
            st["cur_hga1"] = 0
            st["cur_h_btts"] = 0
            st["cur_h_o25"] = 0
            st["cur_h_draw"] = 0
            st["cur_h_sc"] = 0
            st["cur_h_cc"] = 0
            st["cur_an"] = 0
            st["cur_agf1"] = 0
            st["cur_aga1"] = 0
            st["cur_a_btts"] = 0
            st["cur_a_o25"] = 0
            st["cur_a_draw"] = 0
            st["cur_a_sc"] = 0
            st["cur_a_cc"] = 0
            st["cur_cn"] = 0
            st["cur_cf"] = 0
            st["cur_ca"] = 0
            st["cur_chn"] = 0
            st["cur_chc"] = 0
            st["cur_can"] = 0
            st["cur_cac"] = 0

    def mean_last(dq: collections.deque, k: int, default: float) -> float:
        if not dq:
            return default
        vals = list(dq)[-k:]
        return sum(vals) / len(vals)

    def build_sample(
        bl: str,
        season: str,
        date_str: str,
        home: str,
        away: str,
        is_derby: bool,
        inj: dict[str, Any] | None = None,
        api_h2h: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        ht = ensure_t(home)
        at = ensure_t(away)
        lt = ensure_l(bl)

        base_h = lt["hg"] / lt["w"] if lt["w"] >= 30 else 1.48
        base_a = lt["ag"] / lt["w"] if lt["w"] >= 30 else 1.18
        base_1h = lt["hg1"] / lt["w1"] if lt["w1"] >= 30 else 0.65
        base_1a = lt["ag1"] / lt["w1"] if lt["w1"] >= 30 else 0.51
        base_lg1_hist = base_1h + base_1a
        is_2627 = season == SEASON_2627
        base_lg1_tot = (
            (lt["cur_g1"] + 40.0 * base_lg1_hist) / (lt["cur_w1"] + 40.0)
            if (is_2627 and lt["cur_w1"] > 0)
            else base_lg1_hist
        )
        lg_drift = max(0.88, min(1.15, base_lg1_tot / max(0.5, base_lg1_hist)))
        ht_share = (
            (lt["hg1"] + lt["ag1"]) / max(1.0, lt["hg"] + lt["ag"])
            if (lt["w1"] >= 30 and lt["w"] >= 30)
            else 0.438
        )

        base_ch = lt["hc"] / lt["wc"] if lt["wc"] >= 30 else 5.45
        base_ca = lt["ac"] / lt["wc"] if lt["wc"] >= 30 else 4.55
        base_lgc_hist = base_ch + base_ca
        base_lgc_tot = (
            (lt["cur_tc"] + 40.0 * base_lgc_hist) / (lt["cur_wc"] + 40.0)
            if (is_2627 and lt["cur_wc"] > 0)
            else base_lgc_hist
        )
        lg_cdrift = max(0.88, min(1.14, base_lgc_tot / max(4.0, base_lgc_hist)))

        # Injury modifiers (used only when pre-match injury count exists)
        inj_h = int((inj or {}).get("h") or 0)
        inj_a = int((inj or {}).get("a") or 0)
        net_inj = inj_a - inj_h
        inj_elo = max(-24.0, min(24.0, net_inj * 6.0))
        inj_mult_h = max(0.92, min(1.08, 1.0 + max(-4.0, min(4.0, -inj_h * 0.012 + inj_a * 0.008))))
        inj_mult_a = max(0.92, min(1.08, 1.0 + max(-4.0, min(4.0, -inj_a * 0.012 + inj_h * 0.008))))

        lam = max(0.25, min(4.2, base_h * ht["att"] * at["def"] * inj_mult_h))
        mu = max(0.25, min(4.2, base_a * at["att"] * ht["def"] * inj_mult_a))
        rho = -0.13 if is_derby else -0.10
        dc_h, dc_d, dc_a = dixon_coles_1x2(lam, mu, rho)

        home_elo_adv = 35.0 if is_derby else 55.0
        d_elo = ht["elo"] + home_elo_adv + inj_elo - at["elo"]
        el_h, el_d, el_a = elo_1x2(d_elo, 0.29 if is_derby else 0.27)

        # Baseline v2 1X2 probabilities (strictly before ML / Tier 2)
        p_h = 0.65 * dc_h + 0.35 * el_h
        p_d = 0.65 * dc_d + 0.35 * el_d
        p_a = 0.65 * dc_a + 0.35 * el_a

        vk = f"{home}|{away}"
        pk = pair_key(home, away)
        hv = h2h_venue.get(vk)
        hp = h2h_pair.get(pk)
        nv = int(hv["n"]) if hv else 0
        h2h_w_rate = (hv["hw"] / nv) if nv > 0 else 0.42
        h2h_d_rate = (hv["dr"] / nv) if nv > 0 else 0.27
        h2h_a_rate = (hv["aw"] / nv) if nv > 0 else 0.31
        if nv >= 2:
            hw = 0.06 * min(nv, 6) / 6.0
            p_h = (1.0 - hw) * p_h + hw * h2h_w_rate
            p_d = (1.0 - hw) * p_d + hw * h2h_d_rate
            p_a = (1.0 - hw) * p_a + hw * h2h_a_rate
        s1 = p_h + p_d + p_a
        base_p_h, base_p_d, base_p_a = p_h / s1, p_d / s1, p_a / s1

        # 1H signals
        h_share = (ht["g1"] + 25.0 * ht_share) / (ht["gft"] + 25.0)
        a_share = (at["g1"] + 25.0 * ht_share) / (at["gft"] + 25.0)
        match_share = 0.5 * (h_share + a_share)

        lam_ft_share = (lam + mu) * match_share * lg_drift
        lam_1h_opp = (
            base_1h * ht["att1H"] * at["def1H"] * inj_mult_h
            + base_1a * at["att1H"] * ht["def1H"] * inj_mult_a
        ) * lg_drift

        h_cur_n = ht["cur_n"] if ht["cur_season"] == season else 0
        a_cur_n = at["cur_n"] if at["cur_season"] == season else 0
        if h_cur_n > 0:
            h_eff_g1 = ht["cur_gf1"] + ht["cur_ga1"] + 0.5 * (ht["cur_hgf1"] + ht["cur_hga1"])
            h_eff_n1 = h_cur_n + 0.5 * ht["cur_hn"]
            cur_lam_h = (h_eff_g1 + 10.0 * base_lg1_tot) / (h_eff_n1 + 10.0)
        else:
            cur_lam_h = base_lg1_tot
        if a_cur_n > 0:
            a_eff_g1 = at["cur_gf1"] + at["cur_ga1"] + 0.5 * (at["cur_agf1"] + at["cur_aga1"])
            a_eff_n1 = a_cur_n + 0.5 * at["cur_an"]
            cur_lam_a = (a_eff_g1 + 10.0 * base_lg1_tot) / (a_eff_n1 + 10.0)
        else:
            cur_lam_a = base_lg1_tot
        cur_lam_1h = 0.5 * (cur_lam_h + cur_lam_a)

        # Dual-source H2H for 1H goals (local exact + deduplicated API H2H for upcoming)
        gv = hv["g1"] if hv else 0.0
        n_all = int(hp["n"]) if hp else 0
        g_all = hp["g1"] if hp else 0.0
        n_rev = max(0, n_all - nv)
        g_rev = max(0.0, g_all - gv)
        h2h_eff_n = nv * 1.2 + n_rev * 0.6
        h2h_w_g1 = gv * 1.2 + g_rev * 0.6
        if api_h2h:
            seen_d = set(h2h_dates_by_pair.get(pk) or ())
            api_rows = api_h2h.get("m") or []
            added_r = 0
            for ar in api_rows:
                if not isinstance(ar, list) or len(ar) < 4:
                    continue
                ad = str(ar[0] or "")
                if ad and ad in seen_d:
                    continue
                w_api = 0.75 if ar[1] == 1 else 0.45
                h2h_w_g1 += w_api * (float(ar[2] or 0) + float(ar[3] or 0)) * match_share
                h2h_eff_n += w_api
                added_r += 1
                if ad:
                    seen_d.add(ad)
            tot_api_n = int(api_h2h.get("n") or 0)
            obs_u = max(n_all + added_r, len(api_rows))
            if tot_api_n > obs_u and api_h2h.get("ag") is not None:
                rem_api = min(6, tot_api_n - obs_u)
                w_rem = rem_api * 0.35
                h2h_w_g1 += w_rem * float(api_h2h["ag"]) * match_share
                h2h_eff_n += w_rem

        h2h_lam_1h = (h2h_w_g1 + 8.0 * base_lg1_tot) / (h2h_eff_n + 8.0) if h2h_eff_n > 0 else base_lg1_tot
        w_h2h_1h = min(0.08, (h2h_eff_n / 6.0) * 0.08)
        lam_1h = (1.0 - w_h2h_1h) * (0.65 * lam_ft_share + 0.20 * lam_1h_opp + 0.15 * cur_lam_1h) + w_h2h_1h * h2h_lam_1h
        p_ht05_param = negbin_tail_prob(lam_1h, 1, r=12.0)
        p_ht15_param = negbin_tail_prob(lam_1h, 2, r=12.0)

        # Legacy flat 1H O0.5 baseline (matching old app.js calcFirstHalfGoalPct)
        sig_ht05 = []
        if ht["h_n"] >= 3:
            sig_ht05.append(ht["h_ht05"] / ht["h_n"])
        if at["a_n"] >= 3:
            sig_ht05.append(at["a_ht05"] / at["a_n"])
        if nv >= 2 and hv:
            sig_ht05.append(hv["ht05"] / nv)
        legacy_ht05 = (sum(sig_ht05) / len(sig_ht05)) if sig_ht05 else 0.70

        # Opponent-adjusted Corners engine
        lam_c_opp = (base_ch * ht["attC"] * at["defC"] + base_ca * at["attC"] * ht["defC"]) * lg_cdrift
        h_cn = ht["cur_cn"] if ht["cur_season"] == season else 0
        a_cn = at["cur_cn"] if at["cur_season"] == season else 0
        if h_cn > 0:
            hc_eff_g = ht["cur_cf"] + ht["cur_ca"] + 0.5 * ht["cur_chc"]
            hc_eff_n = h_cn + 0.5 * ht["cur_chn"]
            cur_lam_ch = (hc_eff_g + 8.0 * base_lgc_tot) / (hc_eff_n + 8.0)
        else:
            cur_lam_ch = base_lgc_tot
        if a_cn > 0:
            ac_eff_g = at["cur_cf"] + at["cur_ca"] + 0.5 * at["cur_cac"]
            ac_eff_n = a_cn + 0.5 * at["cur_can"]
            cur_lam_ca = (ac_eff_g + 8.0 * base_lgc_tot) / (ac_eff_n + 8.0)
        else:
            cur_lam_ca = base_lgc_tot
        cur_lam_c = 0.5 * (cur_lam_ch + cur_lam_ca)

        h_c5 = mean_last(ht["r_tc"], 5, base_lgc_tot)
        a_c5 = mean_last(at["r_tc"], 5, base_lgc_tot)
        h_c10_10 = mean_last(ht["r_c10"], 10, 0.50)
        a_c10_10 = mean_last(at["r_c10"], 10, 0.50)
        roll_c5 = 0.5 * (h_c5 + a_c5)

        nvc = int(hv["nc"]) if hv else 0
        cv = hv["tc"] if hv else 0.0
        n_allc = int(hp["nc"]) if hp else 0
        c_all = hp["tc"] if hp else 0.0
        n_revc = max(0, n_allc - nvc)
        c_revc = max(0.0, c_all - cv)
        h2h_eff_nc = nvc * 1.2 + n_revc * 0.6
        h2h_lam_c = (cv * 1.2 + c_revc * 0.6 + 8.0 * base_lgc_tot) / (h2h_eff_nc + 8.0) if h2h_eff_nc > 0 else base_lgc_tot
        w_h2h_c = min(0.08, (h2h_eff_nc / 6.0) * 0.08)
        lam_corners = (1.0 - w_h2h_c) * (0.58 * lam_c_opp + 0.27 * cur_lam_c + 0.15 * roll_c5) + w_h2h_c * h2h_lam_c
        p_c10_param = negbin_tail_prob(lam_corners, 10, r=18.0)

        # Legacy flat 10+ Corners baseline (matching old app.js calcCorners10PlusPct)
        sig_c10 = []
        if ht["h_cn"] >= 3:
            sig_c10.append(ht["h_c10"] / ht["h_cn"])
        if at["a_cn"] >= 3:
            sig_c10.append(at["a_c10"] / at["a_cn"])
        if nvc >= 2 and hv:
            sig_c10.append(hv["c10"] / nvc)
        legacy_c10 = (sum(sig_c10) / len(sig_c10)) if sig_c10 else 0.50

        # Schedule rest days & in-season standings
        cur_d = parse_date_obj(date_str)
        h_rest = float(max(2, min(21, (cur_d - ht["last_date"]).days))) if (cur_d and ht["last_date"]) else 7.0
        a_rest = float(max(2, min(21, (cur_d - at["last_date"]).days))) if (cur_d and at["last_date"]) else 7.0

        h_ppg = (ht["cur_pts"] + 4.0 * 1.38) / (h_cur_n + 4.0) if h_cur_n > 0 else 1.38
        a_ppg = (at["cur_pts"] + 4.0 * 1.38) / (a_cur_n + 4.0) if a_cur_n > 0 else 1.38
        h_gdg = (ht["cur_gf"] - ht["cur_ga"]) / (h_cur_n + 4.0) if h_cur_n > 0 else 0.0
        a_gdg = (at["cur_gf"] - at["cur_ga"]) / (a_cur_n + 4.0) if a_cur_n > 0 else 0.0
        season_prog = min(1.0, (h_cur_n + a_cur_n) / 60.0)

        # Rolling momentum features
        h_gf5 = mean_last(ht["r_gf"], 5, base_h)
        h_ga5 = mean_last(ht["r_ga"], 5, base_a)
        a_gf5 = mean_last(at["r_gf"], 5, base_a)
        a_ga5 = mean_last(at["r_ga"], 5, base_h)
        h_pts5 = mean_last(ht["r_pts"], 5, 1.38)
        a_pts5 = mean_last(at["r_pts"], 5, 1.38)
        h_pts10 = mean_last(ht["r_pts"], 10, 1.38)
        a_pts10 = mean_last(at["r_pts"], 10, 1.38)
        h_xgd5 = mean_last(ht["r_xgd"], 5, 0.0)
        a_xgd5 = mean_last(at["r_xgd"], 5, 0.0)
        h_sos_pts5 = mean_last(ht["r_sos_pts"], 5, 0.0)
        a_sos_pts5 = mean_last(at["r_sos_pts"], 5, 0.0)
        h_sos_xgd5 = mean_last(ht["r_sos_xgd"], 5, 0.0)
        a_sos_xgd5 = mean_last(at["r_sos_xgd"], 5, 0.0)
        h_v_pts5 = mean_last(ht["r_h_pts"], 5, 1.55)
        a_v_pts5 = mean_last(at["r_a_pts"], 5, 1.15)
        h_v_gd5 = mean_last(ht["r_h_gd"], 5, 0.20)
        a_v_gd5 = mean_last(at["r_a_gd"], 5, -0.20)
        h_ht5 = mean_last(ht["r_ht"], 5, base_lg1_tot)
        a_ht5 = mean_last(at["r_ht"], 5, base_lg1_tot)

        # Causal League Table Position & Season Stakes
        h_rank_pct, h_top_z, h_rel_z = get_table_context(bl, season, home)
        a_rank_pct, a_top_z, a_rel_z = get_table_context(bl, season, away)
        stakes_asym = season_prog * ((h_top_z + h_rel_z) - (a_top_z + a_rel_z))
        stakes_tight = season_prog * (
            1.0
            if ((h_rel_z > 0.5 and a_rel_z > 0.5) or (h_top_z > 0.5 and a_top_z > 0.5) or abs(h_rank_pct - a_rank_pct) <= 0.15)
            else 0.0
        )
        stalemate_ix = math.exp(-1.6 * abs(lam - mu)) * (1.0 / (1.0 + 0.45 * (lam + mu)))

        # League empirical baselines (strictly causal)
        lg_draw_r = (lt["draws"] + 30.0 * 0.27) / (lt["w"] + 30.0)
        lg_draw_cur_r = (
            (lt["cur_draws"] + 40.0 * lg_draw_r) / (lt["cur_wb"] + 40.0)
            if (is_2627 and lt["cur_wb"] > 0)
            else lg_draw_r
        )
        lg_hw_r = (lt["h_wins"] + 30.0 * 0.44) / (lt["w"] + 30.0)
        lg_ht05_r = (lt["ht05"] + 30.0 * 0.70) / (lt["w1"] + 30.0)
        lg_ht15_r = (lt["ht15"] + 30.0 * 0.35) / (lt["w1"] + 30.0)
        lg_c10_r = (lt["c10"] + 30.0 * 0.50) / (lt["wc"] + 30.0)
        lg_btts_r = (lt["btts"] + 30.0 * 0.52) / (lt["w"] + 30.0)
        lg_btts_cur_r = (
            (lt["cur_btts"] + 40.0 * lg_btts_r) / (lt["cur_wb"] + 40.0)
            if (is_2627 and lt["cur_wb"] > 0)
            else lg_btts_r
        )
        lg_o25_r = (lt["o25"] + 30.0 * 0.54) / (lt["w"] + 30.0)
        lg_o25_cur_r = (
            (lt["cur_o25"] + 40.0 * lg_o25_r) / (lt["cur_wb"] + 40.0)
            if (is_2627 and lt["cur_wb"] > 0)
            else lg_o25_r
        )

        # BTTS physics (exact Dixon-Coles), scoring/clean-sheet identity & dual-source H2H
        p_btts_param = dixon_coles_btts(lam, mu, rho)
        p_hs_prior = 1.0 - math.exp(-base_h)
        p_as_prior = 1.0 - math.exp(-base_a)
        h_btts5 = mean_last(ht["r_btts"], 5, lg_btts_r)
        a_btts5 = mean_last(at["r_btts"], 5, lg_btts_r)
        h_btts10 = mean_last(ht["r_btts"], 10, lg_btts_r)
        a_btts10 = mean_last(at["r_btts"], 10, lg_btts_r)
        h_sc10 = mean_last(ht["r_sc"], 10, p_hs_prior)
        h_cc10 = mean_last(ht["r_cc"], 10, p_as_prior)
        a_sc10 = mean_last(at["r_sc"], 10, p_as_prior)
        a_cc10 = mean_last(at["r_cc"], 10, p_hs_prior)
        h_obsf5 = mean_last(ht["r_obs_f"], 5, base_h)
        h_obsa5 = mean_last(ht["r_obs_a"], 5, base_a)
        a_obsf5 = mean_last(at["r_obs_f"], 5, base_a)
        a_obsa5 = mean_last(at["r_obs_a"], 5, base_h)

        h_chn_b = ht["cur_hn"] if ht["cur_season"] == season else 0
        a_can_b = at["cur_an"] if at["cur_season"] == season else 0
        h_sc_home = (ht["cur_h_sc"] + 6.0 * p_hs_prior) / (h_chn_b + 6.0) if h_chn_b > 0 else p_hs_prior
        h_cc_home = (ht["cur_h_cc"] + 6.0 * p_as_prior) / (h_chn_b + 6.0) if h_chn_b > 0 else p_as_prior
        a_sc_away = (at["cur_a_sc"] + 6.0 * p_as_prior) / (a_can_b + 6.0) if a_can_b > 0 else p_as_prior
        a_cc_away = (at["cur_a_cc"] + 6.0 * p_hs_prior) / (a_can_b + 6.0) if a_can_b > 0 else p_hs_prior
        h_btts_venue = (ht["cur_h_btts"] + 6.0 * lg_btts_r) / (h_chn_b + 6.0) if h_chn_b > 0 else lg_btts_r
        a_btts_venue = (at["cur_a_btts"] + 6.0 * lg_btts_r) / (a_can_b + 6.0) if a_can_b > 0 else lg_btts_r

        bv = hv["btts"] if hv else 0.0
        b_all = hp["btts"] if hp else 0.0
        b_rev = max(0.0, b_all - bv)
        h2h_b_eff_n = nv * 1.2 + n_rev * 0.6
        h2h_b_hits = bv * 1.2 + b_rev * 0.6
        if api_h2h:
            seen_db = set(h2h_dates_by_pair.get(pk) or ())
            for ar in (api_h2h.get("m") or []):
                if not isinstance(ar, list) or len(ar) < 4:
                    continue
                ad = str(ar[0] or "")
                if ad and ad in seen_db:
                    continue
                w_api = 0.75 if ar[1] == 1 else 0.45
                if float(ar[2] or 0) >= 1.0 and float(ar[3] or 0) >= 1.0:
                    h2h_b_hits += w_api
                h2h_b_eff_n += w_api
                if ad:
                    seen_db.add(ad)
        h2h_btts_r = (h2h_b_hits + 8.0 * lg_btts_r) / (h2h_b_eff_n + 8.0) if h2h_b_eff_n > 0 else lg_btts_r

        sig_btts = []
        if ht["h_n"] >= 3:
            sig_btts.append(ht["h_btts"] / ht["h_n"])
        if at["a_n"] >= 3:
            sig_btts.append(at["a_btts"] / at["a_n"])
        if nv >= 2 and hv:
            sig_btts.append(hv["btts"] / nv)
        legacy_btts = (sum(sig_btts) / len(sig_btts)) if sig_btts else lg_btts_r

        x_btts_vec = build_btts_feature_vec(
            lam=lam, mu=mu, p_btts_dc=p_btts_param,
            h_att_eff=ht["att"], h_def=ht["def"], a_att_eff=at["att"], a_def=at["def"],
            h_btts5=h_btts5, a_btts5=a_btts5, h_btts10=h_btts10, a_btts10=a_btts10,
            h_sc10=h_sc10, h_cc10=h_cc10, a_sc10=a_sc10, a_cc10=a_cc10,
            h_sc_home=h_sc_home, h_cc_home=h_cc_home, a_sc_away=a_sc_away, a_cc_away=a_cc_away,
            h_btts_venue=h_btts_venue, a_btts_venue=a_btts_venue,
            h_obsf5=h_obsf5, h_obsa5=h_obsa5, a_obsf5=a_obsf5, a_obsa5=a_obsa5,
            h_gf5=h_gf5, h_ga5=h_ga5, a_gf5=a_gf5, a_ga5=a_ga5,
            lam_1h=lam_1h, lg_btts_r=lg_btts_r, lg_btts_cur_r=lg_btts_cur_r,
            h2h_btts_r=h2h_btts_r, d_elo=d_elo, dc_d=dc_d,
            season_prog=season_prog, is_derby=is_derby, min_rest=min(h_rest, a_rest),
        )

        r_d10_h = list(ht["r_draw"])[-10:]
        r_d10_a = list(at["r_draw"])[-10:]
        h_draw10 = (sum(r_d10_h) + 8.0 * lg_draw_r) / (len(r_d10_h) + 8.0)
        a_draw10 = (sum(r_d10_a) + 8.0 * lg_draw_r) / (len(r_d10_a) + 8.0)
        h_draw_venue = (ht["cur_h_draw"] + 10.0 * lg_draw_r) / (h_chn_b + 10.0) if h_chn_b > 0 else lg_draw_r
        a_draw_venue = (at["cur_a_draw"] + 10.0 * lg_draw_r) / (a_can_b + 10.0) if a_can_b > 0 else lg_draw_r
        h2h_d_shrunk = ((hv["dr"] if hv else 0.0) + 8.0 * lg_draw_r) / (nv + 8.0)
        x_draw_vec = build_draw_feature_vec(
            base_p_d=base_p_d, dc_d=dc_d, el_d=el_d,
            lam=lam, mu=mu, d_elo=d_elo,
            p_btts_param=p_btts_param, lam_1h=lam_1h,
            h_draw10=h_draw10, a_draw10=a_draw10,
            h_draw_venue=h_draw_venue, a_draw_venue=a_draw_venue,
            h_gf5=h_gf5, h_ga5=h_ga5, a_gf5=a_gf5, a_ga5=a_ga5,
            h_sos_pts5=h_sos_pts5, a_sos_pts5=a_sos_pts5,
            h_rank_pct=h_rank_pct, a_rank_pct=a_rank_pct,
            stakes_tight=stakes_tight,
            lg_draw_r=lg_draw_r, lg_draw_cur_r=lg_draw_cur_r,
            h2h_d_shrunk=h2h_d_shrunk,
            season_prog=season_prog, is_derby=is_derby,
            min_rest=min(h_rest, a_rest), rest_diff_abs=abs(h_rest - a_rest),
        )

        style_vec = build_style_vec(ht, at)
        p_o25_param = dixon_coles_o25(lam, mu, rho)
        h_o25_5 = mean_last(ht["r_o25"], 5, lg_o25_r)
        a_o25_5 = mean_last(at["r_o25"], 5, lg_o25_r)
        h_o25_10 = mean_last(ht["r_o25"], 10, lg_o25_r)
        a_o25_10 = mean_last(at["r_o25"], 10, lg_o25_r)
        h_o25_venue = (ht["cur_h_o25"] + 6.0 * lg_o25_r) / (h_chn_b + 6.0) if h_chn_b > 0 else lg_o25_r
        a_o25_venue = (at["cur_a_o25"] + 6.0 * lg_o25_r) / (a_can_b + 6.0) if a_can_b > 0 else lg_o25_r
        ov25 = hv.get("o25", 0.0) if hv else 0.0
        o25_all = hp.get("o25", 0.0) if hp else 0.0
        o25_rev = max(0.0, o25_all - ov25)
        h2h_o_eff_n = nv * 1.2 + n_rev * 0.6
        h2h_o_hits = ov25 * 1.2 + o25_rev * 0.6
        if api_h2h:
            seen_db_o = set(h2h_dates_by_pair.get(pk) or ())
            for ar in (api_h2h.get("m") or []):
                if not isinstance(ar, list) or len(ar) < 4:
                    continue
                ad = str(ar[0] or "")
                if ad and ad in seen_db_o:
                    continue
                w_api = 0.75 if ar[1] == 1 else 0.45
                if (float(ar[2] or 0) + float(ar[3] or 0)) >= 3.0:
                    h2h_o_hits += w_api
                h2h_o_eff_n += w_api
                if ad:
                    seen_db_o.add(ad)
        h2h_o25_r = (h2h_o_hits + 8.0 * lg_o25_r) / (h2h_o_eff_n + 8.0) if h2h_o_eff_n > 0 else lg_o25_r
        x_o25_vec = build_o25_feature_vec(
            lam=lam, mu=mu, p_o25_dc=p_o25_param, p_btts_dc=p_btts_param, lam_1h=lam_1h,
            h_att_eff=ht["att"], h_def=ht["def"], a_att_eff=at["att"], a_def=at["def"],
            h_o25_5=h_o25_5, a_o25_5=a_o25_5, h_o25_10=h_o25_10, a_o25_10=a_o25_10,
            h_o25_venue=h_o25_venue, a_o25_venue=a_o25_venue,
            h_obsf5=h_obsf5, h_obsa5=h_obsa5, a_obsf5=a_obsf5, a_obsa5=a_obsa5,
            h_gf5=h_gf5, h_ga5=h_ga5, a_gf5=a_gf5, a_ga5=a_ga5,
            lg_o25_r=lg_o25_r, lg_o25_cur_r=lg_o25_cur_r, h2h_o25_r=h2h_o25_r,
            d_elo=d_elo, dc_d=dc_d, season_prog=season_prog,
            is_derby=is_derby, min_rest=min(h_rest, a_rest), style_vec=style_vec,
        )
        return {
            "bl": bl,
            "season": season,
            "date": date_str,
            "date_int": date_key_int(date_str),
            "home": home,
            "away": away,
            "is_derby": 1.0 if is_derby else 0.0,
            # Core physics & baseline predictions
            "lam": lam,
            "mu": mu,
            "d_elo": d_elo,
            "dc_h": dc_h,
            "dc_d": dc_d,
            "dc_a": dc_a,
            "el_h": el_h,
            "el_d": el_d,
            "el_a": el_a,
            "base_p_h": base_p_h,
            "base_p_d": base_p_d,
            "base_p_a": base_p_a,
            "h2h_len": float(nv),
            "h2h_w_rate": h2h_w_rate,
            "h2h_d_rate": h2h_d_rate,
            "h2h_a_rate": h2h_a_rate,
            # 1H physics & baselines
            "lam_1h": lam_1h,
            "lam_ft_share": lam_ft_share,
            "lam_1h_opp": lam_1h_opp,
            "cur_lam_1h": cur_lam_1h,
            "h2h_lam_1h": h2h_lam_1h,
            "p_ht05_param": p_ht05_param,
            "p_ht15_param": p_ht15_param,
            "legacy_ht05": legacy_ht05,
            # Corner physics & baselines
            "lam_corners": lam_corners,
            "lam_c_opp": lam_c_opp,
            "cur_lam_c": cur_lam_c,
            "roll_c5": roll_c5,
            "h2h_lam_c": h2h_lam_c,
            "p_c10_param": p_c10_param,
            "legacy_c10": legacy_c10,
            # BTTS & Draw physics & baselines
            "p_btts_param": p_btts_param,
            "p_o25_param": p_o25_param,
            "legacy_btts": legacy_btts,
            "p_draw_param": base_p_d,
            "h_rank_pct": h_rank_pct,
            "a_rank_pct": a_rank_pct,
            "h_sos_pts5": h_sos_pts5,
            "a_sos_pts5": a_sos_pts5,
            # Strictly odds-free feature vectors per market
            "x_1x2": [
                lam, mu, lam - mu, lam + mu, d_elo / 100.0,
                dc_h, dc_d, dc_a, el_h, el_d, el_a,
                ht["att"] - at["att"], at["def"] - ht["def"],
                h_pts5 - a_pts5, h_pts10 - a_pts10,
                h_gf5 - a_gf5, a_ga5 - h_ga5, h_xgd5 - a_xgd5,
                h_ppg - a_ppg, h_gdg - a_gdg,
                h_rest - a_rest, min(h_rest, a_rest),
                season_prog, 1.0 if is_derby else 0.0,
                lg_hw_r, lg_draw_r,
                (h2h_w_rate - h2h_a_rate) * min(nv, 6) / 6.0,
                h_rank_pct - a_rank_pct, stakes_asym, stakes_tight,
                h_sos_pts5 - a_sos_pts5, h_sos_xgd5 - a_sos_xgd5,
                h_v_pts5 - a_v_pts5, h_v_gd5 - a_v_gd5,
                stalemate_ix,
                *style_vec,
            ],
            "x_ht": [
                lam_1h, lam_ft_share, lam_1h_opp, cur_lam_1h, h2h_lam_1h,
                lam + mu, abs(lam - mu), match_share, h_share, a_share,
                ht["att1H"] + at["att1H"], ht["def1H"] + at["def1H"],
                h_ht5, a_ht5, h_gf5 + a_gf5, h_ga5 + a_ga5,
                abs(d_elo) / 100.0, lg_drift, base_lg1_tot,
                lg_ht05_r, lg_ht15_r,
                p_ht05_param, p_ht15_param,
                season_prog, 1.0 if is_derby else 0.0,
                min(h_rest, a_rest),
            ],
            "x_c10": [
                lam_corners, lam_c_opp, cur_lam_c, roll_c5, h2h_lam_c,
                base_lgc_tot, lg_cdrift, lg_c10_r, p_c10_param,
                ht["attC"], ht["defC"], at["attC"], at["defC"],
                h_c5, a_c5, h_c10_10, a_c10_10,
                lam + mu, abs(lam - mu), lam - mu, abs(d_elo) / 100.0,
                h_gf5 + a_gf5, h_ga5 + a_ga5,
                season_prog, 1.0 if is_derby else 0.0,
                h_rest - a_rest,
            ],
            "x_btts": x_btts_vec,
            "x_o25": x_o25_vec,
            "x_draw": [*x_draw_vec, *style_vec[:2], style_vec[3]],
        }

    samples: list[dict[str, Any]] = []
    LR = 0.05
    LR_1H = 0.045
    LR_C = 0.045
    ELO_K = 20.0
    ELO_XG_W = 0.45

    for dk, _, m in rows:
        lg_name = leagues_list[m[14]] if m[14] < len(leagues_list) else ""
        bl = base_league(lg_name)
        season = lg_name[-5:] if len(lg_name) >= 5 else ""
        is_2627 = SEASON_2627 in lg_name
        home = teams_list[m[1]]
        away = teams_list[m[2]]
        fthg = int(m[3] or 0)
        ftag = int(m[4] or 0)
        ftr = m[5]
        hthg = int(m[6] or 0)
        htag = int(m[7] or 0)
        ht_tot = hthg + htag
        hc = int(m[8] or 0)
        ac = int(m[9] or 0)
        tc = hc + ac
        match_key = f"{lg_name}|{m[0]}|{home}|{away}" if is_2627 else ""
        meta = bsd_meta.get(match_key) if match_key else None
        has_corners = (tc > 0) or (bool(meta) and not meta.get("no_cnr"))
        c10 = 1 if (has_corners and (m[13] == 1 or tc >= 10)) else 0

        ht = ensure_t(home)
        at = ensure_t(away)
        lt = ensure_l(bl)
        reset_season_if_needed(ht, season)
        reset_season_if_needed(at, season)

        is_derby = bool(meta and meta.get("derby"))
        # Optional pre-match injuries from ledger (if graded match had pre-match snapshot)
        led_ev = ledger_events.get(str(meta.get("id"))) if (meta and meta.get("id") is not None) else None
        pre_inj = led_ev.get("inj") if isinstance(led_ev, dict) else None

        # Extract strictly pre-match features BEFORE updating any state
        sample = build_sample(bl, season, m[0], home, away, is_derby, inj=pre_inj, api_h2h=None)
        sample["match_key"] = match_key
        sample["is_2627"] = is_2627
        is_btts = 1 if (fthg >= 1 and ftag >= 1) else 0
        is_o25 = 1 if (fthg + ftag) >= 3 else 0
        sample["y_1x2"] = 0 if ftr == "H" else (1 if ftr == "D" else 2)
        sample["y_draw"] = 1 if ftr == "D" else 0
        sample["y_ht05"] = 1 if ht_tot >= 1 else 0
        sample["y_ht15"] = 1 if ht_tot >= 2 else 0
        sample["y_c10"] = c10
        sample["y_btts"] = is_btts
        sample["y_o25"] = is_o25
        sample["has_corners"] = has_corners
        sample["weight"] = season_recency_weight(season)
        sample["fthg"] = fthg
        sample["ftag"] = ftag
        sample["ht_tot"] = ht_tot
        sample["tc"] = tc
        samples.append(sample)

        # ── Post-Match Chronological State Updates ────────────────
        base_h = lt["hg"] / lt["w"] if lt["w"] >= 30 else 1.48
        base_a = lt["ag"] / lt["w"] if lt["w"] >= 30 else 1.18
        base_1h = lt["hg1"] / lt["w1"] if lt["w1"] >= 30 else 0.65
        base_1a = lt["ag1"] / lt["w1"] if lt["w1"] >= 30 else 0.51
        ht_share = (
            (lt["hg1"] + lt["ag1"]) / max(1.0, lt["hg"] + lt["ag"])
            if (lt["w1"] >= 30 and lt["w"] >= 30)
            else 0.438
        )
        base_ch = lt["hc"] / lt["wc"] if lt["wc"] >= 30 else 5.45
        base_ca = lt["ac"] / lt["wc"] if lt["wc"] >= 30 else 4.55

        has_xg = bool(meta and meta.get("hxg") is not None and meta.get("axg") is not None)
        obs_h = float(fthg)
        obs_a = float(ftag)
        if has_xg:
            has_xgot = meta.get("hxgot") is not None and meta.get("axgot") is not None
            has_sot = meta.get("hsot") is not None and meta.get("asot") is not None
            if has_xgot or has_sot:
                qh = float(meta["hxgot"]) if has_xgot else min(5.0, 0.09 * float(meta["hsot"]) + 0.32 * float(meta.get("hbc") or 0))
                qa = float(meta["axgot"]) if has_xgot else min(5.0, 0.09 * float(meta["asot"]) + 0.32 * float(meta.get("abc") or 0))
                obs_h = 0.55 * float(meta["hxg"]) + 0.15 * qh + 0.30 * fthg
                obs_a = 0.55 * float(meta["axg"]) + 0.15 * qa + 0.30 * ftag
            else:
                obs_h = 0.70 * float(meta["hxg"]) + 0.30 * fthg
                obs_a = 0.70 * float(meta["axg"]) + 0.30 * ftag
        elif meta and meta.get("hsot") is not None and meta.get("asot") is not None:
            qh = min(5.0, 0.09 * float(meta["hsot"]) + 0.32 * float(meta.get("hbc") or 0))
            qa = min(5.0, 0.09 * float(meta["asot"]) + 0.32 * float(meta.get("abc") or 0))
            obs_h = 0.30 * qh + 0.70 * fthg
            obs_a = 0.30 * qa + 0.70 * ftag

        exp_h = max(0.25, base_h * ht["att"] * at["def"])
        exp_a = max(0.25, base_a * at["att"] * ht["def"])
        err_h = max(-2.5, min(2.5, obs_h - exp_h))
        err_a = max(-2.5, min(2.5, obs_a - exp_a))
        ht["att"] = max(0.45, min(2.1, ht["att"] * math.exp((LR * err_h) / max(0.8, exp_h))))
        at["def"] = max(0.45, min(2.1, at["def"] * math.exp((LR * err_h) / max(0.8, exp_h))))
        at["att"] = max(0.45, min(2.1, at["att"] * math.exp((LR * err_a) / max(0.8, exp_a))))
        ht["def"] = max(0.45, min(2.1, ht["def"] * math.exp((LR * err_a) / max(0.8, exp_a))))

        obs_1h = 0.60 * hthg + 0.40 * (float(meta["hxg"]) * ht_share) if has_xg else float(hthg)
        obs_1a = 0.60 * htag + 0.40 * (float(meta["axg"]) * ht_share) if has_xg else float(htag)
        exp_1h = max(0.15, base_1h * ht["att1H"] * at["def1H"])
        exp_1a = max(0.15, base_1a * at["att1H"] * ht["def1H"])
        err_1h = max(-1.8, min(1.8, obs_1h - exp_1h))
        err_1a = max(-1.8, min(1.8, obs_1a - exp_1a))
        ht["att1H"] = max(0.5, min(1.9, ht["att1H"] * math.exp((LR_1H * err_1h) / max(0.6, exp_1h))))
        at["def1H"] = max(0.5, min(1.9, at["def1H"] * math.exp((LR_1H * err_1h) / max(0.6, exp_1h))))
        at["att1H"] = max(0.5, min(1.9, at["att1H"] * math.exp((LR_1H * err_1a) / max(0.6, exp_1a))))
        ht["def1H"] = max(0.5, min(1.9, ht["def1H"] * math.exp((LR_1H * err_1a) / max(0.6, exp_1a))))

        if has_corners:
            exp_ch = max(1.5, base_ch * ht["attC"] * at["defC"])
            exp_ca = max(1.5, base_ca * at["attC"] * ht["defC"])
            err_ch = max(-5.0, min(5.0, hc - exp_ch))
            err_ca = max(-5.0, min(5.0, ac - exp_ca))
            ht["attC"] = max(0.55, min(1.75, ht["attC"] * math.exp((LR_C * err_ch) / max(3.5, exp_ch))))
            at["defC"] = max(0.55, min(1.75, at["defC"] * math.exp((LR_C * err_ch) / max(3.5, exp_ch))))
            at["attC"] = max(0.55, min(1.75, at["attC"] * math.exp((LR_C * err_ca) / max(3.5, exp_ca))))
            ht["defC"] = max(0.55, min(1.75, ht["defC"] * math.exp((LR_C * err_ca) / max(3.5, exp_ca))))

        d_elo_u = ht["elo"] + (35.0 if is_derby else 55.0) - at["elo"]
        e_score = 1.0 / (1.0 + 10.0 ** (-d_elo_u / 400.0))
        ed_u = (0.29 if is_derby else 0.27) * math.exp(-((d_elo_u / 320.0) ** 2))
        exp_pts_h = 3.0 * e_score * (1.0 - ed_u) + 1.0 * ed_u
        exp_pts_a = 3.0 * (1.0 - e_score) * (1.0 - ed_u) + 1.0 * ed_u
        act_res = 1.0 if ftr == "H" else (0.5 if ftr == "D" else 0.0)
        perf = act_res
        if has_xg:
            xg_s = 1.0 / (1.0 + math.exp(-(float(meta["hxg"]) - float(meta["axg"])) * 1.1))
            perf = (1.0 - ELO_XG_W) * act_res + ELO_XG_W * xg_s
        margin = math.log(abs(fthg - ftag) + 1.0) * 0.4 + 1.0
        delta = ELO_K * margin * (perf - e_score)
        ht["elo"] += delta
        at["elo"] -= delta

        # Update team accumulators
        ht["g1"] += ht_tot
        ht["gft"] += fthg + ftag
        at["g1"] += ht_tot
        at["gft"] += fthg + ftag
        ht["n"] += 1
        at["n"] += 1
        cur_d = parse_date_obj(m[0])
        if cur_d:
            ht["last_date"] = cur_d
            at["last_date"] = cur_d

        h_pts = 3 if ftr == "H" else (1 if ftr == "D" else 0)
        a_pts = 3 if ftr == "A" else (1 if ftr == "D" else 0)
        ht["cur_n"] += 1
        ht["cur_pts"] += h_pts
        ht["cur_gf"] += fthg
        ht["cur_ga"] += ftag
        ht["cur_gf1"] += hthg
        ht["cur_ga1"] += htag
        ht["cur_hn"] += 1
        ht["cur_hgf1"] += hthg
        ht["cur_hga1"] += htag
        if is_btts:
            ht["cur_h_btts"] += 1
        if is_o25:
            ht["cur_h_o25"] += 1
        if ftr == "D":
            ht["cur_h_draw"] += 1
        if fthg >= 1:
            ht["cur_h_sc"] += 1
        if ftag >= 1:
            ht["cur_h_cc"] += 1

        at["cur_n"] += 1
        at["cur_pts"] += a_pts
        at["cur_gf"] += ftag
        at["cur_ga"] += fthg
        at["cur_gf1"] += htag
        at["cur_ga1"] += hthg
        at["cur_an"] += 1
        at["cur_agf1"] += htag
        at["cur_aga1"] += hthg
        if is_btts:
            at["cur_a_btts"] += 1
        if is_o25:
            at["cur_a_o25"] += 1
        if ftr == "D":
            at["cur_a_draw"] += 1
        if ftag >= 1:
            at["cur_a_sc"] += 1
        if fthg >= 1:
            at["cur_a_cc"] += 1

        # Update causal season standings table
        if bl and season:
            st_tbl = league_tables.setdefault((bl, season), {})
            h_row = st_tbl.setdefault(home, [0, 0, 0, 0])
            h_row[0] += h_pts
            h_row[1] += fthg - ftag
            h_row[2] += fthg
            h_row[3] += 1
            a_row = st_tbl.setdefault(away, [0, 0, 0, 0])
            a_row[0] += a_pts
            a_row[1] += ftag - fthg
            a_row[2] += ftag
            a_row[3] += 1

        is_draw_int = 1 if ftr == "D" else 0
        ht["r_gf"].append(fthg)
        ht["r_ga"].append(ftag)
        ht["r_obs_f"].append(obs_h)
        ht["r_obs_a"].append(obs_a)
        ht["r_btts"].append(is_btts)
        ht["r_o25"].append(is_o25)
        ht["r_draw"].append(is_draw_int)
        ht["r_sc"].append(1 if fthg >= 1 else 0)
        ht["r_cc"].append(1 if ftag >= 1 else 0)
        ht["r_pts"].append(h_pts)
        ht["r_xgd"].append(obs_h - obs_a)
        ht["r_sos_pts"].append(h_pts - exp_pts_h)
        ht["r_sos_xgd"].append((obs_h - exp_h) - (obs_a - exp_a))
        ht["r_h_pts"].append(h_pts)
        ht["r_h_gd"].append(fthg - ftag)
        ht["r_ht"].append(ht_tot)

        at["r_gf"].append(ftag)
        at["r_ga"].append(fthg)
        at["r_obs_f"].append(obs_a)
        at["r_obs_a"].append(obs_h)
        at["r_btts"].append(is_btts)
        at["r_o25"].append(is_o25)
        at["r_draw"].append(is_draw_int)
        at["r_sc"].append(1 if ftag >= 1 else 0)
        at["r_cc"].append(1 if fthg >= 1 else 0)
        at["r_pts"].append(a_pts)
        at["r_xgd"].append(obs_a - obs_h)
        at["r_sos_pts"].append(a_pts - exp_pts_a)
        at["r_sos_xgd"].append((obs_a - exp_a) - (obs_h - exp_h))
        at["r_a_pts"].append(a_pts)
        at["r_a_gd"].append(ftag - fthg)
        at["r_ht"].append(ht_tot)

        for st_side, st_team, st_corners in (("h", ht, hc), ("a", at, ac)):
            for st_key, st_val in style_update_values(meta, st_side, st_corners).items():
                st_team[f"r_{st_key}"].append(st_val)

        ht["h_n"] += 1
        at["a_n"] += 1
        if ht_tot > 0:
            ht["h_ht05"] += 1
            at["a_ht05"] += 1
        if is_btts:
            ht["h_btts"] += 1
            at["a_btts"] += 1
        if has_corners:
            ht["h_cn"] += 1
            at["a_cn"] += 1
            if c10:
                ht["h_c10"] += 1
                at["a_c10"] += 1

        if has_corners:
            ht["cur_cn"] += 1
            ht["cur_cf"] += hc
            ht["cur_ca"] += ac
            ht["cur_chn"] += 1
            ht["cur_chc"] += tc
            at["cur_cn"] += 1
            at["cur_cf"] += ac
            at["cur_ca"] += hc
            at["cur_can"] += 1
            at["cur_cac"] += tc
            ht["r_tc"].append(tc)
            ht["r_c10"].append(c10)
            at["r_tc"].append(tc)
            at["r_c10"].append(c10)

        # League accumulators
        lt["w"] += 1
        lt["hg"] += fthg
        lt["ag"] += ftag
        if ftr == "H":
            lt["h_wins"] += 1
        elif ftr == "D":
            lt["draws"] += 1
        else:
            lt["a_wins"] += 1
        if is_btts:
            lt["btts"] += 1
        if is_o25:
            lt["o25"] += 1
        if is_2627:
            lt["cur_wb"] += 1
            if is_btts:
                lt["cur_btts"] += 1
            if is_o25:
                lt["cur_o25"] += 1
            if ftr == "D":
                lt["cur_draws"] += 1
        lt["w1"] += 1
        lt["hg1"] += hthg
        lt["ag1"] += htag
        if ht_tot >= 1:
            lt["ht05"] += 1
        if ht_tot >= 2:
            lt["ht15"] += 1
        if is_2627:
            lt["cur_w1"] += 1
            lt["cur_g1"] += ht_tot
        if has_corners:
            lt["wc"] += 1
            lt["hc"] += hc
            lt["ac"] += ac
            if c10:
                lt["c10"] += 1
            if is_2627:
                lt["cur_wc"] += 1
                lt["cur_tc"] += tc

        # H2H accumulators
        vk = f"{home}|{away}"
        pk = pair_key(home, away)
        hv = h2h_venue.setdefault(vk, {"n": 0.0, "hw": 0.0, "dr": 0.0, "aw": 0.0, "g1": 0.0, "ht05": 0.0, "btts": 0.0, "o25": 0.0, "nc": 0.0, "tc": 0.0, "c10": 0.0})
        hv["n"] += 1.0
        if ftr == "H":
            hv["hw"] += 1.0
        elif ftr == "D":
            hv["dr"] += 1.0
        else:
            hv["aw"] += 1.0
        hv["g1"] += ht_tot
        if ht_tot >= 1:
            hv["ht05"] += 1.0
        if is_btts:
            hv["btts"] += 1.0
        if is_o25:
            hv["o25"] = hv.get("o25", 0.0) + 1.0
        if has_corners:
            hv["nc"] += 1.0
            hv["tc"] += tc
            if c10:
                hv["c10"] += 1.0

        hp = h2h_pair.setdefault(pk, {"n": 0.0, "g1": 0.0, "btts": 0.0, "o25": 0.0, "nc": 0.0, "tc": 0.0})
        hp["n"] += 1.0
        hp["g1"] += ht_tot
        if is_btts:
            hp["btts"] += 1.0
        if is_o25:
            hp["o25"] = hp.get("o25", 0.0) + 1.0
        if has_corners:
            hp["nc"] += 1.0
            hp["tc"] += tc
        if m[0]:
            h2h_dates_by_pair.setdefault(pk, set()).add(str(m[0]))

    # Extract features for upcoming fixtures using full up-to-today team/league state
    upcoming_samples: list[dict[str, Any]] = []
    for fix in fixtures:
        bl = base_league(fix.get("league") or "")
        home = str(fix.get("home") or "")
        away = str(fix.get("away") or "")
        date_str = str(fix.get("date") or "")
        if not bl or not home or not away:
            continue
        sample = build_sample(
            bl,
            SEASON_2627,
            date_str,
            home,
            away,
            bool(fix.get("derby")),
            inj=fix.get("inj"),
            api_h2h=fix.get("api_h2h"),
        )
        sample["fix_key"] = f"{date_str}|{home}|{away}"
        upcoming_samples.append(sample)

    state_ctx = {
        "teams": teams,
        "leagues": leagues,
        "league_tables": league_tables,
        "h2h_venue": h2h_venue,
        "h2h_pair": h2h_pair,
        "h2h_dates_by_pair": h2h_dates_by_pair,
    }
    return samples, upcoming_samples, state_ctx


# ── Cup-Aware Cross-Tier Bridge & Underdog Upset Safeguard ────────

def cup_tier_elo(tier: int) -> float:
    """Strictly odds-free cross-tier Elo offset relative to domestic Tier 1."""
    table = {1: 0.0, 2: -110.0, 3: -210.0, 4: -310.0, 5: -365.0, 6: -410.0}
    if tier in table:
        return table[tier]
    return max(-460.0, -410.0 - 40.0 * (tier - 6))


def _et_or_pen_winner(rec: dict[str, Any]) -> str | None:
    """Determine tie-breaker winner ('H' or 'A') when 90m score is level."""
    pen = rec.get("pen")
    if isinstance(pen, dict) and pen.get("h") is not None and pen.get("a") is not None:
        if int(pen["h"]) > int(pen["a"]):
            return "H"
        if int(pen["a"]) > int(pen["h"]):
            return "A"
    et = rec.get("et")
    if isinstance(et, dict) and et.get("h") is not None and et.get("a") is not None:
        if int(et["h"]) > int(et["a"]):
            return "H"
        if int(et["a"]) > int(et["h"]):
            return "A"
    return None


def compute_cup_form_map(
    cup_results: list[dict[str, Any]],
    before_date_int: int | None = None,
) -> dict[str, dict[str, Any]]:
    """Build strictly causal 26/27 cup form & giant-killer map from completed cup rounds."""
    form: dict[str, dict[str, Any]] = {}

    def _ensure(t: str) -> dict[str, Any]:
        st = form.get(t)
        if st is None:
            st = {
                "n": 0,
                "w90": 0,
                "d90": 0,
                "l90": 0,
                "gf": 0,
                "ga": 0,
                "ht_g": 0,
                "shock_pts": 0.0,
                "giant_killer": False,
                "shock_note": "",
                "last_note": "",
            }
            form[t] = st
        return st

    ordered = sorted(cup_results, key=lambda r: (date_key_int(r.get("date") or ""), int(r.get("event_id") or 0)))
    for r in ordered:
        dk = date_key_int(r.get("date") or "")
        if before_date_int is not None and dk >= before_date_int:
            continue
        h = str(r.get("home") or "")
        a = str(r.get("away") or "")
        if not h or not a:
            continue
        fthg = int(r.get("fthg") or 0)
        ftag = int(r.get("ftag") or 0)
        ht_tot = int(r.get("hthg") or 0) + int(r.get("htag") or 0)
        htier = int(r.get("home_tier") or 4)
        atier = int(r.get("away_tier") or 4)
        tb_win = _et_or_pen_winner(r) if fthg == ftag else None

        hs = _ensure(h)
        as_ = _ensure(a)
        hs["n"] += 1
        as_["n"] += 1
        hs["gf"] += fthg
        hs["ga"] += ftag
        as_["gf"] += ftag
        as_["ga"] += fthg
        hs["ht_g"] += ht_tot
        as_["ht_g"] += ht_tot

        suffix = ""
        if r.get("pen"):
            suffix = f" (Pen {r['pen'].get('h')}-{r['pen'].get('a')})"
        elif r.get("et"):
            suffix = f" (ET {r['et'].get('h')}-{r['et'].get('a')})"
        hs["last_note"] = f"{fthg}-{ftag} vs {a}{suffix}"
        as_["last_note"] = f"{ftag}-{fthg} @ {h}{suffix}"

        if fthg > ftag:
            hs["w90"] += 1
            as_["l90"] += 1
            if htier > atier:
                hs["shock_pts"] += 1.0
                hs["giant_killer"] = True
                hs["shock_note"] = f"Beat {a} {fthg}-{ftag}"
        elif ftag > fthg:
            as_["w90"] += 1
            hs["l90"] += 1
            if atier > htier:
                as_["shock_pts"] += 1.0
                as_["giant_killer"] = True
                as_["shock_note"] = f"Beat {h} {ftag}-{fthg}"
        else:
            hs["d90"] += 1
            as_["d90"] += 1
            if htier > atier:
                if tb_win == "H":
                    hs["shock_pts"] += 0.85
                    hs["giant_killer"] = True
                    hs["shock_note"] = f"Knocked out {a} ({fthg}-{ftag}{suffix})"
                else:
                    hs["shock_pts"] += 0.45
            elif atier > htier:
                if tb_win == "A":
                    as_["shock_pts"] += 0.85
                    as_["giant_killer"] = True
                    as_["shock_note"] = f"Knocked out {h} ({ftag}-{fthg}{suffix})"
                else:
                    as_["shock_pts"] += 0.45
    return form


def build_cup_sample(
    fix: dict[str, Any],
    state_ctx: dict[str, Any],
    cup_form_map: dict[str, dict[str, Any]],
    comp_meta: dict[str, Any],
    apply_safeguard: bool = True,
) -> dict[str, Any]:
    """Build strictly odds-free cup feature sample with cross-tier bridge & upset safeguard."""
    teams = state_ctx["teams"]
    leagues = state_ctx["leagues"]
    league_tables = state_ctx.get("league_tables") or {}
    h2h_venue = state_ctx["h2h_venue"]
    h2h_pair = state_ctx["h2h_pair"]
    h2h_dates_by_pair = state_ctx["h2h_dates_by_pair"]

    def _cup_table_ctx(bl_name: str, team_name: str) -> tuple[float, float, float]:
        tbl = league_tables.get((bl_name, SEASON_2627))
        if not tbl or team_name not in tbl or tbl[team_name][3] <= 0 or len(tbl) < 4:
            return 0.50, 0.0, 0.0
        ranked = sorted(tbl.items(), key=lambda kv: (-kv[1][0], -kv[1][1], -kv[1][2], kv[0]))
        n_t = len(ranked)
        pos = next((idx for idx, (tn, _) in enumerate(ranked) if tn == team_name), n_t // 2)
        rank_pct = 1.0 - (pos / max(1, n_t - 1))
        top_z = 1.0 if pos < min(3, max(1, n_t // 5)) else 0.0
        rel_z = 1.0 if pos >= max(3, n_t - min(3, max(1, n_t // 5))) else 0.0
        return rank_pct, top_z, rel_z

    home = str(fix.get("home") or "")
    away = str(fix.get("away") or "")
    date_str = str(fix.get("date") or "")
    comp = str(fix.get("league") or fix.get("comp") or "Copa del Rey")
    h_tier = int(fix.get("home_tier") or 4)
    a_tier = int(fix.get("away_tier") or 4)
    is_derby = bool(fix.get("derby"))
    is_neutral = bool(fix.get("neutral"))
    inj = fix.get("inj")
    api_h2h = fix.get("api_h2h")

    def _team_view(name: str, tier: int) -> dict[str, Any]:
        raw = teams.get(name)
        if raw is None:
            return {
                "att": 1.0, "def": 1.0, "elo": 1500.0,
                "att1H": 1.0, "def1H": 1.0, "attC": 1.0, "defC": 1.0,
                "g1": 0.0, "gft": 0.0, "n": 0, "last_date": None,
                "cur_season": "", "cur_n": 0, "cur_pts": 0, "cur_gf": 0, "cur_ga": 0,
                "cur_gf1": 0, "cur_ga1": 0, "cur_hn": 0, "cur_hgf1": 0, "cur_hga1": 0,
                "cur_h_btts": 0, "cur_h_o25": 0, "cur_h_draw": 0, "cur_h_sc": 0, "cur_h_cc": 0,
                "cur_an": 0, "cur_agf1": 0, "cur_aga1": 0,
                "cur_a_btts": 0, "cur_a_o25": 0, "cur_a_draw": 0, "cur_a_sc": 0, "cur_a_cc": 0,
                "cur_cn": 0, "cur_cf": 0, "cur_ca": 0, "cur_chn": 0, "cur_chc": 0, "cur_can": 0, "cur_cac": 0,
                "r_gf": [], "r_ga": [], "r_obs_f": [], "r_obs_a": [], "r_btts": [], "r_o25": [], "r_draw": [], "r_sc": [], "r_cc": [],
                "r_pts": [], "r_xgd": [], "r_sos_pts": [], "r_sos_xgd": [],
                "r_h_pts": [], "r_h_gd": [], "r_a_pts": [], "r_a_gd": [],
                "r_ht": [], "r_tc": [], "r_c10": [],
            }
        # If team has no 26/27 domestic matches (relegated / historical), regress stale ratings toward neutral
        stale = raw.get("cur_season") != SEASON_2627 or int(raw.get("cur_n") or 0) == 0
        if apply_safeguard and stale:
            return {
                **raw,
                "att": 1.0 + (raw["att"] - 1.0) * 0.40,
                "def": 1.0 + (raw["def"] - 1.0) * 0.40,
                "elo": 1500.0 + (raw["elo"] - 1500.0) * 0.40,
                "att1H": 1.0 + (raw["att1H"] - 1.0) * 0.40,
                "def1H": 1.0 + (raw["def1H"] - 1.0) * 0.40,
                "attC": 1.0 + (raw["attC"] - 1.0) * 0.40,
                "defC": 1.0 + (raw["defC"] - 1.0) * 0.40,
            }
        return raw

    ht = _team_view(home, h_tier)
    at = _team_view(away, a_tier)

    # Anchor cup goal/1H/corner/BTTS baselines: pooled Big-5 for UEFA comps, top domestic tier for domestic cups
    c_meta = comp_meta.get(comp) or {}
    dom_tiers = c_meta.get("domestic_tiers") or []
    anchor_bl = dom_tiers[0] if dom_tiers and dom_tiers[0] in leagues else ""
    if c_meta.get("group") == "europe" and len(dom_tiers) > 1:
        pool_src = [leagues[d] for d in dom_tiers if d in leagues]
        if pool_src:
            lt = {k: sum(float(src.get(k) or 0) for src in pool_src) for k in pool_src[0].keys()}
        else:
            lt = None
    else:
        lt = leagues.get(anchor_bl) if anchor_bl else None

    base_h = lt["hg"] / lt["w"] if (lt and lt["w"] >= 30) else 1.48
    base_a = lt["ag"] / lt["w"] if (lt and lt["w"] >= 30) else 1.18
    base_1h = lt["hg1"] / lt["w1"] if (lt and lt["w1"] >= 30) else 0.65
    base_1a = lt["ag1"] / lt["w1"] if (lt and lt["w1"] >= 30) else 0.51
    base_lg1_hist = base_1h + base_1a
    base_lg1_tot = (
        (lt["cur_g1"] + 40.0 * base_lg1_hist) / (lt["cur_w1"] + 40.0)
        if (lt and lt["cur_w1"] > 0)
        else base_lg1_hist
    )
    lg_drift = max(0.88, min(1.15, base_lg1_tot / max(0.5, base_lg1_hist)))
    ht_share = (
        (lt["hg1"] + lt["ag1"]) / max(1.0, lt["hg"] + lt["ag"])
        if (lt and lt["w1"] >= 30 and lt["w"] >= 30)
        else 0.438
    )
    base_ch = lt["hc"] / lt["wc"] if (lt and lt["wc"] >= 30) else 5.45
    base_ca = lt["ac"] / lt["wc"] if (lt and lt["wc"] >= 30) else 4.55
    base_lgc_hist = base_ch + base_ca
    base_lgc_tot = (
        (lt["cur_tc"] + 40.0 * base_lgc_hist) / (lt["cur_wc"] + 40.0)
        if (lt and lt["cur_wc"] > 0)
        else base_lgc_hist
    )
    lg_cdrift = max(0.88, min(1.14, base_lgc_tot / max(4.0, base_lgc_hist)))

    # Cross-tier strength bridge & 26/27 cup giant-killer credit (strictly odds-free)
    h_cup = cup_form_map.get(home) or {}
    a_cup = cup_form_map.get(away) or {}
    h_shock = float(h_cup.get("shock_pts") or 0.0)
    a_shock = float(a_cup.get("shock_pts") or 0.0)

    tier_adv_home = 0.0
    home_tier_mult = 1.0
    away_tier_mult = 1.0
    cup_elo_h_boost = 0.0
    cup_elo_a_boost = 0.0
    cup_home_resilience = 0.0
    cup_draw_lift = 0.0

    if apply_safeguard:
        tier_adv_home = cup_tier_elo(h_tier) - cup_tier_elo(a_tier)
        tier_factor = max(-1.2, min(1.2, tier_adv_home / 260.0))
        home_tier_mult = math.exp(0.42 * tier_factor)
        away_tier_mult = math.exp(-0.55 * tier_factor)
        cup_elo_h_boost = min(45.0, h_shock * 35.0)
        cup_elo_a_boost = min(45.0, a_shock * 35.0)
        home_tier_mult *= math.exp(0.08 * min(1.5, h_shock))
        away_tier_mult *= math.exp(0.08 * min(1.5, a_shock))
        # Lower-tier club hosting a higher-tier club gets tight-pitch resilience + 90m draw lift
        if h_tier > a_tier and not is_neutral:
            cup_home_resilience = 15.0
            cup_draw_lift = 0.025
        elif a_tier > h_tier:
            cup_draw_lift = 0.015

    # Injury modifiers
    inj_h = int((inj or {}).get("h") or 0)
    inj_a = int((inj or {}).get("a") or 0)
    net_inj = inj_a - inj_h
    inj_elo = max(-24.0, min(24.0, net_inj * 6.0))
    inj_mult_h = max(0.92, min(1.08, 1.0 + max(-4.0, min(4.0, -inj_h * 0.012 + inj_a * 0.008))))
    inj_mult_a = max(0.92, min(1.08, 1.0 + max(-4.0, min(4.0, -inj_a * 0.012 + inj_h * 0.008))))

    lam = max(0.25, min(4.2, base_h * ht["att"] * at["def"] * inj_mult_h * home_tier_mult))
    mu = max(0.25, min(4.2, base_a * at["att"] * ht["def"] * inj_mult_a * away_tier_mult))
    rho = -0.13 if is_derby else -0.10
    dc_h, dc_d, dc_a = dixon_coles_1x2(lam, mu, rho)

    home_elo_adv = 0.0 if is_neutral else (35.0 if is_derby else 55.0)
    d_elo = (
        ht["elo"] + cup_elo_h_boost + home_elo_adv + cup_home_resilience + tier_adv_home + inj_elo
        - (at["elo"] + cup_elo_a_boost)
    )
    base_draw = (0.29 if is_derby else 0.27) + cup_draw_lift
    el_h, el_d, el_a = elo_1x2(d_elo, base_draw)

    p_h = 0.65 * dc_h + 0.35 * el_h
    p_d = 0.65 * dc_d + 0.35 * el_d
    p_a = 0.65 * dc_a + 0.35 * el_a

    vk = f"{home}|{away}"
    pk = pair_key(home, away)
    hv = h2h_venue.get(vk)
    hp = h2h_pair.get(pk)
    nv = int(hv["n"]) if hv else 0
    h2h_w_rate = (hv["hw"] / nv) if nv > 0 else 0.42
    h2h_d_rate = (hv["dr"] / nv) if nv > 0 else 0.27
    h2h_a_rate = (hv["aw"] / nv) if nv > 0 else 0.31
    if nv >= 2:
        hw = 0.06 * min(nv, 6) / 6.0
        p_h = (1.0 - hw) * p_h + hw * h2h_w_rate
        p_d = (1.0 - hw) * p_d + hw * h2h_d_rate
        p_a = (1.0 - hw) * p_a + hw * h2h_a_rate
    s1 = p_h + p_d + p_a
    base_p_h, base_p_d, base_p_a = p_h / s1, p_d / s1, p_a / s1

    # 1H signals
    h_share = (ht["g1"] + 25.0 * ht_share) / (ht["gft"] + 25.0)
    a_share = (at["g1"] + 25.0 * ht_share) / (at["gft"] + 25.0)
    match_share = 0.5 * (h_share + a_share)
    lam_ft_share = (lam + mu) * match_share * lg_drift
    lam_1h_opp = (
        base_1h * ht["att1H"] * at["def1H"] * inj_mult_h * home_tier_mult
        + base_1a * at["att1H"] * ht["def1H"] * inj_mult_a * away_tier_mult
    ) * lg_drift

    h_cur_n = ht["cur_n"] if ht["cur_season"] == SEASON_2627 else 0
    a_cur_n = at["cur_n"] if at["cur_season"] == SEASON_2627 else 0
    cur_lam_h = (
        (ht["cur_gf1"] + ht["cur_ga1"] + 0.5 * (ht["cur_hgf1"] + ht["cur_hga1"]) + 10.0 * base_lg1_tot)
        / (h_cur_n + 0.5 * ht["cur_hn"] + 10.0)
        if h_cur_n > 0 else base_lg1_tot
    )
    cur_lam_a = (
        (at["cur_gf1"] + at["cur_ga1"] + 0.5 * (at["cur_agf1"] + at["cur_aga1"]) + 10.0 * base_lg1_tot)
        / (a_cur_n + 0.5 * at["cur_an"] + 10.0)
        if a_cur_n > 0 else base_lg1_tot
    )
    cur_lam_1h = 0.5 * (cur_lam_h + cur_lam_a)
    if apply_safeguard and h_tier != a_tier:
        cur_lam_1h *= max(0.85, min(1.45, 0.5 * (home_tier_mult + away_tier_mult)))

    gv = hv["g1"] if hv else 0.0
    n_all = int(hp["n"]) if hp else 0
    g_all = hp["g1"] if hp else 0.0
    n_rev = max(0, n_all - nv)
    g_rev = max(0.0, g_all - gv)
    h2h_eff_n = nv * 1.2 + n_rev * 0.6
    h2h_w_g1 = gv * 1.2 + g_rev * 0.6
    if api_h2h:
        seen_d = set(h2h_dates_by_pair.get(pk) or ())
        for ar in (api_h2h.get("m") or []):
            if not isinstance(ar, list) or len(ar) < 4:
                continue
            ad = str(ar[0] or "")
            if ad and ad in seen_d:
                continue
            w_api = 0.75 if ar[1] == 1 else 0.45
            h2h_w_g1 += w_api * (float(ar[2] or 0) + float(ar[3] or 0)) * match_share
            h2h_eff_n += w_api
            if ad:
                seen_d.add(ad)
    h2h_lam_1h = (h2h_w_g1 + 8.0 * base_lg1_tot) / (h2h_eff_n + 8.0) if h2h_eff_n > 0 else base_lg1_tot
    w_h2h_1h = min(0.08, (h2h_eff_n / 6.0) * 0.08)
    lam_1h = (1.0 - w_h2h_1h) * (0.65 * lam_ft_share + 0.20 * lam_1h_opp + 0.15 * cur_lam_1h) + w_h2h_1h * h2h_lam_1h
    p_ht05_param = negbin_tail_prob(lam_1h, 1, r=12.0)
    p_ht15_param = negbin_tail_prob(lam_1h, 2, r=12.0)

    # Corners signals
    def _mean_last(seq: Any, k: int, default: float) -> float:
        vals = list(seq)[-k:] if seq else []
        return sum(vals) / len(vals) if vals else default

    lam_c_opp = (base_ch * ht["attC"] * at["defC"] + base_ca * at["attC"] * ht["defC"]) * lg_cdrift
    h_cn = ht["cur_cn"] if ht["cur_season"] == SEASON_2627 else 0
    a_cn = at["cur_cn"] if at["cur_season"] == SEASON_2627 else 0
    cur_lam_ch = (ht["cur_cf"] + ht["cur_ca"] + 0.5 * ht["cur_chc"] + 8.0 * base_lgc_tot) / (h_cn + 0.5 * ht["cur_chn"] + 8.0) if h_cn > 0 else base_lgc_tot
    cur_lam_ca = (at["cur_cf"] + at["cur_ca"] + 0.5 * at["cur_cac"] + 8.0 * base_lgc_tot) / (a_cn + 0.5 * at["cur_can"] + 8.0) if a_cn > 0 else base_lgc_tot
    cur_lam_c = 0.5 * (cur_lam_ch + cur_lam_ca)
    h_c5 = _mean_last(ht["r_tc"], 5, base_lgc_tot)
    a_c5 = _mean_last(at["r_tc"], 5, base_lgc_tot)
    h_c10_10 = _mean_last(ht["r_c10"], 10, 0.50)
    a_c10_10 = _mean_last(at["r_c10"], 10, 0.50)
    roll_c5 = 0.5 * (h_c5 + a_c5)
    nvc = int(hv["nc"]) if hv else 0
    cv = hv["tc"] if hv else 0.0
    n_allc = int(hp["nc"]) if hp else 0
    c_all = hp["tc"] if hp else 0.0
    h2h_eff_nc = nvc * 1.2 + max(0, n_allc - nvc) * 0.6
    h2h_lam_c = (cv * 1.2 + max(0.0, c_all - cv) * 0.6 + 8.0 * base_lgc_tot) / (h2h_eff_nc + 8.0) if h2h_eff_nc > 0 else base_lgc_tot
    w_h2h_c = min(0.08, (h2h_eff_nc / 6.0) * 0.08)
    lam_corners = (1.0 - w_h2h_c) * (0.58 * lam_c_opp + 0.27 * cur_lam_c + 0.15 * roll_c5) + w_h2h_c * h2h_lam_c
    p_c10_param = negbin_tail_prob(lam_corners, 10, r=18.0)

    # Rest, standings, momentum
    cur_d = parse_date_obj(date_str)
    h_rest = float(max(2, min(21, (cur_d - ht["last_date"]).days))) if (cur_d and ht["last_date"]) else 7.0
    a_rest = float(max(2, min(21, (cur_d - at["last_date"]).days))) if (cur_d and at["last_date"]) else 7.0
    h_ppg = (ht["cur_pts"] + 4.0 * 1.38) / (h_cur_n + 4.0) if h_cur_n > 0 else 1.38
    a_ppg = (at["cur_pts"] + 4.0 * 1.38) / (a_cur_n + 4.0) if a_cur_n > 0 else 1.38
    h_gdg = (ht["cur_gf"] - ht["cur_ga"]) / (h_cur_n + 4.0) if h_cur_n > 0 else 0.0
    a_gdg = (at["cur_gf"] - at["cur_ga"]) / (a_cur_n + 4.0) if a_cur_n > 0 else 0.0
    season_prog = min(1.0, (h_cur_n + a_cur_n) / 60.0)

    h_gf5 = _mean_last(ht["r_gf"], 5, base_h)
    h_ga5 = _mean_last(ht["r_ga"], 5, base_a)
    a_gf5 = _mean_last(at["r_gf"], 5, base_a)
    a_ga5 = _mean_last(at["r_ga"], 5, base_h)
    h_pts5 = _mean_last(ht["r_pts"], 5, 1.38)
    a_pts5 = _mean_last(at["r_pts"], 5, 1.38)
    h_pts10 = _mean_last(ht["r_pts"], 10, 1.38)
    a_pts10 = _mean_last(at["r_pts"], 10, 1.38)
    h_xgd5 = _mean_last(ht["r_xgd"], 5, 0.0)
    a_xgd5 = _mean_last(at["r_xgd"], 5, 0.0)
    h_sos_pts5 = _mean_last(ht.get("r_sos_pts"), 5, 0.0)
    a_sos_pts5 = _mean_last(at.get("r_sos_pts"), 5, 0.0)
    h_sos_xgd5 = _mean_last(ht.get("r_sos_xgd"), 5, 0.0)
    a_sos_xgd5 = _mean_last(at.get("r_sos_xgd"), 5, 0.0)
    h_v_pts5 = _mean_last(ht.get("r_h_pts"), 5, 1.55)
    a_v_pts5 = _mean_last(at.get("r_a_pts"), 5, 1.15)
    h_v_gd5 = _mean_last(ht.get("r_h_gd"), 5, 0.20)
    a_v_gd5 = _mean_last(at.get("r_a_gd"), 5, -0.20)
    h_ht5 = _mean_last(ht["r_ht"], 5, base_lg1_tot)
    a_ht5 = _mean_last(at["r_ht"], 5, base_lg1_tot)

    h_dom_bl = str(fix.get("home_tier_label") or anchor_bl or "")
    a_dom_bl = str(fix.get("away_tier_label") or anchor_bl or "")
    h_rank_pct, _, _ = _cup_table_ctx(h_dom_bl, home)
    a_rank_pct, _, _ = _cup_table_ctx(a_dom_bl, away)
    if apply_safeguard and h_tier != a_tier:
        h_rank_pct = max(0.0, min(1.0, h_rank_pct + cup_tier_elo(h_tier) / 600.0))
        a_rank_pct = max(0.0, min(1.0, a_rank_pct + cup_tier_elo(a_tier) / 600.0))
    stakes_asym = 0.0
    stakes_tight = 0.35 if h_tier == a_tier and abs(d_elo) < 110.0 else 0.0
    stalemate_ix = math.exp(-1.6 * abs(lam - mu)) * (1.0 / (1.0 + 0.45 * (lam + mu)))

    # Align lower-tier clubs' form features onto a common Tier-1 equivalent scale so Tier 3 ML agrees with cross-tier physics
    if apply_safeguard and h_tier != a_tier:
        h_t_off = cup_tier_elo(h_tier) / 360.0
        a_t_off = cup_tier_elo(a_tier) / 360.0
        h_ppg = max(0.25, h_ppg + h_t_off)
        a_ppg = max(0.25, a_ppg + a_t_off)
        h_pts5 = max(0.20, h_pts5 + h_t_off)
        a_pts5 = max(0.20, a_pts5 + a_t_off)
        h_pts10 = max(0.20, h_pts10 + h_t_off)
        a_pts10 = max(0.20, a_pts10 + a_t_off)
        h_v_pts5 = max(0.20, h_v_pts5 + h_t_off)
        a_v_pts5 = max(0.20, a_v_pts5 + a_t_off)
        h_gdg = h_gdg + 0.75 * h_t_off
        a_gdg = a_gdg + 0.75 * a_t_off
        h_v_gd5 = h_v_gd5 + 0.75 * h_t_off
        a_v_gd5 = a_v_gd5 + 0.75 * a_t_off
        h_xgd5 = h_xgd5 + 0.85 * h_t_off
        a_xgd5 = a_xgd5 + 0.85 * a_t_off
        h_sos_pts5 = h_sos_pts5 + 0.55 * h_t_off
        a_sos_pts5 = a_sos_pts5 + 0.55 * a_t_off
        h_sos_xgd5 = h_sos_xgd5 + 0.55 * h_t_off
        a_sos_xgd5 = a_sos_xgd5 + 0.55 * a_t_off
        h_gf5 = h_gf5 * home_tier_mult
        a_gf5 = a_gf5 * away_tier_mult
        h_ga5 = h_ga5 * away_tier_mult
        a_ga5 = a_ga5 * home_tier_mult

    lg_draw_r = (lt["draws"] + 30.0 * 0.27) / (lt["w"] + 30.0) if lt else 0.27
    lg_draw_cur_r = (
        (lt.get("cur_draws", 0.0) + 40.0 * lg_draw_r) / (lt["cur_wb"] + 40.0)
        if (lt and lt.get("cur_wb", 0) > 0)
        else lg_draw_r
    )
    lg_hw_r = (lt["h_wins"] + 30.0 * 0.44) / (lt["w"] + 30.0) if lt else 0.44
    lg_ht05_r = (lt["ht05"] + 30.0 * 0.70) / (lt["w1"] + 30.0) if lt else 0.70
    lg_ht15_r = (lt["ht15"] + 30.0 * 0.35) / (lt["w1"] + 30.0) if lt else 0.35
    lg_c10_r = (lt["c10"] + 30.0 * 0.50) / (lt["wc"] + 30.0) if lt else 0.50
    lg_btts_r = (lt["btts"] + 30.0 * 0.52) / (lt["w"] + 30.0) if lt else 0.52
    lg_btts_cur_r = (
        (lt["cur_btts"] + 40.0 * lg_btts_r) / (lt["cur_wb"] + 40.0)
        if (lt and lt["cur_wb"] > 0)
        else lg_btts_r
    )
    lg_o25_r = (lt.get("o25", 0.0) + 30.0 * 0.54) / (lt["w"] + 30.0) if lt else 0.54
    lg_o25_cur_r = (
        (lt.get("cur_o25", 0.0) + 40.0 * lg_o25_r) / (lt["cur_wb"] + 40.0)
        if (lt and lt.get("cur_wb", 0) > 0)
        else lg_o25_r
    )

    p_btts_param = dixon_coles_btts(lam, mu, rho)
    p_hs_prior = 1.0 - math.exp(-base_h)
    p_as_prior = 1.0 - math.exp(-base_a)
    h_btts5 = _mean_last(ht["r_btts"], 5, lg_btts_r)
    a_btts5 = _mean_last(at["r_btts"], 5, lg_btts_r)
    h_btts10 = _mean_last(ht["r_btts"], 10, lg_btts_r)
    a_btts10 = _mean_last(at["r_btts"], 10, lg_btts_r)
    h_sc10 = _mean_last(ht["r_sc"], 10, p_hs_prior)
    h_cc10 = _mean_last(ht["r_cc"], 10, p_as_prior)
    a_sc10 = _mean_last(at["r_sc"], 10, p_as_prior)
    a_cc10 = _mean_last(at["r_cc"], 10, p_hs_prior)
    h_obsf5 = _mean_last(ht["r_obs_f"], 5, base_h)
    h_obsa5 = _mean_last(ht["r_obs_a"], 5, base_a)
    a_obsf5 = _mean_last(at["r_obs_f"], 5, base_a)
    a_obsa5 = _mean_last(at["r_obs_a"], 5, base_h)
    if apply_safeguard and h_tier != a_tier:
        h_obsf5 = h_obsf5 * home_tier_mult
        a_obsf5 = a_obsf5 * away_tier_mult
        h_obsa5 = h_obsa5 * away_tier_mult
        a_obsa5 = a_obsa5 * home_tier_mult

    h_chn_b = ht["cur_hn"] if ht["cur_season"] == SEASON_2627 else 0
    a_can_b = at["cur_an"] if at["cur_season"] == SEASON_2627 else 0
    h_sc_home = (ht["cur_h_sc"] + 6.0 * p_hs_prior) / (h_chn_b + 6.0) if h_chn_b > 0 else p_hs_prior
    h_cc_home = (ht["cur_h_cc"] + 6.0 * p_as_prior) / (h_chn_b + 6.0) if h_chn_b > 0 else p_as_prior
    a_sc_away = (at["cur_a_sc"] + 6.0 * p_as_prior) / (a_can_b + 6.0) if a_can_b > 0 else p_as_prior
    a_cc_away = (at["cur_a_cc"] + 6.0 * p_hs_prior) / (a_can_b + 6.0) if a_can_b > 0 else p_hs_prior
    h_btts_venue = (ht["cur_h_btts"] + 6.0 * lg_btts_r) / (h_chn_b + 6.0) if h_chn_b > 0 else lg_btts_r
    a_btts_venue = (at["cur_a_btts"] + 6.0 * lg_btts_r) / (a_can_b + 6.0) if a_can_b > 0 else lg_btts_r

    bv = hv["btts"] if hv else 0.0
    b_all = hp["btts"] if hp else 0.0
    b_rev = max(0.0, b_all - bv)
    h2h_b_eff_n = nv * 1.2 + n_rev * 0.6
    h2h_b_hits = bv * 1.2 + b_rev * 0.6
    if api_h2h:
        seen_db = set(h2h_dates_by_pair.get(pk) or ())
        for ar in (api_h2h.get("m") or []):
            if not isinstance(ar, list) or len(ar) < 4:
                continue
            ad = str(ar[0] or "")
            if ad and ad in seen_db:
                continue
            w_api = 0.75 if ar[1] == 1 else 0.45
            if float(ar[2] or 0) >= 1.0 and float(ar[3] or 0) >= 1.0:
                h2h_b_hits += w_api
            h2h_b_eff_n += w_api
            if ad:
                seen_db.add(ad)
    h2h_btts_r = (h2h_b_hits + 8.0 * lg_btts_r) / (h2h_b_eff_n + 8.0) if h2h_b_eff_n > 0 else lg_btts_r

    x_btts_cup = build_btts_feature_vec(
        lam=lam, mu=mu, p_btts_dc=p_btts_param,
        h_att_eff=ht["att"] * home_tier_mult, h_def=ht["def"],
        a_att_eff=at["att"] * away_tier_mult, a_def=at["def"],
        h_btts5=h_btts5, a_btts5=a_btts5, h_btts10=h_btts10, a_btts10=a_btts10,
        h_sc10=h_sc10, h_cc10=h_cc10, a_sc10=a_sc10, a_cc10=a_cc10,
        h_sc_home=h_sc_home, h_cc_home=h_cc_home, a_sc_away=a_sc_away, a_cc_away=a_cc_away,
        h_btts_venue=h_btts_venue, a_btts_venue=a_btts_venue,
        h_obsf5=h_obsf5, h_obsa5=h_obsa5, a_obsf5=a_obsf5, a_obsa5=a_obsa5,
        h_gf5=h_gf5, h_ga5=h_ga5, a_gf5=a_gf5, a_ga5=a_ga5,
        lam_1h=lam_1h, lg_btts_r=lg_btts_r, lg_btts_cur_r=lg_btts_cur_r,
        h2h_btts_r=h2h_btts_r, d_elo=d_elo, dc_d=dc_d,
        season_prog=season_prog, is_derby=is_derby, min_rest=min(h_rest, a_rest),
    )

    r_cd10_h = list(ht.get("r_draw") or ())[-10:]
    r_cd10_a = list(at.get("r_draw") or ())[-10:]
    h_draw10 = (sum(r_cd10_h) + 8.0 * lg_draw_r) / (len(r_cd10_h) + 8.0)
    a_draw10 = (sum(r_cd10_a) + 8.0 * lg_draw_r) / (len(r_cd10_a) + 8.0)
    h_draw_venue = (ht.get("cur_h_draw", 0) + 10.0 * lg_draw_r) / (h_chn_b + 10.0) if h_chn_b > 0 else lg_draw_r
    a_draw_venue = (at.get("cur_a_draw", 0) + 10.0 * lg_draw_r) / (a_can_b + 10.0) if a_can_b > 0 else lg_draw_r
    h2h_d_shrunk = ((hv["dr"] if hv else 0.0) + 8.0 * lg_draw_r) / (nv + 8.0)
    x_draw_cup = build_draw_feature_vec(
        base_p_d=base_p_d, dc_d=dc_d, el_d=el_d,
        lam=lam, mu=mu, d_elo=d_elo,
        p_btts_param=p_btts_param, lam_1h=lam_1h,
        h_draw10=h_draw10, a_draw10=a_draw10,
        h_draw_venue=h_draw_venue, a_draw_venue=a_draw_venue,
        h_gf5=h_gf5, h_ga5=h_ga5, a_gf5=a_gf5, a_ga5=a_ga5,
        h_sos_pts5=h_sos_pts5, a_sos_pts5=a_sos_pts5,
        h_rank_pct=h_rank_pct, a_rank_pct=a_rank_pct,
        stakes_tight=stakes_tight,
        lg_draw_r=lg_draw_r, lg_draw_cur_r=lg_draw_cur_r,
        h2h_d_shrunk=h2h_d_shrunk,
        season_prog=season_prog, is_derby=is_derby,
        min_rest=min(h_rest, a_rest), rest_diff_abs=abs(h_rest - a_rest),
    )

    # Cup knockout variance softening (prevents overconfident 95% locks in single-leg cups)
    style_vec_cup = build_style_vec(ht, at)
    p_o25_param = dixon_coles_o25(lam, mu, rho)
    h_o25_5 = _mean_last(ht.get("r_o25"), 5, lg_o25_r)
    a_o25_5 = _mean_last(at.get("r_o25"), 5, lg_o25_r)
    h_o25_10 = _mean_last(ht.get("r_o25"), 10, lg_o25_r)
    a_o25_10 = _mean_last(at.get("r_o25"), 10, lg_o25_r)
    h_o25_venue = (ht.get("cur_h_o25", 0) + 6.0 * lg_o25_r) / (h_chn_b + 6.0) if h_chn_b > 0 else lg_o25_r
    a_o25_venue = (at.get("cur_a_o25", 0) + 6.0 * lg_o25_r) / (a_can_b + 6.0) if a_can_b > 0 else lg_o25_r
    ov25 = hv.get("o25", 0.0) if hv else 0.0
    o25_all = hp.get("o25", 0.0) if hp else 0.0
    o25_rev = max(0.0, o25_all - ov25)
    h2h_o_eff_n = nv * 1.2 + n_rev * 0.6
    h2h_o_hits = ov25 * 1.2 + o25_rev * 0.6
    if api_h2h:
        seen_db_o = set(h2h_dates_by_pair.get(pk) or ())
        for ar in (api_h2h.get("m") or []):
            if not isinstance(ar, list) or len(ar) < 4:
                continue
            ad = str(ar[0] or "")
            if ad and ad in seen_db_o:
                continue
            w_api = 0.75 if ar[1] == 1 else 0.45
            if (float(ar[2] or 0) + float(ar[3] or 0)) >= 3.0:
                h2h_o_hits += w_api
            h2h_o_eff_n += w_api
            if ad:
                seen_db_o.add(ad)
    h2h_o25_r = (h2h_o_hits + 8.0 * lg_o25_r) / (h2h_o_eff_n + 8.0) if h2h_o_eff_n > 0 else lg_o25_r
    x_o25_cup = build_o25_feature_vec(
        lam=lam, mu=mu, p_o25_dc=p_o25_param, p_btts_dc=p_btts_param, lam_1h=lam_1h,
        h_att_eff=ht["att"] * home_tier_mult, h_def=ht["def"],
        a_att_eff=at["att"] * away_tier_mult, a_def=at["def"],
        h_o25_5=h_o25_5, a_o25_5=a_o25_5, h_o25_10=h_o25_10, a_o25_10=a_o25_10,
        h_o25_venue=h_o25_venue, a_o25_venue=a_o25_venue,
        h_obsf5=h_obsf5, h_obsa5=h_obsa5, a_obsf5=a_obsf5, a_obsa5=a_obsa5,
        h_gf5=h_gf5, h_ga5=h_ga5, a_gf5=a_gf5, a_ga5=a_ga5,
        lg_o25_r=lg_o25_r, lg_o25_cur_r=lg_o25_cur_r, h2h_o25_r=h2h_o25_r,
        d_elo=d_elo, dc_d=dc_d, season_prog=season_prog,
        is_derby=is_derby, min_rest=min(h_rest, a_rest), style_vec=style_vec_cup,
    )
    soft_p = np.array([[base_p_h, base_p_d, base_p_a]], dtype=np.float64)
    if apply_safeguard:
        fav_inj = inj_a if h_tier > a_tier else (inj_h if a_tier > h_tier else max(inj_h, inj_a))
        fav_rest = a_rest if h_tier > a_tier else (h_rest if a_tier > h_tier else min(h_rest, a_rest))
        has_gk = bool(h_cup.get("giant_killer") or a_cup.get("giant_killer"))
        cup_temp = 1.10
        if h_tier != a_tier:
            cup_temp = 1.14
        if has_gk or fav_inj >= 3 or fav_rest <= 4:
            cup_temp = min(1.22, cup_temp + 0.05)
        if float(np.max(soft_p)) > 0.58:
            soft_p = apply_temp_multiclass(soft_p, cup_temp)

    # Underdog upset risk score (0-100, strictly non-odds)
    tier_gap = abs(h_tier - a_tier)
    underdog_side = "H" if h_tier > a_tier else ("A" if a_tier > h_tier else ("H" if soft_p[0, 0] < soft_p[0, 2] else "A"))
    upset_score = 0
    if tier_gap > 0 and underdog_side == "H" and not is_neutral:
        upset_score += 22
    if tier_gap == 1:
        upset_score += 18
    elif tier_gap == 2:
        upset_score += 8
    dog_cup = h_cup if underdog_side == "H" else a_cup
    if dog_cup.get("giant_killer"):
        upset_score += 28
    elif float(dog_cup.get("shock_pts") or 0.0) > 0:
        upset_score += 14
    fav_inj_c = inj_a if underdog_side == "H" else inj_h
    fav_rest_c = a_rest if underdog_side == "H" else h_rest
    fav_ppg_c = a_ppg if underdog_side == "H" else h_ppg
    if fav_inj_c > 0:
        upset_score += min(20, fav_inj_c * 5)
    if fav_rest_c <= 4:
        upset_score += 12
    if abs(d_elo) < 140:
        upset_score += 12
    if fav_ppg_c < 1.15:
        upset_score += 10
    upset_score = min(98, upset_score)

    return {
        "fix_key": f"{date_str}|{home}|{away}",
        "bl": anchor_bl or comp,
        "comp": comp,
        "date": date_str,
        "home": home,
        "away": away,
        "home_tier": h_tier,
        "away_tier": a_tier,
        "lam": lam,
        "mu": mu,
        "lam_1h": lam_1h,
        "lam_corners": lam_corners,
        "p_1x2": soft_p[0],
        "p_ht05_param": p_ht05_param,
        "p_ht15_param": p_ht15_param,
        "p_c10_param": p_c10_param,
        "p_btts_param": p_btts_param,
        "p_o25_param": p_o25_param,
        "p_draw_param": float(soft_p[0, 1]),
        "upset_score": upset_score,
        "giant_killer": bool(dog_cup.get("giant_killer")),
        "x_1x2": [
            lam, mu, lam - mu, lam + mu, d_elo / 100.0,
            dc_h, dc_d, dc_a, el_h, el_d, el_a,
            ht["att"] * home_tier_mult - at["att"] * away_tier_mult,
            at["def"] - ht["def"],
            h_pts5 - a_pts5, h_pts10 - a_pts10,
            h_gf5 - a_gf5, a_ga5 - h_ga5, h_xgd5 - a_xgd5,
            h_ppg - a_ppg, h_gdg - a_gdg,
            h_rest - a_rest, min(h_rest, a_rest),
            season_prog, 1.0 if is_derby else 0.0,
            lg_hw_r, lg_draw_r,
            (h2h_w_rate - h2h_a_rate) * min(nv, 6) / 6.0,
            h_rank_pct - a_rank_pct, stakes_asym, stakes_tight,
            h_sos_pts5 - a_sos_pts5, h_sos_xgd5 - a_sos_xgd5,
            h_v_pts5 - a_v_pts5, h_v_gd5 - a_v_gd5,
            stalemate_ix,
            *style_vec_cup,
        ],
        "x_ht": [
            lam_1h, lam_ft_share, lam_1h_opp, cur_lam_1h, h2h_lam_1h,
            lam + mu, abs(lam - mu), match_share, h_share, a_share,
            ht["att1H"] + at["att1H"], ht["def1H"] + at["def1H"],
            h_ht5, a_ht5, h_gf5 + a_gf5, h_ga5 + a_ga5,
            abs(d_elo) / 100.0, lg_drift, base_lg1_tot,
            lg_ht05_r, lg_ht15_r,
            p_ht05_param, p_ht15_param,
            season_prog, 1.0 if is_derby else 0.0,
            min(h_rest, a_rest),
        ],
        "x_c10": [
            lam_corners, lam_c_opp, cur_lam_c, roll_c5, h2h_lam_c,
            base_lgc_tot, lg_cdrift, lg_c10_r, p_c10_param,
            ht["attC"], ht["defC"], at["attC"], at["defC"],
            h_c5, a_c5, h_c10_10, a_c10_10,
            lam + mu, abs(lam - mu), lam - mu, abs(d_elo) / 100.0,
            h_gf5 + a_gf5, h_ga5 + a_ga5,
            season_prog, 1.0 if is_derby else 0.0,
            h_rest - a_rest,
        ],
        "x_btts": x_btts_cup,
        "x_o25": x_o25_cup,
        "x_draw": [*x_draw_cup, *style_vec_cup[:2], style_vec_cup[3]],
    }


# ── Tier 2: Empirical-Bayes Per-League Parameter Learner ──────────

def fit_league_parameters(
    train_samples: list[dict[str, Any]],
) -> dict[str, dict[str, float]]:
    """
    Learn empirical-Bayes regularized per-league parameters strictly from
    training samples (no future data).
    """
    by_lg: dict[str, list[dict[str, Any]]] = {}
    for s in train_samples:
        by_lg.setdefault(s["bl"], []).append(s)

    # Global empirical anchors (weighted by recency)
    tot_w = sum(s["weight"] for s in train_samples) or 1.0
    g_hw = sum(s["weight"] * (1.0 if s["y_1x2"] == 0 else 0.0) for s in train_samples) / tot_w
    g_dr = sum(s["weight"] * (1.0 if s["y_1x2"] == 1 else 0.0) for s in train_samples) / tot_w
    g_aw = sum(s["weight"] * (1.0 if s["y_1x2"] == 2 else 0.0) for s in train_samples) / tot_w

    out: dict[str, dict[str, float]] = {}
    PRIOR_N = 180.0

    for bl, rows in sorted(by_lg.items()):
        w_sum = sum(r["weight"] for r in rows)
        hw = (sum(r["weight"] * (1.0 if r["y_1x2"] == 0 else 0.0) for r in rows) + PRIOR_N * g_hw) / (w_sum + PRIOR_N)
        dr = (sum(r["weight"] * (1.0 if r["y_1x2"] == 1 else 0.0) for r in rows) + PRIOR_N * g_dr) / (w_sum + PRIOR_N)
        aw = (sum(r["weight"] * (1.0 if r["y_1x2"] == 2 else 0.0) for r in rows) + PRIOR_N * g_aw) / (w_sum + PRIOR_N)

        # Home Elo advantage shifts smoothly with empirical home-vs-away win balance
        ha_delta = (hw - aw) - (g_hw - g_aw)
        home_elo_adv = round(max(32.0, min(82.0, 55.0 + ha_delta * 160.0)), 1)
        base_draw = round(max(0.22, min(0.33, dr)), 3)

        # Low-score draw correlation rho adapts gently with draw rate
        rho = round(max(-0.16, min(-0.05, -0.10 - (dr - g_dr) * 0.6)), 3)

        # Per-league optimal DC vs Elo weight via 1D log-loss search (regularized toward 0.65)
        y_arr = np.array([r["y_1x2"] for r in rows], dtype=np.int32)
        w_arr = np.array([r["weight"] for r in rows], dtype=np.float64)
        dc_p = np.array([[r["dc_h"], r["dc_d"], r["dc_a"]] for r in rows], dtype=np.float64)
        el_p = np.array([[r["el_h"], r["el_d"], r["el_a"]] for r in rows], dtype=np.float64)
        idx = np.arange(len(rows))

        def dc_obj(alpha: float) -> float:
            p = np.clip(alpha * dc_p + (1.0 - alpha) * el_p, EPS, 1.0 - EPS)
            p = p / p.sum(axis=1, keepdims=True)
            ll = float(np.sum(w_arr * (-np.log(p[idx, y_arr]))) / np.sum(w_arr))
            reg = 0.015 * ((alpha - 0.65) ** 2)
            return ll + reg

        res_dc = minimize_scalar(dc_obj, bounds=(0.45, 0.80), method="bounded")
        dc_weight = round(float(res_dc.x), 3)

        # Per-league 1X2 temperature calibration (regularized toward 1.0)
        blend_p = np.clip(dc_weight * dc_p + (1.0 - dc_weight) * el_p, EPS, 1.0 - EPS)
        blend_p = blend_p / blend_p.sum(axis=1, keepdims=True)

        def temp_obj(t: float) -> float:
            pt = apply_temp_multiclass(blend_p, t)
            ll = float(np.sum(w_arr * (-np.log(pt[idx, y_arr]))) / np.sum(w_arr))
            reg = 0.02 * ((t - 1.0) ** 2)
            return ll + reg

        res_t = minimize_scalar(temp_obj, bounds=(0.88, 1.18), method="bounded")
        temp_1x2 = round(float(res_t.x), 3)

        # Per-league 1H & Corner calibration logit offsets (strongly regularized)
        def fit_logit_shift_arr(ps_arr: np.ndarray, ys_arr: np.ndarray, ws_arr: np.ndarray) -> float:
            if len(ps_arr) < 40:
                return 0.0
            ps = np.clip(ps_arr, EPS, 1.0 - EPS)
            z = np.log(ps / (1.0 - ps))

            def obj(b: float) -> float:
                pb = np.clip(1.0 / (1.0 + np.exp(-np.clip(z + b, -10, 10))), EPS, 1.0 - EPS)
                ll = float(np.sum(ws_arr * (-(ys_arr * np.log(pb) + (1.0 - ys_arr) * np.log(1.0 - pb)))) / np.sum(ws_arr))
                return ll + 0.08 * (b ** 2)

            res = minimize_scalar(obj, bounds=(-0.25, 0.25), method="bounded")
            return round(float(res.x), 4)

        def fit_logit_shift(p_col: str, y_col: str, mask_col: str | None = None) -> float:
            sub = [r for r in rows if (r[mask_col] if mask_col else True)]
            if len(sub) < 40:
                return 0.0
            ps = np.array([r[p_col] for r in sub], dtype=np.float64)
            ys = np.array([r[y_col] for r in sub], dtype=np.float64)
            ws = np.array([r["weight"] for r in sub], dtype=np.float64)
            return fit_logit_shift_arr(ps, ys, ws)

        # Compute exact Tier-2 1X2 draw probabilities for this league so drawBias only fits residual after baseDraw/rho/temp1X2
        tmp_lp = {
            bl: {
                "homeEloAdv": home_elo_adv,
                "baseDraw": base_draw,
                "rho": rho,
                "dcWeight": dc_weight,
                "temp1X2": temp_1x2,
            }
        }
        t2_lg_1x2, _, _, _, _, _, t2_lg_o25 = compute_tier2_predictions(rows, tmp_lp)
        y_draw_arr = np.array([r["y_draw"] for r in rows], dtype=np.float64)
        y_o25_arr = np.array([r.get("y_o25", 0) for r in rows], dtype=np.float64)

        ht05_bias = fit_logit_shift("p_ht05_param", "y_ht05")
        ht15_bias = fit_logit_shift("p_ht15_param", "y_ht15")
        c10_bias = fit_logit_shift("p_c10_param", "y_c10", "has_corners")
        btts_bias = fit_logit_shift("p_btts_param", "y_btts")
        draw_bias = fit_logit_shift_arr(t2_lg_1x2[:, 1], y_draw_arr, w_arr)
        o25_bias = fit_logit_shift_arr(t2_lg_o25, y_o25_arr, w_arr) if any("y_o25" in r for r in rows) else 0.0

        out[bl] = {
            "homeEloAdv": home_elo_adv,
            "baseDraw": base_draw,
            "rho": rho,
            "dcWeight": dc_weight,
            "temp1X2": temp_1x2,
            "ht05Bias": ht05_bias,
            "ht15Bias": ht15_bias,
            "c10Bias": c10_bias,
            "bttsBias": btts_bias,
            "drawBias": draw_bias,
            "o25Bias": o25_bias,
        }
    return out


def compute_tier2_predictions(
    rows: list[dict[str, Any]],
    lg_params: dict[str, dict[str, float]],
) -> tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray, np.ndarray, np.ndarray, np.ndarray]:
    """Evaluate Tier 2 per-league adapted parametric physics predictions."""
    n = len(rows)
    p1x2 = np.zeros((n, 3), dtype=np.float64)
    pht05 = np.zeros(n, dtype=np.float64)
    pht15 = np.zeros(n, dtype=np.float64)
    pc10 = np.zeros(n, dtype=np.float64)
    pbtts = np.zeros(n, dtype=np.float64)
    pdraw = np.zeros(n, dtype=np.float64)
    po25 = np.zeros(n, dtype=np.float64)

    for i, r in enumerate(rows):
        lp = lg_params.get(r["bl"], {})
        home_adv = lp.get("homeEloAdv", 55.0)
        if r["is_derby"] > 0.5:
            home_adv = max(25.0, home_adv - 20.0)
        base_draw = lp.get("baseDraw", 0.27) + (0.02 if r["is_derby"] > 0.5 else 0.0)
        rho = lp.get("rho", -0.10) - (0.03 if r["is_derby"] > 0.5 else 0.0)
        dc_w = lp.get("dcWeight", 0.65)
        temp = lp.get("temp1X2", 1.0)

        dc_h, dc_d, dc_a = dixon_coles_1x2(r["lam"], r["mu"], rho)
        # Re-adjust d_elo for learned home_adv delta vs default 55/35
        default_adv = 35.0 if r["is_derby"] > 0.5 else 55.0
        d_elo_adj = r["d_elo"] + (home_adv - default_adv)
        el_h, el_d, el_a = elo_1x2(d_elo_adj, base_draw)

        ph = dc_w * dc_h + (1.0 - dc_w) * el_h
        pd = dc_w * dc_d + (1.0 - dc_w) * el_d
        pa = dc_w * dc_a + (1.0 - dc_w) * el_a
        if r["h2h_len"] >= 2:
            hw = 0.06 * min(r["h2h_len"], 6.0) / 6.0
            ph = (1.0 - hw) * ph + hw * r["h2h_w_rate"]
            pd = (1.0 - hw) * pd + hw * r["h2h_d_rate"]
            pa = (1.0 - hw) * pa + hw * r["h2h_a_rate"]
        s = ph + pd + pa
        arr = np.array([[ph / s, pd / s, pa / s]], dtype=np.float64)
        p1x2[i] = apply_temp_multiclass(arr, temp)[0]

        pht05[i] = apply_logit_cal(np.array([r["p_ht05_param"]]), 1.0, lp.get("ht05Bias", 0.0))[0]
        pht15[i] = apply_logit_cal(np.array([r["p_ht15_param"]]), 1.0, lp.get("ht15Bias", 0.0))[0]
        pc10[i] = apply_logit_cal(np.array([r["p_c10_param"]]), 1.0, lp.get("c10Bias", 0.0))[0]
        p_btts_t2 = dixon_coles_btts(r["lam"], r["mu"], rho)
        pbtts[i] = apply_logit_cal(np.array([p_btts_t2]), 1.0, lp.get("bttsBias", 0.0))[0]
        pdraw[i] = apply_logit_cal(np.array([p1x2[i, 1]]), 1.0, lp.get("drawBias", 0.0))[0]
        p_o25_t2 = dixon_coles_o25(r["lam"], r["mu"], rho)
        po25[i] = apply_logit_cal(np.array([p_o25_t2]), 1.0, lp.get("o25Bias", 0.0))[0]

    return p1x2, pht05, pht15, pc10, pbtts, pdraw, po25


# ── Tier 3: Stacked Calibrated GBDT + LogReg Meta-Models ──────────

def fit_predict_stack_multiclass(
    X_tr: np.ndarray,
    y_tr: np.ndarray,
    w_tr: np.ndarray,
    X_te: np.ndarray,
) -> np.ndarray:
    scaler = StandardScaler()
    X_tr_s = scaler.fit_transform(X_tr)
    X_te_s = scaler.transform(X_te)

    lr = LogisticRegression(C=0.20, max_iter=500, random_state=42)
    lr.fit(X_tr_s, y_tr, sample_weight=w_tr)
    p_lr = lr.predict_proba(X_te_s)

    hgb = HistGradientBoostingClassifier(
        max_depth=3,
        max_iter=120,
        learning_rate=0.04,
        min_samples_leaf=100,
        l2_regularization=12.0,
        random_state=42,
    )
    hgb.fit(X_tr, y_tr, sample_weight=w_tr)
    p_hgb = hgb.predict_proba(X_te)

    p = 0.55 * p_lr + 0.45 * p_hgb
    return np.clip(p / p.sum(axis=1, keepdims=True), EPS, 1.0 - EPS)


def fit_predict_stack_binary(
    X_tr: np.ndarray,
    y_tr: np.ndarray,
    w_tr: np.ndarray,
    X_te: np.ndarray,
) -> np.ndarray:
    scaler = StandardScaler()
    X_tr_s = scaler.fit_transform(X_tr)
    X_te_s = scaler.transform(X_te)

    lr = LogisticRegression(C=0.20, max_iter=500, random_state=42)
    lr.fit(X_tr_s, y_tr, sample_weight=w_tr)
    p_lr = lr.predict_proba(X_te_s)[:, 1]

    hgb = HistGradientBoostingClassifier(
        max_depth=3,
        max_iter=120,
        learning_rate=0.04,
        min_samples_leaf=100,
        l2_regularization=12.0,
        random_state=42,
    )
    hgb.fit(X_tr, y_tr, sample_weight=w_tr)
    p_hgb = hgb.predict_proba(X_te)[:, 1]

    return np.clip(0.55 * p_lr + 0.45 * p_hgb, 0.02, 0.97)


def find_optimal_blend_multiclass(
    p_param: np.ndarray,
    p_ml: np.ndarray,
    y: np.ndarray,
) -> tuple[float, float]:
    """Find optimal ML blend weight w_ml in [0, 0.65] and temperature scaling."""
    idx = np.arange(len(y))
    best_w = 0.0
    best_ll = 999.0
    for w in np.linspace(0.0, 0.65, 14):
        p = np.clip((1.0 - w) * p_param + w * p_ml, EPS, 1.0 - EPS)
        p = p / p.sum(axis=1, keepdims=True)
        ll = float(-np.mean(np.log(p[idx, y])))
        if ll < best_ll:
            best_ll = ll
            best_w = float(w)
    p_mix = np.clip((1.0 - best_w) * p_param + best_w * p_ml, EPS, 1.0 - EPS)
    p_mix = p_mix / p_mix.sum(axis=1, keepdims=True)

    def t_obj(t: float) -> float:
        pt = apply_temp_multiclass(p_mix, t)
        return float(-np.mean(np.log(pt[idx, y]))) + 0.015 * ((t - 1.0) ** 2)

    # Floor temperature at 0.97 (Tier 2 already applies per-league temp1X2; <0.97 over-sharpens and dilutes HC hit rate)
    res = minimize_scalar(t_obj, bounds=(0.97, 1.15), method="bounded")
    return round(best_w, 3), round(float(res.x), 3)


def find_optimal_blend_binary(
    p_param: np.ndarray,
    p_ml: np.ndarray,
    y: np.ndarray,
    max_w: float = 0.65,
) -> tuple[float, float, float]:
    """Find optimal ML blend weight w_ml in [0, max_w] + mild logit calibration."""
    best_w = 0.0
    best_ll = 999.0
    n_steps = max(2, int(round(max_w / 0.05)) + 1)
    for w in np.linspace(0.0, max_w, n_steps):
        p = np.clip((1.0 - w) * p_param + w * p_ml, EPS, 1.0 - EPS)
        ll = float(-np.mean(y * np.log(p) + (1.0 - y) * np.log(1.0 - p)))
        if ll < best_ll:
            best_ll = ll
            best_w = float(w)
    p_mix = np.clip((1.0 - best_w) * p_param + best_w * p_ml, EPS, 1.0 - EPS)
    z = np.log(p_mix / (1.0 - p_mix))

    def cal_obj(b: float) -> float:
        pb = np.clip(1.0 / (1.0 + np.exp(-np.clip(z + b, -10, 10))), EPS, 1.0 - EPS)
        return float(-np.mean(y * np.log(pb) + (1.0 - y) * np.log(1.0 - pb))) + 0.02 * (b ** 2)

    res = minimize_scalar(cal_obj, bounds=(-0.18, 0.18), method="bounded")
    return round(best_w, 3), 1.0, round(float(res.x), 4)


# ── Main Training Pipeline & Champion/Challenger Gate ─────────────

def run_training(base_dir: Path, force_promote: bool = False) -> int:
    data_path = base_dir / "data.js"
    fix_path = base_dir / "fixtures.js"
    if not data_path.exists():
        print("Error: data.js not found.", file=sys.stderr)
        return 1

    print("Loading data.js, fixtures.js, cups.js, and bsd_cache...")
    data = load_js_var(data_path, "FOOTYDATA")
    fixtures_payload = load_js_var(fix_path, "FOOTYFIXTURES") if fix_path.exists() else {"fixtures": []}
    fixtures = fixtures_payload.get("fixtures") or []
    cups_path = base_dir / "cups.js"
    cups_payload = load_js_var(cups_path, "FOOTYCUPS") if cups_path.exists() else {"fixtures": [], "results": [], "competition_meta": {}}
    cup_fixtures = cups_payload.get("fixtures") or []
    cup_results = cups_payload.get("results") or []
    cup_comp_meta = cups_payload.get("competition_meta") or {}

    cache_dir = base_dir / BSD_CACHE_DIR
    cache_dir.mkdir(exist_ok=True)
    ledger_path = cache_dir / LEDGER_FILE
    ledger_raw = json.loads(ledger_path.read_text(encoding="utf-8")) if ledger_path.exists() else {"events": {}, "stats": {}}
    ledger_events = ledger_raw.get("events") or {}
    ledger_stats = ledger_raw.get("stats") or {
        "total": len(ledger_events),
        "graded": sum(1 for e in ledger_events.values() if isinstance(e, dict) and e.get("actual")),
        "pending": sum(1 for e in ledger_events.values() if isinstance(e, dict) and not e.get("actual")),
    }

    # Load previous champion & history
    weights_path = base_dir / MODEL_WEIGHTS_JS
    champion: dict[str, Any] | None = None
    if weights_path.exists():
        try:
            champion = load_js_var(weights_path, "FOOTYMODEL")
        except Exception:
            champion = None

    hist_path = cache_dir / MODEL_HISTORY_FILE
    history: list[dict[str, Any]] = []
    if hist_path.exists():
        try:
            history = json.loads(hist_path.read_text(encoding="utf-8"))
            if not isinstance(history, list):
                history = []
        except Exception:
            history = []

    print("Extracting strictly causal, odds-independent chronological features...")
    all_samples, upcoming_samples, state_ctx = extract_all_features(data, fixtures, ledger_events)

    hist_samples = [s for s in all_samples if not s["is_2627"]]
    eval_samples = [s for s in all_samples if s["is_2627"]]
    n_total = len(all_samples)
    n_eval = len(eval_samples)
    print(f"Prepared {n_total:,} completed matches ({len(hist_samples):,} historical + {n_eval:,} 26/27) & {len(upcoming_samples)} upcoming.")

    if n_eval < 100:
        print("Not enough 26/27 matches for walk-forward evaluation.", file=sys.stderr)
        return 1

    # ── Strictly Causal Expanding-Window Walk-Forward Folds across 26/27 ──
    N_FOLDS = 6
    fold_bounds = np.linspace(0, n_eval, N_FOLDS + 1, dtype=int)

    oof_t2_1x2 = np.zeros((n_eval, 3), dtype=np.float64)
    oof_t2_ht05 = np.zeros(n_eval, dtype=np.float64)
    oof_t2_ht15 = np.zeros(n_eval, dtype=np.float64)
    oof_t2_c10 = np.zeros(n_eval, dtype=np.float64)
    oof_t2_btts = np.zeros(n_eval, dtype=np.float64)
    oof_t2_draw = np.zeros(n_eval, dtype=np.float64)
    oof_t2_o25 = np.zeros(n_eval, dtype=np.float64)

    oof_ml_1x2 = np.zeros((n_eval, 3), dtype=np.float64)
    oof_ml_ht05 = np.zeros(n_eval, dtype=np.float64)
    oof_ml_ht15 = np.zeros(n_eval, dtype=np.float64)
    oof_ml_c10 = np.zeros(n_eval, dtype=np.float64)
    oof_ml_btts = np.zeros(n_eval, dtype=np.float64)
    oof_ml_draw = np.zeros(n_eval, dtype=np.float64)
    oof_ml_o25 = np.zeros(n_eval, dtype=np.float64)

    print(f"Running {N_FOLDS}-fold strictly expanding temporal walk-forward training on 26/27...")
    for f_idx in range(N_FOLDS):
        lo, hi = int(fold_bounds[f_idx]), int(fold_bounds[f_idx + 1])
        train_rows = hist_samples + eval_samples[:lo]
        val_rows = eval_samples[lo:hi]
        if not val_rows:
            continue

        # Tier 2 fitted ONLY on strictly prior matches
        fold_lg_params = fit_league_parameters(train_rows)
        t2_1x2, t2_ht05, t2_ht15, t2_c10, t2_btts, t2_draw, t2_o25 = compute_tier2_predictions(val_rows, fold_lg_params)
        oof_t2_1x2[lo:hi] = t2_1x2
        oof_t2_ht05[lo:hi] = t2_ht05
        oof_t2_ht15[lo:hi] = t2_ht15
        oof_t2_c10[lo:hi] = t2_c10
        oof_t2_btts[lo:hi] = t2_btts
        oof_t2_draw[lo:hi] = t2_draw
        oof_t2_o25[lo:hi] = t2_o25

        # Tier 3 stacked GBDT + LogReg fitted ONLY on strictly prior matches
        X1_tr = np.array([r["x_1x2"] for r in train_rows], dtype=np.float64)
        y1_tr = np.array([r["y_1x2"] for r in train_rows], dtype=np.int32)
        w_tr = np.array([r["weight"] for r in train_rows], dtype=np.float64)
        X1_va = np.array([r["x_1x2"] for r in val_rows], dtype=np.float64)
        oof_ml_1x2[lo:hi] = fit_predict_stack_multiclass(X1_tr, y1_tr, w_tr, X1_va)

        Xh_tr = np.array([r["x_ht"] for r in train_rows], dtype=np.float64)
        yh05_tr = np.array([r["y_ht05"] for r in train_rows], dtype=np.int32)
        yh15_tr = np.array([r["y_ht15"] for r in train_rows], dtype=np.int32)
        Xh_va = np.array([r["x_ht"] for r in val_rows], dtype=np.float64)
        oof_ml_ht05[lo:hi] = fit_predict_stack_binary(Xh_tr, yh05_tr, w_tr, Xh_va)
        oof_ml_ht15[lo:hi] = fit_predict_stack_binary(Xh_tr, yh15_tr, w_tr, Xh_va)

        c_tr_rows = [r for r in train_rows if r["has_corners"]]
        Xc_tr = np.array([r["x_c10"] for r in c_tr_rows], dtype=np.float64)
        yc_tr = np.array([r["y_c10"] for r in c_tr_rows], dtype=np.int32)
        wc_tr = np.array([r["weight"] for r in c_tr_rows], dtype=np.float64)
        Xc_va = np.array([r["x_c10"] for r in val_rows], dtype=np.float64)
        oof_ml_c10[lo:hi] = fit_predict_stack_binary(Xc_tr, yc_tr, wc_tr, Xc_va)

        Xb_tr = np.array([r["x_btts"] for r in train_rows], dtype=np.float64)
        yb_tr = np.array([r["y_btts"] for r in train_rows], dtype=np.int32)
        Xb_va = np.array([r["x_btts"] for r in val_rows], dtype=np.float64)
        oof_ml_btts[lo:hi] = fit_predict_stack_binary(Xb_tr, yb_tr, w_tr, Xb_va)

        Xd_tr = np.array([r["x_draw"] for r in train_rows], dtype=np.float64)
        yd_tr = np.array([r["y_draw"] for r in train_rows], dtype=np.int32)
        Xd_va = np.array([r["x_draw"] for r in val_rows], dtype=np.float64)
        oof_ml_draw[lo:hi] = fit_predict_stack_binary(Xd_tr, yd_tr, w_tr, Xd_va)

        Xo_tr = np.array([r["x_o25"] for r in train_rows], dtype=np.float64)
        yo_tr = np.array([r["y_o25"] for r in train_rows], dtype=np.int32)
        Xo_va = np.array([r["x_o25"] for r in val_rows], dtype=np.float64)
        oof_ml_o25[lo:hi] = fit_predict_stack_binary(Xo_tr, yo_tr, w_tr, Xo_va)

    # Targets & Baselines (static v2 physics / legacy flat formulas)
    y_1x2 = np.array([r["y_1x2"] for r in eval_samples], dtype=np.int32)
    y_ht05 = np.array([r["y_ht05"] for r in eval_samples], dtype=np.int32)
    y_ht15 = np.array([r["y_ht15"] for r in eval_samples], dtype=np.int32)
    c_mask = np.array([r["has_corners"] for r in eval_samples], dtype=bool)
    y_c10 = np.array([r["y_c10"] for r in eval_samples], dtype=np.int32)
    y_btts = np.array([r["y_btts"] for r in eval_samples], dtype=np.int32)
    y_draw = np.array([r["y_draw"] for r in eval_samples], dtype=np.int32)
    y_o25 = np.array([r["y_o25"] for r in eval_samples], dtype=np.int32)

    base_1x2 = np.array([[r["base_p_h"], r["base_p_d"], r["base_p_a"]] for r in eval_samples], dtype=np.float64)
    base_ht05 = np.array([r["legacy_ht05"] for r in eval_samples], dtype=np.float64)
    base_ht15 = np.array([r["p_ht15_param"] for r in eval_samples], dtype=np.float64)
    base_c10 = np.array([r["legacy_c10"] for r in eval_samples], dtype=np.float64)
    base_btts = np.array([r["p_btts_param"] for r in eval_samples], dtype=np.float64)
    base_draw_arr = np.array([r["p_draw_param"] for r in eval_samples], dtype=np.float64)
    base_o25 = np.array([r["p_o25_param"] for r in eval_samples], dtype=np.float64)
    legacy_btts_arr = np.array([r["legacy_btts"] for r in eval_samples], dtype=np.float64)

    # Optimize Challenger blend weights on first half of 26/27 OOF, evaluate cleanly on ALL 26/27 OOF
    split_mid = n_eval // 2
    w1_ml, t1_cal = find_optimal_blend_multiclass(oof_t2_1x2[:split_mid], oof_ml_1x2[:split_mid], y_1x2[:split_mid])
    wh05_ml, _, bh05 = find_optimal_blend_binary(oof_t2_ht05[:split_mid], oof_ml_ht05[:split_mid], y_ht05[:split_mid])
    wh15_ml, _, bh15 = find_optimal_blend_binary(oof_t2_ht15[:split_mid], oof_ml_ht15[:split_mid], y_ht15[:split_mid])
    c_mid_m = c_mask[:split_mid]
    wc10_ml, _, bc10 = find_optimal_blend_binary(oof_t2_c10[:split_mid][c_mid_m], oof_ml_c10[:split_mid][c_mid_m], y_c10[:split_mid][c_mid_m])
    wbtts_ml, _, bbtts = find_optimal_blend_binary(oof_t2_btts[:split_mid], oof_ml_btts[:split_mid], y_btts[:split_mid])
    wdraw_ml, _, bdraw = find_optimal_blend_binary(
        oof_t2_draw[:split_mid], oof_ml_draw[:split_mid], y_draw[:split_mid], max_w=0.40
    )
    wo25_ml, _, bo25 = find_optimal_blend_binary(oof_t2_o25[:split_mid], oof_ml_o25[:split_mid], y_o25[:split_mid])

    # Apply learned blends across full chronological 26/27 OOF
    chal_1x2 = apply_temp_multiclass((1.0 - w1_ml) * oof_t2_1x2 + w1_ml * oof_ml_1x2, t1_cal)
    chal_ht05 = apply_logit_cal((1.0 - wh05_ml) * oof_t2_ht05 + wh05_ml * oof_ml_ht05, 1.0, bh05)
    chal_ht15 = apply_logit_cal((1.0 - wh15_ml) * oof_t2_ht15 + wh15_ml * oof_ml_ht15, 1.0, bh15)
    chal_c10 = apply_logit_cal((1.0 - wc10_ml) * oof_t2_c10 + wc10_ml * oof_ml_c10, 1.0, bc10)
    chal_btts = apply_logit_cal((1.0 - wbtts_ml) * oof_t2_btts + wbtts_ml * oof_ml_btts, 1.0, bbtts)
    chal_draw = apply_logit_cal((1.0 - wdraw_ml) * oof_t2_draw + wdraw_ml * oof_ml_draw, 1.0, bdraw)
    chal_o25 = apply_logit_cal((1.0 - wo25_ml) * oof_t2_o25 + wo25_ml * oof_ml_o25, 1.0, bo25)

    # Compute Metrics: Baseline vs Challenger
    m_base = {
        "1x2": multiclass_metrics(base_1x2, y_1x2),
        "ht05": binary_metrics(base_ht05, y_ht05, 0.65),
        "ht15": binary_metrics(base_ht15, y_ht15, 0.45),
        "c10": binary_metrics(base_c10[c_mask], y_c10[c_mask], 0.50),
        "btts": binary_metrics(base_btts, y_btts, BTTS_QUAL_THRESH),
        "draw": binary_metrics(base_draw_arr, y_draw, DRAW_QUAL_THRESH),
        "o25": binary_metrics(base_o25, y_o25, O25_QUAL_THRESH),
    }
    m_chal = {
        "1x2": multiclass_metrics(chal_1x2, y_1x2),
        "ht05": binary_metrics(chal_ht05, y_ht05, 0.65),
        "ht15": binary_metrics(chal_ht15, y_ht15, 0.45),
        "c10": binary_metrics(chal_c10[c_mask], y_c10[c_mask], 0.50),
        "btts": binary_metrics(chal_btts, y_btts, BTTS_QUAL_THRESH),
        "draw": binary_metrics(chal_draw, y_draw, DRAW_QUAL_THRESH),
        "o25": binary_metrics(chal_o25, y_o25, O25_QUAL_THRESH),
    }
    m_btts_legacy = binary_metrics(legacy_btts_arr, y_btts, BTTS_QUAL_THRESH)

    # Apples-to-apples Champion vs Challenger Gate (re-evaluates active Champion on identical overlapping OOF matches
    # using strictly causal out-of-fold oof_t2_* rather than full-history champion["leagues"] to avoid in-sample lookahead!)
    prev_markets = (champion or {}).get("markets") or {}
    champ_oof_map = (champion or {}).get("oof2627") or {}

    def _eval_rescored_champion(mk: str) -> tuple[dict[str, float] | None, dict[str, float], dict[str, float]]:
        """Return (champ_metrics_on_overlap, chal_metrics_on_overlap, base_metrics_on_overlap) for apples-to-apples gate."""
        prev_m = prev_markets.get(mk)
        if not champion or not prev_m or not prev_m.get("params") or not champ_oof_map:
            return None, m_chal[mk], m_base[mk]
        req_len = 10 if mk == "o25" else (9 if mk == "draw" else 7)
        ov_idx = [
            idx
            for idx, r in enumerate(eval_samples)
            if r["match_key"] in champ_oof_map
            and isinstance(champ_oof_map[r["match_key"]], list)
            and len(champ_oof_map[r["match_key"]]) >= req_len
            and (r["has_corners"] if mk == "c10" else True)
        ]
        if len(ov_idx) < 100:
            return None, m_chal[mk], m_base[mk]
        ov = np.array(ov_idx, dtype=np.int32)
        p_cfg = prev_m["params"]
        w_prev = float(p_cfg.get("wML") or 0.0)

        if mk == "1x2":
            c_ml = np.array(
                [[champ_oof_map[eval_samples[k]["match_key"]][0] / 1000.0,
                  champ_oof_map[eval_samples[k]["match_key"]][1] / 1000.0,
                  champ_oof_map[eval_samples[k]["match_key"]][2] / 1000.0] for k in ov_idx],
                dtype=np.float64,
            )
            c_mix = np.clip((1.0 - w_prev) * oof_t2_1x2[ov] + w_prev * c_ml, EPS, 1.0 - EPS)
            c_mix = c_mix / c_mix.sum(axis=1, keepdims=True)
            c_pred = apply_temp_multiclass(c_mix, float(p_cfg.get("temp") or 1.0))
            return (
                multiclass_metrics(c_pred, y_1x2[ov]),
                multiclass_metrics(chal_1x2[ov], y_1x2[ov]),
                multiclass_metrics(base_1x2[ov], y_1x2[ov]),
            )

        vec_pos = {"ht05": 3, "ht15": 4, "c10": 5, "btts": 6, "draw": 8, "o25": 9}[mk]
        thresh = {"ht05": 0.65, "ht15": 0.45, "c10": 0.50, "btts": BTTS_QUAL_THRESH, "draw": DRAW_QUAL_THRESH, "o25": O25_QUAL_THRESH}[mk]
        t2_map = {"ht05": oof_t2_ht05, "ht15": oof_t2_ht15, "c10": oof_t2_c10, "btts": oof_t2_btts, "draw": oof_t2_draw, "o25": oof_t2_o25}[mk]
        chal_map = {"ht05": chal_ht05, "ht15": chal_ht15, "c10": chal_c10, "btts": chal_btts, "draw": chal_draw, "o25": chal_o25}[mk]
        base_map = {"ht05": base_ht05, "ht15": base_ht15, "c10": base_c10, "btts": base_btts, "draw": base_draw_arr, "o25": base_o25}[mk]
        y_map = {"ht05": y_ht05, "ht15": y_ht15, "c10": y_c10, "btts": y_btts, "draw": y_draw, "o25": y_o25}[mk]

        c_ml_b = np.array([champ_oof_map[eval_samples[k]["match_key"]][vec_pos] / 1000.0 for k in ov_idx], dtype=np.float64)
        c_pred_b = apply_logit_cal((1.0 - w_prev) * t2_map[ov] + w_prev * c_ml_b, 1.0, float(p_cfg.get("bias") or 0.0))
        return (
            binary_metrics(c_pred_b, y_map[ov], thresh),
            binary_metrics(chal_map[ov], y_map[ov], thresh),
            binary_metrics(base_map[ov], y_map[ov], thresh),
        )

    promoted_flags: dict[str, bool] = {}
    final_market_cfg: dict[str, dict[str, Any]] = {}
    chal_cfgs = {
        "1x2": {"wML": w1_ml, "temp": t1_cal},
        "ht05": {"wML": wh05_ml, "bias": bh05},
        "ht15": {"wML": wh15_ml, "bias": bh15},
        "c10": {"wML": wc10_ml, "bias": bc10},
        "btts": {"wML": wbtts_ml, "bias": bbtts},
        "draw": {"wML": wdraw_ml, "bias": bdraw},
        "o25": {"wML": wo25_ml, "bias": bo25},
    }

    ALL_MARKETS = ("1x2", "ht05", "ht15", "c10", "btts", "draw", "o25")
    print("\n=== STRICT ZERO-LOOKAHEAD 26/27 WALK-FORWARD BENCHMARK ===")
    for mk in ALL_MARKETS:
        bm = m_base[mk]
        cm = m_chal[mk]
        prev_m = prev_markets.get(mk)
        champ_ov, chal_ov, base_ov = _eval_rescored_champion(mk)
        promote = should_promote_challenger(
            market=mk,
            base_metrics=base_ov,
            chal_metrics=chal_ov,
            champ_oof_metrics=champ_ov,
            has_champion=bool(champion is not None and prev_m is not None),
            prev_params=prev_m.get("params") if prev_m else None,
            force_promote=force_promote,
        )
        promoted_flags[mk] = bool(promote)

        default_cfg = {"wML": 0.0, "temp": 1.0} if mk == "1x2" else {"wML": 0.0, "bias": 0.0}
        chosen_cfg = chal_cfgs[mk] if promote else (prev_m.get("params") if prev_m else default_cfg)
        final_market_cfg[mk] = {
            "promoted": bool(promote),
            "nEval": n_eval,
            "params": chosen_cfg,
            "baseline": bm,
            "challenger": cm,
        }
        status_lbl = "PROMOTED" if promote else "KEPT CHAMPION"
        champ_note = f" (ChampLL={champ_ov['ll']:.4f})" if champ_ov else " (Bootstrap)"
        print(
            f"  [{mk.upper():4s}] Base LL={bm['ll']:.4f} Brier={bm['brier']:.4f}  -->  "
            f"Self-Learn LL={cm['ll']:.4f} Brier={cm['brier']:.4f} (wML={chal_cfgs[mk]['wML']:.2f}){champ_note} | {status_lbl}"
        )
    print(
        f"  [BTTS ref] Flat team/H2H LL={m_btts_legacy['ll']:.4f} Brier={m_btts_legacy['brier']:.4f} | "
        f"Actual={m_chal['btts']['actual']:.1f}% MeanP={m_chal['btts']['mean_p']:.1f}% "
        f">={int(round(BTTS_QUAL_THRESH * 100))}% Hit={m_chal['btts']['q_hit']:.1f}% ({m_chal['btts']['q_n']})"
    )
    print(
        f"  [DRAW ref] Actual={m_chal['draw']['actual']:.1f}% MeanP={m_chal['draw']['mean_p']:.1f}% "
        f">={int(round(DRAW_QUAL_THRESH * 100))}% Hit={m_chal['draw']['q_hit']:.1f}% ({m_chal['draw']['q_n']})"
    )
    u25_mask = (1.0 - chal_o25) >= O25_QUAL_THRESH
    u25_hit = float(np.mean(1 - y_o25[u25_mask]) * 100.0) if np.any(u25_mask) else 0.0
    print(
        f"  [O2.5 ref] Actual={m_chal['o25']['actual']:.1f}% MeanP={m_chal['o25']['mean_p']:.1f}% "
        f">={int(round(O25_QUAL_THRESH * 100))}% Hit={m_chal['o25']['q_hit']:.1f}% ({m_chal['o25']['q_n']}) | "
        f"U2.5>={int(round(O25_QUAL_THRESH * 100))}% Hit={u25_hit:.1f}% ({int(np.sum(u25_mask))})"
    )

    # ── Fit Final Full-History Models (19/20 - Today) for Upcoming Fixtures ──
    print("\nFitting full-history Tier 2 + Tier 3 models for upcoming fixtures...")
    final_league_params = fit_league_parameters(all_samples)

    X1_all = np.array([r["x_1x2"] for r in all_samples], dtype=np.float64)
    y1_all = np.array([r["y_1x2"] for r in all_samples], dtype=np.int32)
    w_all = np.array([r["weight"] for r in all_samples], dtype=np.float64)

    Xh_all = np.array([r["x_ht"] for r in all_samples], dtype=np.float64)
    yh05_all = np.array([r["y_ht05"] for r in all_samples], dtype=np.int32)
    yh15_all = np.array([r["y_ht15"] for r in all_samples], dtype=np.int32)

    c_all_rows = [r for r in all_samples if r["has_corners"]]
    Xc_all = np.array([r["x_c10"] for r in c_all_rows], dtype=np.float64)
    yc_all = np.array([r["y_c10"] for r in c_all_rows], dtype=np.int32)
    wc_all = np.array([r["weight"] for r in c_all_rows], dtype=np.float64)

    Xb_all = np.array([r["x_btts"] for r in all_samples], dtype=np.float64)
    yb_all = np.array([r["y_btts"] for r in all_samples], dtype=np.int32)

    Xd_all = np.array([r["x_draw"] for r in all_samples], dtype=np.float64)
    yd_all = np.array([r["y_draw"] for r in all_samples], dtype=np.int32)

    Xo_all = np.array([r["x_o25"] for r in all_samples], dtype=np.float64)
    yo_all = np.array([r["y_o25"] for r in all_samples], dtype=np.int32)

    # Build cup-aware upcoming & completed backtest samples (strictly separate from domestic corpus)
    full_cup_form = compute_cup_form_map(cup_results)
    cup_up_samples: list[dict[str, Any]] = [
        build_cup_sample(cf, state_ctx, full_cup_form, cup_comp_meta, apply_safeguard=True)
        for cf in cup_fixtures
        if cf.get("home") and cf.get("away")
    ]
    cup_res_safe_samples: list[dict[str, Any]] = []
    cup_res_raw_samples: list[dict[str, Any]] = []
    for cr in cup_results:
        if not cr.get("home") or not cr.get("away"):
            continue
        prior_form = compute_cup_form_map(cup_results, before_date_int=date_key_int(cr.get("date") or ""))
        s_safe = build_cup_sample(cr, state_ctx, prior_form, cup_comp_meta, apply_safeguard=True)
        s_raw = build_cup_sample(cr, state_ctx, {}, cup_comp_meta, apply_safeguard=False)
        ftr = str(cr.get("ftr") or "D")
        cr_fthg = int(cr.get("fthg") or 0)
        cr_ftag = int(cr.get("ftag") or 0)
        ht_tot = int(cr.get("hthg") or 0) + int(cr.get("htag") or 0)
        tc = int(cr.get("tc") or 0)
        for obj in (s_safe, s_raw):
            obj["y_1x2"] = 0 if ftr == "H" else (1 if ftr == "D" else 2)
            obj["y_draw"] = 1 if ftr == "D" else 0
            obj["y_ht05"] = 1 if ht_tot >= 1 else 0
            obj["y_ht15"] = 1 if ht_tot >= 2 else 0
            obj["y_c10"] = 1 if tc >= 10 else 0
            obj["y_btts"] = 1 if (cr_fthg >= 1 and cr_ftag >= 1) else 0
            obj["y_o25"] = 1 if (cr_fthg + cr_ftag) >= 3 else 0
            obj["has_corners"] = tc > 0
        cup_res_safe_samples.append(s_safe)
        cup_res_raw_samples.append(s_raw)

    # Batch-score domestic upcoming + cup upcoming + completed cup matches in a single full-history fit
    batch_rows = upcoming_samples + cup_up_samples + cup_res_safe_samples
    upcoming_out: dict[str, list[int]] = {}
    upcoming_cups_out: dict[str, list[int]] = {}
    cup_metrics_out: dict[str, Any] = {}

    if batch_rows:
        X1_b = np.array([r["x_1x2"] for r in batch_rows], dtype=np.float64)
        Xh_b = np.array([r["x_ht"] for r in batch_rows], dtype=np.float64)
        Xc_b = np.array([r["x_c10"] for r in batch_rows], dtype=np.float64)
        Xb_b = np.array([r["x_btts"] for r in batch_rows], dtype=np.float64)
        Xd_b = np.array([r["x_draw"] for r in batch_rows], dtype=np.float64)
        Xo_b = np.array([r["x_o25"] for r in batch_rows], dtype=np.float64)

        b_ml_1x2 = fit_predict_stack_multiclass(X1_all, y1_all, w_all, X1_b)
        b_ml_ht05 = fit_predict_stack_binary(Xh_all, yh05_all, w_all, Xh_b)
        b_ml_ht15 = fit_predict_stack_binary(Xh_all, yh15_all, w_all, Xh_b)
        b_ml_c10 = fit_predict_stack_binary(Xc_all, yc_all, wc_all, Xc_b)
        b_ml_btts = fit_predict_stack_binary(Xb_all, yb_all, w_all, Xb_b)
        b_ml_draw = fit_predict_stack_binary(Xd_all, yd_all, w_all, Xd_b)
        b_ml_o25 = fit_predict_stack_binary(Xo_all, yo_all, w_all, Xo_b)

        n_dom = len(upcoming_samples)
        n_cup_up = len(cup_up_samples)

        for i in range(n_dom):
            r = upcoming_samples[i]
            # Compact integer tenths-of-percent (10-element v4 vector):
            # [mlH, mlD, mlA, mlHt05, mlHt15, mlC10, mlBtts, lamC_x10, mlDraw, mlO25]
            upcoming_out[r["fix_key"]] = [
                int(round(b_ml_1x2[i, 0] * 1000)),
                int(round(b_ml_1x2[i, 1] * 1000)),
                int(round(b_ml_1x2[i, 2] * 1000)),
                int(round(b_ml_ht05[i] * 1000)),
                int(round(b_ml_ht15[i] * 1000)),
                int(round(b_ml_c10[i] * 1000)),
                int(round(b_ml_btts[i] * 1000)),
                int(round(r["lam_corners"] * 10)),
                int(round(b_ml_draw[i] * 1000)),
                int(round(b_ml_o25[i] * 1000)),
            ]

        for j in range(n_cup_up):
            idx_b = n_dom + j
            r = cup_up_samples[j]
            upcoming_cups_out[r["fix_key"]] = [
                int(round(b_ml_1x2[idx_b, 0] * 1000)),
                int(round(b_ml_1x2[idx_b, 1] * 1000)),
                int(round(b_ml_1x2[idx_b, 2] * 1000)),
                int(round(b_ml_ht05[idx_b] * 1000)),
                int(round(b_ml_ht15[idx_b] * 1000)),
                int(round(b_ml_c10[idx_b] * 1000)),
                int(round(b_ml_btts[idx_b] * 1000)),
                int(round(r["lam_corners"] * 10)),
                int(round(b_ml_draw[idx_b] * 1000)),
                int(round(b_ml_o25[idx_b] * 1000)),
            ]

        if cup_res_safe_samples:
            off_res = n_dom + n_cup_up
            y_c_1x2 = np.array([r["y_1x2"] for r in cup_res_safe_samples], dtype=np.int32)
            y_c_ht05 = np.array([r["y_ht05"] for r in cup_res_safe_samples], dtype=np.int32)
            y_c_ht15 = np.array([r["y_ht15"] for r in cup_res_safe_samples], dtype=np.int32)
            y_c_btts = np.array([r["y_btts"] for r in cup_res_safe_samples], dtype=np.int32)
            y_c_draw = np.array([r["y_draw"] for r in cup_res_safe_samples], dtype=np.int32)
            y_c_o25 = np.array([r["y_o25"] for r in cup_res_safe_samples], dtype=np.int32)

            p_raw_1x2 = np.array([r["p_1x2"] for r in cup_res_raw_samples], dtype=np.float64)
            p_raw_ht05 = np.array([r["p_ht05_param"] for r in cup_res_raw_samples], dtype=np.float64)
            p_raw_ht15 = np.array([r["p_ht15_param"] for r in cup_res_raw_samples], dtype=np.float64)
            p_raw_btts = np.array([r["p_btts_param"] for r in cup_res_raw_samples], dtype=np.float64)

            p_safe_base = np.array([r["p_1x2"] for r in cup_res_safe_samples], dtype=np.float64)
            p_safe_ml = b_ml_1x2[off_res:]
            m1_p = final_market_cfg["1x2"]["params"]
            w1_c = float(m1_p.get("wML") or 0.0)
            p_safe_blend = np.clip((1.0 - w1_c) * p_safe_base + w1_c * p_safe_ml, EPS, 1.0 - EPS)
            p_safe_blend = p_safe_blend / p_safe_blend.sum(axis=1, keepdims=True)
            p_safe_blend = apply_temp_multiclass(p_safe_blend, float(m1_p.get("temp") or 1.0))

            mh05_p = final_market_cfg["ht05"]["params"]
            wh05_c = float(mh05_p.get("wML") or 0.0)
            p_safe_ht05 = apply_logit_cal(
                (1.0 - wh05_c) * np.array([r["p_ht05_param"] for r in cup_res_safe_samples]) + wh05_c * b_ml_ht05[off_res:],
                1.0,
                float(mh05_p.get("bias") or 0.0),
            )
            mh15_p = final_market_cfg["ht15"]["params"]
            wh15_c = float(mh15_p.get("wML") or 0.0)
            p_safe_ht15 = apply_logit_cal(
                (1.0 - wh15_c) * np.array([r["p_ht15_param"] for r in cup_res_safe_samples]) + wh15_c * b_ml_ht15[off_res:],
                1.0,
                float(mh15_p.get("bias") or 0.0),
            )
            mb_p = final_market_cfg["btts"]["params"]
            wb_c = float(mb_p.get("wML") or 0.0)
            p_safe_btts = apply_logit_cal(
                (1.0 - wb_c) * np.array([r["p_btts_param"] for r in cup_res_safe_samples]) + wb_c * b_ml_btts[off_res:],
                1.0,
                float(mb_p.get("bias") or 0.0),
            )
            md_p = final_market_cfg["draw"]["params"]
            wd_c = float(md_p.get("wML") or 0.0)
            p_safe_draw = apply_logit_cal(
                (1.0 - wd_c) * np.array([r["p_draw_param"] for r in cup_res_safe_samples]) + wd_c * b_ml_draw[off_res:],
                1.0,
                float(md_p.get("bias") or 0.0),
            )
            mo_p = final_market_cfg["o25"]["params"]
            wo_c = float(mo_p.get("wML") or 0.0)
            p_safe_o25 = apply_logit_cal(
                (1.0 - wo_c) * np.array([r["p_o25_param"] for r in cup_res_safe_samples]) + wo_c * b_ml_o25[off_res:],
                1.0,
                float(mo_p.get("bias") or 0.0),
            )

            m_cup_raw_1x2 = multiclass_metrics(p_raw_1x2, y_c_1x2)
            m_cup_safe_1x2 = multiclass_metrics(p_safe_blend, y_c_1x2)
            m_cup_raw_ht05 = binary_metrics(p_raw_ht05, y_c_ht05, 0.65)
            m_cup_safe_ht05 = binary_metrics(p_safe_ht05, y_c_ht05, 0.65)
            m_cup_safe_ht15 = binary_metrics(p_safe_ht15, y_c_ht15, 0.45)
            m_cup_raw_btts = binary_metrics(p_raw_btts, y_c_btts, BTTS_QUAL_THRESH)
            m_cup_safe_btts = binary_metrics(p_safe_btts, y_c_btts, BTTS_QUAL_THRESH)
            m_cup_safe_draw = binary_metrics(p_safe_draw, y_c_draw, DRAW_QUAL_THRESH)
            m_cup_safe_o25 = binary_metrics(p_safe_o25, y_c_o25, O25_QUAL_THRESH)

            # Cross-tier subset metrics (where domestic vs lower-tier safeguard really shines)
            ct_idx = [idx for idx, r in enumerate(cup_res_safe_samples) if r["home_tier"] != r["away_tier"]]
            ct_summary: dict[str, Any] = {}
            if ct_idx:
                m_ct_raw = multiclass_metrics(p_raw_1x2[ct_idx], y_c_1x2[ct_idx])
                m_ct_safe = multiclass_metrics(p_safe_blend[ct_idx], y_c_1x2[ct_idx])
                ct_summary = {"n": len(ct_idx), "raw": m_ct_raw, "cupAware": m_ct_safe}

            cup_metrics_out = {
                "nCompleted": len(cup_res_safe_samples),
                "nUpcoming": n_cup_up,
                "1x2": {"raw": m_cup_raw_1x2, "cupAware": m_cup_safe_1x2},
                "crossTier1x2": ct_summary,
                "ht05": {"raw": m_cup_raw_ht05, "cupAware": m_cup_safe_ht05},
                "ht15": {"cupAware": m_cup_safe_ht15},
                "btts": {"raw": m_cup_raw_btts, "cupAware": m_cup_safe_btts},
                "draw": {"cupAware": m_cup_safe_draw},
                "o25": {"cupAware": m_cup_safe_o25},
            }

            print("\n=== DOMESTIC CUPS 26/27 COMPLETED BACKTEST (RAW LEAGUE vs CUP-AWARE SAFEGUARD) ===")
            print(
                f"  [ALL  n={len(cup_res_safe_samples):2d}] 1X2 Raw LL={m_cup_raw_1x2['ll']:.4f} Acc={m_cup_raw_1x2['acc']:.1f}%  -->  "
                f"Cup-Aware LL={m_cup_safe_1x2['ll']:.4f} Acc={m_cup_safe_1x2['acc']:.1f}% (Brier {m_cup_raw_1x2['brier']:.4f} -> {m_cup_safe_1x2['brier']:.4f})"
            )
            if ct_summary:
                print(
                    f"  [TIER n={ct_summary['n']:2d}] 1X2 Raw LL={ct_summary['raw']['ll']:.4f} Acc={ct_summary['raw']['acc']:.1f}%  -->  "
                    f"Cup-Aware LL={ct_summary['cupAware']['ll']:.4f} Acc={ct_summary['cupAware']['acc']:.1f}% (Brier {ct_summary['raw']['brier']:.4f} -> {ct_summary['cupAware']['brier']:.4f})"
                )
            print(
                f"  [1H O0.5  ] Raw LL={m_cup_raw_ht05['ll']:.4f}  -->  Cup-Aware LL={m_cup_safe_ht05['ll']:.4f} "
                f"(Actual {m_cup_safe_ht05['actual']:.1f}%, MeanP {m_cup_safe_ht05['mean_p']:.1f}%, >=65% Hit {m_cup_safe_ht05['q_hit']:.1f}% [{m_cup_safe_ht05['q_n']}])"
            )
            print(
                f"  [1H O1.5  ] Cup-Aware LL={m_cup_safe_ht15['ll']:.4f} "
                f"(Actual {m_cup_safe_ht15['actual']:.1f}%, MeanP {m_cup_safe_ht15['mean_p']:.1f}%, >=45% Hit {m_cup_safe_ht15['q_hit']:.1f}% [{m_cup_safe_ht15['q_n']}])"
            )
            print(
                f"  [BTTS YES ] Raw LL={m_cup_raw_btts['ll']:.4f}  -->  Cup-Aware LL={m_cup_safe_btts['ll']:.4f} "
                f"(Actual {m_cup_safe_btts['actual']:.1f}%, MeanP {m_cup_safe_btts['mean_p']:.1f}%, >={int(round(BTTS_QUAL_THRESH * 100))}% Hit {m_cup_safe_btts['q_hit']:.1f}% [{m_cup_safe_btts['q_n']}])"
            )
            print(
                f"  [DRAW SPEC] Cup-Aware LL={m_cup_safe_draw['ll']:.4f} "
                f"(Actual {m_cup_safe_draw['actual']:.1f}%, MeanP {m_cup_safe_draw['mean_p']:.1f}%, >={int(round(DRAW_QUAL_THRESH * 100))}% Hit {m_cup_safe_draw['q_hit']:.1f}% [{m_cup_safe_draw['q_n']}])"
            )
            print(
                f"  [OVER 2.5 ] Cup-Aware LL={m_cup_safe_o25['ll']:.4f} "
                f"(Actual {m_cup_safe_o25['actual']:.1f}%, MeanP {m_cup_safe_o25['mean_p']:.1f}%, >={int(round(O25_QUAL_THRESH * 100))}% Hit {m_cup_safe_o25['q_hit']:.1f}% [{m_cup_safe_o25['q_n']}])"
            )

    # Compact causal OOF Tier 3 ML predictions for completed 26/27 Results verification
    # If a market kept the previous Champion's params & OOF, preserve its previous OOF entries on overlapping matches
    oof_out: dict[str, list[int]] = {}
    for i, r in enumerate(eval_samples):
        mk_key = r["match_key"]
        if not mk_key:
            continue
        prev_vec = champ_oof_map.get(mk_key) if isinstance(champ_oof_map.get(mk_key), list) else None
        v0 = int(round(oof_ml_1x2[i, 0] * 1000)) if (promoted_flags["1x2"] or not prev_vec or len(prev_vec) < 3) else int(prev_vec[0])
        v1 = int(round(oof_ml_1x2[i, 1] * 1000)) if (promoted_flags["1x2"] or not prev_vec or len(prev_vec) < 3) else int(prev_vec[1])
        v2 = int(round(oof_ml_1x2[i, 2] * 1000)) if (promoted_flags["1x2"] or not prev_vec or len(prev_vec) < 3) else int(prev_vec[2])
        v3 = int(round(oof_ml_ht05[i] * 1000)) if (promoted_flags["ht05"] or not prev_vec or len(prev_vec) < 4) else int(prev_vec[3])
        v4 = int(round(oof_ml_ht15[i] * 1000)) if (promoted_flags["ht15"] or not prev_vec or len(prev_vec) < 5) else int(prev_vec[4])
        v5 = int(round(oof_ml_c10[i] * 1000)) if (promoted_flags["c10"] or not prev_vec or len(prev_vec) < 6) else int(prev_vec[5])
        v6 = int(round(oof_ml_btts[i] * 1000)) if (promoted_flags["btts"] or not prev_vec or len(prev_vec) < 7) else int(prev_vec[6])
        v7 = int(round(r["lam_corners"] * 10))
        v8 = int(round(oof_ml_draw[i] * 1000)) if (promoted_flags["draw"] or not prev_vec or len(prev_vec) < 9) else int(prev_vec[8])
        v9 = int(round(oof_ml_o25[i] * 1000)) if (promoted_flags["o25"] or not prev_vec or len(prev_vec) < 10) else int(prev_vec[9])
        oof_out[mk_key] = [v0, v1, v2, v3, v4, v5, v6, v7, v8, v9]

    prev_gen = int((champion or {}).get("generation") or 0)
    any_promoted = any(promoted_flags.values())
    new_gen = prev_gen + 1 if (any_promoted or prev_gen == 0) else prev_gen
    now_iso = dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

    hist_entry = {
        "gen": new_gen,
        "ts": now_iso,
        "nTrain": n_total,
        "nEval": n_eval,
        "promoted": promoted_flags,
        "ll": {mk: m_chal[mk]["ll"] for mk in ALL_MARKETS},
        "brier": {mk: m_chal[mk]["brier"] for mk in ALL_MARKETS},
    }
    history.append(hist_entry)
    history = history[-30:]
    hist_path.write_text(json.dumps(history, ensure_ascii=False, indent=2), encoding="utf-8")

    # Preserve champion leagues if NO market promoted; otherwise publish newly learned leagues
    active_leagues = final_league_params if (any_promoted or not champion) else (champion.get("leagues") or final_league_params)

    context_params = fit_context_params(ledger_events, oof_out)
    print(
        f"  [CONTEXT] injK={context_params['injK']:+.4f} (n={context_params['injN']}) | "
        f"fmtDrawK={context_params['fmtDrawK']:+.4f} (n={context_params['fmtN']}, needs >= {CONTEXT_MIN_N})"
    )

    payload = {
        "version": "self-learn-v4",
        "generation": new_gen,
        "updated": now_iso,
        "oddsIndependent": True,
        "nTrain": n_total,
        "nEval2627": n_eval,
        "nUpcoming": len(upcoming_out),
        "nUpcomingCups": len(upcoming_cups_out),
        "markets": final_market_cfg,
        "contextParams": context_params,
        "leagues": active_leagues,
        "ledgerStats": ledger_stats,
        "history": history[-6:],
        "cupMetrics": cup_metrics_out,
        "oof2627": oof_out,
        "upcoming": upcoming_out,
        "upcomingCups": upcoming_cups_out,
    }

    js_str = json.dumps(payload, ensure_ascii=False, separators=(",", ":"))
    weights_path.write_text(f"var FOOTYMODEL = {js_str};\n", encoding="utf-8")
    sz_kb = weights_path.stat().st_size / 1024.0
    print(f"\nExported {weights_path.name} (GEN #{new_gen}, {sz_kb:.1f} KB, {len(upcoming_out)} upcoming + {len(upcoming_cups_out)} cup + {len(oof_out)} causal 26/27 OOF).")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="FootyStats Self-Learning Walk-Forward Model Trainer")
    parser.add_argument("--force", action="store_true", help="Force promote challenger weights even on tie")
    args = parser.parse_args()
    return run_training(Path(__file__).resolve().parent, force_promote=args.force)


if __name__ == "__main__":
    raise SystemExit(main())
