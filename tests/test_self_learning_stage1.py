from pathlib import Path
import sys
import unittest
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import train_model as tm


class TestSelfLearningStage1(unittest.TestCase):
    def test_multiclass_blend_temperature_floor_prevents_over_sharpening(self):
        rng = np.random.default_rng(42)
        n = 400
        # Construct slightly under-confident probabilities that would tempt temp < 0.95
        raw = rng.dirichlet([2.2, 1.3, 1.5], size=n)
        y = np.argmax(raw, axis=1)
        p_param = 0.70 * raw + 0.30 * (1.0 / 3.0)
        p_ml = 0.75 * raw + 0.25 * (1.0 / 3.0)

        w_ml, temp = tm.find_optimal_blend_multiclass(p_param, p_ml, y)
        self.assertGreaterEqual(w_ml, 0.0)
        self.assertLessEqual(w_ml, 0.65)
        self.assertGreaterEqual(
            temp,
            0.97,
            "Tier-3 post-blend 1X2 temperature must be >= 0.97 to avoid double-sharpening HC dilution",
        )

    def test_promotion_gate_compares_against_rescored_champion_on_new_neval(self):
        # Challenger beats static baseline, BUT is slightly worse than active Champion rescored on same nEval
        base_m = {"ll": 1.0200, "brier": 0.6110, "acc": 49.0, "hc_acc": 64.5, "hc_n": 1000}
        champ_oof_m = {"ll": 1.0110, "brier": 0.6050, "acc": 49.8, "hc_acc": 64.2, "hc_n": 1080}
        chal_worse_m = {"ll": 1.0130, "brier": 0.6065, "acc": 49.5, "hc_acc": 64.0, "hc_n": 1100}

        promote = tm.should_promote_challenger(
            market="1x2",
            base_metrics=base_m,
            chal_metrics=chal_worse_m,
            champ_oof_metrics=champ_oof_m,
            has_champion=True,
            force_promote=False,
        )
        self.assertFalse(
            promote,
            "Must NOT auto-promote Challenger when nEval grew if rescored Champion has better Log-Loss",
        )

        # Challenger improves LL slightly (-0.0005), BUT dilutes High-Confidence accuracy by -1.8% -> reject!
        chal_hc_diluted = {"ll": 1.0105, "brier": 0.6048, "acc": 49.9, "hc_acc": 62.3, "hc_n": 1300}
        promote_diluted = tm.should_promote_challenger(
            market="1x2",
            base_metrics=base_m,
            chal_metrics=chal_hc_diluted,
            champ_oof_metrics=champ_oof_m,
            has_champion=True,
            force_promote=False,
        )
        self.assertFalse(
            promote_diluted,
            "1X2 HC guardrail must block promotion when hc_acc drops > 0.75% without major LL gain",
        )

        # Challenger improves LL cleanly without HC dilution -> promote!
        chal_better = {"ll": 1.0098, "brier": 0.6045, "acc": 50.1, "hc_acc": 64.1, "hc_n": 1095}
        self.assertTrue(
            tm.should_promote_challenger(
                market="1x2",
                base_metrics=base_m,
                chal_metrics=chal_better,
                champ_oof_metrics=champ_oof_m,
                has_champion=True,
                force_promote=False,
            )
        )

        # Legacy Champion with over-sharpened temp < 0.97 that tanked hc_acc must retire when Challenger restores hc_acc >= +0.50%
        legacy_champ_m = {"ll": 1.0082, "brier": 0.6045, "acc": 49.4, "hc_acc": 62.7, "hc_n": 1350}
        v4_chal_m = {"ll": 1.0086, "brier": 0.6046, "acc": 49.7, "hc_acc": 63.7, "hc_n": 1240}
        self.assertTrue(
            tm.should_promote_challenger(
                market="1x2",
                base_metrics=base_m,
                chal_metrics=v4_chal_m,
                champ_oof_metrics=legacy_champ_m,
                has_champion=True,
                prev_params={"wML": 0.60, "temp": 0.90},
                force_promote=False,
            ),
            "Must retire legacy over-sharpened temp < 0.97 Champion when Challenger beats baseline and lifts HC accuracy >= +0.50%",
        )

    def test_causal_standings_sos_venue_form_and_cup_vector_parity(self):
        # Synthetic 4-team league across 2 seasons to verify zero-lookahead table rank, SoS, venue form, & x_draw
        data = {
            "l": ["Test League 25/26", "Test League 26/27"],
            "t": ["Alpha", "Titan", "Minnow", "Beta"],
            "m": [
                # Historical 25/26 matches so Titan has high Elo (~1540+) and Minnow has low Elo (~1460-)
                ["01/03/2026", 1, 2, 4, 0, "H", 2, 0, 7, 3, 0, 0, 0, 1, 0],
                ["08/03/2026", 2, 1, 0, 3, "A", 0, 1, 2, 8, 0, 0, 0, 1, 0],
                ["15/03/2026", 1, 2, 3, 0, "H", 1, 0, 6, 4, 0, 0, 0, 1, 0],
                ["22/03/2026", 2, 1, 0, 4, "A", 0, 2, 3, 7, 0, 0, 0, 1, 0],
                # 26/27 Matchday 1: Alpha beats strong Titan 1-0; Beta beats weak Minnow 1-0
                ["15/08/2026", 0, 1, 1, 0, "H", 0, 0, 5, 5, 0, 0, 0, 1, 1],
                ["15/08/2026", 3, 2, 1, 0, "H", 0, 0, 5, 4, 0, 0, 0, 0, 1],
                # 26/27 Matchday 2: Alpha vs Beta
                ["22/08/2026", 0, 3, 1, 1, "D", 0, 0, 4, 4, 0, 0, 0, 0, 1],
            ],
            "bsd2627": {},
        }
        upcoming = [{"league": "Test League", "date": "29/08/2026", "home": "Alpha", "away": "Beta"}]
        samples, up_samples, state_ctx = tm.extract_all_features(data, upcoming, {})

        s2627 = [s for s in samples if s["is_2627"]]
        self.assertEqual(len(s2627), 3)

        # Cold-start MD1 must have neutral table rank 0.5 and valid x_draw
        md1 = s2627[0]
        self.assertIn("x_draw", md1)
        self.assertIn("p_draw_param", md1)
        self.assertAlmostEqual(md1["h_rank_pct"], 0.50, places=2)
        self.assertFalse(np.any(np.isnan(md1["x_1x2"])))
        self.assertFalse(np.any(np.isnan(md1["x_draw"])))

        # MD2 (Alpha vs Beta): both have 3 pts (1-0), so Alpha's SoS residual (beat Titan) MUST exceed Beta's (beat Minnow)!
        md2 = s2627[2]
        self.assertEqual(md2["home"], "Alpha")
        self.assertEqual(md2["away"], "Beta")
        self.assertGreater(
            md2["h_sos_pts5"],
            md2["a_sos_pts5"],
            "Beating high-Elo Titan must produce higher pre-match SoS form residual than beating low-Elo Minnow",
        )

        # Cup sample with non-DB lower-tier club must match exact x_1x2 and x_draw dimensions
        cup_fix = {
            "league": "FA Cup",
            "date": "30/08/2026",
            "home": "NonLeagueTown",
            "away": "Alpha",
            "home_tier": 5,
            "away_tier": 1,
        }
        cup_s = tm.build_cup_sample(cup_fix, state_ctx, {}, {"FA Cup": {"domestic_tiers": ["Test League"]}})
        self.assertEqual(len(md2["x_1x2"]), len(cup_s["x_1x2"]))
        self.assertEqual(len(md2["x_draw"]), len(cup_s["x_draw"]))
        self.assertFalse(np.any(np.isnan(cup_s["x_1x2"])))
        self.assertFalse(np.any(np.isnan(cup_s["x_draw"])))
        self.assertEqual(len(up_samples), 1)

    def test_tier2_draw_bias_does_not_double_count_league_base_draw(self):
        # Synthetic high-draw league (33% actual draws, while global prior p_draw_param is ~0.265)
        rows = []
        for i in range(180):
            y1x2 = 1 if (i % 3 == 0) else (0 if (i % 3 == 1) else 2)
            dc_h, dc_d, dc_a = tm.dixon_coles_1x2(1.20, 1.10, -0.10)
            el_h, el_d, el_a = tm.elo_1x2(35.0, 0.27)
            base_d = 0.65 * dc_d + 0.35 * el_d
            rows.append({
                "bl": "Serie B Test",
                "weight": 1.0,
                "is_derby": 0.0,
                "lam": 1.20,
                "mu": 1.10,
                "d_elo": 35.0,
                "dc_h": dc_h, "dc_d": dc_d, "dc_a": dc_a,
                "el_h": el_h, "el_d": el_d, "el_a": el_a,
                "h2h_len": 0.0, "h2h_w_rate": 0.33, "h2h_d_rate": 0.33, "h2h_a_rate": 0.34,
                "p_ht05_param": 0.68, "y_ht05": 1 if i % 3 != 0 else 0,
                "p_ht15_param": 0.34, "y_ht15": 1 if i % 3 == 1 else 0,
                "p_c10_param": 0.50, "y_c10": i % 2, "has_corners": True,
                "p_btts_param": 0.50, "y_btts": i % 2,
                "p_draw_param": base_d,
                "y_1x2": y1x2,
                "y_draw": 1 if y1x2 == 1 else 0,
            })
        # Also include a normal-draw league so global g_dr stays ~0.27
        norm_rows = []
        for i in range(540):
            y1x2 = 1 if (i % 4 == 0) else (0 if (i % 2 == 1) else 2)
            dc_h, dc_d, dc_a = tm.dixon_coles_1x2(1.45, 1.15, -0.10)
            el_h, el_d, el_a = tm.elo_1x2(55.0, 0.27)
            norm_rows.append({
                **rows[0],
                "bl": "Normal League",
                "lam": 1.45, "mu": 1.15, "d_elo": 55.0,
                "dc_h": dc_h, "dc_d": dc_d, "dc_a": dc_a,
                "el_h": el_h, "el_d": el_d, "el_a": el_a,
                "p_draw_param": 0.65 * dc_d + 0.35 * el_d,
                "y_1x2": y1x2,
                "y_draw": 1 if y1x2 == 1 else 0,
            })

        lg_params = tm.fit_league_parameters(rows + norm_rows)
        _, _, _, _, _, pdraw, _ = tm.compute_tier2_predictions(rows, lg_params)
        # Empirical draw rate in rows is 33.3% (shrunk slightly toward ~27% prior -> ~30-32%).
        # Double-counting baseDraw + unadapted drawBias used to inflate mean pdraw above 34.5%!
        self.assertLessEqual(
            float(np.mean(pdraw)),
            0.335,
            "Tier-2 drawBias must be fitted on Tier-2 p1x2[:, 1] residual so high-draw leagues are not double-counted",
        )


