"""Tables des kana (五十音) et romanisations acceptées pour vérifier les notes du joueur."""

_BASE = [
    ("あいうえお", ["a", "i", "u", "e", "o"]),
    ("かきくけこ", ["ka", "ki", "ku", "ke", "ko"]),
    ("さしすせそ", ["sa", "shi si", "su", "se", "so"]),
    ("たちつてと", ["ta", "chi ti", "tsu tu", "te", "to"]),
    ("なにぬねの", ["na", "ni", "nu", "ne", "no"]),
    ("はひふへほ", ["ha wa", "hi", "fu hu", "he e", "ho"]),
    ("まみむめも", ["ma", "mi", "mu", "me", "mo"]),
    ("や・ゆ・よ", ["ya", "", "yu", "", "yo"]),
    ("らりるれろ", ["ra la", "ri li", "ru lu", "re le", "ro lo"]),
    ("わゐ・ゑを", ["wa", "wi i", "", "we e", "wo o"]),
    ("ん・・・・", ["n nn m", "", "", "", ""]),
    ("がぎぐげご", ["ga", "gi", "gu", "ge", "go"]),
    ("ざじずぜぞ", ["za", "ji zi", "zu", "ze", "zo"]),
    ("だぢづでど", ["da", "ji di dji", "zu du dzu", "de", "do"]),
    ("ばびぶべぼ", ["ba", "bi", "bu", "be", "bo"]),
    ("ぱぴぷぺぽ", ["pa", "pi", "pu", "pe", "po"]),
    ("ゃゅょっー", ["ya petit ya", "yu petit yu", "yo petit yo", "petit tsu double consonne tsu pause",
                    "allongement long voyelle longue"]),
]


def _kata(t):
    return "".join(chr(ord(c) + 0x60) if "ぁ" <= c <= "ゖ" else c for c in t)


KANA = {}
TABLES = {"hira": [], "kata": []}
for ligne, romaji in _BASE:
    TABLES["hira"].append([c if c != "・" else "" for c in ligne])
    TABLES["kata"].append([_kata(c) if c not in "・ー" else ("ー" if c == "ー" else "") for c in ligne])
    for c, r in zip(ligne, romaji):
        if c == "・" or not r:
            continue
        sens = list(dict.fromkeys(r.split() + [r]))
        KANA[c] = sens
        if c != "ー":
            KANA[_kata(c)] = sens
