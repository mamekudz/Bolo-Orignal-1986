# Bolo Classic 1986 & Atelier Bolo · v2.4.1

**[Jouer à Bolo](https://mamekudz.github.io/Bolo-Orignal-1986/)**

[English](README.md) · [Deutsch](README.de-DE.md) · [Español](README.es-ES.md) · [Français](README.fr-FR.md) · [日本語](README.ja-JP.md) · [한국어](README.ko-KR.md) · [Русский](README.ru-RU.md) · [简体中文](README.zh-CN.md)

[![BOLO](bolo-logo.png)](https://mamekudz.github.io/Bolo-Orignal-1986/)

![Bolo · Atari ST](docs/bolo-cover.webp)

Restauration de la version Atari ST, jouable dans un navigateur. Le site statique se trouve entièrement dans `docs/` et peut aussi être hébergé dans un sous-répertoire.

Meinolf Amekudzi a créé Bolo. Il apparaît au générique du jeu original sous son nom de l’époque, Meinolf Schneider.

La version 2.0.0 réunit Bolo Classic et son éditeur de niveaux. Tu commences avec cinq balles. À 00, tu affrontes le MEGA-GHOST composé de 185 éléments. Le jeu reprend le générateur aléatoire de l’Atari et calcule les phases de mouvement en virgule fixe.

**Enregistrement local.** Classic enregistre automatiquement la partie d’un niveau à l’autre. Appuie sur Échap pour libérer la souris et choisis **Enregistrer la partie** avant de commencer une nouvelle partie. Charge le fichier JSON avec **Ouvrir une partie enregistrée**. F3 suspend ou reprend la lecture. **Pas suivant** avance d’un pas de simulation. Échap permet de revenir au jeu. Les parties de l’atelier sont exclues. La lecture n’envoie aucun score.

## Bolo AI Challenge

Une IA peut-elle prévoir la trajectoire de la balle après le prochain rebond en observant une suite d’images du jeu ? Dans la Bolo AI Challenge, les programmes déplacent la raquette sur les deux axes. Les enregistrements permettent de comparer leurs mouvements et leurs scores.

Le prototype de recherche local prend uniquement en charge **Bolo Classic 1986 · Atari ST monochrome** pour le moment. Le dépôt public ne contient ni le service de la Bolo AI Challenge ni l’adaptateur du jeu. Il ne suffit donc pas pour lancer le défi.

## Atelier Bolo

Ouvre **Atelier** au-dessus du terrain. Les deux disquettes originales contiennent chacune 100 tableaux. Choisis parmi 46 types de briques et fais glisser la souris sur la grille. Le clic droit ou la gomme efface les briques. La gravité et la glace se règlent en haut.

**Tester** lance un essai du tableau choisi. **Jouer la collection · 50 niveaux** lance une partie complète avec la collection actuelle. À chaque niveau, le jeu choisit un tableau de la paire suivante, de 00/01 à 98/99. Le compteur descend de 50 à 01. Échap revient à l’atelier. Les scores de l’atelier restent hors classement.

F1 affiche ou masque l’aide. F2 et F3 placent la raquette et la balle. F6 vide la grille. Marque un tableau avec F7, choisis la destination, puis appuie sur F8 pour copier ou F9 pour échanger. Ctrl+Z annule une modification.

F4 ouvre un fichier local `STONES.BOL`. F5 télécharge les 100 tableaux avec les sommes de contrôle Atari recalculées. Enregistre avant de fermer l’onglet. F10 revient au menu.

**Publier** partage les 100 tableaux après saisie du titre et confirmation. F5 enregistre en local. Choisis une collection dans **Collections**, puis **Jouer**. **Retour à l’original** rétablit le menu initial. Seules les parties originales comptent pour le classement.

## Affichage et vitesse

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

    node --test classic.test.mjs highscores.test.mjs workshop.test.mjs levelsets.test.mjs replay.test.mjs

**Choix de l’IA locale (2.4.0).** Choisissez **Bot à règles** ou **Modèle entraîné (expérimental)**, puis démarrez l’IA. **B** alterne IA et contrôle manuel. Pause et reprise manuelle fonctionnent avec les deux ; changer la sélection arrête l’agent. Le modèle utilise le CPU local, a été entraîné hors ligne et ne continue pas à apprendre en jouant. Il perd encore souvent des balles ; les parties assistées ne publient aucun record.
