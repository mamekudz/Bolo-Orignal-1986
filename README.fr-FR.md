# Bolo Classic 1986

![BOLO](bolo-logo.png)

[English](README.md) · [Deutsch](README.de-DE.md) · [Español](README.es-ES.md) · [Français](README.fr-FR.md) · [日本語](README.ja-JP.md) · [한국어](README.ko-KR.md) · [Русский](README.ru-RU.md) · [简体中文](README.zh-CN.md)

![Bolo · Atari ST](docs/bolo-cover.webp)

Restauration de la version Atari ST, jouable dans un navigateur. Le site statique se trouve entièrement dans `docs/` et peut aussi être hébergé dans un sous-répertoire.

## Jouer en local

Depuis le répertoire du dépôt, lancer le serveur avec Node.js.

    node preview.mjs

Ouvrir http://127.0.0.1:8786/. Cliquer une première fois sur l’écran titre pour lancer le générique et sa musique. Cliquer de nouveau pour commencer la partie.

## Hébergement web

Copier le contenu de `docs/` sur un serveur web statique. Pour GitHub Pages, choisir le dossier `/docs` de la branche `main` comme source de publication. Pour un test privé, restreindre l’accès auprès de l’hébergeur.

## Lancer le test

    node --test classic.test.mjs

## Le diplôme imprimé d’origine

D’après Meinolf Schneider, la version Atari de 1986 envoyait directement à l’imprimante un diplôme qui avait son propre graphisme. Le fichier `URK.TIF` de l’archive `Urkunde.ZIP` appartient à la version de 1993.

Dans l’image `Bolo_ASH.stx`, la face de la disquette réservée au programme contient `AUTO/ABOLO.PRG`, six fichiers graphiques et `STONES.BOL`. Le programme contient un message de félicitations pour la victoire sur le MEGA-GHOST. La routine d’impression et les données du diplôme restent à identifier. La suite des recherches doit porter sur l’exécutable de l’image disque, car son contenu binaire diffère de celui du fichier homonyme conservé dans le répertoire de développement.
