# Kotonoha (言の葉)

Apprendre le japonais en déchiffrant les lettres de Hana — sans aucune traduction. Windows 10 / 11 (64 bits) et macOS 12 ou plus récent (Mac à puce Apple).

## Installer sur Windows

1. Ouvre la dernière version dans **Releases** (à droite).
2. Télécharge **`Kotonoha-Setup-x.y.z.exe`** et lance-le : installation pour ton compte, sans droits administrateur.
3. Windows peut afficher « Windows a protégé votre ordinateur » (l'installateur n'est pas signé) :
   clique sur **Informations complémentaires → Exécuter quand même**. Tu peux vérifier le fichier avec
   l'empreinte SHA-256 publiée à côté (`.sha256`).

Le jeu utilise Microsoft Edge WebView2, déjà présent sur Windows 10 et 11 à jour.

## Installer sur Mac

1. Télécharge **`Kotonoha-x.y.z-mac.dmg`** dans la dernière version, ouvre-le et glisse **Kotonoha** dans
   **Applications**.
2. L'app n'est pas signée par Apple : au premier lancement, macOS refuse de l'ouvrir. Fais **clic droit (ou
   Ctrl-clic) sur Kotonoha → Ouvrir → Ouvrir**. Sur macOS 15 et plus : lance-la une fois, puis va dans
   **Réglages Système → Confidentialité et sécurité** et clique sur **Ouvrir quand même**.
3. Ensuite elle s'ouvre normalement. Elle fonctionne sur les Mac à puce Apple (M1 et suivants).

## Mises à jour

Elles se font depuis le jeu (bandeau 更新), sur Windows comme sur Mac. Le jeu vérifie l'empreinte SHA-256 de
chaque fichier avant de l'installer, et rien ne s'installe sans ton accord.

Sur Mac, les versions 1.4.2 à 1.5.1 ne voyaient pas les mises à jour : installe la 1.5.2 (ou plus récente) une
fois à la main depuis le `.dmg`, en remplaçant l'ancienne dans Applications. Garde l'app dans **Applications**
(pas lancée depuis le `.dmg` ni depuis Téléchargements), sinon macOS l'empêche de se remplacer elle-même.

## Confidentialité

Aucune statistique ni télémétrie. Le jeu ne contacte que GitHub, pour les mises à jour.
