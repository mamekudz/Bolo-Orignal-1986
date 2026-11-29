# Bolo Classic 1986

**[Jouer à Bolo](https://mamekudz.github.io/Bolo-Orignal-1986/)**

[English](README.md) · [Deutsch](README.de-DE.md) · [Español](README.es-ES.md) · [Français](README.fr-FR.md) · [日本語](README.ja-JP.md) · [한국어](README.ko-KR.md) · [Русский](README.ru-RU.md) · [简体中文](README.zh-CN.md)

[![BOLO](bolo-logo.png)](https://mamekudz.github.io/Bolo-Orignal-1986/)

![Bolo · Atari ST](docs/bolo-cover.webp)

Restauration de la version Atari ST, jouable dans un navigateur. Le site statique se trouve entièrement dans `docs/` et peut aussi être hébergé dans un sous-répertoire.

Meinolf Amekudzi a créé Bolo. Il apparaît au générique du jeu original sous son nom de l’époque, Meinolf Schneider.

Le SM124 rafraîchit l’écran à 71,2 Hz. Dans la version commerciale Atari conservée, la boucle principale utilise normalement deux rafraîchissements par image de jeu, soit un maximum d’environ 35,6 images par seconde. La cadence réelle sur la machine d’origine reste à mesurer.

**Nous recommandons de régler le moniteur sur 70 Hz** si ce mode est disponible. Le jeu mesure la cadence du navigateur et se synchronise quand un nombre entier de rafraîchissements par image permet de rester à environ 2 % de la cadence Atari. À 70 Hz, on obtient 35 images par seconde à intervalles réguliers, soit environ 1,7 % de moins que la cadence d’origine. À 60 Hz, le jeu conserve 35,6 pas par seconde. Certaines positions de la balle restent donc visibles pendant un rafraîchissement, d’autres pendant deux.

Le bouton **30 i/s stables**, au-dessus du terrain, est désactivé par défaut. À 60 Hz, il fait avancer le jeu d’un pas tous les deux rafraîchissements. Le mouvement est régulier et le jeu ralentit d’environ 16 %. Un second clic rétablit le rythme d’origine. Le navigateur mémorise ce choix. À 70 Hz, les deux modes affichent 35 images par seconde.

## Jouer en local

Depuis le répertoire du dépôt, lancer le serveur avec Node.js.

    node preview.mjs

Ouvrez http://127.0.0.1:8786/ et cliquez sur la couverture pour lancer le générique en musique. Un autre clic mène au menu. Cliquez sur le message en bas pour jouer. F4 affiche les meilleurs scores et F5 le barème des points.

## Hébergement web

Copier le contenu de `docs/` sur un serveur web statique. Pour GitHub Pages, choisir le dossier `/docs` de la branche `main` comme source de publication. Pour un test privé, restreindre l’accès auprès de l’hébergeur.

## Lancer le test

    node --test classic.test.mjs
