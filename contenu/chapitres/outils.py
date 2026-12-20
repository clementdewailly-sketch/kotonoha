"""Outils d'écriture des lettres et des énigmes.

Une lettre est un dictionnaire :
  id        identifiant stable (« k1_05 ») : il sert aux sauvegardes, ne jamais le réutiliser pour autre chose
  titre     phrase japonaise (mots déjà vus ou vus dans la lettre)
  lignes    phrases, ou (image, phrase) pour un instrument (horloge, balance…)
  enigmes   les questions de Hana (fonctions ci-dessous)
  apres     ce que Hana répond quand tout est résolu : phrases, ou (figure, phrase) — une figure ne vient
            qu'après la déduction, jamais avant
options : probleme=True (page d'exercices, sans leçon), repere="nom" (le jeu s'en sert : mini-jeux, succès),
          debloque="dictionnaire", fin=True, exception="raison" (règle de progression levée, voir
          outils/progression.py).

Écriture des phrases : mots séparés par des espaces (« 一 たす 一 は 二 »). Nombres et compteurs collés
(« 六十秒 », « 何分 ») : ils sont découpés en mots à la construction. « 日:ひ » choisit un sens.
Variables : {name}, {lever}, {saison}.
"""


def lettre(id, titre, lignes, enigmes, apres=(), **opt):
    return {"id": id, "titre": titre, "lignes": list(lignes), "enigmes": list(enigmes), "apres": list(apres), **opt}


def probleme(id, titre, enigmes, lignes=(), apres=(), **opt):
    """Une page d'exercices (comme les « problèmes » de Message From Aliens) : elle reprend ce qui précède."""
    return lettre(id, titre, lignes, enigmes, apres, probleme=True, **opt)


def chapitre(id, titre, lettres, **opt):
    return {"id": id, "titre": titre, "messages": list(lettres), **opt}


# ------------------------------------------------------------------ énigmes


def choix(q, opts, a, img=None, aide=None, indice=None):
    """Choisir la bonne réponse. aide : phrase japonaise donnée en indice ; indice : schéma donné en indice."""
    return {"t": "choix", "q": q, "opts": list(opts), "a": a, "img": img, "aide": aide, "indice": indice}


def oui_non(q, oui, img=None, aide=None):
    return choix(q, ["はい", "いいえ"], 0 if oui else 1, img, aide)


def vrai_faux(q, affirmations, aide=None, img=None):
    """Juger chaque affirmation : ○ (juste) ou × (faux). affirmations : [(phrase, True/False), …]."""
    return {"t": "vrai_faux", "q": q, "affs": [p for p, _ in affirmations], "a": [bool(v) for _, v in affirmations],
            "aide": aide, "img": img}


def case(q, tuiles, reps=None, aide=None, img=None):
    """Remplir les cases « ＿ » de la phrase avec des tuiles (réutilisables). reps : les remplissages justes
    (« 二 三 », une case après l'autre) ; sans reps, la construction calcule toutes les égalités justes."""
    return {"t": "cases", "q": q, "tuiles": list(tuiles), "reps": list(reps) if reps else None, "aide": aide, "img": img}


def operateurs(q, ops=("たす", "ひく", "かける", "わる"), aide=None):
    """Placer たす / ひく / かける / わる dans les cases pour que l'égalité soit juste."""
    return case(q, ops, None, aide)


def nombre(q, valeur, img=None, aide=None):
    """Composer la réponse avec le clavier de nombres en kanji (seulement les signes déjà rencontrés)."""
    return {"t": "nombre", "q": q, "a": valeur, "img": img, "aide": aide}


def ordre(q, rep, img=None, extra=(), autres=(), aide=None):
    """Remettre des tuiles dans l'ordre. rep : la phrase attendue ; extra : tuiles pièges ; autres : autres
    réponses acceptées (les calculs avec たす et かける sont acceptés dans les deux sens automatiquement)."""
    return {"t": "ordre", "q": q, "rep": [rep, *autres], "img": img, "extra": list(extra), "aide": aide}


def grille(q, depart, arrivee, taille=5):
    return {"t": "grille", "q": q, "depart": depart, "a": arrivee, "taille": taille}


def horloge(q, h, m=0, aide=None):
    return {"t": "horloge", "q": q, "a": [h, m], "aide": aide}


def nom(q):
    return {"t": "nom", "q": q}


def libre(q, opts, var):
    """Réponse personnelle : toutes les réponses sont justes ; la valeur choisie est retenue dans {var}."""
    return {"t": "libre", "q": q, "opts": [o for o, _ in opts], "vals": [v for _, v in opts], "var": var}


def jeu(genre, tours=5, q=None):
    """Mini-jeu généré (calcul, unites, jours, horloge, clavier, kana)."""
    return {"t": "jeu", "genre": genre, "tours": tours, "q": q}


def kana(lignes):
    return {"kana": lignes}
