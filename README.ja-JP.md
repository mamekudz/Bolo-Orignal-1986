# Bolo Classic 1986

**[今すぐ Bolo をプレイ](https://mamekudz.github.io/Bolo-Orignal-1986/)**

[English](README.md) · [Deutsch](README.de-DE.md) · [Español](README.es-ES.md) · [Français](README.fr-FR.md) · [日本語](README.ja-JP.md) · [한국어](README.ko-KR.md) · [Русский](README.ru-RU.md) · [简体中文](README.zh-CN.md)

[![BOLO](bolo-logo.png)](https://mamekudz.github.io/Bolo-Orignal-1986/)

![Bolo · Atari ST](docs/bolo-cover.webp)

Atari ST 版をブラウザーで遊べるように復元したものです。静的サイト一式は `docs/` にあり、サブディレクトリでも公開できます。

開発者のマイノルフ・シュナイダーは、Bolo を 60 Hz で動作した初期の Atari ST ゲームの一つとして記憶しています。ブラウザー版ではゲームとアニメーションを 1/60 秒刻みで更新します。実際に表示されるフレーム数はブラウザーとディスプレイによって変わります。

## ローカルで遊ぶ

リポジトリのディレクトリで、Node.js を使ってサーバーを起動します。

    node preview.mjs

http://127.0.0.1:8786/ を開き、パッケージ画像をクリックすると音楽とともにオープニングが始まります。もう一度クリックするとメニューに移ります。画面下部の開始メッセージをクリックしてゲームを始めます。F4 はハイスコア、F5 はブロックの得点表を表示します。

## ウェブで公開する

`docs/` の中身を静的ウェブサーバーにコピーします。GitHub Pages では、`main` ブランチの `/docs` フォルダーを公開元に指定します。参加者を限定したテストでは、ホスティング側でアクセスを制限してください。

## テストの実行

    node --test classic.test.mjs

## 当時の表彰状

Meinolf Schneider によると、1986 年の Atari 版には独自のデザインの表彰状があり、ゲームから直接プリンターに出力されました。`Urkunde.ZIP` に収録された `URK.TIF` は 1993 年版のものです。

ディスクイメージ `Bolo_ASH.stx` のプログラム面には `AUTO/ABOLO.PRG`、6 個のシェイプファイル、`STONES.BOL` が収録されています。プログラムには MEGA-GHOST を倒したプレイヤーを祝うメッセージがあります。印刷ルーチンと表彰状のデータはまだ特定できていません。保存されている開発ディレクトリの同名ファイルとはバイナリが異なるため、今後の調査にはディスクイメージ内の実行ファイルを使います。
