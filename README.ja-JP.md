# Bolo Classic 1986

**[今すぐ Bolo をプレイ](https://mamekudz.github.io/Bolo-Orignal-1986/)**

[English](README.md) · [Deutsch](README.de-DE.md) · [Español](README.es-ES.md) · [Français](README.fr-FR.md) · [日本語](README.ja-JP.md) · [한국어](README.ko-KR.md) · [Русский](README.ru-RU.md) · [简体中文](README.zh-CN.md)

[![BOLO](bolo-logo.png)](https://mamekudz.github.io/Bolo-Orignal-1986/)

![Bolo · Atari ST](docs/bolo-cover.webp)

Atari ST 版をブラウザーで遊べるように復元したものです。静的サイト一式は `docs/` にあり、サブディレクトリでも公開できます。

Bolo の作者は Meinolf Amekudzi です。オリジナル版には当時の名前 Meinolf Schneider でクレジットされています。

SM124 の画面のリフレッシュレートは 71.2 Hz です。現存する Atari 製品版のメインループでは、通常、ゲーム画面を1枚更新するのに2回のリフレッシュを要します。コードから求めた上限は毎秒約35.6枚です。実機でのフレームレートは未計測です。

**モニターが対応している場合は 70 Hz を推奨します。** ゲームはブラウザーの描画周期を測定し、画面の更新を整数回数えることで Atari 版の周期との差が約 2% 以内に収まる場合、その周期に同期します。70 Hz では画面が 2 回更新されるごとにゲームが 1 コマ進み、毎秒 35 コマの等間隔表示になります。これは原作の想定速度より約 1.7% 遅い値です。60 Hz では毎秒 35.6 ステップを維持するため、ボールの同じ位置が画面に残る長さは更新 1 回分または 2 回分になります。

## ローカルで遊ぶ

リポジトリのディレクトリで、Node.js を使ってサーバーを起動します。

    node preview.mjs

http://127.0.0.1:8786/ を開き、パッケージ画像をクリックすると音楽とともにオープニングが始まります。もう一度クリックするとメニューに移ります。画面下部の開始メッセージをクリックしてゲームを始めます。F4 はハイスコア、F5 はブロックの得点表を表示します。

## ウェブで公開する

`docs/` の中身を静的ウェブサーバーにコピーします。GitHub Pages では、`main` ブランチの `/docs` フォルダーを公開元に指定します。参加者を限定したテストでは、ホスティング側でアクセスを制限してください。

## テストの実行

    node --test classic.test.mjs
