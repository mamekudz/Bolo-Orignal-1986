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

Bolo was created by Meinolf Amekudzi, credited in the original game as Meinolf Schneider.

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

    node --test classic.test.mjs

<a id="de"></a>

## Deutsch

**[Bolo jetzt spielen](https://mamekudz.github.io/Bolo-Orignal-1986/)**

Eigenständige Browserversion der Atari-ST-Fassung. Die statische Website liegt vollständig in `docs/` und lässt sich auch unter einem URL-Unterpfad betreiben.

Bolo stammt von Meinolf Amekudzi, der im Originalspiel unter seinem damaligen Namen Meinolf Schneider genannt wird.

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

    node --test classic.test.mjs

<a id="es"></a>

## Español

**[Jugar a Bolo ahora](https://mamekudz.github.io/Bolo-Orignal-1986/)**

Restauración para el navegador de la versión de Atari ST. El sitio estático completo se encuentra en `docs/` y también se puede alojar en una subruta.

Meinolf Amekudzi creó Bolo y figura en los créditos originales con su nombre de entonces, Meinolf Schneider.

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

    node --test classic.test.mjs

<a id="fr"></a>

## Français

**[Jouer à Bolo](https://mamekudz.github.io/Bolo-Orignal-1986/)**

Restauration de la version Atari ST, jouable dans un navigateur. Le site statique se trouve entièrement dans `docs/` et peut aussi être hébergé dans un sous-répertoire.

Meinolf Amekudzi a créé Bolo. Il apparaît au générique du jeu original sous son nom de l’époque, Meinolf Schneider.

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

    node --test classic.test.mjs

<a id="ja"></a>

## 日本語

**[今すぐ Bolo をプレイ](https://mamekudz.github.io/Bolo-Orignal-1986/)**

Atari ST 版をブラウザーで遊べるように復元したものです。静的サイト一式は `docs/` にあり、サブディレクトリでも公開できます。

Bolo の作者は Meinolf Amekudzi です。オリジナル版には当時の名前 Meinolf Schneider でクレジットされています。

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

    node --test classic.test.mjs

<a id="ko"></a>

## 한국어

**[지금 Bolo 플레이하기](https://mamekudz.github.io/Bolo-Orignal-1986/)**

Atari ST판을 브라우저에서 즐길 수 있도록 복원한 버전입니다. 정적 웹사이트 전체가 `docs/`에 들어 있어 하위 경로에서도 호스팅할 수 있습니다.

Bolo의 제작자는 Meinolf Amekudzi입니다. 원작에는 당시 이름인 Meinolf Schneider로 표기되어 있습니다.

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

    node --test classic.test.mjs

<a id="ru"></a>

## Русский

**[Играть в Bolo](https://mamekudz.github.io/Bolo-Orignal-1986/)**

Самостоятельная браузерная версия игры для Atari ST. Весь статический сайт находится в каталоге `docs/`. Его можно разместить и в подкаталоге сайта.

Автор Bolo — Meinolf Amekudzi. В титрах оригинальной игры он указан под своим тогдашним именем Meinolf Schneider.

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

    node --test classic.test.mjs

<a id="zh"></a>

## 简体中文

**[立即畅玩 Bolo](https://mamekudz.github.io/Bolo-Orignal-1986/)**

这是 Atari ST 版的独立浏览器修复版。整个静态网站都在 `docs/` 目录中，也可以部署在网站的子路径下。

Bolo 的作者是 Meinolf Amekudzi。原版游戏的制作人员名单使用了他当时的名字 Meinolf Schneider。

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

    node --test classic.test.mjs
