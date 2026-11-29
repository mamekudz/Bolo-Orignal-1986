# Bolo Classic 1986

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

[![BOLO](bolo-logo.png)](https://mamekudz.github.io/Bolo-Orignal-1986/)

![Bolo · Atari ST](docs/bolo-cover.webp)

<a id="en"></a>

## English

**[Play Bolo now](https://mamekudz.github.io/Bolo-Orignal-1986/)**

A standalone browser restoration of the Atari ST game. The entire static site is in `docs/` and can also be hosted under a URL subpath.

Meinolf Schneider recalls Bolo as an early Atari ST game that ran at 60 Hz. The browser restoration runs gameplay and animations in fixed steps of 1/60 second. The visible frame rate depends on the browser and display.

### Play locally

From the repository directory, start the server with Node.js.

    node preview.mjs

Open http://127.0.0.1:8786/ and click the cover to start the intro with music. Click again to skip to the menu, then click the start prompt near the bottom. F4 opens the high scores and F5 shows the point values.

### Web hosting

Copy the contents of `docs/` to a static web server. For GitHub Pages, select the `/docs` folder on the `main` branch as the publishing source. For a closed playtest, restrict access through your hosting provider.

### Run the test

    node --test classic.test.mjs

### The original printed certificate

Meinolf Schneider recalls that the 1986 Atari edition sent its own distinct certificate directly to the printer. The `URK.TIF` file in `Urkunde.ZIP` belongs to the 1993 edition.

The program side of `Bolo_ASH.stx` contains `AUTO/ABOLO.PRG`, six shape files, and `STONES.BOL`. The program contains a message congratulating the player on defeating the MEGA-GHOST. The printing routine and certificate data have yet to be identified. Further investigation should use the executable from the disk image, because the copy with the same name in the archived development directory differs at the binary level.

<a id="de"></a>

## Deutsch

**[Bolo jetzt spielen](https://mamekudz.github.io/Bolo-Orignal-1986/)**

Eigenständige Browserversion der Atari-ST-Fassung. Die statische Website liegt vollständig in `docs/` und lässt sich auch unter einem URL-Unterpfad betreiben.

Meinolf Schneider erinnert sich an Bolo als eines der frühen Atari-ST-Spiele, die mit 60 Hz liefen. Die Browserfassung berechnet Spielgeschehen und Animationen in festen Schritten von 1/60 Sekunde. Wie viele Bilder tatsächlich sichtbar werden, hängt von Browser und Bildschirm ab.

### Lokal spielen

Im Repository mit Node.js starten:

    node preview.mjs

Öffne http://127.0.0.1:8786/ und klicke auf das Cover. Der Vorspann läuft mit Musik. Ein weiterer Klick führt direkt ins Menü. Klicke dort unten auf die Startaufforderung. F4 öffnet die Highscore-Liste, F5 die Punktetabelle.

### Webhosting

Den Inhalt von `docs/` auf einen statischen Webserver kopieren. Für GitHub Pages kann der Ordner `/docs` auf dem Branch `main` als Quelle gewählt werden. Für einen geschlossenen Test den Zugriff beim Hosting beschränken.

### Test

    node --test classic.test.mjs

### Historische Druckurkunde

Laut Meinolf Schneider hatte die Atari-Fassung von 1986 eine eigene, grafisch anders gestaltete Urkunde, die das Spiel direkt auf dem Drucker ausgab. Die Datei `URK.TIF` aus `Urkunde.ZIP` gehört zur Fassung von 1993.

Im Dateisystem der Programmseite von `Bolo_ASH.stx` liegen `AUTO/ABOLO.PRG`, sechs Shape-Dateien und `STONES.BOL`. Das Programm enthält den Glückwunsch zum Sieg über den MEGA-GHOST. Die Druckroutine und die für die Urkunde verwendeten Daten sind noch nicht identifiziert. Für die weitere Untersuchung ist das Programm aus dem Abbild maßgeblich: Es unterscheidet sich binär von der gleichnamigen Kopie im archivierten Entwicklungsordner.

<a id="es"></a>

## Español

**[Jugar a Bolo ahora](https://mamekudz.github.io/Bolo-Orignal-1986/)**

Restauración para el navegador de la versión de Atari ST. El sitio estático completo se encuentra en `docs/` y también se puede alojar en una subruta.

Meinolf Schneider recuerda Bolo como uno de los primeros juegos de Atari ST que funcionaban a 60 Hz. La versión para navegador actualiza el juego y las animaciones en pasos fijos de 1/60 de segundo. La frecuencia de imagen visible depende del navegador y de la pantalla.

### Jugar en local

Desde el directorio del repositorio, inicia el servidor con Node.js.

    node preview.mjs

Abre http://127.0.0.1:8786/ y haz clic en la portada para iniciar la introducción con música. Otro clic te lleva al menú. Para jugar, pulsa el mensaje de inicio en la parte inferior. F4 abre la clasificación y F5 muestra el valor de los bloques.

### Alojamiento web

Copia el contenido de `docs/` en un servidor web estático. En GitHub Pages, selecciona la carpeta `/docs` de la rama `main` como origen de publicación. Para una prueba privada, restringe el acceso desde el servicio de alojamiento.

### Ejecutar la prueba

    node --test classic.test.mjs

### El diploma impreso original

Según Meinolf Schneider, la edición de Atari de 1986 enviaba directamente a la impresora un diploma con diseño propio. El archivo `URK.TIF` de `Urkunde.ZIP` pertenece a la edición de 1993.

La cara del disquete que contiene el programa en `Bolo_ASH.stx` incluye `AUTO/ABOLO.PRG`, seis archivos de gráficos y `STONES.BOL`. El programa contiene un mensaje de felicitación por derrotar al MEGA-GHOST. Aún no se han identificado la rutina de impresión ni los datos del diploma. Para continuar la investigación hay que usar el ejecutable de la imagen de disco, ya que su contenido binario difiere del de la copia homónima del directorio de desarrollo archivado.

<a id="fr"></a>

## Français

**[Jouer à Bolo](https://mamekudz.github.io/Bolo-Orignal-1986/)**

Restauration de la version Atari ST, jouable dans un navigateur. Le site statique se trouve entièrement dans `docs/` et peut aussi être hébergé dans un sous-répertoire.

Meinolf Schneider se souvient de Bolo comme de l’un des premiers jeux Atari ST à fonctionner à 60 Hz. La version pour navigateur calcule le jeu et les animations par pas fixes de 1/60 de seconde. La cadence d’affichage dépend du navigateur et de l’écran.

### Jouer en local

Depuis le répertoire du dépôt, lancer le serveur avec Node.js.

    node preview.mjs

Ouvrez http://127.0.0.1:8786/ et cliquez sur la couverture pour lancer le générique en musique. Un autre clic mène au menu. Cliquez sur le message en bas pour jouer. F4 affiche les meilleurs scores et F5 le barème des points.

### Hébergement web

Copier le contenu de `docs/` sur un serveur web statique. Pour GitHub Pages, choisir le dossier `/docs` de la branche `main` comme source de publication. Pour un test privé, restreindre l’accès auprès de l’hébergeur.

### Lancer le test

    node --test classic.test.mjs

### Le diplôme imprimé d’origine

D’après Meinolf Schneider, la version Atari de 1986 envoyait directement à l’imprimante un diplôme qui avait son propre graphisme. Le fichier `URK.TIF` de l’archive `Urkunde.ZIP` appartient à la version de 1993.

Dans l’image `Bolo_ASH.stx`, la face de la disquette réservée au programme contient `AUTO/ABOLO.PRG`, six fichiers graphiques et `STONES.BOL`. Le programme contient un message de félicitations pour la victoire sur le MEGA-GHOST. La routine d’impression et les données du diplôme restent à identifier. La suite des recherches doit porter sur l’exécutable de l’image disque, car son contenu binaire diffère de celui du fichier homonyme conservé dans le répertoire de développement.

<a id="ja"></a>

## 日本語

**[今すぐ Bolo をプレイ](https://mamekudz.github.io/Bolo-Orignal-1986/)**

Atari ST 版をブラウザーで遊べるように復元したものです。静的サイト一式は `docs/` にあり、サブディレクトリでも公開できます。

開発者のマイノルフ・シュナイダーは、Bolo を 60 Hz で動作した初期の Atari ST ゲームの一つとして記憶しています。ブラウザー版ではゲームとアニメーションを 1/60 秒刻みで更新します。実際に表示されるフレーム数はブラウザーとディスプレイによって変わります。

### ローカルで遊ぶ

リポジトリのディレクトリで、Node.js を使ってサーバーを起動します。

    node preview.mjs

http://127.0.0.1:8786/ を開き、パッケージ画像をクリックすると音楽とともにオープニングが始まります。もう一度クリックするとメニューに移ります。画面下部の開始メッセージをクリックしてゲームを始めます。F4 はハイスコア、F5 はブロックの得点表を表示します。

### ウェブで公開する

`docs/` の中身を静的ウェブサーバーにコピーします。GitHub Pages では、`main` ブランチの `/docs` フォルダーを公開元に指定します。参加者を限定したテストでは、ホスティング側でアクセスを制限してください。

### テストの実行

    node --test classic.test.mjs

### 当時の表彰状

Meinolf Schneider によると、1986 年の Atari 版には独自のデザインの表彰状があり、ゲームから直接プリンターに出力されました。`Urkunde.ZIP` に収録された `URK.TIF` は 1993 年版のものです。

ディスクイメージ `Bolo_ASH.stx` のプログラム面には `AUTO/ABOLO.PRG`、6 個のシェイプファイル、`STONES.BOL` が収録されています。プログラムには MEGA-GHOST を倒したプレイヤーを祝うメッセージがあります。印刷ルーチンと表彰状のデータはまだ特定できていません。保存されている開発ディレクトリの同名ファイルとはバイナリが異なるため、今後の調査にはディスクイメージ内の実行ファイルを使います。

<a id="ko"></a>

## 한국어

**[지금 Bolo 플레이하기](https://mamekudz.github.io/Bolo-Orignal-1986/)**

Atari ST판을 브라우저에서 즐길 수 있도록 복원한 버전입니다. 정적 웹사이트 전체가 `docs/`에 들어 있어 하위 경로에서도 호스팅할 수 있습니다.

개발자 마이놀프 슈나이더는 Bolo를 60Hz로 작동한 초기 Atari ST 게임 중 하나로 기억합니다. 브라우저판은 게임과 애니메이션을 1/60초 단위로 갱신합니다. 실제로 표시되는 프레임 수는 브라우저와 디스플레이에 따라 달라집니다.

### 로컬에서 플레이하기

저장소 디렉터리에서 Node.js로 서버를 실행합니다.

    node preview.mjs

http://127.0.0.1:8786/ 에서 표지를 클릭하면 음악과 함께 오프닝이 시작됩니다. 다시 클릭하면 메뉴로 이동합니다. 아래쪽의 시작 안내를 클릭해 게임을 시작하세요. F4는 최고 점수 목록을, F5는 블록별 점수표를 엽니다.

### 웹 호스팅

`docs/`의 내용을 정적 웹 서버에 복사합니다. GitHub Pages에서는 `main` 브랜치의 `/docs` 폴더를 배포 소스로 선택합니다. 비공개 테스트를 진행하려면 호스팅 서비스에서 접근을 제한하세요.

### 테스트 실행

    node --test classic.test.mjs

### 당시의 인쇄용 상장

Meinolf Schneider에 따르면 1986년 Atari판에는 독자적인 디자인의 상장이 있었으며 게임에서 프린터로 직접 출력했습니다. `Urkunde.ZIP`에 들어 있는 `URK.TIF` 파일은 1993년판의 것입니다.

디스크 이미지 `Bolo_ASH.stx`에서 프로그램이 담긴 면에는 `AUTO/ABOLO.PRG`, 그래픽 파일 6개, `STONES.BOL`이 있습니다. 프로그램에는 MEGA-GHOST를 물리친 플레이어를 축하하는 메시지가 들어 있습니다. 인쇄 루틴과 상장 데이터는 아직 확인되지 않았습니다. 보관된 개발 디렉터리의 동명 파일과 바이너리가 다르므로 후속 조사에는 디스크 이미지에 있는 실행 파일을 사용해야 합니다.

<a id="ru"></a>

## Русский

**[Играть в Bolo](https://mamekudz.github.io/Bolo-Orignal-1986/)**

Самостоятельная браузерная версия игры для Atari ST. Весь статический сайт находится в каталоге `docs/`. Его можно разместить и в подкаталоге сайта.

Майнольф Шнайдер вспоминает Bolo как одну из ранних игр для Atari ST, работавших на частоте 60 Гц. Браузерная версия обновляет игру и анимацию с фиксированным шагом 1/60 секунды. Видимая частота кадров зависит от браузера и экрана.

### Локальный запуск

В каталоге репозитория запустите сервер с помощью Node.js.

    node preview.mjs

Откройте http://127.0.0.1:8786/ и щёлкните по обложке, чтобы запустить заставку с музыкой. Ещё один щелчок открывает меню. Для начала игры нажмите на приглашение внизу экрана. F4 открывает таблицу рекордов, F5 показывает стоимость блоков в очках.

### Размещение сайта

Скопируйте содержимое `docs/` на статический веб-сервер. Для GitHub Pages выберите папку `/docs` в ветке `main` в качестве источника публикации. Для закрытого тестирования ограничьте доступ в настройках хостинга.

### Запуск теста

    node --test classic.test.mjs

### Печатная грамота оригинальной игры

По словам Майнольфа Шнайдера, в версии для Atari 1986 года была грамота с собственным оформлением, которую игра выводила прямо на принтер. Файл `URK.TIF` из архива `Urkunde.ZIP` относится к версии 1993 года.

В образе `Bolo_ASH.stx` на стороне дискеты с программой находятся `AUTO/ABOLO.PRG`, шесть файлов графики и `STONES.BOL`. В программе есть поздравление с победой над MEGA-GHOST. Процедуру печати и данные грамоты ещё предстоит найти. Для дальнейшего исследования нужен исполняемый файл из образа дискеты: его двоичное содержимое отличается от одноимённой копии в архивном каталоге разработки.

<a id="zh"></a>

## 简体中文

**[立即畅玩 Bolo](https://mamekudz.github.io/Bolo-Orignal-1986/)**

这是 Atari ST 版的独立浏览器修复版。整个静态网站都在 `docs/` 目录中，也可以部署在网站的子路径下。

据开发者迈诺尔夫·施奈德回忆，Bolo 是较早以 60 Hz 运行的 Atari ST 游戏之一。浏览器版以 1/60 秒为固定步长更新游戏和动画。实际显示帧率取决于浏览器和显示器。

### 在本地游玩

在仓库目录中使用 Node.js 启动服务器。

    node preview.mjs

打开 http://127.0.0.1:8786/ ，点击封面即可播放片头和音乐。再次点击可跳到菜单。点击下方的开始提示即可进入游戏。按 F4 查看最高分榜，按 F5 查看砖块分值表。

### 网站托管

将 `docs/` 目录中的内容复制到静态 Web 服务器上。使用 GitHub Pages 时，可选择 `main` 分支的 `/docs` 文件夹作为发布源。如需进行封闭测试，请在托管服务中限制访问。

### 运行测试

    node --test classic.test.mjs

### 原版的纸质证书

据 Meinolf Schneider 回忆，1986 年的 Atari 版有一张独立设计的证书，游戏会将其直接输出到打印机。`Urkunde.ZIP` 中的 `URK.TIF` 属于 1993 年版。

在磁盘镜像 `Bolo_ASH.stx` 中，存放程序的盘面包含 `AUTO/ABOLO.PRG`、六个图形文件和 `STONES.BOL`。程序中有一段祝贺玩家击败 MEGA-GHOST 的文字。打印例程和证书数据仍有待确认。后续调查应使用磁盘镜像中的可执行文件，因为它与开发目录存档中的同名文件在二进制内容上有所不同。
