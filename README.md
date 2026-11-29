# Bolo Classic 1986

Eigenständige Browserversion der Atari-ST-Fassung. Die statische Website liegt vollständig in `docs/` und lässt sich auch unter einem URL-Unterpfad betreiben.

## Lokal spielen

Im Repository mit Node.js starten:

    node preview.mjs

Anschließend http://127.0.0.1:8786/ öffnen. Der erste Klick ins Titelbild startet Vorspann und Musik, ein weiterer Klick startet das Spiel.

## Webhosting

Den Inhalt von `docs/` auf einen statischen Webserver kopieren. Für GitHub Pages kann der Ordner `/docs` auf dem Branch `main` als Quelle gewählt werden. Für einen geschlossenen Test den Zugriff beim Hosting beschränken.

## Test

    node --test classic.test.mjs

## Historische Druckurkunde

Laut Meinolf Schneider hatte die Atari-Fassung von 1986 eine eigene, grafisch anders gestaltete Druckurkunde. Die Datei `URK.TIF` aus `Urkunde.ZIP` gehört zur Fassung von 1993. Für die Restaurierung der Atari-Urkunde wird noch eine Vorlage oder ein Ausdruck der 1986er Fassung gesucht.

