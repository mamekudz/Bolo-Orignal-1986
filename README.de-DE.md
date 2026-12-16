# Bolo Classic 1986 & Bolo-Werkstatt · v2.4.1

**[Bolo jetzt spielen](https://mamekudz.github.io/Bolo-Orignal-1986/)**

[English](README.md) · [Deutsch](README.de-DE.md) · [Español](README.es-ES.md) · [Français](README.fr-FR.md) · [日本語](README.ja-JP.md) · [한국어](README.ko-KR.md) · [Русский](README.ru-RU.md) · [简体中文](README.zh-CN.md)

[![BOLO](bolo-logo.png)](https://mamekudz.github.io/Bolo-Orignal-1986/)

![Bolo · Atari ST](docs/bolo-cover.webp)

Eigenständige Browserversion der Atari-ST-Fassung. Die statische Website liegt vollständig in `docs/` und lässt sich auch unter einem URL-Unterpfad betreiben.

Bolo stammt von Meinolf Amekudzi, der im Originalspiel unter seinem damaligen Namen Meinolf Schneider genannt wird.

Version 2.0.0 vereint Bolo Classic und die Werkstatt. Du startest mit fünf Bällen. Bei 00 wartet der MEGA-GHOST aus 185 Teilen. Die Rekonstruktion nutzt den Atari-Zufallsgenerator und berechnet die Bewegungsphasen mit Festkommaarithmetik.

**Lokales Replay.** Classic zeichnet deine Partie ab dem Start über alle Level hinweg auf. Gib die Maus mit Esc frei und wähle vor der nächsten Partie **Replay speichern**. Über **Replay öffnen** lädst du die JSON-Datei. F3 pausiert die Wiedergabe oder setzt sie fort. **Einzelschritt** zeigt den nächsten Spielschritt. Mit Esc kehrst du zurück. Werkstattpartien werden nicht aufgezeichnet. Replays reichen keine Punkte ein.

## Bolo AI Challenge

Kann eine KI aus aufeinanderfolgenden Spielbildern vorhersagen, wo der Ball nach dem nächsten Abpraller sein wird? In der Bolo AI Challenge steuern Programme den Schläger auf beiden Achsen. Anhand von Aufzeichnungen lassen sich ihre Spielzüge und Punktzahlen vergleichen.

Der lokale Forschungsprototyp unterstützt derzeit ausschließlich **Bolo Classic 1986 · Atari ST monochrom**. Der Challenge-Dienst und der Spieladapter sind im öffentlichen Repository nicht enthalten. Die Challenge lässt sich daher mit diesem Repository allein nicht starten.

## Bolo-Werkstatt

Öffne **Werkstatt** über dem Spielfeld. Die beiden Originaldisketten enthalten je 100 Bilder. Wähle eine der 46 Steinarten und ziehe die Maus über das Raster. Mit Rechtsklick oder dem Radierer entfernst du Steine. Schwerkraft und Eis stellst du über dem Spielfeld ein.

**Testen** startet einen Versuch im gewählten Bild. **Sammlung spielen · 50 Stufen** startet eine ganze Partie mit der aktuellen Sammlung. Pro Stufe wählt das Spiel ein Bild aus dem nächsten Paar, von 00/01 bis 98/99. Die Anzeige zählt von 50 auf 01 herunter. Esc führt zurück zur Werkstatt. Punkte aus Werkstattpartien bleiben außerhalb der Bestenliste.

F1 schaltet die Hilfe ein und aus. Mit F2 und F3 platzierst du Schläger und Ball. F6 leert das Raster. Markiere ein Bild mit F7, wechsle zum Zielbild und drücke F8 zum Kopieren oder F9 zum Tauschen. Strg+Z macht eine Änderung rückgängig.

F4 öffnet eine lokale `STONES.BOL`. F5 lädt alle 100 Bilder als `STONES.BOL` mit neu berechneten Atari-Prüfsummen in den Downloadordner des Browsers herunter. **Werkstatt verlassen** oder F10 führt ins Spielmenü. Die Änderungen bleiben im Tab erhalten, bis du eine andere Sammlung lädst, die Seite neu lädst oder den Tab schließt.

**Veröffentlichen** gibt die 100 Bilder erst nach Eingabe eines Titels und Bestätigung frei. F5 speichert ausschließlich lokal. Wähle unter **Levelsets** eine Sammlung und klicke auf **Spielen**. **Zurück zum Original** führt ins ursprüngliche Spielmenü. Mit F3 kannst du eine unterbrochene Originalpartie fortsetzen. Nur Originalpartien zählen für die Bestenliste.

## Bildschirm und Spieltempo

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

    node --test classic.test.mjs highscores.test.mjs workshop.test.mjs levelsets.test.mjs replay.test.mjs

**Lokale KI-Auswahl (2.4.0).** Wähle **Regelbot** oder **Trainiertes Modell (experimentell)** und starte die lokale KI. **B** wechselt zwischen KI und manueller Steuerung; Pause und manuelle Übernahme funktionieren mit beiden Agenten. Ein Wechsel der Auswahl stoppt den aktiven Agenten. Das Modell läuft lokal auf der CPU, wurde offline trainiert und lernt während des Spiels nicht weiter. Es verliert weiterhin häufig Bälle; unterstützte Partien reichen keine Highscores ein.
