"""
Bzzoiro Sports Data (BSD) Football API integration for FootyStats Analyser.
Primary 26/27 data source for both completed results (data.js) and upcoming
fixtures (fixtures.js) across the 19 BSD-covered FootyStats leagues
(excludes Scottish League One for 26/27).

Historical seasons (19/20-25/26) continue loading from ./csv_cache/.
API key is read from BZZOIRO_API_KEY env var or --api-key (never hardcoded).

Usage:
    $env:BZZOIRO_API_KEY="your_token"
    .\\.venv\\Scripts\\python.exe footyapi.py --export-all
    .\\.venv\\Scripts\\python.exe footyapi.py --export-results --full-refresh
    .\\.venv\\Scripts\\python.exe footyapi.py --export-fixtures --days 14
    .\\.venv\\Scripts\\python.exe footyapi.py --date 2026-11-21
    .\\.venv\\Scripts\\python.exe footyapi.py --leagues
"""

from __future__ import annotations

import argparse
import concurrent.futures
import datetime as dt
import json
import os
import re
import sys
import time
import unicodedata
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any

import export_data

if sys.platform == "win32":
    os.environ.setdefault("PYTHONUTF8", "1")
    try:
        sys.stdout.reconfigure(encoding="utf-8", errors="replace", line_buffering=True)
        sys.stderr.reconfigure(encoding="utf-8", errors="replace", line_buffering=True)
    except Exception:
        pass

BASE_URL = "https://sports.bzzoiro.com"
SEASON_LABEL = "26/27"
SEASON_START_DATE = "2026-07-01"
BSD_CACHE_DIR = "bsd_cache"
BSD_RESULTS_CACHE_FILE = "results_2627.json"
BSD_CUP_RESULTS_CACHE_FILE = "cup_results_2627.json"
BSD_VENUES_CACHE_FILE = "venues_cache.json"

LEAGUE_ENDPOINTS = [
    f"{BASE_URL}/api/v2/leagues/",
    f"{BASE_URL}/api/leagues/",
]
EVENT_ENDPOINTS = [
    f"{BASE_URL}/api/v2/events/",
    f"{BASE_URL}/api/events/",
]
PREDICTION_ENDPOINTS = [
    f"{BASE_URL}/api/v2/predictions/",
    f"{BASE_URL}/api/predictions/",
]

# Verified 22 / 23 FootyStats leagues available in BSD API (Scottish League One excluded for 26/27)
AVAILABLE_LEAGUE_IDS: dict[int, str] = {
    1: "Premier League",
    12: "Championship",
    86: "League One",
    87: "League Two",
    91: "National League",
    13: "Scottish Premiership",
    3: "La Liga",
    38: "La Liga 2",
    5: "Bundesliga",
    94: "Bundesliga 2",
    4: "Serie A",
    100: "Serie B",
    6: "Ligue 1",
    89: "Ligue 2",
    10: "Eredivisie",
    108: "Eerste Divisie",
    2: "Primeira Liga",
    14: "Belgium First Division A",
    11: "Super Lig",
    24: "Super League Greece",
    84: "Danish Superliga",
    15: "Swiss Super League",
}

LEAGUE_NAME_TO_BSD_ID: dict[str, int] = {v: k for k, v in AVAILABLE_LEAGUE_IDS.items()}

LEAGUE_ID_TO_DIV: dict[int, str] = {
    1: "E0",
    12: "E1",
    86: "E2",
    87: "E3",
    91: "EC",
    13: "SC0",
    3: "SP1",
    38: "SP2",
    5: "D1",
    94: "D2",
    4: "I1",
    100: "I2",
    6: "F1",
    89: "F2",
    10: "N1",
    108: "N2",
    2: "P1",
    14: "B1",
    11: "T1",
    24: "G1",
    84: "DNK",
    15: "SWZ",
}

BASE_LEAGUE_TO_COUNTRY: dict[str, str] = {
    "Premier League": "england",
    "Championship": "england",
    "League One": "england",
    "League Two": "england",
    "National League": "england",
    "Scottish Premiership": "scotland",
    "Scottish League One": "scotland",
    "La Liga": "spain",
    "La Liga 2": "spain",
    "Bundesliga": "germany",
    "Bundesliga 2": "germany",
    "Serie A": "italy",
    "Serie B": "italy",
    "Ligue 1": "france",
    "Ligue 2": "france",
    "Eredivisie": "netherlands",
    "Eerste Divisie": "netherlands",
    "Primeira Liga": "portugal",
    "Belgium First Division A": "belgium",
    "Super Lig": "turkey",
    "Super League Greece": "greece",
    "Danish Superliga": "denmark",
    "Swiss Super League": "switzerland",
}

LEAGUE_ORDER: list[str] = list(AVAILABLE_LEAGUE_IDS.values())

# European (UEFA) & Domestic Cup competitions exported separately to cups.js
# (keeps data.js strictly domestic leagues while linking each cup to tracked domestic tiers).
EURO_TIER_1_LEAGUES: tuple[str, ...] = (
    "Premier League",
    "La Liga",
    "Bundesliga",
    "Serie A",
    "Ligue 1",
)
EURO_TIER_2_LEAGUES: tuple[str, ...] = (
    "Primeira Liga",
    "Eredivisie",
    "Belgium First Division A",
    "Super Lig",
    "Scottish Premiership",
    "Super League Greece",
    "Danish Superliga",
    "Swiss Super League",
)
EURO_TIER_3_LEAGUES: tuple[str, ...] = (
    "Championship",
    "La Liga 2",
    "Bundesliga 2",
    "Serie B",
    "Ligue 2",
    "Eerste Divisie",
)
EURO_TIER_4_LEAGUES: tuple[str, ...] = (
    "League One",
    "League Two",
    "National League",
    "Scottish League One",
)

CUP_COMPETITIONS: dict[int, dict[str, Any]] = {
    7: {
        "name": "Champions League",
        "short_code": "UCL",
        "group": "europe",
        "div": "UCL",
        "country": "europe",
        "min_date": "2026-09-01",
        "untracked_tier": 2,
        "domestic_tiers": list(EURO_TIER_1_LEAGUES),
    },
    8: {
        "name": "Europa League",
        "short_code": "UEL",
        "group": "europe",
        "div": "UEL",
        "country": "europe",
        "min_date": "2026-09-01",
        "untracked_tier": 3,
        "domestic_tiers": list(EURO_TIER_1_LEAGUES),
    },
    83: {
        "name": "Conference League",
        "short_code": "UECL",
        "group": "europe",
        "div": "UECL",
        "country": "europe",
        "min_date": "2026-09-01",
        "untracked_tier": 3,
        "domestic_tiers": list(EURO_TIER_1_LEAGUES),
    },
    39: {
        "name": "FA Cup",
        "div": "ENC",
        "country": "england",
        "domestic_tiers": [
            "Premier League",
            "Championship",
            "League One",
            "League Two",
            "National League",
        ],
    },
    40: {
        "name": "Carabao Cup",
        "div": "ENL",
        "country": "england",
        "domestic_tiers": [
            "Premier League",
            "Championship",
            "League One",
            "League Two",
        ],
    },
    41: {
        "name": "Copa del Rey",
        "div": "SPC",
        "country": "spain",
        "domestic_tiers": ["La Liga", "La Liga 2"],
    },
    42: {
        "name": "Coppa Italia",
        "div": "ITC",
        "country": "italy",
        "domestic_tiers": ["Serie A", "Serie B"],
    },
    43: {
        "name": "DFB Pokal",
        "div": "DEC",
        "country": "germany",
        "domestic_tiers": ["Bundesliga", "Bundesliga 2"],
    },
    44: {
        "name": "Coupe de France",
        "div": "FRC",
        "country": "france",
        "domestic_tiers": ["Ligue 1", "Ligue 2"],
    },
    92: {
        "name": "Taça de Portugal",
        "div": "PTC",
        "country": "portugal",
        "domestic_tiers": ["Primeira Liga"],
    },
    93: {
        "name": "Taça da Liga",
        "div": "PTL",
        "country": "portugal",
        "domestic_tiers": ["Primeira Liga"],
    },
    110: {
        "name": "Ziraat Turkiye Kupasi",
        "div": "TRC",
        "country": "turkey",
        "domestic_tiers": ["Super Lig"],
    },
}

for _cup_cfg in CUP_COMPETITIONS.values():
    BASE_LEAGUE_TO_COUNTRY[_cup_cfg["name"]] = _cup_cfg["country"]

# All 23 base leagues tracked (used for --leagues audit mode)
TRACKED_LEAGUES: list[dict[str, Any]] = [
    {"name": "Premier League", "countries": ["england", "united kingdom", "uk", "gb"], "aliases": ["premier league", "english premier league", "epl"]},
    {"name": "Championship", "countries": ["england", "united kingdom", "uk", "gb"], "aliases": ["championship", "efl championship", "english championship"]},
    {"name": "League One", "countries": ["england", "united kingdom", "uk", "gb"], "aliases": ["league one", "efl league one", "english league one"]},
    {"name": "League Two", "countries": ["england", "united kingdom", "uk", "gb"], "aliases": ["league two", "efl league two", "english league two"]},
    {"name": "National League", "countries": ["england", "united kingdom", "uk", "gb"], "aliases": ["national league", "vanarama national league", "english national league"]},
    {"name": "Scottish Premiership", "countries": ["scotland"], "aliases": ["scottish premiership", "premiership"]},
    {"name": "Scottish League One", "countries": ["scotland"], "aliases": ["scottish league one", "league one", "league 1", "scottish league 1"]},
    {"name": "La Liga", "countries": ["spain"], "aliases": ["la liga", "laliga", "laliga ea sports", "primera division"]},
    {"name": "La Liga 2", "countries": ["spain"], "aliases": ["la liga 2", "laliga 2", "laliga2", "laliga hypermotion", "segunda division"]},
    {"name": "Bundesliga", "countries": ["germany"], "aliases": ["bundesliga", "1 bundesliga"]},
    {"name": "Bundesliga 2", "countries": ["germany"], "aliases": ["bundesliga 2", "2 bundesliga"]},
    {"name": "Serie A", "countries": ["italy"], "aliases": ["serie a"]},
    {"name": "Serie B", "countries": ["italy"], "aliases": ["serie b"]},
    {"name": "Ligue 1", "countries": ["france"], "aliases": ["ligue 1", "ligue 1 mcdonalds", "ligue 1 uber eats"]},
    {"name": "Ligue 2", "countries": ["france"], "aliases": ["ligue 2", "ligue 2 bkt"]},
    {"name": "Eredivisie", "countries": ["netherlands", "holland"], "aliases": ["eredivisie"]},
    {"name": "Eerste Divisie", "countries": ["netherlands", "holland"], "aliases": ["eerste divisie", "keuken kampioen divisie"]},
    {"name": "Primeira Liga", "countries": ["portugal"], "aliases": ["primeira liga", "liga portugal", "liga portugal betclic"]},
    {"name": "Belgium First Division A", "countries": ["belgium"], "aliases": ["belgium first division a", "first division a", "pro league", "jupiler pro league", "belgian pro league"]},
    {"name": "Super Lig", "countries": ["turkey", "turkiye"], "aliases": ["super lig", "trendyol super lig"]},
    {"name": "Super League Greece", "countries": ["greece"], "aliases": ["super league greece", "super league", "super league 1", "stoiximan super league"]},
    {"name": "Danish Superliga", "countries": ["denmark"], "aliases": ["danish superliga", "superliga", "3f superliga"]},
    {"name": "Swiss Super League", "countries": ["switzerland"], "aliases": ["swiss super league", "super league", "credit suisse super league", "brack super league"]},
]

