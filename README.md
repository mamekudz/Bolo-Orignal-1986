> **License / Nutzungsrechte:** Free access is not permission to reuse code or assets. Kostenloser Zugang erlaubt keine freie Übernahme von Code oder Spielinhalten. See / siehe [LICENSE](LICENSE), [RIGHTS.md](RIGHTS.md) and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

# Bolo Classic 1986 & Bolo Workshop · v2.9.1

**[Bolo 1986 · GitHub Pages](https://mamekudz.github.io/Bolo-Orignal-1986/)**

| 🌐 | ▶ |
| --- | --- |
| [English](#en) | **[Play Bolo now](https://mamekudz.github.io/Bolo-Orignal-1986/)** |
| [Deutsch](#de) | **[Bolo jetzt spielen](https://mamekudz.github.io/Bolo-Orignal-1986/)** |
| [Español](#es) | **[Jugar a Bolo ahora](https://mamekudz.github.io/Bolo-Orignal-1986/)** |
| [Français](#fr) | **[Jouer à Bolo](https://mamekudz.github.io/Bolo-Orignal-1986/)** |
| [日本語](#ja) | **[今すぐ Bolo をプレイ](https://mamekudz.github.io/Bolo-Orignal-1986/)** |
| [한국어](#ko) | **[지금 Bolo 플레이하기](https://mamekudz.github.io/Bolo-Orignal-1986/)** |
| [Русский](#ru) | **[Играть в Bolo](https://mamekudz.github.io/Bolo-Orignal-1986/)** |
| [简体中文](#zh) | **[立即畅玩 Bolo](https://mamekudz.github.io/Bolo-Orignal-1986/)** |

[](https://mamekudz.github.io/Bolo-Orignal-1986/)



<a id="en"></a>

## English

**Local AI selection (2.4.0).** Choose **Rule bot** or **Trained model (experimental)**, then start the local AI. **B** toggles AI/manual control; the pause and manual takeover buttons work with both agents. Changing the selection stops the active agent. The model runs locally on the CPU, was trained offline and does not learn during play. It still loses balls frequently; AI-assisted games never submit highscores.

**[Play Bolo now](https://mamekudz.github.io/Bolo-Orignal-1986/)**

A standalone browser restoration of the Atari ST game. The entire static site is in `docs/` and can also be hosted under a URL subpath.

Bolo was created by Meinolf Amekudzi, credited in the original game as Meinolf Schneider.

Version 2.0.0 combines Bolo Classic and the level editor. Start with five balls and face the 185-part MEGA-GHOST at 00. The reconstruction uses the Atari random generator and fixed-point movement phases.

**Local replay.** Classic automatically records your game across levels. Press Esc to release the mouse and choose **Save replay** before starting another game. Use **Open replay** to load the JSON file. F3 pauses or resumes playback. **Next tick** advances one simulation step. Press Esc to return. Workshop games are excluded. Replays never submit scores.

### Bolo AI Challenge

Can an AI predict where the ball will go after the next bounce by watching successive frames? In the Bolo AI Challenge, programs move the paddle along both axes. Replays let you compare their moves and scores.

The local research prototype currently supports only **Bolo Classic 1986 · Atari ST monochrome**. The public repository does not include the challenge service or the game adapter, so you cannot run the challenge from this repository alone.

### Bolo Workshop

Open **Workshop** above the playfield. Each of the two original disks contains 100 layouts. Pick one of 46 brick types and drag across the grid. Right-click or use the eraser to remove bricks. Adjust gravity and ice above the board.

**Test** plays the selected layout once. **Play collection · 50 stages** starts a full game with the current collection. Each stage picks one layout from the next pair, starting at 00/01 and ending at 98/99. The display counts down from 50 to 01 before the final encounter. Esc returns to the editor. Workshop scores stay off the leaderboard.

F1 toggles help. Use F2 and F3 to place the paddle and ball. F6 clears the grid. Mark a layout with F7, select a destination and use F8 to copy or F9 to swap. Ctrl+Z undoes an edit.

F4 opens a local `STONES.BOL`. F5 downloads all 100 layouts with fresh Atari checksums. Save before closing the tab. F10 returns to the game menu.

**Publish** shares the current 100 layouts only after you enter a title and confirm. F5 stays local. Choose a set under **Level sets** and click **Play**. **Back to original** restores the original game menu. Only original games qualify for the leaderboard.

### Display and timing

The SM124 monitor refreshes at 71.2 Hz. The main loop in the surviving Atari release normally takes two refreshes per game frame, giving an upper limit of about 35.6 frames per second. Actual frame rates on original hardware have not been measured here.

**Recommended display setting: 70 Hz**, if your monitor supports it. The browser measures its refresh cadence. When a whole number of refreshes per game frame gives a rate within about 2% of the Atari timing, the game follows that cadence. At 70 Hz this gives a steady 35 frames per second, about 1.7% slower than the original target. At 60 Hz the game keeps its 35.6-step timing, so some ball positions stay on screen for one refresh and others for two.

The **Smooth 30 fps** button above the playing field is off by default. On a 60 Hz display, turn it on for one game step every two refreshes. Motion is evenly paced and gameplay is about 16% slower. Click again to restore the original tempo. Your browser remembers the setting. At 70 Hz both settings use 35 frames per second.

### Play locally

From the repository directory, start the server with Node.js.

    node preview.mjs

Open http://127.0.0.1:8786/ and click the cover to start the intro with music. Click again to skip to the menu, then click the start prompt near the bottom. F4 opens the high scores and F5 shows the point values.

### Web hosting

Copy the contents of `docs/` to a static web server. For GitHub Pages, select the `/docs` folder on the `main` branch as the publishing source. For a closed playtest, restrict access through your hosting provider.

### Run the test

    node --test classic.test.mjs highscores.test.mjs workshop.test.mjs levelsets.test.mjs replay.test.mjs

<a id="de"></a>

## Deutsch

**Lokale KI-Auswahl (2.4.0).** Wähle **Regelbot** oder **Trainiertes Modell (experimentell)** und starte die lokale KI. **B** wechselt zwischen KI und manueller Steuerung; Pause und manuelle Übernahme funktionieren mit beiden Agenten. Ein Wechsel der Auswahl stoppt den aktiven Agenten. Das Modell läuft lokal auf der CPU, wurde offline trainiert und lernt während des Spiels nicht weiter. Es verliert weiterhin häufig Bälle; unterstützte Partien reichen keine Highscores ein.

**[Bolo jetzt spielen](https://mamekudz.github.io/Bolo-Orignal-1986/)**

Eigenständige Browserversion der Atari-ST-Fassung. Die statische Website liegt vollständig in `docs/` und lässt sich auch unter einem URL-Unterpfad betreiben.

Bolo stammt von Meinolf Amekudzi, der im Originalspiel unter seinem damaligen Namen Meinolf Schneider genannt wird.

Version 2.0.0 vereint Bolo Classic und die Werkstatt. Du startest mit fünf Bällen. Bei 00 wartet der MEGA-GHOST aus 185 Teilen. Die Rekonstruktion nutzt den Atari-Zufallsgenerator und berechnet die Bewegungsphasen mit Festkommaarithmetik.

**Lokales Replay.** Classic zeichnet deine Partie ab dem Start über alle Level hinweg auf. Gib die Maus mit Esc frei und wähle vor der nächsten Partie **Replay speichern**. Über **Replay öffnen** lädst du die JSON-Datei. F3 pausiert die Wiedergabe oder setzt sie fort. **Einzelschritt** zeigt den nächsten Spielschritt. Mit Esc kehrst du zurück. Werkstattpartien werden nicht aufgezeichnet. Replays reichen keine Punkte ein.

### Bolo AI Challenge

Kann eine KI aus aufeinanderfolgenden Spielbildern vorhersagen, wo der Ball nach dem nächsten Abpraller sein wird? In der Bolo AI Challenge steuern Programme den Schläger auf beiden Achsen. Anhand von Aufzeichnungen lassen sich ihre Spielzüge und Punktzahlen vergleichen.

Der lokale Forschungsprototyp unterstützt derzeit ausschließlich **Bolo Classic 1986 · Atari ST monochrom**. Der Challenge-Dienst und der Spieladapter sind im öffentlichen Repository nicht enthalten. Die Challenge lässt sich daher mit diesem Repository allein nicht starten.

### Bolo-Werkstatt

Öffne **Werkstatt** über dem Spielfeld. Die beiden Originaldisketten enthalten je 100 Bilder. Wähle eine der 46 Steinarten und ziehe die Maus über das Raster. Mit Rechtsklick oder dem Radierer entfernst du Steine. Schwerkraft und Eis stellst du über dem Spielfeld ein.

**Testen** startet einen Versuch im gewählten Bild. **Sammlung spielen · 50 Stufen** startet eine ganze Partie mit der aktuellen Sammlung. Pro Stufe wählt das Spiel ein Bild aus dem nächsten Paar, von 00/01 bis 98/99. Die Anzeige zählt von 50 auf 01 herunter. Esc führt zurück zur Werkstatt. Punkte aus Werkstattpartien bleiben außerhalb der Bestenliste.

F1 schaltet die Hilfe ein und aus. Mit F2 und F3 platzierst du Schläger und Ball. F6 leert das Raster. Markiere ein Bild mit F7, wechsle zum Zielbild und drücke F8 zum Kopieren oder F9 zum Tauschen. Strg+Z macht eine Änderung rückgängig.

F4 öffnet eine lokale `STONES.BOL`. F5 lädt alle 100 Bilder als `STONES.BOL` mit neu berechneten Atari-Prüfsummen in den Downloadordner des Browsers herunter. **Werkstatt verlassen** oder F10 führt ins Spielmenü. Die Änderungen bleiben im Tab erhalten, bis du eine andere Sammlung lädst, die Seite neu lädst oder den Tab schließt.

**Veröffentlichen** gibt die 100 Bilder erst nach Eingabe eines Titels und Bestätigung frei. F5 speichert ausschließlich lokal. Wähle unter **Levelsets** eine Sammlung und klicke auf **Spielen**. **Zurück zum Original** führt ins ursprüngliche Spielmenü. Mit F3 kannst du eine unterbrochene Originalpartie fortsetzen. Nur Originalpartien zählen für die Bestenliste.

### Bildschirm und Spieltempo

Der SM124 frischt das Bild mit 71,2 Hz auf. Die Hauptschleife der erhaltenen Atari-Verkaufsfassung braucht regulär zwei Bildperioden pro Spielbild. Daraus ergibt sich eine Obergrenze von rund 35,6 Spielbildern pro Sekunde. Eine Messung am Originalgerät steht aus.

**Für eine originalgetreue Wiedergabe empfehlen wir 70 Hz**, sofern dein Monitor diese Einstellung anbietet. Das Spiel misst den Bildtakt des Browsers. Ergibt eine ganze Zahl von Bildwechseln pro Spielbild eine Abweichung von höchstens rund 2 % vom Atari-Takt, synchronisiert sich das Spiel damit. Bei 70 Hz erscheint so genau bei jedem zweiten Bildwechsel ein neues Spielbild. Das ergibt gleichmäßige 35 Spielbilder pro Sekunde, rund 1,7 % langsamer als der Solltakt des Originals. Bei 60 Hz bleiben es 35,6 Spielschritte pro Sekunde. Dadurch ist die Kugel an manchen Positionen einen Bildwechsel lang zu sehen, an anderen zwei.

Der Button **Gleichmäßige 30 fps** über dem Spielfeld ist zunächst ausgeschaltet. Bei 60 Hz schaltet er auf einen Spielschritt alle zwei Bildwechsel um. Die Kugel bewegt sich gleichmäßiger, das Spiel läuft rund 16 % langsamer. Ein erneuter Klick schaltet auf Originaltempo zurück. Der Browser merkt sich die Auswahl. Bei 70 Hz verwenden beide Einstellungen 35 Spielbilder pro Sekunde.

### Lokal spielen

Im Repository mit Node.js starten:

    node preview.mjs

Öffne http://127.0.0.1:8786/ und klicke auf das Cover. Der Vorspann läuft mit Musik. Ein weiterer Klick führt direkt ins Menü. Klicke dort unten auf die Startaufforderung. F4 öffnet die Highscore-Liste, F5 die Punktetabelle.

### Webhosting

Den Inhalt von `docs/` auf einen statischen Webserver kopieren. Für GitHub Pages kann der Ordner `/docs` auf dem Branch `main` als Quelle gewählt werden. Für einen geschlossenen Test den Zugriff beim Hosting beschränken.

### Test

    node --test classic.test.mjs highscores.test.mjs workshop.test.mjs levelsets.test.mjs replay.test.mjs

<a id="es"></a>

## Español

**Selección de IA local (2.4.0).** Elige **Bot de reglas** o **Modelo entrenado (experimental)** e inicia la IA. **B** alterna entre IA y control manual. Pausa y recuperación manual funcionan con ambos; cambiar la selección detiene el agente. El modelo usa la CPU local, se entrenó sin conexión y no aprende durante la partida. Todavía pierde bolas con frecuencia; las partidas asistidas no envían récords.

**[Jugar a Bolo ahora](https://mamekudz.github.io/Bolo-Orignal-1986/)**

Restauración para el navegador de la versión de Atari ST. El sitio estático completo se encuentra en `docs/` y también se puede alojar en una subruta.

Meinolf Amekudzi creó Bolo y figura en los créditos originales con su nombre de entonces, Meinolf Schneider.

La versión 2.0.0 reúne Bolo Classic y el editor de niveles. Empiezas con cinco bolas. Al llegar a 00 te espera el MEGA-GHOST de 185 piezas. El juego usa el generador aleatorio de Atari y calcula las fases del movimiento en punto fijo.

**Repetición local.** Classic graba automáticamente la partida completa, incluidos los cambios de nivel. Pulsa Esc para liberar el ratón y elige **Guardar repetición** antes de iniciar otra partida. Carga el archivo JSON con **Abrir repetición**. F3 pausa o reanuda la reproducción. **Avanzar un paso** muestra el siguiente instante del juego. Pulsa Esc para volver. No se graban partidas del taller ni se envían puntuaciones de las repeticiones.

### Bolo AI Challenge

¿Puede una IA predecir hacia dónde irá la bola después del próximo rebote a partir de una secuencia de imágenes? En la Bolo AI Challenge, los programas mueven la pala en ambos ejes. Las repeticiones permiten comparar sus movimientos y puntuaciones.

Por ahora, el prototipo local de investigación solo admite **Bolo Classic 1986 · Atari ST monocromo**. El repositorio público no incluye el servicio de la competición ni el adaptador del juego, por lo que no basta para ejecutar la Bolo AI Challenge.

### Taller de Bolo

Abre **Taller** encima del campo de juego. Cada uno de los dos discos originales contiene 100 pantallas. Elige entre 46 tipos de bloques y arrastra el ratón por la cuadrícula. Usa el botón derecho o el borrador para quitar bloques. Ajusta la gravedad y el hielo en la barra superior.

**Probar** inicia un intento en la pantalla elegida. **Jugar colección · 50 niveles** inicia una partida completa con la colección actual. Para cada nivel se elige una pantalla del siguiente par, desde 00/01 hasta 98/99. El contador baja de 50 a 01. Esc vuelve al taller. Las partidas del taller quedan fuera de la clasificación.

F1 muestra u oculta la ayuda. F2 y F3 colocan la pala y la bola. F6 vacía la cuadrícula. Marca una pantalla con F7, elige el destino y pulsa F8 para copiar o F9 para intercambiar. Ctrl+Z deshace un cambio.

F4 abre un archivo local `STONES.BOL`. F5 descarga las 100 pantallas con las sumas de comprobación de Atari recalculadas. Guarda antes de cerrar la pestaña. F10 vuelve al menú.

**Publicar** comparte las 100 pantallas tras indicar un título y confirmar. F5 guarda solo en local. Elige una colección en **Colecciones** y pulsa **Jugar**. **Volver al original** restaura el menú original. Solo cuentan para la clasificación las partidas originales.

### Pantalla y velocidad

El monitor SM124 refresca la pantalla a 71,2 Hz. En la versión comercial de Atari que se conserva, el bucle principal suele necesitar dos refrescos por imagen de juego. Esto da un máximo de unos 35,6 fotogramas por segundo. Queda pendiente medir la frecuencia real en el equipo original.

**Recomendamos configurar el monitor a 70 Hz** si admite esa frecuencia. El juego mide la frecuencia de refresco del navegador y se sincroniza cuando un número entero de refrescos por fotograma lo acerca al ritmo del Atari con un margen de aproximadamente el 2 %. A 70 Hz muestra 35 fotogramas por segundo a intervalos regulares, un 1,7 % por debajo del ritmo original. A 60 Hz mantiene 35,6 pasos por segundo, de modo que algunas posiciones de la bola duran un refresco y otras dos.

El botón **30 fps estables**, situado encima del campo de juego, está desactivado inicialmente. A 60 Hz, al activarlo el juego avanza un paso cada dos refrescos. El movimiento es uniforme y el juego va aproximadamente un 16 % más despacio. Pulsa de nuevo para recuperar el ritmo original. El navegador recuerda la selección. A 70 Hz ambos modos usan 35 fps.

### Jugar en local

Desde el directorio del repositorio, inicia el servidor con Node.js.

    node preview.mjs

Abre http://127.0.0.1:8786/ y haz clic en la portada para iniciar la introducción con música. Otro clic te lleva al menú. Para jugar, pulsa el mensaje de inicio en la parte inferior. F4 abre la clasificación y F5 muestra el valor de los bloques.

### Alojamiento web

Copia el contenido de `docs/` en un servidor web estático. En GitHub Pages, selecciona la carpeta `/docs` de la rama `main` como origen de publicación. Para una prueba privada, restringe el acceso desde el servicio de alojamiento.

### Ejecutar la prueba

    node --test classic.test.mjs highscores.test.mjs workshop.test.mjs levelsets.test.mjs replay.test.mjs

<a id="fr"></a>

## Français

**Choix de l’IA locale (2.4.0).** Choisissez **Bot à règles** ou **Modèle entraîné (expérimental)**, puis démarrez l’IA. **B** alterne IA et contrôle manuel. Pause et reprise manuelle fonctionnent avec les deux ; changer la sélection arrête l’agent. Le modèle utilise le CPU local, a été entraîné hors ligne et ne continue pas à apprendre en jouant. Il perd encore souvent des balles ; les parties assistées ne publient aucun record.

**[Jouer à Bolo](https://mamekudz.github.io/Bolo-Orignal-1986/)**

Restauration de la version Atari ST, jouable dans un navigateur. Le site statique se trouve entièrement dans `docs/` et peut aussi être hébergé dans un sous-répertoire.

Meinolf Amekudzi a créé Bolo. Il apparaît au générique du jeu original sous son nom de l’époque, Meinolf Schneider.

La version 2.0.0 réunit Bolo Classic et son éditeur de niveaux. Tu commences avec cinq balles. À 00, tu affrontes le MEGA-GHOST composé de 185 éléments. Le jeu reprend le générateur aléatoire de l’Atari et calcule les phases de mouvement en virgule fixe.

**Enregistrement local.** Classic enregistre automatiquement la partie d’un niveau à l’autre. Appuie sur Échap pour libérer la souris et choisis **Enregistrer la partie** avant de commencer une nouvelle partie. Charge le fichier JSON avec **Ouvrir une partie enregistrée**. F3 suspend ou reprend la lecture. **Pas suivant** avance d’un pas de simulation. Échap permet de revenir au jeu. Les parties de l’atelier sont exclues. La lecture n’envoie aucun score.

### Bolo AI Challenge

Une IA peut-elle prévoir la trajectoire de la balle après le prochain rebond en observant une suite d’images du jeu ? Dans la Bolo AI Challenge, les programmes déplacent la raquette sur les deux axes. Les enregistrements permettent de comparer leurs mouvements et leurs scores.

Le prototype de recherche local prend uniquement en charge **Bolo Classic 1986 · Atari ST monochrome** pour le moment. Le dépôt public ne contient ni le service de la Bolo AI Challenge ni l’adaptateur du jeu. Il ne suffit donc pas pour lancer le défi.

### Atelier Bolo

Ouvre **Atelier** au-dessus du terrain. Les deux disquettes originales contiennent chacune 100 tableaux. Choisis parmi 46 types de briques et fais glisser la souris sur la grille. Le clic droit ou la gomme efface les briques. La gravité et la glace se règlent en haut.

**Tester** lance un essai du tableau choisi. **Jouer la collection · 50 niveaux** lance une partie complète avec la collection actuelle. À chaque niveau, le jeu choisit un tableau de la paire suivante, de 00/01 à 98/99. Le compteur descend de 50 à 01. Échap revient à l’atelier. Les scores de l’atelier restent hors classement.

F1 affiche ou masque l’aide. F2 et F3 placent la raquette et la balle. F6 vide la grille. Marque un tableau avec F7, choisis la destination, puis appuie sur F8 pour copier ou F9 pour échanger. Ctrl+Z annule une modification.

F4 ouvre un fichier local `STONES.BOL`. F5 télécharge les 100 tableaux avec les sommes de contrôle Atari recalculées. Enregistre avant de fermer l’onglet. F10 revient au menu.

**Publier** partage les 100 tableaux après saisie du titre et confirmation. F5 enregistre en local. Choisis une collection dans **Collections**, puis **Jouer**. **Retour à l’original** rétablit le menu initial. Seules les parties originales comptent pour le classement.

### Affichage et vitesse

Le SM124 rafraîchit l’écran à 71,2 Hz. Dans la version commerciale Atari conservée, la boucle principale utilise normalement deux rafraîchissements par image de jeu, soit un maximum d’environ 35,6 images par seconde. La cadence réelle sur la machine d’origine reste à mesurer.

**Nous recommandons de régler le moniteur sur 70 Hz** si ce mode est disponible. Le jeu mesure la cadence du navigateur et se synchronise quand un nombre entier de rafraîchissements par image permet de rester à environ 2 % de la cadence Atari. À 70 Hz, on obtient 35 images par seconde à intervalles réguliers, soit environ 1,7 % de moins que la cadence d’origine. À 60 Hz, le jeu conserve 35,6 pas par seconde. Certaines positions de la balle restent donc visibles pendant un rafraîchissement, d’autres pendant deux.

Le bouton **30 i/s stables**, au-dessus du terrain, est désactivé par défaut. À 60 Hz, il fait avancer le jeu d’un pas tous les deux rafraîchissements. Le mouvement est régulier et le jeu ralentit d’environ 16 %. Un second clic rétablit le rythme d’origine. Le navigateur mémorise ce choix. À 70 Hz, les deux modes affichent 35 images par seconde.

### Jouer en local

Depuis le répertoire du dépôt, lancer le serveur avec Node.js.

    node preview.mjs

Ouvrez http://127.0.0.1:8786/ et cliquez sur la couverture pour lancer le générique en musique. Un autre clic mène au menu. Cliquez sur le message en bas pour jouer. F4 affiche les meilleurs scores et F5 le barème des points.

### Hébergement web

Copier le contenu de `docs/` sur un serveur web statique. Pour GitHub Pages, choisir le dossier `/docs` de la branche `main` comme source de publication. Pour un test privé, restreindre l’accès auprès de l’hébergeur.

### Lancer le test

    node --test classic.test.mjs highscores.test.mjs workshop.test.mjs levelsets.test.mjs replay.test.mjs

<a id="ja"></a>

## 日本語

**ローカルAIの選択（2.4.0）。** **ルールベースのボット**または**学習済みモデル（実験版）**を選び、AIを開始します。**B**でAIと手動操作を切り替えられます。一時停止と手動への切り替えは両方に対応し、選択を変更するとAIは停止します。モデルはローカルCPUで動作し、オフラインで学習済みですが、プレイ中は学習しません。まだ頻繁にボールを失います。AI支援プレイではハイスコアを送信しません。

**[今すぐ Bolo をプレイ](https://mamekudz.github.io/Bolo-Orignal-1986/)**

Atari ST 版をブラウザーで遊べるように復元したものです。静的サイト一式は `docs/` にあり、サブディレクトリでも公開できます。

Bolo の作者は Meinolf Amekudzi です。オリジナル版には当時の名前 Meinolf Schneider でクレジットされています。

バージョン 2.0.0 では Bolo Classic にステージエディターを統合しました。ボールは最初に5個あり、表示が00になると185個のパーツからなる MEGA-GHOST が登場します。Atari 版の乱数生成器を使い、移動の各段階を固定小数点で計算します。

**ローカルリプレイ。** Classic はレベルをまたいでプレイを自動記録します。Esc でマウスを解放し、次のゲームを始める前に **リプレイを保存** を選びます。**リプレイを開く** で JSON ファイルを読み込めます。F3 で一時停止と再開を切り替え、**1ステップ進む** で次のステップを表示します。Esc で戻ります。工房のプレイは記録されず、リプレイの得点は送信されません。

### Bolo AI Challenge

AI は連続するゲーム画面から、次にボールが跳ね返る方向を予測できるでしょうか。Bolo AI Challenge では、プログラムがパドルを上下左右に動かします。リプレイで各プログラムの動きや得点を比較できます。

ローカル環境で動作する研究用の試作版は、現在 **Bolo Classic 1986 · Atari ST モノクロ版** のみに対応しています。公開リポジトリにはチャレンジ用のサービスとゲームアダプターが含まれていないため、このリポジトリだけではチャレンジを実行できません。

### Bolo 工房

プレイ画面上部の **工房** を開きます。オリジナルのディスク2枚には、それぞれ100面が収録されています。46種類のブロックから選び、グリッドをドラッグして配置します。右クリックまたは消しゴムで削除できます。重力と氷は上部で設定します。

**テスト** では選択した面を1回試せます。**全ステージを遊ぶ · 全50ステージ** では現在のデータで通しプレイできます。00/01から98/99まで順に、各ペアから1面が選ばれます。表示は50から01まで減ります。Esc で工房に戻ります。工房の得点はランキングに登録されません。

F1で説明を切り替え、F2でパドル、F3でボールを配置します。F6でグリッドを消去します。F7で面をマークし、移動先を選んでF8でコピー、F9で入れ替えます。Ctrl+Zで操作を取り消せます。

F4でローカルの `STONES.BOL` を開きます。F5で Atari 形式のチェックサムを再計算し、全100面をダウンロードします。タブを閉じる前に保存してください。F10でメニューに戻ります。

**公開する** でタイトルを入力して確認すると全100面が公開されます。F5はローカル保存専用です。**ステージ集** で選択し、**プレイ** で開始します。**オリジナルに戻る** で元のメニューに戻ります。ランキング対象はオリジナルのみです。

### 画面とゲーム速度

SM124 の画面のリフレッシュレートは 71.2 Hz です。現存する Atari 製品版のメインループでは、通常、ゲーム画面を1枚更新するのに2回のリフレッシュを要します。コードから求めた上限は毎秒約35.6枚です。実機でのフレームレートは未計測です。

**モニターが対応している場合は 70 Hz を推奨します。** ゲームはブラウザーの描画周期を測定し、画面の更新を整数回数えることで Atari 版の周期との差が約 2% 以内に収まる場合、その周期に同期します。70 Hz では画面が 2 回更新されるごとにゲームが 1 コマ進み、毎秒 35 コマの等間隔表示になります。これは原作の想定速度より約 1.7% 遅い値です。60 Hz では毎秒 35.6 ステップを維持するため、ボールの同じ位置が画面に残る長さは更新 1 回分または 2 回分になります。

画面上部の **滑らかな30 fps** ボタンは初期状態ではオフです。60 Hz でオンにすると、画面の更新 2 回につきゲームが 1 コマ進みます。動きが均一になり、ゲーム速度は約 16% 遅くなります。もう一度押すと元の速度に戻ります。設定はブラウザーに保存されます。70 Hz ではどちらも毎秒 35 コマです。

### ローカルで遊ぶ

リポジトリのディレクトリで、Node.js を使ってサーバーを起動します。

    node preview.mjs

http://127.0.0.1:8786/ を開き、パッケージ画像をクリックすると音楽とともにオープニングが始まります。もう一度クリックするとメニューに移ります。画面下部の開始メッセージをクリックしてゲームを始めます。F4 はハイスコア、F5 はブロックの得点表を表示します。

### ウェブで公開する

`docs/` の中身を静的ウェブサーバーにコピーします。GitHub Pages では、`main` ブランチの `/docs` フォルダーを公開元に指定します。参加者を限定したテストでは、ホスティング側でアクセスを制限してください。

### テストの実行

    node --test classic.test.mjs highscores.test.mjs workshop.test.mjs levelsets.test.mjs replay.test.mjs

<a id="ko"></a>

## 한국어

**로컬 AI 선택 (2.4.0).** **규칙 기반 봇** 또는 **학습된 모델 (실험용)**을 선택하고 AI를 시작하세요. **B**로 AI와 수동 조작을 전환합니다. 두 방식 모두 일시 정지와 수동 전환을 지원하며, 선택을 바꾸면 AI가 멈춥니다. 모델은 로컬 CPU에서 실행되고 오프라인으로 학습했으며 플레이 중에는 학습하지 않습니다. 아직 공을 자주 잃습니다. AI 보조 게임은 최고 점수를 제출하지 않습니다.

**[지금 Bolo 플레이하기](https://mamekudz.github.io/Bolo-Orignal-1986/)**

Atari ST판을 브라우저에서 즐길 수 있도록 복원한 버전입니다. 정적 웹사이트 전체가 `docs/`에 들어 있어 하위 경로에서도 호스팅할 수 있습니다.

Bolo의 제작자는 Meinolf Amekudzi입니다. 원작에는 당시 이름인 Meinolf Schneider로 표기되어 있습니다.

버전 2.0.0에서는 Bolo Classic에 스테이지 편집기를 통합했습니다. 공 5개로 시작하며 표시가 00이 되면 185개 조각으로 구성된 MEGA-GHOST가 등장합니다. Atari 난수 생성기를 사용하고 이동 단계를 고정소수점으로 계산합니다.

**로컬 리플레이.** Classic은 레벨이 바뀌어도 게임을 자동으로 기록합니다. Esc로 마우스를 풀고 다음 게임을 시작하기 전에 **리플레이 저장**을 선택하세요. **리플레이 열기**로 JSON 파일을 불러옵니다. F3으로 일시 정지하거나 재개하고 **한 단계 진행**으로 다음 단계를 확인하세요. Esc로 돌아갑니다. 공방 게임은 기록하지 않으며 리플레이 점수는 전송하지 않습니다.

### Bolo AI Challenge

AI는 연속된 게임 화면을 보고 공이 다음에 튕긴 뒤 어느 방향으로 움직일지 예측할 수 있을까요? Bolo AI Challenge에서 프로그램은 패들을 상하좌우로 움직입니다. 리플레이로 각 프로그램의 움직임과 점수를 비교할 수 있습니다.

로컬 연구용 프로토타입은 현재 **Bolo Classic 1986 · Atari ST 흑백 버전**만 지원합니다. 공개 저장소에는 챌린지 서비스와 게임 어댑터가 포함되어 있지 않아 이 저장소만으로는 챌린지를 실행할 수 없습니다.

### Bolo 공방

게임 화면 위의 **공방** 을 엽니다. 원본 디스크 두 장에는 각각 100개의 화면이 있습니다. 벽돌 46종 중 하나를 골라 격자 위로 드래그하세요. 마우스 오른쪽 버튼이나 지우개로 지울 수 있습니다. 중력과 얼음은 위쪽에서 조절합니다.

**테스트** 로 선택한 화면을 한 번 플레이합니다. **모음 플레이 · 50개 스테이지** 를 누르면 현재 모음으로 전체 게임을 시작합니다. 00/01부터 98/99까지 각 쌍에서 화면 하나를 고릅니다. 표시 숫자는 50에서 01로 줄어듭니다. Esc를 누르면 공방으로 돌아갑니다. 공방 점수는 순위에 등록되지 않습니다.

F1은 도움말을 전환하고 F2와 F3은 각각 패들과 공을 배치합니다. F6은 격자를 비웁니다. F7로 화면을 표시한 뒤 대상을 선택하고 F8로 복사하거나 F9로 맞바꿉니다. Ctrl+Z로 변경을 취소합니다.

F4로 로컬 `STONES.BOL` 파일을 엽니다. F5는 Atari 체크섬을 다시 계산해 화면 100개를 모두 다운로드합니다. 탭을 닫기 전에 저장하세요. F10으로 게임 메뉴에 돌아갑니다.

**공개하기** 에서 제목을 입력하고 확인하면 화면 100개가 공개됩니다. F5는 로컬 저장 전용입니다. **레벨 모음** 에서 선택하고 **플레이** 를 누르세요. **원작으로 돌아가기** 로 원래 메뉴에 돌아갑니다. 원작만 순위에 반영됩니다.

### 화면과 게임 속도

SM124 모니터의 화면 주사율은 71.2Hz입니다. 현존하는 아타리 판매판의 게임 루프는 보통 화면을 두 번 갱신할 때마다 새 게임 화면을 한 장 표시합니다. 코드에서 계산한 상한은 초당 약 35.6프레임입니다. 원래 기기에서의 실제 프레임 수는 아직 측정하지 않았습니다.

**모니터에서 지원한다면 70 Hz 설정을 권장합니다.** 게임은 브라우저의 화면 갱신 주기를 측정합니다. 게임 한 프레임에 정수 번의 화면 갱신을 배정했을 때 원작 주기와의 차이가 약 2% 이내이면 그 주기에 동기화합니다. 70 Hz에서는 두 번 갱신할 때마다 한 프레임씩 일정하게 진행되어 초당 35프레임이 됩니다. 원작의 목표 속도보다 약 1.7% 느립니다. 60 Hz에서는 초당 35.6단계를 유지하므로 공이 같은 위치에 화면 갱신 한 번 또는 두 번 동안 표시됩니다.

게임 화면 위의 **균일한 30 fps** 버튼은 기본적으로 꺼져 있습니다. 60 Hz에서 켜면 화면을 두 번 갱신할 때마다 게임이 한 단계씩 진행됩니다. 움직임이 일정해지고 속도는 약 16% 느려집니다. 다시 누르면 원래 속도로 돌아갑니다. 브라우저가 설정을 기억합니다. 70 Hz에서는 두 모드 모두 초당 35프레임입니다.

### 로컬에서 플레이하기

저장소 디렉터리에서 Node.js로 서버를 실행합니다.

    node preview.mjs

http://127.0.0.1:8786/ 에서 표지를 클릭하면 음악과 함께 오프닝이 시작됩니다. 다시 클릭하면 메뉴로 이동합니다. 아래쪽의 시작 안내를 클릭해 게임을 시작하세요. F4는 최고 점수 목록을, F5는 블록별 점수표를 엽니다.

### 웹 호스팅

`docs/`의 내용을 정적 웹 서버에 복사합니다. GitHub Pages에서는 `main` 브랜치의 `/docs` 폴더를 배포 소스로 선택합니다. 비공개 테스트를 진행하려면 호스팅 서비스에서 접근을 제한하세요.

### 테스트 실행

    node --test classic.test.mjs highscores.test.mjs workshop.test.mjs levelsets.test.mjs replay.test.mjs

<a id="ru"></a>

## Русский

**Выбор локального ИИ (2.4.0).** Выберите **Бот на правилах** или **Обученная модель (экспериментальная)** и запустите ИИ. **B** переключает ИИ и ручное управление. Пауза и ручной перехват работают с обоими; смена выбора останавливает агента. Модель работает на локальном CPU, обучена офлайн и не учится во время игры. Она всё ещё часто теряет мячи; результаты игр с ИИ не отправляются в таблицу рекордов.

**[Играть в Bolo](https://mamekudz.github.io/Bolo-Orignal-1986/)**

Самостоятельная браузерная версия игры для Atari ST. Весь статический сайт находится в каталоге `docs/`. Его можно разместить и в подкаталоге сайта.

Автор Bolo — Meinolf Amekudzi. В титрах оригинальной игры он указан под своим тогдашним именем Meinolf Schneider.

Версия 2.0.0 объединяет Bolo Classic и редактор уровней. В начале игры у вас пять мячей. Когда счётчик дойдёт до 00, появится MEGA-GHOST из 185 частей. Игра использует генератор случайных чисел Atari и рассчитывает фазы движения с фиксированной точкой.

**Локальный повтор.** Classic автоматически записывает партию от начала до конца, включая смену уровней. Нажмите Esc, чтобы освободить мышь, и выберите **Сохранить повтор** до начала следующей партии. Кнопка **Открыть повтор** загружает файл JSON. F3 приостанавливает и возобновляет просмотр. **На шаг вперёд** показывает следующий шаг игры. Для возврата нажмите Esc. Игры в мастерской не записываются. При просмотре очки не отправляются.

### Bolo AI Challenge

Может ли ИИ по последовательности кадров предсказать, куда полетит мяч после следующего отскока? В Bolo AI Challenge программы перемещают ракетку по обеим осям. Повторы позволяют сравнить их действия и набранные очки.

Локальный исследовательский прототип пока поддерживает только **Bolo Classic 1986 · Atari ST в монохромном режиме**. В публичном репозитории нет сервиса Bolo AI Challenge и игрового адаптера, поэтому запустить соревнование только с файлами из этого репозитория нельзя.

### Мастерская Bolo

Нажмите **Мастерская** над игровым полем. На двух исходных дискетах по 100 полей. Выберите один из 46 типов блоков и проведите мышью по сетке. Для удаления используйте правую кнопку или ластик. Сверху можно настроить гравитацию и лёд.

**Проверить** даёт одну попытку на выбранном поле. **Играть весь набор · 50 уровней** запускает полную игру с текущим набором. Для каждого уровня игра выбирает одно поле из очередной пары, от 00/01 до 98/99. Счётчик идёт от 50 до 01. Esc возвращает в мастерскую. Очки из мастерской не попадают в таблицу рекордов.

F1 переключает справку. F2 и F3 задают положение биты и мяча. F6 очищает сетку. Отметьте поле клавишей F7, выберите другое поле и нажмите F8 для копирования или F9 для обмена. Ctrl+Z отменяет изменение.

F4 открывает локальный файл `STONES.BOL`. F5 скачивает все 100 полей с пересчитанными контрольными суммами Atari. Сохраните изменения перед закрытием вкладки. F10 возвращает в меню.

**Опубликовать** открывает доступ ко всем 100 полям после ввода названия и подтверждения. F5 сохраняет локально. Выберите набор в **Наборы уровней** и нажмите **Играть**. **К оригиналу** возвращает исходное меню. Рекорды учитываются только для оригинала.

### Экран и скорость игры

Экран SM124 обновляется с частотой 71,2 Гц. В сохранившейся коммерческой версии для Atari на один игровой кадр обычно приходится два обновления экрана. Расчётный предел составляет около 35,6 кадра в секунду. Фактическая частота кадров на оригинальном компьютере пока не измерена.

**Рекомендуем установить частоту монитора 70 Гц**, если он её поддерживает. Игра измеряет частоту обновления в браузере и синхронизируется с ней, если целое число обновлений на игровой кадр даёт отклонение от периода Atari в пределах примерно 2 %. При 70 Гц получается ровно 35 кадров в секунду с равными интервалами, примерно на 1,7 % медленнее расчётного темпа оригинала. При 60 Гц сохраняются 35,6 игровых шага в секунду, поэтому в одних положениях мяч виден одно обновление экрана, а в других — два.

Кнопка **Ровные 30 кадр/с** над игровым полем по умолчанию выключена. При 60 Гц она включает один игровой шаг на каждые два обновления экрана. Движение становится равномерным, а игра идёт примерно на 16 % медленнее. Повторное нажатие возвращает исходный темп. Браузер запоминает выбор. При 70 Гц оба режима дают 35 кадров в секунду.

### Локальный запуск

В каталоге репозитория запустите сервер с помощью Node.js.

    node preview.mjs

Откройте http://127.0.0.1:8786/ и щёлкните по обложке, чтобы запустить заставку с музыкой. Ещё один щелчок открывает меню. Для начала игры нажмите на приглашение внизу экрана. F4 открывает таблицу рекордов, F5 показывает стоимость блоков в очках.

### Размещение сайта

Скопируйте содержимое `docs/` на статический веб-сервер. Для GitHub Pages выберите папку `/docs` в ветке `main` в качестве источника публикации. Для закрытого тестирования ограничьте доступ в настройках хостинга.

### Запуск теста

    node --test classic.test.mjs highscores.test.mjs workshop.test.mjs levelsets.test.mjs replay.test.mjs

<a id="zh"></a>

## 简体中文

**本地 AI 选择（2.4.0）。** 选择**规则机器人**或**已训练模型（实验性）**，然后启动 AI。按 **B** 切换 AI 与手动控制。两种模式都支持暂停和手动接管；更改选择会停止当前 AI。模型在本地 CPU 上运行，经过离线训练，不会在游戏中继续学习。它仍经常丢球；AI 辅助游戏不会提交高分。

**[立即畅玩 Bolo](https://mamekudz.github.io/Bolo-Orignal-1986/)**

这是 Atari ST 版的独立浏览器修复版。整个静态网站都在 `docs/` 目录中，也可以部署在网站的子路径下。

Bolo 的作者是 Meinolf Amekudzi。原版游戏的制作人员名单使用了他当时的名字 Meinolf Schneider。

2.0.0 版将关卡编辑器整合到 Bolo Classic 中。开局有 5 个球，计数器降至 00 时，由 185 个部件组成的 MEGA-GHOST 就会出现。游戏采用 Atari 版的随机数生成器，以定点数计算各阶段的移动。

**本地回放。** Classic 会自动记录整局游戏，包括关卡切换。按 Esc 释放鼠标，在开始下一局前选择 **保存回放**。用 **打开回放** 加载 JSON 文件。按 F3 暂停或继续播放，点击 **单步前进** 查看下一步。按 Esc 返回。工坊游戏不会被记录，回放也不会提交分数。

### Bolo AI Challenge

AI 能否通过连续的游戏画面预测球下一次反弹后的运动方向？在 Bolo AI Challenge 中，程序可以控制球拍上下左右移动。通过回放，可以比较各个程序的操作和得分。

本地研究原型目前仅支持 **Bolo Classic 1986 · Atari ST 单色版**。公开仓库不包含挑战服务和游戏适配器，因此仅凭此仓库无法运行挑战。

### Bolo 工坊

点击游戏画面上方的 **工坊**。两张原版磁盘各有 100 种布局。从 46 种砖块中选择一种，在网格上拖动即可放置。用右键或橡皮擦删除砖块。在顶部可调整重力和冰面。

**试玩** 可单独尝试一次选中的布局。**游玩合集 · 50 关挑战** 使用当前合集开始完整游戏。游戏从 00/01 到 98/99 依次从每对布局中选择一个，计数器从 50 降至 01。按 Esc 返回工坊。工坊成绩不计入排行榜。

F1 切换帮助，F2 和 F3 分别放置挡板和球。F6 清空网格。用 F7 标记布局，选择目标布局后按 F8 复制或按 F9 交换。Ctrl+Z 撤销更改。

F4 打开本地 `STONES.BOL` 文件。F5 会重新计算 Atari 校验和并下载全部 100 种布局。关闭标签页前请先保存。F10 返回游戏菜单。

点击 **发布**，输入标题并确认后，全部 100 个布局才会公开。F5 只保存到本地。在 **关卡集** 中选择并点击 **开始游戏**。点击 **返回原版** 回到原版菜单。只有原版游戏计入排行榜。

### 显示与游戏速度

SM124 显示器的刷新率为 71.2 Hz。现存 Atari 零售版的主循环通常每两个刷新周期显示一帧新的游戏画面，因此从代码推算的上限约为每秒 35.6 帧。原机实际运行时的帧率尚未测量。

**如果显示器支持，建议将刷新率设为 70 Hz。** 游戏会测量浏览器的实际刷新周期。如果每帧游戏画面占用整数个刷新周期，且与 Atari 原版周期的偏差在约 2% 以内，游戏就会同步到这一节奏。在 70 Hz 下，每两次刷新显示一帧，均匀地达到每秒 35 帧，比原版的目标速度慢约 1.7%。在 60 Hz 下，游戏保持每秒 35.6 步，因此球的某些位置只显示一个刷新周期，另一些则显示两个周期。

游戏画面上方的 **平稳 30 帧/秒** 按钮默认关闭。在 60 Hz 下开启后，屏幕每刷新两次，游戏前进一步。球的移动更均匀，游戏速度约慢 16%。再次点击即可恢复原速。浏览器会记住选择。在 70 Hz 下，两种设置均为每秒 35 帧。

### 在本地游玩

在仓库目录中使用 Node.js 启动服务器。

    node preview.mjs

打开 http://127.0.0.1:8786/ ，点击封面即可播放片头和音乐。再次点击可跳到菜单。点击下方的开始提示即可进入游戏。按 F4 查看最高分榜，按 F5 查看砖块分值表。

### 网站托管

将 `docs/` 目录中的内容复制到静态 Web 服务器上。使用 GitHub Pages 时，可选择 `main` 分支的 `/docs` 文件夹作为发布源。如需进行封闭测试，请在托管服务中限制访问。

### 运行测试

    node --test classic.test.mjs highscores.test.mjs workshop.test.mjs levelsets.test.mjs replay.test.mjs


## Beide Spiele testen / Test both games

- [Bolo Classic 1986](https://mamekudz.github.io/Bolo-Orignal-1986/)
- [Bolo Renew 1996](https://mamekudz.github.io/Bolo-Orignal-1986/renew1996/)

Private Nutzung kostenlos; kommerzielle Nutzung nur mit schriftlicher Erlaubnis. Beide Fassungen liefern einen generierten WASM-Spielkern und verschlüsselte Medien. Vollständige manuelle Spiel- und Hörabnahme bleibt offen.


## Beide Spiele testen / Test both games

- [Bolo Classic 1986](https://mamekudz.github.io/Bolo-Orignal-1986/)
- [Bolo Renew 1996](https://mamekudz.github.io/Bolo-Orignal-1986/renew1996/)

Private Nutzung kostenlos; kommerzielle Nutzung nur mit schriftlicher Erlaubnis. Beide Fassungen liefern einen generierten WASM-Spielkern und verschlüsselte Medien. Vollständige manuelle Spiel- und Hörabnahme bleibt offen.
