# Bolo Classic 1986

**[Jouer à Bolo](https://mamekudz.github.io/Bolo-Orignal-1986/)**

[English](README.md) · [Deutsch](README.de-DE.md) · [Español](README.es-ES.md) · [Français](README.fr-FR.md) · [日本語](README.ja-JP.md) · [한국어](README.ko-KR.md) · [Русский](README.ru-RU.md) · [简体中文](README.zh-CN.md)

[![BOLO](bolo-logo.png)](https://mamekudz.github.io/Bolo-Orignal-1986/)

![Bolo · Atari ST](docs/bolo-cover.webp)

Restauration de la version Atari ST, jouable dans un navigateur. Le site statique se trouve entièrement dans `docs/` et peut aussi être hébergé dans un sous-répertoire.

Le SM124 rafraîchit l’écran à 71,2 Hz. Dans la version commerciale Atari conservée, la boucle principale utilise normalement deux rafraîchissements par image de jeu, soit un maximum d’environ 35,6 images par seconde. La restauration adopte cette cadence pour tous les niveaux. La cadence réelle sur la machine d’origine reste à mesurer.

## Jouer en local

Depuis le répertoire du dépôt, lancer le serveur avec Node.js.

    node preview.mjs

Ouvrez http://127.0.0.1:8786/ et cliquez sur la couverture pour lancer le générique en musique. Un autre clic mène au menu. Cliquez sur le message en bas pour jouer. F4 affiche les meilleurs scores et F5 le barème des points.

## Hébergement web

Copier le contenu de `docs/` sur un serveur web statique. Pour GitHub Pages, choisir le dossier `/docs` de la branche `main` comme source de publication. Pour un test privé, restreindre l’accès auprès de l’hébergeur.

## Lancer le test

    node --test classic.test.mjs

## Le diplôme imprimé d’origine

D’après Meinolf Schneider, la version Atari de 1986 envoyait directement à l’imprimante un diplôme qui avait son propre graphisme. Le fichier `URK.TIF` de l’archive `Urkunde.ZIP` appartient à la version de 1993.

Dans l’image `Bolo_ASH.stx`, la face de la disquette réservée au programme contient `AUTO/ABOLO.PRG`, six fichiers graphiques et `STONES.BOL`. Le programme contient un message de félicitations pour la victoire sur le MEGA-GHOST. La routine d’impression et les données du diplôme restent à identifier. La suite des recherches doit porter sur l’exécutable de l’image disque, car son contenu binaire diffère de celui du fichier homonyme conservé dans le répertoire de développement.