# Explicit BSD full club name (normalized) -> canonical football-data.co.uk / data.js name
BSD_TEAM_ALIASES: dict[str, str] = {
    # England
    "manchester united": "Man United",
    "manchester city": "Man City",
    "nottingham forest": "Nott'm Forest",
    "wolverhampton wanderers": "Wolves",
    "wolverhampton": "Wolves",
    "west bromwich albion": "West Brom",
    "west ham united": "West Ham",
    "tottenham hotspur": "Tottenham",
    "newcastle united": "Newcastle",
    "brighton hove albion": "Brighton",
    "queens park rangers": "QPR",
    "sheffield wednesday": "Sheffield Weds",
    "sheffield united": "Sheffield United",
    "milton keynes dons": "Milton Keynes Dons",
    "preston north end": "Preston",
    "oxford united": "Oxford",
    "cambridge united": "Cambridge",
    "peterborough united": "Peterborough",
    "rotherham united": "Rotherham",
    "colchester united": "Colchester",
    "carlisle united": "Carlisle",
    "hartlepool united": "Hartlepool",
    "scunthorpe united": "Scunthorpe",
    "sutton united": "Sutton",
    "boston united": "Boston Utd",
    "southend united": "Southend",
    "torquay united": "Torquay",
    "maidenhead united": "Maidenhead",
    "harrogate town": "Harrogate",
    "luton town": "Luton",
    "ipswich town": "Ipswich",
    "huddersfield town": "Huddersfield",
    "mansfield town": "Mansfield",
    "swindon town": "Swindon",
    "crawley town": "Crawley Town",
    "cheltenham town": "Cheltenham",
    "grimsby town": "Grimsby",
    "northampton town": "Northampton",
    "shrewsbury town": "Shrewsbury",
    "fleetwood town": "Fleetwood Town",
    "aldershot town": "Aldershot",
    "yeovil town": "Yeovil",
    "fc halifax town": "Halifax",
    "halifax town": "Halifax",
    "hull city": "Hull",
    "coventry city": "Coventry",
    "norwich city": "Norwich",
    "cardiff city": "Cardiff",
    "bristol city": "Bristol City",
    "stoke city": "Stoke",
    "swansea city": "Swansea",
    "birmingham city": "Birmingham",
    "lincoln city": "Lincoln",
    "leicester city": "Leicester",
    "bradford city": "Bradford",
    "exeter city": "Exeter",
    "salford city": "Salford",
    "york city": "York",
    "leeds united": "Leeds",
    "derby county": "Derby",
    "stockport county": "Stockport",
    "newport county": "Newport County",
    "notts county": "Notts County",
    "charlton athletic": "Charlton",
    "wigan athletic": "Wigan",
    "oldham athletic": "Oldham",
    "crewe alexandra": "Crewe",
    "bolton wanderers": "Bolton",
    "wycombe wanderers": "Wycombe",
    "doncaster rovers": "Doncaster",
    "tranmere rovers": "Tranmere",
    "bristol rovers": "Bristol Rvs",
    "forest green rovers": "Forest Green",
    "blackburn rovers": "Blackburn",
    "plymouth argyle": "Plymouth",
    "burton albion": "Burton",
    "accrington stanley": "Accrington",
    "liverpool fc": "Liverpool",
    "afc bournemouth": "Bournemouth",
    "afc wimbledon": "AFC Wimbledon",
    "afc fylde": "AFC Fylde",
    "barrow afc": "Barrow",
    "altrincham fc": "Altrincham",
    "worthing fc": "Worthing",
    "kidderminster harriers": "Kidderminster",
    "dagenham redbridge": "Dag and Red",
    "ebbsfleet united": "Ebbsfleet",
    "boreham wood": "Boreham Wood",
    "braintree town": "Braintree Town",
    "solihull moors": "Solihull",
    # Scotland
    "heart of midlothian": "Hearts",
    "dundee fc": "Dundee",
    "falkirk fc": "Falkirk",
    "st johnstone": "St Johnstone",
    "st mirren": "St Mirren",
    "ross county": "Ross County",
    "inverness caledonian thistle": "Inverness C",
    # Spain
    "atletico madrid": "Ath Madrid",
    "club atletico de madrid": "Ath Madrid",
    "athletic club": "Ath Bilbao",
    "athletic bilbao": "Ath Bilbao",
    "real betis": "Betis",
    "celta vigo": "Celta",
    "rc celta": "Celta",
    "deportivo alaves": "Alaves",
    "deportivo de a coruna": "La Coruna",
    "deportivo la coruna": "La Coruna",
    "rayo vallecano": "Vallecano",
    "rcd espanyol": "Espanol",
    "espanyol": "Espanol",
    "rcd mallorca": "Mallorca",
    "real sociedad": "Sociedad",
    "real sociedad b": "Sociedad B",
    "real valladolid": "Valladolid",
    "real oviedo": "Oviedo",
    "real zaragoza": "Zaragoza",
    "real sporting": "Sp Gijon",
    "sporting gijon": "Sp Gijon",
    "racing de santander": "Santander",
    "racing santander": "Santander",
    "real racing club": "Santander",
    "celta fortuna": "Celta B",
    "racing de ferrol": "Ferrol",
    "sd huesca": "Huesca",
    "sd eibar": "Eibar",
    "ud las palmas": "Las Palmas",
    "ud almeria": "Almeria",
    "cd tenerife": "Tenerife",
    "cd leganes": "Leganes",
    "cd mirandes": "Mirandes",
    "cd castellon": "Castellon",
    "cd eldense": "Eldense",
    "cd alaves": "Alaves",
    "ce sabadell": "Sabadell",
    "ca osasuna": "Osasuna",
    "cf burgos": "Burgos",
    "burgos cf": "Burgos",
    "burgos club de futbol": "Burgos",
    "ad ceuta": "Ceuta",
    "ad ceuta fc": "Ceuta",
    "cordoba cf": "Cordoba",
    "elche cf": "Elche",
    "levante ud": "Levante",
    "malaga cf": "Malaga",
    "granada cf": "Granada",
    "cadiz cf": "Cadiz",
    "fc cartagena": "Cartagena",
    "albacete balompie": "Albacete",
    "fc andorra": "Andorra",
    "sd amorebieta": "Amorebieta",
    # Germany
    "fc bayern munchen": "Bayern Munich",
    "bayern munchen": "Bayern Munich",
    "borussia dortmund": "Dortmund",
    "borussia m gladbach": "M'gladbach",
    "borussia monchengladbach": "M'gladbach",
    "bayer 04 leverkusen": "Leverkusen",
    "bayer leverkusen": "Leverkusen",
    "eintracht frankfurt": "Ein Frankfurt",
    "tsg hoffenheim": "Hoffenheim",
    "tsg 1899 hoffenheim": "Hoffenheim",
    "1 fc union berlin": "Union Berlin",
    "1 fc koln": "FC Koln",
    "1 fsv mainz 05": "Mainz",
    "fsv mainz 05": "Mainz",
    "fc augsburg": "Augsburg",
    "sc freiburg": "Freiburg",
    "vfb stuttgart": "Stuttgart",
    "vfl wolfsburg": "Wolfsburg",
    "sv werder bremen": "Werder Bremen",
    "1 fc heidenheim": "Heidenheim",
    "1 fc heidenheim 1846": "Heidenheim",
    "fc st pauli": "St Pauli",
    "vfl bochum 1848": "Bochum",
    "vfl bochum": "Bochum",
    "fc schalke 04": "Schalke 04",
    "hertha bsc": "Hertha",
    "hamburger sv": "Hamburg",
    "hannover 96": "Hannover",
    "fortuna dusseldorf": "Fortuna Dusseldorf",
    "karlsruher sc": "Karlsruhe",
    "1 fc kaiserslautern": "Kaiserslautern",
    "1 fc nurnberg": "Nurnberg",
    "1 fc magdeburg": "Magdeburg",
    "sc paderborn 07": "Paderborn",
    "spvgg greuther furth": "Greuther Furth",
    "sv darmstadt 98": "Darmstadt",
    "sv 07 elversberg": "Elversberg",
    "ssv jahn regensburg": "Regensburg",
    "ssv ulm 1846": "Ulm",
    "preussen munster": "Preussen Munster",
    "eintracht braunschweig": "Braunschweig",
    "holstein kiel": "Holstein Kiel",
    "arminia bielefeld": "Bielefeld",
    "dynamo dresden": "Dresden",
    "sg dynamo dresden": "Dresden",
    "energie cottbus": "Cottbus",
    "hansa rostock": "Hansa Rostock",
    # Italy
    "ac milan": "Milan",
    "fc internazionale": "Inter",
    "inter milan": "Inter",
    "as roma": "Roma",
    "ssc napoli": "Napoli",
    "ss lazio": "Lazio",
    "hellas verona": "Verona",
    "acf fiorentina": "Fiorentina",
    "atalanta bc": "Atalanta",
    "bologna fc": "Bologna",
    "torino fc": "Torino",
    "genoa cfc": "Genoa",
    "cagliari calcio": "Cagliari",
    "udinese calcio": "Udinese",
    "us lecce": "Lecce",
    "empoli fc": "Empoli",
    "parma calcio 1913": "Parma",
    "como 1907": "Como",
    "venezia fc": "Venezia",
    "ac monza": "Monza",
    "l r vicenza": "Vicenza",
    "lr vicenza": "Vicenza",
    "fc sudtirol": "Sudtirol",
    "virtus entella": "Entella",
    "juve stabia": "Juve Stabia",
    "us cremonese": "Cremonese",
    "us catanzaro": "Catanzaro",
    "us sassuolo": "Sassuolo",
    "us salernitana": "Salernitana",
    "ssc bari": "Bari",
    "palermo fc": "Palermo",
    "pisa sc": "Pisa",
    "spezia calcio": "Spezia",
    "frosinone calcio": "Frosinone",
    "brescia calcio": "Brescia",
    "cesena fc": "Cesena",
    "modena fc": "Modena",
    "mantova 1911": "Mantova",
    "ac reggiana": "Reggiana",
    "cosenza calcio": "Cosenza",
    "as cittadella": "Cittadella",
    "carrarese calcio": "Carrarese",
    "us avellino": "Avellino",
    "us avellino 1912": "Avellino",
    # France
    "paris saint germain": "Paris SG",
    "olympique lyonnais": "Lyon",
    "olympique de marseille": "Marseille",
    "as monaco": "Monaco",
    "losc lille": "Lille",
    "rc lens": "Lens",
    "rc strasbourg": "Strasbourg",
    "rc strasbourg alsace": "Strasbourg",
    "ogc nice": "Nice",
    "aj auxerre": "Auxerre",
    "stade brestois": "Brest",
    "stade brestois 29": "Brest",
    "stade rennais": "Rennes",
    "stade de reims": "Reims",
    "stade lavallois": "Laval",
    "stade malherbe caen": "Caen",
    "sm caen": "Caen",
    "as saint etienne": "St Etienne",
    "saint etienne": "St Etienne",
    "fc nantes": "Nantes",
    "toulouse fc": "Toulouse",
    "montpellier hsc": "Montpellier",
    "angers sco": "Angers",
    "le havre ac": "Le Havre",
    "fc lorient": "Lorient",
    "fc metz": "Metz",
    "paris fc": "Paris FC",
    "clermont foot": "Clermont",
    "grenoble foot 38": "Grenoble",
    "es troyes ac": "Troyes",
    "estac troyes": "Troyes",
    "sc bastia": "Bastia",
    "ac ajaccio": "Ajaccio",
    "amiens sc": "Amiens",
    "ea guingamp": "Guingamp",
    "pau fc": "Pau FC",
    "rodez af": "Rodez",
    "fc annecy": "Annecy",
    "usl dunkerque": "Dunkerque",
    "red star fc": "Red Star",
    "fc martigues": "Martigues",
    "us boulogne cote d opale": "Boulogne",
    "boulogne sur mer": "Boulogne",
    "fc chambly oise": "Chambly",
    "nimes olympique": "Nimes",
    # Netherlands
    "psv eindhoven": "PSV Eindhoven",
    "afc ajax": "Ajax",
    "feyenoord rotterdam": "Feyenoord",
    "az alkmaar": "AZ Alkmaar",
    "fc twente": "Twente",
    "fc utrecht": "Utrecht",
    "fc groningen": "Groningen",
    "sc heerenveen": "Heerenveen",
    "nec nijmegen": "Nijmegen",
    "pec zwolle": "Zwolle",
    "sc cambuur": "Cambuur",
    "sc telstar": "Telstar",
    "sparta rotterdam": "Sparta Rotterdam",
    "go ahead eagles": "Go Ahead Eagles",
    "fortuna sittard": "For Sittard",
    "heracles almelo": "Heracles",
    "nac breda": "NAC Breda",
    "rkc waalwijk": "Waalwijk",
    "willem ii": "Willem II",
    "willem ii tilburg": "Willem II",
    "almere city fc": "Almere City",
    "excelsior rotterdam": "Excelsior",
    "fc volendam": "Volendam",
    "fc emmen": "FC Emmen",
    "ado den haag": "Den Haag",
    "vvv-venlo": "VVV Venlo",
    "vvv venlo": "VVV Venlo",
    "de graafschap": "De Graafschap",
    "fc den bosch": "FC Den Bosch",
    "fc dordrecht": "FC Dordrecht",
    "fc eindhoven": "FC Eindhoven",
    "helmond sport": "Helmond Sport",
    "mvv maastricht": "MVV Maastricht",
    "roda jc kerkrade": "Roda JC",
    "roda jc": "Roda JC",
    "top oss": "TOP Oss",
    "jong ajax": "Jong Ajax",
    "jong az alkmaar": "Jong AZ",
    "jong az": "Jong AZ",
    "jong fc utrecht": "Jong Utrecht",
    "jong utrecht": "Jong Utrecht",
    "jong psv eindhoven": "Jong PSV",
    "jong psv": "Jong PSV",
    # Portugal
    "sporting cp": "Sp Lisbon",
    "sporting lisbon": "Sp Lisbon",
    "sl benfica": "Benfica",
    "fc porto": "Porto",
    "sc braga": "Sp Braga",
    "sporting braga": "Sp Braga",
    "academico viseu fc": "Academico Viseu",
    "academico viseu": "Academico Viseu",
    "vitoria sc": "Guimaraes",
    "vitoria de guimaraes": "Guimaraes",
    "fc famalicao": "Famalicao",
    "rio ave fc": "Rio Ave",
    "gil vicente fc": "Gil Vicente",
    "moreirense fc": "Moreirense",
    "casa pia ac": "Casa Pia",
    "estoril praia": "Estoril",
    "boavista fc": "Boavista",
    "fc arouca": "Arouca",
    "cd santa clara": "Santa Clara",
    "cd nacional": "Nacional",
    "sc farense": "Farense",
    "cf estrela da amadora": "Estrela",
    "cf estrela amadora": "Estrela",
    "estrela amadora": "Estrela",
    "cs maritimo": "Maritimo",
    "pacos de ferreira": "Pacos Ferreira",
    "fc pacos de ferreira": "Pacos Ferreira",
    "portimonense sad": "Portimonense",
    "avs futebol sad": "AVS",
    "cd tondela": "Tondela",
    "fc alverca": "Alverca",
    # Belgium
    "club brugge kv": "Club Brugge",
    "cercle brugge ksv": "Cercle Brugge",
    "krc genk": "Genk",
    "kaa gent": "Gent",
    "rsc anderlecht": "Anderlecht",
    "royal antwerp fc": "Antwerp",
    "royale union saint gilloise": "St. Gilloise",
    "union saint gilloise": "St. Gilloise",
    "standard liege": "Standard",
    "standard de liege": "Standard",
    "rc sporting charleroi": "Charleroi",
    "sporting charleroi": "Charleroi",
    "sint truidense vv": "St Truiden",
    "kv mechelen": "Mechelen",
    "kvc westerlo": "Westerlo",
    "oud heverlee leuven": "OH Leuven",
    "oh leuven": "OH Leuven",
    "kv kortrijk": "Kortrijk",
    "fcv dender eh": "Dender",
    "k beerschot va": "Beerschot VA",
    "sv zulte waregem": "Waregem",
    "raal la louviere": "RAAL La Louviere",
    "sk beveren": "Beveren",
    "lommel sk": "Lommel SK",
    # Turkey
    "galatasaray sk": "Galatasaray",
    "fenerbahce sk": "Fenerbahce",
    "besiktas jk": "Besiktas",
    "trabzonspor": "Trabzonspor",
    "istanbul basaksehir": "Buyuksehyr",
    "basaksehir fk": "Buyuksehyr",
    "caykur rizespor": "Rizespor",
    "gaziantep fk": "Gaziantep",
    "genclerbirligi": "Genclerbirligi",
    "kasimpasa": "Kasimpasa",
    "erzurumspor fk": "Erzurumspor",
    "corum fk": "Corum",
    "konyaspor": "Konyaspor",
    "alanyaspor": "Alanyaspor",
    "antalyaspor": "Antalyaspor",
    "kayserispor": "Kayserispor",
    "sivasspor": "Sivasspor",
    "samsunspor": "Samsunspor",
    "hatayspor": "Hatayspor",
    "adana demirspor": "Ad. Demirspor",
    "eyupspor": "Eyupspor",
    "goztepe": "Goztep",
    "bodrum fk": "Bodrumspor",
    "bodrumspor": "Bodrumspor",
    "fatih karagumruk": "Karagumruk",
    "kocaelispor": "Kocaelispor",
    "amedspor": "Amedspor",
    "mke ankaragucu": "Ankaragucu",
    # Greece
    "aek athens": "AEK",
    "olympiacos fc": "Olympiakos",
    "olympiacos": "Olympiakos",
    "panathinaikos": "Panathinaikos",
    "paok": "PAOK",
    "paok thessaloniki": "PAOK",
    "aris thessaloniki": "Aris",
    "asteras tripolis": "Asteras Tripolis",
    "asteras aktor": "Asteras Tripolis",
    "atromitos athens": "Atromitos",
    "aps atromitos athinon": "Atromitos",
    "ofi crete": "OFI Crete",
    "volos nps": "Volos NFC",
    "nps volos": "Volos NFC",
    "pot iraklis": "Iraklis",
    "panetolikos": "Panetolikos",
    "gfs panetolikos": "Panetolikos",
    "panserraikos": "Panserraikos",
    "pas lamia": "Lamia",
    "lamia": "Lamia",
    "levadiakos": "Levadeiakos",
    "apo levadiakos": "Levadeiakos",
    "ae kifisia": "Kifisia",
    "athens kallithea": "Kallithea",
    "ae larissa": "Larisa",
    "ps kalamata": "Kalamata",
}

FINISHED_STATUSES = {
    "finished",
    "ft",
    "aet",
    "pen",
    "penalties",
    "after_penalties",
    "ended",
    "complete",
    "completed",
}

UPCOMING_STATUSES = {
    "notstarted",
    "not started",
    "scheduled",
    "ns",
    "upcoming",
    "tbd",
}


def norm(text: str | None) -> str:
    if not text:
        return ""
    s = str(text).replace("ı", "i").replace("İ", "I")
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode("ascii")
    s = s.lower().strip()
    s = re.sub(r"[^a-z0-9]+", " ", s).strip()
    return s


def strip_club_noise(text: str) -> str:
    n = norm(text)
    n = re.sub(
        r"\b(fc|afc|sc|sv|cd|ce|cf|ca|ud|sd|rc|rcd|as|ac|us|ss|ssc|ogc|aj|losc|vfl|vfb|tsg|fsv|krc|kv|kvc|kaa|rsc|sk|jk|fk|cf|sl|sm|ea|es|usl|spvgg|ssv|1|04|05|07|1846|1848|1899|1907|1911|1913|29|38|96|98)\b",
        " ",
        n,
    )
    return re.sub(r"\s+", " ", n).strip()


def base_league(name: str) -> str:
    return re.sub(r"\s+\d{2}/\d{2}$", "", name).strip()


def fetch_json(url: str, api_key: str, retries: int = 1, timeout: int = 15) -> Any:
    last_exc: Exception | None = None
    for attempt in range(retries + 1):
        req = urllib.request.Request(
            url,
            headers={
                "Authorization": f"Token {api_key}",
                "Accept": "application/json",
                "User-Agent": "FootyStats-Analyser/1.0",
            },
        )
        try:
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                return json.loads(resp.read().decode("utf-8"))
        except urllib.error.HTTPError as exc:
            last_exc = exc
            if exc.code in (429, 502, 503, 504) and attempt < retries:
                time.sleep(0.5 * (2 ** attempt))
                continue
            raise
        except Exception as exc:
            last_exc = exc
            if attempt < retries:
                time.sleep(0.5 * (2 ** attempt))
                continue
            raise
    if last_exc:
        raise last_exc
    return None


def fetch_paginated(
    endpoints: list[str],
    api_key: str,
    params: dict[str, str] | None = None,
    list_keys: tuple[str, ...] = ("results", "data", "events", "leagues"),
) -> tuple[str, list[dict[str, Any]]]:
    errors: list[str] = []
    for base_ep in endpoints:
        eff_params = dict(params or {})
        if "/api/v2/" in base_ep:
            if "league" in eff_params and "league_id" not in eff_params:
                eff_params["league_id"] = eff_params.pop("league")
            eff_params.setdefault("limit", "200")
        qs = f"?{urllib.parse.urlencode(eff_params)}" if eff_params else ""
        start_url = f"{base_ep}{qs}"
        try:
            url: str | None = start_url
            items: list[dict[str, Any]] = []
            seen_urls: set[str] = set()
            while url and url not in seen_urls:
                seen_urls.add(url)
                data = fetch_json(url, api_key)
                if isinstance(data, list):
                    items.extend(data)
                    url = None
                elif isinstance(data, dict):
                    batch = None
                    for key in list_keys:
                        if isinstance(data.get(key), list):
                            batch = data[key]
                            break
                    if batch:
                        items.extend(batch)
                    next_url = data.get("next")
                    if next_url and isinstance(next_url, str):
                        url = next_url if next_url.startswith("http") else f"{BASE_URL}{next_url}"
                    else:
                        url = None
                else:
                    url = None
            return start_url, items
        except urllib.error.HTTPError as e:
            body = ""
            try:
                body = e.read().decode("utf-8", errors="replace")[:200]
            except Exception:
                pass
            errors.append(f"{start_url} -> HTTP {e.code}: {body}")
        except Exception as e:
            errors.append(f"{start_url} -> {type(e).__name__}: {e}")

    raise RuntimeError("Failed to fetch from BSD API:\n" + "\n".join(errors))


def extract_country(league: dict[str, Any]) -> str:
    c = league.get("country")
    if isinstance(c, dict):
        return str(c.get("name") or c.get("code") or "")
    return str(c or league.get("country_name") or "")


def extract_league_id(event: dict[str, Any]) -> int | None:
    lg = event.get("league")
    raw = lg.get("id") if isinstance(lg, dict) else (lg if isinstance(lg, int) else event.get("league_id"))
    if raw is None:
        return None
    try:
        return int(raw)
    except (TypeError, ValueError):
        return None


