"""Chapitre secret : いろは — le poème qui contient chaque kana une fois. Il s'ouvre hors de la progression."""
from .outils import chapitre, jeu, kana, lettre

C10 = chapitre("c10", "いろは", [
    lettre("k10_1", "いろは",
           ["これ は いろは です 。",
            kana(["いろはにほへと", "ちりぬるを", "わかよたれそ", "つねならむ", "うゐのおくやま", "けふこえて",
                  "あさきゆめみし", "ゑひもせす"])],
           [jeu("kana", 8)],
           apres=["いろは は 日本 の うた です 。", "{name} さん 、 ありがとう 。"]),
], secret=True)
