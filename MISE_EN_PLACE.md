# Mise en place des versions et des mises à jour (une seule fois)

Même fonctionnement que Cuivre Studio. Deux dépôts GitHub sur le compte **clementdewailly-sketch** :

| Dépôt | Visibilité | Contenu |
|---|---|---|
| `kotonoha` | Privé ou public | le code (ce dossier) + la construction automatique |
| `kotonoha-releases` | **Public** | uniquement les installateurs `.exe` (là où l'appli cherche ses mises à jour) |

## 1. Créer les deux dépôts

Sur github.com → **New repository** :

1. `kotonoha` → Private (ou Public) → ne rien cocher d'autre → Create.
2. `kotonoha-releases` → **Public** → cocher **Add a README file** → Create.

Puis, dans ce dossier :

```
git init -b main
git add .
git commit -m "Kotonoha 1.0.0"
git remote add origin https://github.com/clementdewailly-sketch/kotonoha.git
git push -u origin main
```

## 2. Autoriser la publication des versions

1. GitHub → photo de profil → **Settings** → **Developer settings** → **Personal access tokens** →
   **Fine-grained tokens** → **Generate new token**.
2. Nom : `Kotonoha releases` · Expiration : 1 an.
3. **Repository access** → *Only select repositories* → `kotonoha-releases` (uniquement celui-là).
4. **Permissions** → *Repository permissions* → **Contents : Read and write**.
5. **Generate token** → copie-le (il ne s'affiche qu'une fois).
6. Dépôt `kotonoha` → **Settings** → **Secrets and variables** → **Actions** →
   **New repository secret** → nom `RELEASES_TOKEN`, valeur : le jeton copié → Add secret.

Le jeton ne peut écrire que dans `kotonoha-releases` : même en cas de fuite, ton code reste protégé.

Si tu préfères réutiliser le jeton de Cuivre Studio, ajoute simplement `kotonoha-releases` à sa liste de dépôts.

## 3. Publier une version

1. Mettre à jour `__version__` dans `kotonoha/__init__.py` (ex. `1.1.0`) et ajouter une section en haut de `NOUVEAUTES.md`.
2. Commit puis `git push` sur `main`.
3. GitHub joue d'abord toutes les lettres dans un navigateur (styles ancien et moderne, écran de téléphone),
   puis construit l'appli sur Windows, la teste, crée l'installateur et le publie (~15 min, onglet *Actions*).
   Une version déjà publiée n'est jamais refaite.
4. Les jeux installés affichent le bandeau « Kotonoha 1.1.0 est disponible » au démarrage.

## 4. Première installation sur le PC

Télécharge `Kotonoha-Setup-x.y.z.exe` sur
https://github.com/clementdewailly-sketch/kotonoha-releases/releases/latest et lance-le.

Windows affiche « Windows a protégé votre ordinateur » (l'installateur n'est pas signé par un certificat payant) :
**Informations complémentaires → Exécuter quand même**. Ensuite les mises à jour s'installent depuis le jeu.

La partie (lettres, notes, réglages) est dans `%APPDATA%\Kotonoha` et n'est jamais touchée par une mise à jour.