def extract_team_name(event: dict[str, Any], side: str) -> str:
    val = event.get(f"{side}_team")
    if isinstance(val, dict):
        return str(val.get("name") or val.get("short_name") or "?")
    if val:
        return str(val)
    obj = event.get(f"{side}_team_obj")
    if isinstance(obj, dict):
        return str(obj.get("name") or obj.get("short_name") or "?")
    return "?"


def extract_team_short_name(event: dict[str, Any], side: str) -> str:
    obj = event.get(f"{side}_team_obj")
    if isinstance(obj, dict) and obj.get("short_name"):
        return str(obj["short_name"]).strip()
    return ""


def extract_score(event: dict[str, Any]) -> tuple[Any, Any, Any, Any]:
    h = event.get("home_score")
    a = event.get("away_score")
    ht_h = event.get("home_score_ht")
    ht_a = event.get("away_score_ht")

    if ht_h is None:
        ht_h = event.get("home_ht_score", event.get("ht_home_score"))
    if ht_a is None:
        ht_a = event.get("away_score_ht", event.get("away_ht_score", event.get("ht_away_score")))

    score_obj = event.get("score")
    if isinstance(score_obj, dict):
        if h is None:
            h = score_obj.get("home")
        if a is None:
            a = score_obj.get("away")
        if ht_h is None and isinstance(score_obj.get("halftime"), dict):
            ht_h = score_obj["halftime"].get("home")
            ht_a = score_obj["halftime"].get("away")
    return h, a, ht_h, ht_a


def extract_corners(event: dict[str, Any]) -> tuple[Any, Any]:
    hc = event.get("home_corners")
    ac = event.get("away_corners")
    if hc is not None and ac is not None:
        return hc, ac
    stats = event.get("live_stats") or event.get("statistics") or event.get("stats")
    if isinstance(stats, dict):
        home_s = stats.get("home") if isinstance(stats.get("home"), dict) else {}
        away_s = stats.get("away") if isinstance(stats.get("away"), dict) else {}
        hc = home_s.get("corner_kicks", home_s.get("corners"))
        ac = away_s.get("corner_kicks", away_s.get("corners"))
        if hc is not None and ac is not None:
            return hc, ac
    return None, None


def extract_kickoff_hm(event: dict[str, Any]) -> str:
    raw = str(event.get("event_date") or event.get("date") or event.get("start_time") or "")
    m = re.search(r"T(\d{2}:\d{2})", raw)
    return m.group(1) if m else ""


def parse_iso_to_ddmmyyyy_and_hm(iso_str: str) -> tuple[str, str, str]:
    """Return (DD/MM/YYYY, HH:MM, YYYY-MM-DD) from an ISO timestamp."""
    m = re.match(r"^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}:\d{2}))?", str(iso_str or "").strip())
    if not m:
        return "", "TBD", ""
    yyyy, mm, dd, hm = m.groups()
    return f"{dd}/{mm}/{yyyy}", hm or "TBD", f"{yyyy}-{mm}-{dd}"


def is_finished(event: dict[str, Any]) -> bool:
    status = norm(str(event.get("status") or ""))
    h, a, _, _ = extract_score(event)
    if h is None or a is None:
        return False
    return status in FINISHED_STATUSES or "finished" in status


def is_upcoming(event: dict[str, Any]) -> bool:
    status = norm(str(event.get("status") or ""))
    if status in UPCOMING_STATUSES:
        return True
    if "postpone" in status or "cancel" in status or "abandon" in status:
        return False
    if status in FINISHED_STATUSES or "finished" in status:
        return False
    h, a, _, _ = extract_score(event)
    return h is None and a is None


def format_status(event: dict[str, Any]) -> str:
    raw_status = str(event.get("status") or "").strip()
    low = norm(raw_status)
    if low in FINISHED_STATUSES or "finished" in low:
        return "FT"
    if low in UPCOMING_STATUSES:
        hm = extract_kickoff_hm(event)
        return hm or "SCHED"
    minute = event.get("current_minute") or event.get("minute")
    if minute:
        return f"{minute}'"
    return raw_status.upper()[:8] or "—"


def safe_float_opt(val: Any) -> float | None:
    if val is None or val == "":
        return None
    try:
        f = float(val)
        return round(f, 2) if f > 0 else None
    except (TypeError, ValueError):
        return None


def safe_int_zero(val: Any) -> int:
    if val is None or val == "":
        return 0
    try:
        return int(round(float(val)))
    except (TypeError, ValueError):
        return 0


def load_local_logos(base_dir: Path) -> dict[str, str]:
    logos_path = base_dir / "logos.js"
    if not logos_path.exists():
        return {}
    text = logos_path.read_text(encoding="utf-8", errors="replace")
    m = re.search(r"var\s+TEAM_LOGOS\s*=\s*(\{.*?\});", text, re.S)
    if not m:
        return {}
    try:
        return json.loads(m.group(1))
    except Exception:
        return {}


class CanonicalTeamResolver:
    """Resolve BSD API club names to FootyStats canonical historical names."""

    def __init__(
        self,
        country_pools: dict[str, set[str]],
        global_pool: set[str],
    ) -> None:
        self.country_pools = country_pools
        self.global_pool = global_pool

        self._country_exact: dict[str, dict[str, str]] = {}
        self._country_stripped: dict[str, dict[str, list[str]]] = {}
        for country, names in country_pools.items():
            exact_map: dict[str, str] = {}
            stripped_map: dict[str, list[str]] = {}
            for name in sorted(names):
                exact_map[norm(name)] = name
                st = strip_club_noise(name)
                if st:
                    stripped_map.setdefault(st, []).append(name)
            self._country_exact[country] = exact_map
            self._country_stripped[country] = stripped_map

        self._global_exact: dict[str, str] = {norm(n): n for n in sorted(global_pool)}
        tracked_names: set[str] = set()
        for names in country_pools.values():
            tracked_names.update(names)
        g_stripped: dict[str, list[str]] = {}
        for name in sorted(tracked_names):
            st = strip_club_noise(name)
            if st:
                g_stripped.setdefault(st, []).append(name)
        self._tracked_stripped: dict[str, list[str]] = g_stripped
        self.unmatched: dict[tuple[str, str], str] = {}

    def resolve(self, raw_name: str, base_lg: str, short_name: str = "") -> str:
        name = str(raw_name or "").strip()
        if not name:
            return ""
        country = BASE_LEAGUE_TO_COUNTRY.get(base_lg, "")
        c_exact = self._country_exact.get(country, {})
        c_stripped = self._country_stripped.get(country, {})

        # 1. Exact match in country pool
        n = norm(name)
        if n in c_exact:
            return c_exact[n]

        # 2. Explicit BSD alias map
        alias = BSD_TEAM_ALIASES.get(n)
        if alias:
            return alias

        # 3. Short name exact match or alias
        if short_name:
            sn = norm(short_name)
            if sn in c_exact:
                return c_exact[sn]
            s_alias = BSD_TEAM_ALIASES.get(sn)
            if s_alias:
                return s_alias

        # 4. Global exact match (e.g. from logos.js or cross-country European comps)
        if n in self._global_exact:
            return self._global_exact[n]
        if country == "europe" and short_name:
            sn_g = norm(short_name)
            if sn_g in self._global_exact:
                return self._global_exact[sn_g]

        # 5. Stripped noise match within the same country (or tracked European pool for UEFA comps)
        stripped_pool = self._tracked_stripped if country == "europe" else c_stripped
        for candidate in (name, short_name):
            if not candidate:
                continue
            st = strip_club_noise(candidate)
            if st and st in stripped_pool and len(stripped_pool[st]) == 1:
                # Guard against matching a B-team to a first team
                cand_is_b = bool(re.search(r"(^| )b($| )", norm(candidate)))
                hit_is_b = bool(re.search(r"(^| )b($| )", norm(stripped_pool[st][0])))
                if cand_is_b == hit_is_b:
                    return stripped_pool[st][0]

        # 6. Fallback to clean BSD name and record for audit
        self.unmatched[(base_lg, name)] = short_name
        return name


def load_historical_csv_data(
    base_dir: Path,
) -> tuple[dict[str, list[list[Any]]], dict[str, set[str]], set[str]]:
    """Load 19/20-25/26 historical seasons from ./csv_cache/ (zero network calls if cached)."""
    cache_dir = base_dir / export_data.CACHE_DIR_NAME
    hist_by_league: dict[str, list[list[Any]]] = {}
    country_pools: dict[str, set[str]] = {}
    global_pool: set[str] = set()

    for url, league_name in export_data.LEAGUE_FILES.items():
        text = export_data.fetch_csv_text(url, cache_dir, refresh=False)
        if text is None:
            continue
        rows = export_data.parse_csv(text)
        matches: list[list[Any]] = []
        bl = base_league(league_name)
        country = BASE_LEAGUE_TO_COUNTRY.get(bl, "")
        for row in rows:
            m = export_data.match_to_compact(row)
            if not m[1] or not m[2] or not m[5]:
                continue
            matches.append(m)
            global_pool.add(m[1])
            global_pool.add(m[2])
            if country:
                country_pools.setdefault(country, set()).update((m[1], m[2]))
        hist_by_league[league_name] = matches

    # Also seed global pool from logos.js so newly promoted clubs align with existing badges
    for team_key in load_local_logos(base_dir).keys():
        global_pool.add(team_key)

    return hist_by_league, country_pools, global_pool


def extract_xg_from_stats(event_or_stats: dict[str, Any]) -> tuple[float | None, float | None]:
    """Extract (home_xg, away_xg) from flat event fields or BSD v2 /stats/ payload."""
    hxg = event_or_stats.get("actual_home_xg")
    axg = event_or_stats.get("actual_away_xg")
    stats = event_or_stats.get("live_stats") or event_or_stats.get("statistics") or event_or_stats.get("stats")
    if isinstance(stats, dict):
        home_s = stats.get("home") if isinstance(stats.get("home"), dict) else {}
        away_s = stats.get("away") if isinstance(stats.get("away"), dict) else {}
        if hxg is None:
            xg_h = home_s.get("xg")
            hxg = xg_h.get("actual") if isinstance(xg_h, dict) else None
            if hxg is None:
                hxg = home_s.get("expected_goals")
        if axg is None:
            xg_a = away_s.get("xg")
            axg = xg_a.get("actual") if isinstance(xg_a, dict) else None
            if axg is None:
                axg = away_s.get("expected_goals")
    out_h: float | None = None
    out_a: float | None = None
    if hxg is not None:
        try:
            out_h = round(float(hxg), 2)
        except (TypeError, ValueError):
            out_h = None
    if axg is not None:
        try:
            out_a = round(float(axg), 2)
        except (TypeError, ValueError):
            out_a = None
    return out_h, out_a


def extract_live_attack_stats(event: dict[str, Any]) -> dict[str, Any]:
    """Extract shots on target, big chances, and xGOT from BSD live_stats or v2 /stats/."""
    stats = event.get("live_stats") or event.get("statistics") or event.get("stats")
    if not isinstance(stats, dict):
        return {}
    home_s = stats.get("home") if isinstance(stats.get("home"), dict) else {}
    away_s = stats.get("away") if isinstance(stats.get("away"), dict) else {}
    out: dict[str, Any] = {}
    for side_prefix, bucket in (("h", home_s), ("a", away_s)):
        sot = bucket.get("shots_on_target")
        bc = bucket.get("big_chances")
        xgot = bucket.get("expected_goals_on_target")
        if sot is not None:
            try:
                out[f"{side_prefix}sot"] = int(sot)
            except (TypeError, ValueError):
                pass
        if bc is not None:
            try:
                out[f"{side_prefix}bc"] = int(bc)
            except (TypeError, ValueError):
                pass
        if xgot is not None:
            try:
                f = float(xgot)
                if f >= 0:
                    out[f"{side_prefix}xgot"] = round(f, 2)
            except (TypeError, ValueError):
                pass
    return out


STYLE_STAT_KEYS = ("hposs", "aposs", "hsh", "ash", "hsib", "asib", "hcr", "acr")
MAX_STYLE_BACKFILL_PER_RUN = 700


def extract_style_stats(event: dict[str, Any]) -> dict[str, Any]:
    """Extract play-style inputs (possession, total shots, shots inside box, crosses attempted) from BSD v2 /stats/."""
    stats = event.get("live_stats") or event.get("statistics") or event.get("stats")
    if not isinstance(stats, dict):
        return {}
    out: dict[str, Any] = {}
    for prefix in ("h", "a"):
        bucket = stats.get("home" if prefix == "h" else "away")
        if not isinstance(bucket, dict):
            continue
        for src, dst in (("ball_possession", "poss"), ("total_shots", "sh"), ("shots_inside_box", "sib")):
            val = bucket.get(src)
            try:
                if val is not None and float(val) >= 0:
                    out[f"{prefix}{dst}"] = int(round(float(val)))
            except (TypeError, ValueError):
                pass
        crosses = bucket.get("crosses")
        tot = crosses.get("total") if isinstance(crosses, dict) else crosses
        try:
            if tot is not None and float(tot) >= 0:
                out[f"{prefix}cr"] = int(round(float(tot)))
        except (TypeError, ValueError):
            pass
    return out


def extract_coach_profiles(event: dict[str, Any]) -> dict[str, Any] | None:
    """Compact BSD home/away coach tactical snapshot (point-in-time at fetch; used only forward-looking)."""
    out: dict[str, Any] = {}
    for side in ("home", "away"):
        c = event.get(f"{side}_coach")
        if not isinstance(c, dict) or c.get("id") is None:
            continue
        out[side[0]] = {
            "id": c.get("id"),
            "tp": c.get("tactical_profile"),
            "fm": c.get("preferred_formation"),
            "pr": c.get("pressing_intensity"),
            "dl": c.get("defensive_line"),
            "st": list(c.get("top_styles") or [])[:3],
        }
    return out or None


_PRESERVE_CACHED_KEYS = (
    *STYLE_STAT_KEYS,
    "style_checked",
    "home_corners",
    "away_corners",
    "actual_home_xg",
    "actual_away_xg",
    "hsot",
    "asot",
    "hbc",
    "abc",
    "hxgot",
    "axgot",
    "odds_home",
    "odds_draw",
    "odds_away",
    "odds_btts_yes",
    "odds_btts_no",
    "odds_over_25",
    "odds_under_25",
    "stats_v2",
    "stats_checked",
    "odds_checked",
)


def merge_slim_bsd_event(
    existing: dict[str, Any] | None,
    fresh: dict[str, Any],
) -> dict[str, Any]:
    """Merge refreshed event metadata without wiping previously enriched corners, xG, or odds."""
    if not isinstance(existing, dict):
        return fresh
    merged = dict(fresh)
    for k in _PRESERVE_CACHED_KEYS:
        if merged.get(k) is None and existing.get(k) is not None:
            merged[k] = existing[k]
    return merged


def _apply_v2_consensus_odds(target: dict[str, Any], odds_payload: dict[str, Any] | None) -> bool:
    """Copy BSD v2 /events/{id}/odds/ consensus prices onto an event dict."""
    if not isinstance(odds_payload, dict):
        return False
    odds = odds_payload.get("odds")
    if not isinstance(odds, dict):
        return False
    mapping = (
        ("home_win", "odds_home"),
        ("draw", "odds_draw"),
        ("away_win", "odds_away"),
        ("btts_yes", "odds_btts_yes"),
        ("btts_no", "odds_btts_no"),
        ("over_15_goals", "odds_over_15"),
        ("under_15_goals", "odds_under_15"),
        ("over_25_goals", "odds_over_25"),
        ("under_25_goals", "odds_under_25"),
        ("over_35_goals", "odds_over_35"),
        ("under_35_goals", "odds_under_35"),
    )
    found = False
    for src_k, dst_k in mapping:
        v = safe_float_opt(odds.get(src_k))
        if v is not None:
            target[dst_k] = v
            found = True
    return found