class TestSelfLearningStage2Style(unittest.TestCase):
    def test_style_values_extract_and_degrade_gracefully(self):
        meta = {"hposs": 59, "aposs": 41, "hsh": 22, "ash": 8, "hsib": 12, "asib": 3,
                "hxg": 1.57, "axg": 0.4, "hxgot": 1.47, "axgot": 0.3}
        h = tm.style_update_values(meta, "h", 6)
        self.assertEqual(h["poss"], 59.0)
        self.assertAlmostEqual(h["qps"], 1.57 / 22, places=6)
        self.assertAlmostEqual(h["sib"], 12 / 22, places=6)
        self.assertAlmostEqual(h["fin"], -0.10, places=6)
        self.assertAlmostEqual(h["wid"], 6 / 1.57, places=6)
        self.assertEqual(tm.style_update_values(None, "h", 5), {})
        self.assertEqual(tm.style_update_values({"hxg": 1.0}, "h", 0).get("poss"), None)

    def test_style_vec_neutral_without_history_and_shrinks_small_samples(self):
        empty = {"r_poss": [], "r_qps": [], "r_fin": [], "r_sib": [], "r_wid": []}
        v0 = tm.build_style_vec(empty, empty)
        self.assertEqual(len(v0), 6)
        self.assertAlmostEqual(v0[0], 0.0)
        self.assertAlmostEqual(v0[2], 0.0)
        # One 75% possession game must move the diff only modestly (shrinkage n=4 -> 55/100 * ... )
        one = {**empty, "r_poss": [75.0]}
        v1 = tm.build_style_vec(one, empty)
        self.assertGreater(v1[0], 0.0)
        self.assertLess(v1[0], 0.06)



