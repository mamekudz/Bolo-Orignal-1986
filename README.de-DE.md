# Bolo Classic 1986

**[Bolo jetzt spielen](https://mamekudz.github.io/Bolo-Orignal-1986/)**

[English](README.md) · [Deutsch](README.de-DE.md) · [Español](README.es-ES.md) · [Français](README.fr-FR.md) · [日本語](README.ja-JP.md) · [한국어](README.ko-KR.md) · [Русский](README.ru-RU.md) · [简体中文](README.zh-CN.md)

[![BOLO](bolo-logo.png)](https://mamekudz.github.io/Bolo-Orignal-1986/)

![Bolo · Atari ST](docs/bolo-cover.webp)

Eigenständige Browserversion der Atari-ST-Fassung. Die statische Website liegt vollständig in `docs/` und lässt sich auch unter einem URL-Unterpfad betreiben.

Meinolf Schneider erinnert sich an Bolo als eines der frühen Atari-ST-Spiele, die mit 60 Hz liefen. Die Browserfassung berechnet Spielgeschehen und Animationen in festen Schritten von 1/60 Sekunde. Wie viele Bilder tatsächlich sichtbar werden, hängt von Browser und Bildschirm ab.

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