def enrich_finished_events_with_v2_stats(
    api_key: str,
    cached_events: dict[str, dict[str, Any]],
    candidate_eids: list[str],
    recent_cutoff_iso: str,
    fetch_odds: bool = False,
    odds_cutoff_iso: str = "",
    max_workers: int = 8,
) -> tuple[int, int, int]:
    """Fetch BSD v2 /events/{id}/stats/ (and optional closing /odds/) for finished events missing stats."""
    stats_targets: list[str] = []
    style_backfill: list[str] = []
    odds_targets: list[str] = []

    for eid in candidate_eids:
        ev = cached_events.get(eid)
        if not isinstance(ev, dict):
            continue
        ev_date = str(ev.get("event_date") or "")[:10]
        is_recent = bool(ev_date and ev_date >= recent_cutoff_iso)
        missing_cnr = ev.get("home_corners") is None or ev.get("away_corners") is None
        missing_xg = ev.get("actual_home_xg") is None and ev.get("actual_away_xg") is None
        checked = bool(ev.get("stats_checked"))

        # Fetch stats if corners are missing (never checked, or recent enough for late arrival)
        # or if a recent match hasn't been checked yet for v2 xG/attack stats.
        if (missing_cnr and (not checked or is_recent)) or (is_recent and not checked and missing_xg):
            stats_targets.append(eid)
        elif (
            not ev.get("style_checked")
            and ev.get("hsh") is None
            and len(style_backfill) < MAX_STYLE_BACKFILL_PER_RUN
        ):
            style_backfill.append(eid)

        if (
            fetch_odds
            and ev.get("odds_home") is None
            and not ev.get("odds_checked")
            and (not odds_cutoff_iso or (ev_date and ev_date >= odds_cutoff_iso))
        ):
            odds_targets.append(eid)

    stats_targets.extend(style_backfill)
    if not stats_targets and not odds_targets:
        return 0, 0, 0

    def _fetch_one_stats(eid: str) -> tuple[str, dict[str, Any] | None]:
        try:
            payload = fetch_json(f"{BASE_URL}/api/v2/events/{eid}/stats/", api_key)
            return eid, payload if isinstance(payload, dict) else None
        except Exception:
            return eid, None

    def _fetch_one_odds(eid: str) -> tuple[str, dict[str, Any] | None]:
        try:
            payload = fetch_json(f"{BASE_URL}/api/v2/events/{eid}/odds/", api_key)
            return eid, payload if isinstance(payload, dict) else None
        except Exception:
            return eid, None

    cnr_populated = 0
    stats_fetched = 0
    odds_populated = 0

    with concurrent.futures.ThreadPoolExecutor(max_workers=max_workers) as pool:
        stats_futs = [pool.submit(_fetch_one_stats, eid) for eid in stats_targets]
        odds_futs = [pool.submit(_fetch_one_odds, eid) for eid in odds_targets]

        for fut in concurrent.futures.as_completed(stats_futs):
            eid, payload = fut.result()
            ev = cached_events.get(eid)
            if not isinstance(ev, dict):
                continue
            if payload is None:
                continue
            stats_fetched += 1
            hc, ac = extract_corners(payload)
            if hc is not None and ac is not None:
                ev["home_corners"] = hc
                ev["away_corners"] = ac
                cnr_populated += 1
            hxg, axg = extract_xg_from_stats(payload)
            if hxg is not None:
                ev["actual_home_xg"] = hxg
            if axg is not None:
                ev["actual_away_xg"] = axg
            atk = extract_live_attack_stats(payload)
            if atk:
                ev.update(atk)
            style = extract_style_stats(payload)
            if style:
                ev.update(style)
            ev["style_checked"] = 1
            ev["stats_checked"] = 1
            if (hc is not None and ac is not None) or hxg is not None or atk:
                ev["stats_v2"] = 1

        for fut in concurrent.futures.as_completed(odds_futs):
            eid, payload = fut.result()
            ev = cached_events.get(eid)
            if not isinstance(ev, dict) or payload is None:
                continue
            if _apply_v2_consensus_odds(ev, payload):
                odds_populated += 1
            ev["odds_checked"] = 1

    return stats_fetched, cnr_populated, odds_populated