class TestSelfLearningStage3Context(unittest.TestCase):
    def test_injury_impact_prefers_weighted_and_falls_back_to_flat(self):
        self.assertAlmostEqual(tm.injury_impact({"h": 3, "a": 1, "hw": 1.2}, "h"), 1.2)
        self.assertAlmostEqual(tm.injury_impact({"h": 3, "a": 1}, "h"), 3 * tm.FLAT_INJ_WEIGHT)
        self.assertEqual(tm.injury_impact(None, "h"), 0.0)

    def test_context_params_zero_when_sample_small_and_learn_real_signal(self):
        rng = np.random.default_rng(7)

        def build(n):
            ledger, oof = {}, {}
            for i in range(n):
                hw, aw = float(rng.integers(0, 4)), float(rng.integers(0, 4))
                key = f"L|d{i}|H{i}|A{i}"
                # true world: each unit of (aw - hw) adds +0.15 to home logit on top of the model's base
                p_true = 1.0 / (1.0 + np.exp(-(0.0 + 0.15 * (aw - hw) * 2.0)))
                ftr = "H" if rng.random() < p_true else "A"
                ledger[str(i)] = {"match_key": key, "actual": {"ftr": ftr},
                                  "inj": {"h": int(hw), "a": int(aw), "hw": hw, "aw": aw}}
                oof[key] = [400, 250, 350, 0, 0, 0, 0, 0, 0]
            return ledger, oof

        small_l, small_o = build(60)
        self.assertEqual(tm.fit_context_params(small_l, small_o)["injK"], 0.0)
        big_l, big_o = build(900)
        k = tm.fit_context_params(big_l, big_o)["injK"]
        self.assertGreater(k, 0.05)
        self.assertLessEqual(k, tm.CONTEXT_K_BOUND)


