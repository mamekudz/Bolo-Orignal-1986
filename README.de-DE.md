# Bolo Classic 1986

**[Bolo jetzt spielen](https://mamekudz.github.io/Bolo-Orignal-1986/)**

[English](README.md) · [Deutsch](README.de-DE.md) · [Español](README.es-ES.md) · [Français](README.fr-FR.md) · [日本語](README.ja-JP.md) · [한국어](README.ko-KR.md) · [Русский](README.ru-RU.md) · [简体中文](README.zh-CN.md)

[![BOLO](bolo-logo.png)](https://mamekudz.github.io/Bolo-Orignal-1986/)

![Bolo · Atari ST](docs/bolo-cover.webp)

Eigenständige Browserversion der Atari-ST-Fassung. Die statische Website liegt vollständig in `docs/` und lässt sich auch unter einem URL-Unterpfad betreiben.

Der SM124 frischt das Bild mit 71,2 Hz auf. Die Hauptschleife der erhaltenen Atari-Verkaufsfassung braucht regulär zwei Bildperioden pro Spielbild. Daraus ergibt sich eine Obergrenze von rund 35,6 Spielbildern pro Sekunde. Die Rekonstruktion verwendet diesen Takt für alle Level. Eine Messung am Originalgerät steht aus.

## Lokal spielen

Im Repository mit Node.js starten:

    node preview.mjs

Öffne http://127.0.0.1:8786/ und klicke auf das Cover. Der Vorspann läuft mit Musik. Ein weiterer Klick führt direkt ins Menü. Klicke dort unten auf die Startaufforderung. F4 öffnet die Highscore-Liste, F5 die Punktetabelle.

## Webhosting

Den Inhalt von `docs/` auf einen statischen Webserver kopieren. Für GitHub Pages kann der Ordner `/docs` auf dem Branch `main` als Quelle gewählt werden. Für einen geschlossenen Test den Zugriff beim Hosting beschränken.

## Test

    node --test classic.test.mjs

## Historische Druckurkunde

Laut Meinolf Schneider hatte die Atari-Fassung von 1986 eine eigene, grafisch anders gestaltete Urkunde, die das Spiel direkt auf dem Drucker ausgab. Die Datei `URK.TIF` aus `Urkunde.ZIP` gehört zur Fassung von 1993.

Im Dateisystem der Programmseite von `Bolo_ASH.stx` liegen `AUTO/ABOLO.PRG`, sechs Shape-Dateien und `STONES.BOL`. Das Programm enthält den Glückwunsch zum Sieg über den MEGA-GHOST. Die Druckroutine und die für die Urkunde verwendeten Daten sind noch nicht identifiziert. Für die weitere Untersuchung ist das Programm aus dem Abbild maßgeblich: Es unterscheidet sich binär von der gleichnamigen Kopie im archivierten Entwicklungsordner.

