# Bolo Classic 1986

**[Bolo jetzt spielen](https://mamekudz.github.io/Bolo-Orignal-1986/)**

[English](README.md) · [Deutsch](README.de-DE.md) · [Español](README.es-ES.md) · [Français](README.fr-FR.md) · [日本語](README.ja-JP.md) · [한국어](README.ko-KR.md) · [Русский](README.ru-RU.md) · [简体中文](README.zh-CN.md)

[![BOLO](bolo-logo.png)](https://mamekudz.github.io/Bolo-Orignal-1986/)

![Bolo · Atari ST](docs/bolo-cover.webp)

Eigenständige Browserversion der Atari-ST-Fassung. Die statische Website liegt vollständig in `docs/` und lässt sich auch unter einem URL-Unterpfad betreiben.

Bolo stammt von Meinolf Amekudzi, der im Originalspiel unter seinem damaligen Namen Meinolf Schneider genannt wird.

Der SM124 frischt das Bild mit 71,2 Hz auf. Die Hauptschleife der erhaltenen Atari-Verkaufsfassung braucht regulär zwei Bildperioden pro Spielbild. Daraus ergibt sich eine Obergrenze von rund 35,6 Spielbildern pro Sekunde. Eine Messung am Originalgerät steht aus.

**Für eine originalgetreue Wiedergabe empfehlen wir 70 Hz**, sofern dein Monitor diese Einstellung anbietet. Das Spiel misst den Bildtakt des Browsers. Ergibt eine ganze Zahl von Bildwechseln pro Spielbild eine Abweichung von höchstens rund 2 % vom Atari-Takt, synchronisiert sich das Spiel damit. Bei 70 Hz erscheint so genau bei jedem zweiten Bildwechsel ein neues Spielbild. Das ergibt gleichmäßige 35 Spielbilder pro Sekunde, rund 1,7 % langsamer als der Solltakt des Originals. Bei 60 Hz bleiben es 35,6 Spielschritte pro Sekunde. Dadurch ist die Kugel an manchen Positionen einen Bildwechsel lang zu sehen, an anderen zwei.

Der Button **Gleichmäßige 30 fps** über dem Spielfeld ist zunächst ausgeschaltet. Bei 60 Hz schaltet er auf einen Spielschritt alle zwei Bildwechsel um. Die Kugel bewegt sich gleichmäßiger, das Spiel läuft rund 16 % langsamer. Ein erneuter Klick schaltet auf Originaltempo zurück. Der Browser merkt sich die Auswahl. Bei 70 Hz verwenden beide Einstellungen 35 Spielbilder pro Sekunde.

## Lokal spielen

Im Repository mit Node.js starten:

    node preview.mjs

Öffne http://127.0.0.1:8786/ und klicke auf das Cover. Der Vorspann läuft mit Musik. Ein weiterer Klick führt direkt ins Menü. Klicke dort unten auf die Startaufforderung. F4 öffnet die Highscore-Liste, F5 die Punktetabelle.

## Webhosting

Den Inhalt von `docs/` auf einen statischen Webserver kopieren. Für GitHub Pages kann der Ordner `/docs` auf dem Branch `main` als Quelle gewählt werden. Für einen geschlossenen Test den Zugriff beim Hosting beschränken.

## Test

    node --test classic.test.mjs
