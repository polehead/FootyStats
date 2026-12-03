var FOOTYMODEL = {
  version: "self-learn-v3",
  generation: 3,
  updated: "2026-12-03T15:18:34Z",
  oddsIndependent: true,
  nTrain: 53680,
  nEval2627: 2646,
  nUpcoming: 378,
  nUpcomingCups: 72,
  markets: {
    "1x2": {
      promoted: false,
      nEval: 2646,
      params: { wML: 0.55, temp: 0.929 },
      baseline: {
        ll: 1.0167,
        brier: 0.6086,
        acc: 49.85,
        hc_acc: 66.04,
        hc_n: 739,
      },
      challenger: {
        ll: 1.0101,
        brier: 0.604,
        acc: 50.08,
        hc_acc: 64.06,
        hc_n: 882,
      },
    },
    ht05: {
      promoted: false,
      nEval: 2646,
      params: { wML: 0.5, bias: 0.0188 },
      baseline: {
        ll: 0.5976,
        brier: 0.2036,
        mean_p: 70.14,
        actual: 72.45,
        q_hit: 73.61,
        q_n: 2008,
        thresh: 65,
      },
      challenger: {
        ll: 0.5835,
        brier: 0.1976,
        mean_p: 71.72,
        actual: 72.45,
        q_hit: 73.21,
        q_n: 2482,
        thresh: 65,
      },
    },
    ht15: {
      promoted: false,
      nEval: 2646,
      params: { wML: 0.65, bias: 0.0483 },
      baseline: {
        ll: 0.6506,
        brier: 0.2291,
        mean_p: 35.86,
        actual: 36.47,
        q_hit: 48.54,
        q_n: 274,
        thresh: 45,
      },
      challenger: {
        ll: 0.6495,
        brier: 0.2286,
        mean_p: 36.7,
        actual: 36.47,
        q_hit: 50.65,
        q_n: 231,
        thresh: 45,
      },
    },
    c10: {
      promoted: false,
      nEval: 2646,
      params: { wML: 0.65, bias: 0.0199 },
      baseline: {
        ll: 0.7973,
        brier: 0.2691,
        mean_p: 46.83,
        actual: 52.82,
        q_hit: 56.19,
        q_n: 1235,
        thresh: 50,
      },
      challenger: {
        ll: 0.6847,
        brier: 0.2458,
        mean_p: 52.15,
        actual: 52.82,
        q_hit: 57.5,
        q_n: 1633,
        thresh: 50,
      },
    },
  },
  leagues: {
    "Belgium First Division A": {
      homeEloAdv: 53.7,
      baseDraw: 0.245,
      rho: -0.091,
      dcWeight: 0.632,
      temp1X2: 0.891,
      ht05Bias: 0.0962,
      ht15Bias: 0.0134,
      c10Bias: 0.0551,
    },
    Bundesliga: {
      homeEloAdv: 54.2,
      baseDraw: 0.248,
      rho: -0.093,
      dcWeight: 0.76,
      temp1X2: 0.971,
      ht05Bias: 0.0851,
      ht15Bias: 0.0617,
      c10Bias: 0.0704,
    },
    "Bundesliga 2": {
      homeEloAdv: 57.9,
      baseDraw: 0.258,
      rho: -0.099,
      dcWeight: 0.635,
      temp1X2: 1.024,
      ht05Bias: 0.0518,
      ht15Bias: 0.0253,
      c10Bias: 0.0431,
    },
    Championship: {
      homeEloAdv: 55.2,
      baseDraw: 0.262,
      rho: -0.101,
      dcWeight: 0.554,
      temp1X2: 1.106,
      ht05Bias: 0.0739,
      ht15Bias: 0.0051,
      c10Bias: 0.0581,
    },
    Eredivisie: {
      homeEloAdv: 52.5,
      baseDraw: 0.249,
      rho: -0.093,
      dcWeight: 0.729,
      temp1X2: 0.953,
      ht05Bias: 0.103,
      ht15Bias: 0.0571,
      c10Bias: 0.0633,
    },
    "La Liga": {
      homeEloAdv: 60.9,
      baseDraw: 0.261,
      rho: -0.101,
      dcWeight: 0.614,
      temp1X2: 0.88,
      ht05Bias: 0.0256,
      ht15Bias: 0.0162,
      c10Bias: 0.0554,
    },
    "La Liga 2": {
      homeEloAdv: 63.6,
      baseDraw: 0.282,
      rho: -0.113,
      dcWeight: 0.671,
      temp1X2: 0.99,
      ht05Bias: 0.0655,
      ht15Bias: 0.0382,
      c10Bias: 0.0607,
    },
    "League One": {
      homeEloAdv: 54.9,
      baseDraw: 0.256,
      rho: -0.098,
      dcWeight: 0.591,
      temp1X2: 0.987,
      ht05Bias: 0.0739,
      ht15Bias: -0.008,
      c10Bias: 0.0559,
    },
    "League Two": {
      homeEloAdv: 55.6,
      baseDraw: 0.273,
      rho: -0.108,
      dcWeight: 0.605,
      temp1X2: 1.123,
      ht05Bias: 0.0466,
      ht15Bias: 0.0079,
      c10Bias: 0.0682,
    },
    "Ligue 1": {
      homeEloAdv: 53.4,
      baseDraw: 0.242,
      rho: -0.089,
      dcWeight: 0.67,
      temp1X2: 0.901,
      ht05Bias: 0.0734,
      ht15Bias: -0.0081,
      c10Bias: 0.0119,
    },
    "Ligue 2": {
      homeEloAdv: 54.0,
      baseDraw: 0.279,
      rho: -0.111,
      dcWeight: 0.615,
      temp1X2: 1.064,
      ht05Bias: 0.0491,
      ht15Bias: 0.0336,
      c10Bias: 0.0216,
    },
    "National League": {
      homeEloAdv: 52.5,
      baseDraw: 0.241,
      rho: -0.089,
      dcWeight: 0.658,
      temp1X2: 0.935,
      ht05Bias: 0.0911,
      ht15Bias: 0.0034,
      c10Bias: 0.0691,
    },
    "Premier League": {
      homeEloAdv: 52.6,
      baseDraw: 0.245,
      rho: -0.091,
      dcWeight: 0.693,
      temp1X2: 0.921,
      ht05Bias: 0.0723,
      ht15Bias: 0.0036,
      c10Bias: 0.0817,
    },
    "Primeira Liga": {
      homeEloAdv: 50.7,
      baseDraw: 0.249,
      rho: -0.093,
      dcWeight: 0.741,
      temp1X2: 0.88,
      ht05Bias: 0.0517,
      ht15Bias: 0.0103,
      c10Bias: 0.031,
    },
    "Scottish League One": {
      homeEloAdv: 52.1,
      baseDraw: 0.286,
      rho: -0.116,
      dcWeight: 0.639,
      temp1X2: 1.144,
      ht05Bias: 0.0615,
      ht15Bias: -0.0068,
      c10Bias: 0.0211,
    },
    "Scottish Premiership": {
      homeEloAdv: 56.6,
      baseDraw: 0.239,
      rho: -0.087,
      dcWeight: 0.576,
      temp1X2: 0.88,
      ht05Bias: 0.1542,
      ht15Bias: 0.025,
      c10Bias: 0.1003,
    },
    "Serie A": {
      homeEloAdv: 48.2,
      baseDraw: 0.258,
      rho: -0.099,
      dcWeight: 0.792,
      temp1X2: 0.88,
      ht05Bias: 0.0587,
      ht15Bias: -0.0083,
      c10Bias: 0.034,
    },
    "Serie B": {
      homeEloAdv: 56.3,
      baseDraw: 0.312,
      rho: -0.131,
      dcWeight: 0.783,
      temp1X2: 1.086,
      ht05Bias: 0.1055,
      ht15Bias: 0.023,
      c10Bias: 0.0534,
    },
    "Super League Greece": {
      homeEloAdv: 52.3,
      baseDraw: 0.262,
      rho: -0.101,
      dcWeight: 0.8,
      temp1X2: 0.88,
      ht05Bias: 0.09,
      ht15Bias: 0.0207,
      c10Bias: 0.0172,
    },
    "Super Lig": {
      homeEloAdv: 58.6,
      baseDraw: 0.247,
      rho: -0.092,
      dcWeight: 0.632,
      temp1X2: 0.88,
      ht05Bias: 0.084,
      ht15Bias: 0.0267,
      c10Bias: 0.0493,
    },
  },
  ledgerStats: {
    total: 506,
    graded: 55,
    pending: 451,
    with_ai_pred: 270,
    with_inj: 366,
    with_odds: 232,
  },
  history: [
    {
      gen: 2,
      ts: "2026-11-30T22:15:05Z",
      nTrain: 53655,
      nEval: 2621,
      promoted: { "1x2": true, ht05: true, ht15: true, c10: true },
      ll: { "1x2": 1.01, ht05: 0.5839, ht15: 0.6498, c10: 0.6842 },
      brier: { "1x2": 0.6039, ht05: 0.1978, ht15: 0.2288, c10: 0.2456 },
    },
    {
      gen: 2,
      ts: "2026-12-01T14:04:57Z",
      nTrain: 53655,
      nEval: 2621,
      promoted: { "1x2": false, ht05: false, ht15: false, c10: false },
      ll: { "1x2": 1.01, ht05: 0.5839, ht15: 0.6498, c10: 0.6842 },
      brier: { "1x2": 0.6039, ht05: 0.1978, ht15: 0.2288, c10: 0.2456 },
    },
    {
      gen: 2,
      ts: "2026-12-01T14:08:05Z",
      nTrain: 53655,
      nEval: 2621,
      promoted: { "1x2": false, ht05: false, ht15: false, c10: false },
      ll: { "1x2": 1.01, ht05: 0.5839, ht15: 0.6498, c10: 0.6842 },
      brier: { "1x2": 0.6039, ht05: 0.1978, ht15: 0.2288, c10: 0.2456 },
    },
    {
      gen: 2,
      ts: "2026-12-01T14:10:49Z",
      nTrain: 53655,
      nEval: 2621,
      promoted: { "1x2": false, ht05: false, ht15: false, c10: false },
      ll: { "1x2": 1.01, ht05: 0.5839, ht15: 0.6498, c10: 0.6842 },
      brier: { "1x2": 0.6039, ht05: 0.1978, ht15: 0.2288, c10: 0.2456 },
    },
    {
      gen: 3,
      ts: "2026-12-02T06:45:38Z",
      nTrain: 53680,
      nEval: 2646,
      promoted: { "1x2": true, ht05: true, ht15: true, c10: true },
      ll: { "1x2": 1.0101, ht05: 0.5835, ht15: 0.6495, c10: 0.6847 },
      brier: { "1x2": 0.604, ht05: 0.1976, ht15: 0.2286, c10: 0.2458 },
    },
    {
      gen: 3,
      ts: "2026-12-03T15:18:34Z",
      nTrain: 53680,
      nEval: 2646,
      promoted: { "1x2": false, ht05: false, ht15: false, c10: false },
      ll: { "1x2": 1.0101, ht05: 0.5835, ht15: 0.6495, c10: 0.6847 },
      brier: { "1x2": 0.604, ht05: 0.1976, ht15: 0.2286, c10: 0.2458 },
    },
  ],
  cupMetrics: {
    nCompleted: 966,
    nUpcoming: 72,
    "1x2": {
      raw: { ll: 1.0899, brier: 0.661, acc: 39.65, hc_acc: 44.12, hc_n: 170 },
      cupAware: {
        ll: 1.015,
        brier: 0.6081,
        acc: 48.55,
        hc_acc: 67.67,
        hc_n: 232,
      },
    },
    crossTier1x2: {
      n: 385,
      raw: { ll: 1.1203, brier: 0.6807, acc: 37.4, hc_acc: 39.16, hc_n: 143 },
      cupAware: {
        ll: 0.9358,
        brier: 0.5498,
        acc: 59.22,
        hc_acc: 68.32,
        hc_n: 202,
      },
    },
    ht05: {
      raw: {
        ll: 0.5791,
        brier: 0.1951,
        mean_p: 69.45,
        actual: 73.91,
        q_hit: 74.69,
        q_n: 901,
        thresh: 65,
      },
      cupAware: {
        ll: 0.5727,
        brier: 0.1924,
        mean_p: 71.93,
        actual: 73.91,
        q_hit: 73.83,
        q_n: 963,
        thresh: 65,
      },
    },
    ht15: {
      cupAware: {
        ll: 0.6825,
        brier: 0.2445,
        mean_p: 37.26,
        actual: 42.34,
        q_hit: 55.07,
        q_n: 69,
        thresh: 45,
      },
    },
  },
  oof2627: {
    "Scottish Premiership 26/27|31/07/2026|Dundee United|Rangers": [
      238, 242, 520, 731, 368, 584,
    ],
    "Scottish Premiership 26/27|01/08/2026|Falkirk|St Mirren": [
      441, 282, 276, 697, 320, 587,
    ],
    "Scottish Premiership 26/27|01/08/2026|Aberdeen|Hearts": [
      328, 242, 430, 710, 330, 575,
    ],
    "Scottish Premiership 26/27|02/08/2026|St Johnstone|Kilmarnock": [
      499, 267, 234, 737, 379, 589,
    ],
    "Scottish Premiership 26/27|02/08/2026|Hibernian|Motherwell": [
      401, 285, 314, 716, 339, 535,
    ],
    "Scottish Premiership 26/27|03/08/2026|Celtic|Dundee": [
      753, 147, 100, 784, 458, 616,
    ],
    "Bundesliga 2 26/27|07/08/2026|Bochum|Hertha": [
      419, 279, 302, 715, 350, 551,
    ],
    "Eredivisie 26/27|07/08/2026|Cambuur|Excelsior": [
      294, 258, 449, 730, 346, 536,
    ],
    "Primeira Liga 26/27|07/08/2026|Estoril|Famalicao": [
      391, 259, 350, 691, 317, 534,
    ],
    "Belgium First Division A 26/27|07/08/2026|Club Brugge|Kortrijk": [
      763, 140, 97, 809, 480, 583,
    ],
    "National League 26/27|08/08/2026|AFC Fylde|Wealdstone": [
      450, 258, 292, 713, 341, 532,
    ],
    "National League 26/27|08/08/2026|Altrincham|Southend": [
      392, 267, 341, 714, 345, 535,
    ],
    "National League 26/27|08/08/2026|Boreham Wood|Tamworth": [
      461, 264, 274, 746, 403, 541,
    ],
    "National League 26/27|08/08/2026|Boston Utd|Aldershot": [
      472, 272, 257, 728, 362, 545,
    ],
    "National League 26/27|08/08/2026|Carlisle|Worthing": [
      481, 288, 231, 730, 358, 536,
    ],
    "National League 26/27|08/08/2026|Eastleigh|Gateshead": [
      386, 278, 337, 717, 343, 525,
    ],
    "National League 26/27|08/08/2026|Forest Green|Halifax": [
      458, 269, 272, 714, 334, 526,
    ],
    "National League 26/27|08/08/2026|Harrogate|Solihull": [
      374, 278, 349, 705, 322, 536,
    ],
    "National League 26/27|08/08/2026|Hartlepool|Barrow": [
      535, 244, 222, 705, 354, 539,
    ],
    "National League 26/27|08/08/2026|Hornchurch|Kidderminster": [
      448, 265, 288, 683, 300, 511,
    ],
    "National League 26/27|08/08/2026|Scunthorpe|Yeovil": [
      512, 261, 227, 703, 341, 523,
    ],
    "National League 26/27|08/08/2026|Woking|Sutton": [
      463, 280, 257, 716, 344, 526,
    ],
    "Scottish Premiership 26/27|08/08/2026|Dundee|Aberdeen": [
      411, 285, 304, 698, 314, 559,
    ],
    "Scottish Premiership 26/27|08/08/2026|St Mirren|St Johnstone": [
      392, 266, 342, 688, 298, 578,
    ],
    "Bundesliga 2 26/27|08/08/2026|Heidenheim|Osnabruck": [
      500, 263, 236, 708, 337, 577,
    ],
    "Bundesliga 2 26/27|08/08/2026|Magdeburg|Braunschweig": [
      441, 284, 275, 742, 387, 558,
    ],
    "Bundesliga 2 26/27|08/08/2026|Darmstadt|Holstein Kiel": [
      474, 252, 274, 745, 386, 547,
    ],
    "Bundesliga 2 26/27|08/08/2026|Karlsruhe|Bielefeld": [
      451, 253, 296, 764, 400, 521,
    ],
    "Bundesliga 2 26/27|08/08/2026|Wolfsburg|Kaiserslautern": [
      407, 279, 314, 739, 401, 601,
    ],
    "Ligue 2 26/27|08/08/2026|Clermont|Reims": [365, 284, 351, 664, 275, 428],
    "Ligue 2 26/27|08/08/2026|Metz|Guingamp": [392, 291, 318, 658, 283, 442],
    "Ligue 2 26/27|08/08/2026|Montpellier|Dijon": [
      457, 284, 259, 660, 278, 453,
    ],
    "Ligue 2 26/27|08/08/2026|Nantes|Red Star": [390, 302, 309, 643, 254, 404],
    "Ligue 2 26/27|08/08/2026|Pau FC|Annecy": [365, 271, 364, 679, 303, 423],
    "Ligue 2 26/27|08/08/2026|Rodez|Laval": [479, 278, 243, 678, 301, 497],
    "Ligue 2 26/27|08/08/2026|Sochaux|St Etienne": [
      407, 270, 324, 661, 267, 426,
    ],
    "Ligue 2 26/27|08/08/2026|Boulogne|Nancy": [446, 278, 275, 641, 262, 432],
    "Ligue 2 26/27|08/08/2026|Dunkerque|Grenoble": [
      411, 290, 299, 663, 278, 412,
    ],
    "Eredivisie 26/27|08/08/2026|Nijmegen|Telstar": [
      484, 259, 256, 761, 412, 610,
    ],
    "Eredivisie 26/27|08/08/2026|Go Ahead Eagles|Willem II": [
      551, 246, 203, 741, 386, 625,
    ],
    "Eredivisie 26/27|08/08/2026|PSV Eindhoven|For Sittard": [
      781, 131, 88, 835, 563, 670,
    ],
    "Eredivisie 26/27|08/08/2026|AZ Alkmaar|Den Haag": [
      647, 206, 146, 767, 401, 605,
    ],
    "Primeira Liga 26/27|08/08/2026|Maritimo|Casa Pia": [
      397, 291, 312, 690, 309, 560,
    ],
    "Primeira Liga 26/27|08/08/2026|Guimaraes|Arouca": [
      384, 279, 337, 694, 321, 501,
    ],
    "Primeira Liga 26/27|08/08/2026|Estrela|Sp Lisbon": [
      160, 167, 673, 740, 394, 530,
    ],
    "Belgium First Division A 26/27|08/08/2026|Standard|Cercle Brugge": [
      472, 265, 263, 730, 367, 575,
    ],
    "Belgium First Division A 26/27|08/08/2026|Westerlo|St. Gilloise": [
      308, 259, 433, 715, 342, 524,
    ],
    "Belgium First Division A 26/27|08/08/2026|St Truiden|Lommel SK": [
      467, 295, 237, 726, 351, 568,
    ],
    "Scottish Premiership 26/27|09/08/2026|Kilmarnock|Celtic": [
      210, 245, 545, 757, 401, 571,
    ],
    "Scottish Premiership 26/27|09/08/2026|Hearts|Dundee United": [
      556, 246, 198, 730, 356, 607,
    ],
    "Scottish Premiership 26/27|09/08/2026|Motherwell|Falkirk": [
      558, 238, 204, 731, 355, 545,
    ],
    "Scottish Premiership 26/27|09/08/2026|Rangers|Hibernian": [
      574, 229, 197, 754, 392, 635,
    ],
    "Bundesliga 2 26/27|09/08/2026|Nurnberg|Dresden": [
      445, 275, 281, 754, 403, 558,
    ],
    "Bundesliga 2 26/27|09/08/2026|Cottbus|Hannover": [
      397, 255, 348, 745, 384, 542,
    ],
    "Bundesliga 2 26/27|09/08/2026|St Pauli|Greuther Furth": [
      429, 263, 308, 721, 361, 533,
    ],
    "Eredivisie 26/27|09/08/2026|Sparta Rotterdam|Feyenoord": [
      267, 267, 466, 723, 371, 563,
    ],
    "Eredivisie 26/27|09/08/2026|Groningen|Utrecht": [
      328, 278, 394, 724, 354, 565,
    ],
    "Eredivisie 26/27|09/08/2026|Zwolle|Ajax": [253, 266, 481, 742, 384, 545],
    "Eredivisie 26/27|09/08/2026|Heerenveen|Twente": [
      347, 281, 372, 743, 361, 548,
    ],
    "Primeira Liga 26/27|09/08/2026|Porto|Alverca": [
      624, 218, 157, 736, 359, 495,
    ],
    "Primeira Liga 26/27|09/08/2026|Benfica|Academico Viseu": [
      654, 205, 140, 753, 389, 591,
    ],
    "Primeira Liga 26/27|09/08/2026|Gil Vicente|Rio Ave": [
      486, 264, 250, 672, 296, 561,
    ],
    "Primeira Liga 26/27|09/08/2026|Moreirense|Sp Braga": [
      221, 262, 517, 692, 320, 455,
    ],
    "Belgium First Division A 26/27|09/08/2026|Gent|Mechelen": [
      500, 251, 249, 702, 337, 536,
    ],
    "Belgium First Division A 26/27|09/08/2026|Charleroi|Oud-Heverlee Leuven": [
      425, 290, 285, 712, 350, 595,
    ],
    "Belgium First Division A 26/27|09/08/2026|Waregem|Genk": [
      336, 286, 377, 737, 378, 515,
    ],
    "Belgium First Division A 26/27|09/08/2026|Anderlecht|RAAL La Louviere": [
      454, 280, 266, 714, 352, 534,
    ],
    "Belgium First Division A 26/27|09/08/2026|Antwerp|Beveren": [
      389, 306, 304, 693, 323, 515,
    ],
    "Primeira Liga 26/27|10/08/2026|Santa Clara|Nacional": [
      480, 277, 243, 675, 297, 546,
    ],
    "Championship 26/27|14/08/2026|Wolves|Blackburn": [
      390, 286, 323, 650, 272, 509,
    ],
    "La Liga 2 26/27|14/08/2026|Sociedad B|Castellon": [
      366, 267, 367, 682, 325, 472,
    ],
    "Bundesliga 2 26/27|14/08/2026|Braunschweig|Bochum": [
      476, 262, 262, 741, 372, 545,
    ],
    "Bundesliga 2 26/27|14/08/2026|Holstein Kiel|St Pauli": [
      463, 290, 248, 718, 361, 554,
    ],
    "Ligue 2 26/27|14/08/2026|Annecy|Rodez": [363, 288, 349, 672, 294, 427],
    "Ligue 2 26/27|14/08/2026|Dijon|Pau FC": [450, 284, 266, 653, 271, 464],
    "Ligue 2 26/27|14/08/2026|Grenoble|Metz": [404, 295, 301, 652, 268, 444],
    "Ligue 2 26/27|14/08/2026|Guingamp|Boulogne": [
      428, 290, 281, 630, 238, 431,
    ],
    "Ligue 2 26/27|14/08/2026|Nancy|Montpellier": [
      354, 284, 362, 641, 239, 406,
    ],
    "Ligue 2 26/27|14/08/2026|Red Star|Sochaux": [505, 263, 232, 667, 276, 425],
    "Ligue 2 26/27|14/08/2026|St Etienne|Clermont": [
      572, 239, 189, 675, 285, 441,
    ],
    "Ligue 2 26/27|14/08/2026|Laval|Nantes": [372, 300, 328, 649, 243, 477],
    "Ligue 2 26/27|14/08/2026|Reims|Dunkerque": [403, 293, 303, 671, 278, 406],
    "Eredivisie 26/27|14/08/2026|Telstar|Sparta Rotterdam": [
      514, 264, 222, 716, 349, 629,
    ],
    "Primeira Liga 26/27|14/08/2026|Sp Lisbon|Guimaraes": [
      768, 142, 89, 763, 416, 507,
    ],
    "Belgium First Division A 26/27|14/08/2026|Cercle Brugge|St Truiden": [
      391, 250, 358, 739, 374, 594,
    ],
    "Super Lig 26/27|14/08/2026|Galatasaray|Corum": [
      620, 228, 152, 758, 408, 520,
    ],
    "Championship 26/27|15/08/2026|Bolton|Preston": [
      488, 266, 246, 699, 335, 592,
    ],
    "Championship 26/27|15/08/2026|Bristol City|Millwall": [
      318, 279, 403, 693, 321, 546,
    ],
    "Championship 26/27|15/08/2026|Charlton|Derby": [
      364, 279, 357, 665, 291, 504,
    ],
    "Championship 26/27|15/08/2026|Middlesbrough|Lincoln": [
      356, 264, 380, 717, 356, 551,
    ],
    "Championship 26/27|15/08/2026|Norwich|West Brom": [
      466, 282, 252, 689, 315, 515,
    ],
    "Championship 26/27|15/08/2026|Portsmouth|QPR": [
      453, 279, 269, 680, 311, 536,
    ],
    "Championship 26/27|15/08/2026|Stoke|Swansea": [
      389, 265, 346, 682, 311, 547,
    ],
    "Championship 26/27|15/08/2026|Sheffield United|Birmingham": [
      402, 282, 316, 702, 327, 555,
    ],
    "League One 26/27|15/08/2026|Notts County|Leicester": [
      464, 281, 255, 723, 351, 562,
    ],
    "League One 26/27|15/08/2026|Oxford|Milton Keynes Dons": [
      329, 275, 395, 712, 321, 528,
    ],
    "League One 26/27|15/08/2026|Reading|Luton": [432, 256, 313, 712, 336, 534],
    "League One 26/27|15/08/2026|Barnsley|Bromley": [
      355, 270, 375, 712, 348, 594,
    ],
    "League One 26/27|15/08/2026|Blackpool|Wycombe": [
      380, 282, 338, 709, 339, 579,
    ],
    "League One 26/27|15/08/2026|Bradford|Peterborough": [
      436, 302, 263, 690, 312, 542,
    ],
    "League One 26/27|15/08/2026|Burton|Stevenage": [
      362, 289, 349, 661, 286, 465,
    ],
    "League One 26/27|15/08/2026|Cambridge|Wigan": [
      495, 269, 236, 688, 313, 516,
    ],
    "League One 26/27|15/08/2026|Huddersfield|AFC Wimbledon": [
      495, 266, 240, 709, 354, 566,
    ],
    "League One 26/27|15/08/2026|Leyton Orient|Sheffield Weds": [
      537, 251, 211, 704, 343, 540,
    ],
    "League One 26/27|15/08/2026|Mansfield|Doncaster": [
      452, 285, 263, 712, 332, 519,
    ],
    "League One 26/27|15/08/2026|Plymouth|Stockport": [
      443, 265, 292, 742, 380, 601,
    ],
    "League Two 26/27|15/08/2026|Newport County|Rochdale": [
      251, 250, 499, 703, 340, 529,
    ],
    "League Two 26/27|15/08/2026|Oldham|Port Vale": [
      454, 287, 259, 681, 302, 539,
    ],
    "League Two 26/27|15/08/2026|Accrington|Colchester": [
      354, 279, 367, 665, 285, 494,
    ],
    "League Two 26/27|15/08/2026|Barnet|Salford": [
      406, 282, 312, 723, 372, 527,
    ],
    "League Two 26/27|15/08/2026|Cheltenham|Rotherham": [
      401, 288, 311, 676, 307, 518,
    ],
    "League Two 26/27|15/08/2026|Chesterfield|Fleetwood Town": [
      473, 275, 252, 709, 341, 558,
    ],
    "League Two 26/27|15/08/2026|Crawley Town|Crewe": [
      326, 291, 383, 668, 299, 547,
    ],
    "League Two 26/27|15/08/2026|Gillingham|Walsall": [
      401, 273, 326, 666, 295, 516,
    ],
    "League Two 26/27|15/08/2026|Grimsby|Exeter": [
      460, 286, 254, 722, 353, 571,
    ],
    "League Two 26/27|15/08/2026|Northampton|Swindon": [
      310, 262, 428, 663, 294, 581,
    ],
    "League Two 26/27|15/08/2026|Tranmere|Shrewsbury": [
      381, 288, 330, 670, 301, 495,
    ],
    "League Two 26/27|15/08/2026|York|Bristol Rvs": [
      588, 237, 175, 740, 376, 533,
    ],
    "National League 26/27|15/08/2026|Aldershot|Hartlepool": [
      391, 266, 344, 678, 301, 474,
    ],
    "National League 26/27|15/08/2026|Barrow|Hornchurch": [
      270, 257, 473, 702, 332, 460,
    ],
    "National League 26/27|15/08/2026|Halifax|Boreham Wood": [
      375, 270, 355, 716, 345, 543,
    ],
    "National League 26/27|15/08/2026|Gateshead|Woking": [
      361, 283, 357, 685, 301, 500,
    ],
    "National League 26/27|15/08/2026|Kidderminster|Eastleigh": [
      359, 295, 346, 678, 296, 517,
    ],
    "National League 26/27|15/08/2026|Solihull|Boston Utd": [
      364, 274, 362, 711, 338, 514,
    ],
    "National League 26/27|15/08/2026|Southend|Scunthorpe": [
      518, 250, 232, 717, 348, 488,
    ],
    "National League 26/27|15/08/2026|Sutton|Altrincham": [
      455, 257, 287, 682, 298, 460,
    ],
    "National League 26/27|15/08/2026|Tamworth|AFC Fylde": [
      415, 281, 304, 691, 316, 552,
    ],
    "National League 26/27|15/08/2026|Wealdstone|Harrogate": [
      428, 275, 297, 695, 313, 561,
    ],
    "National League 26/27|15/08/2026|Worthing|Forest Green": [
      367, 279, 354, 694, 313, 506,
    ],
    "National League 26/27|15/08/2026|Yeovil|Carlisle": [
      313, 254, 434, 693, 307, 495,
    ],
    "La Liga 26/27|15/08/2026|Alaves|Getafe": [388, 300, 312, 666, 281, 437],
    "La Liga 26/27|15/08/2026|Sevilla|Vallecano": [
      393, 284, 323, 675, 288, 495,
    ],
    "La Liga 2 26/27|15/08/2026|Andorra|Ceuta": [441, 286, 273, 671, 298, 432],
    "La Liga 2 26/27|15/08/2026|Cadiz|Celta B": [359, 300, 341, 643, 269, 435],
    "La Liga 2 26/27|15/08/2026|Oviedo|Granada": [450, 284, 266, 633, 261, 431],
    "La Liga 2 26/27|15/08/2026|Mallorca|Valladolid": [
      495, 273, 233, 651, 273, 431,
    ],
    "Bundesliga 2 26/27|15/08/2026|Hertha|Heidenheim": [
      465, 271, 264, 746, 372, 541,
    ],
    "Bundesliga 2 26/27|15/08/2026|Greuther Furth|Nurnberg": [
      369, 268, 364, 749, 402, 527,
    ],
    "Bundesliga 2 26/27|15/08/2026|Osnabruck|Magdeburg": [
      399, 249, 352, 750, 421, 570,
    ],
    "Bundesliga 2 26/27|15/08/2026|Kaiserslautern|Karlsruhe": [
      467, 274, 259, 743, 408, 524,
    ],
    "Eredivisie 26/27|15/08/2026|Willem II|Nijmegen": [
      267, 241, 492, 739, 360, 586,
    ],
    "Eredivisie 26/27|15/08/2026|Utrecht|AZ Alkmaar": [
      403, 296, 301, 741, 372, 564,
    ],
    "Eredivisie 26/27|15/08/2026|Excelsior|PSV Eindhoven": [
      246, 220, 534, 791, 461, 593,
    ],
    "Eredivisie 26/27|15/08/2026|For Sittard|Cambuur": [
      605, 224, 172, 720, 340, 586,
    ],
    "Primeira Liga 26/27|15/08/2026|Alverca|Estrela": [
      416, 290, 293, 683, 317, 520,
    ],
    "Primeira Liga 26/27|15/08/2026|Academico Viseu|Santa Clara": [
      429, 287, 283, 681, 296, 488,
    ],
    "Primeira Liga 26/27|15/08/2026|Rio Ave|Porto": [
      173, 213, 614, 714, 340, 497,
    ],
    "Belgium First Division A 26/27|15/08/2026|St. Gilloise|Waregem": [
      649, 206, 145, 751, 388, 495,
    ],
    "Belgium First Division A 26/27|15/08/2026|Kortrijk|Antwerp": [
      281, 296, 423, 702, 334, 489,
    ],
    "Belgium First Division A 26/27|15/08/2026|Genk|Westerlo": [
      562, 246, 193, 724, 347, 547,
    ],
    "Belgium First Division A 26/27|15/08/2026|Oud-Heverlee Leuven|Club Brugge":
      [123, 165, 712, 771, 440, 592],
    "Super Lig 26/27|15/08/2026|Kasimpasa|Trabzonspor": [
      304, 266, 429, 721, 341, 489,
    ],
    "Super Lig 26/27|15/08/2026|Konyaspor|Rizespor": [
      453, 266, 281, 695, 329, 474,
    ],
    "Super Lig 26/27|15/08/2026|Gaziantep|Alanyaspor": [
      373, 277, 350, 692, 311, 462,
    ],
    "Super Lig 26/27|15/08/2026|Genclerbirligi|Fenerbahce": [
      221, 218, 561, 744, 377, 522,
    ],
    "Championship 26/27|16/08/2026|Watford|Southampton": [
      237, 231, 532, 701, 327, 561,
    ],
    "Championship 26/27|16/08/2026|Burnley|West Ham": [
      341, 278, 380, 681, 304, 522,
    ],
    "La Liga 26/27|16/08/2026|Santander|Villarreal": [
      389, 266, 345, 739, 386, 531,
    ],
    "La Liga 26/27|16/08/2026|Espanol|Levante": [422, 271, 307, 674, 295, 490],
    "La Liga 2 26/27|16/08/2026|Eibar|Tenerife": [560, 243, 197, 654, 264, 415],
    "La Liga 2 26/27|16/08/2026|Burgos|Cordoba": [499, 273, 228, 662, 284, 448],
    "La Liga 2 26/27|16/08/2026|Girona|Leganes": [477, 283, 240, 652, 289, 431],
    "La Liga 2 26/27|16/08/2026|Las Palmas|Albacete": [
      479, 276, 244, 672, 314, 459,
    ],
    "Bundesliga 2 26/27|16/08/2026|Bielefeld|Cottbus": [
      388, 270, 342, 748, 386, 536,
    ],
    "Bundesliga 2 26/27|16/08/2026|Hannover|Wolfsburg": [
      462, 259, 280, 774, 443, 624,
    ],
    "Bundesliga 2 26/27|16/08/2026|Dresden|Darmstadt": [
      368, 292, 339, 751, 374, 586,
    ],
    "Eredivisie 26/27|16/08/2026|Den Haag|Groningen": [
      266, 261, 473, 711, 340, 586,
    ],
    "Eredivisie 26/27|16/08/2026|Twente|Zwolle": [668, 186, 146, 748, 382, 587],
    "Eredivisie 26/27|16/08/2026|Feyenoord|Go Ahead Eagles": [
      568, 218, 214, 760, 399, 614,
    ],
    "Eredivisie 26/27|16/08/2026|Ajax|Heerenveen": [
      582, 226, 192, 763, 408, 586,
    ],
    "Primeira Liga 26/27|16/08/2026|Nacional|Estoril": [
      379, 279, 342, 701, 321, 521,
    ],
    "Primeira Liga 26/27|16/08/2026|Arouca|Moreirense": [
      426, 292, 281, 678, 294, 441,
    ],
    "Primeira Liga 26/27|16/08/2026|Famalicao|Maritimo": [
      550, 254, 196, 700, 329, 549,
    ],
    "Belgium First Division A 26/27|16/08/2026|Beveren|Anderlecht": [
      380, 272, 349, 721, 349, 538,
    ],
    "Belgium First Division A 26/27|16/08/2026|RAAL La Louviere|Gent": [
      330, 294, 376, 679, 309, 546,
    ],
    "Belgium First Division A 26/27|16/08/2026|Mechelen|Standard": [
      372, 276, 351, 693, 325, 523,
    ],
    "Belgium First Division A 26/27|16/08/2026|Lommel SK|Charleroi": [
      381, 284, 334, 731, 377, 554,
    ],
    "Super Lig 26/27|16/08/2026|Buyuksehyr|Kocaelispor": [
      543, 255, 202, 706, 326, 437,
    ],
    "Super Lig 26/27|16/08/2026|Amedspor|Erzurumspor": [
      434, 276, 291, 703, 318, 504,
    ],
    "Super Lig 26/27|16/08/2026|Besiktas|Eyupspor": [
      537, 258, 205, 724, 369, 521,
    ],
    "Championship 26/27|17/08/2026|Cardiff|Wrexham": [
      478, 270, 252, 730, 378, 575,
    ],
    "La Liga 26/27|17/08/2026|La Coruna|Elche": [408, 282, 310, 713, 352, 432],
    "La Liga 2 26/27|17/08/2026|Sp Gijon|Sabadell": [
      449, 277, 275, 666, 299, 446,
    ],
    "La Liga 2 26/27|17/08/2026|Almeria|Eldense": [
      553, 246, 201, 699, 345, 465,
    ],
    "Primeira Liga 26/27|17/08/2026|Casa Pia|Benfica": [
      177, 178, 645, 737, 369, 531,
    ],
    "Super Lig 26/27|17/08/2026|Samsunspor|Goztep": [
      460, 272, 268, 704, 322, 479,
    ],
    "La Liga 26/27|19/08/2026|Ath Madrid|Malaga": [
      449, 263, 288, 741, 385, 528,
    ],
    "League One 26/27|20/08/2026|Sheffield Weds|Bradford": [
      284, 269, 447, 689, 325, 533,
    ],
    "La Liga 26/27|20/08/2026|Vallecano|Alaves": [446, 282, 272, 697, 320, 501],
    "Premier League 26/27|21/08/2026|Arsenal|Coventry": [
      445, 275, 280, 759, 408, 486,
    ],
    "La Liga 26/27|21/08/2026|Betis|Sociedad": [500, 254, 246, 731, 362, 490],
    "La Liga 2 26/27|21/08/2026|Cordoba|Girona": [400, 298, 303, 668, 302, 484],
    "Serie B 26/27|21/08/2026|Vicenza|Catanzaro": [
      379, 304, 317, 700, 322, 510,
    ],
    "Ligue 1 26/27|21/08/2026|Marseille|Strasbourg": [
      445, 261, 293, 735, 371, 499,
    ],
    "Ligue 2 26/27|21/08/2026|Clermont|Dijon": [392, 294, 314, 651, 250, 440],
    "Ligue 2 26/27|21/08/2026|Pau FC|Nancy": [464, 271, 266, 663, 275, 461],
    "Ligue 2 26/27|21/08/2026|Sochaux|Guingamp": [417, 292, 291, 651, 253, 431],
    "Ligue 2 26/27|21/08/2026|Boulogne|Red Star": [
      333, 291, 376, 636, 229, 430,
    ],
    "Ligue 2 26/27|21/08/2026|Dunkerque|Montpellier": [
      406, 281, 314, 658, 262, 439,
    ],
    "Belgium First Division A 26/27|21/08/2026|Standard|RAAL La Louviere": [
      499, 265, 236, 710, 356, 556,
    ],
    "Super Lig 26/27|21/08/2026|Erzurumspor|Galatasaray": [
      250, 238, 512, 709, 345, 454,
    ],
    "Premier League 26/27|22/08/2026|Hull|Man United": [
      296, 243, 462, 759, 410, 593,
    ],
    "Premier League 26/27|22/08/2026|Everton|Crystal Palace": [
      511, 242, 246, 698, 329, 520,
    ],
    "Premier League 26/27|22/08/2026|Ipswich|Sunderland": [
      459, 273, 268, 729, 354, 522,
    ],
    "Premier League 26/27|22/08/2026|Nott'm Forest|Leeds": [
      463, 268, 269, 725, 355, 530,
    ],
    "Premier League 26/27|22/08/2026|Brentford|Tottenham": [
      442, 277, 281, 735, 372, 547,
    ],
    "Championship 26/27|22/08/2026|Birmingham|Bristol City": [
      499, 266, 235, 689, 301, 543,
    ],
    "Championship 26/27|22/08/2026|Lincoln|Portsmouth": [
      581, 237, 182, 743, 399, 560,
    ],
    "Championship 26/27|22/08/2026|Millwall|Norwich": [
      514, 256, 231, 717, 362, 578,
    ],
    "Championship 26/27|22/08/2026|Blackburn|Middlesbrough": [
      341, 287, 372, 687, 305, 565,
    ],
    "Championship 26/27|22/08/2026|Derby|Cardiff": [
      361, 286, 353, 708, 342, 562,
    ],
    "Championship 26/27|22/08/2026|Preston|Wolves": [
      421, 291, 288, 682, 317, 542,
    ],
    "Championship 26/27|22/08/2026|QPR|Bolton": [376, 272, 352, 710, 351, 533],
    "Championship 26/27|22/08/2026|Southampton|Stoke": [
      558, 251, 191, 724, 368, 601,
    ],
    "Championship 26/27|22/08/2026|Swansea|Sheffield United": [
      443, 272, 285, 706, 347, 567,
    ],
    "Championship 26/27|22/08/2026|West Ham|Charlton": [
      439, 293, 268, 679, 305, 547,
    ],
    "Championship 26/27|22/08/2026|Wrexham|Watford": [
      515, 260, 225, 720, 358, 579,
    ],
    "League One 26/27|22/08/2026|Doncaster|Barnsley": [
      397, 285, 318, 698, 325, 540,
    ],
    "League One 26/27|22/08/2026|Luton|Notts County": [
      457, 273, 270, 727, 355, 536,
    ],
    "League One 26/27|22/08/2026|AFC Wimbledon|Reading": [
      349, 276, 375, 681, 307, 523,
    ],
    "League One 26/27|22/08/2026|Bromley|Cambridge": [
      410, 285, 305, 694, 308, 556,
    ],
    "League One 26/27|22/08/2026|Leicester|Burton": [
      398, 283, 319, 680, 296, 533,
    ],
    "League One 26/27|22/08/2026|Milton Keynes Dons|Huddersfield": [
      429, 289, 281, 748, 381, 542,
    ],
    "League One 26/27|22/08/2026|Peterborough|Mansfield": [
      358, 288, 354, 687, 298, 510,
    ],
    "League One 26/27|22/08/2026|Stevenage|Oxford": [
      436, 284, 280, 677, 294, 506,
    ],
    "League One 26/27|22/08/2026|Stockport|Blackpool": [
      527, 248, 225, 720, 348, 573,
    ],
    "League One 26/27|22/08/2026|Wigan|Leyton Orient": [
      455, 277, 268, 692, 313, 561,
    ],
    "League One 26/27|22/08/2026|Wycombe|Plymouth": [
      438, 257, 305, 722, 342, 602,
    ],
    "League Two 26/27|22/08/2026|Bristol Rvs|Newport County": [
      423, 294, 283, 699, 333, 566,
    ],
    "League Two 26/27|22/08/2026|Salford|Chesterfield": [
      388, 294, 318, 688, 302, 536,
    ],
    "League Two 26/27|22/08/2026|Walsall|Grimsby": [
      338, 263, 399, 697, 324, 577,
    ],
    "League Two 26/27|22/08/2026|Colchester|Oldham": [
      342, 300, 359, 675, 291, 529,
    ],
    "League Two 26/27|22/08/2026|Crewe|Northampton": [
      553, 247, 201, 669, 301, 557,
    ],
    "League Two 26/27|22/08/2026|Exeter|Accrington": [
      459, 280, 262, 656, 272, 545,
    ],
    "League Two 26/27|22/08/2026|Fleetwood Town|Gillingham": [
      599, 229, 172, 664, 288, 534,
    ],
    "League Two 26/27|22/08/2026|Port Vale|Tranmere": [
      378, 306, 315, 659, 278, 548,
    ],
    "League Two 26/27|22/08/2026|Rochdale|Crawley Town": [
      524, 251, 225, 709, 321, 597,
    ],
    "League Two 26/27|22/08/2026|Rotherham|York": [
      213, 190, 597, 714, 338, 559,
    ],
    "League Two 26/27|22/08/2026|Shrewsbury|Barnet": [
      255, 255, 490, 693, 325, 506,
    ],
    "League Two 26/27|22/08/2026|Swindon|Cheltenham": [
      430, 291, 278, 678, 308, 593,
    ],
    "National League 26/27|22/08/2026|Boston Utd|Altrincham": [
      526, 252, 222, 692, 310, 465,
    ],
    "National League 26/27|22/08/2026|Carlisle|Hornchurch": [
      458, 279, 263, 720, 355, 533,
    ],
    "National League 26/27|22/08/2026|Eastleigh|Scunthorpe": [
      378, 264, 358, 691, 314, 541,
    ],
    "National League 26/27|22/08/2026|Halifax|Tamworth": [
      421, 277, 302, 691, 305, 557,
    ],
    "National League 26/27|22/08/2026|Forest Green|Boreham Wood": [
      412, 253, 334, 736, 369, 613,
    ],
    "National League 26/27|22/08/2026|Kidderminster|Aldershot": [
      427, 286, 287, 674, 295, 468,
    ],
    "National League 26/27|22/08/2026|Solihull|Southend": [
      210, 242, 548, 720, 354, 547,
    ],
    "National League 26/27|22/08/2026|Sutton|Hartlepool": [
      435, 269, 296, 677, 300, 466,
    ],
    "National League 26/27|22/08/2026|Woking|AFC Fylde": [
      383, 293, 325, 694, 309, 482,
    ],
    "National League 26/27|22/08/2026|Worthing|Wealdstone": [
      474, 268, 259, 703, 337, 522,
    ],
    "National League 26/27|22/08/2026|Yeovil|Gateshead": [
      399, 285, 315, 666, 288, 504,
    ],
    "National League 26/27|22/08/2026|Harrogate|Barrow": [
      566, 242, 192, 703, 324, 530,
    ],
    "Scottish Premiership 26/27|22/08/2026|Dundee United|Dundee": [
      384, 296, 320, 697, 317, 548,
    ],
    "La Liga 26/27|22/08/2026|Ath Bilbao|Sevilla": [
      427, 292, 281, 682, 304, 462,
    ],
    "La Liga 26/27|22/08/2026|Valencia|Celta": [475, 269, 256, 688, 315, 437],
    "La Liga 26/27|22/08/2026|Espanol|Real Madrid": [
      325, 237, 439, 693, 316, 440,
    ],
    "La Liga 2 26/27|22/08/2026|Oviedo|Leganes": [469, 282, 249, 631, 246, 403],
    "La Liga 2 26/27|22/08/2026|Ceuta|Las Palmas": [
      313, 294, 392, 671, 295, 406,
    ],
    "La Liga 2 26/27|22/08/2026|Albacete|Sociedad B": [
      498, 268, 234, 676, 310, 510,
    ],
    "La Liga 2 26/27|22/08/2026|Eldense|Cadiz": [385, 300, 314, 659, 292, 458],
    "Serie A 26/27|22/08/2026|Inter|Monza": [573, 235, 192, 764, 412, 480],
    "Serie A 26/27|22/08/2026|Udinese|Como": [343, 268, 389, 720, 347, 425],
    "Serie A 26/27|22/08/2026|Genoa|Napoli": [301, 282, 417, 708, 340, 419],
    "Serie A 26/27|22/08/2026|Parma|Cagliari": [386, 292, 322, 673, 297, 458],
    "Serie B 26/27|22/08/2026|Carrarese|Mantova": [
      407, 295, 298, 667, 298, 544,
    ],
    "Serie B 26/27|22/08/2026|Sudtirol|Virtus Entella": [
      406, 306, 289, 658, 289, 442,
    ],
    "Serie B 26/27|22/08/2026|Benevento|Modena": [379, 301, 319, 677, 295, 477],
    "Serie B 26/27|22/08/2026|Empoli|Cremonese": [438, 302, 261, 660, 281, 498],
    "Serie B 26/27|22/08/2026|Avellino|Arezzo": [391, 328, 280, 678, 295, 459],
    "Ligue 1 26/27|22/08/2026|Lens|Auxerre": [513, 254, 233, 730, 366, 516],
    "Ligue 1 26/27|22/08/2026|Le Mans|Brest": [445, 289, 266, 720, 351, 486],
    "Ligue 1 26/27|22/08/2026|Nice|Lorient": [397, 266, 337, 714, 329, 519],
    "Ligue 1 26/27|22/08/2026|Toulouse|Lyon": [345, 279, 376, 704, 328, 492],
    "Ligue 1 26/27|22/08/2026|Troyes|Paris FC": [402, 283, 316, 720, 347, 517],
    "Ligue 2 26/27|22/08/2026|Metz|Laval": [461, 275, 264, 651, 257, 482],
    "Ligue 2 26/27|22/08/2026|Nantes|Rodez": [345, 281, 373, 656, 240, 496],
    "Ligue 2 26/27|22/08/2026|St Etienne|Grenoble": [
      558, 247, 195, 678, 288, 492,
    ],
    "Eredivisie 26/27|22/08/2026|For Sittard|AZ Alkmaar": [
      301, 265, 434, 756, 404, 610,
    ],
    "Eredivisie 26/27|22/08/2026|Sparta Rotterdam|Utrecht": [
      384, 256, 360, 710, 352, 572,
    ],
    "Eredivisie 26/27|22/08/2026|Heerenveen|Zwolle": [
      569, 236, 195, 741, 401, 588,
    ],
    "Primeira Liga 26/27|22/08/2026|Maritimo|Academico Viseu": [
      413, 274, 313, 700, 316, 480,
    ],
    "Primeira Liga 26/27|22/08/2026|Estoril|Rio Ave": [
      498, 257, 245, 692, 319, 523,
    ],
    "Primeira Liga 26/27|22/08/2026|Sp Lisbon|Alverca": [
      710, 176, 113, 782, 422, 485,
    ],
    "Belgium First Division A 26/27|22/08/2026|Waregem|Beveren": [
      449, 282, 269, 727, 364, 550,
    ],
    "Belgium First Division A 26/27|22/08/2026|Charleroi|Mechelen": [
      507, 266, 227, 723, 348, 543,
    ],
    "Belgium First Division A 26/27|22/08/2026|Antwerp|Genk": [
      418, 266, 316, 720, 355, 512,
    ],
    "Super Lig 26/27|22/08/2026|Rizespor|Samsunspor": [
      437, 267, 296, 714, 347, 500,
    ],
    "Super Lig 26/27|22/08/2026|Corum|Kasimpasa": [
      446, 274, 280, 684, 304, 469,
    ],
    "Super Lig 26/27|22/08/2026|Fenerbahce|Konyaspor": [
      714, 160, 126, 764, 421, 552,
    ],
    "Super League Greece 26/27|22/08/2026|AEK|Iraklis": [
      593, 247, 160, 715, 346, 451,
    ],
    "Super League Greece 26/27|22/08/2026|Kalamata|Aris": [
      393, 269, 338, 681, 295, 403,
    ],
    "Super League Greece 26/27|22/08/2026|Olympiakos|Atromitos": [
      592, 233, 175, 717, 341, 415,
    ],
    "Premier League 26/27|23/08/2026|Brighton|Aston Villa": [
      363, 289, 348, 724, 349, 538,
    ],
    "Premier League 26/27|23/08/2026|Man City|Bournemouth": [
      550, 229, 221, 769, 429, 578,
    ],
    "Premier League 26/27|23/08/2026|Newcastle|Liverpool": [
      333, 273, 394, 748, 406, 552,
    ],
    "Championship 26/27|23/08/2026|West Brom|Burnley": [
      443, 295, 262, 689, 316, 532,
    ],
    "La Liga 26/27|23/08/2026|Ath Madrid|Villarreal": [
      482, 257, 261, 703, 323, 535,
    ],
    "La Liga 26/27|23/08/2026|Getafe|Santander": [326, 302, 371, 679, 299, 432],
    "La Liga 26/27|23/08/2026|Elche|Barcelona": [230, 231, 539, 712, 342, 459],
    "La Liga 2 26/27|23/08/2026|Eibar|Valladolid": [
      533, 259, 208, 666, 289, 419,
    ],
    "La Liga 2 26/27|23/08/2026|Castellon|Sabadell": [
      512, 270, 218, 698, 331, 507,
    ],
    "La Liga 2 26/27|23/08/2026|Sp Gijon|Burgos": [
      412, 273, 315, 646, 270, 415,
    ],
    "La Liga 2 26/27|23/08/2026|Tenerife|Almeria": [
      316, 299, 386, 669, 313, 442,
    ],
    "Serie A 26/27|23/08/2026|Frosinone|Juventus": [
      371, 286, 343, 725, 360, 501,
    ],
    "Serie A 26/27|23/08/2026|Venezia|Lecce": [497, 268, 236, 719, 350, 489],
    "Serie A 26/27|23/08/2026|Atalanta|Sassuolo": [
      518, 259, 223, 715, 353, 502,
    ],
    "Serie A 26/27|23/08/2026|Torino|Milan": [371, 281, 347, 679, 309, 450],
    "Serie B 26/27|23/08/2026|Verona|Ascoli": [391, 305, 304, 639, 268, 448],
    "Serie B 26/27|23/08/2026|Pisa|Padova": [375, 308, 317, 658, 274, 452],
    "Serie B 26/27|23/08/2026|Cesena|Sampdoria": [380, 309, 311, 660, 291, 464],
    "Serie B 26/27|23/08/2026|Palermo|Juve Stabia": [
      462, 302, 236, 694, 313, 480,
    ],
    "Ligue 1 26/27|23/08/2026|Angers|Lille": [284, 272, 444, 669, 292, 412],
    "Ligue 1 26/27|23/08/2026|Le Havre|Monaco": [327, 261, 412, 698, 325, 491],
    "Ligue 1 26/27|23/08/2026|Rennes|Paris SG": [358, 254, 388, 740, 370, 529],
    "Eredivisie 26/27|23/08/2026|Go Ahead Eagles|Den Haag": [
      665, 203, 133, 741, 367, 630,
    ],
    "Eredivisie 26/27|23/08/2026|PSV Eindhoven|Groningen": [
      696, 174, 130, 815, 509, 643,
    ],
    "Eredivisie 26/27|23/08/2026|Cambuur|Feyenoord": [
      150, 208, 642, 772, 411, 617,
    ],
    "Primeira Liga 26/27|23/08/2026|Guimaraes|Nacional": [
      424, 292, 285, 678, 298, 471,
    ],
    "Primeira Liga 26/27|23/08/2026|Santa Clara|Famalicao": [
      365, 285, 351, 670, 289, 449,
    ],
    "Primeira Liga 26/27|23/08/2026|Porto|Arouca": [
      629, 218, 153, 754, 397, 480,
    ],
    "Belgium First Division A 26/27|23/08/2026|Lommel SK|Westerlo": [
      501, 261, 238, 722, 346, 560,
    ],
    "Belgium First Division A 26/27|23/08/2026|Club Brugge|Cercle Brugge": [
      787, 132, 82, 810, 523, 673,
    ],
    "Super Lig 26/27|23/08/2026|Eyupspor|Gaziantep": [
      467, 269, 264, 693, 326, 467,
    ],
    "Super Lig 26/27|23/08/2026|Trabzonspor|Buyuksehyr": [
      390, 281, 329, 726, 352, 506,
    ],
    "Super Lig 26/27|23/08/2026|Alanyaspor|Besiktas": [
      376, 267, 357, 721, 357, 423,
    ],
    "Super Lig 26/27|23/08/2026|Goztep|Genclerbirligi": [
      483, 266, 251, 721, 340, 473,
    ],
    "Super League Greece 26/27|23/08/2026|OFI Crete|Volos NFC": [
      478, 267, 254, 700, 319, 422,
    ],
    "Super League Greece 26/27|23/08/2026|PAOK|Levadeiakos": [
      613, 222, 165, 729, 372, 480,
    ],
    "Super League Greece 26/27|23/08/2026|Panetolikos|Asteras Tripolis": [
      390, 287, 323, 669, 288, 411,
    ],
    "Premier League 26/27|24/08/2026|Fulham|Chelsea": [
      379, 296, 325, 711, 343, 534,
    ],
    "La Liga 26/27|24/08/2026|Osasuna|Levante": [503, 262, 235, 660, 278, 437],
    "La Liga 26/27|24/08/2026|Malaga|La Coruna": [480, 254, 266, 702, 328, 475],
    "La Liga 2 26/27|24/08/2026|Celta B|Andorra": [
      349, 314, 338, 665, 292, 412,
    ],
    "La Liga 2 26/27|24/08/2026|Granada|Mallorca": [
      400, 279, 320, 647, 264, 428,
    ],
    "Serie A 26/27|24/08/2026|Bologna|Lazio": [466, 283, 251, 672, 293, 424],
    "Serie A 26/27|24/08/2026|Roma|Fiorentina": [565, 246, 189, 712, 352, 466],
    "Ligue 2 26/27|24/08/2026|Reims|Annecy": [383, 297, 320, 666, 264, 415],
    "Primeira Liga 26/27|24/08/2026|Gil Vicente|Casa Pia": [
      625, 230, 145, 682, 310, 463,
    ],
    "Super Lig 26/27|24/08/2026|Kocaelispor|Amedspor": [
      327, 303, 370, 680, 299, 406,
    ],
    "La Liga 26/27|25/08/2026|Valencia|Betis": [386, 283, 331, 673, 284, 439],
    "La Liga 26/27|26/08/2026|Real Madrid|Sociedad": [
      692, 179, 129, 753, 397, 524,
    ],
    "National League 26/27|27/08/2026|Boreham Wood|Boston Utd": [
      501, 252, 246, 752, 405, 555,
    ],
    "La Liga 26/27|27/08/2026|Celta|Osasuna": [453, 286, 261, 686, 304, 415],
    "La Liga 26/27|27/08/2026|Barcelona|Ath Bilbao": [
      819, 113, 68, 761, 392, 527,
    ],
    "Premier League 26/27|28/08/2026|Crystal Palace|Man City": [
      210, 235, 555, 739, 383, 517,
    ],
    "Championship 26/27|28/08/2026|Wrexham|Birmingham": [
      447, 283, 270, 714, 340, 552,
    ],
    "National League 26/27|28/08/2026|AFC Fylde|Forest Green": [
      401, 272, 326, 703, 324, 500,
    ],
    "National League 26/27|28/08/2026|Aldershot|Harrogate": [
      377, 289, 334, 695, 317, 512,
    ],
    "National League 26/27|28/08/2026|Altrincham|Halifax": [
      300, 297, 403, 680, 288, 494,
    ],
    "National League 26/27|28/08/2026|Barrow|Yeovil": [
      334, 285, 381, 662, 286, 462,
    ],
    "National League 26/27|28/08/2026|Gateshead|Sutton": [
      342, 301, 356, 692, 308, 489,
    ],
    "National League 26/27|28/08/2026|Hartlepool|Eastleigh": [
      509, 257, 234, 696, 321, 500,
    ],
    "National League 26/27|28/08/2026|Hornchurch|Woking": [
      442, 273, 285, 689, 309, 474,
    ],
    "National League 26/27|28/08/2026|Scunthorpe|Solihull": [
      532, 242, 226, 721, 331, 544,
    ],
    "National League 26/27|28/08/2026|Southend|Kidderminster": [
      635, 214, 151, 725, 339, 491,
    ],
    "National League 26/27|28/08/2026|Tamworth|Worthing": [
      377, 287, 336, 703, 325, 531,
    ],
    "National League 26/27|28/08/2026|Wealdstone|Carlisle": [
      247, 253, 500, 714, 338, 535,
    ],
    "La Liga 26/27|28/08/2026|Santander|Elche": [546, 236, 218, 723, 354, 505],
    "La Liga 26/27|28/08/2026|Alaves|Villarreal": [
      410, 264, 326, 707, 341, 550,
    ],
    "La Liga 2 26/27|28/08/2026|Tenerife|Sp Gijon": [
      448, 273, 279, 643, 267, 442,
    ],
    "Bundesliga 26/27|28/08/2026|Bayern Munich|Stuttgart": [
      607, 195, 198, 816, 512, 555,
    ],
    "Bundesliga 2 26/27|28/08/2026|Braunschweig|Hertha": [
      369, 280, 351, 736, 364, 551,
    ],
    "Bundesliga 2 26/27|28/08/2026|Bochum|Osnabruck": [
      560, 247, 193, 737, 382, 601,
    ],
    "Serie A 26/27|28/08/2026|Milan|Venezia": [472, 252, 275, 703, 326, 425],
    "Serie B 26/27|28/08/2026|Cremonese|Modena": [381, 314, 305, 680, 278, 448],
    "Ligue 1 26/27|28/08/2026|Lille|Paris SG": [339, 278, 384, 718, 346, 474],
    "Ligue 2 26/27|28/08/2026|Clermont|Sochaux": [419, 287, 294, 649, 250, 450],
    "Ligue 2 26/27|28/08/2026|Montpellier|Boulogne": [
      480, 277, 243, 647, 239, 432,
    ],
    "Ligue 2 26/27|28/08/2026|Nancy|Dunkerque": [407, 273, 320, 668, 272, 439],
    "Ligue 2 26/27|28/08/2026|Rodez|Pau FC": [620, 214, 166, 688, 319, 529],
    "Ligue 2 26/27|28/08/2026|Laval|Grenoble": [454, 280, 266, 645, 255, 479],
    "Eredivisie 26/27|28/08/2026|Groningen|For Sittard": [
      484, 268, 248, 759, 406, 606,
    ],
    "Primeira Liga 26/27|28/08/2026|Rio Ave|Sp Lisbon": [
      140, 174, 685, 741, 390, 486,
    ],
    "Belgium First Division A 26/27|28/08/2026|Genk|Beveren": [
      543, 246, 211, 736, 380, 539,
    ],
    "Super Lig 26/27|28/08/2026|Genclerbirligi|Erzurumspor": [
      521, 263, 216, 677, 298, 452,
    ],
    "Premier League 26/27|29/08/2026|Liverpool|Nott'm Forest": [
      472, 257, 271, 735, 377, 528,
    ],
    "Premier League 26/27|29/08/2026|Bournemouth|Everton": [
      484, 269, 247, 739, 385, 532,
    ],
    "Premier League 26/27|29/08/2026|Coventry|Hull": [
      462, 273, 265, 778, 435, 542,
    ],
    "Premier League 26/27|29/08/2026|Tottenham|Newcastle": [
      313, 278, 409, 748, 391, 528,
    ],
    "Championship 26/27|29/08/2026|Derby|Swansea": [
      437, 280, 282, 706, 337, 517,
    ],
    "Championship 26/27|29/08/2026|Middlesbrough|West Brom": [
      515, 267, 218, 718, 360, 562,
    ],
    "Championship 26/27|29/08/2026|Wolves|Stoke": [
      484, 277, 238, 665, 290, 502,
    ],
    "Championship 26/27|29/08/2026|Blackburn|QPR": [
      451, 280, 269, 689, 322, 545,
    ],
    "Championship 26/27|29/08/2026|Bolton|Lincoln": [
      441, 243, 315, 718, 362, 536,
    ],
    "Championship 26/27|29/08/2026|Bristol City|Portsmouth": [
      428, 273, 299, 706, 324, 556,
    ],
    "Championship 26/27|29/08/2026|Cardiff|Sheffield United": [
      472, 271, 257, 724, 372, 641,
    ],
    "Championship 26/27|29/08/2026|Charlton|Preston": [
      474, 262, 264, 685, 322, 553,
    ],
    "Championship 26/27|29/08/2026|Norwich|Burnley": [
      435, 306, 260, 704, 336, 564,
    ],
    "Championship 26/27|29/08/2026|Southampton|Millwall": [
      343, 293, 364, 726, 385, 606,
    ],
    "Championship 26/27|29/08/2026|Watford|West Ham": [
      348, 271, 381, 690, 334, 567,
    ],
    "League One 26/27|29/08/2026|Blackpool|Peterborough": [
      445, 281, 274, 695, 319, 559,
    ],
    "League One 26/27|29/08/2026|Milton Keynes Dons|Leicester": [
      561, 239, 200, 750, 387, 558,
    ],
    "League One 26/27|29/08/2026|Cambridge|Huddersfield": [
      409, 284, 306, 707, 328, 521,
    ],
    "League One 26/27|29/08/2026|Leyton Orient|Barnsley": [
      437, 273, 290, 706, 329, 562,
    ],
    "League One 26/27|29/08/2026|Notts County|Burton": [
      436, 287, 277, 691, 301, 471,
    ],
    "League One 26/27|29/08/2026|Plymouth|Bradford": [
      379, 295, 327, 701, 317, 565,
    ],
    "League One 26/27|29/08/2026|Sheffield Weds|Bromley": [
      283, 264, 453, 686, 315, 587,
    ],
    "League One 26/27|29/08/2026|Stevenage|Doncaster": [
      454, 280, 266, 669, 290, 420,
    ],
    "League One 26/27|29/08/2026|Stockport|Wycombe": [
      454, 258, 288, 734, 376, 588,
    ],
    "League Two 26/27|29/08/2026|Barnet|Cheltenham": [
      621, 213, 165, 733, 371, 599,
    ],
    "League Two 26/27|29/08/2026|Port Vale|Crewe": [
      334, 301, 364, 656, 273, 532,
    ],
    "League Two 26/27|29/08/2026|Rotherham|Chesterfield": [
      334, 270, 395, 682, 294, 528,
    ],
    "League Two 26/27|29/08/2026|Colchester|Rochdale": [
      413, 276, 311, 676, 293, 532,
    ],
    "League Two 26/27|29/08/2026|Crawley Town|Bristol Rvs": [
      379, 267, 354, 670, 298, 557,
    ],
    "League Two 26/27|29/08/2026|Gillingham|Northampton": [
      393, 301, 307, 645, 268, 541,
    ],
    "League Two 26/27|29/08/2026|Grimsby|Fleetwood Town": [
      494, 275, 231, 695, 307, 558,
    ],
    "League Two 26/27|29/08/2026|Newport County|Tranmere": [
      471, 272, 256, 692, 326, 566,
    ],
    "League Two 26/27|29/08/2026|Oldham|Swindon": [
      432, 284, 284, 676, 297, 571,
    ],
    "League Two 26/27|29/08/2026|Shrewsbury|Salford": [
      319, 279, 402, 659, 287, 480,
    ],
    "League Two 26/27|29/08/2026|Walsall|Accrington": [
      524, 255, 221, 665, 283, 590,
    ],
    "League Two 26/27|29/08/2026|York|Exeter": [631, 213, 155, 732, 361, 578],
    "Scottish Premiership 26/27|29/08/2026|Celtic|Falkirk": [
      770, 142, 88, 776, 426, 615,
    ],
    "Scottish Premiership 26/27|29/08/2026|Hearts|St Johnstone": [
      572, 222, 206, 722, 353, 545,
    ],
    "Scottish Premiership 26/27|29/08/2026|Kilmarnock|Dundee United": [
      469, 288, 244, 713, 346, 559,
    ],
    "La Liga 26/27|29/08/2026|Levante|Betis": [335, 285, 381, 696, 305, 476],
    "La Liga 26/27|29/08/2026|Sociedad|Espanol": [451, 259, 290, 713, 343, 513],
    "La Liga 26/27|29/08/2026|Sevilla|Ath Madrid": [
      404, 273, 323, 702, 319, 480,
    ],
    "La Liga 2 26/27|29/08/2026|Sabadell|Almeria": [
      363, 300, 337, 662, 295, 467,
    ],
    "La Liga 2 26/27|29/08/2026|Albacete|Oviedo": [
      426, 302, 272, 640, 263, 468,
    ],
    "La Liga 2 26/27|29/08/2026|Leganes|Eldense": [
      502, 272, 226, 637, 262, 473,
    ],
    "La Liga 2 26/27|29/08/2026|Girona|Las Palmas": [
      390, 276, 334, 642, 257, 408,
    ],
    "Bundesliga 26/27|29/08/2026|FC Koln|Hoffenheim": [
      322, 252, 427, 756, 406, 542,
    ],
    "Bundesliga 26/27|29/08/2026|Union Berlin|Ein Frankfurt": [
      382, 266, 352, 742, 377, 532,
    ],
    "Bundesliga 26/27|29/08/2026|Mainz|Paderborn": [
      440, 266, 294, 758, 399, 513,
    ],
    "Bundesliga 26/27|29/08/2026|RB Leipzig|M'gladbach": [
      527, 244, 229, 764, 405, 506,
    ],
    "Bundesliga 26/27|29/08/2026|Elversberg|Leverkusen": [
      382, 261, 357, 769, 428, 524,
    ],
    "Bundesliga 26/27|29/08/2026|Dortmund|Hamburg": [
      573, 236, 190, 776, 438, 550,
    ],
    "Bundesliga 2 26/27|29/08/2026|Heidenheim|Dresden": [
      412, 274, 314, 752, 401, 571,
    ],
    "Bundesliga 2 26/27|29/08/2026|Cottbus|Greuther Furth": [
      440, 256, 304, 761, 413, 580,
    ],
    "Bundesliga 2 26/27|29/08/2026|Karlsruhe|Wolfsburg": [
      401, 277, 322, 749, 425, 629,
    ],
    "Bundesliga 2 26/27|29/08/2026|Nurnberg|Bielefeld": [
      495, 256, 249, 777, 437, 617,
    ],
    "Serie A 26/27|29/08/2026|Fiorentina|Frosinone": [
      347, 282, 371, 691, 302, 471,
    ],
    "Serie A 26/27|29/08/2026|Monza|Udinese": [356, 299, 345, 697, 316, 479],
    "Serie A 26/27|29/08/2026|Sassuolo|Torino": [431, 280, 289, 687, 307, 463],
    "Serie A 26/27|29/08/2026|Juventus|Parma": [611, 230, 159, 697, 316, 475],
    "Serie B 26/27|29/08/2026|Sampdoria|Juve Stabia": [
      408, 300, 291, 655, 274, 474,
    ],
    "Serie B 26/27|29/08/2026|Virtus Entella|Cesena": [
      422, 322, 256, 661, 281, 466,
    ],
    "Serie B 26/27|29/08/2026|Ascoli|Carrarese": [453, 291, 256, 668, 288, 481],
    "Serie B 26/27|29/08/2026|Padova|Verona": [451, 299, 250, 669, 294, 504],
    "Serie B 26/27|29/08/2026|Avellino|Vicenza": [406, 307, 287, 682, 298, 502],
    "Ligue 1 26/27|29/08/2026|Strasbourg|Lens": [267, 269, 464, 731, 371, 500],
    "Ligue 1 26/27|29/08/2026|Auxerre|Angers": [476, 286, 239, 677, 292, 472],
    "Ligue 1 26/27|29/08/2026|Lorient|Troyes": [437, 262, 301, 719, 336, 466],
    "Ligue 1 26/27|29/08/2026|Lyon|Le Havre": [534, 256, 210, 703, 331, 520],
    "Ligue 1 26/27|29/08/2026|Brest|Toulouse": [421, 264, 315, 711, 327, 474],
    "Ligue 2 26/27|29/08/2026|Annecy|Metz": [473, 268, 259, 676, 301, 447],
    "Ligue 2 26/27|29/08/2026|Red Star|Reims": [382, 303, 315, 658, 275, 413],
    "Ligue 2 26/27|29/08/2026|Guingamp|Nantes": [452, 293, 256, 644, 266, 435],
    "Eredivisie 26/27|29/08/2026|Excelsior|Sparta Rotterdam": [
      542, 255, 203, 792, 418, 525,
    ],
    "Eredivisie 26/27|29/08/2026|AZ Alkmaar|Go Ahead Eagles": [
      571, 230, 199, 760, 424, 625,
    ],
    "Eredivisie 26/27|29/08/2026|Zwolle|Nijmegen": [
      273, 247, 480, 747, 405, 533,
    ],
    "Primeira Liga 26/27|29/08/2026|Alverca|Santa Clara": [
      364, 287, 349, 671, 296, 467,
    ],
    "Primeira Liga 26/27|29/08/2026|Arouca|Maritimo": [
      437, 289, 273, 729, 364, 511,
    ],
    "Primeira Liga 26/27|29/08/2026|Academico Viseu|Porto": [
      237, 251, 511, 722, 361, 510,
    ],
    "Belgium First Division A 26/27|29/08/2026|RAAL La Louviere|Mechelen": [
      368, 290, 342, 677, 321, 454,
    ],
    "Belgium First Division A 26/27|29/08/2026|Kortrijk|Charleroi": [
      248, 268, 484, 717, 355, 526,
    ],
    "Belgium First Division A 26/27|29/08/2026|Cercle Brugge|Lommel SK": [
      425, 266, 310, 746, 425, 593,
    ],
    "Belgium First Division A 26/27|29/08/2026|Oud-Heverlee Leuven|Standard": [
      335, 278, 388, 699, 344, 558,
    ],
    "Super Lig 26/27|29/08/2026|Konyaspor|Kocaelispor": [
      401, 304, 294, 661, 280, 437,
    ],
    "Super Lig 26/27|29/08/2026|Galatasaray|Goztep": [
      716, 169, 115, 758, 407, 487,
    ],
    "Super Lig 26/27|29/08/2026|Gaziantep|Rizespor": [
      416, 265, 320, 678, 305, 478,
    ],
    "Super League Greece 26/27|29/08/2026|Volos NFC|Iraklis": [
      324, 294, 382, 644, 282, 381,
    ],
    "Super League Greece 26/27|29/08/2026|Panetolikos|Kalamata": [
      382, 293, 325, 659, 281, 407,
    ],
    "Premier League 26/27|30/08/2026|Chelsea|Brighton": [
      358, 269, 373, 737, 367, 555,
    ],
    "Premier League 26/27|30/08/2026|Leeds|Brentford": [
      377, 288, 334, 727, 359, 531,
    ],
    "Premier League 26/27|30/08/2026|Sunderland|Fulham": [
      385, 294, 321, 690, 323, 535,
    ],
    "Premier League 26/27|30/08/2026|Man United|Ipswich": [
      445, 269, 286, 773, 423, 548,
    ],
    "League One 26/27|30/08/2026|AFC Wimbledon|Wigan": [
      332, 290, 379, 653, 281, 544,
    ],
    "League One 26/27|30/08/2026|Mansfield|Luton": [
      399, 275, 326, 712, 336, 519,
    ],
    "Scottish Premiership 26/27|30/08/2026|Aberdeen|Rangers": [
      220, 232, 548, 733, 386, 576,
    ],
    "Scottish Premiership 26/27|30/08/2026|Dundee|Hibernian": [
      361, 265, 374, 723, 347, 559,
    ],
    "Scottish Premiership 26/27|30/08/2026|St Mirren|Motherwell": [
      303, 285, 412, 694, 305, 520,
    ],
    "La Liga 26/27|30/08/2026|Real Madrid|Malaga": [
      605, 215, 180, 758, 429, 525,
    ],
    "La Liga 26/27|30/08/2026|La Coruna|Valencia": [
      408, 296, 296, 692, 319, 457,
    ],
    "La Liga 26/27|30/08/2026|Celta|Ath Bilbao": [503, 263, 234, 680, 324, 416],
    "La Liga 2 26/27|30/08/2026|Andorra|Eibar": [449, 287, 264, 632, 260, 432],
    "La Liga 2 26/27|30/08/2026|Cadiz|Valladolid": [
      466, 286, 248, 614, 237, 419,
    ],
    "La Liga 2 26/27|30/08/2026|Mallorca|Ceuta": [541, 257, 202, 634, 260, 430],
    "La Liga 2 26/27|30/08/2026|Cordoba|Granada": [
      449, 288, 263, 671, 285, 473,
    ],
    "Bundesliga 26/27|30/08/2026|Freiburg|Werder Bremen": [
      511, 262, 227, 732, 380, 461,
    ],
    "Bundesliga 26/27|30/08/2026|Augsburg|Schalke 04": [
      377, 272, 351, 741, 367, 511,
    ],
    "Bundesliga 2 26/27|30/08/2026|Magdeburg|Holstein Kiel": [
      384, 273, 343, 773, 462, 572,
    ],
    "Bundesliga 2 26/27|30/08/2026|Darmstadt|Hannover": [
      387, 269, 343, 742, 401, 550,
    ],
    "Bundesliga 2 26/27|30/08/2026|St Pauli|Kaiserslautern": [
      399, 271, 330, 701, 367, 556,
    ],
    "Serie A 26/27|30/08/2026|Napoli|Como": [405, 281, 314, 721, 328, 419],
    "Serie A 26/27|30/08/2026|Cagliari|Inter": [170, 218, 613, 738, 376, 453],
    "Serie A 26/27|30/08/2026|Lazio|Genoa": [494, 266, 240, 679, 312, 447],
    "Serie B 26/27|30/08/2026|Arezzo|Palermo": [372, 316, 312, 686, 302, 480],
    "Serie B 26/27|30/08/2026|Mantova|Empoli": [423, 296, 281, 690, 311, 487],
    "Serie B 26/27|30/08/2026|Benevento|Sudtirol": [
      368, 309, 323, 650, 270, 457,
    ],
    "Serie B 26/27|30/08/2026|Pisa|Catanzaro": [333, 266, 400, 680, 295, 470],
    "Ligue 1 26/27|30/08/2026|Paris FC|Nice": [502, 262, 235, 717, 340, 520],
    "Ligue 1 26/27|30/08/2026|Rennes|Le Mans": [481, 251, 268, 747, 375, 549],
    "Ligue 1 26/27|30/08/2026|Monaco|Marseille": [423, 260, 317, 750, 406, 483],
    "Eredivisie 26/27|30/08/2026|Utrecht|PSV Eindhoven": [
      202, 224, 574, 795, 492, 568,
    ],
    "Eredivisie 26/27|30/08/2026|Feyenoord|Den Haag": [
      841, 107, 52, 843, 507, 551,
    ],
    "Eredivisie 26/27|30/08/2026|Willem II|Heerenveen": [
      293, 251, 455, 736, 399, 524,
    ],
    "Eredivisie 26/27|30/08/2026|Telstar|Ajax": [288, 280, 432, 770, 442, 575],
    "Eredivisie 26/27|30/08/2026|Cambuur|Twente": [
      190, 198, 612, 752, 415, 548,
    ],
    "Primeira Liga 26/27|30/08/2026|Nacional|Estrela": [
      426, 279, 294, 685, 326, 499,
    ],
    "Primeira Liga 26/27|30/08/2026|Casa Pia|Moreirense": [
      355, 276, 369, 653, 286, 451,
    ],
    "Primeira Liga 26/27|30/08/2026|Famalicao|Gil Vicente": [
      410, 308, 282, 681, 317, 503,
    ],
    "Belgium First Division A 26/27|30/08/2026|Gent|Club Brugge": [
      307, 223, 470, 810, 455, 517,
    ],
    "Belgium First Division A 26/27|30/08/2026|Antwerp|St Truiden": [
      464, 242, 294, 709, 358, 524,
    ],
    "Belgium First Division A 26/27|30/08/2026|St. Gilloise|Anderlecht": [
      673, 211, 116, 797, 408, 475,
    ],
    "Belgium First Division A 26/27|30/08/2026|Westerlo|Waregem": [
      325, 238, 438, 728, 365, 536,
    ],
    "Super Lig 26/27|30/08/2026|Eyupspor|Alanyaspor": [
      406, 282, 312, 680, 301, 432,
    ],
    "Super Lig 26/27|30/08/2026|Buyuksehyr|Kasimpasa": [
      705, 180, 115, 796, 397, 425,
    ],
    "Super Lig 26/27|30/08/2026|Samsunspor|Fenerbahce": [
      301, 266, 433, 752, 404, 564,
    ],
    "Super League Greece 26/27|30/08/2026|Aris|OFI Crete": [
      489, 270, 241, 707, 344, 451,
    ],
    "Super League Greece 26/27|30/08/2026|Atromitos|PAOK": [
      247, 269, 484, 724, 349, 443,
    ],
    "Super League Greece 26/27|30/08/2026|Kifisia|AEK": [
      269, 229, 502, 773, 387, 373,
    ],
    "Super League Greece 26/27|30/08/2026|Asteras Tripolis|Olympiakos": [
      220, 265, 515, 689, 309, 418,
    ],
    "Premier League 26/27|31/08/2026|Aston Villa|Arsenal": [
      260, 245, 495, 730, 364, 526,
    ],
    "National League 26/27|31/08/2026|Boston Utd|Hornchurch": [
      482, 265, 253, 699, 307, 534,
    ],
    "National League 26/27|31/08/2026|Carlisle|Scunthorpe": [
      549, 255, 195, 727, 349, 550,
    ],
    "National League 26/27|31/08/2026|Forest Green|Altrincham": [
      445, 281, 274, 694, 311, 518,
    ],
    "National League 26/27|31/08/2026|Harrogate|Gateshead": [
      440, 281, 279, 687, 306, 538,
    ],
    "National League 26/27|31/08/2026|Kidderminster|Barrow": [
      494, 268, 238, 677, 316, 520,
    ],
    "National League 26/27|31/08/2026|Solihull|AFC Fylde": [
      330, 260, 410, 709, 343, 547,
    ],
    "National League 26/27|31/08/2026|Sutton|Wealdstone": [
      565, 248, 187, 759, 347, 436,
    ],
    "National League 26/27|31/08/2026|Woking|Southend": [
      318, 267, 414, 702, 317, 482,
    ],
    "National League 26/27|31/08/2026|Worthing|Boreham Wood": [
      281, 262, 457, 733, 365, 550,
    ],
    "National League 26/27|31/08/2026|Yeovil|Tamworth": [
      417, 279, 304, 673, 299, 515,
    ],
    "La Liga 26/27|31/08/2026|Osasuna|Getafe": [483, 269, 247, 653, 288, 412],
    "La Liga 26/27|31/08/2026|Barcelona|Vallecano": [
      766, 149, 85, 764, 420, 592,
    ],
    "La Liga 2 26/27|31/08/2026|Burgos|Sociedad B": [
      513, 272, 215, 644, 267, 423,
    ],
    "La Liga 2 26/27|31/08/2026|Celta B|Castellon": [
      391, 290, 319, 658, 285, 454,
    ],
    "Serie A 26/27|31/08/2026|Lecce|Roma": [214, 255, 531, 710, 326, 466],
    "Serie A 26/27|31/08/2026|Atalanta|Bologna": [418, 289, 293, 708, 332, 468],
    "Ligue 2 26/27|31/08/2026|Dijon|St Etienne": [275, 305, 419, 673, 301, 427],
    "Primeira Liga 26/27|31/08/2026|Benfica|Estoril": [
      847, 103, 50, 834, 502, 553,
    ],
    "Primeira Liga 26/27|31/08/2026|Sp Braga|Guimaraes": [
      523, 262, 214, 725, 370, 470,
    ],
    "Super Lig 26/27|31/08/2026|Amedspor|Trabzonspor": [
      360, 267, 373, 713, 348, 499,
    ],
    "Super Lig 26/27|31/08/2026|Besiktas|Corum": [521, 254, 225, 724, 361, 516],
    "Super League Greece 26/27|31/08/2026|Levadeiakos|Panathinaikos": [
      282, 264, 454, 690, 316, 399,
    ],
    "Championship 26/27|01/09/2026|Lincoln|Blackburn": [
      624, 215, 160, 735, 406, 541,
    ],
    "Championship 26/27|01/09/2026|Portsmouth|Derby": [
      432, 280, 288, 702, 360, 537,
    ],
    "Championship 26/27|01/09/2026|Preston|Bristol City": [
      401, 269, 330, 685, 328, 545,
    ],
    "Championship 26/27|01/09/2026|Sheffield United|Bolton": [
      419, 278, 303, 704, 373, 566,
    ],
    "Championship 26/27|01/09/2026|Swansea|Watford": [
      546, 255, 199, 695, 360, 546,
    ],
    "Championship 26/27|01/09/2026|West Ham|Wolves": [
      472, 267, 262, 689, 343, 517,
    ],
    "Championship 26/27|01/09/2026|Birmingham|Southampton": [
      287, 275, 438, 711, 372, 555,
    ],
    "Championship 26/27|01/09/2026|Stoke|Norwich": [
      261, 272, 468, 683, 343, 531,
    ],
    "League One 26/27|01/09/2026|Bradford|Cambridge": [
      414, 287, 299, 673, 290, 515,
    ],
    "League One 26/27|01/09/2026|Bromley|Leyton Orient": [
      557, 237, 205, 756, 351, 514,
    ],
    "League One 26/27|01/09/2026|Doncaster|Notts County": [
      349, 286, 365, 684, 302, 501,
    ],
    "League One 26/27|01/09/2026|Huddersfield|Oxford": [
      508, 253, 239, 713, 335, 588,
    ],
    "League One 26/27|01/09/2026|Leicester|Plymouth": [
      388, 257, 356, 711, 335, 596,
    ],
    "League One 26/27|01/09/2026|Peterborough|Stevenage": [
      380, 288, 333, 655, 281, 487,
    ],
    "League One 26/27|01/09/2026|Wycombe|Sheffield Weds": [
      560, 224, 217, 720, 352, 587,
    ],
    "League Two 26/27|01/09/2026|Accrington|Grimsby": [
      308, 257, 435, 702, 316, 533,
    ],
    "League Two 26/27|01/09/2026|Bristol Rvs|Colchester": [
      438, 289, 274, 695, 314, 494,
    ],
    "League Two 26/27|01/09/2026|Cheltenham|York": [
      228, 232, 540, 720, 350, 559,
    ],
    "League Two 26/27|01/09/2026|Chesterfield|Gillingham": [
      558, 249, 192, 691, 327, 480,
    ],
    "League Two 26/27|01/09/2026|Crewe|Walsall": [424, 293, 282, 679, 307, 541],
    "League Two 26/27|01/09/2026|Exeter|Barnet": [346, 260, 394, 707, 332, 546],
    "League Two 26/27|01/09/2026|Fleetwood Town|Oldham": [
      346, 296, 358, 682, 300, 521,
    ],
    "League Two 26/27|01/09/2026|Northampton|Crawley Town": [
      410, 277, 313, 652, 272, 533,
    ],
    "League Two 26/27|01/09/2026|Rochdale|Shrewsbury": [
      527, 250, 222, 680, 319, 488,
    ],
    "League Two 26/27|01/09/2026|Salford|Newport County": [
      498, 260, 242, 689, 321, 547,
    ],
    "League Two 26/27|01/09/2026|Swindon|Port Vale": [
      429, 291, 280, 666, 289, 542,
    ],
    "League Two 26/27|01/09/2026|Tranmere|Rotherham": [
      407, 292, 301, 661, 287, 487,
    ],
    "National League 26/27|01/09/2026|Halifax|Hartlepool": [
      459, 278, 264, 688, 309, 529,
    ],
    "Championship 26/27|02/09/2026|Millwall|Wrexham": [
      460, 288, 253, 714, 384, 604,
    ],
    "Championship 26/27|02/09/2026|QPR|Cardiff": [351, 262, 386, 710, 360, 575],
    "Championship 26/27|02/09/2026|West Brom|Charlton": [
      430, 289, 280, 678, 317, 516,
    ],
    "Championship 26/27|02/09/2026|Burnley|Middlesbrough": [
      292, 256, 452, 700, 341, 546,
    ],
    "League One 26/27|02/09/2026|Burton|AFC Wimbledon": [
      490, 277, 232, 667, 291, 504,
    ],
    "League One 26/27|02/09/2026|Luton|Stockport": [
      400, 265, 335, 736, 352, 574,
    ],
    "League One 26/27|02/09/2026|Barnsley|Blackpool": [
      371, 268, 362, 707, 328, 593,
    ],
    "League One 26/27|02/09/2026|Wigan|Milton Keynes Dons": [
      392, 260, 348, 700, 312, 524,
    ],
    "League One 26/27|02/09/2026|Reading|Mansfield": [
      413, 279, 307, 699, 312, 501,
    ],
    "Scottish Premiership 26/27|02/09/2026|Celtic|Aberdeen": [
      819, 119, 62, 790, 464, 623,
    ],
    "Scottish Premiership 26/27|02/09/2026|Dundee|St Johnstone": [
      354, 273, 373, 710, 343, 534,
    ],
    "Scottish Premiership 26/27|02/09/2026|Kilmarnock|St Mirren": [
      381, 282, 337, 722, 363, 570,
    ],
    "Scottish Premiership 26/27|02/09/2026|Motherwell|Dundee United": [
      542, 246, 212, 732, 377, 528,
    ],
    "Scottish Premiership 26/27|02/09/2026|Falkirk|Rangers": [
      210, 244, 546, 751, 385, 568,
    ],
    "Belgium First Division A 26/27|02/09/2026|St Truiden|St. Gilloise": [
      318, 282, 400, 723, 359, 500,
    ],
    "Scottish Premiership 26/27|03/09/2026|Hibernian|Hearts": [
      465, 256, 279, 777, 375, 520,
    ],
    "La Liga 26/27|03/09/2026|Sociedad|Celta": [485, 255, 260, 723, 389, 459],
    "Ligue 1 26/27|03/09/2026|Toulouse|Lille": [342, 274, 384, 700, 310, 450],
    "Belgium First Division A 26/27|03/09/2026|Anderlecht|Kortrijk": [
      575, 221, 205, 728, 376, 557,
    ],
    "Belgium First Division A 26/27|03/09/2026|Gent|Oud-Heverlee Leuven": [
      564, 247, 190, 716, 373, 553,
    ],
    "Premier League 26/27|04/09/2026|Ipswich|Liverpool": [
      373, 275, 353, 752, 402, 556,
    ],
    "National League 26/27|04/09/2026|Altrincham|Eastleigh": [
      482, 264, 254, 695, 313, 552,
    ],
    "La Liga 26/27|04/09/2026|Betis|Real Madrid": [
      265, 268, 467, 720, 377, 521,
    ],
    "La Liga 2 26/27|04/09/2026|Las Palmas|Leganes": [
      538, 257, 205, 652, 289, 440,
    ],
    "Bundesliga 26/27|04/09/2026|Stuttgart|FC Koln": [
      577, 223, 200, 770, 411, 577,
    ],
    "Bundesliga 2 26/27|04/09/2026|Bielefeld|St Pauli": [
      487, 267, 246, 727, 381, 570,
    ],
    "Bundesliga 2 26/27|04/09/2026|Hannover|Karlsruhe": [
      630, 197, 173, 750, 433, 582,
    ],
    "Serie A 26/27|04/09/2026|Genoa|Como": [257, 263, 480, 695, 302, 430],
    "Ligue 1 26/27|04/09/2026|Lyon|Auxerre": [545, 246, 209, 719, 348, 567],
    "Ligue 1 26/27|04/09/2026|Paris SG|Monaco": [506, 254, 240, 764, 415, 519],
    "Ligue 2 26/27|04/09/2026|Grenoble|Annecy": [354, 291, 355, 653, 277, 423],
    "Ligue 2 26/27|04/09/2026|Pau FC|Sochaux": [380, 295, 325, 670, 293, 441],
    "Ligue 2 26/27|04/09/2026|Laval|Red Star": [343, 288, 369, 663, 289, 465],
    "Ligue 2 26/27|04/09/2026|Boulogne|Dijon": [417, 287, 296, 646, 260, 392],
    "Ligue 2 26/27|04/09/2026|Dunkerque|Clermont": [
      463, 270, 267, 674, 309, 453,
    ],
    "Eredivisie 26/27|04/09/2026|Sparta Rotterdam|Zwolle": [
      468, 269, 263, 725, 388, 567,
    ],
    "Primeira Liga 26/27|04/09/2026|Porto|Moreirense": [
      830, 119, 50, 797, 427, 464,
    ],
    "Belgium First Division A 26/27|04/09/2026|Lommel SK|Club Brugge": [
      219, 232, 548, 761, 428, 560,
    ],
    "Super Lig 26/27|04/09/2026|Buyuksehyr|Galatasaray": [
      349, 272, 378, 800, 411, 393,
    ],
    "Premier League 26/27|05/09/2026|Newcastle|Bournemouth": [
      360, 272, 368, 745, 376, 614,
    ],
    "Premier League 26/27|05/09/2026|Brentford|Sunderland": [
      510, 254, 236, 726, 361, 548,
    ],
    "Premier League 26/27|05/09/2026|Brighton|Leeds": [
      486, 263, 250, 726, 354, 536,
    ],
    "Premier League 26/27|05/09/2026|Fulham|Crystal Palace": [
      497, 273, 230, 741, 338, 493,
    ],
    "Premier League 26/27|05/09/2026|Man City|Coventry": [
      538, 253, 209, 766, 426, 558,
    ],
    "Premier League 26/27|05/09/2026|Nott'm Forest|Tottenham": [
      538, 262, 200, 719, 366, 546,
    ],
    "Premier League 26/27|05/09/2026|Hull|Aston Villa": [
      421, 276, 303, 744, 402, 562,
    ],
    "Championship 26/27|05/09/2026|Lincoln|Southampton": [
      415, 276, 309, 736, 416, 575,
    ],
    "Championship 26/27|05/09/2026|Preston|Blackburn": [
      474, 257, 269, 734, 339, 485,
    ],
    "Championship 26/27|05/09/2026|Stoke|Charlton": [
      385, 280, 335, 670, 311, 522,
    ],
    "Championship 26/27|05/09/2026|Burnley|Bristol City": [
      424, 252, 323, 695, 337, 502,
    ],
    "Championship 26/27|05/09/2026|Millwall|Bolton": [
      475, 266, 259, 709, 366, 577,
    ],
    "Championship 26/27|05/09/2026|Portsmouth|Cardiff": [
      365, 272, 363, 710, 370, 589,
    ],
    "Championship 26/27|05/09/2026|QPR|Middlesbrough": [
      347, 275, 378, 710, 375, 522,
    ],
    "Championship 26/27|05/09/2026|Sheffield United|Norwich": [
      408, 283, 309, 707, 382, 553,
    ],
    "Championship 26/27|05/09/2026|West Brom|Watford": [
      484, 274, 242, 676, 325, 526,
    ],
    "Championship 26/27|05/09/2026|West Ham|Derby": [
      480, 265, 255, 708, 366, 578,
    ],
    "Championship 26/27|05/09/2026|Swansea|Wrexham": [
      457, 284, 260, 717, 377, 514,
    ],
    "League One 26/27|05/09/2026|Peterborough|Sheffield Weds": [
      450, 261, 289, 698, 334, 537,
    ],
    "League One 26/27|05/09/2026|Wigan|Stockport": [
      356, 267, 377, 704, 323, 552,
    ],
    "League One 26/27|05/09/2026|Barnsley|Stevenage": [
      432, 280, 288, 674, 300, 531,
    ],
    "League One 26/27|05/09/2026|Bradford|Mansfield": [
      457, 277, 267, 669, 305, 547,
    ],
    "League One 26/27|05/09/2026|Burton|Cambridge": [
      388, 280, 332, 675, 299, 464,
    ],
    "League One 26/27|05/09/2026|Doncaster|Plymouth": [
      390, 270, 340, 696, 321, 562,
    ],
    "League One 26/27|05/09/2026|Huddersfield|Notts County": [
      460, 277, 263, 728, 370, 479,
    ],
    "League One 26/27|05/09/2026|Leicester|Oxford": [
      442, 282, 276, 699, 319, 599,
    ],
    "League One 26/27|05/09/2026|Luton|Leyton Orient": [
      616, 213, 171, 788, 400, 528,
    ],
    "League One 26/27|05/09/2026|Reading|Blackpool": [
      450, 261, 290, 727, 372, 541,
    ],
    "League One 26/27|05/09/2026|Wycombe|Milton Keynes Dons": [
      477, 243, 280, 782, 414, 510,
    ],
    "League Two 26/27|05/09/2026|Fleetwood Town|Shrewsbury": [
      492, 274, 234, 670, 301, 465,
    ],
    "League Two 26/27|05/09/2026|Salford|Port Vale": [
      460, 285, 255, 656, 276, 488,
    ],
    "League Two 26/27|05/09/2026|Accrington|Crawley Town": [
      401, 288, 312, 663, 295, 519,
    ],
    "League Two 26/27|05/09/2026|Bristol Rvs|Rotherham": [
      564, 247, 189, 705, 333, 472,
    ],
    "League Two 26/27|05/09/2026|Cheltenham|Grimsby": [
      309, 268, 423, 713, 349, 544,
    ],
    "League Two 26/27|05/09/2026|Chesterfield|Barnet": [
      416, 266, 318, 713, 348, 499,
    ],
    "League Two 26/27|05/09/2026|Crewe|York": [292, 263, 445, 696, 327, 545],
    "League Two 26/27|05/09/2026|Exeter|Walsall": [
      405, 296, 299, 682, 309, 538,
    ],
    "League Two 26/27|05/09/2026|Northampton|Newport County": [
      405, 273, 323, 670, 295, 544,
    ],
    "League Two 26/27|05/09/2026|Rochdale|Gillingham": [
      568, 239, 193, 706, 352, 511,
    ],
    "League Two 26/27|05/09/2026|Swindon|Colchester": [
      422, 280, 298, 674, 296, 555,
    ],
    "League Two 26/27|05/09/2026|Tranmere|Oldham": [
      301, 275, 425, 693, 322, 514,
    ],
    "National League 26/27|05/09/2026|Aldershot|Halifax": [
      370, 276, 354, 694, 313, 536,
    ],
    "National League 26/27|05/09/2026|Southend|Yeovil": [
      548, 241, 211, 729, 356, 525,
    ],
    "National League 26/27|05/09/2026|AFC Fylde|Worthing": [
      476, 270, 254, 709, 340, 537,
    ],
    "National League 26/27|05/09/2026|Barrow|Sutton": [
      420, 265, 315, 682, 307, 489,
    ],
    "National League 26/27|05/09/2026|Gateshead|Solihull": [
      435, 279, 286, 676, 303, 554,
    ],
    "National League 26/27|05/09/2026|Hartlepool|Woking": [
      382, 300, 318, 665, 281, 504,
    ],
    "National League 26/27|05/09/2026|Hornchurch|Forest Green": [
      446, 276, 277, 696, 314, 584,
    ],
    "National League 26/27|05/09/2026|Scunthorpe|Harrogate": [
      497, 262, 241, 717, 340, 555,
    ],
    "National League 26/27|05/09/2026|Tamworth|Boston Utd": [
      369, 273, 357, 711, 333, 522,
    ],
    "National League 26/27|05/09/2026|Wealdstone|Kidderminster": [
      409, 292, 299, 669, 280, 500,
    ],
    "National League 26/27|05/09/2026|Boreham Wood|Carlisle": [
      429, 275, 296, 749, 375, 559,
    ],
    "Scottish Premiership 26/27|05/09/2026|Aberdeen|Kilmarnock": [
      535, 239, 225, 696, 338, 548,
    ],
    "Scottish Premiership 26/27|05/09/2026|Dundee United|Falkirk": [
      449, 269, 283, 700, 334, 546,
    ],
    "Scottish Premiership 26/27|05/09/2026|Rangers|Motherwell": [
      493, 260, 247, 764, 418, 571,
    ],
    "Scottish Premiership 26/27|05/09/2026|St Mirren|Celtic": [
      154, 203, 643, 749, 420, 606,
    ],
    "La Liga 26/27|05/09/2026|Ath Bilbao|Ath Madrid": [
      399, 252, 350, 690, 328, 500,
    ],
    "La Liga 26/27|05/09/2026|Vallecano|Santander": [
      395, 277, 328, 715, 370, 581,
    ],
    "La Liga 26/27|05/09/2026|Villarreal|La Coruna": [
      537, 243, 220, 737, 384, 536,
    ],
    "La Liga 2 26/27|05/09/2026|Sociedad B|Tenerife": [
      394, 302, 304, 638, 263, 447,
    ],
    "La Liga 2 26/27|05/09/2026|Sp Gijon|Girona": [
      444, 300, 257, 650, 276, 424,
    ],
    "La Liga 2 26/27|05/09/2026|Ceuta|Celta B": [319, 293, 389, 641, 275, 413],
    "La Liga 2 26/27|05/09/2026|Valladolid|Andorra": [
      334, 292, 374, 638, 272, 416,
    ],
    "La Liga 2 26/27|05/09/2026|Eldense|Mallorca": [
      296, 284, 420, 633, 254, 468,
    ],
    "Bundesliga 26/27|05/09/2026|Leverkusen|Union Berlin": [
      609, 211, 180, 783, 421, 522,
    ],
    "Bundesliga 26/27|05/09/2026|M'gladbach|Elversberg": [
      340, 275, 385, 741, 377, 471,
    ],
    "Bundesliga 26/27|05/09/2026|Paderborn|Freiburg": [
      370, 286, 344, 752, 409, 474,
    ],
    "Bundesliga 26/27|05/09/2026|Werder Bremen|RB Leipzig": [
      207, 244, 549, 744, 377, 506,
    ],
    "Bundesliga 26/27|05/09/2026|Hoffenheim|Dortmund": [
      295, 252, 453, 775, 428, 510,
    ],
    "Bundesliga 26/27|05/09/2026|Schalke 04|Bayern Munich": [
      154, 196, 650, 790, 453, 507,
    ],
    "Bundesliga 2 26/27|05/09/2026|Kaiserslautern|Darmstadt": [
      469, 278, 253, 733, 404, 557,
    ],
    "Bundesliga 2 26/27|05/09/2026|Holstein Kiel|Nurnberg": [
      419, 244, 337, 754, 443, 525,
    ],
    "Bundesliga 2 26/27|05/09/2026|Wolfsburg|Cottbus": [
      558, 234, 208, 755, 454, 625,
    ],
    "Bundesliga 2 26/27|05/09/2026|Dresden|Bochum": [
      370, 291, 340, 729, 383, 553,
    ],
    "Serie A 26/27|05/09/2026|Fiorentina|Torino": [
      421, 285, 294, 687, 315, 454,
    ],
    "Serie A 26/27|05/09/2026|Inter|Napoli": [610, 219, 170, 753, 382, 465],
    "Serie A 26/27|05/09/2026|Roma|Atalanta": [579, 239, 182, 741, 368, 445],
    "Serie B 26/27|05/09/2026|Sudtirol|Catanzaro": [
      375, 296, 329, 687, 302, 475,
    ],
    "Serie B 26/27|05/09/2026|Ascoli|Benevento": [395, 321, 284, 674, 292, 513],
    "Serie B 26/27|05/09/2026|Carrarese|Empoli": [439, 301, 260, 665, 294, 547],
    "Ligue 1 26/27|05/09/2026|Lens|Lorient": [630, 205, 165, 753, 412, 548],
    "Ligue 1 26/27|05/09/2026|Le Havre|Brest": [338, 303, 359, 699, 309, 475],
    "Ligue 1 26/27|05/09/2026|Nice|Le Mans": [369, 262, 368, 704, 314, 526],
    "Ligue 2 26/27|05/09/2026|Metz|Rodez": [350, 266, 384, 678, 300, 491],
    "Ligue 2 26/27|05/09/2026|Reims|Guingamp": [582, 240, 177, 708, 350, 417],
    "Ligue 2 26/27|05/09/2026|St Etienne|Montpellier": [
      557, 245, 198, 692, 314, 436,
    ],
    "Eredivisie 26/27|05/09/2026|Nijmegen|Feyenoord": [
      362, 283, 355, 791, 496, 561,
    ],
    "Eredivisie 26/27|05/09/2026|Ajax|PSV Eindhoven": [
      280, 231, 489, 804, 509, 566,
    ],
    "Eredivisie 26/27|05/09/2026|Willem II|Excelsior": [
      302, 242, 456, 740, 399, 518,
    ],
    "Primeira Liga 26/27|05/09/2026|Estrela|Famalicao": [
      349, 278, 372, 669, 297, 484,
    ],
    "Primeira Liga 26/27|05/09/2026|Maritimo|Benfica": [
      131, 177, 692, 761, 431, 508,
    ],
    "Primeira Liga 26/27|05/09/2026|Alverca|Sp Braga": [
      265, 275, 460, 716, 325, 474,
    ],
    "Primeira Liga 26/27|05/09/2026|Sp Lisbon|Nacional": [
      790, 135, 75, 802, 483, 549,
    ],
    "Belgium First Division A 26/27|05/09/2026|Charleroi|St. Gilloise": [
      385, 268, 347, 780, 392, 452,
    ],
    "Belgium First Division A 26/27|05/09/2026|Mechelen|Westerlo": [
      568, 238, 194, 776, 387, 457,
    ],
    "Belgium First Division A 26/27|05/09/2026|St Truiden|RAAL La Louviere": [
      588, 220, 192, 741, 409, 513,
    ],
    "Belgium First Division A 26/27|05/09/2026|Standard|Antwerp": [
      440, 286, 274, 713, 356, 508,
    ],
    "Super Lig 26/27|05/09/2026|Erzurumspor|Konyaspor": [
      416, 275, 309, 678, 307, 456,
    ],
    "Super Lig 26/27|05/09/2026|Fenerbahce|Besiktas": [
      573, 225, 202, 809, 449, 546,
    ],
    "Super League Greece 26/27|05/09/2026|Volos NFC|Olympiakos": [
      184, 225, 592, 700, 351, 385,
    ],
    "Super League Greece 26/27|05/09/2026|AEK|Aris": [
      575, 239, 186, 701, 346, 415,
    ],
    "Premier League 26/27|06/09/2026|Everton|Man United": [
      379, 249, 372, 804, 436, 513,
    ],
    "Premier League 26/27|06/09/2026|Arsenal|Chelsea": [
      675, 198, 127, 813, 434, 488,
    ],
    "Championship 26/27|06/09/2026|Birmingham|Wolves": [
      535, 259, 206, 757, 357, 471,
    ],
    "Scottish Premiership 26/27|06/09/2026|Hearts|Dundee": [
      648, 205, 147, 754, 431, 574,
    ],
    "Scottish Premiership 26/27|06/09/2026|St Johnstone|Hibernian": [
      379, 300, 321, 710, 335, 565,
    ],
    "La Liga 26/27|06/09/2026|Valencia|Barcelona": [
      188, 228, 584, 726, 409, 514,
    ],
    "La Liga 26/27|06/09/2026|Alaves|Osasuna": [397, 301, 302, 701, 359, 504],
    "La Liga 26/27|06/09/2026|Malaga|Levante": [457, 260, 283, 724, 395, 517],
    "La Liga 26/27|06/09/2026|Espanol|Sevilla": [401, 288, 311, 694, 346, 424],
    "La Liga 2 26/27|06/09/2026|Eibar|Granada": [482, 277, 241, 640, 259, 439],
    "La Liga 2 26/27|06/09/2026|Oviedo|Burgos": [386, 290, 324, 601, 225, 417],
    "La Liga 2 26/27|06/09/2026|Castellon|Albacete": [
      563, 249, 187, 699, 327, 560,
    ],
    "La Liga 2 26/27|06/09/2026|Almeria|Cadiz": [576, 244, 180, 692, 315, 479],
    "Bundesliga 26/27|06/09/2026|Hamburg|Mainz": [396, 272, 331, 740, 358, 491],
    "Bundesliga 26/27|06/09/2026|Ein Frankfurt|Augsburg": [
      450, 252, 298, 759, 402, 548,
    ],
    "Bundesliga 2 26/27|06/09/2026|Hertha|Magdeburg": [
      510, 253, 237, 778, 497, 549,
    ],
    "Bundesliga 2 26/27|06/09/2026|Greuther Furth|Heidenheim": [
      408, 263, 329, 766, 463, 555,
    ],
    "Bundesliga 2 26/27|06/09/2026|Osnabruck|Braunschweig": [
      315, 283, 402, 733, 405, 574,
    ],
    "Serie A 26/27|06/09/2026|Frosinone|Venezia": [
      433, 283, 283, 744, 381, 545,
    ],
    "Serie A 26/27|06/09/2026|Parma|Monza": [362, 295, 344, 648, 270, 436],
    "Serie A 26/27|06/09/2026|Bologna|Sassuolo": [422, 282, 295, 704, 317, 467],
    "Serie A 26/27|06/09/2026|Juventus|Milan": [459, 281, 260, 702, 310, 451],
    "Serie B 26/27|06/09/2026|Cesena|Mantova": [403, 275, 322, 694, 298, 471],
    "Serie B 26/27|06/09/2026|Juve Stabia|Pisa": [458, 305, 238, 669, 283, 491],
    "Serie B 26/27|06/09/2026|Modena|Avellino": [454, 301, 245, 696, 308, 456],
    "Serie B 26/27|06/09/2026|Virtus Entella|Vicenza": [
      395, 304, 301, 658, 278, 478,
    ],
    "Serie B 26/27|06/09/2026|Verona|Arezzo": [395, 287, 318, 655, 278, 482],
    "Serie B 26/27|06/09/2026|Cremonese|Padova": [400, 306, 294, 654, 271, 484],
    "Ligue 1 26/27|06/09/2026|Troyes|Strasbourg": [
      469, 270, 261, 728, 352, 460,
    ],
    "Ligue 1 26/27|06/09/2026|Angers|Rennes": [309, 243, 448, 711, 348, 539],
    "Ligue 1 26/27|06/09/2026|Marseille|Paris FC": [
      413, 273, 314, 731, 373, 498,
    ],
    "Eredivisie 26/27|06/09/2026|Groningen|Twente": [
      297, 277, 427, 752, 403, 519,
    ],
    "Eredivisie 26/27|06/09/2026|Heerenveen|AZ Alkmaar": [
      291, 261, 448, 770, 458, 601,
    ],
    "Eredivisie 26/27|06/09/2026|Telstar|Cambuur": [
      576, 234, 190, 758, 434, 602,
    ],
    "Eredivisie 26/27|06/09/2026|Den Haag|For Sittard": [
      331, 247, 422, 741, 417, 559,
    ],
    "Primeira Liga 26/27|06/09/2026|Santa Clara|Rio Ave": [
      509, 266, 225, 671, 295, 504,
    ],
    "Primeira Liga 26/27|06/09/2026|Guimaraes|Casa Pia": [
      534, 255, 211, 657, 285, 454,
    ],
    "Primeira Liga 26/27|06/09/2026|Gil Vicente|Academico Viseu": [
      467, 281, 252, 688, 302, 467,
    ],
    "Belgium First Division A 26/27|06/09/2026|Cercle Brugge|Gent": [
      507, 246, 247, 779, 405, 546,
    ],
    "Belgium First Division A 26/27|06/09/2026|Kortrijk|Waregem": [
      408, 227, 365, 779, 390, 473,
    ],
    "Belgium First Division A 26/27|06/09/2026|Anderlecht|Genk": [
      383, 256, 360, 719, 366, 527,
    ],
    "Belgium First Division A 26/27|06/09/2026|Beveren|Oud-Heverlee Leuven": [
      511, 265, 224, 763, 367, 522,
    ],
    "Super Lig 26/27|06/09/2026|Kasimpasa|Amedspor": [
      402, 284, 314, 702, 323, 460,
    ],
    "Super Lig 26/27|06/09/2026|Corum|Eyupspor": [410, 276, 313, 671, 302, 469],
    "Super Lig 26/27|06/09/2026|Kocaelispor|Samsunspor": [
      369, 282, 350, 670, 299, 445,
    ],
    "Super Lig 26/27|06/09/2026|Trabzonspor|Genclerbirligi": [
      544, 232, 224, 736, 371, 520,
    ],
    "Super League Greece 26/27|06/09/2026|Atromitos|Kalamata": [
      431, 292, 277, 697, 317, 461,
    ],
    "Super League Greece 26/27|06/09/2026|OFI Crete|Kifisia": [
      434, 279, 288, 696, 316, 408,
    ],
    "Super League Greece 26/27|06/09/2026|Levadeiakos|Panetolikos": [
      440, 274, 286, 693, 335, 409,
    ],
    "Super League Greece 26/27|06/09/2026|Panathinaikos|PAOK": [
      371, 281, 349, 700, 323, 403,
    ],
    "League One 26/27|07/09/2026|Bromley|AFC Wimbledon": [
      564, 241, 195, 738, 339, 511,
    ],
    "La Liga 26/27|07/09/2026|Getafe|Celta": [438, 289, 273, 660, 299, 388],
    "La Liga 26/27|07/09/2026|Elche|Sociedad": [368, 302, 331, 709, 361, 445],
    "La Liga 2 26/27|07/09/2026|Sabadell|Cordoba": [
      475, 285, 240, 654, 277, 456,
    ],
    "Serie A 26/27|07/09/2026|Cagliari|Lecce": [423, 300, 277, 668, 286, 460],
    "Serie A 26/27|07/09/2026|Udinese|Lazio": [392, 304, 305, 683, 297, 469],
    "Serie B 26/27|07/09/2026|Palermo|Sampdoria": [
      561, 247, 192, 694, 316, 522,
    ],
    "Ligue 2 26/27|07/09/2026|Nantes|Nancy": [389, 294, 316, 659, 286, 418],
    "Primeira Liga 26/27|07/09/2026|Estoril|Arouca": [
      398, 248, 355, 733, 347, 505,
    ],
    "Super Lig 26/27|07/09/2026|Goztep|Gaziantep": [
      489, 265, 246, 695, 344, 491,
    ],
    "Super Lig 26/27|07/09/2026|Rizespor|Alanyaspor": [
      488, 264, 248, 708, 345, 453,
    ],
    "Super League Greece 26/27|07/09/2026|Asteras Tripolis|Iraklis": [
      394, 297, 309, 649, 273, 411,
    ],
    "Championship 26/27|08/09/2026|Blackburn|Sheffield United": [
      378, 292, 330, 678, 338, 576,
    ],
    "Championship 26/27|08/09/2026|Cardiff|Stoke": [
      626, 206, 168, 721, 420, 584,
    ],
    "Championship 26/27|08/09/2026|Southampton|Swansea": [
      475, 269, 256, 730, 421, 553,
    ],
    "Championship 26/27|08/09/2026|Watford|Preston": [
      390, 294, 317, 689, 343, 552,
    ],
    "Championship 26/27|08/09/2026|Wrexham|Burnley": [
      553, 259, 188, 717, 374, 518,
    ],
    "Championship 26/27|08/09/2026|Bolton|West Ham": [
      348, 280, 372, 708, 374, 583,
    ],
    "Eredivisie 26/27|08/09/2026|Utrecht|Go Ahead Eagles": [
      472, 249, 279, 758, 430, 566,
    ],
    "Eredivisie 26/27|08/09/2026|Nijmegen|Excelsior": [
      487, 247, 266, 780, 485, 550,
    ],
    "Championship 26/27|09/09/2026|Derby|West Brom": [
      408, 285, 307, 690, 354, 513,
    ],
    "Championship 26/27|09/09/2026|Norwich|Birmingham": [
      491, 265, 244, 704, 345, 507,
    ],
    "Championship 26/27|09/09/2026|Charlton|QPR": [
      340, 296, 364, 678, 347, 500,
    ],
    "Scottish Premiership 26/27|09/09/2026|Rangers|St Mirren": [
      747, 149, 104, 765, 443, 631,
    ],
    "Scottish Premiership 26/27|09/09/2026|St Johnstone|Celtic": [
      203, 253, 545, 749, 402, 579,
    ],
    "Eredivisie 26/27|09/09/2026|Twente|Telstar": [
      602, 225, 173, 768, 452, 591,
    ],
    "Primeira Liga 26/27|09/09/2026|Moreirense|Benfica": [
      121, 174, 705, 737, 366, 471,
    ],
    "League One 26/27|10/09/2026|Stevenage|Luton": [
      465, 269, 265, 739, 330, 452,
    ],
    "Primeira Liga 26/27|10/09/2026|Estrela|Sp Braga": [
      236, 257, 507, 713, 356, 451,
    ],
    "Super League Greece 26/27|10/09/2026|Panathinaikos|Kifisia": [
      621, 218, 160, 711, 350, 429,
    ],
    "Championship 26/27|11/09/2026|West Ham|Wrexham": [
      466, 266, 267, 720, 390, 545,
    ],
    "National League 26/27|11/09/2026|Kidderminster|Hartlepool": [
      427, 290, 283, 674, 295, 499,
    ],
    "La Liga 26/27|11/09/2026|Sevilla|Valencia": [431, 291, 278, 670, 327, 398],
    "La Liga 2 26/27|11/09/2026|Burgos|Ceuta": [572, 247, 181, 644, 283, 440],
    "Bundesliga 26/27|11/09/2026|Union Berlin|Schalke 04": [
      406, 258, 336, 729, 371, 492,
    ],
    "Bundesliga 2 26/27|11/09/2026|Nurnberg|Hannover": [
      387, 292, 321, 776, 476, 550,
    ],
    "Bundesliga 2 26/27|11/09/2026|Darmstadt|Bielefeld": [
      324, 283, 393, 735, 408, 583,
    ],
    "Serie A 26/27|11/09/2026|Venezia|Fiorentina": [
      501, 267, 232, 693, 316, 445,
    ],
    "Serie B 26/27|11/09/2026|Empoli|Arezzo": [434, 306, 260, 658, 282, 476],
    "Serie B 26/27|11/09/2026|Benevento|Verona": [305, 321, 374, 671, 285, 493],
    "Serie B 26/27|11/09/2026|Pisa|Virtus Entella": [
      456, 294, 250, 664, 283, 434,
    ],
    "Ligue 1 26/27|11/09/2026|Rennes|Marseille": [448, 263, 289, 760, 419, 554],
    "Ligue 2 26/27|11/09/2026|Clermont|Boulogne": [
      413, 304, 283, 643, 266, 427,
    ],
    "Ligue 2 26/27|11/09/2026|Dijon|Laval": [502, 271, 227, 648, 285, 476],
    "Ligue 2 26/27|11/09/2026|Montpellier|Pau FC": [
      461, 277, 261, 669, 305, 436,
    ],
    "Ligue 2 26/27|11/09/2026|Nancy|Reims": [313, 281, 406, 669, 295, 388],
    "Ligue 2 26/27|11/09/2026|Rodez|Grenoble": [562, 241, 197, 675, 317, 524],
    "Eredivisie 26/27|11/09/2026|AZ Alkmaar|Willem II": [
      739, 165, 96, 797, 487, 629,
    ],
    "Belgium First Division A 26/27|11/09/2026|Mechelen|Anderlecht": [
      384, 265, 351, 768, 375, 425,
    ],
    "Super Lig 26/27|11/09/2026|Besiktas|Erzurumspor": [
      610, 227, 163, 736, 388, 524,
    ],
    "Premier League 26/27|12/09/2026|Aston Villa|Nott'm Forest": [
      419, 265, 316, 714, 349, 508,
    ],
    "Premier League 26/27|12/09/2026|Bournemouth|Brentford": [
      380, 289, 331, 738, 367, 595,
    ],
    "Premier League 26/27|12/09/2026|Chelsea|Hull": [
      477, 252, 271, 762, 409, 587,
    ],
    "Premier League 26/27|12/09/2026|Crystal Palace|Ipswich": [
      391, 258, 351, 715, 341, 500,
    ],
    "Premier League 26/27|12/09/2026|Liverpool|Fulham": [
      535, 249, 216, 745, 392, 576,
    ],
    "Premier League 26/27|12/09/2026|Tottenham|Everton": [
      383, 264, 353, 708, 341, 553,
    ],
    "Premier League 26/27|12/09/2026|Sunderland|Arsenal": [
      271, 271, 458, 714, 332, 460,
    ],
    "Championship 26/27|12/09/2026|Bolton|Cardiff": [
      365, 269, 367, 708, 383, 583,
    ],
    "Championship 26/27|12/09/2026|Derby|Birmingham": [
      352, 297, 351, 684, 327, 536,
    ],
    "Championship 26/27|12/09/2026|West Brom|QPR": [
      432, 286, 283, 688, 355, 509,
    ],
    "Championship 26/27|12/09/2026|Blackburn|Millwall": [
      346, 268, 386, 681, 326, 573,
    ],
    "Championship 26/27|12/09/2026|Charlton|Portsmouth": [
      339, 289, 371, 663, 322, 557,
    ],
    "Championship 26/27|12/09/2026|Middlesbrough|Norwich": [
      518, 258, 223, 721, 392, 562,
    ],
    "Championship 26/27|12/09/2026|Preston|Lincoln": [
      276, 241, 482, 721, 403, 553,
    ],
    "Championship 26/27|12/09/2026|Southampton|Bristol City": [
      580, 224, 196, 740, 423, 595,
    ],
    "Championship 26/27|12/09/2026|Swansea|Burnley": [
      535, 260, 205, 710, 376, 497,
    ],
    "Championship 26/27|12/09/2026|Watford|Stoke": [
      483, 257, 260, 689, 346, 511,
    ],
    "League One 26/27|12/09/2026|Leyton Orient|Wycombe": [
      391, 281, 327, 724, 361, 548,
    ],
    "League One 26/27|12/09/2026|Notts County|Bradford": [
      443, 280, 277, 702, 325, 545,
    ],
    "League One 26/27|12/09/2026|AFC Wimbledon|Doncaster": [
      375, 278, 347, 667, 298, 540,
    ],
    "League One 26/27|12/09/2026|Blackpool|Bromley": [
      458, 300, 242, 690, 322, 554,
    ],
    "League One 26/27|12/09/2026|Cambridge|Reading": [
      341, 308, 351, 711, 348, 504,
    ],
    "League One 26/27|12/09/2026|Mansfield|Huddersfield": [
      309, 281, 410, 727, 393, 489,
    ],
    "League One 26/27|12/09/2026|Milton Keynes Dons|Peterborough": [
      492, 284, 223, 720, 363, 530,
    ],
    "League One 26/27|12/09/2026|Oxford|Burton": [449, 276, 275, 698, 321, 535],
    "League One 26/27|12/09/2026|Plymouth|Barnsley": [
      482, 265, 254, 743, 392, 628,
    ],
    "League One 26/27|12/09/2026|Sheffield Weds|Wigan": [
      400, 288, 312, 685, 318, 576,
    ],
    "League One 26/27|12/09/2026|Stockport|Leicester": [
      582, 229, 190, 748, 391, 612,
    ],
    "League Two 26/27|12/09/2026|Crawley Town|Cheltenham": [
      408, 275, 317, 670, 292, 517,
    ],
    "League Two 26/27|12/09/2026|Grimsby|Bristol Rvs": [
      391, 284, 325, 721, 347, 531,
    ],
    "League Two 26/27|12/09/2026|Barnet|Accrington": [
      637, 207, 157, 757, 384, 595,
    ],
    "League Two 26/27|12/09/2026|Colchester|Crewe": [
      406, 300, 295, 668, 292, 488,
    ],
    "League Two 26/27|12/09/2026|Gillingham|Tranmere": [
      462, 266, 272, 685, 319, 523,
    ],
    "League Two 26/27|12/09/2026|Newport County|Fleetwood Town": [
      321, 284, 395, 678, 311, 512,
    ],
    "League Two 26/27|12/09/2026|Oldham|Chesterfield": [
      441, 279, 280, 696, 328, 515,
    ],
    "League Two 26/27|12/09/2026|Port Vale|Exeter": [
      369, 291, 340, 644, 266, 497,
    ],
    "League Two 26/27|12/09/2026|Rotherham|Salford": [
      364, 283, 352, 655, 278, 477,
    ],
    "League Two 26/27|12/09/2026|Shrewsbury|Northampton": [
      399, 301, 301, 652, 284, 438,
    ],
    "League Two 26/27|12/09/2026|Walsall|Rochdale": [
      435, 273, 292, 696, 318, 561,
    ],
    "League Two 26/27|12/09/2026|York|Swindon": [592, 228, 180, 738, 389, 637],
    "National League 26/27|12/09/2026|Harrogate|Tamworth": [
      380, 283, 336, 704, 327, 518,
    ],
    "National League 26/27|12/09/2026|Worthing|Barrow": [
      500, 270, 229, 711, 355, 561,
    ],
    "National League 26/27|12/09/2026|Boston Utd|Wealdstone": [
      500, 280, 220, 712, 337, 546,
    ],
    "National League 26/27|12/09/2026|Eastleigh|Boreham Wood": [
      278, 231, 491, 740, 381, 555,
    ],
    "National League 26/27|12/09/2026|Halifax|Hornchurch": [
      417, 281, 302, 686, 302, 579,
    ],
    "National League 26/27|12/09/2026|Forest Green|Gateshead": [
      521, 254, 225, 692, 338, 550,
    ],
    "National League 26/27|12/09/2026|Solihull|Aldershot": [
      345, 281, 374, 701, 321, 543,
    ],
    "National League 26/27|12/09/2026|Sutton|Scunthorpe": [
      392, 279, 328, 681, 303, 502,
    ],
    "National League 26/27|12/09/2026|Woking|Altrincham": [
      428, 282, 290, 670, 280, 497,
    ],
    "National League 26/27|12/09/2026|Yeovil|AFC Fylde": [
      397, 271, 333, 690, 312, 511,
    ],
    "National League 26/27|12/09/2026|Carlisle|Southend": [
      447, 272, 280, 737, 380, 550,
    ],
    "La Liga 26/27|12/09/2026|Santander|Alaves": [462, 259, 279, 756, 446, 604],
    "La Liga 26/27|12/09/2026|Osasuna|Espanol": [494, 256, 250, 682, 326, 414],
    "La Liga 26/27|12/09/2026|Ath Bilbao|Elche": [465, 283, 252, 682, 328, 478],
    "La Liga 26/27|12/09/2026|Real Madrid|Vallecano": [
      787, 141, 72, 790, 431, 537,
    ],
    "La Liga 2 26/27|12/09/2026|Andorra|Sociedad B": [
      475, 272, 253, 658, 295, 440,
    ],
    "La Liga 2 26/27|12/09/2026|Cadiz|Las Palmas": [
      351, 271, 378, 643, 289, 435,
    ],
    "La Liga 2 26/27|12/09/2026|Girona|Castellon": [
      408, 281, 311, 666, 300, 410,
    ],
    "La Liga 2 26/27|12/09/2026|Granada|Albacete": [
      468, 282, 250, 648, 285, 475,
    ],
    "La Liga 2 26/27|12/09/2026|Cordoba|Almeria": [
      348, 269, 382, 714, 354, 528,
    ],
    "Bundesliga 26/27|12/09/2026|Mainz|Ein Frankfurt": [
      605, 231, 164, 815, 438, 495,
    ],
    "Bundesliga 26/27|12/09/2026|Dortmund|Paderborn": [
      584, 229, 187, 777, 439, 483,
    ],
    "Bundesliga 26/27|12/09/2026|Augsburg|Leverkusen": [
      325, 267, 408, 768, 426, 547,
    ],
    "Bundesliga 26/27|12/09/2026|Freiburg|M'gladbach": [
      588, 227, 186, 749, 396, 483,
    ],
    "Bundesliga 26/27|12/09/2026|Hoffenheim|Stuttgart": [
      389, 250, 362, 773, 436, 583,
    ],
    "Bundesliga 26/27|12/09/2026|FC Koln|Werder Bremen": [
      471, 267, 262, 715, 357, 542,
    ],
    "Bundesliga 2 26/27|12/09/2026|Magdeburg|Kaiserslautern": [
      403, 273, 324, 757, 438, 542,
    ],
    "Bundesliga 2 26/27|12/09/2026|Braunschweig|Dresden": [
      435, 259, 305, 753, 438, 591,
    ],
    "Bundesliga 2 26/27|12/09/2026|Bochum|Greuther Furth": [
      459, 278, 263, 746, 426, 527,
    ],
    "Bundesliga 2 26/27|12/09/2026|St Pauli|Wolfsburg": [
      347, 273, 380, 720, 399, 598,
    ],
    "Serie A 26/27|12/09/2026|Genoa|Frosinone": [329, 253, 419, 708, 317, 491],
    "Serie A 26/27|12/09/2026|Lazio|Milan": [390, 292, 318, 681, 300, 417],
    "Serie A 26/27|12/09/2026|Atalanta|Cagliari": [
      460, 288, 252, 705, 327, 478,
    ],
    "Serie B 26/27|12/09/2026|Vicenza|Juve Stabia": [
      410, 304, 286, 675, 297, 511,
    ],
    "Serie B 26/27|12/09/2026|Padova|Ascoli": [362, 314, 324, 670, 284, 488],
    "Serie B 26/27|12/09/2026|Sudtirol|Modena": [345, 313, 342, 663, 279, 448],
    "Serie B 26/27|12/09/2026|Catanzaro|Carrarese": [
      461, 279, 260, 695, 338, 557,
    ],
    "Serie B 26/27|12/09/2026|Cesena|Cremonese": [400, 307, 293, 666, 282, 492],
    "Ligue 1 26/27|12/09/2026|Strasbourg|Monaco": [
      375, 270, 356, 749, 423, 516,
    ],
    "Ligue 1 26/27|12/09/2026|Auxerre|Nice": [421, 286, 293, 713, 333, 533],
    "Ligue 1 26/27|12/09/2026|Le Havre|Angers": [395, 304, 300, 673, 291, 483],
    "Ligue 1 26/27|12/09/2026|Lorient|Toulouse": [416, 278, 306, 726, 363, 448],
    "Ligue 1 26/27|12/09/2026|Paris FC|Lyon": [436, 268, 296, 725, 348, 537],
    "Ligue 2 26/27|12/09/2026|Guingamp|Annecy": [323, 272, 405, 680, 308, 417],
    "Ligue 2 26/27|12/09/2026|Sochaux|Nantes": [450, 296, 254, 656, 280, 434],
    "Ligue 2 26/27|12/09/2026|Dunkerque|St Etienne": [
      265, 251, 483, 714, 357, 433,
    ],
    "Eredivisie 26/27|12/09/2026|Twente|Den Haag": [
      762, 160, 77, 776, 463, 589,
    ],
    "Eredivisie 26/27|12/09/2026|Go Ahead Eagles|Groningen": [
      456, 263, 281, 752, 439, 589,
    ],
    "Eredivisie 26/27|12/09/2026|For Sittard|Ajax": [
      215, 271, 514, 772, 438, 538,
    ],
    "Eredivisie 26/27|12/09/2026|Cambuur|Nijmegen": [
      160, 193, 647, 760, 444, 557,
    ],
    "Primeira Liga 26/27|12/09/2026|Nacional|Alverca": [
      408, 297, 296, 663, 285, 468,
    ],
    "Primeira Liga 26/27|12/09/2026|Casa Pia|Porto": [
      126, 159, 716, 726, 354, 453,
    ],
    "Primeira Liga 26/27|12/09/2026|Academico Viseu|Guimaraes": [
      360, 311, 329, 685, 299, 405,
    ],
    "Belgium First Division A 26/27|12/09/2026|Beveren|St Truiden": [
      290, 259, 451, 723, 361, 544,
    ],
    "Belgium First Division A 26/27|12/09/2026|Westerlo|Standard": [
      350, 260, 390, 719, 354, 559,
    ],
    "Belgium First Division A 26/27|12/09/2026|Oud-Heverlee Leuven|Cercle Brugge":
      [346, 275, 379, 715, 359, 632],
    "Belgium First Division A 26/27|12/09/2026|St. Gilloise|Lommel SK": [
      602, 233, 165, 758, 401, 515,
    ],
    "Super Lig 26/27|12/09/2026|Eyupspor|Rizespor": [
      365, 288, 347, 685, 328, 440,
    ],
    "Super Lig 26/27|12/09/2026|Samsunspor|Corum": [
      461, 275, 265, 721, 370, 511,
    ],
    "Super Lig 26/27|12/09/2026|Alanyaspor|Goztep": [
      426, 294, 280, 695, 328, 452,
    ],
    "Super Lig 26/27|12/09/2026|Konyaspor|Trabzonspor": [
      298, 266, 436, 724, 385, 460,
    ],
    "Super League Greece 26/27|12/09/2026|Olympiakos|OFI Crete": [
      711, 179, 110, 733, 371, 460,
    ],
    "Super League Greece 26/27|12/09/2026|Iraklis|Atromitos": [
      413, 285, 303, 687, 302, 404,
    ],
    "Premier League 26/27|13/09/2026|Coventry|Brighton": [
      415, 276, 309, 746, 382, 500,
    ],
    "Premier League 26/27|13/09/2026|Man United|Man City": [
      373, 247, 379, 811, 442, 481,
    ],
    "Championship 26/27|13/09/2026|Sheffield United|Wolves": [
      434, 280, 287, 709, 357, 567,
    ],
    "La Liga 26/27|13/09/2026|Celta|Malaga": [387, 285, 327, 700, 373, 450],
    "La Liga 26/27|13/09/2026|Levante|Barcelona": [
      139, 188, 673, 757, 429, 559,
    ],
    "La Liga 26/27|13/09/2026|Getafe|La Coruna": [371, 281, 348, 656, 276, 428],
    "La Liga 26/27|13/09/2026|Sociedad|Ath Madrid": [
      357, 267, 376, 710, 360, 536,
    ],
    "La Liga 2 26/27|13/09/2026|Sp Gijon|Eldense": [
      548, 262, 190, 648, 294, 440,
    ],
    "La Liga 2 26/27|13/09/2026|Valladolid|Oviedo": [
      415, 309, 276, 604, 242, 405,
    ],
    "La Liga 2 26/27|13/09/2026|Mallorca|Sabadell": [
      452, 297, 251, 645, 277, 400,
    ],
    "La Liga 2 26/27|13/09/2026|Tenerife|Leganes": [
      443, 291, 266, 618, 254, 401,
    ],
    "Bundesliga 26/27|13/09/2026|RB Leipzig|Hamburg": [
      624, 222, 154, 765, 407, 577,
    ],
    "Bundesliga 26/27|13/09/2026|Elversberg|Bayern Munich": [
      211, 224, 565, 805, 511, 564,
    ],
    "Bundesliga 2 26/27|13/09/2026|Heidenheim|Holstein Kiel": [
      497, 240, 263, 748, 444, 589,
    ],
    "Bundesliga 2 26/27|13/09/2026|Karlsruhe|Cottbus": [
      433, 259, 308, 749, 440, 621,
    ],
    "Bundesliga 2 26/27|13/09/2026|Osnabruck|Hertha": [
      300, 252, 447, 740, 415, 586,
    ],
    "Serie A 26/27|13/09/2026|Lecce|Monza": [341, 299, 360, 673, 285, 428],
    "Serie A 26/27|13/09/2026|Napoli|Bologna": [458, 288, 254, 727, 363, 458],
    "Serie A 26/27|13/09/2026|Sassuolo|Juventus": [
      282, 267, 451, 714, 339, 481,
    ],
    "Serie B 26/27|13/09/2026|Mantova|Sampdoria": [
      477, 296, 227, 670, 310, 485,
    ],
    "Serie B 26/27|13/09/2026|Avellino|Palermo": [354, 295, 351, 706, 346, 484],
    "Ligue 1 26/27|13/09/2026|Lille|Troyes": [489, 279, 233, 725, 369, 436],
    "Ligue 1 26/27|13/09/2026|Le Mans|Lens": [306, 285, 409, 746, 387, 502],
    "Ligue 1 26/27|13/09/2026|Brest|Paris SG": [238, 239, 523, 747, 388, 475],
    "Eredivisie 26/27|13/09/2026|Excelsior|Utrecht": [
      489, 276, 235, 812, 438, 499,
    ],
    "Eredivisie 26/27|13/09/2026|Heerenveen|Telstar": [
      503, 258, 238, 740, 404, 586,
    ],
    "Eredivisie 26/27|13/09/2026|Zwolle|Feyenoord": [
      192, 234, 575, 766, 427, 550,
    ],
    "Eredivisie 26/27|13/09/2026|PSV Eindhoven|Sparta Rotterdam": [
      837, 106, 57, 839, 579, 673,
    ],
    "Primeira Liga 26/27|13/09/2026|Benfica|Gil Vicente": [
      759, 157, 84, 779, 413, 482,
    ],
    "Primeira Liga 26/27|13/09/2026|Arouca|Santa Clara": [
      401, 288, 311, 692, 318, 449,
    ],
    "Primeira Liga 26/27|13/09/2026|Famalicao|Sp Lisbon": [
      192, 254, 553, 721, 349, 453,
    ],
    "Belgium First Division A 26/27|13/09/2026|Club Brugge|Antwerp": [
      729, 171, 100, 794, 445, 579,
    ],
    "Belgium First Division A 26/27|13/09/2026|Genk|Gent": [
      443, 276, 281, 723, 356, 503,
    ],
    "Belgium First Division A 26/27|13/09/2026|Waregem|Charleroi": [
      396, 287, 316, 725, 367, 556,
    ],
    "Belgium First Division A 26/27|13/09/2026|RAAL La Louviere|Kortrijk": [
      438, 275, 287, 686, 333, 517,
    ],
    "Super Lig 26/27|13/09/2026|Genclerbirligi|Kasimpasa": [
      358, 294, 348, 689, 341, 449,
    ],
    "Super Lig 26/27|13/09/2026|Amedspor|Buyuksehyr": [
      384, 270, 346, 715, 359, 471,
    ],
    "Super Lig 26/27|13/09/2026|Galatasaray|Kocaelispor": [
      712, 170, 118, 757, 403, 445,
    ],
    "Super League Greece 26/27|13/09/2026|Kalamata|Volos NFC": [
      465, 270, 265, 674, 305, 395,
    ],
    "Super League Greece 26/27|13/09/2026|Asteras Tripolis|AEK": [
      142, 202, 656, 703, 331, 369,
    ],
    "Super League Greece 26/27|13/09/2026|Kifisia|Levadeiakos": [
      422, 279, 299, 664, 289, 398,
    ],
    "Super League Greece 26/27|13/09/2026|PAOK|Aris": [
      585, 233, 182, 781, 384, 378,
    ],
    "Super League Greece 26/27|13/09/2026|Panathinaikos|Panetolikos": [
      692, 178, 130, 719, 349, 391,
    ],
    "Premier League 26/27|14/09/2026|Leeds|Newcastle": [
      451, 272, 277, 733, 358, 537,
    ],
    "La Liga 26/27|14/09/2026|Villarreal|Betis": [493, 243, 264, 739, 381, 558],
    "La Liga 2 26/27|14/09/2026|Celta B|Eibar": [395, 305, 299, 639, 271, 420],
    "Serie A 26/27|14/09/2026|Como|Parma": [626, 221, 153, 728, 354, 459],
    "Serie A 26/27|14/09/2026|Torino|Roma": [161, 211, 629, 739, 369, 432],
    "Serie A 26/27|14/09/2026|Inter|Udinese": [753, 151, 96, 783, 441, 565],
    "Ligue 2 26/27|14/09/2026|Red Star|Metz": [418, 284, 298, 696, 333, 470],
    "Primeira Liga 26/27|14/09/2026|Rio Ave|Estrela": [
      354, 276, 370, 668, 295, 465,
    ],
    "Primeira Liga 26/27|14/09/2026|Moreirense|Maritimo": [
      384, 286, 329, 675, 303, 419,
    ],
    "Primeira Liga 26/27|14/09/2026|Sp Braga|Estoril": [
      657, 195, 148, 744, 393, 452,
    ],
    "Super Lig 26/27|14/09/2026|Gaziantep|Fenerbahce": [
      204, 231, 565, 752, 410, 531,
    ],
    "Championship 26/27|15/09/2026|Bristol City|Lincoln": [
      296, 275, 429, 713, 367, 571,
    ],
    "Championship 26/27|15/09/2026|Middlesbrough|Millwall": [
      445, 279, 276, 709, 358, 621,
    ],
    "National League 26/27|15/09/2026|Aldershot|Yeovil": [
      438, 276, 286, 688, 312, 507,
    ],
    "National League 26/27|15/09/2026|Boston Utd|Woking": [
      409, 283, 308, 702, 314, 565,
    ],
    "National League 26/27|15/09/2026|Carlisle|Forest Green": [
      453, 275, 272, 730, 353, 572,
    ],
    "National League 26/27|15/09/2026|Harrogate|AFC Fylde": [
      367, 276, 357, 722, 353, 538,
    ],
    "National League 26/27|15/09/2026|Solihull|Barrow": [
      372, 277, 350, 713, 342, 597,
    ],
    "National League 26/27|15/09/2026|Southend|Tamworth": [
      591, 227, 182, 759, 396, 584,
    ],
    "National League 26/27|15/09/2026|Sutton|Eastleigh": [
      431, 275, 294, 682, 321, 503,
    ],
    "National League 26/27|15/09/2026|Wealdstone|Halifax": [
      374, 269, 357, 696, 321, 554,
    ],
    "National League 26/27|15/09/2026|Worthing|Hornchurch": [
      426, 274, 299, 688, 329, 611,
    ],
    "Scottish Premiership 26/27|15/09/2026|Falkirk|Hearts": [
      226, 235, 539, 729, 361, 595,
    ],
    "Scottish Premiership 26/27|15/09/2026|Motherwell|Aberdeen": [
      593, 234, 173, 730, 372, 562,
    ],
    "Scottish Premiership 26/27|15/09/2026|Hibernian|Kilmarnock": [
      703, 168, 129, 739, 375, 603,
    ],
    "La Liga 26/27|15/09/2026|Vallecano|Espanol": [
      429, 274, 297, 680, 325, 532,
    ],
    "La Liga 26/27|15/09/2026|Alaves|Valencia": [555, 259, 186, 689, 336, 512],
    "La Liga 26/27|15/09/2026|Elche|Real Madrid": [
      170, 217, 613, 719, 376, 505,
    ],
    "Eredivisie 26/27|15/09/2026|Ajax|Willem II": [761, 161, 78, 807, 482, 595],
    "National League 26/27|16/09/2026|Altrincham|Hartlepool": [
      368, 306, 326, 673, 307, 516,
    ],
    "National League 26/27|16/09/2026|Kidderminster|Gateshead": [
      516, 263, 221, 684, 315, 508,
    ],
    "National League 26/27|16/09/2026|Scunthorpe|Boreham Wood": [
      265, 250, 485, 737, 390, 544,
    ],
    "La Liga 26/27|16/09/2026|Ath Madrid|Osasuna": [
      595, 240, 165, 718, 365, 472,
    ],
    "La Liga 26/27|16/09/2026|La Coruna|Sevilla": [
      459, 274, 267, 705, 357, 447,
    ],
    "La Liga 26/27|16/09/2026|Barcelona|Santander": [
      762, 160, 78, 818, 516, 644,
    ],
    "League One 26/27|17/09/2026|AFC Wimbledon|Milton Keynes Dons": [
      307, 281, 412, 708, 332, 578,
    ],
    "La Liga 26/27|17/09/2026|Betis|Getafe": [558, 244, 198, 690, 325, 483],
    "La Liga 26/27|17/09/2026|Malaga|Villarreal": [
      380, 288, 333, 719, 402, 538,
    ],
    "Premier League 26/27|18/09/2026|Brentford|Chelsea": [
      454, 257, 289, 805, 421, 495,
    ],
    "Championship 26/27|18/09/2026|Bristol City|Watford": [
      500, 264, 235, 686, 346, 574,
    ],
    "National League 26/27|18/09/2026|Yeovil|Solihull": [
      499, 266, 235, 681, 321, 533,
    ],
    "La Liga 26/27|18/09/2026|Espanol|Elche": [491, 280, 228, 675, 324, 420],
    "La Liga 2 26/27|18/09/2026|Albacete|Cordoba": [
      435, 285, 279, 680, 315, 525,
    ],
    "Bundesliga 26/27|18/09/2026|Bayern Munich|Union Berlin": [
      842, 102, 55, 819, 535, 644,
    ],
    "Bundesliga 2 26/27|18/09/2026|Greuther Furth|Magdeburg": [
      433, 249, 318, 763, 439, 556,
    ],
    "Bundesliga 2 26/27|18/09/2026|Wolfsburg|Darmstadt": [
      514, 252, 234, 751, 436, 659,
    ],
    "Serie A 26/27|18/09/2026|Monza|Sassuolo": [439, 264, 297, 724, 356, 511],
    "Serie B 26/27|18/09/2026|Juve Stabia|Cesena": [
      459, 289, 251, 671, 299, 502,
    ],
    "Ligue 1 26/27|18/09/2026|Monaco|Lens": [368, 273, 360, 753, 405, 516],
    "Ligue 2 26/27|18/09/2026|Annecy|Dijon": [471, 274, 255, 675, 310, 469],
    "Ligue 2 26/27|18/09/2026|Grenoble|Clermont": [
      415, 297, 289, 655, 288, 423,
    ],
    "Ligue 2 26/27|18/09/2026|Pau FC|Dunkerque": [371, 282, 346, 704, 344, 424],
    "Ligue 2 26/27|18/09/2026|Rodez|Nancy": [491, 264, 246, 681, 321, 481],
    "Ligue 2 26/27|18/09/2026|Laval|Sochaux": [343, 297, 360, 664, 287, 482],
    "Ligue 2 26/27|18/09/2026|Reims|Montpellier": [
      481, 281, 239, 680, 308, 388,
    ],
    "Eredivisie 26/27|18/09/2026|Groningen|Zwolle": [
      546, 252, 202, 750, 395, 578,
    ],
    "Belgium First Division A 26/27|18/09/2026|Gent|Standard": [
      517, 260, 222, 714, 335, 514,
    ],
    "Super Lig 26/27|18/09/2026|Kasimpasa|Konyaspor": [
      416, 291, 293, 693, 343, 472,
    ],
    "Premier League 26/27|19/09/2026|Tottenham|Aston Villa": [
      346, 277, 377, 698, 335, 536,
    ],
    "Premier League 26/27|19/09/2026|Brighton|Arsenal": [
      298, 268, 434, 738, 362, 465,
    ],
    "Premier League 26/27|19/09/2026|Everton|Ipswich": [
      404, 278, 318, 730, 357, 493,
    ],
    "Premier League 26/27|19/09/2026|Newcastle|Hull": [
      415, 268, 316, 750, 386, 571,
    ],
    "Premier League 26/27|19/09/2026|Nott'm Forest|Coventry": [
      467, 285, 248, 717, 337, 471,
    ],
    "Championship 26/27|19/09/2026|Cardiff|Charlton": [
      571, 230, 199, 697, 363, 634,
    ],
    "Championship 26/27|19/09/2026|Millwall|West Ham": [
      434, 241, 325, 780, 418, 566,
    ],
    "Championship 26/27|19/09/2026|Stoke|Sheffield United": [
      383, 280, 336, 708, 345, 586,
    ],
    "Championship 26/27|19/09/2026|Birmingham|Middlesbrough": [
      336, 288, 376, 718, 354, 570,
    ],
    "Championship 26/27|19/09/2026|Burnley|Derby": [
      424, 269, 307, 673, 320, 543,
    ],
    "Championship 26/27|19/09/2026|Lincoln|Swansea": [
      460, 269, 272, 720, 390, 554,
    ],
    "Championship 26/27|19/09/2026|Portsmouth|Blackburn": [
      452, 284, 264, 674, 324, 564,
    ],
    "Championship 26/27|19/09/2026|QPR|Preston": [505, 269, 226, 701, 357, 557],
    "Championship 26/27|19/09/2026|Wrexham|Southampton": [
      308, 252, 440, 720, 404, 560,
    ],
    "League One 26/27|19/09/2026|Barnsley|Leicester": [
      428, 267, 305, 709, 344, 635,
    ],
    "League One 26/27|19/09/2026|Burton|Mansfield": [
      402, 272, 326, 760, 338, 411,
    ],
    "League One 26/27|19/09/2026|Blackpool|Plymouth": [
      368, 276, 356, 729, 381, 633,
    ],
    "League One 26/27|19/09/2026|Bromley|Huddersfield": [
      293, 265, 441, 690, 332, 532,
    ],
    "League One 26/27|19/09/2026|Leyton Orient|Stevenage": [
      350, 259, 392, 763, 369, 448,
    ],
    "League One 26/27|19/09/2026|Luton|Bradford": [
      434, 289, 277, 696, 323, 549,
    ],
    "League One 26/27|19/09/2026|Oxford|Cambridge": [
      423, 282, 295, 684, 311, 567,
    ],
    "League One 26/27|19/09/2026|Peterborough|Doncaster": [
      397, 288, 315, 678, 316, 547,
    ],
    "League One 26/27|19/09/2026|Reading|Notts County": [
      472, 270, 258, 718, 350, 514,
    ],
    "League One 26/27|19/09/2026|Sheffield Weds|Stockport": [
      295, 252, 454, 796, 426, 575,
    ],
    "League One 26/27|19/09/2026|Wigan|Wycombe": [387, 280, 333, 689, 311, 606],
    "League Two 26/27|19/09/2026|Rochdale|Oldham": [
      344, 284, 372, 767, 366, 470,
    ],
    "League Two 26/27|19/09/2026|Walsall|Port Vale": [
      504, 272, 224, 671, 303, 547,
    ],
    "League Two 26/27|19/09/2026|Accrington|Newport County": [
      414, 276, 310, 703, 338, 520,
    ],
    "League Two 26/27|19/09/2026|Barnet|Fleetwood Town": [
      481, 258, 261, 723, 363, 577,
    ],
    "League Two 26/27|19/09/2026|Chesterfield|York": [
      303, 276, 421, 716, 347, 502,
    ],
    "League Two 26/27|19/09/2026|Colchester|Cheltenham": [
      397, 292, 312, 688, 321, 471,
    ],
    "League Two 26/27|19/09/2026|Crewe|Shrewsbury": [
      557, 242, 201, 745, 344, 404,
    ],
    "League Two 26/27|19/09/2026|Exeter|Tranmere": [
      444, 290, 266, 673, 299, 503,
    ],
    "League Two 26/27|19/09/2026|Gillingham|Bristol Rvs": [
      358, 280, 362, 682, 303, 524,
    ],
    "League Two 26/27|19/09/2026|Grimsby|Crawley Town": [
      655, 212, 133, 735, 352, 585,
    ],
    "League Two 26/27|19/09/2026|Northampton|Rotherham": [
      347, 295, 358, 654, 272, 448,
    ],
    "League Two 26/27|19/09/2026|Salford|Swindon": [
      432, 286, 282, 678, 300, 558,
    ],
    "National League 26/27|19/09/2026|Hartlepool|Worthing": [
      392, 291, 318, 672, 302, 556,
    ],
    "National League 26/27|19/09/2026|Tamworth|Wealdstone": [
      433, 272, 295, 715, 346, 539,
    ],
    "National League 26/27|19/09/2026|AFC Fylde|Altrincham": [
      521, 263, 216, 722, 369, 501,
    ],
    "National League 26/27|19/09/2026|Barrow|Aldershot": [
      377, 276, 347, 695, 326, 541,
    ],
    "National League 26/27|19/09/2026|Boreham Wood|Harrogate": [
      652, 197, 150, 758, 426, 590,
    ],
    "National League 26/27|19/09/2026|Eastleigh|Carlisle": [
      260, 260, 479, 715, 340, 531,
    ],
    "National League 26/27|19/09/2026|Halifax|Sutton": [
      516, 264, 220, 690, 311, 526,
    ],
    "National League 26/27|19/09/2026|Forest Green|Boston Utd": [
      461, 276, 263, 712, 355, 592,
    ],
    "National League 26/27|19/09/2026|Gateshead|Southend": [
      217, 238, 545, 692, 335, 475,
    ],
    "National League 26/27|19/09/2026|Hornchurch|Scunthorpe": [
      410, 286, 304, 684, 309, 559,
    ],
    "Scottish Premiership 26/27|19/09/2026|Dundee|Motherwell": [
      364, 291, 344, 713, 344, 516,
    ],
    "Scottish Premiership 26/27|19/09/2026|Hibernian|Aberdeen": [
      572, 242, 186, 721, 360, 623,
    ],
    "Scottish Premiership 26/27|19/09/2026|St Johnstone|Falkirk": [
      514, 276, 211, 724, 366, 579,
    ],
    "Scottish Premiership 26/27|19/09/2026|St Mirren|Dundee United": [
      427, 286, 287, 684, 313, 617,
    ],
    "Scottish Premiership 26/27|19/09/2026|Kilmarnock|Hearts": [
      231, 250, 520, 739, 384, 597,
    ],
    "La Liga 26/27|19/09/2026|Osasuna|Vallecano": [
      453, 253, 294, 673, 309, 467,
    ],
    "La Liga 26/27|19/09/2026|Ath Bilbao|Alaves": [
      434, 277, 289, 694, 345, 548,
    ],
    "La Liga 26/27|19/09/2026|Celta|Santander": [434, 274, 292, 719, 396, 526],
    "La Liga 26/27|19/09/2026|Sevilla|Barcelona": [
      121, 183, 696, 756, 434, 494,
    ],
    "La Liga 2 26/27|19/09/2026|Sociedad B|Mallorca": [
      362, 307, 331, 664, 287, 438,
    ],
    "La Liga 2 26/27|19/09/2026|Andorra|Sp Gijon": [
      446, 282, 272, 642, 290, 396,
    ],
    "La Liga 2 26/27|19/09/2026|Castellon|Tenerife": [
      530, 257, 213, 674, 315, 443,
    ],
    "La Liga 2 26/27|19/09/2026|Eldense|Eibar": [264, 290, 445, 651, 279, 473],
    "La Liga 2 26/27|19/09/2026|Cadiz|Girona": [332, 290, 378, 650, 281, 417],
    "Bundesliga 26/27|19/09/2026|M'gladbach|Mainz": [
      263, 268, 469, 743, 374, 525,
    ],
    "Bundesliga 26/27|19/09/2026|Ein Frankfurt|Freiburg": [
      362, 249, 389, 774, 424, 520,
    ],
    "Bundesliga 26/27|19/09/2026|Hamburg|FC Koln": [
      362, 270, 368, 733, 369, 576,
    ],
    "Bundesliga 26/27|19/09/2026|Werder Bremen|Augsburg": [
      327, 265, 408, 720, 358, 585,
    ],
    "Bundesliga 26/27|19/09/2026|Stuttgart|Dortmund": [
      296, 255, 449, 777, 442, 538,
    ],
    "Bundesliga 2 26/27|19/09/2026|Kaiserslautern|Braunschweig": [
      476, 276, 248, 723, 395, 590,
    ],
    "Bundesliga 2 26/27|19/09/2026|Holstein Kiel|Osnabruck": [
      484, 261, 255, 743, 389, 613,
    ],
    "Bundesliga 2 26/27|19/09/2026|Karlsruhe|Nurnberg": [
      330, 229, 441, 759, 452, 603,
    ],
    "Bundesliga 2 26/27|19/09/2026|Dresden|Hertha": [
      308, 266, 426, 751, 442, 590,
    ],
    "Serie A 26/27|19/09/2026|Bologna|Torino": [500, 263, 236, 686, 315, 448],
    "Serie A 26/27|19/09/2026|Udinese|Cagliari": [447, 270, 283, 707, 323, 464],
    "Serie A 26/27|19/09/2026|Roma|Inter": [376, 290, 334, 755, 394, 475],
    "Serie A 26/27|19/09/2026|Venezia|Lazio": [345, 288, 367, 712, 324, 443],
    "Serie B 26/27|19/09/2026|Carrarese|Benevento": [
      436, 291, 273, 670, 305, 552,
    ],
    "Serie B 26/27|19/09/2026|Cremonese|Virtus Entella": [
      413, 302, 285, 663, 293, 440,
    ],
    "Serie B 26/27|19/09/2026|Palermo|Padova": [584, 244, 172, 714, 347, 526],
    "Serie B 26/27|19/09/2026|Sampdoria|Catanzaro": [
      368, 298, 334, 669, 298, 499,
    ],
    "Serie B 26/27|19/09/2026|Ascoli|Avellino": [416, 308, 275, 675, 300, 483],
    "Ligue 1 26/27|19/09/2026|Paris FC|Strasbourg": [
      459, 272, 269, 737, 367, 470,
    ],
    "Ligue 1 26/27|19/09/2026|Angers|Troyes": [415, 275, 310, 687, 316, 475],
    "Ligue 1 26/27|19/09/2026|Le Mans|Lorient": [403, 278, 319, 732, 380, 496],
    "Ligue 1 26/27|19/09/2026|Lyon|Rennes": [446, 263, 291, 748, 402, 597],
    "Ligue 1 26/27|19/09/2026|Toulouse|Le Havre": [
      506, 253, 241, 698, 341, 452,
    ],
    "Ligue 2 26/27|19/09/2026|Guingamp|Red Star": [
      372, 285, 343, 675, 301, 415,
    ],
    "Ligue 2 26/27|19/09/2026|Boulogne|Nantes": [444, 295, 262, 637, 253, 397],
    "Ligue 2 26/27|19/09/2026|Metz|St Etienne": [321, 263, 416, 707, 350, 453],
    "Eredivisie 26/27|19/09/2026|Den Haag|Cambuur": [
      387, 285, 328, 718, 377, 535,
    ],
    "Eredivisie 26/27|19/09/2026|Sparta Rotterdam|Heerenveen": [
      409, 270, 321, 724, 394, 620,
    ],
    "Eredivisie 26/27|19/09/2026|Ajax|Excelsior": [
      580, 220, 199, 794, 479, 545,
    ],
    "Eredivisie 26/27|19/09/2026|Willem II|For Sittard": [
      382, 246, 372, 732, 366, 566,
    ],
    "Primeira Liga 26/27|19/09/2026|Nacional|Famalicao": [
      336, 291, 373, 664, 287, 483,
    ],
    "Primeira Liga 26/27|19/09/2026|Gil Vicente|Maritimo": [
      519, 263, 218, 698, 331, 455,
    ],
    "Primeira Liga 26/27|19/09/2026|Alverca|Rio Ave": [
      481, 284, 236, 669, 297, 458,
    ],
    "Primeira Liga 26/27|19/09/2026|Sp Lisbon|Arouca": [
      761, 151, 88, 785, 449, 484,
    ],
    "Belgium First Division A 26/27|19/09/2026|Oud-Heverlee Leuven|RAAL La Louviere":
      [340, 298, 362, 683, 317, 543],
    "Belgium First Division A 26/27|19/09/2026|Charleroi|Cercle Brugge": [
      580, 236, 184, 756, 417, 622,
    ],
    "Belgium First Division A 26/27|19/09/2026|Lommel SK|Mechelen": [
      491, 270, 240, 700, 338, 513,
    ],
    "Belgium First Division A 26/27|19/09/2026|Anderlecht|Waregem": [
      413, 266, 321, 728, 377, 548,
    ],
    "Super Lig 26/27|19/09/2026|Kocaelispor|Gaziantep": [
      442, 284, 275, 672, 311, 443,
    ],
    "Super Lig 26/27|19/09/2026|Corum|Alanyaspor": [
      433, 282, 285, 716, 349, 468,
    ],
    "Super Lig 26/27|19/09/2026|Buyuksehyr|Genclerbirligi": [
      610, 220, 170, 722, 355, 514,
    ],
    "Super Lig 26/27|19/09/2026|Trabzonspor|Galatasaray": [
      286, 259, 455, 752, 406, 481,
    ],
    "Super League Greece 26/27|19/09/2026|Atromitos|Kifisia": [
      431, 295, 273, 686, 296, 450,
    ],
    "Super League Greece 26/27|19/09/2026|Aris|Iraklis": [
      420, 290, 290, 676, 287, 391,
    ],
    "Premier League 26/27|20/09/2026|Bournemouth|Liverpool": [
      393, 278, 329, 757, 390, 545,
    ],
    "Premier League 26/27|20/09/2026|Leeds|Crystal Palace": [
      552, 256, 192, 725, 368, 496,
    ],
    "Premier League 26/27|20/09/2026|Man City|Sunderland": [
      622, 218, 160, 755, 399, 527,
    ],
    "Premier League 26/27|20/09/2026|Fulham|Man United": [
      254, 272, 474, 719, 340, 543,
    ],
    "Championship 26/27|20/09/2026|Wolves|West Brom": [
      423, 271, 306, 755, 369, 468,
    ],
    "Championship 26/27|20/09/2026|Norwich|Bolton": [
      484, 268, 248, 719, 371, 556,
    ],
    "Scottish Premiership 26/27|20/09/2026|Celtic|Rangers": [
      550, 233, 217, 832, 515, 623,
    ],
    "La Liga 26/27|20/09/2026|Getafe|Malaga": [393, 303, 303, 660, 290, 428],
    "La Liga 26/27|20/09/2026|Ath Madrid|Real Madrid": [
      342, 257, 401, 790, 454, 486,
    ],
    "La Liga 26/27|20/09/2026|La Coruna|Betis": [394, 283, 323, 708, 352, 516],
    "La Liga 26/27|20/09/2026|Villarreal|Levante": [
      605, 208, 186, 751, 410, 560,
    ],
    "La Liga 26/27|20/09/2026|Valencia|Sociedad": [
      451, 271, 278, 676, 327, 488,
    ],
    "La Liga 2 26/27|20/09/2026|Sabadell|Oviedo": [
      398, 306, 297, 642, 265, 397,
    ],
    "La Liga 2 26/27|20/09/2026|Ceuta|Valladolid": [
      371, 306, 323, 651, 278, 393,
    ],
    "La Liga 2 26/27|20/09/2026|Almeria|Celta B": [
      504, 272, 224, 695, 338, 445,
    ],
    "La Liga 2 26/27|20/09/2026|Las Palmas|Burgos": [
      391, 304, 305, 642, 264, 410,
    ],
    "La Liga 2 26/27|20/09/2026|Leganes|Granada": [
      438, 285, 277, 639, 265, 386,
    ],
    "Bundesliga 26/27|20/09/2026|Leverkusen|RB Leipzig": [
      433, 262, 305, 792, 451, 580,
    ],
    "Bundesliga 26/27|20/09/2026|Schalke 04|Elversberg": [
      372, 289, 339, 761, 418, 522,
    ],
    "Bundesliga 26/27|20/09/2026|Paderborn|Hoffenheim": [
      366, 275, 359, 763, 418, 556,
    ],
    "Bundesliga 2 26/27|20/09/2026|Bielefeld|Heidenheim": [
      417, 272, 310, 745, 413, 621,
    ],
    "Bundesliga 2 26/27|20/09/2026|Cottbus|St Pauli": [
      430, 288, 282, 733, 411, 620,
    ],
    "Bundesliga 2 26/27|20/09/2026|Hannover|Bochum": [
      481, 261, 258, 743, 418, 575,
    ],
    "Serie A 26/27|20/09/2026|Fiorentina|Napoli": [
      287, 271, 442, 706, 331, 441,
    ],
    "Serie A 26/27|20/09/2026|Frosinone|Como": [353, 288, 359, 740, 381, 535],
    "Serie A 26/27|20/09/2026|Parma|Genoa": [401, 301, 298, 657, 285, 441],
    "Serie A 26/27|20/09/2026|Juventus|Atalanta": [
      497, 255, 248, 712, 333, 484,
    ],
    "Serie A 26/27|20/09/2026|Milan|Lecce": [641, 211, 148, 697, 325, 421],
    "Serie B 26/27|20/09/2026|Arezzo|Sudtirol": [413, 303, 285, 673, 315, 448],
    "Serie B 26/27|20/09/2026|Verona|Vicenza": [482, 286, 232, 667, 293, 527],
    "Serie B 26/27|20/09/2026|Mantova|Pisa": [488, 303, 209, 693, 323, 488],
    "Serie B 26/27|20/09/2026|Modena|Empoli": [508, 279, 213, 683, 313, 508],
    "Ligue 1 26/27|20/09/2026|Auxerre|Brest": [360, 294, 346, 727, 368, 525],
    "Ligue 1 26/27|20/09/2026|Nice|Lille": [296, 268, 437, 693, 307, 473],
    "Ligue 1 26/27|20/09/2026|Marseille|Paris SG": [
      267, 269, 464, 743, 391, 439,
    ],
    "Eredivisie 26/27|20/09/2026|Feyenoord|Utrecht": [
      647, 206, 146, 831, 508, 519,
    ],
    "Eredivisie 26/27|20/09/2026|AZ Alkmaar|Telstar": [
      628, 227, 145, 769, 462, 648,
    ],
    "Eredivisie 26/27|20/09/2026|Twente|PSV Eindhoven": [
      243, 238, 519, 806, 515, 562,
    ],
    "Eredivisie 26/27|20/09/2026|Nijmegen|Go Ahead Eagles": [
      426, 270, 305, 767, 449, 581,
    ],
    "Primeira Liga 26/27|20/09/2026|Estrela|Academico Viseu": [
      415, 277, 308, 697, 331, 460,
    ],
    "Primeira Liga 26/27|20/09/2026|Guimaraes|Moreirense": [
      559, 247, 194, 664, 277, 441,
    ],
    "Primeira Liga 26/27|20/09/2026|Santa Clara|Sp Braga": [
      326, 305, 368, 708, 322, 416,
    ],
    "Primeira Liga 26/27|20/09/2026|Estoril|Casa Pia": [
      548, 241, 211, 738, 339, 423,
    ],
    "Primeira Liga 26/27|20/09/2026|Porto|Benfica": [
      367, 278, 355, 745, 393, 453,
    ],
    "Belgium First Division A 26/27|20/09/2026|Antwerp|St. Gilloise": [
      198, 200, 602, 802, 441, 457,
    ],
    "Belgium First Division A 26/27|20/09/2026|St Truiden|Westerlo": [
      555, 228, 217, 806, 417, 537,
    ],
    "Belgium First Division A 26/27|20/09/2026|Club Brugge|Genk": [
      652, 198, 150, 769, 425, 592,
    ],
    "Belgium First Division A 26/27|20/09/2026|Kortrijk|Beveren": [
      320, 260, 420, 692, 332, 511,
    ],
    "Super Lig 26/27|20/09/2026|Erzurumspor|Samsunspor": [
      359, 277, 364, 685, 327, 457,
    ],
    "Super Lig 26/27|20/09/2026|Fenerbahce|Eyupspor": [
      712, 167, 121, 758, 436, 553,
    ],
    "Super Lig 26/27|20/09/2026|Amedspor|Besiktas": [
      356, 276, 368, 726, 379, 501,
    ],
    "Super Lig 26/27|20/09/2026|Goztep|Rizespor": [
      456, 265, 279, 722, 369, 516,
    ],
    "Super League Greece 26/27|20/09/2026|Levadeiakos|Olympiakos": [
      215, 263, 522, 682, 299, 391,
    ],
    "Super League Greece 26/27|20/09/2026|Volos NFC|AEK": [
      135, 168, 696, 733, 372, 377,
    ],
    "Super League Greece 26/27|20/09/2026|OFI Crete|Asteras Tripolis": [
      484, 287, 229, 705, 347, 410,
    ],
    "Super League Greece 26/27|20/09/2026|Kalamata|Panathinaikos": [
      240, 278, 482, 707, 341, 393,
    ],
    "Super League Greece 26/27|20/09/2026|Panetolikos|PAOK": [
      190, 247, 563, 709, 354, 378,
    ],
    "La Liga 2 26/27|25/09/2026|Girona|Albacete": [
      545, 257, 198, 668, 306, 432,
    ],
    "League One 26/27|26/09/2026|Cambridge|AFC Wimbledon": [
      536, 252, 212, 689, 312, 566,
    ],
    "League One 26/27|26/09/2026|Plymouth|Burton": [
      589, 221, 190, 728, 366, 562,
    ],
    "League One 26/27|26/09/2026|Stockport|Peterborough": [
      543, 262, 195, 729, 375, 573,
    ],
    "League One 26/27|26/09/2026|Wycombe|Reading": [
      346, 257, 396, 800, 429, 524,
    ],
    "League Two 26/27|26/09/2026|Bristol Rvs|Exeter": [
      418, 294, 287, 686, 321, 489,
    ],
    "League Two 26/27|26/09/2026|Cheltenham|Chesterfield": [
      363, 271, 366, 713, 351, 516,
    ],
    "League Two 26/27|26/09/2026|Fleetwood Town|Rochdale": [
      433, 278, 289, 689, 293, 511,
    ],
    "League Two 26/27|26/09/2026|Newport County|Grimsby": [
      283, 268, 448, 706, 327, 568,
    ],
    "League Two 26/27|26/09/2026|Rotherham|Crewe": [
      369, 295, 336, 665, 280, 501,
    ],
    "League Two 26/27|26/09/2026|Shrewsbury|Colchester": [
      321, 296, 383, 659, 285, 437,
    ],
    "League Two 26/27|26/09/2026|Swindon|Accrington": [
      454, 268, 277, 688, 323, 574,
    ],
    "League Two 26/27|26/09/2026|Tranmere|Walsall": [
      318, 292, 391, 673, 306, 554,
    ],
    "League Two 26/27|26/09/2026|York|Gillingham": [
      613, 226, 161, 745, 374, 562,
    ],
    "League Two 26/27|26/09/2026|Oldham|Salford": [
      410, 267, 323, 749, 338, 462,
    ],
    "National League 26/27|26/09/2026|Aldershot|Tamworth": [
      413, 288, 298, 694, 318, 521,
    ],
    "National League 26/27|26/09/2026|Altrincham|Hornchurch": [
      388, 298, 314, 695, 300, 515,
    ],
    "National League 26/27|26/09/2026|Boston Utd|AFC Fylde": [
      392, 276, 331, 718, 345, 558,
    ],
    "National League 26/27|26/09/2026|Carlisle|Woking": [
      457, 272, 270, 718, 344, 582,
    ],
    "National League 26/27|26/09/2026|Harrogate|Eastleigh": [
      443, 278, 280, 695, 319, 529,
    ],
    "National League 26/27|26/09/2026|Kidderminster|Yeovil": [
      436, 301, 263, 683, 298, 463,
    ],
    "National League 26/27|26/09/2026|Scunthorpe|Hartlepool": [
      441, 290, 270, 663, 290, 536,
    ],
    "National League 26/27|26/09/2026|Solihull|Boreham Wood": [
      185, 194, 622, 746, 400, 555,
    ],
    "National League 26/27|26/09/2026|Southend|Barrow": [
      688, 185, 127, 776, 431, 590,
    ],
    "National League 26/27|26/09/2026|Sutton|Forest Green": [
      346, 285, 369, 676, 300, 528,
    ],
    "National League 26/27|26/09/2026|Wealdstone|Gateshead": [
      480, 276, 244, 671, 305, 468,
    ],
    "National League 26/27|26/09/2026|Worthing|Halifax": [
      403, 284, 313, 705, 339, 563,
    ],
    "La Liga 2 26/27|26/09/2026|Ceuta|Sociedad B": [
      317, 283, 400, 662, 294, 431,
    ],
    "La Liga 2 26/27|26/09/2026|Granada|Andorra": [
      442, 282, 276, 665, 302, 409,
    ],
    "La Liga 2 26/27|26/09/2026|Tenerife|Cadiz": [495, 277, 229, 644, 279, 415],
    "La Liga 2 26/27|26/09/2026|Celta B|Sabadell": [
      374, 299, 327, 650, 277, 398,
    ],
    "La Liga 2 26/27|27/09/2026|Valladolid|Cordoba": [
      399, 279, 321, 659, 297, 394,
    ],
    "La Liga 2 26/27|27/09/2026|Mallorca|Almeria": [
      447, 290, 263, 680, 309, 441,
    ],
    "La Liga 2 26/27|27/09/2026|Burgos|Eldense": [578, 245, 176, 670, 307, 465],
    "La Liga 2 26/27|27/09/2026|Eibar|Las Palmas": [
      502, 280, 218, 689, 321, 426,
    ],
    "La Liga 2 26/27|27/09/2026|Oviedo|Sp Gijon": [
      434, 262, 304, 721, 305, 363,
    ],
    "La Liga 2 26/27|28/09/2026|Leganes|Castellon": [
      239, 272, 489, 680, 305, 440,
    ],
    "National League 26/27|29/09/2026|Boreham Wood|Kidderminster": [
      612, 212, 177, 733, 375, 516,
    ],
    "National League 26/27|29/09/2026|AFC Fylde|Carlisle": [
      419, 286, 294, 722, 353, 544,
    ],
    "National League 26/27|29/09/2026|Barrow|Scunthorpe": [
      379, 284, 338, 698, 334, 585,
    ],
    "National League 26/27|29/09/2026|Halifax|Boston Utd": [
      459, 283, 258, 696, 311, 604,
    ],
    "National League 26/27|29/09/2026|Forest Green|Wealdstone": [
      473, 267, 260, 720, 354, 541,
    ],
    "National League 26/27|29/09/2026|Gateshead|Altrincham": [
      218, 265, 517, 672, 293, 434,
    ],
    "National League 26/27|29/09/2026|Hartlepool|Harrogate": [
      346, 282, 371, 672, 301, 487,
    ],
    "National League 26/27|29/09/2026|Hornchurch|Aldershot": [
      394, 285, 321, 680, 313, 522,
    ],
    "National League 26/27|29/09/2026|Woking|Solihull": [
      678, 205, 116, 726, 369, 588,
    ],
    "National League 26/27|29/09/2026|Yeovil|Worthing": [
      394, 278, 328, 698, 324, 494,
    ],
    "National League 26/27|30/09/2026|Eastleigh|Southend": [
      264, 239, 497, 729, 372, 520,
    ],
    "National League 26/27|30/09/2026|Tamworth|Sutton": [
      378, 284, 338, 692, 326, 504,
    ],
    "La Liga 2 26/27|02/10/2026|Eldense|Oviedo": [334, 301, 365, 633, 266, 438],
    "League One 26/27|03/10/2026|Burton|Huddersfield": [
      326, 275, 398, 707, 319, 481,
    ],
    "League One 26/27|03/10/2026|Leyton Orient|Plymouth": [
      317, 277, 406, 731, 371, 595,
    ],
    "League One 26/27|03/10/2026|Reading|Bradford": [
      460, 275, 265, 697, 308, 529,
    ],
    "League Two 26/27|03/10/2026|Chesterfield|Tranmere": [
      553, 248, 199, 712, 350, 524,
    ],
    "League Two 26/27|03/10/2026|Accrington|Cheltenham": [
      366, 270, 364, 715, 340, 528,
    ],
    "League Two 26/27|03/10/2026|Crewe|Bristol Rvs": [
      413, 288, 299, 678, 300, 499,
    ],
    "League Two 26/27|03/10/2026|Exeter|Rotherham": [
      436, 292, 271, 653, 273, 453,
    ],
    "League Two 26/27|03/10/2026|Gillingham|Newport County": [
      408, 283, 309, 691, 328, 516,
    ],
    "League Two 26/27|03/10/2026|Grimsby|Shrewsbury": [
      617, 231, 153, 720, 347, 541,
    ],
    "League Two 26/27|03/10/2026|Rochdale|Swindon": [
      472, 277, 250, 712, 341, 568,
    ],
    "League Two 26/27|03/10/2026|Salford|Fleetwood Town": [
      434, 295, 271, 682, 301, 541,
    ],
    "National League 26/27|03/10/2026|Aldershot|Carlisle": [
      329, 277, 394, 714, 337, 520,
    ],
    "National League 26/27|03/10/2026|Barrow|Wealdstone": [
      427, 280, 293, 700, 339, 525,
    ],
    "National League 26/27|03/10/2026|Boreham Wood|Altrincham": [
      608, 225, 167, 744, 373, 511,
    ],
    "National League 26/27|03/10/2026|Eastleigh|Woking": [
      387, 268, 345, 680, 309, 517,
    ],
    "National League 26/27|03/10/2026|Gateshead|Worthing": [
      232, 253, 515, 680, 316, 482,
    ],
    "National League 26/27|03/10/2026|Harrogate|Hornchurch": [
      442, 287, 271, 681, 319, 522,
    ],
    "National League 26/27|03/10/2026|Hartlepool|Tamworth": [
      395, 280, 325, 659, 303, 499,
    ],
    "National League 26/27|03/10/2026|Kidderminster|Sutton": [
      461, 297, 242, 676, 295, 435,
    ],
    "National League 26/27|03/10/2026|Solihull|Halifax": [
      267, 265, 468, 689, 327, 541,
    ],
    "National League 26/27|03/10/2026|Southend|AFC Fylde": [
      481, 265, 254, 742, 392, 536,
    ],
    "National League 26/27|03/10/2026|Yeovil|Boston Utd": [
      405, 291, 304, 687, 311, 561,
    ],
    "La Liga 2 26/27|03/10/2026|Albacete|Eibar": [272, 279, 449, 679, 318, 459],
    "La Liga 2 26/27|03/10/2026|Almeria|Burgos": [454, 291, 255, 684, 302, 411],
    "La Liga 2 26/27|03/10/2026|Cadiz|Leganes": [402, 303, 294, 633, 264, 418],
    "La Liga 2 26/27|04/10/2026|Sociedad B|Granada": [
      417, 291, 292, 667, 299, 441,
    ],
    "La Liga 2 26/27|04/10/2026|Sp Gijon|Celta B": [
      439, 297, 264, 650, 272, 409,
    ],
    "La Liga 2 26/27|04/10/2026|Castellon|Ceuta": [720, 190, 91, 734, 415, 474],
    "La Liga 2 26/27|04/10/2026|Las Palmas|Valladolid": [
      550, 250, 200, 678, 310, 408,
    ],
    "La Liga 2 26/27|04/10/2026|Sabadell|Andorra": [
      466, 286, 248, 685, 330, 409,
    ],
    "La Liga 2 26/27|04/10/2026|Girona|Mallorca": [
      426, 303, 271, 673, 292, 396,
    ],
    "La Liga 2 26/27|05/10/2026|Cordoba|Tenerife": [
      404, 288, 308, 664, 301, 412,
    ],
    "Championship 26/27|09/10/2026|West Ham|QPR": [
      506, 270, 224, 729, 394, 583,
    ],
    "National League 26/27|09/10/2026|Sutton|Boreham Wood": [
      195, 189, 616, 799, 428, 407,
    ],
    "La Liga 26/27|09/10/2026|Malaga|Espanol": [387, 282, 331, 694, 350, 483],
    "Bundesliga 26/27|09/10/2026|Dortmund|Werder Bremen": [
      688, 193, 119, 785, 430, 522,
    ],
    "Bundesliga 2 26/27|09/10/2026|Heidenheim|Kaiserslautern": [
      435, 263, 302, 745, 406, 587,
    ],
    "Bundesliga 2 26/27|09/10/2026|Braunschweig|Holstein Kiel": [
      393, 276, 331, 735, 408, 608,
    ],
    "Serie B 26/27|09/10/2026|Avellino|Sampdoria": [
      439, 316, 245, 668, 301, 432,
    ],
    "Ligue 1 26/27|09/10/2026|Lens|Lyon": [414, 265, 321, 746, 402, 569],
    "Ligue 2 26/27|09/10/2026|Montpellier|Grenoble": [
      490, 279, 231, 648, 267, 453,
    ],
    "Ligue 2 26/27|09/10/2026|Nancy|Guingamp": [406, 294, 299, 664, 290, 401],
    "Ligue 2 26/27|09/10/2026|Pau FC|Laval": [485, 271, 244, 675, 307, 478],
    "Ligue 2 26/27|09/10/2026|Sochaux|Boulogne": [431, 301, 268, 655, 282, 409],
    "Ligue 2 26/27|09/10/2026|Dunkerque|Annecy": [335, 291, 374, 671, 309, 438],
    "Eredivisie 26/27|09/10/2026|PSV Eindhoven|Heerenveen": [
      761, 145, 94, 832, 567, 655,
    ],
    "Primeira Liga 26/27|09/10/2026|Moreirense|Gil Vicente": [
      317, 303, 380, 668, 288, 389,
    ],
    "Primeira Liga 26/27|09/10/2026|Sp Braga|Sp Lisbon": [
      265, 269, 466, 732, 368, 395,
    ],
    "Belgium First Division A 26/27|09/10/2026|Beveren|Lommel SK": [
      393, 282, 324, 688, 323, 525,
    ],
    "Super Lig 26/27|09/10/2026|Galatasaray|Kasimpasa": [
      731, 148, 121, 825, 493, 489,
    ],
    "Premier League 26/27|10/10/2026|Arsenal|Leeds": [
      584, 229, 187, 741, 385, 472,
    ],
    "Premier League 26/27|10/10/2026|Aston Villa|Brentford": [
      332, 276, 392, 733, 388, 499,
    ],
    "Premier League 26/27|10/10/2026|Chelsea|Bournemouth": [
      354, 282, 364, 743, 368, 568,
    ],
    "Premier League 26/27|10/10/2026|Ipswich|Fulham": [
      439, 281, 279, 729, 350, 530,
    ],
    "Premier League 26/27|10/10/2026|Sunderland|Brighton": [
      321, 253, 426, 740, 376, 488,
    ],
    "Premier League 26/27|10/10/2026|Man United|Tottenham": [
      636, 202, 161, 756, 408, 576,
    ],
    "Championship 26/27|10/10/2026|Charlton|Bristol City": [
      357, 296, 348, 661, 304, 539,
    ],
    "Championship 26/27|10/10/2026|Swansea|Norwich": [
      502, 273, 225, 713, 376, 508,
    ],
    "Championship 26/27|10/10/2026|West Brom|Birmingham": [
      381, 275, 344, 753, 361, 491,
    ],
    "Championship 26/27|10/10/2026|Blackburn|Cardiff": [
      311, 286, 402, 693, 340, 588,
    ],
    "Championship 26/27|10/10/2026|Bolton|Stoke": [
      473, 257, 271, 710, 373, 536,
    ],
    "Championship 26/27|10/10/2026|Derby|Wrexham": [
      340, 285, 375, 699, 357, 536,
    ],
    "Championship 26/27|10/10/2026|Middlesbrough|Wolves": [
      495, 274, 231, 727, 396, 583,
    ],
    "Championship 26/27|10/10/2026|Preston|Millwall": [
      231, 262, 507, 709, 381, 623,
    ],
    "Championship 26/27|10/10/2026|Sheffield United|Lincoln": [
      283, 274, 443, 716, 384, 589,
    ],
    "Championship 26/27|10/10/2026|Watford|Burnley": [
      378, 300, 322, 673, 325, 511,
    ],
    "League One 26/27|10/10/2026|Notts County|Oxford": [
      436, 270, 294, 704, 325, 566,
    ],
    "League One 26/27|10/10/2026|Plymouth|AFC Wimbledon": [
      608, 217, 175, 733, 359, 606,
    ],
    "League One 26/27|10/10/2026|Bradford|Leyton Orient": [
      540, 245, 215, 690, 310, 581,
    ],
    "League One 26/27|10/10/2026|Cambridge|Blackpool": [
      472, 268, 260, 704, 320, 601,
    ],
    "League One 26/27|10/10/2026|Doncaster|Burton": [
      450, 297, 253, 672, 300, 517,
    ],
    "League One 26/27|10/10/2026|Huddersfield|Sheffield Weds": [
      672, 166, 162, 805, 434, 579,
    ],
    "League One 26/27|10/10/2026|Leicester|Peterborough": [
      404, 306, 291, 690, 324, 608,
    ],
    "League One 26/27|10/10/2026|Mansfield|Bromley": [
      493, 274, 233, 682, 303, 533,
    ],
    "League One 26/27|10/10/2026|Milton Keynes Dons|Reading": [
      370, 306, 323, 732, 356, 551,
    ],
    "League One 26/27|10/10/2026|Stevenage|Wigan": [
      486, 285, 229, 671, 300, 514,
    ],
    "League One 26/27|10/10/2026|Stockport|Barnsley": [
      600, 211, 189, 800, 432, 592,
    ],
    "League One 26/27|10/10/2026|Wycombe|Luton": [360, 261, 379, 797, 402, 546],
    "League Two 26/27|10/10/2026|Oldham|Accrington": [
      502, 250, 248, 758, 360, 492,
    ],
    "League Two 26/27|10/10/2026|Swindon|Crewe": [368, 293, 339, 668, 296, 583],
    "League Two 26/27|10/10/2026|Bristol Rvs|Barnet": [
      297, 246, 457, 726, 386, 537,
    ],
    "League Two 26/27|10/10/2026|Cheltenham|Salford": [
      387, 270, 343, 688, 315, 547,
    ],
    "League Two 26/27|10/10/2026|Crawley Town|Chesterfield": [
      271, 284, 445, 679, 320, 518,
    ],
    "League Two 26/27|10/10/2026|Fleetwood Town|Walsall": [
      396, 284, 319, 675, 309, 579,
    ],
    "League Two 26/27|10/10/2026|Newport County|Colchester": [
      389, 287, 325, 666, 298, 497,
    ],
    "League Two 26/27|10/10/2026|Port Vale|Grimsby": [
      302, 304, 394, 682, 317, 556,
    ],
    "League Two 26/27|10/10/2026|Rotherham|Gillingham": [
      407, 289, 304, 673, 304, 456,
    ],
    "League Two 26/27|10/10/2026|Shrewsbury|Exeter": [
      344, 310, 346, 668, 306, 476,
    ],
    "League Two 26/27|10/10/2026|Tranmere|Rochdale": [
      333, 271, 395, 690, 336, 509,
    ],
    "League Two 26/27|10/10/2026|York|Northampton": [
      752, 153, 95, 760, 413, 533,
    ],
    "National League 26/27|10/10/2026|Altrincham|Aldershot": [
      441, 288, 271, 711, 342, 493,
    ],
    "National League 26/27|10/10/2026|Carlisle|Kidderminster": [
      492, 261, 248, 719, 342, 542,
    ],
    "National League 26/27|10/10/2026|AFC Fylde|Scunthorpe": [
      484, 261, 255, 712, 357, 549,
    ],
    "National League 26/27|10/10/2026|Boston Utd|Southend": [
      304, 254, 442, 731, 374, 635,
    ],
    "National League 26/27|10/10/2026|Halifax|Gateshead": [
      631, 236, 132, 673, 306, 473,
    ],
    "National League 26/27|10/10/2026|Hornchurch|Eastleigh": [
      436, 289, 275, 669, 306, 516,
    ],
    "National League 26/27|10/10/2026|Tamworth|Barrow": [
      384, 274, 343, 710, 366, 583,
    ],
    "National League 26/27|10/10/2026|Wealdstone|Yeovil": [
      332, 287, 381, 692, 335, 474,
    ],
    "National League 26/27|10/10/2026|Woking|Harrogate": [
      427, 278, 295, 718, 349, 529,
    ],
    "National League 26/27|10/10/2026|Worthing|Solihull": [
      603, 238, 159, 747, 389, 575,
    ],
    "National League 26/27|10/10/2026|Forest Green|Hartlepool": [
      539, 256, 205, 676, 306, 523,
    ],
    "Scottish Premiership 26/27|10/10/2026|Dundee United|Hibernian": [
      374, 283, 342, 718, 361, 631,
    ],
    "Scottish Premiership 26/27|10/10/2026|Falkirk|Dundee": [
      426, 271, 302, 719, 348, 587,
    ],
    "Scottish Premiership 26/27|10/10/2026|Hearts|St Mirren": [
      713, 171, 115, 735, 368, 635,
    ],
    "Scottish Premiership 26/27|10/10/2026|Rangers|Kilmarnock": [
      795, 134, 72, 788, 456, 661,
    ],
    "La Liga 26/27|10/10/2026|Alaves|Ath Madrid": [
      337, 278, 384, 719, 355, 461,
    ],
    "La Liga 26/27|10/10/2026|Barcelona|Getafe": [858, 100, 42, 775, 466, 524],
    "La Liga 26/27|10/10/2026|Real Madrid|Villarreal": [
      586, 238, 176, 782, 449, 570,
    ],
    "La Liga 2 26/27|10/10/2026|Ceuta|Sabadell": [313, 290, 397, 670, 284, 411],
    "La Liga 2 26/27|10/10/2026|Eldense|Cordoba": [
      453, 285, 262, 696, 322, 507,
    ],
    "La Liga 2 26/27|10/10/2026|Celta B|Sociedad B": [
      460, 273, 267, 696, 330, 459,
    ],
    "Bundesliga 26/27|10/10/2026|Union Berlin|Elversberg": [
      263, 239, 498, 742, 415, 542,
    ],
    "Bundesliga 26/27|10/10/2026|Mainz|Leverkusen": [
      312, 255, 433, 780, 449, 558,
    ],
    "Bundesliga 26/27|10/10/2026|Augsburg|Bayern Munich": [
      133, 184, 684, 802, 493, 614,
    ],
    "Bundesliga 26/27|10/10/2026|Paderborn|Stuttgart": [
      375, 256, 369, 756, 411, 575,
    ],
    "Bundesliga 26/27|10/10/2026|Hoffenheim|Hamburg": [
      560, 235, 205, 754, 399, 619,
    ],
    "Bundesliga 26/27|10/10/2026|RB Leipzig|Ein Frankfurt": [
      567, 225, 207, 785, 439, 592,
    ],
    "Bundesliga 2 26/27|10/10/2026|Magdeburg|Hannover": [
      342, 268, 389, 779, 496, 576,
    ],
    "Bundesliga 2 26/27|10/10/2026|Darmstadt|Cottbus": [
      350, 270, 381, 750, 406, 630,
    ],
    "Bundesliga 2 26/27|10/10/2026|Osnabruck|Dresden": [
      403, 268, 329, 741, 365, 606,
    ],
    "Bundesliga 2 26/27|10/10/2026|Nurnberg|Wolfsburg": [
      463, 284, 253, 779, 481, 652,
    ],
    "Serie A 26/27|10/10/2026|Genoa|Fiorentina": [336, 295, 369, 658, 285, 433],
    "Serie A 26/27|10/10/2026|Inter|Parma": [766, 154, 80, 778, 435, 555],
    "Serie A 26/27|10/10/2026|Napoli|Frosinone": [410, 278, 312, 737, 359, 547],
    "Serie B 26/27|10/10/2026|Benevento|Cesena": [413, 298, 289, 674, 312, 538],
    "Serie B 26/27|10/10/2026|Empoli|Palermo": [290, 297, 413, 691, 329, 489],
    "Serie B 26/27|10/10/2026|Sudtirol|Ascoli": [420, 299, 280, 666, 303, 442],
    "Serie B 26/27|10/10/2026|Virtus Entella|Juve Stabia": [
      414, 311, 275, 655, 300, 422,
    ],
    "Serie B 26/27|10/10/2026|Vicenza|Pisa": [399, 321, 280, 671, 308, 520],
    "Serie B 26/27|10/10/2026|Arezzo|Cremonese": [393, 304, 303, 655, 290, 445],
    "Ligue 1 26/27|10/10/2026|Lille|Le Havre": [548, 242, 210, 706, 365, 474],
    "Ligue 1 26/27|10/10/2026|Monaco|Toulouse": [513, 251, 236, 737, 405, 507],
    "Ligue 1 26/27|10/10/2026|Lorient|Paris FC": [362, 275, 363, 711, 326, 414],
    "Ligue 1 26/27|10/10/2026|Paris SG|Le Mans": [603, 211, 186, 758, 417, 495],
    "Ligue 1 26/27|10/10/2026|Brest|Angers": [450, 269, 281, 690, 320, 504],
    "Ligue 2 26/27|10/10/2026|Clermont|Red Star": [
      327, 293, 380, 654, 277, 420,
    ],
    "Ligue 2 26/27|10/10/2026|Nantes|Reims": [261, 277, 461, 681, 307, 394],
    "Ligue 2 26/27|10/10/2026|St Etienne|Rodez": [583, 236, 181, 729, 352, 521],
    "Eredivisie 26/27|10/10/2026|Go Ahead Eagles|Sparta Rotterdam": [
      538, 251, 211, 746, 401, 653,
    ],
    "Eredivisie 26/27|10/10/2026|Feyenoord|AZ Alkmaar": [
      526, 249, 224, 806, 512, 550,
    ],
    "Eredivisie 26/27|10/10/2026|For Sittard|Twente": [
      190, 233, 576, 772, 400, 565,
    ],
    "Eredivisie 26/27|10/10/2026|Ajax|Nijmegen": [584, 235, 181, 801, 498, 547],
    "Primeira Liga 26/27|10/10/2026|Maritimo|Porto": [
      133, 173, 694, 745, 393, 451,
    ],
    "Primeira Liga 26/27|10/10/2026|Academico Viseu|Estoril": [
      500, 265, 236, 717, 349, 455,
    ],
    "Primeira Liga 26/27|10/10/2026|Casa Pia|Santa Clara": [
      227, 278, 496, 671, 290, 480,
    ],
    "Belgium First Division A 26/27|10/10/2026|Cercle Brugge|Anderlecht": [
      292, 254, 454, 739, 382, 572,
    ],
    "Belgium First Division A 26/27|10/10/2026|RAAL La Louviere|Club Brugge": [
      145, 177, 678, 764, 419, 542,
    ],
    "Belgium First Division A 26/27|10/10/2026|Genk|Kortrijk": [
      725, 173, 103, 742, 382, 537,
    ],
    "Belgium First Division A 26/27|10/10/2026|Waregem|Gent": [
      317, 277, 405, 733, 353, 489,
    ],
    "Super Lig 26/27|10/10/2026|Genclerbirligi|Amedspor": [
      263, 268, 470, 704, 329, 509,
    ],
    "Super Lig 26/27|10/10/2026|Alanyaspor|Erzurumspor": [
      495, 272, 232, 697, 318, 426,
    ],
    "Super Lig 26/27|10/10/2026|Samsunspor|Trabzonspor": [
      288, 257, 455, 740, 388, 470,
    ],
    "Super Lig 26/27|10/10/2026|Rizespor|Fenerbahce": [
      170, 227, 603, 754, 404, 549,
    ],
    "Super League Greece 26/27|10/10/2026|AEK|OFI Crete": [
      736, 170, 94, 750, 421, 449,
    ],
    "Super League Greece 26/27|10/10/2026|Asteras Tripolis|Atromitos": [
      392, 287, 321, 682, 314, 440,
    ],
    "Premier League 26/27|11/10/2026|Crystal Palace|Nott'm Forest": [
      338, 281, 381, 685, 315, 450,
    ],
    "Premier League 26/27|11/10/2026|Hull|Everton": [
      376, 280, 344, 736, 376, 498,
    ],
    "Premier League 26/27|11/10/2026|Liverpool|Man City": [
      354, 256, 389, 750, 395, 543,
    ],
    "Championship 26/27|11/10/2026|Southampton|Portsmouth": [
      557, 232, 211, 762, 426, 585,
    ],
    "Scottish Premiership 26/27|11/10/2026|Motherwell|Celtic": [
      170, 232, 598, 760, 392, 592,
    ],
    "Scottish Premiership 26/27|11/10/2026|Aberdeen|St Johnstone": [
      347, 287, 365, 688, 301, 589,
    ],
    "La Liga 26/27|11/10/2026|Elche|Celta": [390, 279, 331, 712, 335, 416],
    "La Liga 26/27|11/10/2026|Sociedad|La Coruna": [
      360, 274, 366, 728, 364, 575,
    ],
    "La Liga 26/27|11/10/2026|Betis|Osasuna": [642, 208, 150, 734, 392, 508],
    "La Liga 26/27|11/10/2026|Santander|Valencia": [
      437, 256, 307, 736, 398, 554,
    ],
    "La Liga 2 26/27|11/10/2026|Andorra|Castellon": [
      252, 251, 497, 714, 351, 446,
    ],
    "La Liga 2 26/27|11/10/2026|Almeria|Leganes": [
      653, 208, 139, 718, 359, 447,
    ],
    "La Liga 2 26/27|11/10/2026|Mallorca|Las Palmas": [
      472, 290, 238, 669, 296, 429,
    ],
    "La Liga 2 26/27|11/10/2026|Cadiz|Sp Gijon": [422, 281, 298, 670, 293, 432],
    "Bundesliga 26/27|11/10/2026|FC Koln|M'gladbach": [
      484, 238, 278, 755, 368, 574,
    ],
    "Bundesliga 26/27|11/10/2026|Freiburg|Schalke 04": [
      563, 244, 193, 763, 412, 480,
    ],
    "Bundesliga 2 26/27|11/10/2026|St Pauli|Karlsruhe": [
      468, 269, 264, 719, 340, 571,
    ],
    "Bundesliga 2 26/27|11/10/2026|Hertha|Greuther Furth": [
      606, 217, 177, 771, 460, 586,
    ],
    "Bundesliga 2 26/27|11/10/2026|Bochum|Bielefeld": [
      461, 271, 268, 737, 365, 605,
    ],
    "Serie A 26/27|11/10/2026|Como|Roma": [350, 279, 372, 732, 377, 436],
    "Serie A 26/27|11/10/2026|Lazio|Monza": [463, 284, 254, 702, 330, 429],
    "Serie A 26/27|11/10/2026|Lecce|Bologna": [281, 302, 417, 674, 300, 443],
    "Serie A 26/27|11/10/2026|Sassuolo|Milan": [307, 273, 420, 705, 339, 445],
    "Serie A 26/27|11/10/2026|Cagliari|Juventus": [
      259, 299, 443, 705, 327, 483,
    ],
    "Serie B 26/27|11/10/2026|Catanzaro|Mantova": [
      408, 277, 315, 726, 376, 527,
    ],
    "Serie B 26/27|11/10/2026|Padova|Carrarese": [405, 326, 269, 665, 316, 550],
    "Serie B 26/27|11/10/2026|Modena|Verona": [443, 303, 254, 673, 307, 484],
    "Ligue 1 26/27|11/10/2026|Nice|Strasbourg": [341, 270, 389, 709, 342, 502],
    "Ligue 1 26/27|11/10/2026|Rennes|Auxerre": [510, 245, 245, 743, 412, 614],
    "Ligue 1 26/27|11/10/2026|Troyes|Marseille": [342, 272, 385, 720, 369, 457],
    "Eredivisie 26/27|11/10/2026|Utrecht|Willem II": [
      680, 189, 131, 759, 387, 569,
    ],
    "Eredivisie 26/27|11/10/2026|Zwolle|Cambuur": [
      422, 275, 302, 745, 364, 574,
    ],
    "Eredivisie 26/27|11/10/2026|Telstar|Den Haag": [
      523, 250, 227, 754, 384, 536,
    ],
    "Eredivisie 26/27|11/10/2026|Excelsior|Groningen": [
      437, 281, 282, 750, 392, 526,
    ],
    "Primeira Liga 26/27|11/10/2026|Rio Ave|Nacional": [
      387, 286, 327, 668, 296, 466,
    ],
    "Primeira Liga 26/27|11/10/2026|Benfica|Guimaraes": [
      803, 130, 68, 776, 440, 482,
    ],
    "Primeira Liga 26/27|11/10/2026|Arouca|Estrela": [
      520, 248, 232, 711, 345, 444,
    ],
    "Belgium First Division A 26/27|11/10/2026|Standard|Charleroi": [
      359, 279, 362, 716, 342, 545,
    ],
    "Belgium First Division A 26/27|11/10/2026|St. Gilloise|Oud-Heverlee Leuven":
      [812, 128, 60, 796, 485, 561],
    "Belgium First Division A 26/27|11/10/2026|Westerlo|Antwerp": [
      418, 267, 315, 742, 379, 530,
    ],
    "Belgium First Division A 26/27|11/10/2026|Mechelen|St Truiden": [
      260, 261, 479, 712, 349, 494,
    ],
    "Super Lig 26/27|11/10/2026|Konyaspor|Buyuksehyr": [
      367, 272, 361, 712, 339, 431,
    ],
    "Super Lig 26/27|11/10/2026|Gaziantep|Corum": [
      375, 275, 351, 707, 339, 455,
    ],
    "Super Lig 26/27|11/10/2026|Besiktas|Kocaelispor": [
      588, 225, 187, 729, 359, 503,
    ],
    "Super League Greece 26/27|11/10/2026|Kifisia|Panetolikos": [
      397, 298, 306, 656, 281, 392,
    ],
    "Super League Greece 26/27|11/10/2026|Iraklis|Levadeiakos": [
      466, 275, 258, 668, 302, 413,
    ],
    "Super League Greece 26/27|11/10/2026|Aris|Volos NFC": [
      576, 243, 181, 688, 327, 408,
    ],
    "Super League Greece 26/27|11/10/2026|Olympiakos|Panathinaikos": [
      402, 279, 319, 715, 324, 370,
    ],
    "Premier League 26/27|12/10/2026|Coventry|Newcastle": [
      431, 272, 297, 738, 384, 511,
    ],
    "La Liga 26/27|12/10/2026|Levante|Sevilla": [385, 289, 326, 701, 331, 428],
    "La Liga 2 26/27|12/10/2026|Valladolid|Albacete": [
      444, 281, 274, 667, 289, 422,
    ],
    "La Liga 2 26/27|12/10/2026|Burgos|Granada": [484, 279, 237, 684, 303, 418],
    "La Liga 2 26/27|12/10/2026|Oviedo|Eibar": [300, 287, 413, 678, 295, 430],
    "La Liga 2 26/27|12/10/2026|Tenerife|Girona": [
      380, 286, 334, 662, 288, 373,
    ],
    "Serie A 26/27|12/10/2026|Atalanta|Venezia": [461, 269, 269, 715, 358, 431],
    "Serie A 26/27|12/10/2026|Torino|Udinese": [408, 276, 315, 686, 312, 461],
    "Ligue 2 26/27|12/10/2026|Dijon|Metz": [389, 299, 313, 666, 300, 463],
    "Primeira Liga 26/27|12/10/2026|Famalicao|Alverca": [
      492, 276, 232, 686, 310, 450,
    ],
    "Super Lig 26/27|12/10/2026|Eyupspor|Goztep": [
      296, 279, 425, 691, 323, 449,
    ],
    "Super League Greece 26/27|12/10/2026|PAOK|Kalamata": [
      660, 214, 126, 743, 393, 459,
    ],
    "Championship 26/27|13/10/2026|Bristol City|Blackburn": [
      441, 288, 271, 695, 324, 569,
    ],
    "Championship 26/27|13/10/2026|Burnley|Charlton": [
      422, 295, 283, 682, 309, 516,
    ],
    "Championship 26/27|13/10/2026|Cardiff|Watford": [
      643, 207, 151, 749, 383, 644,
    ],
    "Championship 26/27|13/10/2026|Millwall|Swansea": [
      425, 276, 299, 721, 363, 534,
    ],
    "Championship 26/27|13/10/2026|Wolves|Bolton": [
      460, 273, 267, 707, 327, 542,
    ],
    "Championship 26/27|13/10/2026|Wrexham|West Brom": [
      424, 287, 289, 714, 354, 520,
    ],
    "Championship 26/27|13/10/2026|Birmingham|Preston": [
      548, 264, 188, 734, 376, 608,
    ],
    "Championship 26/27|13/10/2026|Stoke|Middlesbrough": [
      265, 284, 451, 726, 368, 549,
    ],
    "Championship 26/27|14/10/2026|Norwich|Southampton": [
      332, 263, 405, 749, 429, 524,
    ],
    "Championship 26/27|14/10/2026|Portsmouth|Sheffield United": [
      416, 277, 307, 708, 341, 597,
    ],
    "Championship 26/27|14/10/2026|QPR|Derby": [497, 269, 233, 710, 334, 562],
    "Championship 26/27|14/10/2026|Lincoln|West Ham": [
      420, 273, 307, 737, 395, 559,
    ],
    "League One 26/27|15/10/2026|Mansfield|Oxford": [
      408, 284, 308, 703, 326, 542,
    ],
    "Championship 26/27|16/10/2026|Burnley|Wolves": [
      370, 285, 344, 711, 333, 535,
    ],
    "La Liga 26/27|16/10/2026|La Coruna|Levante": [
      474, 279, 248, 718, 344, 547,
    ],
    "La Liga 2 26/27|16/10/2026|Leganes|Cordoba": [
      388, 282, 330, 681, 303, 443,
    ],
    "Bundesliga 26/27|16/10/2026|Ein Frankfurt|FC Koln": [
      433, 265, 302, 773, 436, 590,
    ],
    "Bundesliga 2 26/27|16/10/2026|Cottbus|Nurnberg": [
      346, 255, 399, 771, 459, 629,
    ],
    "Bundesliga 2 26/27|16/10/2026|Holstein Kiel|Hertha": [
      287, 260, 453, 742, 394, 612,
    ],
    "Serie A 26/27|16/10/2026|Frosinone|Sassuolo": [
      456, 293, 251, 747, 404, 613,
    ],
    "Serie B 26/27|16/10/2026|Verona|Catanzaro": [473, 283, 244, 695, 336, 499],
    "Ligue 1 26/27|16/10/2026|Le Mans|Toulouse": [431, 267, 302, 733, 381, 470],
    "Ligue 2 26/27|16/10/2026|Annecy|Nancy": [436, 286, 278, 680, 308, 426],
    "Ligue 2 26/27|16/10/2026|Grenoble|Boulogne": [
      411, 298, 291, 657, 277, 412,
    ],
    "Ligue 2 26/27|16/10/2026|Guingamp|Pau FC": [417, 280, 303, 682, 313, 421],
    "Ligue 2 26/27|16/10/2026|Laval|Clermont": [351, 303, 346, 648, 281, 476],
    "Ligue 2 26/27|16/10/2026|Reims|Dijon": [474, 275, 250, 695, 340, 408],
    "Eredivisie 26/27|16/10/2026|Heerenveen|Excelsior": [
      457, 282, 261, 768, 401, 552,
    ],
    "Super Lig 26/27|16/10/2026|Corum|Rizespor": [476, 268, 256, 731, 375, 510],
    "Premier League 26/27|17/10/2026|Everton|Chelsea": [
      499, 252, 248, 726, 367, 544,
    ],
    "Premier League 26/27|17/10/2026|Brentford|Liverpool": [
      428, 282, 290, 729, 378, 484,
    ],
    "Premier League 26/27|17/10/2026|Fulham|Hull": [
      409, 279, 313, 715, 332, 564,
    ],
    "Premier League 26/27|17/10/2026|Man City|Ipswich": [
      610, 230, 160, 780, 439, 556,
    ],
    "Premier League 26/27|17/10/2026|Newcastle|Aston Villa": [
      439, 263, 298, 733, 401, 510,
    ],
    "Championship 26/27|17/10/2026|Middlesbrough|Cardiff": [
      471, 268, 261, 759, 438, 624,
    ],
    "Championship 26/27|17/10/2026|Millwall|Lincoln": [
      465, 279, 257, 714, 353, 590,
    ],
    "Championship 26/27|17/10/2026|Watford|Charlton": [
      317, 280, 403, 695, 314, 505,
    ],
    "Championship 26/27|17/10/2026|Birmingham|QPR": [
      480, 270, 250, 736, 364, 539,
    ],
    "Championship 26/27|17/10/2026|Bristol City|Sheffield United": [
      431, 279, 290, 718, 346, 582,
    ],
    "Championship 26/27|17/10/2026|Derby|Stoke": [454, 254, 292, 732, 351, 505],
    "Championship 26/27|17/10/2026|Norwich|Portsmouth": [
      419, 281, 299, 727, 354, 560,
    ],
    "Championship 26/27|17/10/2026|Southampton|Bolton": [
      576, 237, 187, 749, 427, 570,
    ],
    "Championship 26/27|17/10/2026|Swansea|West Ham": [
      355, 288, 356, 731, 390, 510,
    ],
    "Championship 26/27|17/10/2026|West Brom|Blackburn": [
      453, 282, 265, 683, 305, 574,
    ],
    "Championship 26/27|17/10/2026|Wrexham|Preston": [
      551, 247, 203, 721, 348, 516,
    ],
    "League One 26/27|17/10/2026|Milton Keynes Dons|Luton": [
      357, 253, 390, 744, 371, 534,
    ],
    "League One 26/27|17/10/2026|Peterborough|Burton": [
      419, 287, 293, 673, 299, 531,
    ],
    "League One 26/27|17/10/2026|Barnsley|Cambridge": [
      315, 273, 412, 675, 300, 602,
    ],
    "League One 26/27|17/10/2026|Bradford|Stevenage": [
      455, 287, 258, 661, 285, 524,
    ],
    "League One 26/27|17/10/2026|Leicester|Doncaster": [
      374, 282, 344, 681, 325, 621,
    ],
    "League One 26/27|17/10/2026|Leyton Orient|Blackpool": [
      432, 273, 295, 689, 323, 606,
    ],
    "League One 26/27|17/10/2026|Plymouth|Huddersfield": [
      425, 267, 308, 743, 403, 601,
    ],
    "League One 26/27|17/10/2026|Sheffield Weds|AFC Wimbledon": [
      465, 282, 253, 678, 325, 620,
    ],
    "League One 26/27|17/10/2026|Stockport|Bromley": [
      606, 230, 164, 721, 358, 627,
    ],
    "League One 26/27|17/10/2026|Wigan|Reading": [214, 260, 526, 697, 322, 548],
    "League One 26/27|17/10/2026|Wycombe|Notts County": [
      402, 277, 321, 706, 362, 572,
    ],
    "League Two 26/27|17/10/2026|Fleetwood Town|Rotherham": [
      502, 272, 226, 660, 301, 504,
    ],
    "League Two 26/27|17/10/2026|Shrewsbury|Bristol Rvs": [
      305, 294, 401, 654, 286, 472,
    ],
    "League Two 26/27|17/10/2026|Accrington|Gillingham": [
      326, 297, 377, 661, 311, 460,
    ],
    "League Two 26/27|17/10/2026|Colchester|Exeter": [
      413, 289, 298, 658, 288, 479,
    ],
    "League Two 26/27|17/10/2026|Crewe|Rochdale": [
      417, 291, 291, 676, 309, 497,
    ],
    "League Two 26/27|17/10/2026|Grimsby|Northampton": [
      601, 231, 169, 706, 350, 566,
    ],
    "League Two 26/27|17/10/2026|Newport County|York": [
      255, 269, 476, 701, 355, 534,
    ],
    "League Two 26/27|17/10/2026|Oldham|Cheltenham": [
      466, 269, 265, 675, 320, 555,
    ],
    "League Two 26/27|17/10/2026|Port Vale|Chesterfield": [
      327, 286, 387, 672, 299, 481,
    ],
    "League Two 26/27|17/10/2026|Salford|Crawley Town": [
      642, 223, 135, 690, 334, 560,
    ],
    "League Two 26/27|17/10/2026|Swindon|Walsall": [
      370, 290, 340, 664, 314, 618,
    ],
    "League Two 26/27|17/10/2026|Tranmere|Barnet": [
      214, 217, 569, 714, 366, 575,
    ],
    "Scottish Premiership 26/27|17/10/2026|Aberdeen|St Mirren": [
      460, 283, 257, 684, 305, 620,
    ],
    "Scottish Premiership 26/27|17/10/2026|Hibernian|Falkirk": [
      485, 278, 238, 738, 372, 646,
    ],
    "Scottish Premiership 26/27|17/10/2026|Kilmarnock|Motherwell": [
      339, 280, 380, 728, 363, 565,
    ],
    "Scottish Premiership 26/27|17/10/2026|St Johnstone|Dundee United": [
      432, 286, 282, 721, 370, 608,
    ],
    "Scottish Premiership 26/27|17/10/2026|Dundee|Rangers": [
      208, 256, 535, 752, 418, 633,
    ],
    "La Liga 26/27|17/10/2026|Espanol|Ath Madrid": [
      291, 281, 429, 718, 361, 407,
    ],
    "La Liga 26/27|17/10/2026|Villarreal|Elche": [640, 197, 163, 770, 405, 479],
    "La Liga 26/27|17/10/2026|Betis|Barcelona": [124, 201, 675, 788, 451, 575],
    "La Liga 26/27|17/10/2026|Valencia|Ath Bilbao": [
      309, 276, 414, 678, 310, 459,
    ],
    "La Liga 2 26/27|17/10/2026|Sociedad B|Almeria": [
      242, 248, 510, 722, 370, 457,
    ],
    "La Liga 2 26/27|17/10/2026|Eibar|Mallorca": [438, 286, 276, 699, 331, 416],
    "La Liga 2 26/27|17/10/2026|Sp Gijon|Albacete": [
      562, 263, 174, 689, 323, 498,
    ],
    "La Liga 2 26/27|17/10/2026|Las Palmas|Castellon": [
      313, 273, 414, 706, 330, 465,
    ],
    "Bundesliga 26/27|17/10/2026|Union Berlin|Dortmund": [
      195, 219, 586, 753, 392, 506,
    ],
    "Bundesliga 26/27|17/10/2026|Schalke 04|Mainz": [
      397, 273, 330, 748, 380, 494,
    ],
    "Bundesliga 26/27|17/10/2026|Hamburg|Stuttgart": [
      272, 256, 472, 758, 396, 570,
    ],
    "Bundesliga 26/27|17/10/2026|Elversberg|Augsburg": [
      432, 266, 302, 761, 405, 598,
    ],
    "Bundesliga 26/27|17/10/2026|Werder Bremen|Paderborn": [
      378, 285, 337, 724, 340, 516,
    ],
    "Bundesliga 26/27|17/10/2026|Bayern Munich|RB Leipzig": [
      682, 175, 143, 832, 548, 650,
    ],
    "Bundesliga 2 26/27|17/10/2026|Kaiserslautern|Bochum": [
      456, 289, 255, 711, 355, 575,
    ],
    "Bundesliga 2 26/27|17/10/2026|Greuther Furth|Braunschweig": [
      456, 262, 282, 751, 388, 588,
    ],
    "Bundesliga 2 26/27|17/10/2026|Wolfsburg|Heidenheim": [
      490, 253, 257, 783, 502, 684,
    ],
    "Bundesliga 2 26/27|17/10/2026|Hannover|St Pauli": [
      444, 275, 281, 736, 401, 621,
    ],
    "Serie A 26/27|17/10/2026|Venezia|Napoli": [242, 260, 498, 737, 364, 453],
    "Serie A 26/27|17/10/2026|Bologna|Inter": [183, 232, 585, 752, 392, 488],
    "Serie A 26/27|17/10/2026|Roma|Genoa": [769, 154, 77, 748, 391, 437],
    "Serie B 26/27|17/10/2026|Ascoli|Empoli": [513, 285, 202, 668, 310, 451],
    "Serie B 26/27|17/10/2026|Benevento|Vicenza": [
      496, 286, 218, 673, 309, 569,
    ],
    "Serie B 26/27|17/10/2026|Carrarese|Modena": [346, 309, 345, 661, 281, 512],
    "Serie B 26/27|17/10/2026|Padova|Virtus Entella": [
      380, 311, 309, 658, 294, 438,
    ],
    "Serie B 26/27|17/10/2026|Mantova|Palermo": [371, 289, 340, 725, 381, 516],
    "Serie B 26/27|17/10/2026|Pisa|Cremonese": [483, 287, 230, 664, 299, 439],
    "Ligue 1 26/27|17/10/2026|Strasbourg|Paris SG": [
      236, 241, 523, 752, 408, 413,
    ],
    "Ligue 1 26/27|17/10/2026|Lille|Brest": [514, 259, 228, 728, 377, 454],
    "Ligue 1 26/27|17/10/2026|Troyes|Lens": [288, 259, 453, 723, 372, 471],
    "Ligue 2 26/27|17/10/2026|Metz|Sochaux": [404, 290, 306, 669, 289, 474],
    "Ligue 2 26/27|17/10/2026|Nantes|Dunkerque": [428, 288, 284, 668, 299, 431],
    "Ligue 2 26/27|17/10/2026|Red Star|St Etienne": [
      339, 285, 376, 716, 340, 425,
    ],
    "Eredivisie 26/27|17/10/2026|Den Haag|PSV Eindhoven": [
      85, 103, 811, 831, 527, 614,
    ],
    "Eredivisie 26/27|17/10/2026|Telstar|Feyenoord": [
      156, 195, 649, 789, 456, 551,
    ],
    "Eredivisie 26/27|17/10/2026|Sparta Rotterdam|Willem II": [
      583, 232, 185, 741, 383, 627,
    ],
    "Super Lig 26/27|17/10/2026|Erzurumspor|Eyupspor": [
      500, 276, 223, 679, 319, 438,
    ],
    "Super Lig 26/27|17/10/2026|Amedspor|Konyaspor": [
      510, 272, 218, 726, 366, 451,
    ],
    "Super Lig 26/27|17/10/2026|Genclerbirligi|Galatasaray": [
      138, 195, 667, 742, 391, 476,
    ],
    "Super Lig 26/27|17/10/2026|Fenerbahce|Alanyaspor": [
      689, 182, 129, 774, 446, 523,
    ],
    "Super League Greece 26/27|17/10/2026|Levadeiakos|Volos NFC": [
      471, 268, 261, 686, 324, 408,
    ],
    "Premier League 26/27|18/10/2026|Bournemouth|Sunderland": [
      449, 272, 279, 715, 355, 487,
    ],
    "Premier League 26/27|18/10/2026|Brighton|Crystal Palace": [
      581, 243, 176, 746, 403, 543,
    ],
    "Premier League 26/27|18/10/2026|Leeds|Man United": [
      380, 281, 339, 727, 378, 500,
    ],
    "Premier League 26/27|18/10/2026|Nott'm Forest|Arsenal": [
      284, 264, 452, 716, 330, 440,
    ],
    "Scottish Premiership 26/27|18/10/2026|Celtic|Hearts": [
      558, 230, 212, 772, 437, 640,
    ],
    "La Liga 26/27|18/10/2026|Osasuna|Santander": [
      423, 258, 319, 722, 376, 512,
    ],
    "La Liga 26/27|18/10/2026|Celta|Alaves": [454, 269, 277, 707, 348, 408],
    "La Liga 26/27|18/10/2026|Malaga|Sociedad": [435, 272, 293, 733, 393, 589],
    "La Liga 26/27|18/10/2026|Real Madrid|Sevilla": [
      767, 151, 82, 765, 420, 508,
    ],
    "La Liga 2 26/27|18/10/2026|Ceuta|Oviedo": [332, 301, 367, 676, 294, 434],
    "La Liga 2 26/27|18/10/2026|Granada|Cadiz": [478, 263, 259, 690, 327, 441],
    "La Liga 2 26/27|18/10/2026|Girona|Andorra": [509, 264, 227, 691, 327, 415],
    "La Liga 2 26/27|18/10/2026|Valladolid|Eldense": [
      467, 276, 257, 680, 309, 426,
    ],
    "La Liga 2 26/27|18/10/2026|Burgos|Sabadell": [
      445, 286, 270, 671, 277, 395,
    ],
    "Bundesliga 26/27|18/10/2026|Leverkusen|Freiburg": [
      470, 257, 273, 796, 474, 538,
    ],
    "Bundesliga 26/27|18/10/2026|M'gladbach|Hoffenheim": [
      358, 247, 395, 766, 415, 571,
    ],
    "Bundesliga 2 26/27|18/10/2026|Bielefeld|Osnabruck": [
      507, 246, 247, 762, 412, 615,
    ],
    "Bundesliga 2 26/27|18/10/2026|Karlsruhe|Darmstadt": [
      425, 266, 309, 734, 369, 620,
    ],
    "Bundesliga 2 26/27|18/10/2026|Dresden|Magdeburg": [
      329, 265, 407, 763, 423, 610,
    ],
    "Serie A 26/27|18/10/2026|Udinese|Lecce": [494, 263, 243, 697, 319, 488],
    "Serie A 26/27|18/10/2026|Fiorentina|Como": [248, 261, 491, 717, 339, 432],
    "Serie A 26/27|18/10/2026|Milan|Atalanta": [461, 268, 272, 733, 350, 385],
    "Serie A 26/27|18/10/2026|Juventus|Lazio": [531, 258, 211, 714, 331, 500],
    "Serie B 26/27|18/10/2026|Juve Stabia|Sudtirol": [
      425, 301, 273, 665, 309, 458,
    ],
    "Serie B 26/27|18/10/2026|Cesena|Avellino": [362, 294, 344, 685, 314, 437],
    "Serie B 26/27|18/10/2026|Sampdoria|Arezzo": [406, 301, 293, 652, 312, 439],
    "Ligue 1 26/27|18/10/2026|Angers|Marseille": [291, 273, 435, 693, 343, 486],
    "Ligue 1 26/27|18/10/2026|Le Havre|Auxerre": [449, 272, 279, 683, 304, 535],
    "Ligue 1 26/27|18/10/2026|Lorient|Monaco": [371, 267, 362, 716, 339, 451],
    "Ligue 1 26/27|18/10/2026|Paris FC|Rennes": [430, 287, 283, 736, 389, 541],
    "Ligue 1 26/27|18/10/2026|Lyon|Nice": [654, 208, 139, 733, 363, 538],
    "Eredivisie 26/27|18/10/2026|Zwolle|Go Ahead Eagles": [
      234, 240, 526, 752, 371, 571,
    ],
    "Eredivisie 26/27|18/10/2026|Cambuur|AZ Alkmaar": [
      163, 214, 623, 772, 442, 587,
    ],
    "Eredivisie 26/27|18/10/2026|Groningen|Ajax": [
      327, 276, 397, 787, 470, 523,
    ],
    "Eredivisie 26/27|18/10/2026|Nijmegen|For Sittard": [
      540, 249, 211, 787, 468, 587,
    ],
    "Eredivisie 26/27|18/10/2026|Twente|Utrecht": [
      594, 242, 163, 763, 420, 563,
    ],
    "Super Lig 26/27|18/10/2026|Kasimpasa|Samsunspor": [
      436, 281, 283, 685, 314, 489,
    ],
    "Super Lig 26/27|18/10/2026|Kocaelispor|Goztep": [
      371, 292, 337, 691, 306, 444,
    ],
    "Super Lig 26/27|18/10/2026|Buyuksehyr|Gaziantep": [
      655, 202, 142, 733, 373, 480,
    ],
    "Super League Greece 26/27|18/10/2026|Kalamata|OFI Crete": [
      444, 277, 279, 703, 326, 420,
    ],
    "Super League Greece 26/27|18/10/2026|Panetolikos|Olympiakos": [
      181, 261, 558, 689, 306, 385,
    ],
    "Super League Greece 26/27|18/10/2026|Panathinaikos|Asteras Tripolis": [
      677, 203, 120, 718, 344, 425,
    ],
    "Super League Greece 26/27|18/10/2026|Kifisia|Aris": [
      346, 289, 365, 661, 283, 417,
    ],
    "Super League Greece 26/27|18/10/2026|PAOK|Iraklis": [
      609, 221, 170, 736, 377, 421,
    ],
    "Premier League 26/27|19/10/2026|Tottenham|Coventry": [
      353, 272, 374, 711, 345, 503,
    ],
    "La Liga 26/27|19/10/2026|Getafe|Vallecano": [363, 260, 376, 657, 276, 433],
    "La Liga 2 26/27|19/10/2026|Celta B|Tenerife": [
      456, 290, 254, 677, 299, 411,
    ],
    "Serie A 26/27|19/10/2026|Monza|Cagliari": [437, 269, 295, 717, 343, 502],
    "Serie A 26/27|19/10/2026|Parma|Torino": [354, 307, 339, 668, 299, 420],
    "Ligue 2 26/27|19/10/2026|Rodez|Montpellier": [
      360, 293, 348, 661, 289, 502,
    ],
    "Primeira Liga 26/27|19/10/2026|Sp Braga|Gil Vicente": [
      490, 267, 243, 710, 326, 415,
    ],
    "Super Lig 26/27|19/10/2026|Trabzonspor|Besiktas": [
      445, 275, 281, 768, 424, 560,
    ],
    "Championship 26/27|20/10/2026|Wolves|Portsmouth": [
      422, 294, 284, 698, 335, 556,
    ],
    "League One 26/27|20/10/2026|AFC Wimbledon|Mansfield": [
      291, 283, 426, 678, 301, 533,
    ],
    "League One 26/27|20/10/2026|Blackpool|Milton Keynes Dons": [
      387, 274, 339, 700, 335, 617,
    ],
    "League One 26/27|20/10/2026|Bromley|Leicester": [
      374, 281, 345, 694, 322, 615,
    ],
    "League One 26/27|20/10/2026|Burton|Bradford": [
      330, 281, 389, 670, 296, 552,
    ],
    "League One 26/27|20/10/2026|Cambridge|Wycombe": [
      457, 275, 269, 708, 338, 634,
    ],
    "League One 26/27|20/10/2026|Doncaster|Stockport": [
      287, 275, 438, 698, 320, 581,
    ],
    "League One 26/27|20/10/2026|Huddersfield|Peterborough": [
      602, 226, 172, 736, 404, 620,
    ],
    "League One 26/27|20/10/2026|Luton|Barnsley": [
      586, 230, 185, 737, 386, 663,
    ],
    "League One 26/27|20/10/2026|Notts County|Sheffield Weds": [
      419, 264, 317, 704, 346, 552,
    ],
    "League One 26/27|20/10/2026|Oxford|Wigan": [484, 287, 228, 684, 320, 612],
    "League One 26/27|20/10/2026|Stevenage|Plymouth": [
      372, 300, 329, 684, 297, 535,
    ],
    "League Two 26/27|20/10/2026|Barnet|Swindon": [
      627, 214, 158, 730, 404, 649,
    ],
    "League Two 26/27|20/10/2026|Bristol Rvs|Salford": [
      344, 284, 371, 664, 300, 487,
    ],
    "League Two 26/27|20/10/2026|Cheltenham|Fleetwood Town": [
      372, 288, 339, 662, 306, 539,
    ],
    "League Two 26/27|20/10/2026|Chesterfield|Colchester": [
      481, 281, 238, 681, 323, 500,
    ],
    "League Two 26/27|20/10/2026|Crawley Town|Shrewsbury": [
      350, 303, 347, 642, 294, 500,
    ],
    "League Two 26/27|20/10/2026|Exeter|Crewe": [369, 297, 334, 650, 266, 478],
    "League Two 26/27|20/10/2026|Northampton|Tranmere": [
      406, 295, 299, 658, 305, 489,
    ],
    "League Two 26/27|20/10/2026|Rochdale|Grimsby": [
      412, 283, 305, 715, 355, 569,
    ],
    "League Two 26/27|20/10/2026|Rotherham|Newport County": [
      339, 299, 363, 662, 306, 450,
    ],
    "League Two 26/27|20/10/2026|Walsall|Oldham": [
      426, 293, 281, 670, 298, 562,
    ],
    "League Two 26/27|20/10/2026|York|Accrington": [
      648, 209, 142, 750, 382, 545,
    ],
    "League Two 26/27|20/10/2026|Gillingham|Port Vale": [
      456, 290, 254, 657, 289, 445,
    ],
    "League One 26/27|21/10/2026|Reading|Leyton Orient": [
      573, 235, 192, 732, 374, 570,
    ],
    "La Liga 26/27|21/10/2026|Levante|Ath Bilbao": [
      362, 287, 351, 704, 345, 470,
    ],
    "Premier League 26/27|23/10/2026|Ipswich|Nott'm Forest": [
      407, 281, 312, 731, 387, 478,
    ],
    "Championship 26/27|23/10/2026|Bolton|Middlesbrough": [
      327, 273, 399, 734, 381, 572,
    ],
    "La Liga 26/27|23/10/2026|Alaves|Malaga": [524, 266, 210, 712, 355, 509],
    "La Liga 2 26/27|23/10/2026|Granada|Valladolid": [
      487, 266, 247, 698, 316, 425,
    ],
    "Bundesliga 26/27|23/10/2026|Stuttgart|M'gladbach": [
      684, 185, 131, 778, 426, 612,
    ],
    "Bundesliga 2 26/27|23/10/2026|Darmstadt|St Pauli": [
      375, 284, 341, 709, 337, 580,
    ],
    "Bundesliga 2 26/27|23/10/2026|Bochum|Wolfsburg": [
      335, 278, 387, 738, 380, 636,
    ],
    "Serie A 26/27|23/10/2026|Torino|Monza": [396, 282, 322, 718, 347, 431],
    "Serie B 26/27|23/10/2026|Empoli|Vicenza": [456, 288, 256, 664, 308, 498],
    "Ligue 1 26/27|23/10/2026|Brest|Nice": [510, 261, 229, 727, 347, 497],
    "Ligue 2 26/27|23/10/2026|Clermont|Guingamp": [
      453, 287, 260, 658, 282, 411,
    ],
    "Ligue 2 26/27|23/10/2026|Nancy|Laval": [498, 282, 220, 680, 318, 449],
    "Ligue 2 26/27|23/10/2026|Pau FC|Grenoble": [487, 275, 239, 688, 319, 462],
    "Ligue 2 26/27|23/10/2026|Sochaux|Annecy": [401, 290, 310, 673, 289, 480],
    "Ligue 2 26/27|23/10/2026|Dunkerque|Metz": [395, 285, 320, 704, 332, 499],
    "Eredivisie 26/27|23/10/2026|Go Ahead Eagles|Telstar": [
      541, 242, 217, 766, 434, 638,
    ],
    "Primeira Liga 26/27|23/10/2026|Guimaraes|Maritimo": [
      526, 248, 226, 673, 298, 450,
    ],
    "Super Lig 26/27|23/10/2026|Alanyaspor|Kocaelispor": [
      437, 287, 275, 678, 305, 393,
    ],
    "Premier League 26/27|24/10/2026|Aston Villa|Man City": [
      242, 243, 514, 747, 383, 482,
    ],
    "Premier League 26/27|24/10/2026|Arsenal|Everton": [
      644, 229, 127, 729, 388, 475,
    ],
    "Premier League 26/27|24/10/2026|Coventry|Fulham": [
      436, 273, 291, 708, 348, 473,
    ],
    "Premier League 26/27|24/10/2026|Chelsea|Tottenham": [
      565, 230, 204, 753, 406, 545,
    ],
    "Championship 26/27|24/10/2026|Charlton|Norwich": [
      346, 286, 369, 686, 313, 484,
    ],
    "Championship 26/27|24/10/2026|Portsmouth|Millwall": [
      364, 283, 353, 705, 343, 579,
    ],
    "Championship 26/27|24/10/2026|Sheffield United|Derby": [
      512, 261, 227, 711, 341, 575,
    ],
    "Championship 26/27|24/10/2026|Blackburn|Wrexham": [
      348, 293, 359, 707, 319, 545,
    ],
    "Championship 26/27|24/10/2026|Cardiff|Birmingham": [
      441, 264, 295, 753, 402, 617,
    ],
    "Championship 26/27|24/10/2026|Lincoln|Burnley": [
      577, 233, 190, 741, 381, 538,
    ],
    "Championship 26/27|24/10/2026|Preston|West Brom": [
      269, 281, 450, 689, 314, 553,
    ],
    "Championship 26/27|24/10/2026|QPR|Swansea": [322, 279, 399, 709, 339, 439],
    "Championship 26/27|24/10/2026|Stoke|Bristol City": [
      338, 302, 360, 701, 346, 542,
    ],
    "Championship 26/27|24/10/2026|West Ham|Southampton": [
      475, 266, 259, 755, 421, 556,
    ],
    "Championship 26/27|24/10/2026|Wolves|Watford": [
      583, 242, 175, 702, 327, 534,
    ],
    "League One 26/27|24/10/2026|Huddersfield|Wigan": [
      645, 209, 146, 735, 390, 584,
    ],
    "League One 26/27|24/10/2026|Luton|Leicester": [
      510, 253, 237, 744, 379, 642,
    ],
    "League One 26/27|24/10/2026|AFC Wimbledon|Wycombe": [
      296, 257, 447, 700, 332, 605,
    ],
    "League One 26/27|24/10/2026|Blackpool|Mansfield": [
      375, 274, 351, 692, 326, 569,
    ],
    "League One 26/27|24/10/2026|Bromley|Peterborough": [
      359, 283, 358, 676, 313, 551,
    ],
    "League One 26/27|24/10/2026|Burton|Leyton Orient": [
      375, 290, 335, 698, 334, 540,
    ],
    "League One 26/27|24/10/2026|Cambridge|Plymouth": [
      462, 271, 268, 699, 323, 653,
    ],
    "League One 26/27|24/10/2026|Doncaster|Sheffield Weds": [
      374, 271, 355, 704, 334, 548,
    ],
    "League One 26/27|24/10/2026|Notts County|Stockport": [
      321, 280, 399, 711, 352, 504,
    ],
    "League One 26/27|24/10/2026|Oxford|Bradford": [
      394, 286, 320, 672, 302, 618,
    ],
    "League One 26/27|24/10/2026|Reading|Barnsley": [
      612, 227, 161, 741, 387, 646,
    ],
    "League One 26/27|24/10/2026|Stevenage|Milton Keynes Dons": [
      471, 269, 261, 705, 321, 468,
    ],
    "League Two 26/27|24/10/2026|Bristol Rvs|Swindon": [
      387, 293, 319, 667, 307, 586,
    ],
    "League Two 26/27|24/10/2026|Cheltenham|Newport County": [
      425, 274, 301, 695, 351, 513,
    ],
    "League Two 26/27|24/10/2026|Northampton|Colchester": [
      377, 283, 340, 652, 289, 490,
    ],
    "League Two 26/27|24/10/2026|Barnet|Oldham": [555, 232, 213, 731, 383, 581],
    "League Two 26/27|24/10/2026|Chesterfield|Crewe": [
      442, 283, 275, 699, 330, 488,
    ],
    "League Two 26/27|24/10/2026|Crawley Town|Tranmere": [
      366, 290, 345, 655, 293, 528,
    ],
    "League Two 26/27|24/10/2026|Exeter|Fleetwood Town": [
      455, 288, 257, 651, 283, 513,
    ],
    "League Two 26/27|24/10/2026|Gillingham|Grimsby": [
      370, 287, 343, 678, 314, 548,
    ],
    "League Two 26/27|24/10/2026|Rochdale|Accrington": [
      476, 258, 266, 725, 382, 512,
    ],
    "League Two 26/27|24/10/2026|Rotherham|Shrewsbury": [
      353, 293, 354, 660, 287, 433,
    ],
    "League Two 26/27|24/10/2026|York|Port Vale": [
      641, 211, 148, 708, 323, 548,
    ],
    "National League 26/27|24/10/2026|Eastleigh|Boston Utd": [
      387, 284, 329, 687, 306, 553,
    ],
    "National League 26/27|24/10/2026|Harrogate|Sutton": [
      485, 285, 229, 702, 334, 487,
    ],
    "National League 26/27|24/10/2026|Aldershot|Wealdstone": [
      466, 256, 278, 717, 344, 469,
    ],
    "National League 26/27|24/10/2026|Boreham Wood|AFC Fylde": [
      597, 228, 175, 749, 414, 542,
    ],
    "National League 26/27|24/10/2026|Hartlepool|Hornchurch": [
      389, 283, 328, 665, 287, 528,
    ],
    "National League 26/27|24/10/2026|Scunthorpe|Woking": [
      356, 282, 363, 690, 317, 541,
    ],
    "National League 26/27|24/10/2026|Solihull|Carlisle": [
      200, 239, 561, 723, 359, 564,
    ],
    "National League 26/27|24/10/2026|Southend|Halifax": [
      544, 240, 217, 733, 380, 543,
    ],
    "National League 26/27|24/10/2026|Yeovil|Altrincham": [
      491, 279, 230, 717, 337, 484,
    ],
    "National League 26/27|24/10/2026|Kidderminster|Worthing": [
      368, 287, 345, 699, 297, 483,
    ],
    "Scottish Premiership 26/27|24/10/2026|Dundee United|Aberdeen": [
      502, 267, 231, 720, 368, 615,
    ],
    "Scottish Premiership 26/27|24/10/2026|Falkirk|Kilmarnock": [
      515, 267, 218, 764, 390, 588,
    ],
    "Scottish Premiership 26/27|24/10/2026|Rangers|St Johnstone": [
      639, 198, 163, 757, 413, 629,
    ],
    "Scottish Premiership 26/27|24/10/2026|St Mirren|Dundee": [
      355, 270, 375, 709, 332, 596,
    ],
    "La Liga 26/27|24/10/2026|Vallecano|Elche": [476, 255, 270, 714, 339, 520],
    "La Liga 26/27|24/10/2026|Santander|Espanol": [
      391, 272, 337, 733, 386, 539,
    ],
    "La Liga 26/27|24/10/2026|Valencia|Villarreal": [
      318, 275, 407, 707, 341, 503,
    ],
    "La Liga 26/27|24/10/2026|Ath Madrid|La Coruna": [
      545, 270, 185, 734, 379, 537,
    ],
    "La Liga 2 26/27|24/10/2026|Cordoba|Eibar": [298, 263, 439, 721, 347, 512],
    "La Liga 2 26/27|24/10/2026|Leganes|Mallorca": [
      249, 282, 468, 645, 267, 437,
    ],
    "La Liga 2 26/27|24/10/2026|Girona|Celta B": [502, 276, 222, 700, 333, 419],
    "La Liga 2 26/27|24/10/2026|Las Palmas|Sociedad B": [
      515, 247, 238, 704, 342, 479,
    ],
    "La Liga 2 26/27|24/10/2026|Almeria|Oviedo": [592, 235, 173, 724, 373, 488],
    "Bundesliga 26/27|24/10/2026|FC Koln|Schalke 04": [
      443, 255, 303, 720, 344, 545,
    ],
    "Bundesliga 26/27|24/10/2026|Mainz|Werder Bremen": [
      492, 262, 247, 767, 403, 528,
    ],
    "Bundesliga 26/27|24/10/2026|Augsburg|Union Berlin": [
      592, 228, 180, 757, 377, 616,
    ],
    "Bundesliga 26/27|24/10/2026|RB Leipzig|Elversberg": [
      512, 248, 241, 787, 465, 610,
    ],
    "Bundesliga 26/27|24/10/2026|Paderborn|Hamburg": [
      464, 271, 265, 735, 372, 546,
    ],
    "Bundesliga 26/27|24/10/2026|Dortmund|Ein Frankfurt": [
      691, 188, 122, 784, 437, 528,
    ],
    "Bundesliga 2 26/27|24/10/2026|Heidenheim|Cottbus": [
      453, 261, 286, 764, 439, 666,
    ],
    "Bundesliga 2 26/27|24/10/2026|Magdeburg|Karlsruhe": [
      470, 267, 263, 765, 427, 570,
    ],
    "Bundesliga 2 26/27|24/10/2026|Hertha|Bielefeld": [
      554, 249, 197, 750, 395, 610,
    ],
    "Bundesliga 2 26/27|24/10/2026|Nurnberg|Kaiserslautern": [
      475, 273, 252, 739, 389, 589,
    ],
    "Serie A 26/27|24/10/2026|Cagliari|Bologna": [410, 284, 307, 690, 312, 462],
    "Serie A 26/27|24/10/2026|Como|Sassuolo": [572, 247, 181, 758, 405, 556],
    "Serie A 26/27|24/10/2026|Napoli|Roma": [366, 281, 354, 722, 341, 424],
    "Serie A 26/27|24/10/2026|Lazio|Parma": [601, 232, 167, 686, 312, 444],
    "Serie B 26/27|24/10/2026|Cremonese|Juve Stabia": [
      345, 320, 335, 656, 297, 425,
    ],
    "Serie B 26/27|24/10/2026|Modena|Cesena": [499, 294, 207, 695, 328, 510],
    "Serie B 26/27|24/10/2026|Sudtirol|Sampdoria": [
      475, 293, 232, 646, 290, 436,
    ],
    "Serie B 26/27|24/10/2026|Avellino|Padova": [543, 265, 192, 683, 326, 456],
    "Serie B 26/27|24/10/2026|Virtus Entella|Mantova": [
      396, 303, 301, 674, 315, 436,
    ],
    "Serie B 26/27|24/10/2026|Catanzaro|Ascoli": [380, 299, 321, 695, 341, 511],
    "Serie B 26/27|24/10/2026|Arezzo|Benevento": [413, 291, 296, 685, 316, 511],
    "Ligue 1 26/27|24/10/2026|Lens|Paris FC": [462, 270, 268, 736, 383, 504],
    "Ligue 2 26/27|24/10/2026|Dijon|Rodez": [483, 275, 242, 697, 334, 500],
    "Ligue 2 26/27|24/10/2026|St Etienne|Nantes": [
      647, 219, 134, 727, 378, 425,
    ],
    "Eredivisie 26/27|24/10/2026|Utrecht|Zwolle": [
      639, 204, 157, 754, 374, 564,
    ],
    "Eredivisie 26/27|24/10/2026|Willem II|Cambuur": [
      370, 269, 360, 744, 364, 548,
    ],
    "Eredivisie 26/27|24/10/2026|Den Haag|Heerenveen": [
      233, 244, 523, 751, 389, 527,
    ],
    "Primeira Liga 26/27|24/10/2026|Estrela|Casa Pia": [
      536, 241, 223, 699, 332, 448,
    ],
    "Primeira Liga 26/27|24/10/2026|Alverca|Arouca": [
      420, 267, 313, 707, 330, 455,
    ],
    "Primeira Liga 26/27|24/10/2026|Gil Vicente|Porto": [
      190, 233, 576, 717, 348, 430,
    ],
    "Belgium First Division A 26/27|24/10/2026|Antwerp|Charleroi": [
      256, 253, 491, 705, 334, 539,
    ],
    "Belgium First Division A 26/27|24/10/2026|Oud-Heverlee Leuven|Lommel SK": [
      325, 289, 386, 693, 327, 586,
    ],
    "Belgium First Division A 26/27|24/10/2026|Westerlo|Beveren": [
      497, 243, 259, 759, 404, 527,
    ],
    "Belgium First Division A 26/27|24/10/2026|RAAL La Louviere|Waregem": [
      288, 264, 448, 703, 331, 505,
    ],
    "Super Lig 26/27|24/10/2026|Eyupspor|Kasimpasa": [
      249, 264, 486, 695, 324, 432,
    ],
    "Super Lig 26/27|24/10/2026|Gaziantep|Erzurumspor": [
      405, 280, 315, 685, 316, 433,
    ],
    "Super Lig 26/27|24/10/2026|Samsunspor|Amedspor": [
      293, 262, 445, 719, 355, 520,
    ],
    "Super League Greece 26/27|24/10/2026|Iraklis|Kifisia": [
      436, 293, 271, 671, 301, 383,
    ],
    "Super League Greece 26/27|24/10/2026|Asteras Tripolis|Levadeiakos": [
      385, 298, 316, 668, 305, 427,
    ],
    "Super League Greece 26/27|24/10/2026|AEK|Panetolikos": [
      804, 136, 60, 744, 368, 465,
    ],
    "Premier League 26/27|25/10/2026|Crystal Palace|Newcastle": [
      393, 271, 337, 717, 354, 525,
    ],
    "Premier League 26/27|25/10/2026|Hull|Brentford": [
      331, 274, 395, 727, 372, 543,
    ],
    "Premier League 26/27|25/10/2026|Liverpool|Brighton": [
      352, 265, 382, 748, 402, 552,
    ],
    "Premier League 26/27|25/10/2026|Man United|Bournemouth": [
      433, 278, 288, 732, 367, 525,
    ],
    "Premier League 26/27|25/10/2026|Sunderland|Leeds": [
      330, 284, 386, 684, 315, 467,
    ],
    "Scottish Premiership 26/27|25/10/2026|Hibernian|Celtic": [
      165, 201, 634, 783, 451, 656,
    ],
    "Scottish Premiership 26/27|25/10/2026|Motherwell|Hearts": [
      332, 276, 391, 734, 373, 543,
    ],
    "La Liga 26/27|25/10/2026|Ath Bilbao|Getafe": [
      467, 276, 257, 660, 284, 506,
    ],
    "La Liga 26/27|25/10/2026|Celta|Betis": [416, 263, 321, 714, 354, 428],
    "La Liga 26/27|25/10/2026|Sociedad|Levante": [464, 258, 278, 747, 412, 588],
    "La Liga 26/27|25/10/2026|Barcelona|Real Madrid": [
      593, 223, 184, 791, 508, 544,
    ],
    "La Liga 2 26/27|25/10/2026|Sabadell|Tenerife": [
      451, 291, 258, 666, 291, 401,
    ],
    "La Liga 2 26/27|25/10/2026|Albacete|Eldense": [
      312, 277, 411, 662, 291, 522,
    ],
    "La Liga 2 26/27|25/10/2026|Cadiz|Ceuta": [491, 270, 239, 670, 292, 430],
    "La Liga 2 26/27|25/10/2026|Castellon|Sp Gijon": [
      666, 204, 130, 738, 385, 486,
    ],
    "Bundesliga 26/27|25/10/2026|Hoffenheim|Leverkusen": [
      285, 249, 466, 786, 451, 580,
    ],
    "Bundesliga 26/27|25/10/2026|Freiburg|Bayern Munich": [
      144, 214, 641, 804, 476, 538,
    ],
    "Bundesliga 2 26/27|25/10/2026|Braunschweig|Hannover": [
      377, 270, 353, 739, 376, 587,
    ],
    "Bundesliga 2 26/27|25/10/2026|Osnabruck|Greuther Furth": [
      384, 265, 351, 726, 370, 588,
    ],
    "Bundesliga 2 26/27|25/10/2026|Holstein Kiel|Dresden": [
      461, 267, 271, 731, 366, 594,
    ],
    "Serie A 26/27|25/10/2026|Inter|Fiorentina": [794, 139, 66, 801, 457, 514],
    "Serie A 26/27|25/10/2026|Atalanta|Frosinone": [
      383, 256, 361, 740, 380, 550,
    ],
    "Serie A 26/27|25/10/2026|Genoa|Venezia": [407, 269, 324, 695, 322, 468],
    "Serie A 26/27|25/10/2026|Lecce|Juventus": [220, 276, 505, 704, 326, 486],
    "Serie A 26/27|25/10/2026|Udinese|Milan": [246, 242, 512, 721, 364, 430],
    "Serie B 26/27|25/10/2026|Palermo|Carrarese": [
      590, 243, 167, 716, 366, 546,
    ],
    "Serie B 26/27|25/10/2026|Verona|Pisa": [418, 293, 289, 678, 314, 504],
    "Ligue 1 26/27|25/10/2026|Monaco|Lille": [416, 273, 311, 717, 345, 455],
    "Ligue 1 26/27|25/10/2026|Angers|Lorient": [353, 257, 390, 689, 327, 486],
    "Ligue 1 26/27|25/10/2026|Auxerre|Le Mans": [413, 263, 324, 731, 370, 543],
    "Ligue 1 26/27|25/10/2026|Marseille|Le Havre": [
      598, 222, 180, 733, 389, 477,
    ],
    "Ligue 1 26/27|25/10/2026|Rennes|Strasbourg": [
      579, 208, 213, 767, 424, 574,
    ],
    "Ligue 1 26/27|25/10/2026|Toulouse|Troyes": [511, 277, 211, 718, 350, 453],
    "Eredivisie 26/27|25/10/2026|For Sittard|Excelsior": [
      407, 272, 322, 762, 402, 503,
    ],
    "Eredivisie 26/27|25/10/2026|Nijmegen|Groningen": [
      485, 242, 274, 791, 463, 569,
    ],
    "Eredivisie 26/27|25/10/2026|PSV Eindhoven|Feyenoord": [
      476, 230, 293, 841, 539, 590,
    ],
    "Eredivisie 26/27|25/10/2026|Sparta Rotterdam|Ajax": [
      180, 201, 619, 787, 457, 618,
    ],
    "Eredivisie 26/27|25/10/2026|AZ Alkmaar|Twente": [
      433, 269, 298, 775, 405, 576,
    ],
    "Primeira Liga 26/27|25/10/2026|Estoril|Moreirense": [
      435, 271, 294, 674, 302, 439,
    ],
    "Primeira Liga 26/27|25/10/2026|Nacional|Sp Braga": [
      213, 252, 535, 705, 333, 454,
    ],
    "Primeira Liga 26/27|25/10/2026|Rio Ave|Famalicao": [
      259, 269, 472, 689, 305, 529,
    ],
    "Primeira Liga 26/27|25/10/2026|Sp Lisbon|Academico Viseu": [
      718, 171, 111, 784, 438, 485,
    ],
    "Belgium First Division A 26/27|25/10/2026|Genk|Standard": [
      472, 267, 261, 752, 378, 535,
    ],
    "Belgium First Division A 26/27|25/10/2026|Club Brugge|St Truiden": [
      729, 167, 104, 797, 504, 584,
    ],
    "Belgium First Division A 26/27|25/10/2026|Gent|Anderlecht": [
      483, 253, 264, 747, 360, 499,
    ],
    "Belgium First Division A 26/27|25/10/2026|St. Gilloise|Cercle Brugge": [
      714, 197, 89, 794, 461, 580,
    ],
    "Super Lig 26/27|25/10/2026|Konyaspor|Genclerbirligi": [
      496, 267, 237, 672, 303, 487,
    ],
    "Super Lig 26/27|25/10/2026|Goztep|Corum": [468, 253, 278, 739, 394, 530],
    "Super League Greece 26/27|25/10/2026|Olympiakos|Kalamata": [
      621, 222, 157, 729, 358, 478,
    ],
    "Super League Greece 26/27|25/10/2026|Volos NFC|Panathinaikos": [
      150, 206, 644, 725, 361, 397,
    ],
    "Super League Greece 26/27|25/10/2026|Aris|Atromitos": [
      510, 249, 241, 702, 335, 410,
    ],
    "Super League Greece 26/27|25/10/2026|OFI Crete|PAOK": [
      228, 255, 517, 733, 371, 419,
    ],
    "League Two 26/27|26/10/2026|Walsall|Salford": [
      386, 284, 330, 672, 302, 547,
    ],
    "La Liga 26/27|26/10/2026|Sevilla|Osasuna": [486, 270, 244, 684, 326, 390],
    "La Liga 2 26/27|26/10/2026|Andorra|Burgos": [356, 293, 351, 663, 292, 454],
    "Ligue 1 26/27|26/10/2026|Paris SG|Lyon": [541, 230, 229, 769, 413, 555],
    "Ligue 2 26/27|26/10/2026|Boulogne|Reims": [286, 285, 429, 675, 298, 394],
    "Ligue 2 26/27|26/10/2026|Montpellier|Red Star": [
      453, 293, 254, 664, 287, 448,
    ],
    "Primeira Liga 26/27|26/10/2026|Santa Clara|Benfica": [
      151, 247, 601, 728, 354, 469,
    ],
    "Super Lig 26/27|26/10/2026|Besiktas|Buyuksehyr": [
      512, 227, 262, 755, 373, 524,
    ],
    "Super Lig 26/27|26/10/2026|Rizespor|Trabzonspor": [
      298, 250, 452, 740, 380, 517,
    ],
    "Super Lig 26/27|26/10/2026|Galatasaray|Fenerbahce": [
      403, 235, 362, 785, 448, 531,
    ],
    "League One 26/27|27/10/2026|Oxford|Stockport": [
      346, 275, 380, 727, 347, 635,
    ],
    "League One 26/27|27/10/2026|Leicester|Wigan": [
      520, 249, 231, 702, 327, 669,
    ],
    "League One 26/27|27/10/2026|Sheffield Weds|Cambridge": [
      386, 266, 347, 690, 327, 608,
    ],
    "League One 26/27|27/10/2026|Luton|Doncaster": [
      570, 233, 197, 728, 362, 647,
    ],
    "League One 26/27|27/10/2026|Milton Keynes Dons|Bromley": [
      572, 244, 185, 717, 339, 594,
    ],
    "League Two 26/27|27/10/2026|Barnet|York": [387, 272, 342, 734, 381, 598],
    "National League 26/27|27/10/2026|AFC Fylde|Hartlepool": [
      490, 272, 238, 685, 316, 516,
    ],
    "National League 26/27|27/10/2026|Altrincham|Kidderminster": [
      424, 289, 287, 696, 310, 505,
    ],
    "National League 26/27|27/10/2026|Boston Utd|Gateshead": [
      593, 225, 181, 696, 325, 535,
    ],
    "National League 26/27|27/10/2026|Halifax|Barrow": [
      470, 252, 277, 696, 358, 562,
    ],
    "National League 26/27|27/10/2026|Hornchurch|Yeovil": [
      297, 290, 413, 682, 320, 558,
    ],
    "National League 26/27|27/10/2026|Tamworth|Scunthorpe": [
      389, 298, 313, 700, 334, 564,
    ],
    "National League 26/27|27/10/2026|Wealdstone|Solihull": [
      520, 260, 220, 694, 328, 526,
    ],
    "National League 26/27|27/10/2026|Woking|Boreham Wood": [
      206, 221, 572, 762, 403, 500,
    ],
    "National League 26/27|27/10/2026|Worthing|Southend": [
      382, 280, 338, 753, 392, 585,
    ],
    "Serie A 26/27|27/10/2026|Sassuolo|Lazio": [327, 256, 417, 710, 335, 506],
    "Serie A 26/27|27/10/2026|Roma|Cagliari": [774, 156, 71, 764, 406, 503],
    "Serie A 26/27|27/10/2026|Torino|Como": [282, 268, 450, 732, 363, 423],
    "Serie B 26/27|27/10/2026|Benevento|Catanzaro": [
      499, 288, 213, 733, 346, 562,
    ],
    "Serie B 26/27|27/10/2026|Ascoli|Sampdoria": [502, 290, 208, 672, 298, 494],
    "Serie B 26/27|27/10/2026|Cesena|Empoli": [429, 288, 283, 663, 297, 471],
    "Serie B 26/27|27/10/2026|Vicenza|Modena": [316, 297, 388, 691, 301, 525],
    "Serie B 26/27|27/10/2026|Mantova|Cremonese": [
      503, 284, 214, 682, 314, 446,
    ],
    "Serie B 26/27|27/10/2026|Padova|Sudtirol": [355, 321, 324, 666, 290, 473],
    "Serie B 26/27|27/10/2026|Virtus Entella|Avellino": [
      361, 322, 317, 672, 294, 414,
    ],
    "National League 26/27|28/10/2026|Carlisle|Harrogate": [
      433, 268, 298, 732, 363, 569,
    ],
    "National League 26/27|28/10/2026|Forest Green|Eastleigh": [
      496, 285, 219, 706, 332, 559,
    ],
    "National League 26/27|28/10/2026|Sutton|Aldershot": [
      390, 256, 354, 692, 307, 474,
    ],
    "Scottish Premiership 26/27|28/10/2026|Aberdeen|Falkirk": [
      377, 290, 333, 723, 343, 616,
    ],
    "Scottish Premiership 26/27|28/10/2026|Celtic|Dundee United": [
      807, 130, 63, 820, 518, 689,
    ],
    "Scottish Premiership 26/27|28/10/2026|Dundee|Kilmarnock": [
      530, 262, 208, 750, 389, 599,
    ],
    "Scottish Premiership 26/27|28/10/2026|St Johnstone|Motherwell": [
      407, 307, 287, 718, 354, 580,
    ],
    "Scottish Premiership 26/27|28/10/2026|St Mirren|Hibernian": [
      315, 288, 397, 715, 331, 601,
    ],
    "Scottish Premiership 26/27|28/10/2026|Hearts|Rangers": [
      373, 272, 355, 774, 421, 598,
    ],
    "Serie A 26/27|28/10/2026|Milan|Bologna": [587, 229, 184, 715, 359, 402],
    "Serie A 26/27|28/10/2026|Parma|Udinese": [382, 299, 319, 675, 322, 467],
    "Serie A 26/27|28/10/2026|Venezia|Inter": [124, 175, 700, 778, 461, 480],
    "Serie A 26/27|28/10/2026|Genoa|Juventus": [217, 278, 504, 685, 307, 498],
    "Serie A 26/27|28/10/2026|Monza|Napoli": [299, 264, 436, 740, 382, 496],
    "Serie B 26/27|28/10/2026|Pisa|Palermo": [352, 265, 382, 740, 380, 550],
    "Serie B 26/27|28/10/2026|Carrarese|Arezzo": [472, 284, 244, 671, 306, 520],
    "Serie B 26/27|28/10/2026|Juve Stabia|Verona": [
      429, 306, 264, 675, 303, 457,
    ],
    "Serie A 26/27|29/10/2026|Frosinone|Lecce": [549, 235, 216, 763, 391, 589],
    "Serie A 26/27|29/10/2026|Fiorentina|Atalanta": [
      354, 276, 371, 721, 355, 462,
    ],
    "Championship 26/27|30/10/2026|Sheffield United|Wrexham": [
      413, 282, 305, 720, 350, 557,
    ],
    "League Two 26/27|30/10/2026|Newport County|Chesterfield": [
      340, 278, 382, 696, 314, 439,
    ],
    "National League 26/27|30/10/2026|AFC Fylde|Hornchurch": [
      495, 267, 238, 686, 318, 537,
    ],
    "La Liga 26/27|30/10/2026|Villarreal|Espanol": [
      660, 195, 145, 736, 393, 565,
    ],
    "Bundesliga 26/27|30/10/2026|Elversberg|Mainz": [
      364, 270, 366, 771, 416, 567,
    ],
    "Bundesliga 2 26/27|30/10/2026|Bielefeld|Braunschweig": [
      445, 276, 279, 743, 389, 593,
    ],
    "Bundesliga 2 26/27|30/10/2026|Cottbus|Bochum": [
      445, 274, 281, 728, 371, 646,
    ],
    "Ligue 1 26/27|30/10/2026|Le Havre|Paris SG": [
      159, 182, 659, 757, 391, 449,
    ],
    "Ligue 1 26/27|30/10/2026|Nice|Rennes": [314, 262, 424, 748, 371, 579],
    "Ligue 1 26/27|30/10/2026|Lille|Lens": [452, 233, 315, 737, 354, 437],
    "Ligue 2 26/27|30/10/2026|Grenoble|Dijon": [338, 295, 367, 653, 283, 455],
    "Ligue 2 26/27|30/10/2026|Metz|Pau FC": [443, 266, 291, 704, 339, 429],
    "Ligue 2 26/27|30/10/2026|Nantes|Clermont": [432, 291, 277, 647, 274, 468],
    "Ligue 2 26/27|30/10/2026|Rodez|Dunkerque": [453, 257, 291, 704, 343, 520],
    "Ligue 2 26/27|30/10/2026|Laval|Boulogne": [346, 299, 355, 649, 287, 477],
    "Primeira Liga 26/27|30/10/2026|Casa Pia|Sp Lisbon": [
      99, 150, 752, 772, 419, 486,
    ],
    "Belgium First Division A 26/27|30/10/2026|Waregem|Club Brugge": [
      130, 159, 711, 796, 455, 547,
    ],
    "Super Lig 26/27|30/10/2026|Konyaspor|Galatasaray": [
      227, 246, 527, 732, 380, 463,
    ],
    "Premier League 26/27|31/10/2026|Chelsea|Man United": [
      381, 279, 339, 739, 387, 563,
    ],
    "Premier League 26/27|31/10/2026|Bournemouth|Leeds": [
      458, 265, 277, 719, 342, 484,
    ],
    "Premier League 26/27|31/10/2026|Brentford|Nott'm Forest": [
      421, 284, 295, 712, 336, 498,
    ],
    "Premier League 26/27|31/10/2026|Coventry|Sunderland": [
      481, 268, 251, 691, 319, 462,
    ],
    "Premier League 26/27|31/10/2026|Hull|Ipswich": [
      382, 264, 354, 739, 358, 507,
    ],
    "Premier League 26/27|31/10/2026|Man City|Brighton": [
      531, 237, 232, 780, 426, 564,
    ],
    "Premier League 26/27|31/10/2026|Tottenham|Crystal Palace": [
      481, 252, 267, 716, 319, 519,
    ],
    "Premier League 26/27|31/10/2026|Aston Villa|Fulham": [
      472, 266, 262, 699, 335, 493,
    ],
    "Championship 26/27|31/10/2026|Lincoln|Birmingham": [
      397, 270, 333, 731, 358, 522,
    ],
    "Championship 26/27|31/10/2026|Norwich|Watford": [
      543, 256, 201, 723, 355, 520,
    ],
    "Championship 26/27|31/10/2026|Stoke|Preston": [
      433, 302, 266, 684, 328, 562,
    ],
    "Championship 26/27|31/10/2026|Bolton|Bristol City": [
      401, 279, 321, 718, 358, 575,
    ],
    "Championship 26/27|31/10/2026|Burnley|Portsmouth": [
      350, 267, 383, 711, 347, 532,
    ],
    "Championship 26/27|31/10/2026|Middlesbrough|Charlton": [
      714, 186, 101, 765, 423, 656,
    ],
    "Championship 26/27|31/10/2026|Millwall|Derby": [
      598, 226, 176, 732, 377, 631,
    ],
    "Championship 26/27|31/10/2026|Southampton|QPR": [
      561, 235, 204, 767, 420, 551,
    ],
    "Championship 26/27|31/10/2026|Swansea|Blackburn": [
      551, 243, 206, 700, 350, 559,
    ],
    "Championship 26/27|31/10/2026|West Ham|West Brom": [
      590, 236, 174, 741, 389, 646,
    ],
    "Championship 26/27|31/10/2026|Wolves|Cardiff": [
      384, 266, 350, 726, 354, 587,
    ],
    "League One 26/27|31/10/2026|Bradford|Huddersfield": [
      349, 258, 393, 721, 318, 588,
    ],
    "League One 26/27|31/10/2026|Leyton Orient|Cambridge": [
      413, 267, 320, 683, 318, 627,
    ],
    "League One 26/27|31/10/2026|Plymouth|Reading": [
      351, 271, 378, 752, 402, 599,
    ],
    "League One 26/27|31/10/2026|Barnsley|Oxford": [
      326, 258, 416, 711, 313, 689,
    ],
    "League One 26/27|31/10/2026|Leicester|Stevenage": [
      394, 283, 322, 694, 316, 613,
    ],
    "League One 26/27|31/10/2026|Mansfield|Notts County": [
      513, 234, 253, 743, 344, 522,
    ],
    "League One 26/27|31/10/2026|Milton Keynes Dons|Doncaster": [
      507, 256, 237, 707, 331, 618,
    ],
    "League One 26/27|31/10/2026|Peterborough|Luton": [
      316, 269, 415, 717, 332, 606,
    ],
    "League One 26/27|31/10/2026|Stockport|AFC Wimbledon": [
      757, 153, 89, 743, 377, 641,
    ],
    "League One 26/27|31/10/2026|Wigan|Bromley": [430, 301, 269, 655, 289, 585],
    "League One 26/27|31/10/2026|Wycombe|Burton": [
      554, 224, 222, 715, 336, 614,
    ],
    "League Two 26/27|31/10/2026|Grimsby|York": [358, 276, 366, 714, 351, 602],
    "League Two 26/27|31/10/2026|Port Vale|Rochdale": [
      363, 300, 337, 653, 276, 514,
    ],
    "League Two 26/27|31/10/2026|Accrington|Northampton": [
      513, 257, 230, 706, 327, 509,
    ],
    "League Two 26/27|31/10/2026|Colchester|Walsall": [
      381, 291, 329, 663, 290, 526,
    ],
    "League Two 26/27|31/10/2026|Crewe|Barnet": [276, 272, 451, 715, 340, 544],
    "League Two 26/27|31/10/2026|Fleetwood Town|Bristol Rvs": [
      412, 295, 293, 655, 287, 510,
    ],
    "League Two 26/27|31/10/2026|Oldham|Crawley Town": [
      560, 246, 194, 685, 339, 568,
    ],
    "League Two 26/27|31/10/2026|Salford|Exeter": [
      471, 277, 251, 683, 310, 513,
    ],
    "League Two 26/27|31/10/2026|Shrewsbury|Gillingham": [
      437, 277, 286, 671, 310, 493,
    ],
    "League Two 26/27|31/10/2026|Swindon|Rotherham": [
      503, 271, 226, 701, 337, 563,
    ],
    "League Two 26/27|31/10/2026|Tranmere|Cheltenham": [
      418, 276, 306, 678, 321, 535,
    ],
    "National League 26/27|31/10/2026|Halifax|Yeovil": [
      409, 280, 311, 690, 338, 524,
    ],
    "National League 26/27|31/10/2026|Forest Green|Harrogate": [
      370, 276, 355, 715, 338, 568,
    ],
    "National League 26/27|31/10/2026|Aldershot|Gateshead": [
      543, 258, 198, 669, 310, 456,
    ],
    "National League 26/27|31/10/2026|Altrincham|Carlisle": [
      338, 297, 365, 720, 331, 550,
    ],
    "National League 26/27|31/10/2026|Barrow|Eastleigh": [
      515, 289, 196, 700, 339, 547,
    ],
    "National League 26/27|31/10/2026|Boreham Wood|Hartlepool": [
      782, 150, 68, 780, 418, 534,
    ],
    "National League 26/27|31/10/2026|Solihull|Kidderminster": [
      258, 288, 453, 673, 297, 470,
    ],
    "National League 26/27|31/10/2026|Tamworth|Woking": [
      365, 277, 358, 722, 337, 544,
    ],
    "National League 26/27|31/10/2026|Wealdstone|Southend": [
      213, 234, 552, 746, 382, 537,
    ],
    "National League 26/27|31/10/2026|Worthing|Sutton": [
      552, 255, 193, 726, 363, 544,
    ],
    "National League 26/27|31/10/2026|Boston Utd|Scunthorpe": [
      430, 276, 294, 711, 327, 610,
    ],
    "Scottish Premiership 26/27|31/10/2026|Kilmarnock|St Johnstone": [
      312, 272, 417, 721, 366, 588,
    ],
    "Scottish Premiership 26/27|31/10/2026|Motherwell|St Mirren": [
      553, 247, 200, 731, 362, 576,
    ],
    "La Liga 26/27|31/10/2026|Levante|Ath Madrid": [
      264, 261, 475, 723, 387, 489,
    ],
    "La Liga 26/27|31/10/2026|Vallecano|Celta": [412, 277, 312, 690, 331, 479],
    "La Liga 26/27|31/10/2026|Betis|Malaga": [568, 240, 193, 737, 400, 553],
    "La Liga 26/27|31/10/2026|Barcelona|Alaves": [843, 109, 48, 809, 520, 585],
    "La Liga 2 26/27|31/10/2026|Sociedad B|Girona": [
      257, 258, 486, 683, 339, 432,
    ],
    "La Liga 2 26/27|31/10/2026|Eibar|Almeria": [447, 279, 274, 716, 345, 496],
    "La Liga 2 26/27|31/10/2026|Celta B|Cordoba": [
      438, 268, 294, 729, 406, 504,
    ],
    "La Liga 2 26/27|31/10/2026|Albacete|Sabadell": [
      308, 291, 400, 664, 298, 471,
    ],
    "Bundesliga 26/27|31/10/2026|Leverkusen|Stuttgart": [
      524, 236, 239, 801, 471, 616,
    ],
    "Bundesliga 26/27|31/10/2026|M'gladbach|Paderborn": [
      391, 265, 343, 738, 373, 528,
    ],
    "Bundesliga 26/27|31/10/2026|Augsburg|Freiburg": [
      348, 275, 377, 760, 392, 536,
    ],
    "Bundesliga 26/27|31/10/2026|Schalke 04|RB Leipzig": [
      264, 267, 469, 744, 373, 525,
    ],
    "Bundesliga 26/27|31/10/2026|Werder Bremen|Hoffenheim": [
      310, 275, 415, 763, 390, 557,
    ],
    "Bundesliga 26/27|31/10/2026|Bayern Munich|Dortmund": [
      687, 169, 143, 811, 497, 587,
    ],
    "Bundesliga 2 26/27|31/10/2026|Kaiserslautern|Hertha": [
      330, 292, 379, 716, 369, 582,
    ],
    "Bundesliga 2 26/27|31/10/2026|Darmstadt|Magdeburg": [
      328, 264, 408, 740, 367, 569,
    ],
    "Bundesliga 2 26/27|31/10/2026|Wolfsburg|Osnabruck": [
      535, 259, 206, 774, 444, 700,
    ],
    "Bundesliga 2 26/27|31/10/2026|Karlsruhe|Heidenheim": [
      350, 262, 388, 747, 400, 632,
    ],
    "Serie A 26/27|31/10/2026|Bologna|Monza": [442, 284, 274, 725, 370, 444],
    "Serie A 26/27|31/10/2026|Udinese|Roma": [152, 184, 664, 755, 416, 499],
    "Serie A 26/27|31/10/2026|Milan|Inter": [203, 210, 587, 790, 454, 387],
    "Serie B 26/27|31/10/2026|Cremonese|Benevento": [
      352, 310, 338, 671, 297, 485,
    ],
    "Serie B 26/27|31/10/2026|Modena|Mantova": [485, 284, 232, 716, 336, 476],
    "Serie B 26/27|31/10/2026|Sudtirol|Cesena": [424, 313, 263, 657, 282, 452],
    "Serie B 26/27|31/10/2026|Catanzaro|Padova": [428, 269, 303, 723, 336, 555],
    "Serie B 26/27|31/10/2026|Sampdoria|Virtus Entella": [
      362, 310, 328, 659, 292, 427,
    ],
    "Ligue 1 26/27|31/10/2026|Troyes|Le Mans": [382, 268, 350, 710, 351, 447],
    "Ligue 2 26/27|31/10/2026|Annecy|Montpellier": [
      365, 304, 331, 664, 286, 497,
    ],
    "Ligue 2 26/27|31/10/2026|Guingamp|St Etienne": [
      248, 264, 488, 704, 355, 401,
    ],
    "Eredivisie 26/27|31/10/2026|Feyenoord|For Sittard": [
      800, 134, 66, 833, 553, 666,
    ],
    "Eredivisie 26/27|31/10/2026|PSV Eindhoven|Willem II": [
      886, 80, 34, 869, 576, 680,
    ],
    "Eredivisie 26/27|31/10/2026|Heerenveen|Nijmegen": [
      457, 270, 273, 779, 446, 551,
    ],
    "Eredivisie 26/27|31/10/2026|Ajax|AZ Alkmaar": [
      470, 259, 271, 811, 475, 544,
    ],
    "Eredivisie 26/27|31/10/2026|Cambuur|Go Ahead Eagles": [
      327, 264, 409, 776, 467, 599,
    ],
    "Primeira Liga 26/27|31/10/2026|Moreirense|Estrela": [
      413, 275, 312, 680, 313, 431,
    ],
    "Primeira Liga 26/27|31/10/2026|Porto|Estoril": [
      804, 138, 59, 777, 423, 541,
    ],
    "Belgium First Division A 26/27|31/10/2026|Mechelen|Genk": [
      250, 277, 472, 738, 360, 529,
    ],
    "Belgium First Division A 26/27|31/10/2026|Standard|Kortrijk": [
      605, 226, 170, 710, 360, 554,
    ],
    "Belgium First Division A 26/27|31/10/2026|Anderlecht|Westerlo": [
      494, 239, 267, 746, 392, 588,
    ],
    "Belgium First Division A 26/27|31/10/2026|Beveren|St. Gilloise": [
      177, 191, 632, 773, 403, 506,
    ],
    "Super Lig 26/27|31/10/2026|Erzurumspor|Corum": [
      366, 288, 346, 701, 333, 438,
    ],
    "Super Lig 26/27|31/10/2026|Kocaelispor|Rizespor": [
      431, 300, 268, 679, 309, 439,
    ],
    "Super Lig 26/27|31/10/2026|Fenerbahce|Goztep": [
      610, 209, 181, 789, 464, 570,
    ],
    "Super League Greece 26/27|31/10/2026|Kifisia|Olympiakos": [
      204, 267, 530, 707, 315, 374,
    ],
    "Premier League 26/27|01/11/2026|Liverpool|Arsenal": [
      371, 258, 371, 719, 335, 475,
    ],
    "League One 26/27|01/11/2026|Sheffield Weds|Blackpool": [
      451, 267, 282, 691, 316, 651,
    ],
    "Scottish Premiership 26/27|01/11/2026|Falkirk|Celtic": [
      160, 203, 636, 783, 444, 627,
    ],
    "La Liga 26/27|01/11/2026|Getafe|Sevilla": [329, 303, 369, 640, 268, 390],
    "La Liga 26/27|01/11/2026|Santander|Real Madrid": [
      195, 210, 594, 771, 459, 599,
    ],
    "La Liga 26/27|01/11/2026|Elche|Valencia": [471, 281, 248, 695, 344, 436],
    "La Liga 26/27|01/11/2026|Ath Bilbao|Sociedad": [
      492, 255, 253, 725, 369, 532,
    ],
    "La Liga 2 26/27|01/11/2026|Eldense|Granada": [
      353, 284, 363, 681, 316, 496,
    ],
    "La Liga 2 26/27|01/11/2026|Ceuta|Sp Gijon": [307, 271, 422, 684, 318, 463],
    "La Liga 2 26/27|01/11/2026|Burgos|Castellon": [
      295, 300, 404, 697, 319, 445,
    ],
    "Bundesliga 26/27|01/11/2026|Union Berlin|FC Koln": [
      414, 275, 311, 721, 371, 570,
    ],
    "Bundesliga 26/27|01/11/2026|Ein Frankfurt|Hamburg": [
      474, 257, 269, 759, 398, 551,
    ],
    "Bundesliga 2 26/27|01/11/2026|St Pauli|Nurnberg": [
      368, 282, 350, 711, 364, 566,
    ],
    "Bundesliga 2 26/27|01/11/2026|Hannover|Dresden": [
      495, 256, 249, 755, 401, 639,
    ],
    "Bundesliga 2 26/27|01/11/2026|Greuther Furth|Holstein Kiel": [
      401, 277, 322, 725, 375, 631,
    ],
    "Serie A 26/27|01/11/2026|Como|Venezia": [631, 233, 136, 768, 428, 535],
    "Serie A 26/27|01/11/2026|Frosinone|Torino": [520, 248, 231, 778, 482, 593],
    "Serie A 26/27|01/11/2026|Lazio|Cagliari": [643, 224, 133, 741, 383, 503],
    "Serie A 26/27|01/11/2026|Lecce|Genoa": [412, 282, 306, 685, 316, 458],
    "Serie A 26/27|01/11/2026|Juventus|Napoli": [395, 281, 324, 729, 351, 482],
    "Serie B 26/27|01/11/2026|Arezzo|Ascoli": [307, 294, 398, 664, 287, 511],
    "Serie B 26/27|01/11/2026|Empoli|Juve Stabia": [
      332, 313, 355, 661, 289, 459,
    ],
    "Serie B 26/27|01/11/2026|Avellino|Pisa": [437, 289, 274, 709, 330, 474],
    "Serie B 26/27|01/11/2026|Verona|Carrarese": [437, 304, 259, 669, 303, 529],
    "Serie B 26/27|01/11/2026|Palermo|Vicenza": [658, 210, 133, 745, 393, 547],
    "Ligue 1 26/27|01/11/2026|Strasbourg|Auxerre": [
      498, 242, 260, 727, 371, 475,
    ],
    "Ligue 1 26/27|01/11/2026|Lyon|Angers": [714, 173, 113, 711, 358, 561],
    "Ligue 1 26/27|01/11/2026|Paris FC|Monaco": [434, 270, 296, 729, 359, 447],
    "Ligue 1 26/27|01/11/2026|Marseille|Toulouse": [
      441, 265, 295, 739, 396, 444,
    ],
    "Eredivisie 26/27|01/11/2026|Zwolle|Den Haag": [
      470, 265, 265, 730, 375, 537,
    ],
    "Eredivisie 26/27|01/11/2026|Excelsior|Twente": [
      273, 253, 474, 752, 375, 516,
    ],
    "Eredivisie 26/27|01/11/2026|Telstar|Utrecht": [
      365, 261, 374, 750, 410, 530,
    ],
    "Eredivisie 26/27|01/11/2026|Groningen|Sparta Rotterdam": [
      470, 280, 250, 776, 460, 635,
    ],
    "Primeira Liga 26/27|01/11/2026|Arouca|Nacional": [
      608, 232, 161, 694, 337, 457,
    ],
    "Primeira Liga 26/27|01/11/2026|Academico Viseu|Rio Ave": [
      577, 250, 173, 707, 347, 477,
    ],
    "Primeira Liga 26/27|01/11/2026|Maritimo|Santa Clara": [
      266, 274, 459, 671, 293, 467,
    ],
    "Primeira Liga 26/27|01/11/2026|Sp Braga|Famalicao": [
      473, 236, 291, 722, 323, 438,
    ],
    "Belgium First Division A 26/27|01/11/2026|Cercle Brugge|Antwerp": [
      414, 256, 330, 738, 392, 587,
    ],
    "Belgium First Division A 26/27|01/11/2026|St Truiden|Oud-Heverlee Leuven":
      [622, 200, 178, 754, 399, 574],
    "Belgium First Division A 26/27|01/11/2026|Lommel SK|Gent": [
      306, 277, 417, 710, 323, 538,
    ],
    "Belgium First Division A 26/27|01/11/2026|Charleroi|RAAL La Louviere": [
      599, 234, 166, 734, 378, 553,
    ],
    "Super Lig 26/27|01/11/2026|Amedspor|Eyupspor": [
      646, 228, 126, 712, 354, 471,
    ],
    "Super Lig 26/27|01/11/2026|Buyuksehyr|Samsunspor": [
      572, 240, 188, 719, 357, 506,
    ],
    "Super Lig 26/27|01/11/2026|Trabzonspor|Gaziantep": [
      778, 142, 80, 788, 472, 529,
    ],
    "Super Lig 26/27|01/11/2026|Kasimpasa|Besiktas": [
      301, 277, 421, 744, 366, 538,
    ],
    "Super League Greece 26/27|01/11/2026|Levadeiakos|Aris": [
      345, 284, 371, 685, 296, 394,
    ],
    "Super League Greece 26/27|01/11/2026|Panetolikos|OFI Crete": [
      335, 278, 387, 677, 294, 406,
    ],
    "Super League Greece 26/27|01/11/2026|PAOK|Asteras Tripolis": [
      752, 155, 93, 736, 378, 484,
    ],
    "Super League Greece 26/27|01/11/2026|Panathinaikos|AEK": [
      365, 253, 383, 739, 368, 361,
    ],
    "Premier League 26/27|02/11/2026|Newcastle|Everton": [
      395, 288, 317, 708, 330, 555,
    ],
    "La Liga 26/27|02/11/2026|La Coruna|Osasuna": [
      537, 258, 205, 689, 342, 498,
    ],
    "La Liga 2 26/27|02/11/2026|Tenerife|Andorra": [
      433, 295, 272, 669, 305, 404,
    ],
    "La Liga 2 26/27|02/11/2026|Oviedo|Las Palmas": [
      470, 283, 247, 666, 302, 498,
    ],
    "La Liga 2 26/27|02/11/2026|Valladolid|Leganes": [
      501, 275, 223, 661, 301, 432,
    ],
    "La Liga 2 26/27|02/11/2026|Mallorca|Cadiz": [580, 238, 182, 688, 321, 468],
    "Serie A 26/27|02/11/2026|Sassuolo|Fiorentina": [
      437, 267, 296, 722, 363, 466,
    ],
    "Serie A 26/27|02/11/2026|Atalanta|Parma": [574, 231, 195, 717, 362, 480],
    "Ligue 1 26/27|02/11/2026|Lorient|Brest": [423, 280, 298, 723, 356, 456],
    "Ligue 2 26/27|02/11/2026|Red Star|Nancy": [454, 269, 278, 683, 315, 399],
    "Ligue 2 26/27|02/11/2026|Reims|Sochaux": [574, 237, 188, 707, 353, 474],
    "Primeira Liga 26/27|02/11/2026|Benfica|Alverca": [
      772, 141, 87, 811, 459, 509,
    ],
    "Primeira Liga 26/27|02/11/2026|Gil Vicente|Guimaraes": [
      421, 285, 294, 675, 295, 424,
    ],
    "Super Lig 26/27|02/11/2026|Genclerbirligi|Alanyaspor": [
      358, 273, 369, 676, 314, 512,
    ],
    "Super League Greece 26/27|02/11/2026|Atromitos|Volos NFC": [
      468, 274, 257, 689, 326, 410,
    ],
    "Super League Greece 26/27|02/11/2026|Kalamata|Iraklis": [
      419, 280, 300, 681, 322, 385,
    ],
    "Championship 26/27|03/11/2026|Blackburn|Stoke": [
      376, 300, 324, 690, 335, 580,
    ],
    "Championship 26/27|03/11/2026|Derby|Norwich": [
      323, 270, 407, 711, 333, 507,
    ],
    "Championship 26/27|03/11/2026|Portsmouth|Swansea": [
      350, 304, 345, 687, 335, 493,
    ],
    "Championship 26/27|03/11/2026|Preston|Sheffield United": [
      281, 259, 460, 709, 349, 585,
    ],
    "Championship 26/27|03/11/2026|QPR|Burnley": [510, 274, 216, 733, 388, 522],
    "Championship 26/27|03/11/2026|Watford|Lincoln": [
      295, 256, 448, 704, 346, 520,
    ],
    "Championship 26/27|03/11/2026|Charlton|Bolton": [
      361, 274, 365, 682, 334, 560,
    ],
    "Championship 26/27|03/11/2026|Birmingham|Millwall": [
      408, 295, 297, 742, 374, 557,
    ],
    "Championship 26/27|03/11/2026|West Brom|Southampton": [
      314, 269, 417, 726, 372, 583,
    ],
    "League One 26/27|03/11/2026|Huddersfield|Luton": [
      513, 253, 234, 758, 389, 584,
    ],
    "League One 26/27|03/11/2026|Wigan|Mansfield": [
      286, 279, 435, 692, 312, 550,
    ],
    "League Two 26/27|03/11/2026|Northampton|Oldham": [
      379, 299, 322, 662, 284, 521,
    ],
    "Championship 26/27|04/11/2026|Cardiff|West Ham": [
      368, 269, 363, 766, 456, 646,
    ],
    "Championship 26/27|04/11/2026|Wrexham|Middlesbrough": [
      266, 267, 467, 737, 369, 548,
    ],
    "Championship 26/27|04/11/2026|Bristol City|Wolves": [
      391, 291, 317, 702, 334, 556,
    ],
    "League One 26/27|04/11/2026|Oxford|Reading": [
      384, 246, 371, 736, 349, 596,
    ],
    "Belgium First Division A 26/27|04/11/2026|Kortrijk|Mechelen": [
      321, 286, 393, 700, 323, 502,
    ],
    "Premier League 26/27|06/11/2026|Everton|Coventry": [
      443, 264, 294, 705, 317, 487,
    ],
    "Championship 26/27|06/11/2026|Derby|Bolton": [
      387, 253, 360, 714, 354, 555,
    ],
    "La Liga 26/27|06/11/2026|Sevilla|Alaves": [406, 280, 314, 686, 331, 396],
    "Bundesliga 26/27|06/11/2026|Hamburg|M'gladbach": [
      395, 279, 326, 733, 372, 550,
    ],
    "Bundesliga 2 26/27|06/11/2026|Braunschweig|Cottbus": [
      401, 276, 324, 744, 391, 633,
    ],
    "Bundesliga 2 26/27|06/11/2026|Dresden|Greuther Furth": [
      445, 263, 293, 730, 367, 631,
    ],
    "Serie A 26/27|06/11/2026|Venezia|Udinese": [493, 251, 256, 740, 388, 518],
    "Serie B 26/27|06/11/2026|Ascoli|Palermo": [339, 293, 368, 704, 335, 526],
    "Ligue 1 26/27|06/11/2026|Toulouse|Strasbourg": [
      408, 279, 313, 721, 356, 437,
    ],
    "Ligue 2 26/27|06/11/2026|Dijon|Red Star": [433, 289, 279, 688, 332, 451],
    "Ligue 2 26/27|06/11/2026|Grenoble|Reims": [250, 272, 478, 681, 313, 436],
    "Ligue 2 26/27|06/11/2026|Montpellier|Metz": [552, 256, 193, 687, 323, 489],
    "Ligue 2 26/27|06/11/2026|Nancy|Sochaux": [506, 270, 224, 669, 302, 471],
    "Ligue 2 26/27|06/11/2026|Boulogne|Annecy": [367, 300, 333, 652, 275, 469],
    "Ligue 2 26/27|06/11/2026|Dunkerque|Guingamp": [
      404, 280, 316, 681, 314, 433,
    ],
    "Eredivisie 26/27|06/11/2026|Willem II|Zwolle": [
      287, 256, 456, 718, 344, 564,
    ],
    "Primeira Liga 26/27|06/11/2026|Famalicao|Arouca": [
      383, 292, 325, 676, 296, 467,
    ],
    "Belgium First Division A 26/27|06/11/2026|Standard|Beveren": [
      486, 269, 245, 702, 347, 571,
    ],
    "Super Lig 26/27|06/11/2026|Gaziantep|Kasimpasa": [
      365, 259, 377, 686, 320, 492,
    ],
    "Premier League 26/27|07/11/2026|Leeds|Tottenham": [
      442, 276, 282, 698, 322, 496,
    ],
    "Premier League 26/27|07/11/2026|Arsenal|Hull": [
      657, 214, 129, 749, 368, 565,
    ],
    "Premier League 26/27|07/11/2026|Fulham|Newcastle": [
      428, 286, 286, 707, 313, 576,
    ],
    "Premier League 26/27|07/11/2026|Nott'm Forest|Man City": [
      267, 241, 492, 711, 315, 519,
    ],
    "Championship 26/27|07/11/2026|Bristol City|Norwich": [
      384, 272, 343, 723, 361, 524,
    ],
    "Championship 26/27|07/11/2026|Portsmouth|Stoke": [
      460, 280, 261, 696, 355, 556,
    ],
    "Championship 26/27|07/11/2026|Wrexham|Wolves": [
      377, 291, 332, 710, 348, 484,
    ],
    "Championship 26/27|07/11/2026|Birmingham|Swansea": [
      458, 289, 253, 738, 359, 480,
    ],
    "Championship 26/27|07/11/2026|Blackburn|West Ham": [
      239, 268, 493, 721, 359, 628,
    ],
    "Championship 26/27|07/11/2026|Cardiff|Burnley": [
      535, 249, 216, 762, 445, 580,
    ],
    "Championship 26/27|07/11/2026|Charlton|Sheffield United": [
      337, 268, 395, 675, 324, 538,
    ],
    "Championship 26/27|07/11/2026|Preston|Southampton": [
      160, 199, 641, 739, 406, 575,
    ],
    "Championship 26/27|07/11/2026|QPR|Lincoln": [443, 273, 284, 715, 347, 537],
    "Championship 26/27|07/11/2026|Watford|Middlesbrough": [
      198, 227, 576, 732, 381, 567,
    ],
    "Championship 26/27|07/11/2026|West Brom|Millwall": [
      367, 294, 339, 704, 340, 599,
    ],
    "Scottish Premiership 26/27|07/11/2026|Dundee United|Motherwell": [
      403, 295, 302, 743, 371, 595,
    ],
    "Scottish Premiership 26/27|07/11/2026|St Johnstone|Dundee": [
      397, 274, 329, 734, 362, 591,
    ],
    "Scottish Premiership 26/27|07/11/2026|Aberdeen|Hibernian": [
      394, 276, 330, 715, 335, 601,
    ],
    "Scottish Premiership 26/27|07/11/2026|St Mirren|Rangers": [
      140, 186, 674, 758, 419, 615,
    ],
    "La Liga 26/27|07/11/2026|Malaga|Santander": [455, 263, 282, 738, 408, 619],
    "La Liga 26/27|07/11/2026|Espanol|La Coruna": [
      359, 300, 342, 676, 306, 475,
    ],
    "La Liga 26/27|07/11/2026|Osasuna|Ath Bilbao": [
      320, 273, 407, 685, 326, 463,
    ],
    "La Liga 26/27|07/11/2026|Valencia|Real Madrid": [
      174, 212, 614, 720, 371, 492,
    ],
    "La Liga 2 26/27|07/11/2026|Burgos|Celta B": [548, 252, 200, 698, 327, 424],
    "La Liga 2 26/27|07/11/2026|Cadiz|Oviedo": [406, 281, 314, 653, 289, 506],
    "La Liga 2 26/27|07/11/2026|Cordoba|Ceuta": [585, 245, 171, 734, 419, 535],
    "La Liga 2 26/27|07/11/2026|Leganes|Albacete": [
      448, 275, 276, 649, 289, 488,
    ],
    "Bundesliga 26/27|07/11/2026|Mainz|Bayern Munich": [
      142, 167, 691, 834, 526, 597,
    ],
    "Bundesliga 26/27|07/11/2026|Dortmund|Elversberg": [
      586, 228, 186, 775, 431, 556,
    ],
    "Bundesliga 26/27|07/11/2026|RB Leipzig|Augsburg": [
      680, 187, 132, 794, 467, 656,
    ],
    "Bundesliga 26/27|07/11/2026|Paderborn|Ein Frankfurt": [
      419, 273, 308, 764, 401, 540,
    ],
    "Bundesliga 26/27|07/11/2026|Stuttgart|Werder Bremen": [
      507, 254, 239, 772, 428, 626,
    ],
    "Bundesliga 2 26/27|07/11/2026|Nurnberg|Darmstadt": [
      539, 267, 194, 749, 380, 640,
    ],
    "Bundesliga 2 26/27|07/11/2026|Holstein Kiel|Bielefeld": [
      388, 274, 337, 718, 360, 574,
    ],
    "Bundesliga 2 26/27|07/11/2026|Osnabruck|Kaiserslautern": [
      357, 266, 377, 714, 365, 587,
    ],
    "Bundesliga 2 26/27|07/11/2026|Hertha|Wolfsburg": [
      491, 253, 255, 768, 419, 659,
    ],
    "Serie A 26/27|07/11/2026|Cagliari|Frosinone": [
      303, 236, 461, 746, 384, 576,
    ],
    "Serie A 26/27|07/11/2026|Torino|Lecce": [492, 274, 234, 695, 338, 441],
    "Serie A 26/27|07/11/2026|Parma|Bologna": [294, 270, 435, 682, 310, 438],
    "Serie A 26/27|07/11/2026|Roma|Sassuolo": [764, 163, 73, 798, 483, 554],
    "Serie B 26/27|07/11/2026|Cesena|Catanzaro": [484, 268, 249, 720, 327, 529],
    "Serie B 26/27|07/11/2026|Juve Stabia|Arezzo": [
      509, 276, 216, 683, 329, 459,
    ],
    "Serie B 26/27|07/11/2026|Padova|Empoli": [450, 296, 254, 671, 305, 500],
    "Serie B 26/27|07/11/2026|Pisa|Sudtirol": [452, 287, 260, 685, 314, 493],
    "Serie B 26/27|07/11/2026|Mantova|Verona": [428, 273, 299, 717, 323, 462],
    "Serie B 26/27|07/11/2026|Benevento|Avellino": [
      395, 279, 325, 712, 315, 469,
    ],
    "Ligue 1 26/27|07/11/2026|Auxerre|Paris FC": [280, 261, 459, 709, 336, 467],
    "Ligue 1 26/27|07/11/2026|Paris SG|Troyes": [722, 180, 99, 787, 436, 466],
    "Ligue 2 26/27|07/11/2026|Clermont|Rodez": [356, 281, 364, 663, 305, 491],
    "Ligue 2 26/27|07/11/2026|Pau FC|Nantes": [476, 281, 243, 695, 336, 432],
    "Ligue 2 26/27|07/11/2026|St Etienne|Laval": [685, 205, 110, 729, 371, 515],
    "Eredivisie 26/27|07/11/2026|For Sittard|Telstar": [
      398, 293, 309, 768, 407, 557,
    ],
    "Eredivisie 26/27|07/11/2026|Den Haag|Sparta Rotterdam": [
      290, 227, 483, 778, 414, 538,
    ],
    "Eredivisie 26/27|07/11/2026|Excelsior|Go Ahead Eagles": [
      344, 272, 384, 738, 379, 534,
    ],
    "Primeira Liga 26/27|07/11/2026|Alverca|Casa Pia": [
      568, 236, 196, 683, 322, 475,
    ],
    "Primeira Liga 26/27|07/11/2026|Sp Lisbon|Moreirense": [
      835, 106, 59, 789, 418, 478,
    ],
    "Belgium First Division A 26/27|07/11/2026|Westerlo|Charleroi": [
      313, 254, 433, 752, 394, 571,
    ],
    "Belgium First Division A 26/27|07/11/2026|Oud-Heverlee Leuven|Mechelen": [
      413, 251, 336, 727, 352, 564,
    ],
    "Belgium First Division A 26/27|07/11/2026|RAAL La Louviere|Cercle Brugge":
      [400, 265, 335, 721, 365, 548],
    "Belgium First Division A 26/27|07/11/2026|Antwerp|Lommel SK": [
      374, 272, 353, 696, 331, 542,
    ],
    "Super Lig 26/27|07/11/2026|Eyupspor|Kocaelispor": [
      247, 273, 481, 647, 286, 423,
    ],
    "Super Lig 26/27|07/11/2026|Samsunspor|Konyaspor": [
      359, 274, 368, 697, 348, 517,
    ],
    "Super Lig 26/27|07/11/2026|Galatasaray|Amedspor": [
      564, 231, 206, 781, 448, 551,
    ],
    "Super Lig 26/27|07/11/2026|Goztep|Buyuksehyr": [
      463, 270, 267, 750, 400, 471,
    ],
    "Super League Greece 26/27|07/11/2026|Volos NFC|Kifisia": [
      347, 265, 388, 668, 303, 401,
    ],
    "Super League Greece 26/27|07/11/2026|Aris|Panetolikos": [
      594, 227, 178, 684, 329, 431,
    ],
    "Premier League 26/27|08/11/2026|Brighton|Brentford": [
      548, 250, 202, 742, 382, 543,
    ],
    "Premier League 26/27|08/11/2026|Crystal Palace|Liverpool": [
      225, 251, 524, 717, 327, 527,
    ],
    "Premier League 26/27|08/11/2026|Ipswich|Bournemouth": [
      305, 288, 407, 743, 363, 475,
    ],
    "Premier League 26/27|08/11/2026|Sunderland|Chelsea": [
      372, 257, 371, 717, 339, 540,
    ],
    "Premier League 26/27|08/11/2026|Man United|Aston Villa": [
      528, 240, 232, 738, 352, 530,
    ],
    "Scottish Premiership 26/27|08/11/2026|Hearts|Falkirk": [
      650, 203, 147, 775, 433, 609,
    ],
    "Scottish Premiership 26/27|08/11/2026|Celtic|Kilmarnock": [
      847, 103, 49, 830, 503, 704,
    ],
    "La Liga 26/27|08/11/2026|Elche|Betis": [332, 275, 392, 718, 355, 484],
    "La Liga 26/27|08/11/2026|Sociedad|Vallecano": [
      449, 273, 278, 749, 391, 605,
    ],
    "La Liga 26/27|08/11/2026|Celta|Levante": [430, 285, 285, 692, 332, 392],
    "La Liga 26/27|08/11/2026|Villarreal|Getafe": [
      664, 191, 145, 696, 317, 528,
    ],
    "La Liga 26/27|08/11/2026|Ath Madrid|Barcelona": [
      194, 258, 547, 751, 389, 492,
    ],
    "La Liga 2 26/27|08/11/2026|Girona|Almeria": [420, 282, 298, 714, 358, 422],
    "La Liga 2 26/27|08/11/2026|Sp Gijon|Valladolid": [
      473, 277, 251, 702, 360, 442,
    ],
    "Bundesliga 26/27|08/11/2026|FC Koln|Leverkusen": [
      279, 212, 509, 789, 421, 558,
    ],
    "Bundesliga 26/27|08/11/2026|Freiburg|Union Berlin": [
      600, 237, 162, 733, 401, 473,
    ],
    "Bundesliga 26/27|08/11/2026|Hoffenheim|Schalke 04": [
      542, 242, 216, 751, 371, 561,
    ],
    "Bundesliga 2 26/27|08/11/2026|Heidenheim|Hannover": [
      499, 250, 251, 745, 371, 629,
    ],
    "Bundesliga 2 26/27|08/11/2026|Magdeburg|St Pauli": [
      462, 282, 255, 717, 371, 538,
    ],
    "Bundesliga 2 26/27|08/11/2026|Bochum|Karlsruhe": [
      449, 283, 267, 715, 351, 565,
    ],
    "Serie A 26/27|08/11/2026|Napoli|Lazio": [432, 257, 312, 735, 359, 472],
    "Serie A 26/27|08/11/2026|Genoa|Milan": [224, 276, 500, 714, 343, 427],
    "Serie A 26/27|08/11/2026|Monza|Atalanta": [367, 255, 378, 766, 392, 482],
    "Serie A 26/27|08/11/2026|Inter|Como": [549, 225, 226, 803, 442, 468],
    "Serie A 26/27|08/11/2026|Fiorentina|Juventus": [
      315, 266, 419, 706, 333, 503,
    ],
    "Serie B 26/27|08/11/2026|Virtus Entella|Modena": [
      360, 295, 345, 665, 285, 407,
    ],
    "Serie B 26/27|08/11/2026|Carrarese|Sampdoria": [
      460, 294, 246, 655, 277, 498,
    ],
    "Serie B 26/27|08/11/2026|Vicenza|Cremonese": [
      357, 316, 328, 668, 298, 484,
    ],
    "Ligue 1 26/27|08/11/2026|Rennes|Lille": [308, 271, 421, 745, 379, 509],
    "Ligue 1 26/27|08/11/2026|Angers|Nice": [318, 275, 407, 679, 306, 518],
    "Ligue 1 26/27|08/11/2026|Le Havre|Lorient": [337, 274, 388, 682, 316, 468],
    "Ligue 1 26/27|08/11/2026|Le Mans|Monaco": [335, 274, 391, 725, 359, 450],
    "Ligue 1 26/27|08/11/2026|Brest|Lyon": [369, 268, 363, 736, 364, 531],
    "Ligue 1 26/27|08/11/2026|Lens|Marseille": [509, 244, 248, 759, 416, 498],
    "Eredivisie 26/27|08/11/2026|Heerenveen|Feyenoord": [
      251, 260, 489, 799, 474, 551,
    ],
    "Eredivisie 26/27|08/11/2026|Twente|Ajax": [437, 274, 289, 786, 439, 534],
    "Eredivisie 26/27|08/11/2026|Cambuur|PSV Eindhoven": [
      125, 160, 715, 849, 558, 627,
    ],
    "Eredivisie 26/27|08/11/2026|AZ Alkmaar|Groningen": [
      566, 223, 211, 789, 481, 601,
    ],
    "Eredivisie 26/27|08/11/2026|Utrecht|Nijmegen": [
      407, 259, 333, 768, 422, 531,
    ],
    "Primeira Liga 26/27|08/11/2026|Nacional|Academico Viseu": [
      341, 256, 404, 686, 314, 476,
    ],
    "Primeira Liga 26/27|08/11/2026|Santa Clara|Gil Vicente": [
      518, 268, 214, 674, 296, 418,
    ],
    "Primeira Liga 26/27|08/11/2026|Guimaraes|Porto": [
      143, 210, 647, 711, 335, 436,
    ],
    "Primeira Liga 26/27|08/11/2026|Estrela|Benfica": [
      119, 159, 723, 767, 409, 491,
    ],
    "Primeira Liga 26/27|08/11/2026|Rio Ave|Sp Braga": [
      205, 224, 571, 735, 345, 451,
    ],
    "Belgium First Division A 26/27|08/11/2026|Club Brugge|Anderlecht": [
      691, 181, 128, 796, 467, 602,
    ],
    "Belgium First Division A 26/27|08/11/2026|Gent|Kortrijk": [
      621, 251, 129, 752, 377, 498,
    ],
    "Belgium First Division A 26/27|08/11/2026|St. Gilloise|Genk": [
      597, 239, 164, 736, 380, 544,
    ],
    "Belgium First Division A 26/27|08/11/2026|St Truiden|Waregem": [
      491, 252, 257, 718, 358, 577,
    ],
    "Super Lig 26/27|08/11/2026|Rizespor|Erzurumspor": [
      460, 267, 273, 703, 344, 437,
    ],
    "Super Lig 26/27|08/11/2026|Corum|Fenerbahce": [
      284, 265, 451, 766, 412, 545,
    ],
    "Super Lig 26/27|08/11/2026|Alanyaspor|Trabzonspor": [
      245, 224, 532, 742, 392, 452,
    ],
    "Super Lig 26/27|08/11/2026|Besiktas|Genclerbirligi": [
      655, 201, 144, 752, 412, 592,
    ],
    "Super League Greece 26/27|08/11/2026|AEK|Levadeiakos": [
      735, 184, 81, 745, 374, 468,
    ],
    "Super League Greece 26/27|08/11/2026|Asteras Tripolis|Kalamata": [
      362, 294, 344, 670, 309, 427,
    ],
    "Super League Greece 26/27|08/11/2026|Iraklis|Panathinaikos": [
      207, 262, 530, 700, 317, 363,
    ],
    "Super League Greece 26/27|08/11/2026|OFI Crete|Atromitos": [
      453, 278, 269, 708, 329, 419,
    ],
    "Super League Greece 26/27|08/11/2026|Olympiakos|PAOK": [
      487, 283, 230, 722, 352, 465,
    ],
    "La Liga 2 26/27|09/11/2026|Sabadell|Sociedad B": [
      499, 275, 225, 673, 328, 471,
    ],
    "La Liga 2 26/27|09/11/2026|Las Palmas|Eldense": [
      496, 269, 235, 699, 358, 516,
    ],
    "La Liga 2 26/27|13/11/2026|Leganes|Burgos": [250, 286, 464, 657, 295, 429],
    "League One 26/27|14/11/2026|AFC Wimbledon|Blackpool": [
      367, 271, 362, 661, 285, 635,
    ],
    "League One 26/27|14/11/2026|Milton Keynes Dons|Burton": [
      521, 273, 206, 735, 362, 570,
    ],
    "League One 26/27|14/11/2026|Sheffield Weds|Plymouth": [
      398, 257, 345, 724, 351, 649,
    ],
    "League One 26/27|14/11/2026|Stockport|Reading": [
      474, 265, 262, 750, 409, 588,
    ],
    "League One 26/27|14/11/2026|Wigan|Barnsley": [
      388, 284, 328, 687, 320, 652,
    ],
    "League Two 26/27|14/11/2026|Exeter|Cheltenham": [
      448, 294, 258, 666, 290, 477,
    ],
    "League Two 26/27|14/11/2026|Bristol Rvs|Chesterfield": [
      315, 274, 411, 689, 316, 456,
    ],
    "League Two 26/27|14/11/2026|Colchester|Gillingham": [
      387, 288, 324, 658, 291, 464,
    ],
    "League Two 26/27|14/11/2026|Crewe|Newport County": [
      401, 290, 310, 674, 310, 448,
    ],
    "League Two 26/27|14/11/2026|Port Vale|Accrington": [
      378, 294, 328, 692, 301, 517,
    ],
    "League Two 26/27|14/11/2026|Rochdale|York": [266, 259, 475, 717, 355, 528],
    "League Two 26/27|14/11/2026|Salford|Northampton": [
      649, 213, 138, 725, 350, 511,
    ],
    "League Two 26/27|14/11/2026|Shrewsbury|Oldham": [
      382, 299, 320, 668, 297, 494,
    ],
    "League Two 26/27|14/11/2026|Swindon|Grimsby": [
      372, 284, 344, 713, 340, 646,
    ],
    "League Two 26/27|14/11/2026|Fleetwood Town|Tranmere": [
      462, 273, 264, 675, 304, 532,
    ],
    "National League 26/27|14/11/2026|Carlisle|Boston Utd": [
      619, 220, 161, 761, 397, 636,
    ],
    "National League 26/27|14/11/2026|Eastleigh|AFC Fylde": [
      316, 264, 420, 707, 329, 445,
    ],
    "National League 26/27|14/11/2026|Gateshead|Barrow": [
      243, 237, 520, 694, 342, 509,
    ],
    "National League 26/27|14/11/2026|Harrogate|Altrincham": [
      429, 286, 285, 719, 340, 524,
    ],
    "National League 26/27|14/11/2026|Hartlepool|Wealdstone": [
      451, 269, 279, 687, 327, 532,
    ],
    "National League 26/27|14/11/2026|Hornchurch|Tamworth": [
      411, 274, 315, 698, 344, 576,
    ],
    "National League 26/27|14/11/2026|Kidderminster|Halifax": [
      339, 287, 374, 670, 283, 455,
    ],
    "National League 26/27|14/11/2026|Scunthorpe|Worthing": [
      332, 251, 417, 720, 341, 558,
    ],
    "National League 26/27|14/11/2026|Southend|Aldershot": [
      638, 194, 168, 765, 408, 589,
    ],
    "National League 26/27|14/11/2026|Sutton|Solihull": [
      545, 240, 214, 713, 348, 472,
    ],
    "National League 26/27|14/11/2026|Yeovil|Boreham Wood": [
      257, 258, 485, 749, 397, 496,
    ],
    "La Liga 2 26/27|14/11/2026|Valladolid|Castellon": [
      213, 239, 548, 747, 410, 450,
    ],
    "La Liga 2 26/27|14/11/2026|Sociedad B|Sp Gijon": [
      370, 290, 340, 674, 331, 466,
    ],
    "La Liga 2 26/27|14/11/2026|Almeria|Andorra": [
      628, 214, 158, 759, 451, 464,
    ],
    "La Liga 2 26/27|14/11/2026|Mallorca|Cordoba": [
      514, 275, 211, 711, 385, 514,
    ],
    "La Liga 2 26/27|14/11/2026|Oviedo|Girona": [370, 300, 330, 680, 359, 438],
    "La Liga 2 26/27|15/11/2026|Tenerife|Ceuta": [537, 270, 194, 678, 327, 409],
    "La Liga 2 26/27|15/11/2026|Granada|Las Palmas": [
      464, 287, 249, 704, 355, 435,
    ],
    "La Liga 2 26/27|15/11/2026|Eldense|Sabadell": [
      334, 305, 361, 659, 307, 469,
    ],
    "La Liga 2 26/27|15/11/2026|Eibar|Cadiz": [644, 224, 132, 719, 390, 474],
    "La Liga 2 26/27|16/11/2026|Albacete|Celta B": [
      395, 293, 312, 706, 347, 560,
    ],
    "League One 26/27|20/11/2026|Barnsley|Sheffield Weds": [
      399, 218, 382, 715, 339, 699,
    ],
    "National League 26/27|20/11/2026|Southend|Boreham Wood": [
      332, 245, 423, 768, 405, 520,
    ],
    "La Liga 26/27|20/11/2026|Ath Bilbao|Espanol": [
      477, 274, 249, 694, 347, 508,
    ],
    "La Liga 2 26/27|20/11/2026|Andorra|Leganes": [
      500, 266, 234, 692, 356, 478,
    ],
    "Bundesliga 26/27|20/11/2026|Bayern Munich|FC Koln": [
      871, 95, 34, 837, 595, 692,
    ],
    "Bundesliga 2 26/27|20/11/2026|Bielefeld|Magdeburg": [
      406, 263, 331, 756, 400, 544,
    ],
    "Bundesliga 2 26/27|20/11/2026|Darmstadt|Heidenheim": [
      347, 281, 372, 721, 359, 647,
    ],
    "Serie B 26/27|20/11/2026|Verona|Cesena": [469, 297, 233, 681, 304, 514],
    "Ligue 1 26/27|20/11/2026|Troyes|Le Havre": [460, 289, 251, 693, 329, 439],
    "Ligue 2 26/27|20/11/2026|Annecy|Clermont": [474, 273, 253, 670, 301, 470],
    "Ligue 2 26/27|20/11/2026|Guingamp|Rodez": [456, 272, 272, 686, 329, 484],
    "Ligue 2 26/27|20/11/2026|Metz|Boulogne": [404, 288, 308, 679, 314, 446],
    "Ligue 2 26/27|20/11/2026|Nancy|Dijon": [439, 286, 275, 685, 328, 406],
    "Ligue 2 26/27|20/11/2026|Red Star|Pau FC": [400, 286, 314, 705, 336, 420],
    "Belgium First Division A 26/27|20/11/2026|Cercle Brugge|Westerlo": [
      440, 254, 306, 762, 412, 602,
    ],
    "Premier League 26/27|21/11/2026|Man City|Fulham": [
      713, 167, 120, 742, 383, 551,
    ],
    "Premier League 26/27|21/11/2026|Aston Villa|Sunderland": [
      438, 281, 281, 717, 350, 463,
    ],
    "Premier League 26/27|21/11/2026|Bournemouth|Nott'm Forest": [
      565, 231, 204, 710, 329, 483,
    ],
    "Premier League 26/27|21/11/2026|Chelsea|Leeds": [
      413, 273, 314, 703, 308, 512,
    ],
    "Premier League 26/27|21/11/2026|Coventry|Crystal Palace": [
      504, 268, 228, 719, 349, 470,
    ],
    "Premier League 26/27|21/11/2026|Tottenham|Ipswich": [
      377, 281, 342, 707, 311, 508,
    ],
    "Premier League 26/27|21/11/2026|Newcastle|Arsenal": [
      238, 239, 523, 716, 327, 498,
    ],
    "Championship 26/27|21/11/2026|Millwall|QPR": [
      449, 264, 287, 732, 378, 543,
    ],
    "Championship 26/27|21/11/2026|Norwich|Cardiff": [
      488, 264, 248, 795, 505, 561,
    ],
    "Championship 26/27|21/11/2026|Southampton|Derby": [
      707, 185, 108, 772, 476, 602,
    ],
    "Championship 26/27|21/11/2026|Bolton|Portsmouth": [
      372, 279, 349, 726, 381, 542,
    ],
    "Championship 26/27|21/11/2026|Lincoln|Wrexham": [
      396, 283, 321, 733, 370, 489,
    ],
    "Championship 26/27|21/11/2026|Middlesbrough|Bristol City": [
      611, 221, 168, 765, 471, 604,
    ],
    "Championship 26/27|21/11/2026|Sheffield United|Watford": [
      613, 237, 150, 734, 399, 553,
    ],
    "Championship 26/27|21/11/2026|Stoke|Birmingham": [
      305, 283, 412, 725, 364, 530,
    ],
    "Championship 26/27|21/11/2026|Swansea|West Brom": [
      474, 259, 267, 713, 364, 539,
    ],
    "Championship 26/27|21/11/2026|West Ham|Preston": [
      718, 186, 95, 768, 485, 663,
    ],
    "Championship 26/27|21/11/2026|Wolves|Charlton": [
      547, 266, 188, 697, 371, 556,
    ],
    "League One 26/27|21/11/2026|Blackpool|Wigan": [
      535, 213, 252, 675, 285, 606,
    ],
    "League One 26/27|21/11/2026|Reading|Bromley": [
      620, 231, 149, 717, 355, 597,
    ],
    "League One 26/27|21/11/2026|Bradford|Doncaster": [
      537, 250, 213, 666, 290, 653,
    ],
    "League One 26/27|21/11/2026|Burton|Luton": [237, 254, 509, 706, 327, 564],
    "League One 26/27|21/11/2026|Cambridge|Stockport": [
      332, 301, 367, 705, 320, 645,
    ],
    "League One 26/27|21/11/2026|Huddersfield|Leicester": [
      592, 219, 189, 752, 405, 654,
    ],
    "League One 26/27|21/11/2026|Leyton Orient|AFC Wimbledon": [
      569, 232, 200, 690, 296, 612,
    ],
    "League One 26/27|21/11/2026|Mansfield|Milton Keynes Dons": [
      392, 277, 331, 728, 353, 563,
    ],
    "League One 26/27|21/11/2026|Notts County|Stevenage": [
      393, 294, 313, 674, 282, 508,
    ],
    "League One 26/27|21/11/2026|Oxford|Wycombe": [
      493, 220, 287, 719, 321, 672,
    ],
    "League One 26/27|21/11/2026|Plymouth|Peterborough": [
      504, 250, 246, 708, 335, 632,
    ],
    "League Two 26/27|21/11/2026|Gillingham|Crewe": [
      419, 277, 305, 652, 283, 453,
    ],
    "League Two 26/27|21/11/2026|Newport County|Swindon": [
      444, 289, 266, 676, 300, 547,
    ],
    "League Two 26/27|21/11/2026|Accrington|Salford": [
      358, 230, 412, 711, 338, 502,
    ],
    "League Two 26/27|21/11/2026|Barnet|Port Vale": [
      597, 233, 171, 724, 365, 576,
    ],
    "League Two 26/27|21/11/2026|Cheltenham|Bristol Rvs": [
      401, 293, 306, 692, 327, 450,
    ],
    "League Two 26/27|21/11/2026|Chesterfield|Shrewsbury": [
      535, 256, 209, 718, 367, 460,
    ],
    "League Two 26/27|21/11/2026|Crawley Town|Fleetwood Town": [
      331, 309, 360, 663, 296, 556,
    ],
    "League Two 26/27|21/11/2026|Grimsby|Rotherham": [
      666, 197, 137, 776, 416, 622,
    ],
    "League Two 26/27|21/11/2026|Northampton|Rochdale": [
      382, 293, 325, 662, 285, 495,
    ],
    "League Two 26/27|21/11/2026|Oldham|Exeter": [381, 289, 330, 657, 277, 484],
    "League Two 26/27|21/11/2026|Tranmere|Colchester": [
      406, 298, 296, 664, 292, 502,
    ],
    "League Two 26/27|21/11/2026|York|Walsall": [468, 257, 275, 720, 367, 600],
    "National League 26/27|21/11/2026|Solihull|Altrincham": [
      349, 275, 376, 725, 348, 493,
    ],
    "National League 26/27|21/11/2026|Tamworth|Eastleigh": [
      479, 261, 260, 706, 344, 536,
    ],
    "National League 26/27|21/11/2026|Aldershot|Scunthorpe": [
      453, 270, 277, 684, 309, 532,
    ],
    "National League 26/27|21/11/2026|Barrow|Carlisle": [
      310, 276, 415, 725, 358, 552,
    ],
    "National League 26/27|21/11/2026|Halifax|Woking": [
      435, 273, 292, 693, 330, 556,
    ],
    "National League 26/27|21/11/2026|Gateshead|Hartlepool": [
      302, 242, 456, 668, 292, 456,
    ],
    "National League 26/27|21/11/2026|Kidderminster|AFC Fylde": [
      382, 280, 338, 681, 294, 440,
    ],
    "National League 26/27|21/11/2026|Sutton|Boston Utd": [
      402, 286, 312, 702, 321, 505,
    ],
    "National League 26/27|21/11/2026|Wealdstone|Hornchurch": [
      426, 247, 327, 681, 300, 539,
    ],
    "National League 26/27|21/11/2026|Worthing|Harrogate": [
      386, 285, 329, 731, 362, 565,
    ],
    "National League 26/27|21/11/2026|Yeovil|Forest Green": [
      460, 262, 278, 718, 343, 570,
    ],
    "Scottish Premiership 26/27|21/11/2026|Celtic|St Mirren": [
      859, 97, 44, 819, 554, 697,
    ],
    "Scottish Premiership 26/27|21/11/2026|Falkirk|St Johnstone": [
      440, 291, 269, 760, 400, 614,
    ],
    "Scottish Premiership 26/27|21/11/2026|Hibernian|Dundee United": [
      475, 258, 267, 757, 398, 672,
    ],
    "Scottish Premiership 26/27|21/11/2026|Kilmarnock|Aberdeen": [
      443, 266, 291, 737, 411, 613,
    ],
    "Scottish Premiership 26/27|21/11/2026|Dundee|Hearts": [
      322, 267, 411, 752, 439, 567,
    ],
    "Scottish Premiership 26/27|21/11/2026|Motherwell|Rangers": [
      226, 224, 550, 784, 471, 610,
    ],
    "La Liga 26/27|21/11/2026|Alaves|La Coruna": [381, 295, 324, 681, 333, 496],
    "La Liga 26/27|21/11/2026|Vallecano|Valencia": [
      469, 271, 260, 687, 337, 535,
    ],
    "La Liga 26/27|21/11/2026|Sevilla|Betis": [397, 219, 384, 711, 336, 442],
    "La Liga 26/27|21/11/2026|Real Madrid|Celta": [783, 146, 71, 775, 441, 465],
    "La Liga 2 26/27|21/11/2026|Sabadell|Granada": [
      380, 288, 332, 676, 324, 400,
    ],
    "La Liga 2 26/27|21/11/2026|Sociedad B|Cadiz": [
      428, 285, 287, 681, 349, 480,
    ],
    "La Liga 2 26/27|21/11/2026|Castellon|Eldense": [
      702, 197, 100, 755, 430, 491,
    ],
    "La Liga 2 26/27|21/11/2026|Tenerife|Mallorca": [
      332, 297, 372, 667, 309, 423,
    ],
    "Bundesliga 26/27|21/11/2026|Union Berlin|RB Leipzig": [
      205, 197, 598, 750, 390, 525,
    ],
    "Bundesliga 26/27|21/11/2026|Leverkusen|Paderborn": [
      547, 240, 213, 773, 432, 559,
    ],
    "Bundesliga 26/27|21/11/2026|M'gladbach|Dortmund": [
      222, 219, 560, 756, 420, 502,
    ],
    "Bundesliga 26/27|21/11/2026|Ein Frankfurt|Hoffenheim": [
      435, 250, 315, 773, 448, 604,
    ],
    "Bundesliga 26/27|21/11/2026|Elversberg|Freiburg": [
      332, 280, 388, 741, 407, 500,
    ],
    "Bundesliga 26/27|21/11/2026|Schalke 04|Stuttgart": [
      332, 265, 403, 745, 393, 552,
    ],
    "Bundesliga 2 26/27|21/11/2026|Nurnberg|Braunschweig": [
      622, 214, 164, 752, 416, 590,
    ],
    "Bundesliga 2 26/27|21/11/2026|Hannover|Greuther Furth": [
      530, 230, 241, 738, 395, 650,
    ],
    "Bundesliga 2 26/27|21/11/2026|Wolfsburg|Holstein Kiel": [
      529, 257, 213, 751, 419, 696,
    ],
    "Bundesliga 2 26/27|21/11/2026|St Pauli|Bochum": [
      373, 285, 342, 692, 328, 548,
    ],
    "Serie A 26/27|21/11/2026|Como|Cagliari": [614, 226, 160, 751, 422, 526],
    "Serie A 26/27|21/11/2026|Lazio|Lecce": [646, 220, 134, 746, 410, 449],
    "Serie A 26/27|21/11/2026|Parma|Roma": [138, 177, 685, 745, 417, 491],
    "Serie A 26/27|21/11/2026|Napoli|Torino": [677, 184, 139, 746, 410, 496],
    "Serie B 26/27|21/11/2026|Ascoli|Vicenza": [569, 276, 155, 684, 319, 511],
    "Serie B 26/27|21/11/2026|Carrarese|Virtus Entella": [
      427, 307, 266, 652, 280, 444,
    ],
    "Serie B 26/27|21/11/2026|Modena|Juve Stabia": [
      524, 271, 206, 704, 313, 471,
    ],
    "Serie B 26/27|21/11/2026|Sampdoria|Benevento": [
      353, 322, 326, 677, 299, 507,
    ],
    "Serie B 26/27|21/11/2026|Sudtirol|Cremonese": [
      389, 295, 316, 664, 285, 410,
    ],
    "Serie B 26/27|21/11/2026|Catanzaro|Palermo": [
      249, 236, 515, 743, 400, 544,
    ],
    "Serie B 26/27|21/11/2026|Empoli|Pisa": [395, 246, 358, 686, 298, 527],
    "Ligue 1 26/27|21/11/2026|Nice|Paris SG": [169, 226, 605, 755, 402, 445],
    "Ligue 1 26/27|21/11/2026|Monaco|Auxerre": [579, 227, 194, 733, 380, 522],
    "Ligue 1 26/27|21/11/2026|Lille|Lyon": [387, 300, 314, 703, 319, 448],
    "Ligue 1 26/27|21/11/2026|Lens|Toulouse": [475, 259, 266, 731, 374, 471],
    "Ligue 1 26/27|21/11/2026|Strasbourg|Brest": [361, 273, 366, 742, 388, 440],
    "Ligue 2 26/27|21/11/2026|Laval|Montpellier": [
      245, 262, 494, 669, 303, 462,
    ],
    "Ligue 2 26/27|21/11/2026|Reims|St Etienne": [411, 277, 312, 722, 351, 422],
    "Eredivisie 26/27|21/11/2026|Nijmegen|PSV Eindhoven": [
      195, 151, 655, 834, 588, 556,
    ],
    "Eredivisie 26/27|21/11/2026|Utrecht|Cambuur": [
      533, 231, 236, 771, 481, 553,
    ],
    "Eredivisie 26/27|21/11/2026|Feyenoord|Excelsior": [
      815, 122, 63, 810, 528, 535,
    ],
    "Eredivisie 26/27|21/11/2026|Groningen|Heerenveen": [
      370, 259, 371, 794, 506, 552,
    ],
    "Eredivisie 26/27|21/11/2026|Telstar|Zwolle": [
      462, 271, 266, 767, 462, 568,
    ],
    "Belgium First Division A 26/27|21/11/2026|Charleroi|St Truiden": [
      473, 286, 241, 745, 392, 566,
    ],
    "Belgium First Division A 26/27|21/11/2026|Genk|RAAL La Louviere": [
      632, 214, 154, 737, 380, 534,
    ],
    "Belgium First Division A 26/27|21/11/2026|Mechelen|Club Brugge": [
      127, 184, 689, 774, 435, 575,
    ],
    "Belgium First Division A 26/27|21/11/2026|Waregem|Antwerp": [
      462, 256, 283, 717, 362, 527,
    ],
    "Super Lig 26/27|21/11/2026|Genclerbirligi|Gaziantep": [
      433, 274, 293, 692, 345, 480,
    ],
    "Super Lig 26/27|21/11/2026|Amedspor|Rizespor": [
      536, 255, 209, 743, 444, 492,
    ],
    "Super Lig 26/27|21/11/2026|Galatasaray|Samsunspor": [
      797, 140, 64, 805, 531, 589,
    ],
    "Super Lig 26/27|21/11/2026|Kocaelispor|Fenerbahce": [
      230, 248, 522, 739, 407, 479,
    ],
    "Super League Greece 26/27|21/11/2026|Kalamata|AEK": [
      181, 235, 584, 705, 351, 434,
    ],
    "Premier League 26/27|22/11/2026|Hull|Brighton": [
      250, 241, 510, 722, 333, 554,
    ],
    "Premier League 26/27|22/11/2026|Liverpool|Man United": [
      521, 235, 244, 733, 359, 529,
    ],
    "Championship 26/27|22/11/2026|Burnley|Blackburn": [
      442, 226, 332, 719, 339, 545,
    ],
    "La Liga 26/27|22/11/2026|Barcelona|Villarreal": [
      728, 176, 96, 813, 511, 595,
    ],
    "La Liga 26/27|22/11/2026|Santander|Sociedad": [
      390, 249, 361, 775, 482, 641,
    ],
    "La Liga 26/27|22/11/2026|Osasuna|Malaga": [431, 271, 298, 694, 357, 491],
    "La Liga 26/27|22/11/2026|Getafe|Ath Madrid": [
      219, 211, 571, 676, 297, 422,
    ],
    "La Liga 2 26/27|22/11/2026|Cordoba|Oviedo": [462, 270, 269, 731, 420, 611],
    "La Liga 2 26/27|22/11/2026|Sp Gijon|Las Palmas": [
      418, 288, 294, 688, 357, 469,
    ],
    "La Liga 2 26/27|22/11/2026|Celta B|Valladolid": [
      434, 272, 294, 713, 371, 488,
    ],
    "La Liga 2 26/27|22/11/2026|Girona|Eibar": [400, 306, 294, 688, 346, 409],
    "La Liga 2 26/27|22/11/2026|Burgos|Albacete": [
      569, 244, 187, 701, 375, 491,
    ],
    "Bundesliga 26/27|22/11/2026|Augsburg|Mainz": [
      437, 254, 309, 760, 414, 570,
    ],
    "Bundesliga 26/27|22/11/2026|Werder Bremen|Hamburg": [
      523, 252, 225, 719, 357, 532,
    ],
    "Bundesliga 2 26/27|22/11/2026|Kaiserslautern|Dresden": [
      495, 264, 241, 726, 370, 594,
    ],
    "Bundesliga 2 26/27|22/11/2026|Cottbus|Hertha": [
      299, 248, 453, 753, 399, 618,
    ],
    "Bundesliga 2 26/27|22/11/2026|Karlsruhe|Osnabruck": [
      420, 281, 299, 735, 372, 575,
    ],
    "Serie A 26/27|22/11/2026|Juventus|Venezia": [564, 246, 190, 744, 419, 580],
    "Serie A 26/27|22/11/2026|Bologna|Udinese": [582, 234, 183, 742, 423, 506],
    "Serie A 26/27|22/11/2026|Sassuolo|Genoa": [352, 285, 362, 709, 355, 452],
    "Serie A 26/27|22/11/2026|Milan|Frosinone": [445, 259, 296, 786, 449, 528],
    "Serie A 26/27|22/11/2026|Atalanta|Inter": [143, 159, 698, 787, 496, 474],
    "Serie B 26/27|22/11/2026|Avellino|Mantova": [422, 299, 279, 697, 317, 437],
    "Serie B 26/27|22/11/2026|Arezzo|Padova": [422, 283, 295, 681, 311, 518],
    "Ligue 1 26/27|22/11/2026|Paris FC|Angers": [644, 213, 143, 712, 350, 448],
    "Ligue 1 26/27|22/11/2026|Lorient|Rennes": [405, 280, 315, 733, 374, 506],
    "Ligue 1 26/27|22/11/2026|Marseille|Le Mans": [
      472, 298, 230, 752, 419, 465,
    ],
    "Eredivisie 26/27|22/11/2026|Twente|Willem II": [
      845, 110, 45, 804, 567, 633,
    ],
    "Eredivisie 26/27|22/11/2026|Ajax|Den Haag": [801, 127, 72, 821, 564, 553],
    "Eredivisie 26/27|22/11/2026|Sparta Rotterdam|AZ Alkmaar": [
      264, 249, 487, 771, 495, 612,
    ],
    "Eredivisie 26/27|22/11/2026|Go Ahead Eagles|For Sittard": [
      501, 240, 259, 761, 455, 592,
    ],
    "Belgium First Division A 26/27|22/11/2026|Beveren|Gent": [
      286, 226, 489, 708, 327, 474,
    ],
    "Belgium First Division A 26/27|22/11/2026|Kortrijk|St. Gilloise": [
      119, 150, 731, 752, 401, 474,
    ],
    "Belgium First Division A 26/27|22/11/2026|Anderlecht|Oud-Heverlee Leuven":
      [580, 217, 204, 728, 377, 629],
    "Belgium First Division A 26/27|22/11/2026|Lommel SK|Standard": [
      389, 289, 321, 712, 359, 607,
    ],
    "Super Lig 26/27|22/11/2026|Erzurumspor|Goztep": [
      317, 268, 415, 726, 372, 442,
    ],
    "Super Lig 26/27|22/11/2026|Konyaspor|Besiktas": [
      211, 252, 537, 720, 343, 467,
    ],
    "Super Lig 26/27|22/11/2026|Kasimpasa|Alanyaspor": [
      565, 249, 186, 710, 372, 460,
    ],
    "Super Lig 26/27|22/11/2026|Trabzonspor|Eyupspor": [
      808, 138, 54, 788, 473, 517,
    ],
    "Super League Greece 26/27|22/11/2026|Levadeiakos|Atromitos": [
      418, 287, 295, 688, 299, 417,
    ],
    "Super League Greece 26/27|22/11/2026|Panetolikos|Volos NFC": [
      419, 286, 296, 654, 279, 399,
    ],
    "Super League Greece 26/27|22/11/2026|Panathinaikos|OFI Crete": [
      676, 197, 127, 738, 375, 490,
    ],
    "Super League Greece 26/27|22/11/2026|Olympiakos|Iraklis": [
      680, 201, 119, 720, 363, 439,
    ],
    "Super League Greece 26/27|22/11/2026|PAOK|Kifisia": [
      635, 199, 166, 735, 392, 475,
    ],
    "Premier League 26/27|23/11/2026|Brentford|Everton": [
      437, 275, 287, 697, 321, 492,
    ],
    "La Liga 26/27|23/11/2026|Levante|Elche": [459, 260, 281, 713, 378, 429],
    "La Liga 2 26/27|23/11/2026|Ceuta|Almeria": [203, 213, 584, 734, 401, 520],
    "Serie A 26/27|23/11/2026|Monza|Fiorentina": [436, 265, 299, 748, 407, 442],
    "Ligue 2 26/27|23/11/2026|Sochaux|Dunkerque": [
      377, 285, 338, 667, 301, 467,
    ],
    "Ligue 2 26/27|23/11/2026|Nantes|Grenoble": [453, 293, 254, 663, 294, 485],
    "Super Lig 26/27|23/11/2026|Buyuksehyr|Corum": [
      480, 272, 248, 747, 420, 484,
    ],
    "Super League Greece 26/27|23/11/2026|Asteras Tripolis|Aris": [
      331, 280, 388, 682, 299, 408,
    ],
    "Championship 26/27|24/11/2026|Bristol City|Wrexham": [
      356, 282, 362, 713, 344, 530,
    ],
    "Championship 26/27|24/11/2026|Cardiff|Preston": [
      619, 212, 169, 778, 504, 667,
    ],
    "Championship 26/27|24/11/2026|Charlton|Lincoln": [
      349, 283, 369, 689, 346, 531,
    ],
    "Championship 26/27|24/11/2026|Middlesbrough|Swansea": [
      630, 214, 155, 755, 436, 576,
    ],
    "Championship 26/27|24/11/2026|Norwich|QPR": [448, 286, 266, 758, 396, 503],
    "Championship 26/27|24/11/2026|Portsmouth|West Ham": [
      289, 310, 401, 725, 364, 584,
    ],
    "Championship 26/27|24/11/2026|Sheffield United|Southampton": [
      285, 270, 444, 749, 391, 538,
    ],
    "Championship 26/27|24/11/2026|Wolves|Derby": [
      608, 249, 143, 724, 379, 578,
    ],
    "League One 26/27|24/11/2026|Stevenage|Sheffield Weds": [
      447, 282, 270, 682, 304, 583,
    ],
    "League One 26/27|24/11/2026|Blackpool|Leicester": [
      366, 265, 369, 714, 337, 672,
    ],
    "League One 26/27|24/11/2026|Bradford|Barnsley": [
      549, 231, 220, 680, 291, 670,
    ],
    "League One 26/27|24/11/2026|Bromley|Wycombe": [
      323, 260, 417, 712, 332, 654,
    ],
    "League Two 26/27|24/11/2026|Crawley Town|Barnet": [
      213, 229, 559, 725, 352, 561,
    ],
    "League Two 26/27|24/11/2026|Port Vale|Northampton": [
      462, 286, 252, 671, 287, 501,
    ],
    "National League 26/27|24/11/2026|AFC Fylde|Halifax": [
      371, 293, 335, 706, 348, 505,
    ],
    "National League 26/27|24/11/2026|Altrincham|Wealdstone": [
      453, 271, 276, 713, 335, 500,
    ],
    "National League 26/27|24/11/2026|Boston Utd|Barrow": [
      339, 281, 380, 698, 325, 596,
    ],
    "National League 26/27|24/11/2026|Carlisle|Tamworth": [
      658, 216, 126, 770, 421, 591,
    ],
    "National League 26/27|24/11/2026|Eastleigh|Yeovil": [
      336, 275, 389, 688, 317, 539,
    ],
    "National League 26/27|24/11/2026|Forest Green|Southend": [
      324, 270, 406, 745, 396, 588,
    ],
    "National League 26/27|24/11/2026|Hornchurch|Sutton": [
      396, 255, 350, 668, 279, 472,
    ],
    "National League 26/27|24/11/2026|Scunthorpe|Gateshead": [
      577, 237, 186, 677, 317, 515,
    ],
    "National League 26/27|24/11/2026|Woking|Worthing": [
      360, 289, 351, 711, 335, 578,
    ],
    "Scottish Premiership 26/27|24/11/2026|Hibernian|Dundee": [
      558, 233, 208, 749, 415, 610,
    ],
    "Scottish Premiership 26/27|24/11/2026|Rangers|Aberdeen": [
      817, 122, 61, 810, 541, 701,
    ],
    "Serie B 26/27|24/11/2026|Juve Stabia|Catanzaro": [
      479, 290, 230, 705, 331, 538,
    ],
    "Serie B 26/27|24/11/2026|Benevento|Empoli": [501, 282, 216, 683, 318, 539],
    "Serie B 26/27|24/11/2026|Cesena|Ascoli": [341, 308, 352, 677, 293, 500],
    "Serie B 26/27|24/11/2026|Vicenza|Carrarese": [
      334, 313, 353, 669, 302, 523,
    ],
    "Serie B 26/27|24/11/2026|Palermo|Sudtirol": [593, 228, 179, 725, 387, 477],
    "Serie B 26/27|24/11/2026|Virtus Entella|Verona": [
      375, 291, 334, 665, 291, 415,
    ],
    "Championship 26/27|25/11/2026|Bolton|West Brom": [
      319, 277, 404, 733, 394, 602,
    ],
    "Championship 26/27|25/11/2026|Burnley|Birmingham": [
      267, 246, 487, 749, 384, 494,
    ],
    "Championship 26/27|25/11/2026|Watford|Blackburn": [
      327, 300, 373, 674, 319, 555,
    ],
    "Championship 26/27|25/11/2026|Stoke|Millwall": [
      330, 333, 337, 704, 348, 577,
    ],
    "National League 26/27|25/11/2026|Boreham Wood|Aldershot": [
      730, 185, 86, 786, 433, 577,
    ],
    "National League 26/27|25/11/2026|Harrogate|Kidderminster": [
      478, 286, 236, 684, 305, 485,
    ],
    "National League 26/27|25/11/2026|Hartlepool|Solihull": [
      478, 268, 254, 691, 329, 519,
    ],
    "Serie B 26/27|25/11/2026|Cremonese|Avellino": [
      351, 318, 331, 688, 311, 428,
    ],
    "Serie B 26/27|25/11/2026|Mantova|Arezzo": [501, 276, 222, 696, 332, 454],
    "Serie B 26/27|25/11/2026|Padova|Sampdoria": [399, 310, 291, 678, 299, 504],
    "Serie B 26/27|25/11/2026|Pisa|Modena": [340, 289, 371, 703, 329, 503],
    "League One 26/27|26/11/2026|Doncaster|Huddersfield": [
      231, 211, 557, 709, 316, 555,
    ],
    "Premier League 26/27|27/11/2026|Nott'm Forest|Chelsea": [
      412, 275, 313, 715, 328, 533,
    ],
    "Championship 26/27|27/11/2026|Southampton|Middlesbrough": [
      411, 282, 307, 751, 392, 579,
    ],
    "National League 26/27|27/11/2026|Scunthorpe|Wealdstone": [
      401, 264, 335, 685, 307, 506,
    ],
    "La Liga 26/27|27/11/2026|Levante|Santander": [
      453, 258, 290, 750, 476, 568,
    ],
    "La Liga 2 26/27|27/11/2026|Leganes|Sabadell": [
      355, 310, 335, 668, 317, 451,
    ],
    "Bundesliga 26/27|27/11/2026|Werder Bremen|M'gladbach": [
      511, 299, 191, 727, 383, 548,
    ],
    "Bundesliga 2 26/27|27/11/2026|Heidenheim|Nurnberg": [
      422, 245, 333, 758, 413, 640,
    ],
    "Bundesliga 2 26/27|27/11/2026|Bochum|Darmstadt": [
      478, 266, 256, 703, 340, 571,
    ],
    "Serie A 26/27|27/11/2026|Venezia|Bologna": [324, 255, 422, 733, 393, 460],
    "Ligue 1 26/27|27/11/2026|Brest|Paris FC": [353, 278, 369, 728, 359, 430],
    "Eredivisie 26/27|27/11/2026|Groningen|Willem II": [
      769, 146, 85, 780, 489, 568,
    ],
    "Primeira Liga 26/27|27/11/2026|Maritimo|Nacional": [
      394, 276, 329, 660, 285, 479,
    ],
    "Belgium First Division A 26/27|27/11/2026|Oud-Heverlee Leuven|Kortrijk": [
      504, 272, 224, 703, 335, 579,
    ],
    "Super Lig 26/27|27/11/2026|Alanyaspor|Konyaspor": [
      457, 257, 287, 684, 336, 407,
    ],
    "Super Lig 26/27|27/11/2026|Rizespor|Kasimpasa": [
      393, 268, 339, 725, 368, 502,
    ],
    "Premier League 26/27|28/11/2026|Leeds|Coventry": [
      521, 255, 224, 707, 316, 436,
    ],
    "Premier League 26/27|28/11/2026|Man United|Brentford": [
      397, 255, 348, 726, 368, 547,
    ],
    "Premier League 26/27|28/11/2026|Ipswich|Aston Villa": [
      407, 262, 331, 733, 365, 471,
    ],
    "Championship 26/27|28/11/2026|Blackburn|Charlton": [
      432, 297, 271, 691, 354, 562,
    ],
    "Championship 26/27|28/11/2026|Lincoln|Wolves": [
      324, 270, 406, 722, 362, 530,
    ],
    "Championship 26/27|28/11/2026|Preston|Norwich": [
      247, 256, 497, 751, 397, 559,
    ],
    "Championship 26/27|28/11/2026|Birmingham|Bolton": [
      610, 232, 158, 768, 451, 583,
    ],
    "Championship 26/27|28/11/2026|Derby|Watford": [
      374, 296, 330, 688, 332, 537,
    ],
    "Championship 26/27|28/11/2026|Millwall|Burnley": [
      592, 216, 192, 749, 420, 572,
    ],
    "Championship 26/27|28/11/2026|QPR|Sheffield United": [
      417, 272, 311, 737, 382, 533,
    ],
    "Championship 26/27|28/11/2026|West Brom|Bristol City": [
      556, 274, 171, 734, 394, 591,
    ],
    "Championship 26/27|28/11/2026|West Ham|Stoke": [
      586, 225, 189, 737, 398, 614,
    ],
    "Championship 26/27|28/11/2026|Wrexham|Portsmouth": [
      455, 278, 267, 708, 357, 509,
    ],
    "League One 26/27|28/11/2026|Milton Keynes Dons|Notts County": [
      478, 278, 244, 724, 357, 549,
    ],
    "League One 26/27|28/11/2026|Peterborough|Cambridge": [
      384, 252, 365, 661, 278, 605,
    ],
    "League One 26/27|28/11/2026|AFC Wimbledon|Barnsley": [
      407, 279, 313, 680, 302, 664,
    ],
    "League One 26/27|28/11/2026|Bromley|Burton": [
      376, 288, 336, 673, 303, 534,
    ],
    "League One 26/27|28/11/2026|Leicester|Mansfield": [
      406, 276, 318, 716, 337, 624,
    ],
    "League One 26/27|28/11/2026|Luton|Oxford": [454, 269, 276, 731, 378, 657],
    "League One 26/27|28/11/2026|Sheffield Weds|Reading": [
      319, 289, 391, 703, 320, 634,
    ],
    "League One 26/27|28/11/2026|Stevenage|Blackpool": [
      502, 273, 225, 673, 295, 631,
    ],
    "League One 26/27|28/11/2026|Stockport|Leyton Orient": [
      568, 229, 202, 750, 397, 637,
    ],
    "League One 26/27|28/11/2026|Wigan|Plymouth": [
      304, 293, 403, 683, 309, 616,
    ],
    "League One 26/27|28/11/2026|Wycombe|Bradford": [
      315, 292, 393, 677, 296, 638,
    ],
    "League Two 26/27|28/11/2026|Bristol Rvs|Tranmere": [
      425, 288, 286, 680, 305, 470,
    ],
    "League Two 26/27|28/11/2026|Exeter|Crawley Town": [
      536, 269, 195, 673, 311, 488,
    ],
    "League Two 26/27|28/11/2026|Colchester|York": [
      296, 280, 423, 691, 311, 497,
    ],
    "League Two 26/27|28/11/2026|Crewe|Grimsby": [338, 275, 386, 718, 341, 581],
    "League Two 26/27|28/11/2026|Fleetwood Town|Accrington": [
      464, 231, 304, 680, 299, 528,
    ],
    "League Two 26/27|28/11/2026|Port Vale|Newport County": [
      408, 279, 313, 682, 293, 473,
    ],
    "League Two 26/27|28/11/2026|Rochdale|Barnet": [
      248, 247, 505, 733, 362, 564,
    ],
    "League Two 26/27|28/11/2026|Rotherham|Oldham": [
      358, 294, 349, 678, 310, 462,
    ],
    "League Two 26/27|28/11/2026|Salford|Gillingham": [
      577, 246, 178, 712, 361, 526,
    ],
    "League Two 26/27|28/11/2026|Shrewsbury|Cheltenham": [
      437, 282, 281, 690, 322, 485,
    ],
    "League Two 26/27|28/11/2026|Swindon|Chesterfield": [
      316, 272, 411, 696, 325, 564,
    ],
    "League Two 26/27|28/11/2026|Walsall|Northampton": [
      544, 250, 207, 684, 322, 563,
    ],
    "National League 26/27|28/11/2026|AFC Fylde|Aldershot": [
      493, 272, 235, 705, 352, 548,
    ],
    "National League 26/27|28/11/2026|Woking|Barrow": [
      413, 268, 319, 702, 350, 565,
    ],
    "National League 26/27|28/11/2026|Altrincham|Worthing": [
      376, 285, 339, 706, 332, 548,
    ],
    "National League 26/27|28/11/2026|Boreham Wood|Gateshead": [
      840, 118, 42, 796, 472, 543,
    ],
    "National League 26/27|28/11/2026|Boston Utd|Kidderminster": [
      354, 314, 332, 676, 293, 550,
    ],
    "National League 26/27|28/11/2026|Carlisle|Sutton": [
      591, 235, 174, 739, 378, 474,
    ],
    "National League 26/27|28/11/2026|Eastleigh|Halifax": [
      238, 257, 505, 691, 332, 517,
    ],
    "National League 26/27|28/11/2026|Forest Green|Tamworth": [
      490, 256, 254, 732, 362, 592,
    ],
    "National League 26/27|28/11/2026|Hornchurch|Solihull": [
      455, 276, 270, 687, 321, 509,
    ],
    "National League 26/27|28/11/2026|Hartlepool|Southend": [
      284, 283, 432, 706, 341, 538,
    ],
    "Scottish Premiership 26/27|28/11/2026|Aberdeen|Dundee": [
      453, 274, 273, 714, 352, 589,
    ],
    "Scottish Premiership 26/27|28/11/2026|Dundee United|St Johnstone": [
      458, 276, 266, 751, 392, 663,
    ],
    "Scottish Premiership 26/27|28/11/2026|Rangers|Falkirk": [
      670, 189, 141, 838, 532, 668,
    ],
    "Scottish Premiership 26/27|28/11/2026|St Mirren|Kilmarnock": [
      394, 291, 316, 734, 388, 598,
    ],
    "Scottish Premiership 26/27|28/11/2026|Motherwell|Hibernian": [
      430, 281, 290, 751, 406, 600,
    ],
    "La Liga 26/27|28/11/2026|Betis|Vallecano": [555, 244, 201, 728, 392, 605],
    "La Liga 26/27|28/11/2026|Malaga|Ath Bilbao": [
      332, 273, 395, 683, 316, 497,
    ],
    "La Liga 26/27|28/11/2026|Elche|Ath Madrid": [256, 264, 480, 719, 381, 425],
    "La Liga 26/27|28/11/2026|Real Madrid|Alaves": [
      788, 141, 71, 790, 491, 525,
    ],
    "La Liga 2 26/27|28/11/2026|Las Palmas|Andorra": [
      543, 246, 211, 727, 395, 435,
    ],
    "La Liga 2 26/27|28/11/2026|Albacete|Tenerife": [
      374, 306, 320, 683, 335, 487,
    ],
    "La Liga 2 26/27|28/11/2026|Eldense|Girona": [309, 285, 406, 674, 322, 408],
    "La Liga 2 26/27|28/11/2026|Eibar|Burgos": [468, 281, 251, 671, 308, 421],
    "La Liga 2 26/27|28/11/2026|Valladolid|Sociedad B": [
      492, 289, 219, 714, 389, 505,
    ],
    "Bundesliga 26/27|28/11/2026|FC Koln|Elversberg": [
      425, 248, 326, 723, 362, 582,
    ],
    "Bundesliga 26/27|28/11/2026|Mainz|Union Berlin": [
      557, 239, 203, 745, 393, 553,
    ],
    "Bundesliga 26/27|28/11/2026|Hamburg|Bayern Munich": [
      104, 132, 764, 804, 479, 605,
    ],
    "Bundesliga 26/27|28/11/2026|Paderborn|Schalke 04": [
      358, 296, 347, 713, 341, 476,
    ],
    "Bundesliga 26/27|28/11/2026|Stuttgart|Ein Frankfurt": [
      517, 253, 230, 792, 482, 620,
    ],
    "Bundesliga 2 26/27|28/11/2026|Hertha|Karlsruhe": [
      676, 207, 118, 764, 437, 595,
    ],
    "Bundesliga 2 26/27|28/11/2026|Holstein Kiel|Kaiserslautern": [
      357, 272, 371, 708, 343, 584,
    ],
    "Bundesliga 2 26/27|28/11/2026|Dresden|St Pauli": [
      402, 287, 312, 718, 359, 565,
    ],
    "Bundesliga 2 26/27|28/11/2026|Osnabruck|Hannover": [
      384, 261, 355, 713, 356, 610,
    ],
    "Serie A 26/27|28/11/2026|Frosinone|Parma": [639, 193, 167, 761, 458, 627],
    "Serie A 26/27|28/11/2026|Torino|Lazio": [258, 260, 483, 711, 354, 448],
    "Serie A 26/27|28/11/2026|Inter|Genoa": [830, 110, 60, 805, 518, 535],
    "Serie B 26/27|28/11/2026|Ascoli|Virtus Entella": [
      497, 283, 220, 671, 296, 440,
    ],
    "Serie B 26/27|28/11/2026|Carrarese|Juve Stabia": [
      436, 305, 259, 661, 284, 521,
    ],
    "Serie B 26/27|28/11/2026|Empoli|Verona": [317, 295, 387, 673, 303, 533],
    "Serie B 26/27|28/11/2026|Vicenza|Cesena": [340, 281, 379, 695, 320, 528],
    "Serie B 26/27|28/11/2026|Palermo|Benevento": [
      554, 235, 211, 742, 396, 539,
    ],
    "Ligue 1 26/27|28/11/2026|Angers|Lens": [185, 233, 582, 702, 330, 534],
    "Ligue 1 26/27|28/11/2026|Le Havre|Strasbourg": [
      338, 262, 400, 704, 343, 418,
    ],
    "Ligue 1 26/27|28/11/2026|Le Mans|Lille": [351, 272, 377, 701, 324, 425],
    "Ligue 1 26/27|28/11/2026|Nice|Troyes": [445, 278, 277, 714, 331, 425],
    "Ligue 1 26/27|28/11/2026|Paris SG|Lorient": [654, 202, 144, 759, 419, 455],
    "Eredivisie 26/27|28/11/2026|Excelsior|Telstar": [
      446, 264, 290, 750, 419, 520,
    ],
    "Eredivisie 26/27|28/11/2026|PSV Eindhoven|Go Ahead Eagles": [
      824, 126, 51, 844, 616, 623,
    ],
    "Eredivisie 26/27|28/11/2026|Cambuur|Sparta Rotterdam": [
      388, 291, 321, 774, 501, 563,
    ],
    "Primeira Liga 26/27|28/11/2026|Arouca|Rio Ave": [
      616, 231, 153, 692, 321, 461,
    ],
    "Primeira Liga 26/27|28/11/2026|Moreirense|Santa Clara": [
      335, 277, 388, 658, 265, 403,
    ],
    "Primeira Liga 26/27|28/11/2026|Academico Viseu|Alverca": [
      419, 284, 297, 689, 315, 448,
    ],
    "Primeira Liga 26/27|28/11/2026|Guimaraes|Estrela": [
      486, 271, 242, 670, 301, 460,
    ],
    "Belgium First Division A 26/27|28/11/2026|Westerlo|RAAL La Louviere": [
      521, 250, 229, 725, 357, 476,
    ],
    "Belgium First Division A 26/27|28/11/2026|Cercle Brugge|Mechelen": [
      483, 260, 257, 735, 360, 584,
    ],
    "Belgium First Division A 26/27|28/11/2026|Lommel SK|Waregem": [
      398, 311, 291, 702, 343, 561,
    ],
    "Belgium First Division A 26/27|28/11/2026|Charleroi|Beveren": [
      598, 242, 160, 731, 382, 568,
    ],
    "Super Lig 26/27|28/11/2026|Samsunspor|Genclerbirligi": [
      463, 251, 286, 718, 368, 524,
    ],
    "Super Lig 26/27|28/11/2026|Gaziantep|Amedspor": [
      240, 230, 530, 711, 355, 443,
    ],
    "Super League Greece 26/27|28/11/2026|Volos NFC|Asteras Tripolis": [
      349, 298, 353, 647, 269, 399,
    ],
    "Super League Greece 26/27|28/11/2026|Iraklis|Panetolikos": [
      475, 280, 245, 655, 283, 373,
    ],
    "Super League Greece 26/27|28/11/2026|Kifisia|Kalamata": [
      425, 278, 297, 665, 293, 427,
    ],
    "Premier League 26/27|29/11/2026|Everton|Liverpool": [
      332, 215, 453, 710, 308, 511,
    ],
    "Premier League 26/27|29/11/2026|Brighton|Newcastle": [
      640, 216, 144, 749, 401, 546,
    ],
    "Premier League 26/27|29/11/2026|Crystal Palace|Hull": [
      331, 270, 399, 709, 332, 549,
    ],
    "Premier League 26/27|29/11/2026|Fulham|Bournemouth": [
      326, 278, 396, 710, 317, 538,
    ],
    "Premier League 26/27|29/11/2026|Sunderland|Tottenham": [
      407, 278, 315, 688, 308, 484,
    ],
    "Premier League 26/27|29/11/2026|Arsenal|Man City": [
      384, 307, 309, 720, 337, 501,
    ],
    "Championship 26/27|29/11/2026|Swansea|Cardiff": [
      476, 259, 265, 759, 485, 557,
    ],
    "Scottish Premiership 26/27|29/11/2026|Hearts|Celtic": [
      294, 273, 433, 791, 495, 586,
    ],
    "La Liga 26/27|29/11/2026|Valencia|Osasuna": [452, 290, 258, 686, 341, 440],
    "La Liga 26/27|29/11/2026|La Coruna|Barcelona": [
      140, 179, 681, 765, 454, 539,
    ],
    "La Liga 26/27|29/11/2026|Celta|Villarreal": [368, 282, 350, 713, 356, 451],
    "La Liga 26/27|29/11/2026|Sociedad|Sevilla": [470, 271, 259, 743, 421, 509],
    "La Liga 2 26/27|29/11/2026|Granada|Ceuta": [655, 222, 122, 721, 374, 489],
    "La Liga 2 26/27|29/11/2026|Mallorca|Castellon": [
      327, 288, 385, 691, 322, 465,
    ],
    "La Liga 2 26/27|29/11/2026|Cadiz|Cordoba": [390, 276, 334, 724, 398, 537],
    "La Liga 2 26/27|29/11/2026|Almeria|Sp Gijon": [
      627, 217, 156, 735, 418, 492,
    ],
    "Bundesliga 26/27|29/11/2026|Freiburg|RB Leipzig": [
      317, 271, 412, 752, 407, 477,
    ],
    "Bundesliga 26/27|29/11/2026|Hoffenheim|Augsburg": [
      460, 258, 283, 771, 445, 603,
    ],
    "Bundesliga 26/27|29/11/2026|Dortmund|Leverkusen": [
      477, 262, 260, 765, 418, 528,
    ],
    "Bundesliga 2 26/27|29/11/2026|Magdeburg|Cottbus": [
      525, 268, 207, 762, 411, 625,
    ],
    "Bundesliga 2 26/27|29/11/2026|Braunschweig|Wolfsburg": [
      357, 217, 426, 746, 369, 667,
    ],
    "Bundesliga 2 26/27|29/11/2026|Greuther Furth|Bielefeld": [
      375, 270, 356, 708, 343, 579,
    ],
    "Serie A 26/27|29/11/2026|Udinese|Fiorentina": [
      389, 259, 352, 723, 385, 512,
    ],
    "Serie A 26/27|29/11/2026|Sassuolo|Napoli": [183, 215, 602, 746, 430, 522],
    "Serie A 26/27|29/11/2026|Roma|Monza": [728, 181, 91, 809, 551, 525],
    "Serie A 26/27|29/11/2026|Como|Juventus": [438, 290, 271, 732, 382, 483],
    "Serie B 26/27|29/11/2026|Modena|Padova": [603, 238, 159, 715, 350, 494],
    "Serie B 26/27|29/11/2026|Sudtirol|Mantova": [353, 305, 342, 684, 313, 436],
    "Serie B 26/27|29/11/2026|Sampdoria|Cremonese": [
      363, 325, 312, 679, 304, 433,
    ],
    "Serie B 26/27|29/11/2026|Arezzo|Pisa": [344, 290, 366, 684, 317, 502],
    "Ligue 1 26/27|29/11/2026|Auxerre|Marseille": [
      300, 250, 451, 734, 379, 445,
    ],
    "Ligue 1 26/27|29/11/2026|Toulouse|Rennes": [428, 273, 299, 747, 393, 528],
    "Ligue 1 26/27|29/11/2026|Lyon|Monaco": [468, 278, 255, 724, 359, 486],
    "Eredivisie 26/27|29/11/2026|Den Haag|Utrecht": [
      277, 263, 460, 755, 436, 522,
    ],
    "Eredivisie 26/27|29/11/2026|Feyenoord|Ajax": [
      433, 254, 313, 802, 543, 532,
    ],
    "Eredivisie 26/27|29/11/2026|For Sittard|Heerenveen": [
      360, 255, 385, 762, 445, 550,
    ],
    "Eredivisie 26/27|29/11/2026|Zwolle|AZ Alkmaar": [
      207, 266, 528, 763, 442, 569,
    ],
    "Eredivisie 26/27|29/11/2026|Nijmegen|Twente": [
      250, 225, 524, 776, 493, 531,
    ],
    "Primeira Liga 26/27|29/11/2026|Gil Vicente|Estoril": [
      533, 265, 201, 682, 305, 433,
    ],
    "Primeira Liga 26/27|29/11/2026|Porto|Sp Lisbon": [
      489, 261, 250, 724, 342, 408,
    ],
    "Belgium First Division A 26/27|29/11/2026|St Truiden|Genk": [
      373, 228, 399, 733, 364, 564,
    ],
    "Belgium First Division A 26/27|29/11/2026|Antwerp|Anderlecht": [
      335, 219, 446, 719, 346, 506,
    ],
    "Belgium First Division A 26/27|29/11/2026|Standard|Club Brugge": [
      209, 204, 587, 759, 409, 622,
    ],
    "Belgium First Division A 26/27|29/11/2026|St. Gilloise|Gent": [
      605, 201, 194, 724, 324, 510,
    ],
    "Super Lig 26/27|29/11/2026|Corum|Kocaelispor": [
      404, 287, 309, 692, 345, 425,
    ],
    "Super Lig 26/27|29/11/2026|Eyupspor|Buyuksehyr": [
      168, 205, 627, 714, 375, 445,
    ],
    "Super Lig 26/27|29/11/2026|Fenerbahce|Erzurumspor": [
      736, 164, 100, 784, 486, 533,
    ],
    "Super League Greece 26/27|29/11/2026|Atromitos|Panathinaikos": [
      202, 219, 579, 711, 318, 357,
    ],
    "Super League Greece 26/27|29/11/2026|OFI Crete|Levadeiakos": [
      516, 255, 229, 696, 308, 431,
    ],
    "Super League Greece 26/27|29/11/2026|Aris|Olympiakos": [
      250, 281, 469, 691, 317, 392,
    ],
    "Super League Greece 26/27|29/11/2026|AEK|PAOK": [
      522, 268, 210, 719, 360, 479,
    ],
    "La Liga 26/27|30/11/2026|Espanol|Getafe": [507, 283, 210, 646, 280, 434],
    "La Liga 2 26/27|30/11/2026|Oviedo|Celta B": [451, 284, 265, 677, 327, 535],
    "Serie A 26/27|30/11/2026|Lecce|Atalanta": [245, 273, 482, 727, 356, 498],
    "Serie A 26/27|30/11/2026|Cagliari|Milan": [204, 242, 554, 719, 370, 432],
    "Serie B 26/27|30/11/2026|Catanzaro|Avellino": [
      361, 298, 341, 725, 357, 500,
    ],
    "Primeira Liga 26/27|30/11/2026|Benfica|Famalicao": [
      791, 135, 74, 735, 364, 528,
    ],
    "Primeira Liga 26/27|30/11/2026|Casa Pia|Sp Braga": [
      184, 260, 555, 689, 297, 428,
    ],
    "Super Lig 26/27|30/11/2026|Goztep|Trabzonspor": [
      318, 261, 420, 768, 437, 499,
    ],
    "Super Lig 26/27|30/11/2026|Besiktas|Galatasaray": [
      465, 201, 333, 775, 439, 503,
    ],
    "Premier League 26/27|01/12/2026|Coventry|Ipswich": [
      371, 276, 353, 730, 352, 460,
    ],
    "League One 26/27|01/12/2026|Leyton Orient|Peterborough": [
      480, 283, 237, 710, 324, 608,
    ],
    "League One 26/27|01/12/2026|Barnsley|Wycombe": [
      361, 243, 396, 723, 343, 682,
    ],
    "League One 26/27|01/12/2026|Blackpool|Luton": [
      255, 248, 497, 715, 339, 659,
    ],
    "League One 26/27|01/12/2026|Bradford|Milton Keynes Dons": [
      425, 273, 302, 696, 314, 580,
    ],
    "League One 26/27|01/12/2026|Burton|Wigan": [413, 288, 299, 671, 294, 533],
    "League One 26/27|01/12/2026|Cambridge|Leicester": [
      403, 269, 328, 706, 323, 664,
    ],
    "League One 26/27|01/12/2026|Huddersfield|Stevenage": [
      545, 245, 210, 702, 327, 554,
    ],
    "League One 26/27|01/12/2026|Mansfield|Stockport": [
      341, 279, 380, 712, 337, 555,
    ],
    "League One 26/27|01/12/2026|Notts County|AFC Wimbledon": [
      523, 262, 215, 679, 300, 559,
    ],
    "League One 26/27|01/12/2026|Oxford|Sheffield Weds": [
      525, 266, 209, 722, 346, 650,
    ],
    "League One 26/27|01/12/2026|Plymouth|Bromley": [
      587, 232, 181, 715, 337, 636,
    ],
    "League One 26/27|01/12/2026|Reading|Doncaster": [
      621, 218, 161, 712, 348, 584,
    ],
    "League Two 26/27|01/12/2026|Accrington|Crewe": [
      458, 279, 263, 692, 297, 507,
    ],
    "League Two 26/27|01/12/2026|Barnet|Rotherham": [
      656, 200, 144, 760, 393, 555,
    ],
    "League Two 26/27|01/12/2026|Cheltenham|Rochdale": [
      422, 266, 312, 715, 339, 540,
    ],
    "League Two 26/27|01/12/2026|Chesterfield|Exeter": [
      473, 286, 241, 701, 333, 455,
    ],
    "League Two 26/27|01/12/2026|Crawley Town|Port Vale": [
      345, 286, 369, 660, 285, 534,
    ],
    "League Two 26/27|01/12/2026|Gillingham|Swindon": [
      457, 283, 259, 677, 306, 554,
    ],
    "League Two 26/27|01/12/2026|Grimsby|Colchester": [
      533, 260, 207, 730, 368, 581,
    ],
    "League Two 26/27|01/12/2026|Newport County|Walsall": [
      331, 291, 378, 701, 325, 524,
    ],
    "League Two 26/27|01/12/2026|Northampton|Fleetwood Town": [
      374, 296, 331, 653, 280, 525,
    ],
    "League Two 26/27|01/12/2026|Oldham|Bristol Rvs": [
      426, 283, 290, 668, 301, 451,
    ],
    "League Two 26/27|01/12/2026|York|Shrewsbury": [
      646, 217, 137, 720, 357, 520,
    ],
  },
  upcoming: {
    "11/12/2026|Genk|Oud-Heverlee Leuven": [698, 179, 123, 746, 381, 626, 117],
    "12/12/2026|Kortrijk|Lommel SK": [301, 274, 425, 694, 322, 529, 101],
    "12/12/2026|RAAL La Louviere|Antwerp": [375, 287, 338, 699, 347, 509, 96],
    "12/12/2026|Beveren|Cercle Brugge": [413, 272, 315, 724, 369, 579, 108],
    "12/12/2026|Waregem|Standard": [354, 267, 379, 702, 350, 564, 105],
    "13/12/2026|Anderlecht|Charleroi": [398, 273, 329, 714, 340, 523, 99],
    "13/12/2026|Club Brugge|Westerlo": [785, 142, 73, 832, 536, 649, 109],
    "13/12/2026|Mechelen|St. Gilloise": [158, 198, 644, 737, 365, 512, 100],
    "13/12/2026|Gent|St Truiden": [446, 273, 280, 716, 338, 519, 101],
    "04/12/2026|Bayern Munich|Paderborn": [784, 142, 74, 823, 501, 609, 104],
    "05/12/2026|Augsburg|FC Koln": [486, 249, 265, 779, 452, 578, 104],
    "05/12/2026|Freiburg|Hoffenheim": [582, 229, 189, 764, 417, 524, 98],
    "05/12/2026|Leverkusen|M'gladbach": [731, 171, 98, 806, 498, 601, 105],
    "05/12/2026|RB Leipzig|Mainz": [629, 214, 158, 795, 483, 583, 105],
    "05/12/2026|Union Berlin|Hamburg": [370, 280, 350, 699, 325, 484, 96],
    "05/12/2026|Ein Frankfurt|Werder Bremen": [
      493, 229, 278, 767, 428, 578, 105,
    ],
    "06/12/2026|Schalke 04|Dortmund": [232, 246, 522, 713, 333, 463, 93],
    "06/12/2026|Elversberg|Stuttgart": [350, 250, 399, 764, 422, 629, 117],
    "11/12/2026|Hamburg|Schalke 04": [411, 268, 321, 712, 341, 472, 94],
    "12/12/2026|Dortmund|Augsburg": [587, 215, 198, 775, 430, 541, 99],
    "12/12/2026|FC Koln|RB Leipzig": [213, 213, 574, 803, 464, 584, 107],
    "12/12/2026|Paderborn|Elversberg": [431, 270, 299, 747, 399, 550, 104],
    "12/12/2026|Stuttgart|Union Berlin": [710, 174, 116, 776, 425, 598, 106],
    "12/12/2026|M'gladbach|Ein Frankfurt": [333, 244, 423, 788, 458, 550, 107],
    "13/12/2026|Mainz|Freiburg": [297, 259, 444, 749, 375, 468, 93],
    "13/12/2026|Hoffenheim|Bayern Munich": [135, 176, 689, 817, 493, 625, 111],
    "13/12/2026|Werder Bremen|Leverkusen": [242, 241, 517, 764, 424, 526, 99],
    "04/12/2026|Bielefeld|Dresden": [466, 270, 263, 724, 346, 581, 110],
    "04/12/2026|Cottbus|Osnabruck": [462, 268, 269, 708, 369, 640, 117],
    "05/12/2026|Kaiserslautern|Greuther Furth": [
      478, 274, 248, 698, 343, 575, 110,
    ],
    "05/12/2026|Karlsruhe|Holstein Kiel": [323, 275, 403, 705, 345, 568, 109],
    "05/12/2026|Nurnberg|Bochum": [514, 254, 232, 724, 363, 589, 109],
    "05/12/2026|Hannover|Hertha": [275, 262, 463, 730, 371, 582, 109],
    "06/12/2026|Darmstadt|Braunschweig": [389, 281, 330, 695, 334, 594, 111],
    "06/12/2026|St Pauli|Heidenheim": [434, 270, 296, 693, 326, 605, 113],
    "06/12/2026|Wolfsburg|Magdeburg": [474, 251, 275, 763, 452, 638, 115],
    "11/12/2026|Bielefeld|Kaiserslautern": [425, 276, 298, 692, 324, 550, 103],
    "11/12/2026|Magdeburg|Nurnberg": [434, 265, 301, 764, 419, 560, 103],
    "12/12/2026|Braunschweig|Karlsruhe": [512, 260, 228, 706, 348, 547, 102],
    "12/12/2026|Hertha|Darmstadt": [740, 169, 92, 772, 418, 639, 114],
    "12/12/2026|Holstein Kiel|Hannover": [370, 273, 357, 712, 346, 606, 115],
    "12/12/2026|Dresden|Cottbus": [440, 287, 273, 738, 378, 656, 120],
    "13/12/2026|Bochum|Heidenheim": [431, 276, 293, 708, 349, 592, 112],
    "13/12/2026|Greuther Furth|Wolfsburg": [285, 262, 453, 725, 372, 668, 127],
    "13/12/2026|Osnabruck|St Pauli": [337, 287, 376, 684, 318, 560, 109],
    "04/12/2026|Sheffield United|West Ham": [324, 292, 384, 734, 385, 576, 109],
    "05/12/2026|Bolton|Blackburn": [428, 273, 299, 729, 389, 587, 108],
    "05/12/2026|Bristol City|Swansea": [353, 282, 366, 693, 317, 535, 104],
    "05/12/2026|Middlesbrough|Derby": [813, 127, 60, 774, 438, 626, 111],
    "05/12/2026|Watford|Millwall": [245, 285, 470, 679, 333, 558, 108],
    "05/12/2026|Cardiff|Lincoln": [420, 274, 306, 729, 410, 652, 120],
    "05/12/2026|Charlton|Birmingham": [303, 266, 431, 709, 333, 550, 106],
    "05/12/2026|Norwich|Wrexham": [470, 278, 251, 728, 372, 503, 95],
    "05/12/2026|Portsmouth|West Brom": [326, 297, 376, 699, 326, 531, 101],
    "05/12/2026|Stoke|QPR": [357, 298, 345, 699, 318, 510, 101],
    "05/12/2026|Wolves|Southampton": [371, 277, 351, 718, 347, 554, 109],
    "06/12/2026|Burnley|Preston": [451, 274, 275, 728, 375, 608, 112],
    "08/12/2026|Blackburn|Norwich": [306, 281, 413, 714, 336, 552, 104],
    "08/12/2026|Millwall|Sheffield United": [437, 268, 295, 717, 372, 597, 110],
    "08/12/2026|QPR|Wolves": [400, 291, 309, 711, 337, 518, 102],
    "08/12/2026|Swansea|Bolton": [497, 257, 246, 748, 435, 538, 95],
    "08/12/2026|West Brom|Cardiff": [562, 238, 200, 740, 416, 636, 115],
    "08/12/2026|Wrexham|Charlton": [493, 277, 230, 698, 345, 534, 102],
    "08/12/2026|Birmingham|Watford": [677, 210, 114, 750, 400, 575, 104],
    "08/12/2026|West Ham|Middlesbrough": [389, 265, 347, 744, 378, 608, 111],
    "09/12/2026|Derby|Bristol City": [323, 294, 383, 665, 317, 597, 111],
    "09/12/2026|Lincoln|Stoke": [421, 272, 307, 709, 347, 549, 104],
    "09/12/2026|Preston|Portsmouth": [351, 291, 358, 695, 331, 561, 108],
    "09/12/2026|Southampton|Burnley": [702, 190, 108, 783, 477, 607, 110],
    "11/12/2026|Bolton|Wrexham": [391, 274, 335, 723, 355, 521, 98],
    "12/12/2026|Preston|Middlesbrough": [217, 239, 544, 755, 414, 625, 112],
    "12/12/2026|QPR|Watford": [652, 215, 133, 724, 378, 549, 102],
    "12/12/2026|Stoke|West Brom": [306, 299, 395, 702, 323, 548, 103],
    "12/12/2026|Blackburn|Derby": [577, 246, 177, 687, 352, 611, 113],
    "12/12/2026|Cardiff|Southampton": [268, 246, 486, 763, 475, 651, 120],
    "12/12/2026|Charlton|Swansea": [305, 279, 415, 687, 328, 526, 101],
    "12/12/2026|Portsmouth|Birmingham": [313, 290, 397, 707, 343, 511, 102],
    "12/12/2026|Sheffield United|Burnley": [541, 262, 197, 739, 400, 561, 104],
    "12/12/2026|West Ham|Bristol City": [609, 225, 165, 723, 377, 650, 118],
    "12/12/2026|Wolves|Millwall": [470, 287, 243, 706, 352, 604, 113],
    "13/12/2026|Lincoln|Norwich": [327, 274, 400, 726, 367, 530, 101],
    "04/12/2026|Telstar|Groningen": [323, 267, 410, 779, 470, 556, 103],
    "05/12/2026|Willem II|Feyenoord": [95, 153, 753, 781, 483, 558, 99],
    "05/12/2026|Sparta Rotterdam|Nijmegen": [356, 261, 383, 757, 485, 554, 102],
    "05/12/2026|AZ Alkmaar|PSV Eindhoven": [219, 221, 560, 847, 551, 559, 99],
    "05/12/2026|For Sittard|Zwolle": [473, 271, 257, 754, 401, 567, 105],
    "06/12/2026|Heerenveen|Cambuur": [643, 203, 153, 812, 473, 549, 95],
    "06/12/2026|Ajax|Utrecht": [639, 218, 143, 802, 524, 534, 94],
    "06/12/2026|Go Ahead Eagles|Twente": [189, 216, 595, 771, 425, 550, 101],
    "06/12/2026|Den Haag|Excelsior": [351, 277, 373, 743, 396, 511, 94],
    "12/12/2026|Utrecht|For Sittard": [441, 268, 291, 766, 439, 562, 99],
    "12/12/2026|Heerenveen|Go Ahead Eagles": [
      572, 240, 188, 764, 458, 582, 104,
    ],
    "12/12/2026|Zwolle|Excelsior": [402, 284, 314, 740, 392, 530, 101],
    "13/12/2026|PSV Eindhoven|Telstar": [771, 160, 69, 881, 573, 663, 111],
    "13/12/2026|Groningen|Feyenoord": [240, 231, 528, 800, 513, 535, 95],
    "13/12/2026|Willem II|Den Haag": [332, 285, 383, 715, 340, 512, 97],
    "13/12/2026|AZ Alkmaar|Nijmegen": [503, 257, 240, 786, 512, 547, 99],
    "13/12/2026|Ajax|Cambuur": [732, 164, 104, 842, 534, 536, 93],
    "02/12/2026|Sociedad|Real Madrid": [168, 216, 616, 775, 472, 579, 109],
    "02/12/2026|Barcelona|Ath Madrid": [683, 176, 141, 795, 502, 494, 94],
    "04/12/2026|Alaves|Espanol": [475, 270, 255, 678, 338, 460, 95],
    "05/12/2026|Santander|La Coruna": [410, 274, 316, 746, 440, 636, 118],
    "05/12/2026|Vallecano|Levante": [437, 279, 284, 704, 357, 532, 101],
    "05/12/2026|Villarreal|Sociedad": [536, 238, 226, 771, 446, 619, 112],
    "05/12/2026|Barcelona|Celta": [839, 110, 51, 799, 504, 469, 88],
    "06/12/2026|Osasuna|Elche": [434, 265, 300, 684, 341, 407, 87],
    "06/12/2026|Ath Bilbao|Real Madrid": [191, 248, 561, 743, 414, 539, 104],
    "06/12/2026|Getafe|Valencia": [411, 285, 305, 614, 269, 420, 94],
    "06/12/2026|Ath Madrid|Betis": [605, 221, 174, 750, 404, 553, 103],
    "07/12/2026|Sevilla|Malaga": [538, 249, 213, 713, 378, 425, 88],
    "11/12/2026|Elche|Sevilla": [387, 283, 329, 686, 329, 389, 81],
    "12/12/2026|Levante|Alaves": [364, 277, 358, 686, 348, 453, 93],
    "12/12/2026|Villarreal|Vallecano": [553, 254, 193, 732, 384, 588, 112],
    "12/12/2026|Malaga|Barcelona": [98, 138, 764, 787, 475, 529, 99],
    "12/12/2026|Betis|Santander": [556, 233, 211, 779, 461, 659, 122],
    "13/12/2026|Ath Madrid|Valencia": [751, 160, 89, 727, 395, 495, 96],
    "13/12/2026|La Coruna|Ath Bilbao": [386, 277, 337, 696, 355, 540, 108],
    "13/12/2026|Sociedad|Getafe": [521, 253, 227, 683, 327, 538, 103],
    "13/12/2026|Real Madrid|Osasuna": [810, 126, 64, 782, 468, 561, 100],
    "14/12/2026|Espanol|Celta": [393, 288, 319, 656, 300, 375, 83],
    "05/12/2026|Sociedad B|Leganes": [431, 273, 295, 666, 316, 501, 100],
    "05/12/2026|Sabadell|Eibar": [321, 299, 380, 667, 291, 456, 95],
    "05/12/2026|Andorra|Oviedo": [422, 279, 299, 681, 334, 500, 96],
    "05/12/2026|Tenerife|Eldense": [439, 291, 270, 656, 301, 428, 93],
    "06/12/2026|Celta B|Mallorca": [334, 297, 369, 663, 309, 498, 102],
    "06/12/2026|Castellon|Almeria": [506, 268, 226, 711, 353, 479, 94],
    "06/12/2026|Ceuta|Albacete": [322, 269, 409, 701, 349, 547, 109],
    "06/12/2026|Sp Gijon|Granada": [369, 290, 341, 675, 323, 424, 90],
    "06/12/2026|Girona|Valladolid": [556, 253, 191, 716, 371, 427, 90],
    "07/12/2026|Burgos|Cadiz": [532, 251, 216, 677, 321, 441, 94],
    "07/12/2026|Cordoba|Las Palmas": [441, 273, 286, 733, 420, 552, 102],
    "09/12/2026|Andorra|Mallorca": [313, 299, 388, 667, 337, 430, 91],
    "09/12/2026|Castellon|Eibar": [537, 256, 207, 713, 351, 450, 93],
    "09/12/2026|Granada|Tenerife": [538, 262, 200, 680, 332, 387, 87],
    "11/12/2026|Almeria|Albacete": [669, 199, 131, 758, 420, 541, 105],
    "12/12/2026|Leganes|Ceuta": [544, 271, 186, 694, 333, 527, 101],
    "12/12/2026|Cadiz|Sabadell": [392, 299, 309, 645, 278, 444, 94],
    "12/12/2026|Oviedo|Sociedad B": [487, 273, 241, 684, 351, 531, 102],
    "12/12/2026|Las Palmas|Celta B": [505, 286, 209, 709, 363, 505, 99],
    "13/12/2026|Eibar|Sp Gijon": [580, 243, 177, 700, 361, 459, 94],
    "13/12/2026|Granada|Girona": [399, 289, 312, 695, 355, 393, 82],
    "13/12/2026|Cordoba|Castellon": [303, 273, 423, 722, 365, 489, 97],
    "13/12/2026|Mallorca|Burgos": [438, 291, 271, 624, 261, 467, 98],
    "13/12/2026|Valladolid|Tenerife": [439, 299, 262, 683, 351, 450, 95],
    "14/12/2026|Eldense|Andorra": [453, 278, 269, 695, 334, 442, 88],
    "05/12/2026|Peterborough|Oxford": [313, 269, 417, 701, 308, 596, 114],
    "10/12/2026|Leicester|Sheffield Weds": [516, 247, 237, 731, 367, 637, 115],
    "12/12/2026|Burton|Reading": [309, 277, 414, 689, 324, 490, 97],
    "12/12/2026|Stevenage|Stockport": [339, 284, 377, 676, 292, 542, 105],
    "12/12/2026|Bradford|AFC Wimbledon": [595, 233, 173, 673, 299, 601, 116],
    "12/12/2026|Doncaster|Bromley": [488, 272, 240, 671, 309, 561, 108],
    "12/12/2026|Huddersfield|Leyton Orient": [
      582, 220, 198, 756, 412, 585, 105,
    ],
    "12/12/2026|Luton|Wigan": [651, 205, 144, 746, 367, 573, 106],
    "12/12/2026|Mansfield|Wycombe": [455, 266, 280, 719, 343, 578, 106],
    "12/12/2026|Milton Keynes Dons|Cambridge": [
      505, 261, 234, 719, 353, 599, 110,
    ],
    "12/12/2026|Notts County|Plymouth": [407, 291, 302, 699, 303, 571, 108],
    "12/12/2026|Oxford|Blackpool": [565, 255, 180, 708, 345, 651, 123],
    "12/12/2026|Peterborough|Barnsley": [472, 272, 257, 696, 343, 628, 114],
    "15/12/2026|Barnsley|Milton Keynes Dons": [
      246, 226, 528, 731, 376, 635, 118,
    ],
    "15/12/2026|Doncaster|Oxford": [320, 273, 407, 669, 297, 615, 117],
    "15/12/2026|Peterborough|Notts County": [361, 291, 348, 677, 300, 506, 100],
    "05/12/2026|Tranmere|Salford": [341, 282, 377, 683, 312, 566, 108],
    "05/12/2026|Walsall|Crawley Town": [671, 203, 125, 701, 352, 567, 105],
    "12/12/2026|Chesterfield|Grimsby": [433, 274, 293, 757, 390, 552, 102],
    "12/12/2026|Tranmere|York": [321, 279, 400, 707, 339, 558, 107],
    "12/12/2026|Barnet|Northampton": [695, 185, 120, 736, 369, 581, 110],
    "12/12/2026|Bristol Rvs|Accrington": [394, 284, 323, 678, 319, 480, 92],
    "12/12/2026|Cheltenham|Crewe": [357, 277, 366, 711, 327, 480, 92],
    "12/12/2026|Crawley Town|Newport County": [
      335, 278, 387, 669, 294, 447, 89,
    ],
    "12/12/2026|Exeter|Rochdale": [460, 290, 250, 643, 272, 522, 102],
    "12/12/2026|Fleetwood Town|Swindon": [460, 287, 253, 656, 288, 585, 112],
    "12/12/2026|Oldham|Gillingham": [350, 296, 354, 663, 298, 495, 95],
    "12/12/2026|Rotherham|Walsall": [300, 270, 430, 700, 329, 510, 99],
    "12/12/2026|Salford|Colchester": [522, 267, 211, 682, 307, 542, 104],
    "12/12/2026|Shrewsbury|Port Vale": [336, 281, 383, 658, 294, 488, 93],
    "15/12/2026|Colchester|Port Vale": [393, 284, 322, 665, 290, 487, 94],
    "04/12/2026|Toulouse|Paris SG": [220, 240, 541, 751, 399, 436, 87],
    "05/12/2026|Lille|Auxerre": [598, 227, 175, 706, 352, 481, 93],
    "05/12/2026|Lens|Le Havre": [688, 197, 115, 763, 401, 520, 92],
    "05/12/2026|Monaco|Angers": [739, 157, 103, 723, 372, 472, 89],
    "05/12/2026|Paris FC|Le Mans": [526, 275, 199, 734, 379, 429, 83],
    "05/12/2026|Strasbourg|Lorient": [440, 265, 295, 714, 341, 432, 84],
    "06/12/2026|Troyes|Lyon": [297, 287, 415, 713, 331, 461, 92],
    "06/12/2026|Rennes|Brest": [429, 238, 333, 775, 471, 587, 103],
    "06/12/2026|Marseille|Nice": [495, 253, 252, 782, 420, 492, 93],
    "11/12/2026|Auxerre|Toulouse": [300, 267, 434, 701, 341, 443, 91],
    "12/12/2026|Paris SG|Paris FC": [523, 264, 213, 766, 413, 439, 83],
    "12/12/2026|Angers|Strasbourg": [224, 257, 519, 696, 327, 442, 86],
    "12/12/2026|Brest|Troyes": [539, 253, 208, 742, 372, 451, 87],
    "12/12/2026|Le Havre|Le Mans": [290, 252, 458, 701, 360, 432, 86],
    "12/12/2026|Nice|Lens": [380, 268, 352, 746, 381, 536, 98],
    "13/12/2026|Lorient|Lille": [376, 285, 339, 676, 306, 437, 91],
    "13/12/2026|Rennes|Monaco": [381, 254, 365, 765, 442, 525, 95],
    "13/12/2026|Lyon|Marseille": [463, 268, 269, 742, 389, 506, 94],
    "04/12/2026|Annecy|Laval": [477, 269, 254, 701, 347, 514, 100],
    "04/12/2026|Boulogne|Pau FC": [401, 299, 300, 664, 290, 409, 91],
    "04/12/2026|Clermont|Metz": [325, 288, 387, 675, 307, 496, 100],
    "04/12/2026|Dijon|Sochaux": [470, 284, 245, 663, 310, 471, 99],
    "04/12/2026|Grenoble|Guingamp": [380, 291, 329, 665, 298, 424, 93],
    "04/12/2026|Montpellier|Nantes": [509, 270, 220, 661, 299, 459, 98],
    "05/12/2026|Dunkerque|Red Star": [448, 268, 283, 694, 329, 428, 92],
    "05/12/2026|St Etienne|Nancy": [522, 258, 220, 696, 322, 416, 92],
    "07/12/2026|Rodez|Reims": [331, 280, 389, 709, 336, 501, 99],
    "11/12/2026|Boulogne|Rodez": [385, 300, 316, 659, 297, 502, 103],
    "11/12/2026|Guingamp|Dijon": [388, 273, 339, 673, 324, 427, 91],
    "11/12/2026|Laval|Dunkerque": [321, 281, 399, 682, 323, 425, 92],
    "11/12/2026|Nancy|Clermont": [549, 254, 197, 668, 301, 435, 94],
    "11/12/2026|Nantes|Annecy": [400, 285, 314, 667, 298, 526, 106],
    "12/12/2026|Pau FC|St Etienne": [241, 267, 492, 709, 343, 417, 90],
    "12/12/2026|Red Star|Grenoble": [528, 255, 217, 681, 331, 500, 101],
    "12/12/2026|Metz|Reims": [353, 277, 370, 715, 358, 472, 96],
    "14/12/2026|Sochaux|Montpellier": [294, 285, 421, 642, 283, 468, 99],
    "04/12/2026|Wealdstone|Woking": [377, 273, 350, 695, 318, 550, 104],
    "05/12/2026|Gateshead|Hornchurch": [291, 283, 427, 653, 289, 506, 98],
    "05/12/2026|Aldershot|Forest Green": [373, 295, 332, 697, 323, 606, 114],
    "05/12/2026|Solihull|Eastleigh": [349, 292, 360, 697, 342, 501, 96],
    "05/12/2026|Southend|Harrogate": [457, 262, 281, 751, 401, 554, 101],
    "05/12/2026|Tamworth|Altrincham": [357, 288, 356, 682, 312, 536, 102],
    "05/12/2026|Worthing|Boston Utd": [557, 266, 176, 734, 377, 618, 114],
    "05/12/2026|Yeovil|Hartlepool": [529, 261, 209, 684, 351, 560, 105],
    "08/12/2026|Boreham Wood|Sutton": [740, 180, 80, 786, 407, 480, 91],
    "08/12/2026|Aldershot|Altrincham": [427, 271, 302, 681, 296, 559, 108],
    "08/12/2026|Eastleigh|Hornchurch": [428, 294, 279, 662, 296, 510, 96],
    "08/12/2026|Harrogate|Woking": [501, 270, 229, 710, 334, 572, 109],
    "08/12/2026|Hartlepool|Forest Green": [377, 294, 329, 676, 314, 549, 105],
    "08/12/2026|Kidderminster|Carlisle": [299, 266, 435, 700, 310, 485, 95],
    "08/12/2026|Solihull|Worthing": [273, 265, 462, 728, 363, 561, 101],
    "08/12/2026|Southend|Boston Utd": [673, 197, 129, 763, 398, 607, 111],
    "09/12/2026|Barrow|Tamworth": [514, 269, 217, 700, 355, 573, 108],
    "09/12/2026|Gateshead|Halifax": [142, 213, 644, 685, 340, 516, 99],
    "09/12/2026|Scunthorpe|AFC Fylde": [315, 282, 403, 691, 320, 533, 102],
    "09/12/2026|Yeovil|Wealdstone": [570, 247, 183, 713, 360, 553, 102],
    "15/12/2026|Barrow|Forest Green": [457, 288, 256, 707, 341, 577, 110],
    "02/12/2026|Chelsea|Crystal Palace": [585, 217, 198, 748, 371, 539, 97],
    "02/12/2026|Hull|Nott'm Forest": [376, 277, 347, 717, 317, 501, 91],
    "02/12/2026|Liverpool|Sunderland": [563, 253, 185, 755, 374, 518, 94],
    "02/12/2026|Man City|Leeds": [516, 243, 241, 754, 372, 517, 95],
    "02/12/2026|Aston Villa|Everton": [475, 268, 257, 734, 340, 514, 95],
    "02/12/2026|Bournemouth|Brighton": [413, 278, 310, 768, 383, 512, 91],
    "02/12/2026|Brentford|Arsenal": [306, 268, 426, 749, 348, 463, 92],
    "02/12/2026|Newcastle|Man United": [498, 256, 246, 746, 388, 549, 98],
    "03/12/2026|Tottenham|Fulham": [437, 264, 299, 690, 300, 532, 103],
    "05/12/2026|Chelsea|Liverpool": [327, 251, 421, 750, 385, 548, 98],
    "05/12/2026|Aston Villa|Crystal Palace": [599, 220, 180, 759, 389, 529, 95],
    "05/12/2026|Bournemouth|Hull": [553, 244, 203, 780, 405, 557, 95],
    "05/12/2026|Leeds|Ipswich": [560, 252, 188, 745, 373, 483, 89],
    "05/12/2026|Man United|Coventry": [437, 255, 308, 745, 398, 536, 95],
    "05/12/2026|Nott'm Forest|Brighton": [299, 291, 410, 740, 343, 481, 88],
    "05/12/2026|Brentford|Man City": [315, 274, 410, 752, 385, 543, 97],
    "06/12/2026|Everton|Fulham": [390, 289, 321, 683, 305, 518, 98],
    "06/12/2026|Newcastle|Sunderland": [434, 283, 283, 710, 327, 479, 87],
    "06/12/2026|Tottenham|Arsenal": [241, 276, 482, 734, 327, 508, 98],
    "12/12/2026|Fulham|Brentford": [348, 281, 372, 728, 339, 525, 96],
    "12/12/2026|Ipswich|Newcastle": [387, 274, 338, 760, 394, 506, 92],
    "12/12/2026|Liverpool|Leeds": [428, 273, 299, 744, 355, 529, 97],
    "12/12/2026|Man City|Chelsea": [688, 175, 137, 788, 433, 575, 97],
    "13/12/2026|Arsenal|Bournemouth": [490, 264, 247, 757, 378, 488, 91],
    "13/12/2026|Brighton|Everton": [535, 254, 211, 735, 342, 507, 95],
    "13/12/2026|Sunderland|Nott'm Forest": [336, 278, 386, 684, 316, 453, 81],
    "13/12/2026|Coventry|Aston Villa": [368, 276, 356, 742, 384, 485, 88],
    "13/12/2026|Crystal Palace|Man United": [356, 264, 380, 722, 360, 537, 101],
    "14/12/2026|Hull|Tottenham": [398, 278, 324, 736, 326, 548, 101],
    "04/12/2026|Sp Lisbon|Maritimo": [843, 104, 53, 784, 426, 516, 86],
    "05/12/2026|Nacional|Benfica": [106, 148, 746, 771, 389, 555, 102],
    "05/12/2026|Santa Clara|Porto": [157, 254, 590, 719, 315, 436, 88],
    "05/12/2026|Sp Braga|Arouca": [519, 250, 232, 723, 322, 460, 85],
    "06/12/2026|Estrela|Gil Vicente": [353, 266, 381, 676, 323, 454, 86],
    "06/12/2026|Rio Ave|Casa Pia": [440, 274, 286, 657, 290, 516, 98],
    "06/12/2026|Estoril|Guimaraes": [324, 265, 411, 657, 284, 456, 88],
    "06/12/2026|Famalicao|Academico Viseu": [437, 277, 286, 664, 298, 492, 94],
    "07/12/2026|Alverca|Moreirense": [498, 267, 236, 677, 303, 453, 86],
    "11/12/2026|Academico Viseu|Arouca": [372, 291, 337, 698, 315, 464, 87],
    "12/12/2026|Estoril|Santa Clara": [257, 247, 496, 673, 296, 465, 88],
    "12/12/2026|Maritimo|Rio Ave": [460, 264, 277, 661, 284, 491, 93],
    "12/12/2026|Gil Vicente|Sp Lisbon": [221, 262, 517, 726, 328, 409, 81],
    "13/12/2026|Casa Pia|Nacional": [365, 289, 346, 663, 294, 519, 99],
    "13/12/2026|Moreirense|Famalicao": [372, 279, 349, 644, 265, 441, 87],
    "13/12/2026|Guimaraes|Alverca": [419, 284, 297, 671, 297, 471, 91],
    "13/12/2026|Porto|Estrela": [816, 120, 64, 795, 471, 536, 93],
    "14/12/2026|Benfica|Sp Braga": [642, 211, 147, 773, 381, 458, 88],
    "02/12/2026|Dundee|Celtic": [119, 191, 690, 788, 472, 626, 114],
    "02/12/2026|Falkirk|Motherwell": [424, 295, 281, 775, 433, 584, 109],
    "02/12/2026|Hearts|Aberdeen": [736, 163, 101, 777, 468, 598, 107],
    "02/12/2026|Kilmarnock|Hibernian": [368, 281, 350, 759, 425, 603, 109],
    "02/12/2026|Rangers|Dundee United": [759, 144, 96, 817, 510, 692, 127],
    "02/12/2026|St Johnstone|St Mirren": [597, 240, 163, 752, 408, 605, 110],
    "05/12/2026|Aberdeen|Dundee United": [404, 265, 330, 733, 365, 646, 124],
    "05/12/2026|Celtic|St Johnstone": [743, 150, 107, 807, 506, 691, 125],
    "05/12/2026|Dundee|Falkirk": [364, 254, 382, 749, 413, 573, 107],
    "05/12/2026|Motherwell|Kilmarnock": [545, 240, 215, 775, 434, 604, 109],
    "05/12/2026|St Mirren|Hearts": [192, 207, 601, 746, 423, 556, 102],
    "07/12/2026|Hibernian|Rangers": [161, 221, 617, 786, 488, 628, 112],
    "12/12/2026|Dundee United|St Mirren": [569, 242, 190, 748, 432, 655, 121],
    "12/12/2026|Falkirk|Aberdeen": [510, 267, 223, 765, 444, 607, 112],
    "12/12/2026|Kilmarnock|Dundee": [483, 249, 268, 750, 420, 602, 108],
    "13/12/2026|Hearts|Motherwell": [594, 228, 178, 779, 441, 572, 106],
    "04/12/2026|Bologna|Roma": [214, 229, 557, 778, 422, 486, 95],
    "05/12/2026|Monza|Como": [256, 263, 480, 743, 382, 455, 91],
    "05/12/2026|Frosinone|Inter": [219, 227, 554, 811, 506, 620, 113],
    "05/12/2026|Napoli|Lecce": [687, 199, 114, 735, 366, 526, 103],
    "06/12/2026|Genoa|Torino": [386, 301, 314, 693, 342, 449, 95],
    "06/12/2026|Lazio|Atalanta": [478, 296, 226, 773, 427, 525, 98],
    "06/12/2026|Juventus|Udinese": [665, 217, 117, 732, 378, 577, 111],
    "06/12/2026|Milan|Parma": [705, 193, 102, 726, 398, 438, 91],
    "07/12/2026|Venezia|Sassuolo": [451, 285, 265, 736, 378, 502, 94],
    "07/12/2026|Fiorentina|Cagliari": [475, 273, 253, 696, 345, 499, 98],
    "11/12/2026|Udinese|Frosinone": [253, 239, 507, 769, 456, 633, 116],
    "12/12/2026|Cagliari|Venezia": [396, 276, 327, 701, 354, 475, 95],
    "12/12/2026|Lecce|Sassuolo": [395, 280, 326, 700, 326, 498, 98],
    "12/12/2026|Como|Bologna": [527, 255, 217, 733, 376, 488, 96],
    "13/12/2026|Lazio|Roma": [313, 274, 413, 779, 412, 481, 94],
    "13/12/2026|Inter|Torino": [828, 117, 55, 828, 536, 558, 99],
    "13/12/2026|Parma|Fiorentina": [338, 288, 374, 669, 307, 483, 97],
    "13/12/2026|Napoli|Milan": [435, 275, 289, 733, 361, 461, 92],
    "14/12/2026|Atalanta|Genoa": [536, 234, 230, 739, 377, 510, 98],
    "14/12/2026|Juventus|Monza": [533, 255, 212, 726, 373, 540, 102],
    "04/12/2026|Pisa|Sampdoria": [502, 281, 217, 682, 316, 514, 101],
    "05/12/2026|Cesena|Carrarese": [433, 305, 263, 680, 311, 530, 102],
    "05/12/2026|Mantova|Ascoli": [454, 282, 264, 707, 324, 480, 93],
    "05/12/2026|Modena|Arezzo": [612, 257, 131, 708, 349, 459, 89],
    "05/12/2026|Padova|Vicenza": [437, 292, 271, 680, 291, 529, 101],
    "05/12/2026|Juve Stabia|Benevento": [358, 315, 327, 664, 289, 500, 98],
    "06/12/2026|Avellino|Sudtirol": [530, 269, 201, 683, 317, 461, 90],
    "06/12/2026|Cremonese|Catanzaro": [479, 291, 230, 714, 325, 496, 93],
    "06/12/2026|Verona|Palermo": [320, 287, 393, 721, 351, 508, 98],
    "06/12/2026|Virtus Entella|Empoli": [482, 293, 225, 659, 295, 470, 95],
    "08/12/2026|Benevento|Padova": [519, 277, 204, 690, 317, 569, 109],
    "08/12/2026|Carrarese|Pisa": [436, 303, 261, 682, 308, 556, 106],
    "08/12/2026|Vicenza|Mantova": [301, 290, 409, 706, 334, 501, 94],
    "08/12/2026|Ascoli|Juve Stabia": [492, 288, 219, 668, 294, 477, 94],
    "08/12/2026|Sampdoria|Modena": [288, 307, 405, 697, 311, 442, 89],
    "09/12/2026|Verona|Avellino": [384, 316, 300, 695, 314, 509, 99],
    "09/12/2026|Arezzo|Cesena": [340, 293, 367, 687, 317, 499, 96],
    "09/12/2026|Catanzaro|Virtus Entella": [429, 292, 279, 713, 334, 453, 89],
    "09/12/2026|Empoli|Sudtirol": [368, 309, 323, 659, 295, 498, 96],
    "09/12/2026|Palermo|Cremonese": [594, 238, 169, 737, 382, 484, 92],
    "12/12/2026|Juve Stabia|Padova": [447, 300, 254, 661, 293, 490, 97],
    "12/12/2026|Mantova|Benevento": [465, 275, 260, 714, 340, 518, 97],
    "12/12/2026|Pisa|Ascoli": [438, 288, 274, 686, 313, 524, 101],
    "12/12/2026|Cesena|Palermo": [327, 286, 388, 729, 375, 496, 95],
    "12/12/2026|Sampdoria|Vicenza": [458, 295, 247, 684, 321, 494, 96],
    "13/12/2026|Cremonese|Carrarese": [407, 306, 287, 667, 300, 493, 98],
    "13/12/2026|Sudtirol|Verona": [357, 307, 336, 669, 300, 476, 95],
    "13/12/2026|Virtus Entella|Arezzo": [451, 306, 243, 666, 305, 444, 88],
    "13/12/2026|Avellino|Empoli": [539, 273, 187, 687, 335, 509, 99],
    "13/12/2026|Modena|Catanzaro": [578, 255, 167, 742, 382, 489, 91],
    "06/12/2026|Kalamata|Levadeiakos": [432, 286, 282, 675, 303, 421, 92],
    "06/12/2026|Asteras Tripolis|Kifisia": [349, 297, 354, 651, 283, 422, 92],
    "06/12/2026|Panathinaikos|Aris": [657, 220, 122, 720, 342, 387, 81],
    "06/12/2026|OFI Crete|Iraklis": [468, 271, 262, 686, 309, 405, 85],
    "06/12/2026|PAOK|Volos NFC": [827, 120, 52, 776, 462, 529, 94],
    "07/12/2026|Panetolikos|Atromitos": [329, 292, 379, 637, 269, 382, 82],
    "12/12/2026|Kalamata|Panetolikos": [538, 253, 210, 660, 293, 411, 87],
    "12/12/2026|Levadeiakos|Asteras Tripolis": [
      437, 285, 278, 671, 289, 430, 93,
    ],
    "12/12/2026|Iraklis|Aris": [380, 292, 328, 671, 297, 359, 74],
    "13/12/2026|Atromitos|Olympiakos": [160, 233, 607, 692, 316, 376, 87],
    "13/12/2026|AEK|Volos NFC": [849, 105, 46, 786, 459, 537, 97],
    "13/12/2026|PAOK|Panathinaikos": [384, 256, 360, 723, 344, 407, 88],
    "14/12/2026|Kifisia|OFI Crete": [383, 293, 324, 681, 305, 466, 97],
    "16/12/2026|Atromitos|AEK": [141, 205, 654, 704, 325, 388, 87],
    "04/12/2026|Galatasaray|Rizespor": [721, 157, 122, 804, 482, 529, 95],
    "05/12/2026|Konyaspor|Gaziantep": [503, 259, 237, 683, 339, 436, 82],
    "05/12/2026|Amedspor|Alanyaspor": [632, 210, 158, 729, 396, 472, 85],
    "05/12/2026|Buyuksehyr|Fenerbahce": [279, 263, 459, 773, 443, 519, 98],
    "06/12/2026|Erzurumspor|Kocaelispor": [310, 285, 405, 662, 298, 417, 84],
    "06/12/2026|Besiktas|Samsunspor": [681, 192, 127, 789, 437, 503, 92],
    "06/12/2026|Genclerbirligi|Eyupspor": [522, 263, 215, 675, 328, 449, 90],
    "06/12/2026|Trabzonspor|Corum": [643, 207, 149, 784, 450, 518, 92],
    "07/12/2026|Kasimpasa|Goztep": [354, 276, 370, 727, 364, 483, 95],
    "11/12/2026|Corum|Amedspor": [324, 257, 419, 714, 382, 466, 89],
    "12/12/2026|Erzurumspor|Kasimpasa": [319, 276, 405, 686, 306, 448, 86],
    "12/12/2026|Alanyaspor|Samsunspor": [427, 259, 314, 715, 342, 458, 88],
    "12/12/2026|Eyupspor|Galatasaray": [101, 133, 766, 771, 442, 500, 95],
    "13/12/2026|Kocaelispor|Genclerbirligi": [564, 234, 203, 684, 327, 441, 87],
    "13/12/2026|Goztep|Konyaspor": [533, 241, 227, 720, 360, 480, 93],
    "13/12/2026|Rizespor|Buyuksehyr": [318, 260, 421, 751, 404, 479, 91],
    "13/12/2026|Fenerbahce|Trabzonspor": [519, 221, 260, 791, 477, 587, 104],
    "14/12/2026|Gaziantep|Besiktas": [186, 181, 633, 741, 382, 457, 84],
  },
  upcomingCups: {
    "15/12/2026|Man City|Bradford": [761, 150, 89, 789, 435, 614, 108],
    "16/12/2026|Crystal Palace|Sunderland": [350, 292, 358, 698, 321, 480, 88],
    "16/12/2026|Liverpool|Bournemouth": [471, 252, 276, 772, 405, 548, 98],
    "17/12/2026|Fleetwood Town|Everton": [177, 205, 618, 758, 406, 566, 100],
    "03/12/2026|CD Atlético Paso|Sevilla": [187, 193, 620, 739, 427, 421, 84],
    "03/12/2026|Real Ávila CF|Getafe": [265, 264, 471, 677, 335, 448, 93],
    "03/12/2026|Amorebieta|Osasuna": [277, 265, 459, 695, 369, 430, 90],
    "03/12/2026|CD Coria|Malaga": [241, 214, 545, 747, 431, 530, 100],
    "03/12/2026|Real Jaén|Valencia": [231, 211, 558, 724, 393, 487, 98],
    "03/12/2026|Zaragoza|Burgos": [287, 289, 424, 670, 312, 477, 98],
    "03/12/2026|Juventus|Sassuolo": [636, 221, 144, 728, 365, 597, 110],
    "15/12/2026|Bologna|Palermo": [470, 257, 273, 756, 431, 510, 94],
    "16/12/2026|Napoli|Fiorentina": [582, 237, 181, 739, 393, 494, 99],
    "20/12/2026|Aviron Bayonnais FC|Angers": [244, 228, 528, 727, 375, 509, 95],
    "20/12/2026|CA Pontarlier|St Etienne": [128, 169, 703, 774, 428, 479, 93],
    "20/12/2026|Chambly|SAS Épinal": [468, 282, 250, 718, 375, 453, 88],
    "20/12/2026|Chateaubriant|Brest": [112, 139, 749, 809, 496, 516, 92],
    "20/12/2026|Clermont|Red Star": [320, 274, 406, 697, 332, 473, 94],
    "20/12/2026|ES Thaon|Quevilly - Rouen Métropole": [
      395, 278, 327, 721, 345, 480, 92,
    ],
    "20/12/2026|FC Bressuire|Genêts Anglet": [421, 275, 304, 717, 344, 475, 92],
    "20/12/2026|FC Fleury|Concarneau": [351, 273, 377, 703, 361, 479, 90],
    "20/12/2026|FC St Paul en Jarez|Troyes": [178, 175, 647, 771, 434, 469, 87],
    "20/12/2026|FC Versailles 78|Nantes": [283, 254, 463, 705, 343, 506, 97],
    "20/12/2026|Lannion|Le Mans": [150, 169, 681, 783, 464, 489, 90],
    "20/12/2026|Les Ulis|AS Saint-Ouen L'Aumône": [
      395, 278, 327, 721, 345, 480, 92,
    ],
    "20/12/2026|Limonest FC|Annecy": [240, 225, 536, 750, 413, 552, 100],
    "20/12/2026|Lyon|Nancy": [604, 215, 181, 736, 379, 482, 94],
    "20/12/2026|Montpellier|La Tamponnaise": [686, 200, 115, 746, 367, 492, 93],
    "20/12/2026|Nice|Toulouse": [383, 276, 340, 723, 364, 483, 94],
    "20/12/2026|Nimes|AS Cannes": [494, 261, 245, 736, 385, 476, 90],
    "20/12/2026|Paris FC|Sochaux": [806, 131, 64, 788, 451, 508, 91],
    "20/12/2026|Racing Club de France|Le Havre": [
      246, 219, 536, 730, 387, 477, 88,
    ],
    "20/12/2026|Reims|FC Rouen": [708, 183, 109, 797, 451, 493, 89],
    "20/12/2026|Riviera FC|Monaco": [118, 140, 742, 810, 514, 488, 86],
    "20/12/2026|Sable Sur Sarthe|Rennes": [118, 139, 743, 829, 490, 590, 101],
    "20/12/2026|Saint-Pierre Milizac|Paris SG": [
      67, 81, 853, 866, 593, 496, 88,
    ],
    "20/12/2026|St Pryvé St Hilaire FC|Orleans": [
      328, 271, 402, 725, 373, 483, 92,
    ],
    "20/12/2026|Stade Bordelais|Lorient": [139, 166, 695, 773, 423, 496, 93],
    "20/12/2026|US Castanet|Marseille": [130, 137, 733, 821, 519, 507, 90],
    "20/12/2026|US Cosne|Auxerre": [199, 194, 606, 748, 413, 521, 94],
    "20/12/2026|US Marseille Endoume Catalans|Bourg-en-Bresse": [
      421, 275, 304, 717, 344, 475, 92,
    ],
    "20/12/2026|US Oberlauterbach Eberbach|Strasbourg": [
      124, 149, 726, 794, 496, 478, 83,
    ],
    "20/12/2026|US Pays de Saint-Omer|Racing Besançon": [
      444, 271, 284, 728, 355, 481, 92,
    ],
    "20/12/2026|US Reipertswiller|Lens": [106, 126, 767, 817, 532, 546, 95],
    "20/12/2026|Valenciennes|Lille": [161, 182, 657, 765, 393, 447, 88],
    "04/12/2026|Wimborne Town|Bradford": [189, 213, 597, 734, 392, 592, 105],
    "04/12/2026|Wycombe|Milton Keynes Dons": [
      302, 265, 433, 761, 408, 603, 105,
    ],
    "05/12/2026|Chesterfield|Cheltenham": [620, 223, 157, 797, 418, 531, 90],
    "05/12/2026|Colchester|Mansfield": [229, 272, 499, 731, 338, 500, 92],
    "05/12/2026|Exeter|Stevenage": [398, 288, 314, 653, 276, 495, 95],
    "05/12/2026|Grimsby|Oldham": [578, 248, 174, 775, 405, 618, 106],
    "05/12/2026|Port Vale|Leyton Orient": [297, 282, 422, 735, 351, 521, 96],
    "05/12/2026|Reading|Stockport": [383, 251, 366, 754, 388, 543, 99],
    "05/12/2026|Rochdale|Newport County": [388, 257, 354, 763, 409, 515, 93],
    "05/12/2026|Rotherham|Bristol Rvs": [413, 274, 313, 710, 345, 489, 87],
    "05/12/2026|Shrewsbury|Burton": [284, 268, 448, 686, 328, 497, 89],
    "05/12/2026|Wigan|Barnsley": [433, 291, 276, 712, 359, 610, 108],
    "05/12/2026|York|Carlisle": [432, 264, 304, 756, 363, 573, 103],
    "05/12/2026|Dover Athletic|Leicester": [179, 196, 626, 782, 427, 605, 103],
    "05/12/2026|Barrow|Kidderminster": [443, 301, 255, 681, 308, 518, 96],
    "06/12/2026|Salisbury|Blackpool": [269, 251, 480, 730, 375, 605, 107],
    "06/12/2026|AFC Fylde|Luton": [199, 222, 579, 779, 409, 571, 98],
    "06/12/2026|Crewe|Plymouth": [328, 274, 398, 753, 355, 576, 100],
    "06/12/2026|Plymouth Parkway|Barnet": [186, 224, 590, 778, 416, 574, 102],
    "07/12/2026|Guiseley AFC|Notts County": [219, 240, 541, 744, 385, 531, 96],
    "16/12/2026|SC Vianense|CD Mafra": [413, 272, 315, 724, 326, 494, 93],
    "16/12/2026|Maritimo|Lusitânia Lourosa": [477, 262, 261, 691, 325, 474, 89],
    "16/12/2026|Sp Lisbon|Atletico CP": [814, 125, 61, 820, 479, 539, 88],
    "17/12/2026|União de Leiria|Porto": [77, 106, 817, 801, 460, 493, 89],
    "17/12/2026|Benfica|Tondela": [864, 93, 43, 811, 467, 630, 104],
    "31/12/2026|Felgueiras|Estrela": [260, 257, 483, 699, 353, 505, 92],
    "03/12/2026|Goztep|Erciyes 38 FSK": [721, 162, 117, 798, 484, 557, 99],
  },
};
