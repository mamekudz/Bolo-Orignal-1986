# Bolo Classic 1986 & Taller de Bolo · v2.4.0

**[Jugar a Bolo ahora](https://mamekudz.github.io/Bolo-Orignal-1986/)**

[English](README.md) · [Deutsch](README.de-DE.md) · [Español](README.es-ES.md) · [Français](README.fr-FR.md) · [日本語](README.ja-JP.md) · [한국어](README.ko-KR.md) · [Русский](README.ru-RU.md) · [简体中文](README.zh-CN.md)

[![BOLO](bolo-logo.png)](https://mamekudz.github.io/Bolo-Orignal-1986/)

![Bolo · Atari ST](docs/bolo-cover.webp)

Restauración para el navegador de la versión de Atari ST. El sitio estático completo se encuentra en `docs/` y también se puede alojar en una subruta.

Meinolf Amekudzi creó Bolo y figura en los créditos originales con su nombre de entonces, Meinolf Schneider.

La versión 2.0.0 reúne Bolo Classic y el editor de niveles. Empiezas con cinco bolas. Al llegar a 00 te espera el MEGA-GHOST de 185 piezas. El juego usa el generador aleatorio de Atari y calcula las fases del movimiento en punto fijo.

**Repetición local.** Classic graba automáticamente la partida completa, incluidos los cambios de nivel. Pulsa Esc para liberar el ratón y elige **Guardar repetición** antes de iniciar otra partida. Carga el archivo JSON con **Abrir repetición**. F3 pausa o reanuda la reproducción. **Avanzar un paso** muestra el siguiente instante del juego. Pulsa Esc para volver. No se graban partidas del taller ni se envían puntuaciones de las repeticiones.

## Bolo AI Challenge

¿Puede una IA predecir hacia dónde irá la bola después del próximo rebote a partir de una secuencia de imágenes? En la Bolo AI Challenge, los programas mueven la pala en ambos ejes. Las repeticiones permiten comparar sus movimientos y puntuaciones.

Por ahora, el prototipo local de investigación solo admite **Bolo Classic 1986 · Atari ST monocromo**. El repositorio público no incluye el servicio de la competición ni el adaptador del juego, por lo que no basta para ejecutar la Bolo AI Challenge.

## Taller de Bolo

Abre **Taller** encima del campo de juego. Cada uno de los dos discos originales contiene 100 pantallas. Elige entre 46 tipos de bloques y arrastra el ratón por la cuadrícula. Usa el botón derecho o el borrador para quitar bloques. Ajusta la gravedad y el hielo en la barra superior.

**Probar** inicia un intento en la pantalla elegida. **Jugar colección · 50 niveles** inicia una partida completa con la colección actual. Para cada nivel se elige una pantalla del siguiente par, desde 00/01 hasta 98/99. El contador baja de 50 a 01. Esc vuelve al taller. Las partidas del taller quedan fuera de la clasificación.

F1 muestra u oculta la ayuda. F2 y F3 colocan la pala y la bola. F6 vacía la cuadrícula. Marca una pantalla con F7, elige el destino y pulsa F8 para copiar o F9 para intercambiar. Ctrl+Z deshace un cambio.

F4 abre un archivo local `STONES.BOL`. F5 descarga las 100 pantallas con las sumas de comprobación de Atari recalculadas. Guarda antes de cerrar la pestaña. F10 vuelve al menú.

**Publicar** comparte las 100 pantallas tras indicar un título y confirmar. F5 guarda solo en local. Elige una colección en **Colecciones** y pulsa **Jugar**. **Volver al original** restaura el menú original. Solo cuentan para la clasificación las partidas originales.

## Pantalla y velocidad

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

    node --test classic.test.mjs highscores.test.mjs workshop.test.mjs levelsets.test.mjs replay.test.mjs

**Selección de IA local (2.4.0).** Elige **Bot de reglas** o **Modelo entrenado (experimental)** e inicia la IA. **B** alterna entre IA y control manual. Pausa y recuperación manual funcionan con ambos; cambiar la selección detiene el agente. El modelo usa la CPU local, se entrenó sin conexión y no aprende durante la partida. Todavía pierde bolas con frecuencia; las partidas asistidas no envían récords.