def load_or_fetch_venue_names(
    api_key: str,
    base_dir: Path,
    venue_ids: set[int],
    max_workers: int = 6,
) -> dict[int, str]:
    """Resolve BSD v2 venue_id -> stadium name using a persistent local cache."""
    if not venue_ids:
        return {}
    cache_dir = base_dir / BSD_CACHE_DIR
    cache_dir.mkdir(exist_ok=True)
    cache_path = cache_dir / BSD_VENUES_CACHE_FILE

    cached: dict[str, str] = {}
    if cache_path.exists():
        try:
            raw = json.loads(cache_path.read_text(encoding="utf-8"))
            if isinstance(raw, dict):
                cached = {str(k): str(v) for k, v in raw.items() if v}
        except Exception:
            cached = {}

    missing = [vid for vid in sorted(venue_ids) if str(vid) not in cached]
    dirty = False
    if len(missing) > 12:
        # Bulk-paginate /api/v2/venues/?limit=200 (~17 calls total) to populate cache once
        try:
            _, all_venues = fetch_paginated([f"{BASE_URL}/api/v2/venues/"], api_key)
            for v in all_venues:
                vid = v.get("id")
                name = str(v.get("name") or "").strip()
                if vid is not None and name:
                    cached[str(vid)] = name
                    dirty = True
            missing = [vid for vid in missing if str(vid) not in cached]
        except Exception:
            pass

    if missing:
        def _fetch_venue(vid: int) -> tuple[int, str | None]:
            try:
                data = fetch_json(f"{BASE_URL}/api/v2/venues/{vid}/", api_key)
                if isinstance(data, dict) and data.get("name"):
                    return vid, str(data["name"]).strip()
            except Exception:
                pass
            return vid, None

        with concurrent.futures.ThreadPoolExecutor(max_workers=max_workers) as pool:
            for vid, name in pool.map(_fetch_venue, missing):
                if name:
                    cached[str(vid)] = name
                    dirty = True

    if dirty:
        cache_path.write_text(json.dumps(cached, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

    return {int(k): v for k, v in cached.items() if k.isdigit()}


def enrich_upcoming_events_v2(
    api_key: str,
    events: list[dict[str, Any]],
    odds_cutoff_iso: str,
    near_cutoff_iso: str,
    predicted_ids: set[int] | None = None,
    max_workers: int = 6,
) -> tuple[int, int, int]:
    """Enrich BSD v2 upcoming events concurrently with /odds/, near-term /lineups/, and /metadata/."""
    odds_evs: list[dict[str, Any]] = []
    near_evs: list[dict[str, Any]] = []
    pred_set = predicted_ids or set()

    for ev in events:
        if ev.get("id") is None:
            continue
        eid = int(ev["id"])
        ev_date = str(ev.get("event_date") or "")[:10]
        if ev.get("odds_home") is None and ((ev_date and ev_date <= odds_cutoff_iso) or eid in pred_set):
            odds_evs.append(ev)
        if ev_date and ev_date <= near_cutoff_iso:
            near_evs.append(ev)

    if not odds_evs and not near_evs:
        return 0, 0, 0

    def _get_sub(eid: int, sub: str) -> tuple[int, str, dict[str, Any] | None]:
        try:
            data = fetch_json(f"{BASE_URL}/api/v2/events/{eid}/{sub}/", api_key)
            return eid, sub, data if isinstance(data, dict) else None
        except Exception:
            return eid, sub, None

    ev_by_id = {int(ev["id"]): ev for ev in events if ev.get("id") is not None}
    n_odds = 0
    n_inj = 0
    n_meta = 0

    tasks: list[tuple[int, str]] = []
    for ev in odds_evs:
        tasks.append((int(ev["id"]), "odds"))
    for ev in near_evs:
        eid = int(ev["id"])
        if ev.get("unavailable_players") is None:
            tasks.append((eid, "lineups"))
        if ev.get("funfacts") is None and ev.get("ai_preview") is None:
            tasks.append((eid, "metadata"))

    with concurrent.futures.ThreadPoolExecutor(max_workers=max_workers) as pool:
        futs = [pool.submit(_get_sub, eid, sub) for eid, sub in tasks]
        for fut in concurrent.futures.as_completed(futs):
            eid, sub, data = fut.result()
            ev = ev_by_id.get(eid)
            if not ev or not data:
                continue
            if sub == "odds":
                if _apply_v2_consensus_odds(ev, data):
                    n_odds += 1
            elif sub == "lineups":
                unavail = data.get("unavailable_players")
                if isinstance(unavail, dict):
                    ev["unavailable_players"] = unavail
                    if extract_injury_counts(ev):
                        n_inj += 1
                lu = data.get("lineups") if isinstance(data.get("lineups"), dict) else {}
                fmt = {
                    s[0]: lu[s].get("formation")
                    for s in ("home", "away")
                    if isinstance(lu.get(s), dict) and lu[s].get("formation")
                }
                if fmt:
                    ev["formations"] = fmt
            elif sub == "metadata":
                ff = data.get("funfacts")
                if isinstance(ff, list) and ff:
                    ev["funfacts"] = ff
                ap = data.get("ai_preview")
                if isinstance(ap, dict) and ap.get("text"):
                    ev["ai_preview"] = ap
                if (isinstance(ff, list) and ff) or (isinstance(ap, dict) and ap.get("text")):
                    n_meta += 1

    return n_odds, n_inj, n_meta


BSD_SQUAD_IMPORTANCE_FILE = "squad_importance.json"
SQUAD_TTL_DAYS = 7
POSITION_IMPACT = {"G": 1.25, "D": 0.95, "M": 1.0, "F": 1.1}


def squad_importance_from_payload(payload: dict[str, Any]) -> dict[str, Any]:
    """Compact per-player importance (0..1 starter share from apps_365d) + position for one team squad."""
    players = [p for p in (payload.get("players") or []) if isinstance(p, dict) and p.get("id") is not None]
    max_apps = max([int(p.get("apps_365d") or 0) for p in players] + [1])
    out: dict[str, list[Any]] = {}
    for p in players:
        imp = min(1.0, int(p.get("apps_365d") or 0) / max_apps)
        out[str(p["id"])] = [str(p.get("position") or "M")[:1], round(imp, 2)]
    return out


def _near_team_ids(events: list[dict[str, Any]], near_cutoff_iso: str) -> set[int]:
    ids: set[int] = set()
    for ev in events:
        if str(ev.get("event_date") or "")[:10] > near_cutoff_iso:
            continue
        for k in ("home_team_id", "away_team_id"):
            try:
                if ev.get(k) is not None:
                    ids.add(int(ev[k]))
            except (TypeError, ValueError):
                pass
    return ids


def load_or_fetch_squad_importance(
    api_key: str,
    base_dir: Path,
    team_ids: set[int],
    max_workers: int = 6,
) -> dict[str, dict[str, list[Any]]]:
    """Weekly-TTL cache of squad importance for teams with upcoming fixtures (bsd_cache/squad_importance.json)."""
    cache_dir = base_dir / BSD_CACHE_DIR
    cache_dir.mkdir(exist_ok=True)
    path = cache_dir / BSD_SQUAD_IMPORTANCE_FILE
    raw: dict[str, Any] = {}
    if path.exists():
        try:
            raw = json.loads(path.read_text(encoding="utf-8"))
        except Exception:
            raw = {}
    teams: dict[str, Any] = raw.get("teams") or {}
    now = dt.datetime.now(dt.timezone.utc)
    stale: list[int] = []
    for tid in team_ids:
        entry = teams.get(str(tid))
        fresh = False
        if isinstance(entry, dict) and entry.get("fetched"):
            try:
                age = now - dt.datetime.fromisoformat(str(entry["fetched"]))
                fresh = age < dt.timedelta(days=SQUAD_TTL_DAYS)
            except ValueError:
                fresh = False
        if not fresh:
            stale.append(tid)

    def _fetch(tid: int) -> tuple[int, dict[str, Any] | None]:
        try:
            data = fetch_json(f"{BASE_URL}/api/v2/teams/{tid}/squad/", api_key)
            return tid, data if isinstance(data, dict) else None
        except Exception:
            return tid, None

    if stale:
        with concurrent.futures.ThreadPoolExecutor(max_workers=max_workers) as pool:
            for tid, data in pool.map(_fetch, stale):
                if data:
                    teams[str(tid)] = {"fetched": now.isoformat(), "p": squad_importance_from_payload(data)}
        path.write_text(json.dumps({"teams": teams}, separators=(",", ":")), encoding="utf-8")
    return {k: v.get("p") or {} for k, v in teams.items() if isinstance(v, dict)}


def extract_injury_counts(
    event: dict[str, Any],
    squads: dict[str, dict[str, list[Any]]] | None = None,
) -> dict[str, Any] | None:
    """Missing-player summary: flat counts (h, a; backwards compatible) + importance-weighted impact (hw, aw),
    fresh suspensions (hs, as) and top missing starters (ko_h, ko_a) when squad importance is cached."""
    unavail = event.get("unavailable_players")
    if not isinstance(unavail, dict):
        return None
    h_list = unavail.get("home") if isinstance(unavail.get("home"), list) else []
    a_list = unavail.get("away") if isinstance(unavail.get("away"), list) else []
    if not h_list and not a_list:
        return None
    out: dict[str, Any] = {"h": len(h_list), "a": len(a_list)}
    for side, lst, tid_key in (("h", h_list, "home_team_id"), ("a", a_list, "away_team_id")):
        squad = (squads or {}).get(str(event.get(tid_key))) if squads else None
        weighted = 0.0
        susp = 0
        key_out: list[str] = []
        for pl in lst:
            if not isinstance(pl, dict):
                continue
            if pl.get("status") == "suspended":
                susp += 1
            rec = squad.get(str(pl.get("id"))) if squad else None
            if rec:
                weighted += rec[1] * POSITION_IMPACT.get(rec[0], 1.0)
                if rec[1] >= 0.6:
                    key_out.append(str(pl.get("short_name") or pl.get("name") or ""))
            else:
                weighted += 0.35
        out[f"{side}w"] = round(weighted, 2)
        if susp:
            out[f"{side}s"] = susp
        if key_out:
            out[f"ko_{side}"] = key_out[:3]
    return out


def slim_bsd_event(ev: dict[str, Any]) -> dict[str, Any]:
    """Store only the essential fields needed for data.js & rich bsd2627 metadata in bsd_cache."""
    h, a, ht_h, ht_a = extract_score(ev)
    hc, ac = extract_corners(ev)
    atk = extract_live_attack_stats(ev)
    slim: dict[str, Any] = {
        "id": ev.get("id"),
        "league_id": extract_league_id(ev),
        "event_date": ev.get("event_date"),
        "round_number": ev.get("round_number"),
        "status": ev.get("status"),
        "home_team": extract_team_name(ev, "home"),
        "away_team": extract_team_name(ev, "away"),
        "home_short": extract_team_short_name(ev, "home"),
        "away_short": extract_team_short_name(ev, "away"),
        "home_score": h,
        "away_score": a,
        "home_score_ht": ht_h,
        "away_score_ht": ht_a,
        "home_corners": hc,
        "away_corners": ac,
        "actual_home_xg": ev.get("actual_home_xg"),
        "actual_away_xg": ev.get("actual_away_xg"),
        "odds_home": ev.get("odds_home"),
        "odds_draw": ev.get("odds_draw"),
        "odds_away": ev.get("odds_away"),
        "odds_btts_yes": ev.get("odds_btts_yes"),
        "odds_btts_no": ev.get("odds_btts_no"),
        "odds_over_25": ev.get("odds_over_25"),
        "odds_under_25": ev.get("odds_under_25"),
    }
    if ev.get("is_local_derby"):
        slim["derby"] = 1
    slim.update(atk)
    slim.update(extract_style_stats(ev))
    coaches = extract_coach_profiles(ev)
    if coaches:
        slim["coaches"] = coaches
    return slim


def sync_bsd_2627_results_cache(
    api_key: str,
    base_dir: Path,
    full_refresh: bool = False,
    lookback_days: int = 10,
) -> dict[str, dict[str, Any]]:
    """Fetch 26/27 finished matches from BSD API into ./bsd_cache/results_2627.json."""
    cache_dir = base_dir / BSD_CACHE_DIR
    cache_dir.mkdir(exist_ok=True)
    cache_path = cache_dir / BSD_RESULTS_CACHE_FILE

    cached_events: dict[str, dict[str, Any]] = {}
    if cache_path.exists() and not full_refresh:
        try:
            loaded = json.loads(cache_path.read_text(encoding="utf-8"))
            if isinstance(loaded, dict) and isinstance(loaded.get("events"), dict):
                cached_events = loaded["events"]
        except Exception as exc:
            print(f"Warning: could not read {cache_path.name} ({exc}); doing full refresh.")

    today = dt.date.today()
    today_iso = today.isoformat()
    recent_stats_cutoff = (today - dt.timedelta(days=5)).isoformat()
    recent_odds_cutoff = (today - dt.timedelta(days=14)).isoformat()

    if not cached_events or full_refresh:
        print(f"Full BSD 26/27 sync ({SEASON_START_DATE} -> {today_iso}) across {len(AVAILABLE_LEAGUE_IDS)} leagues...")
        prev_events = cached_events if full_refresh else {}
        cached_events = {}
        for lg_id, lg_name in AVAILABLE_LEAGUE_IDS.items():
            _, evs = fetch_paginated(
                EVENT_ENDPOINTS,
                api_key,
                params={
                    "league_id": str(lg_id),
                    "date_from": SEASON_START_DATE,
                    "date_to": today_iso,
                },
            )
            fin_count = 0
            for ev in evs:
                if not is_finished(ev):
                    continue
                ev_id = ev.get("id")
                if ev_id is None:
                    continue
                eid_str = str(ev_id)
                cached_events[eid_str] = merge_slim_bsd_event(prev_events.get(eid_str), slim_bsd_event(ev))
                fin_count += 1
            print(f"  [{lg_id:>3}] {lg_name:<25} -> {fin_count} finished matches")
    else:
        present_lg_ids = {
            ev.get("league_id") for ev in cached_events.values() if ev.get("league_id") is not None
        }
        missing_lgs = [
            (lg_id, lg_name)
            for lg_id, lg_name in AVAILABLE_LEAGUE_IDS.items()
            if lg_id not in present_lg_ids
        ]
        if missing_lgs:
            print(
                f"Backfilling {len(missing_lgs)} newly tracked league(s) "
                f"({SEASON_START_DATE} -> {today_iso})..."
            )
            for lg_id, lg_name in missing_lgs:
                _, m_evs = fetch_paginated(
                    EVENT_ENDPOINTS,
                    api_key,
                    params={
                        "league_id": str(lg_id),
                        "date_from": SEASON_START_DATE,
                        "date_to": today_iso,
                    },
                )
                fin_count = 0
                for ev in m_evs:
                    if not is_finished(ev):
                        continue
                    ev_id = ev.get("id")
                    if ev_id is None:
                        continue
                    eid_str = str(ev_id)
                    cached_events[eid_str] = merge_slim_bsd_event(
                        cached_events.get(eid_str), slim_bsd_event(ev)
                    )
                    fin_count += 1
                print(f"  [{lg_id:>3}] {lg_name:<25} -> {fin_count} finished matches")

        start_iso = (today - dt.timedelta(days=lookback_days)).isoformat()
        print(f"Incremental BSD 26/27 sync ({start_iso} -> {today_iso})...")
        _, evs = fetch_paginated(
            EVENT_ENDPOINTS,
            api_key,
            params={"date_from": start_iso, "date_to": today_iso},
        )
        added_or_updated = 0
        for ev in evs:
            lg_id = extract_league_id(ev)
            if lg_id not in AVAILABLE_LEAGUE_IDS:
                continue
            if not is_finished(ev):
                continue
            ev_id = ev.get("id")
            if ev_id is None:
                continue
            eid_str = str(ev_id)
            cached_events[eid_str] = merge_slim_bsd_event(cached_events.get(eid_str), slim_bsd_event(ev))
            added_or_updated += 1
        print(f"  Upserted {added_or_updated} recent finished match(es); total cached: {len(cached_events)}")

    st_fetched, st_cnr, st_odds = enrich_finished_events_with_v2_stats(
        api_key,
        cached_events,
        list(cached_events.keys()),
        recent_cutoff_iso=recent_stats_cutoff,
        fetch_odds=True,
        odds_cutoff_iso=recent_odds_cutoff,
    )
    if st_fetched or st_odds:
        print(
            f"  BSD v2 stats enrichment: fetched {st_fetched} match(es) "
            f"(corners populated: {st_cnr}, closing odds: {st_odds})"
        )

    cache_payload = {
        "updated": dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "season": SEASON_LABEL,
        "count": len(cached_events),
        "events": cached_events,
    }
    cache_path.write_text(
        json.dumps(cache_payload, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )
    return cached_events


def run_export_results(
    api_key: str,
    base_dir: Path,
    full_refresh: bool = False,
) -> int:
    print("Loading historical 19/20-25/26 seasons from ./csv_cache/...")
    hist_by_league, country_pools, global_pool = load_historical_csv_data(base_dir)
    resolver = CanonicalTeamResolver(country_pools, global_pool)

    bsd_events = sync_bsd_2627_results_cache(api_key, base_dir, full_refresh=full_refresh)

    # Group 26/27 BSD events by base league
    bsd_by_league: dict[str, list[dict[str, Any]]] = {lg: [] for lg in LEAGUE_ORDER}
    for ev in bsd_events.values():
        lg_id = ev.get("league_id")
        if lg_id in AVAILABLE_LEAGUE_IDS:
            bsd_by_league[AVAILABLE_LEAGUE_IDS[lg_id]].append(ev)

    leagues_order: list[str] = []
    seen_leagues: dict[str, int] = {}
    all_matches: list[list[Any]] = []
    bsd2627_meta: dict[str, dict[str, Any]] = {}

    def ensure_league_idx(lg_name: str) -> int:
        if lg_name not in seen_leagues:
            seen_leagues[lg_name] = len(leagues_order)
            leagues_order.append(lg_name)
        return seen_leagues[lg_name]

    # Build league order matching export_data.py + any BSD-only 26/27 leagues (e.g. Eerste Divisie)
    base_order_all: list[str] = []
    hist_seasons_by_base: dict[str, list[str]] = {}
    for _, lg_full in export_data.LEAGUE_FILES.items():
        bl = base_league(lg_full)
        if bl not in base_order_all:
            base_order_all.append(bl)
        if not lg_full.endswith(SEASON_LABEL):
            hist_seasons_by_base.setdefault(bl, []).append(lg_full)
    for bl in LEAGUE_ORDER:
        if bl not in base_order_all:
            country = BASE_LEAGUE_TO_COUNTRY.get(bl)
            insert_at = None
            if country:
                for idx, existing in enumerate(base_order_all):
                    if BASE_LEAGUE_TO_COUNTRY.get(existing) == country:
                        insert_at = idx + 1
            if insert_at is not None:
                base_order_all.insert(insert_at, bl)
            else:
                base_order_all.append(bl)

    bsd_match_total = 0
    finished_by_id: dict[str, dict[str, Any]] = {}
    finished_by_key: dict[str, dict[str, Any]] = {}
    for bl in base_order_all:
        # 1) 26/27 from BSD API (excludes Scottish League One per user choice)
        if bl in bsd_by_league:
            lg_2627 = f"{bl} {SEASON_LABEL}"
            lg_idx = ensure_league_idx(lg_2627)
            evs_sorted = sorted(
                bsd_by_league[bl],
                key=lambda e: (str(e.get("event_date") or ""), int(e.get("id") or 0)),
            )
            for ev in evs_sorted:
                date_ddmmyyyy, _, _ = parse_iso_to_ddmmyyyy_and_hm(ev.get("event_date") or "")
                if not date_ddmmyyyy:
                    continue
                home = resolver.resolve(ev.get("home_team") or "", bl, ev.get("home_short") or "")
                away = resolver.resolve(ev.get("away_team") or "", bl, ev.get("away_short") or "")
                if not home or not away:
                    continue
                fthg = safe_int_zero(ev.get("home_score"))
                ftag = safe_int_zero(ev.get("away_score"))
                ftr = "H" if fthg > ftag else ("A" if ftag > fthg else "D")
                hthg = safe_int_zero(ev.get("home_score_ht"))
                htag = safe_int_zero(ev.get("away_score_ht"))
                has_corners = ev.get("home_corners") is not None and ev.get("away_corners") is not None
                hc = safe_int_zero(ev.get("home_corners"))
                ac = safe_int_zero(ev.get("away_corners"))
                tc = hc + ac
                w2h = 1 if (ftr == "H" and fthg >= 2) else 0
                w2a = 1 if (ftr == "A" and ftag >= 2) else 0
                c10 = 1 if (has_corners and tc >= 10) else 0

                all_matches.append(
                    [date_ddmmyyyy, home, away, fthg, ftag, ftr, hthg, htag, hc, ac, tc, w2h, w2a, c10, lg_idx]
                )
                bsd_match_total += 1
                actual_rec = {
                    "fthg": fthg,
                    "ftag": ftag,
                    "ftr": ftr,
                    "hthg": hthg,
                    "htag": htag,
                    "hc": hc,
                    "ac": ac,
                    "tc": tc,
                }
                m_key_2627 = f"{lg_2627}|{date_ddmmyyyy}|{home}|{away}"
                finished_by_key[m_key_2627] = actual_rec
                if ev.get("id") is not None:
                    finished_by_id[str(ev["id"])] = actual_rec

                # Store rich 26/27 BSD fields under the hood for the xG/chance model & future UI upgrades
                meta_entry: dict[str, Any] = {"id": ev.get("id")}
                if not has_corners:
                    meta_entry["no_cnr"] = 1
                if ev.get("actual_home_xg") is not None:
                    meta_entry["hxg"] = round(float(ev["actual_home_xg"]), 2)
                if ev.get("actual_away_xg") is not None:
                    meta_entry["axg"] = round(float(ev["actual_away_xg"]), 2)
                for k_extra in ("hsot", "asot", "hbc", "abc", "hxgot", "axgot", "derby", *STYLE_STAT_KEYS):
                    if ev.get(k_extra) is not None:
                        meta_entry[k_extra] = ev[k_extra]
                for src_k, dst_k in (
                    ("odds_home", "oh"),
                    ("odds_draw", "od"),
                    ("odds_away", "oa"),
                    ("odds_btts_yes", "by"),
                    ("odds_btts_no", "bn"),
                    ("odds_over_25", "o25"),
                    ("odds_under_25", "u25"),
                ):
                    v = safe_float_opt(ev.get(src_k))
                    if v is not None:
                        meta_entry[dst_k] = v
                bsd2627_meta[f"{lg_2627}|{date_ddmmyyyy}|{home}|{away}"] = meta_entry

        # 2) Historical seasons (25/26..19/20) from ./csv_cache/
        for hist_lg in hist_seasons_by_base.get(bl, []):
            hist_matches = hist_by_league.get(hist_lg)
            if not hist_matches:
                continue
            lg_idx = ensure_league_idx(hist_lg)
            for m in hist_matches:
                row_copy = list(m)
                row_copy.append(lg_idx)
                all_matches.append(row_copy)

    # Dictionary-encode team names
    all_teams = sorted({m[1] for m in all_matches} | {m[2] for m in all_matches})
    team_to_idx = {name: idx for idx, name in enumerate(all_teams)}
    for m in all_matches:
        m[1] = team_to_idx[m[1]]
        m[2] = team_to_idx[m[2]]

    payload = {
        "source2627": "bsd",
        "updated": dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "l": leagues_order,
        "t": all_teams,
        "m": all_matches,
        "bsd2627": bsd2627_meta,
    }

    out_path = base_dir / "data.js"
    json_str = json.dumps(payload, ensure_ascii=False, separators=(",", ":"))
    out_path.write_text(f"var FOOTYDATA = {json_str};\n", encoding="utf-8")

    ledger_stats = reconcile_prediction_ledger_results(base_dir, finished_by_id, finished_by_key)
    sz = out_path.stat().st_size / 1024
    print(
        f"\nExported data.js: {len(all_matches):,} total matches ({bsd_match_total:,} from BSD 26/27) | "
        f"{len(leagues_order)} leagues | {len(all_teams)} teams | {sz:.0f} KB -> {out_path.name} "
        f"(ledger: {ledger_stats['graded']}/{ledger_stats['total']} graded)"
    )

    if resolver.unmatched:
        print(f"\nNew / unmapped BSD team names ({len(resolver.unmatched)}):")
        for (bl, raw_t), short_t in sorted(resolver.unmatched.items()):
            extra = f" (short: {short_t})" if short_t and short_t != raw_t else ""
            print(f"  [{bl}] {raw_t}{extra}")
    return 0


def fetch_upcoming_predictions_map(api_key: str) -> dict[int, dict[str, Any]]:
    """Fetch all upcoming BSD ML predictions (v2 primary, v1 fallback) keyed by BSD event ID."""
    preds: list[dict[str, Any]] = []
    limit = 200
    loaded_from_ep = False
    for ep in PREDICTION_ENDPOINTS:
        is_v2 = "/api/v2/" in ep
        offset = 0
        total_count: int | None = None
        ep_preds: list[dict[str, Any]] = []
        try:
            while True:
                q_params = (
                    {"status": "upcoming", "limit": str(limit), "offset": str(offset)}
                    if is_v2
                    else {"upcoming": "true", "limit": str(limit), "offset": str(offset)}
                )
                qs = urllib.parse.urlencode(q_params)
                data = fetch_json(f"{ep}?{qs}", api_key)
                if isinstance(data, list):
                    ep_preds.extend(data)
                    break
                if not isinstance(data, dict):
                    break
                batch = data.get("results") or []
                if not isinstance(batch, list) or not batch:
                    break
                ep_preds.extend(batch)
                if total_count is None and isinstance(data.get("count"), int):
                    total_count = data["count"]
                offset += len(batch)
                if total_count is not None and offset >= total_count:
                    break
                if len(batch) < limit:
                    break
            preds = ep_preds
            loaded_from_ep = True
            break
        except Exception as exc:
            print(f"Warning: could not fetch BSD predictions from {ep} ({exc}); trying fallback...")

    if not loaded_from_ep:
        print(f"Warning: no BSD predictions loaded; continuing with {len(preds)} entries.")

    by_event: dict[int, dict[str, Any]] = {}
    for p in preds:
        ev = p.get("event")
        ev_id = ev.get("id") if isinstance(ev, dict) else p.get("event_id")
        if ev_id is None:
            continue
        try:
            eid = int(ev_id)
        except (TypeError, ValueError):
            continue

        entry: dict[str, Any] = {}
        recs: list[str] = []

        markets = p.get("markets")
        if isinstance(markets, dict):
            # BSD API v2 nested markets schema
            mr = markets.get("match_result") if isinstance(markets.get("match_result"), dict) else {}
            xg = markets.get("expected_goals") if isinstance(markets.get("expected_goals"), dict) else {}
            ou = markets.get("over_under") if isinstance(markets.get("over_under"), dict) else {}
            btts = markets.get("btts") if isinstance(markets.get("btts"), dict) else {}
            score = markets.get("score") if isinstance(markets.get("score"), dict) else {}
            corners = markets.get("corners") if isinstance(markets.get("corners"), dict) else {}

            if mr.get("predicted"):
                entry["res"] = str(mr["predicted"]).upper()
            for raw_val, dst_k in (
                (mr.get("prob_home"), "ph"),
                (mr.get("prob_draw"), "pd"),
                (mr.get("prob_away"), "pa"),
                (xg.get("home"), "xhg"),
                (xg.get("away"), "xag"),
                (ou.get("prob_over_25"), "o25"),
                (btts.get("prob_yes"), "btts"),
                (corners.get("prob_over_95"), "c95"),
            ):
                v = safe_float_opt(raw_val)
                if v is not None:
                    entry[dst_k] = v
            if score.get("most_likely"):
                entry["score"] = str(score["most_likely"]).strip()
            model_blk = p.get("model") if isinstance(p.get("model"), dict) else {}
            if model_blk.get("confidence") is not None:
                try:
                    entry["conf"] = round(float(model_blk["confidence"]), 2)
                except (TypeError, ValueError):
                    pass
            rec_blk = p.get("recommendations") if isinstance(p.get("recommendations"), dict) else {}
            if rec_blk.get("winner"):
                recs.append("winner")
            elif rec_blk.get("bet_favorite"):
                recs.append("favorite")
            if rec_blk.get("over_25"):
                recs.append("over_25")
            if rec_blk.get("btts"):
                recs.append("btts")
        else:
            # Legacy BSD v1 flat prediction schema fallback
            if p.get("winner_recommend"):
                recs.append("winner")
            elif p.get("favorite_recommend"):
                recs.append("favorite")
            if p.get("over_25_recommend"):
                recs.append("over_25")
            if p.get("btts_recommend"):
                recs.append("btts")
            if p.get("predicted_result"):
                entry["res"] = str(p["predicted_result"]).upper()
            for src_k, dst_k in (
                ("prob_home_win", "ph"),
                ("prob_draw", "pd"),
                ("prob_away_win", "pa"),
                ("expected_home_goals", "xhg"),
                ("expected_away_goals", "xag"),
                ("prob_over_25", "o25"),
                ("prob_btts_yes", "btts"),
            ):
                v = safe_float_opt(p.get(src_k))
                if v is not None:
                    entry[dst_k] = v
            if p.get("most_likely_score"):
                entry["score"] = str(p["most_likely_score"]).strip()
            if p.get("confidence") is not None:
                try:
                    entry["conf"] = round(float(p["confidence"]), 2)
                except (TypeError, ValueError):
                    pass

        if recs:
            entry["rec"] = recs
        if entry:
            by_event[eid] = entry
    return by_event


BSD_H2H_CACHE_FILE = "h2h_cache.json"
BSD_LEDGER_FILE = "prediction_ledger.json"
MIN_LOCAL_PAIR_H2H = 4


def _load_prediction_ledger(base_dir: Path) -> dict[str, Any]:
    cache_path = base_dir / BSD_CACHE_DIR / BSD_LEDGER_FILE
    if cache_path.exists():
        try:
            raw = json.loads(cache_path.read_text(encoding="utf-8"))
            if isinstance(raw, dict) and isinstance(raw.get("events"), dict):
                return raw
        except Exception:
            pass
    return {"version": 1, "updated": "", "events": {}, "stats": {}}


def _save_prediction_ledger(base_dir: Path, ledger: dict[str, Any]) -> dict[str, int]:
    events = ledger.get("events") or {}
    total = len(events)
    graded = sum(1 for e in events.values() if isinstance(e, dict) and e.get("actual"))
    with_ai = sum(1 for e in events.values() if isinstance(e, dict) and e.get("ai_pred"))
    with_inj = sum(1 for e in events.values() if isinstance(e, dict) and e.get("inj"))
    with_odds = sum(
        1 for e in events.values() if isinstance(e, dict) and (e.get("closing_odds") or e.get("opening_odds"))
    )
    stats = {
        "total": total,
        "graded": graded,
        "pending": total - graded,
        "with_ai_pred": with_ai,
        "with_inj": with_inj,
        "with_odds": with_odds,
    }
    ledger["stats"] = stats
    ledger["updated"] = dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    cache_dir = base_dir / BSD_CACHE_DIR
    cache_dir.mkdir(exist_ok=True)
    cache_path = cache_dir / BSD_LEDGER_FILE
    cache_path.write_text(json.dumps(ledger, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    return stats


def update_prediction_ledger_upcoming(base_dir: Path, fixtures: list[dict[str, Any]]) -> dict[str, int]:
    """Snapshot pre-match AI predictions, injuries, H2H, and opening/closing odds before kickoff."""
    ledger = _load_prediction_ledger(base_dir)
    events = ledger["events"]
    now_iso = dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

    for f in fixtures:
        ev_id = f.get("event_id")
        if ev_id is None:
            continue
        key = str(ev_id)
        entry = events.get(key)
        if not isinstance(entry, dict):
            entry = {"id": ev_id, "first_seen": now_iso}
        entry["last_seen"] = now_iso
        entry["league"] = f.get("league")
        entry["date"] = f.get("date")
        entry["time"] = f.get("time")
        entry["home"] = f.get("home")
        entry["away"] = f.get("away")
        entry["match_key"] = f"{f.get('league')} {SEASON_LABEL}|{f.get('date')}|{f.get('home')}|{f.get('away')}"
        if f.get("round") is not None:
            entry["round"] = f.get("round")
        if f.get("round_name"):
            entry["round_name"] = f.get("round_name")
        if f.get("is_cup"):
            entry["is_cup"] = True
        if f.get("derby"):
            entry["derby"] = 1
        if f.get("ai_pred"):
            entry["ai_pred"] = f["ai_pred"]
        if f.get("inj"):
            entry["inj"] = f["inj"]
        if f.get("fmt"):
            entry["fmt"] = f["fmt"]
        if f.get("api_h2h"):
            entry["api_h2h"] = f["api_h2h"]
        # Archive odds strictly for CLV / Value Edge post-match auditing (never model inputs)
        odds_snap: dict[str, Any] = {}
        if isinstance(f.get("odds"), dict):
            for ok in ("h", "d", "a"):
                if f["odds"].get(ok) is not None:
                    odds_snap[ok] = f["odds"][ok]
        if isinstance(f.get("ou"), dict):
            for ok in ("o25", "u25"):
                if f["ou"].get(ok) is not None:
                    odds_snap[ok] = f["ou"][ok]
        if odds_snap:
            if not entry.get("opening_odds"):
                entry["opening_odds"] = odds_snap
            if not entry.get("actual"):
                entry["closing_odds"] = odds_snap
        events[key] = entry

    return _save_prediction_ledger(base_dir, ledger)


def reconcile_prediction_ledger_results(
    base_dir: Path,
    finished_by_id: dict[str, dict[str, Any]],
    finished_by_key: dict[str, dict[str, Any]],
) -> dict[str, int]:
    """Grade archived pre-match fixtures once official 26/27 full-time/HT/corner outcomes arrive."""
    ledger = _load_prediction_ledger(base_dir)
    events = ledger["events"]
    if not events:
        return _save_prediction_ledger(base_dir, ledger)
    now_iso = dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

    for eid, entry in events.items():
        if not isinstance(entry, dict):
            continue
        actual = finished_by_id.get(eid) or finished_by_key.get(str(entry.get("match_key") or ""))
        if actual:
            entry["actual"] = actual
            if not entry.get("graded_at"):
                entry["graded_at"] = now_iso

    return _save_prediction_ledger(base_dir, ledger)


def build_local_h2h_counts(
    base_dir: Path,
    hist_by_league: dict[str, list[list[Any]]],
    resolver: CanonicalTeamResolver,
) -> tuple[dict[tuple[str, str], int], dict[tuple[str, str], int]]:
    """Count local H2H meetings by exact (home, away) venue and undirected pair across 19/20-26/27."""
    venue_counts: dict[tuple[str, str], int] = {}
    pair_counts: dict[tuple[str, str], int] = {}

    def _record(h: str, a: str) -> None:
        vk = (h, a)
        pk = (h, a) if h < a else (a, h)
        venue_counts[vk] = venue_counts.get(vk, 0) + 1
        pair_counts[pk] = pair_counts.get(pk, 0) + 1

    for matches in hist_by_league.values():
        for m in matches:
            if len(m) >= 3 and m[1] and m[2]:
                _record(str(m[1]), str(m[2]))

    results_cache = base_dir / BSD_CACHE_DIR / BSD_RESULTS_CACHE_FILE
    if results_cache.exists():
        try:
            cached = json.loads(results_cache.read_text(encoding="utf-8"))
            for ev in (cached.get("events") or {}).values():
                lg_id = ev.get("league_id")
                if lg_id not in AVAILABLE_LEAGUE_IDS:
                    continue
                bl = AVAILABLE_LEAGUE_IDS[lg_id]
                h = resolver.resolve(ev.get("home_team") or "", bl, ev.get("home_short") or "")
                a = resolver.resolve(ev.get("away_team") or "", bl, ev.get("away_short") or "")
                if h and a:
                    _record(h, a)
        except Exception:
            pass
    return venue_counts, pair_counts


def extract_compact_api_h2h(ev_detail: dict[str, Any]) -> dict[str, Any] | None:
    """Extract compact H2H summary + up to 6 recent meetings from BSD v2 event or /h2h/ payload."""
    h2h = ev_detail.get("head_to_head")
    if not isinstance(h2h, dict):
        if "recent_matches" in ev_detail or "total_matches" in ev_detail:
            h2h = ev_detail
        else:
            return None

    home_obj = ev_detail.get("home_team_obj")
    cur_home_id = ev_detail.get("home_team_id")
    if cur_home_id is None and isinstance(home_obj, dict):
        cur_home_id = home_obj.get("id")
    cur_home_norm = norm(extract_team_name(ev_detail, "home"))

    recent_compact: list[list[Any]] = []
    for rm in (h2h.get("recent_matches") or []):
        if not isinstance(rm, dict):
            continue
        date_str, _, _ = parse_iso_to_ddmmyyyy_and_hm(rm.get("date") or "")
        hs = rm.get("home_score")
        as_ = rm.get("away_score")
        if not date_str or hs is None or as_ is None:
            continue
        try:
            hs_i = int(hs)
            as_i = int(as_)
        except (TypeError, ValueError):
            continue

        rm_hid = rm.get("home_team_id")
        if cur_home_id is not None and rm_hid is not None:
            at_home = 1 if int(rm_hid) == int(cur_home_id) else 0
        else:
            at_home = 1 if norm(str(rm.get("home") or "")) == cur_home_norm else 0

        if hs_i == as_i:
            res = "D"
        elif (at_home == 1 and hs_i > as_i) or (at_home == 0 and as_i > hs_i):
            res = "W"
        else:
            res = "L"

        recent_compact.append([date_str, at_home, hs_i, as_i, res])
        if len(recent_compact) >= 6:
            break

    total_n = safe_int_zero(h2h.get("total_matches")) or len(recent_compact)
    if total_n <= 0 and not recent_compact:
        return None

    out: dict[str, Any] = {
        "n": total_n,
        "w": safe_int_zero(h2h.get("home_wins")),
        "d": safe_int_zero(h2h.get("draws")),
        "l": safe_int_zero(h2h.get("away_wins")),
        "m": recent_compact,
    }
    avg_g = safe_float_opt(h2h.get("avg_total_goals"))
    if avg_g is not None:
        out["ag"] = avg_g
    return out


def backfill_missing_api_h2h(
    api_key: str,
    base_dir: Path,
    fixtures: list[dict[str, Any]],
    local_venue_counts: dict[tuple[str, str], int],
    local_pair_counts: dict[tuple[str, str], int],
    min_pair_meetings: int = MIN_LOCAL_PAIR_H2H,
    events_by_id: dict[str, dict[str, Any]] | None = None,
) -> tuple[int, int, int]:
    """Populate BSD head_to_head (inline v2 event field or /api/v2/events/<id>/h2h/) for fixtures with sparse local H2H."""
    cache_dir = base_dir / BSD_CACHE_DIR
    cache_dir.mkdir(exist_ok=True)
    cache_path = cache_dir / BSD_H2H_CACHE_FILE

    cached_events: dict[str, Any] = {}
    if cache_path.exists():
        try:
            raw = json.loads(cache_path.read_text(encoding="utf-8"))
            if isinstance(raw, dict) and isinstance(raw.get("events"), dict):
                cached_events = raw["events"]
        except Exception:
            cached_events = {}

    def _needs_api_h2h(f: dict[str, Any]) -> bool:
        if f.get("event_id") is None:
            return False
        h = f["home"]
        a = f["away"]
        pk = (h, a) if h < a else (a, h)
        return (
            local_venue_counts.get((h, a), 0) == 0
            or local_pair_counts.get(pk, 0) < min_pair_meetings
        )

    missing_targets = [f for f in fixtures if _needs_api_h2h(f)]
    fetched = 0
    populated = 0
    dirty = False

    for f in missing_targets:
        eid_key = str(f["event_id"])
        inline_ev = events_by_id.get(eid_key) if events_by_id else None
        if eid_key in cached_events:
            api_h2h = cached_events[eid_key]
        elif isinstance(inline_ev, dict) and isinstance(inline_ev.get("head_to_head"), dict):
            api_h2h = extract_compact_api_h2h(inline_ev)
            cached_events[eid_key] = api_h2h
            dirty = True
        else:
            try:
                detail = fetch_json(f"{BASE_URL}/api/v2/events/{eid_key}/h2h/", api_key)
                if isinstance(detail, dict) and isinstance(inline_ev, dict):
                    detail_wrap = dict(inline_ev)
                    detail_wrap["head_to_head"] = detail.get("head_to_head") or detail
                    api_h2h = extract_compact_api_h2h(detail_wrap)
                else:
                    api_h2h = extract_compact_api_h2h(detail) if isinstance(detail, dict) else None
                cached_events[eid_key] = api_h2h
                fetched += 1
                dirty = True
            except Exception as exc:
                print(f"  [warn] H2H fetch failed for event {eid_key} ({f['home']} vs {f['away']}): {exc}")
                api_h2h = None

        if api_h2h:
            f["api_h2h"] = api_h2h
            populated += 1

    if dirty:
        cache_payload = {
            "updated": dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
            "events": cached_events,
        }
        cache_path.write_text(json.dumps(cache_payload, ensure_ascii=False), encoding="utf-8")

    return len(missing_targets), populated, fetched


def run_export_fixtures(
    api_key: str,
    base_dir: Path,
    days: int = 14,
) -> int:
    hist_by_league, country_pools, global_pool = load_historical_csv_data(base_dir)
    resolver = CanonicalTeamResolver(country_pools, global_pool)
    local_venue_counts, local_pair_counts = build_local_h2h_counts(
        base_dir, hist_by_league, resolver
    )

    today = dt.date.today()
    date_from = today.isoformat()
    date_to = (today + dt.timedelta(days=days)).isoformat()
    odds_cutoff_iso = (today + dt.timedelta(days=min(days, 7))).isoformat()
    near_cutoff_iso = (today + dt.timedelta(days=min(days, 4))).isoformat()
    print(f"Fetching upcoming BSD fixtures ({date_from} -> {date_to}) across {len(AVAILABLE_LEAGUE_IDS)} leagues...")

    _, all_events = fetch_paginated(
        EVENT_ENDPOINTS,
        api_key,
        params={"date_from": date_from, "date_to": date_to},
    )
    preds_map = fetch_upcoming_predictions_map(api_key)
    print(f"Loaded {len(preds_map)} upcoming BSD ML predictions.")

    # Filter unique tracked upcoming events first, then enrich concurrently via BSD v2 sub-resources
    upcoming_events: list[dict[str, Any]] = []
    events_by_id: dict[str, dict[str, Any]] = {}
    seen_ids: set[int] = set()
    venue_ids: set[int] = set()
    for ev in all_events:
        lg_id = extract_league_id(ev)
        if lg_id not in AVAILABLE_LEAGUE_IDS:
            continue
        if not is_upcoming(ev):
            continue
        ev_id = ev.get("id")
        if ev_id is not None:
            if int(ev_id) in seen_ids:
                continue
            seen_ids.add(int(ev_id))
            events_by_id[str(ev_id)] = ev
        if ev.get("venue_id") is not None:
            try:
                venue_ids.add(int(ev["venue_id"]))
            except (TypeError, ValueError):
                pass
        upcoming_events.append(ev)

    n_odds_enr, n_inj_enr, n_meta_enr = enrich_upcoming_events_v2(
        api_key,
        upcoming_events,
        odds_cutoff_iso=odds_cutoff_iso,
        near_cutoff_iso=near_cutoff_iso,
        predicted_ids=set(preds_map.keys()),
    )
    venue_names = load_or_fetch_venue_names(api_key, base_dir, venue_ids)
    squads = load_or_fetch_squad_importance(api_key, base_dir, _near_team_ids(upcoming_events, near_cutoff_iso))
    print(
        f"  BSD v2 fixture enrichment ({len(upcoming_events)} events): "
        f"odds={n_odds_enr}, injuries={n_inj_enr}, metadata={n_meta_enr}, venues={len(venue_names)}"
    )

    fixtures: list[dict[str, Any]] = []
    n_ff = 0
    n_ai_prev = 0
    n_ai_pred = 0

    for ev in upcoming_events:
        lg_id = extract_league_id(ev)
        if lg_id not in AVAILABLE_LEAGUE_IDS:
            continue
        ev_id = ev.get("id")

        league_name = AVAILABLE_LEAGUE_IDS[lg_id]
        div = LEAGUE_ID_TO_DIV[lg_id]
        date_ddmmyyyy, time_hm, sort_date = parse_iso_to_ddmmyyyy_and_hm(ev.get("event_date") or "")
        if not date_ddmmyyyy:
            continue

        home = resolver.resolve(extract_team_name(ev, "home"), league_name, extract_team_short_name(ev, "home"))
        away = resolver.resolve(extract_team_name(ev, "away"), league_name, extract_team_short_name(ev, "away"))
        if not home or not away:
            continue

        oh = safe_float_opt(ev.get("odds_home"))
        od = safe_float_opt(ev.get("odds_draw"))
        oa = safe_float_opt(ev.get("odds_away"))
        odds = {"h": oh, "d": od, "a": oa} if (oh or od or oa) else None

        by = safe_float_opt(ev.get("odds_btts_yes"))
        bn = safe_float_opt(ev.get("odds_btts_no"))
        btts = {"yes": by, "no": bn} if (by or bn) else None

        ou_vals = {
            "o15": safe_float_opt(ev.get("odds_over_15")),
            "u15": safe_float_opt(ev.get("odds_under_15")),
            "o25": safe_float_opt(ev.get("odds_over_25")),
            "u25": safe_float_opt(ev.get("odds_under_25")),
            "o35": safe_float_opt(ev.get("odds_over_35")),
            "u35": safe_float_opt(ev.get("odds_under_35")),
        }
        ou = {k: v for k, v in ou_vals.items() if v is not None} or None

        venue_obj = ev.get("venue")
        venue_name = venue_obj.get("name") if isinstance(venue_obj, dict) else None
        if not venue_name and ev.get("venue_id") is not None:
            try:
                venue_name = venue_names.get(int(ev["venue_id"]))
            except (TypeError, ValueError):
                venue_name = None

        raw_ff = ev.get("funfacts")
        funfacts = [
            str(item.get("sentence")).strip()
            for item in (raw_ff if isinstance(raw_ff, list) else [])
            if isinstance(item, dict) and item.get("sentence")
        ]

        ai_preview_obj = ev.get("ai_preview")
        ai_preview_text = (
            str(ai_preview_obj.get("text")).strip()
            if isinstance(ai_preview_obj, dict) and ai_preview_obj.get("text")
            else None
        )

        ai_pred = preds_map.get(int(ev_id)) if ev_id is not None else None
        inj_counts = extract_injury_counts(ev, squads)
        is_derby = bool(ev.get("is_local_derby"))

        fx_obj: dict[str, Any] = {
            "div": div,
            "league": league_name,
            "date": date_ddmmyyyy,
            "time": time_hm,
            "home": home,
            "away": away,
            "odds": odds,
            "event_id": ev_id,
            "round": ev.get("round_number"),
            "_sort": sort_date,
        }
        if btts:
            fx_obj["btts"] = btts
        if ou:
            fx_obj["ou"] = ou
        if venue_name:
            fx_obj["venue"] = venue_name
        if is_derby:
            fx_obj["derby"] = True
        if inj_counts:
            fx_obj["inj"] = inj_counts
        if ev.get("formations"):
            fx_obj["fmt"] = ev["formations"]
        if funfacts:
            fx_obj["funfacts"] = funfacts
            n_ff += 1
        if ai_preview_text:
            fx_obj["ai_preview"] = ai_preview_text
            n_ai_prev += 1
        if ai_pred:
            fx_obj["ai_pred"] = ai_pred
            n_ai_pred += 1
        fixtures.append(fx_obj)

    fixtures.sort(key=lambda f: (f["league"], f["_sort"], f["time"], f["home"]))
    for f in fixtures:
        f.pop("_sort", None)

    n_h2h_miss, n_h2h_api, n_h2h_fetched = backfill_missing_api_h2h(
        api_key, base_dir, fixtures, local_venue_counts, local_pair_counts,
        events_by_id=events_by_id,
    )

    leagues_with_fixtures = sorted({f["league"] for f in fixtures})
    payload = {
        "source": "bsd",
        "updated": dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "leagues": leagues_with_fixtures,
        "fixtures": fixtures,
    }

    out_path = base_dir / "fixtures.js"
    json_str = json.dumps(payload, ensure_ascii=False, indent=2)
    out_path.write_text(f"var FOOTYFIXTURES = {json_str};\n", encoding="utf-8")

    ledger_stats = update_prediction_ledger_upcoming(base_dir, fixtures)
    print(
        f"Exported fixtures.js: {len(fixtures)} upcoming fixtures across "
        f"{len(leagues_with_fixtures)} leagues "
        f"(ai_pred: {n_ai_pred}, ai_preview: {n_ai_prev}, funfacts: {n_ff}, "
        f"api_h2h: {n_h2h_api}/{n_h2h_miss} [fetched {n_h2h_fetched}], "
        f"ledger: {ledger_stats['total']} tracked / {ledger_stats['graded']} graded) -> {out_path.name}"
    )
    if resolver.unmatched:
        print(f"New / unmapped BSD fixture team names ({len(resolver.unmatched)}):")
        for (bl, raw_t), short_t in sorted(resolver.unmatched.items()):
            extra = f" (short: {short_t})" if short_t and short_t != raw_t else ""
            print(f"  [{bl}] {raw_t}{extra}")
    return 0


def _compact_score_pair(obj: Any) -> dict[str, int] | None:
    if not isinstance(obj, dict):
        return None
    h = obj.get("home")
    a = obj.get("away")
    if h is None or a is None:
        return None
    try:
        return {"h": int(h), "a": int(a)}
    except (TypeError, ValueError):
        return None


def slim_bsd_cup_event(ev: dict[str, Any]) -> dict[str, Any]:
    """Store essential fields for completed 26/27 cup matches (90m regular-time + ET/Pen)."""
    slim = slim_bsd_event(ev)
    if ev.get("round_name"):
        slim["round_name"] = str(ev["round_name"]).strip()
    if ev.get("is_neutral_ground"):
        slim["neutral"] = 1
    et = _compact_score_pair(ev.get("extra_time_score"))
    if et:
        slim["et"] = et
    pen = _compact_score_pair(ev.get("penalty_shootout"))
    if pen:
        slim["pen"] = pen
    return slim


def sync_bsd_2627_cup_results_cache(
    api_key: str,
    base_dir: Path,
    full_refresh: bool = False,
    lookback_days: int = 14,
) -> dict[str, dict[str, Any]]:
    """Fetch 26/27 completed cup matches into ./bsd_cache/cup_results_2627.json."""
    cache_dir = base_dir / BSD_CACHE_DIR
    cache_dir.mkdir(exist_ok=True)
    cache_path = cache_dir / BSD_CUP_RESULTS_CACHE_FILE

    cached_events: dict[str, dict[str, Any]] = {}
    if cache_path.exists() and not full_refresh:
        try:
            loaded = json.loads(cache_path.read_text(encoding="utf-8"))
            if isinstance(loaded, dict) and isinstance(loaded.get("events"), dict):
                cached_events = loaded["events"]
        except Exception as exc:
            print(f"Warning: could not read {cache_path.name} ({exc}); doing full cup sync.")

    today = dt.date.today()
    today_iso = today.isoformat()
    recent_stats_cutoff = (today - dt.timedelta(days=5)).isoformat()
    cached_cup_ids = {ev.get("league_id") for ev in cached_events.values()}

    prev_events = cached_events if full_refresh else {}
    if full_refresh:
        cached_events = {}
        cached_cup_ids = set()

    synced_eids: list[str] = []
    for cup_id, cup_cfg in CUP_COMPETITIONS.items():
        cup_name = cup_cfg["name"]
        min_date = str(cup_cfg.get("min_date") or SEASON_START_DATE)
        need_full = full_refresh or (cup_id not in cached_cup_ids)
        date_from = (
            min_date
            if need_full
            else max(min_date, (today - dt.timedelta(days=lookback_days)).isoformat())
        )
        mode_lbl = "full" if need_full else f"incremental {date_from}"
        _, evs = fetch_paginated(
            EVENT_ENDPOINTS,
            api_key,
            params={
                "league_id": str(cup_id),
                "date_from": date_from,
                "date_to": today_iso,
            },
        )
        fin_count = 0
        for ev in evs:
            if not is_finished(ev):
                continue
            ev_id = ev.get("id")
            if ev_id is None:
                continue
            eid_str = str(ev_id)
            base_prev = prev_events.get(eid_str) if full_refresh else cached_events.get(eid_str)
            cached_events[eid_str] = merge_slim_bsd_event(base_prev, slim_bsd_cup_event(ev))
            synced_eids.append(eid_str)
            fin_count += 1
        print(f"  Cup [{cup_id:>3}] {cup_name:<22} ({mode_lbl}) -> {fin_count} finished match(es)")

    # Enrich newly synced cup matches with BSD v2 /stats/ (corners + xG)
    if synced_eids:
        st_fetched, st_cnr, _ = enrich_finished_events_with_v2_stats(
            api_key,
            cached_events,
            synced_eids,
            recent_cutoff_iso=recent_stats_cutoff,
            fetch_odds=False,
        )
        if st_fetched:
            print(f"  Cup v2 stats enrichment: fetched {st_fetched} match(es) (corners populated: {st_cnr})")

    cache_payload = {
        "updated": dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "season": SEASON_LABEL,
        "count": len(cached_events),
        "events": cached_events,
    }
    cache_path.write_text(
        json.dumps(cache_payload, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )
    return cached_events


def infer_domestic_tiers_2627(
    base_dir: Path,
    hist_by_league: dict[str, list[list[Any]]],
    resolver: CanonicalTeamResolver,
) -> tuple[dict[str, set[str]], dict[str, int]]:
    """Return (26/27 base_league -> set of teams, total historical+26/27 match count per team)."""
    teams_2627: dict[str, set[str]] = {}
    match_counts: dict[str, int] = {}

    for matches in hist_by_league.values():
        for m in matches:
            if len(m) >= 3 and m[1] and m[2]:
                h, a = str(m[1]), str(m[2])
                match_counts[h] = match_counts.get(h, 0) + 1
                match_counts[a] = match_counts.get(a, 0) + 1

    results_cache = base_dir / BSD_CACHE_DIR / BSD_RESULTS_CACHE_FILE
    if results_cache.exists():
        try:
            cached = json.loads(results_cache.read_text(encoding="utf-8"))
            for ev in (cached.get("events") or {}).values():
                lg_id = ev.get("league_id")
                if lg_id not in AVAILABLE_LEAGUE_IDS:
                    continue
                bl = AVAILABLE_LEAGUE_IDS[lg_id]
                h = resolver.resolve(ev.get("home_team") or "", bl, ev.get("home_short") or "")
                a = resolver.resolve(ev.get("away_team") or "", bl, ev.get("away_short") or "")
                if h and a:
                    teams_2627.setdefault(bl, set()).update((h, a))
                    match_counts[h] = match_counts.get(h, 0) + 1
                    match_counts[a] = match_counts.get(a, 0) + 1
        except Exception:
            pass
    return teams_2627, match_counts


def classify_cup_team_tier(
    team: str,
    cup_cfg: dict[str, Any],
    teams_2627: dict[str, set[str]],
    match_counts: dict[str, int],
) -> tuple[int, str]:
    """Classify a club's current domestic/European tier for cross-division modeling."""
    if cup_cfg.get("group") == "europe":
        for tier_num, lg_group in (
            (1, EURO_TIER_1_LEAGUES),
            (2, EURO_TIER_2_LEAGUES),
            (3, EURO_TIER_3_LEAGUES),
            (4, EURO_TIER_4_LEAGUES),
        ):
            for lg_name in lg_group:
                if team in teams_2627.get(lg_name, set()):
                    return tier_num, lg_name
        return int(cup_cfg.get("untracked_tier") or 3), "UEFA Club"

    tiers: list[str] = list(cup_cfg.get("domestic_tiers") or [])
    for idx, lg_name in enumerate(tiers, start=1):
        if team in teams_2627.get(lg_name, set()):
            return idx, lg_name
    base_lower = len(tiers)
    if match_counts.get(team, 0) > 0:
        return base_lower + 1, "Lower Tier (Hist)"
    return base_lower + 2, "Lower Tier"


def run_export_cups(
    api_key: str,
    base_dir: Path,
    days: int = 28,
    full_refresh: bool = False,
    preds_map: dict[int, dict[str, Any]] | None = None,
) -> int:
    """Export tracked cup competitions (upcoming fixtures + 26/27 completed results) into cups.js."""
    if not CUP_COMPETITIONS:
        return 0

    hist_by_league, country_pools, global_pool = load_historical_csv_data(base_dir)
    resolver = CanonicalTeamResolver(country_pools, global_pool)
    local_venue_counts, local_pair_counts = build_local_h2h_counts(
        base_dir, hist_by_league, resolver
    )
    teams_2627, match_counts = infer_domestic_tiers_2627(base_dir, hist_by_league, resolver)

    print(f"Syncing 26/27 cup results & upcoming fixtures across {len(CUP_COMPETITIONS)} cup competition(s)...")
    cached_cup_results = sync_bsd_2627_cup_results_cache(
        api_key, base_dir, full_refresh=full_refresh
    )

    if preds_map is None:
        preds_map = fetch_upcoming_predictions_map(api_key)

    # 1) Build completed 26/27 cup results list (sorted chronologically)
    cup_results: list[dict[str, Any]] = []
    finished_by_id: dict[str, dict[str, Any]] = {}
    finished_by_key: dict[str, dict[str, Any]] = {}

    sorted_res_evs = sorted(
        cached_cup_results.values(),
        key=lambda e: (str(e.get("event_date") or ""), int(e.get("id") or 0)),
    )
    for ev in sorted_res_evs:
        cup_id = ev.get("league_id")
        if cup_id not in CUP_COMPETITIONS:
            continue
        cup_cfg = CUP_COMPETITIONS[cup_id]
        cup_name = cup_cfg["name"]
        min_date = str(cup_cfg.get("min_date") or "")
        ev_iso_day = str(ev.get("event_date") or "")[:10]
        if min_date and ev_iso_day and ev_iso_day < min_date:
            continue
        date_ddmmyyyy, _, _ = parse_iso_to_ddmmyyyy_and_hm(ev.get("event_date") or "")
        if not date_ddmmyyyy:
            continue
        home = resolver.resolve(ev.get("home_team") or "", cup_name, ev.get("home_short") or "")
        away = resolver.resolve(ev.get("away_team") or "", cup_name, ev.get("away_short") or "")
        if not home or not away:
            continue

        fthg = safe_int_zero(ev.get("home_score"))
        ftag = safe_int_zero(ev.get("away_score"))
        ftr = "H" if fthg > ftag else ("A" if ftag > fthg else "D")
        hthg = safe_int_zero(ev.get("home_score_ht"))
        htag = safe_int_zero(ev.get("away_score_ht"))
        hc = safe_int_zero(ev.get("home_corners"))
        ac = safe_int_zero(ev.get("away_corners"))
        tc = hc + ac
        h_tier, h_tlabel = classify_cup_team_tier(home, cup_cfg, teams_2627, match_counts)
        a_tier, a_tlabel = classify_cup_team_tier(away, cup_cfg, teams_2627, match_counts)

        rec: dict[str, Any] = {
            "event_id": ev.get("id"),
            "comp": cup_name,
            "div": cup_cfg["div"],
            "date": date_ddmmyyyy,
            "round": ev.get("round_number"),
            "home": home,
            "away": away,
            "home_tier": h_tier,
            "away_tier": a_tier,
            "home_tier_label": h_tlabel,
            "away_tier_label": a_tlabel,
            "fthg": fthg,
            "ftag": ftag,
            "ftr": ftr,
            "hthg": hthg,
            "htag": htag,
            "hc": hc,
            "ac": ac,
            "tc": tc,
        }
        if ev.get("round_name"):
            rec["round_name"] = ev["round_name"]
        if ev.get("et"):
            rec["et"] = ev["et"]
        if ev.get("pen"):
            rec["pen"] = ev["pen"]
        if ev.get("neutral"):
            rec["neutral"] = True
        oh = safe_float_opt(ev.get("odds_home"))
        od = safe_float_opt(ev.get("odds_draw"))
        oa = safe_float_opt(ev.get("odds_away"))
        if oh or od or oa:
            rec["odds"] = {"h": oh, "d": od, "a": oa}
        cup_results.append(rec)

        actual_rec = {
            "fthg": fthg,
            "ftag": ftag,
            "ftr": ftr,
            "hthg": hthg,
            "htag": htag,
            "hc": hc,
            "ac": ac,
            "tc": tc,
        }
        m_key = f"{cup_name} {SEASON_LABEL}|{date_ddmmyyyy}|{home}|{away}"
        finished_by_key[m_key] = actual_rec
        if ev.get("id") is not None:
            finished_by_id[str(ev["id"])] = actual_rec

    # 2) Fetch upcoming cup fixtures per competition
    today = dt.date.today()
    date_from = today.isoformat()
    date_to = (today + dt.timedelta(days=max(days, 14))).isoformat()
    odds_cutoff_iso = (today + dt.timedelta(days=14)).isoformat()
    near_cutoff_iso = (today + dt.timedelta(days=7)).isoformat()

    raw_cup_upcoming: list[tuple[int, dict[str, Any], dict[str, Any]]] = []
    cup_events_by_id: dict[str, dict[str, Any]] = {}
    cup_venue_ids: set[int] = set()
    seen_ids: set[int] = set()

    for cup_id, cup_cfg in CUP_COMPETITIONS.items():
        _, evs = fetch_paginated(
            EVENT_ENDPOINTS,
            api_key,
            params={
                "league_id": str(cup_id),
                "date_from": date_from,
                "date_to": date_to,
            },
        )
        for ev in evs:
            if not is_upcoming(ev):
                continue
            ev_id = ev.get("id")
            if ev_id is not None:
                if int(ev_id) in seen_ids:
                    continue
                seen_ids.add(int(ev_id))
                cup_events_by_id[str(ev_id)] = ev
            if ev.get("venue_id") is not None:
                try:
                    cup_venue_ids.add(int(ev["venue_id"]))
                except (TypeError, ValueError):
                    pass
            raw_cup_upcoming.append((cup_id, cup_cfg, ev))

    enrich_upcoming_events_v2(
        api_key,
        [ev for _, _, ev in raw_cup_upcoming],
        odds_cutoff_iso=odds_cutoff_iso,
        near_cutoff_iso=near_cutoff_iso,
        predicted_ids=set(preds_map.keys()),
    )
    cup_venue_names = load_or_fetch_venue_names(api_key, base_dir, cup_venue_ids)
    squads = load_or_fetch_squad_importance(
        api_key, base_dir, _near_team_ids([ev for _, _, ev in raw_cup_upcoming], near_cutoff_iso)
    )

    cup_fixtures: list[dict[str, Any]] = []
    n_ai_pred = 0
    n_ff = 0
    n_ai_prev = 0

    for cup_id, cup_cfg, ev in raw_cup_upcoming:
        cup_name = cup_cfg["name"]
        div = cup_cfg["div"]
        ev_id = ev.get("id")

        date_ddmmyyyy, time_hm, sort_date = parse_iso_to_ddmmyyyy_and_hm(ev.get("event_date") or "")
        if not date_ddmmyyyy:
            continue

        home = resolver.resolve(extract_team_name(ev, "home"), cup_name, extract_team_short_name(ev, "home"))
        away = resolver.resolve(extract_team_name(ev, "away"), cup_name, extract_team_short_name(ev, "away"))
        if not home or not away:
            continue

        h_tier, h_tlabel = classify_cup_team_tier(home, cup_cfg, teams_2627, match_counts)
        a_tier, a_tlabel = classify_cup_team_tier(away, cup_cfg, teams_2627, match_counts)

        oh = safe_float_opt(ev.get("odds_home"))
        od = safe_float_opt(ev.get("odds_draw"))
        oa = safe_float_opt(ev.get("odds_away"))
        odds = {"h": oh, "d": od, "a": oa} if (oh or od or oa) else None

        by = safe_float_opt(ev.get("odds_btts_yes"))
        bn = safe_float_opt(ev.get("odds_btts_no"))
        btts = {"yes": by, "no": bn} if (by or bn) else None

        ou_vals = {
            "o15": safe_float_opt(ev.get("odds_over_15")),
            "u15": safe_float_opt(ev.get("odds_under_15")),
            "o25": safe_float_opt(ev.get("odds_over_25")),
            "u25": safe_float_opt(ev.get("odds_under_25")),
            "o35": safe_float_opt(ev.get("odds_over_35")),
            "u35": safe_float_opt(ev.get("odds_under_35")),
        }
        ou = {k: v for k, v in ou_vals.items() if v is not None} or None

        venue_obj = ev.get("venue")
        venue_name = venue_obj.get("name") if isinstance(venue_obj, dict) else None
        if not venue_name and ev.get("venue_id") is not None:
            try:
                venue_name = cup_venue_names.get(int(ev["venue_id"]))
            except (TypeError, ValueError):
                venue_name = None

        raw_ff = ev.get("funfacts")
        funfacts = [
            str(item.get("sentence")).strip()
            for item in (raw_ff if isinstance(raw_ff, list) else [])
            if isinstance(item, dict) and item.get("sentence")
        ]

        ai_preview_obj = ev.get("ai_preview")
        ai_preview_text = (
            str(ai_preview_obj.get("text")).strip()
            if isinstance(ai_preview_obj, dict) and ai_preview_obj.get("text")
            else None
        )

        ai_pred = preds_map.get(int(ev_id)) if ev_id is not None else None
        inj_counts = extract_injury_counts(ev, squads)
        is_derby = bool(ev.get("is_local_derby"))
        round_name = str(ev.get("round_name") or "").strip()

        fx_obj: dict[str, Any] = {
            "div": div,
            "league": cup_name,
            "is_cup": True,
            "date": date_ddmmyyyy,
            "time": time_hm,
            "home": home,
            "away": away,
            "home_tier": h_tier,
            "away_tier": a_tier,
            "home_tier_label": h_tlabel,
            "away_tier_label": a_tlabel,
            "odds": odds,
            "event_id": ev_id,
            "round": ev.get("round_number"),
            "_sort": sort_date,
        }
        if round_name:
            fx_obj["round_name"] = round_name
        if ev.get("is_neutral_ground"):
            fx_obj["neutral"] = True
        if btts:
            fx_obj["btts"] = btts
        if ou:
            fx_obj["ou"] = ou
        if venue_name:
            fx_obj["venue"] = venue_name
        if is_derby:
            fx_obj["derby"] = True
        if inj_counts:
            fx_obj["inj"] = inj_counts
        if ev.get("formations"):
            fx_obj["fmt"] = ev["formations"]
        if funfacts:
            fx_obj["funfacts"] = funfacts
            n_ff += 1
        if ai_preview_text:
            fx_obj["ai_preview"] = ai_preview_text
            n_ai_prev += 1
        if ai_pred:
            fx_obj["ai_pred"] = ai_pred
            n_ai_pred += 1
        cup_fixtures.append(fx_obj)

    comp_order_idx = {cfg["name"]: idx for idx, cfg in enumerate(CUP_COMPETITIONS.values())}
    cup_fixtures.sort(
        key=lambda f: (comp_order_idx.get(f["league"], 999), f["_sort"], f["time"], f["home"])
    )
    for f in cup_fixtures:
        f.pop("_sort", None)

    n_h2h_miss, n_h2h_api, n_h2h_fetched = backfill_missing_api_h2h(
        api_key, base_dir, cup_fixtures, local_venue_counts, local_pair_counts,
        events_by_id=cup_events_by_id,
    )

    competitions_list = [cfg["name"] for cfg in CUP_COMPETITIONS.values()]
    comp_meta: dict[str, dict[str, Any]] = {}
    for cfg in CUP_COMPETITIONS.values():
        entry: dict[str, Any] = {
            "div": cfg["div"],
            "country": cfg["country"],
            "group": cfg.get("group", "domestic"),
            "domestic_tiers": cfg["domestic_tiers"],
        }
        if cfg.get("short_code"):
            entry["short_code"] = cfg["short_code"]
        comp_meta[cfg["name"]] = entry
    payload = {
        "source": "bsd",
        "updated": dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "competitions": competitions_list,
        "competition_meta": comp_meta,
        "fixtures": cup_fixtures,
        "results": cup_results,
    }

    out_path = base_dir / "cups.js"
    json_str = json.dumps(payload, ensure_ascii=False, indent=2)
    out_path.write_text(f"var FOOTYCUPS = {json_str};\n", encoding="utf-8")

    update_prediction_ledger_upcoming(base_dir, cup_fixtures)
    ledger_stats = reconcile_prediction_ledger_results(base_dir, finished_by_id, finished_by_key)
    print(
        f"Exported cups.js: {len(cup_fixtures)} upcoming cup fixtures + {len(cup_results)} completed 26/27 cup matches "
        f"across {len(competitions_list)} competition(s) "
        f"(ai_pred: {n_ai_pred}, ai_preview: {n_ai_prev}, funfacts: {n_ff}, "
        f"api_h2h: {n_h2h_api}/{n_h2h_miss} [fetched {n_h2h_fetched}], "
        f"ledger: {ledger_stats['total']} tracked / {ledger_stats['graded']} graded) -> {out_path.name}"
    )
    return 0


def match_league(target: dict[str, Any], api_leagues: list[dict[str, Any]]) -> dict[str, Any] | None:
    target_countries = {norm(c) for c in target["countries"]}
    target_aliases = [norm(a) for a in target["aliases"]]

    for lg in api_leagues:
        lg_name = norm(lg.get("name") or lg.get("title"))
        lg_country = norm(extract_country(lg))
        if lg_country in target_countries and lg_name in target_aliases:
            return lg

    for lg in api_leagues:
        lg_name = norm(lg.get("name") or lg.get("title"))
        lg_country = norm(extract_country(lg))
        if not lg_country and lg_name in target_aliases:
            return lg

    for lg in api_leagues:
        lg_name = norm(lg.get("name") or lg.get("title"))
        lg_country = norm(extract_country(lg))
        if lg_country in target_countries:
            for alias in target_aliases:
                if re.search(rf"(^| ){re.escape(alias)}($| )", lg_name):
                    if "2" not in alias and re.search(r"(^| )2($| )", lg_name):
                        continue
                    return lg

    return None


def run_league_audit(api_key: str, list_all: bool) -> int:
    endpoint, api_leagues = fetch_paginated(LEAGUE_ENDPOINTS, api_key)
    print(f"Endpoint: {endpoint}")
    print(f"Total leagues returned by BSD API: {len(api_leagues)}\n")

    matched = 0
    print(f"{'FootyStats League':<28} | {'Status':<7} | {'BSD API Match (ID / Country / Name)'}")
    print("-" * 88)
    for target in TRACKED_LEAGUES:
        m = match_league(target, api_leagues)
        if m:
            matched += 1
            lg_id = m.get("id", "?")
            lg_country = extract_country(m) or "—"
            lg_name = m.get("name") or m.get("title") or "?"
            print(f"{target['name']:<28} | FOUND   | [{lg_id}] {lg_country} — {lg_name}")
        else:
            print(f"{target['name']:<28} | MISSING | —")

    print("-" * 88)
    print(f"Coverage: {matched} / {len(TRACKED_LEAGUES)} FootyStats leagues accessible.\n")

    if list_all:
        print("All leagues returned by BSD API:")
        for lg in sorted(api_leagues, key=lambda x: (extract_country(x), str(x.get("name") or ""))):
            print(f"  [{lg.get('id', '?')}] {extract_country(lg) or '—'} — {lg.get('name') or lg.get('title')}")
    return 0


def run_today_results(
    api_key: str,
    target_date: str,
    finished_only: bool,
    as_json: bool,
) -> int:
    endpoint, all_events = fetch_paginated(
        EVENT_ENDPOINTS,
        api_key,
        params={"date_from": target_date, "date_to": target_date},
    )

    filtered: list[tuple[str, dict[str, Any]]] = []
    for ev in all_events:
        lg_id = extract_league_id(ev)
        if lg_id not in AVAILABLE_LEAGUE_IDS:
            continue
        if finished_only and not is_finished(ev):
            continue
        filtered.append((AVAILABLE_LEAGUE_IDS[lg_id], ev))

    # Populate corners from BSD v2 /stats/ for finished CLI matches lacking inline corners
    cli_stats_targets = [
        ev for _, ev in filtered
        if is_finished(ev) and ev.get("id") is not None and extract_corners(ev) == (None, None)
    ]
    if cli_stats_targets:
        def _fetch_cli_stats(ev: dict[str, Any]) -> None:
            try:
                st = fetch_json(f"{BASE_URL}/api/v2/events/{ev['id']}/stats/", api_key)
                if isinstance(st, dict):
                    hc, ac = extract_corners(st)
                    if hc is not None and ac is not None:
                        ev["home_corners"] = hc
                        ev["away_corners"] = ac
            except Exception:
                pass
        with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
            list(pool.map(_fetch_cli_stats, cli_stats_targets))

    if as_json:
        print(
            json.dumps(
                {
                    "date": target_date,
                    "endpoint": endpoint,
                    "total_api_events": len(all_events),
                    "matched_count": len(filtered),
                    "events": [ev for _, ev in filtered],
                },
                indent=2,
                ensure_ascii=False,
            )
        )
        return 0

    finished_cnt = sum(1 for _, ev in filtered if is_finished(ev))
    print(f"Date: {target_date} | Endpoint: {endpoint}")
    print(
        f"FootyStats Leagues (19 tracked; excluding Scottish League One): "
        f"{len(filtered)} match(es) ({finished_cnt} finished) out of {len(all_events)} API events\n"
    )

    if not filtered:
        print("No matches found for your 19 available FootyStats leagues on this date.")
        return 0

    grouped: dict[str, list[dict[str, Any]]] = {}
    for lg_name, ev in filtered:
        grouped.setdefault(lg_name, []).append(ev)

    for lg_name in LEAGUE_ORDER:
        matches = grouped.get(lg_name)
        if not matches:
            continue
        matches.sort(key=lambda e: str(e.get("event_date") or e.get("date") or ""))
        print(f"== {lg_name} ({len(matches)}) ==")
        for ev in matches:
            status = format_status(ev)
            home = extract_team_name(ev, "home")
            away = extract_team_name(ev, "away")
            h, a, ht_h, ht_a = extract_score(ev)
            score_str = f"{h} - {a}" if (h is not None and a is not None) else "vs"
            extras: list[str] = []
            if ht_h is not None and ht_a is not None:
                extras.append(f"HT {ht_h}-{ht_a}")
            hc, ac = extract_corners(ev)
            if hc is not None and ac is not None:
                extras.append(f"Cnr {hc}-{ac} ({int(hc) + int(ac)})")
            extra_str = f"  [{', '.join(extras)}]" if extras else ""
            print(f"  [{status:<5}] {home:>24}  {score_str:^7}  {away:<24}{extra_str}")
        print()

    return 0


def resolve_team_logo(team_name: str, logos_map: dict[str, str]) -> str:
    if not logos_map:
        return ""
    if team_name in logos_map:
        return logos_map[team_name]
    n = norm(team_name)
    alias_key = BSD_TEAM_ALIASES.get(n)
    if alias_key and alias_key in logos_map:
        return logos_map[alias_key]
    for k, v in logos_map.items():
        if norm(k) == n:
            return v
    stripped = strip_club_noise(team_name)
    for k, v in logos_map.items():
        if norm(k) == stripped:
            return v
    return ""


def run_export_pl_html(
    api_key: str,
    html_path: Path,
    date_from: str,
    date_to: str,
) -> int:
    if not html_path.exists():
        print(f"Error: Template file not found: {html_path}", file=sys.stderr)
        return 1

    _, all_events = fetch_paginated(
        EVENT_ENDPOINTS,
        api_key,
        params={"date_from": date_from, "date_to": date_to},
    )
    pl_events = [e for e in all_events if extract_league_id(e) == 1]
    pl_events.sort(key=lambda e: str(e.get("event_date") or ""))

    logos_map = load_local_logos(html_path.parent)
    enriched: list[dict[str, Any]] = []

    for ev in pl_events:
        detail: dict[str, Any] = {}
        try:
            detail = fetch_json(f"{BASE_URL}/api/v2/events/{ev['id']}/", api_key)
        except Exception as exc:
            print(f"Warning: detail fetch failed for event {ev.get('id')}: {exc}", file=sys.stderr)

        home_name = extract_team_name(ev, "home")
        away_name = extract_team_name(ev, "away")
        home_obj = ev.get("home_team_obj") if isinstance(ev.get("home_team_obj"), dict) else {}
        away_obj = ev.get("away_team_obj") if isinstance(ev.get("away_team_obj"), dict) else {}

        enriched.append(
            {
                "id": ev.get("id"),
                "event_date": ev.get("event_date"),
                "round_number": ev.get("round_number"),
                "status": ev.get("status"),
                "home_team": home_name,
                "away_team": away_name,
                "home_short": home_obj.get("short_name") or home_name,
                "away_short": away_obj.get("short_name") or away_name,
                "home_logo": resolve_team_logo(home_name, logos_map),
                "away_logo": resolve_team_logo(away_name, logos_map),
                "home_score": ev.get("home_score"),
                "away_score": ev.get("away_score"),
                "odds_home": ev.get("odds_home"),
                "odds_draw": ev.get("odds_draw"),
                "odds_away": ev.get("odds_away"),
                "odds_btts_yes": ev.get("odds_btts_yes"),
                "odds_btts_no": ev.get("odds_btts_no"),
                "actual_home_xg": ev.get("actual_home_xg"),
                "actual_away_xg": ev.get("actual_away_xg"),
                "home_form": detail.get("home_form"),
                "away_form": detail.get("away_form"),
            }
        )

    payload = {
        "generated_at": dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%d %H:%M UTC"),
        "date_range": f"PREMIER LEAGUE · {date_from}"
        if date_from == date_to
        else f"PREMIER LEAGUE · {date_from} TO {date_to}",
        "fixtures": enriched,
    }

    html_text = html_path.read_text(encoding="utf-8")
    marker_re = re.compile(
        r"/\* __PL_FIXTURES_DATA_START__ \*/.*?/\* __PL_FIXTURES_DATA_END__ \*/",
        re.S,
    )
    if not marker_re.search(html_text):
        print(f"Error: Data markers not found in {html_path}", file=sys.stderr)
        return 1

    replacement = (
        "/* __PL_FIXTURES_DATA_START__ */\n"
        f"      const PL_PAYLOAD = {json.dumps(payload, indent=2, ensure_ascii=False)};\n"
        "      /* __PL_FIXTURES_DATA_END__ */"
    )
    updated_html = marker_re.sub(lambda _: replacement, html_text, count=1)
    html_path.write_text(updated_html, encoding="utf-8")

    print(f"Exported {len(enriched)} Premier League fixture(s) ({date_from} to {date_to}) -> {html_path}")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(
        description="BSD Football API 26/27 data exporter & CLI for FootyStats"
    )
    parser.add_argument("--api-key", help="BSD API token (defaults to BZZOIRO_API_KEY env var)")
    parser.add_argument(
        "--export-results",
        action="store_true",
        help="Export 26/27 BSD results + 19/20-25/26 cached CSVs into data.js",
    )
    parser.add_argument(
        "--export-fixtures",
        action="store_true",
        help="Export upcoming BSD fixtures (with 1X2, BTTS & O/U odds) into fixtures.js (+ cup competitions into cups.js)",
    )
    parser.add_argument(
        "--export-cups",
        action="store_true",
        help="Export tracked cup competitions (upcoming fixtures + 26/27 completed cup results) into cups.js",
    )
    parser.add_argument(
        "--export-all",
        action="store_true",
        help="Run --export-results, --export-fixtures, and --export-cups",
    )
    parser.add_argument(
        "--full-refresh",
        action="store_true",
        help="Force full 26/27 season sync from 2026-07-01 instead of incremental cache update",
    )
    parser.add_argument(
        "--days",
        type=int,
        default=14,
        help="Upcoming fixtures lookahead window in days for --export-fixtures (default: 14)",
    )
    parser.add_argument(
        "--date",
        default=dt.date.today().isoformat(),
        help="Date to query in YYYY-MM-DD format for CLI results view (default: today)",
    )
    parser.add_argument("--finished-only", action="store_true", help="Only show completed matches")
    parser.add_argument("--json", action="store_true", help="Print raw filtered JSON response")
    parser.add_argument("--leagues", action="store_true", help="Run league coverage audit")
    parser.add_argument("--list-all", action="store_true", help="With --leagues, list all API leagues")
    parser.add_argument(
        "--export-pl-html",
        metavar="HTML_FILE",
        help="Fetch upcoming Premier League fixtures and inject into HTML_FILE",
    )
    parser.add_argument("--date-from", help="Start date (YYYY-MM-DD) for --export-pl-html")
    parser.add_argument("--date-to", help="End date (YYYY-MM-DD) for --export-pl-html")
    args = parser.parse_args()

    api_key = (args.api_key or os.environ.get("BZZOIRO_API_KEY") or "").strip()
    if not api_key:
        print("Error: Set BZZOIRO_API_KEY environment variable or pass --api-key.", file=sys.stderr)
        return 1

    base_dir = Path(__file__).resolve().parent

    if args.export_all:
        rc1 = run_export_results(api_key, base_dir, full_refresh=args.full_refresh)
        rc2 = run_export_fixtures(api_key, base_dir, days=args.days)
        rc3 = run_export_cups(api_key, base_dir, days=max(args.days, 28), full_refresh=args.full_refresh)
        return rc1 or rc2 or rc3
    if args.export_results:
        return run_export_results(api_key, base_dir, full_refresh=args.full_refresh)
    if args.export_fixtures:
        rc1 = run_export_fixtures(api_key, base_dir, days=args.days)
        rc2 = run_export_cups(api_key, base_dir, days=max(args.days, 28), full_refresh=args.full_refresh)
        return rc1 or rc2
    if args.export_cups:
        return run_export_cups(api_key, base_dir, days=max(args.days, 28), full_refresh=args.full_refresh)
    if args.export_pl_html:
        today = dt.date.today()
        d_from = args.date_from or today.isoformat()
        d_to = args.date_to or (today + dt.timedelta(days=1)).isoformat()
        return run_export_pl_html(api_key, Path(args.export_pl_html), d_from, d_to)
    if args.leagues:
        return run_league_audit(api_key, args.list_all)
    return run_today_results(api_key, args.date, args.finished_only, args.json)


if __name__ == "__main__":
    raise SystemExit(main())
