# Bolo Classic 1986

**[Play Bolo now](https://mamekudz.github.io/Bolo-Orignal-1986/)**

[English](README.md) · [Deutsch](README.de-DE.md) · [Español](README.es-ES.md) · [Français](README.fr-FR.md) · [日本語](README.ja-JP.md) · [한국어](README.ko-KR.md) · [Русский](README.ru-RU.md) · [简体中文](README.zh-CN.md)

[![BOLO](bolo-logo.png)](https://mamekudz.github.io/Bolo-Orignal-1986/)

![Bolo · Atari ST](docs/bolo-cover.webp)

A standalone browser restoration of the Atari ST game. The entire static site is in `docs/` and can also be hosted under a URL subpath.

## Play locally

From the repository directory, start the server with Node.js.

    node preview.mjs

Open http://127.0.0.1:8786/ and click the cover to start the intro with music. Click again to skip to the menu, then click the start prompt near the bottom. F4 opens the high scores and F5 shows the point values.

## Web hosting

Copy the contents of `docs/` to a static web server. For GitHub Pages, select the `/docs` folder on the `main` branch as the publishing source. For a closed playtest, restrict access through your hosting provider.

## Run the test

    node --test classic.test.mjs

## The original printed certificate

Meinolf Schneider recalls that the 1986 Atari edition sent its own distinct certificate directly to the printer. The `URK.TIF` file in `Urkunde.ZIP` belongs to the 1993 edition.

The program side of `Bolo_ASH.stx` contains `AUTO/ABOLO.PRG`, six shape files, and `STONES.BOL`. The program contains a message congratulating the player on defeating the MEGA-GHOST. The printing routine and certificate data have yet to be identified. Further investigation should use the executable from the disk image, because the copy with the same name in the archived development directory differs at the binary level.
