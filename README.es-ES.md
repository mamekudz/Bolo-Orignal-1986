# Bolo Classic 1986

**[Jugar a Bolo ahora](https://mamekudz.github.io/Bolo-Orignal-1986/)**

[English](README.md) · [Deutsch](README.de-DE.md) · [Español](README.es-ES.md) · [Français](README.fr-FR.md) · [日本語](README.ja-JP.md) · [한국어](README.ko-KR.md) · [Русский](README.ru-RU.md) · [简体中文](README.zh-CN.md)

[![BOLO](bolo-logo.png)](https://mamekudz.github.io/Bolo-Orignal-1986/)

![Bolo · Atari ST](docs/bolo-cover.webp)

Restauración para el navegador de la versión de Atari ST. El sitio estático completo se encuentra en `docs/` y también se puede alojar en una subruta.

El monitor SM124 refresca la pantalla a 71,2 Hz. En la versión comercial de Atari que se conserva, el bucle principal suele necesitar dos refrescos por imagen de juego. Esto da un máximo de unos 35,6 fotogramas por segundo. La reconstrucción usa ese ritmo en todos los niveles. Queda pendiente medir la frecuencia real en el equipo original.

## Jugar en local

Desde el directorio del repositorio, inicia el servidor con Node.js.

    node preview.mjs

Abre http://127.0.0.1:8786/ y haz clic en la portada para iniciar la introducción con música. Otro clic te lleva al menú. Para jugar, pulsa el mensaje de inicio en la parte inferior. F4 abre la clasificación y F5 muestra el valor de los bloques.

## Alojamiento web

Copia el contenido de `docs/` en un servidor web estático. En GitHub Pages, selecciona la carpeta `/docs` de la rama `main` como origen de publicación. Para una prueba privada, restringe el acceso desde el servicio de alojamiento.

## Ejecutar la prueba

    node --test classic.test.mjs

## El diploma impreso original

Según Meinolf Schneider, la edición de Atari de 1986 enviaba directamente a la impresora un diploma con diseño propio. El archivo `URK.TIF` de `Urkunde.ZIP` pertenece a la edición de 1993.

La cara del disquete que contiene el programa en `Bolo_ASH.stx` incluye `AUTO/ABOLO.PRG`, seis archivos de gráficos y `STONES.BOL`. El programa contiene un mensaje de felicitación por derrotar al MEGA-GHOST. Aún no se han identificado la rutina de impresión ni los datos del diploma. Para continuar la investigación hay que usar el ejecutable de la imagen de disco, ya que su contenido binario difiere del de la copia homónima del directorio de desarrollo archivado.
