# Bolo Classic 1986

**[Jugar a Bolo ahora](https://mamekudz.github.io/Bolo-Orignal-1986/)**

[English](README.md) · [Deutsch](README.de-DE.md) · [Español](README.es-ES.md) · [Français](README.fr-FR.md) · [日本語](README.ja-JP.md) · [한국어](README.ko-KR.md) · [Русский](README.ru-RU.md) · [简体中文](README.zh-CN.md)

[![BOLO](bolo-logo.png)](https://mamekudz.github.io/Bolo-Orignal-1986/)

![Bolo · Atari ST](docs/bolo-cover.webp)

Restauración para el navegador de la versión de Atari ST. El sitio estático completo se encuentra en `docs/` y también se puede alojar en una subruta.

Meinolf Amekudzi creó Bolo y figura en los créditos originales con su nombre de entonces, Meinolf Schneider.

El monitor SM124 refresca la pantalla a 71,2 Hz. En la versión comercial de Atari que se conserva, el bucle principal suele necesitar dos refrescos por imagen de juego. Esto da un máximo de unos 35,6 fotogramas por segundo. Queda pendiente medir la frecuencia real en el equipo original.

**Recomendamos configurar el monitor a 70 Hz** si admite esa frecuencia. El juego mide la frecuencia de refresco del navegador y se sincroniza cuando un número entero de refrescos por fotograma lo acerca al ritmo del Atari con un margen de aproximadamente el 2 %. A 70 Hz muestra 35 fotogramas por segundo a intervalos regulares, un 1,7 % por debajo del ritmo original. A 60 Hz mantiene 35,6 pasos por segundo, de modo que algunas posiciones de la bola duran un refresco y otras dos.

El botón **30 fps estables**, situado encima del campo de juego, está desactivado inicialmente. A 60 Hz, al activarlo el juego avanza un paso cada dos refrescos. El movimiento es uniforme y el juego va aproximadamente un 16 % más despacio. Pulsa de nuevo para recuperar el ritmo original. El navegador recuerda la selección. A 70 Hz ambos modos usan 35 fps.

## Jugar en local

Desde el directorio del repositorio, inicia el servidor con Node.js.

    node preview.mjs

Abre http://127.0.0.1:8786/ y haz clic en la portada para iniciar la introducción con música. Otro clic te lleva al menú. Para jugar, pulsa el mensaje de inicio en la parte inferior. F4 abre la clasificación y F5 muestra el valor de los bloques.

## Alojamiento web

Copia el contenido de `docs/` en un servidor web estático. En GitHub Pages, selecciona la carpeta `/docs` de la rama `main` como origen de publicación. Para una prueba privada, restringe el acceso desde el servicio de alojamiento.

## Ejecutar la prueba

    node --test classic.test.mjs
