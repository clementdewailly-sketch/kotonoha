"""Les lettres de Hana, chapitre par chapitre (un fichier par chapitre ; outils d'écriture dans outils.py).

Règles de progression : voir outils/progression.py (vérifiées à chaque construction).
"""
from .c01_kazu import C1
from .c02_jikan import C2
from .c03_shizen import C3
from .c04_ikimono import C4
from .c05_kaimono import C5
from .c06_basho import C6
from .c07_kanji import C7
from .c08_tegami import C8
from .c09_uta import C9
from .c10_iroha import C10
from .c11_sankaku import C11
from .c12_houteishiki import C12
from .c13_kansuu import C13
from .c14_chikara import C14
from .c15_nami import C15
from .c16_bibun import C16
from .c17_bekutoru import C17
from .c18_denki import C18
from .c19_fukusosuu import C19

CHAPITRES = [C1, C2, C3, C4, C5, C6, C7, C8, C9, C11, C12, C13, C14, C15, C16, C17, C18, C19, C10]

# Lecture récitée du poème iroha (prononciation traditionnelle), pour l'audio uniquement
IROHA_LECTURE = ("いろはにおえど ちりぬるを わがよたれぞ つねならん ういのおくやま きょうこえて "
                 "あさきゆめみじ えいもせず")