class TestSelfLearningO25Market(unittest.TestCase):
    def test_dixon_coles_o25_probabilities_and_monotonicity(self):
        p_low = tm.dixon_coles_o25(0.8, 0.7, -0.10)
        p_mid = tm.dixon_coles_o25(1.4, 1.2, -0.10)
        p_high = tm.dixon_coles_o25(2.1, 1.8, -0.10)
        self.assertGreater(p_low, 0.05)
        self.assertLess(p_low, p_mid)
        self.assertLess(p_mid, p_high)
        self.assertLess(p_high, 0.98)

    def test_o25_feature_vector_league_and_cup_parity(self):
        data = {
            "l": ["Test League 25/26", "Test League 26/27"],
            "t": ["Alpha", "Beta"],
            "m": [
                ["01/03/2026", 0, 1, 2, 1, "H", 1, 0, 6, 4, 0, 0, 0, 1, 0],
                ["15/08/2026", 0, 1, 3, 1, "H", 2, 0, 7, 3, 0, 0, 0, 1, 1],
                ["22/08/2026", 1, 0, 0, 1, "A", 0, 1, 4, 5, 0, 0, 0, 0, 1],
            ],
            "bsd2627": {},
        }
        upcoming = [{"league": "Test League", "date": "29/08/2026", "home": "Alpha", "away": "Beta"}]
        samples, up_samples, state_ctx = tm.extract_all_features(data, upcoming, {})
        s2627 = [s for s in samples if s["is_2627"]]
        self.assertEqual(len(s2627), 2)
        self.assertIn("x_o25", s2627[0])
        self.assertIn("p_o25_param", s2627[0])
        self.assertEqual(s2627[0]["y_o25"], 1)
        self.assertEqual(s2627[1]["y_o25"], 0)
        self.assertFalse(np.any(np.isnan(s2627[1]["x_o25"])))

        cup_fix = {
            "league": "FA Cup",
            "date": "30/08/2026",
            "home": "NonLeagueTown",
            "away": "Alpha",
            "home_tier": 5,
            "away_tier": 1,
        }
        cup_s = tm.build_cup_sample(cup_fix, state_ctx, {}, {"FA Cup": {"domestic_tiers": ["Test League"]}})
        self.assertEqual(len(s2627[1]["x_o25"]), len(cup_s["x_o25"]))
        self.assertFalse(np.any(np.isnan(cup_s["x_o25"])))
        self.assertEqual(len(up_samples), 1)


if __name__ == "__main__":
    unittest.main()
