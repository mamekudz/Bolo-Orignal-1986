# Bolo Classic 1986

**[立即畅玩 Bolo](https://mamekudz.github.io/Bolo-Orignal-1986/)**

[English](README.md) · [Deutsch](README.de-DE.md) · [Español](README.es-ES.md) · [Français](README.fr-FR.md) · [日本語](README.ja-JP.md) · [한국어](README.ko-KR.md) · [Русский](README.ru-RU.md) · [简体中文](README.zh-CN.md)

[![BOLO](bolo-logo.png)](https://mamekudz.github.io/Bolo-Orignal-1986/)

![Bolo · Atari ST](docs/bolo-cover.webp)

这是 Atari ST 版的独立浏览器修复版。整个静态网站都在 `docs/` 目录中，也可以部署在网站的子路径下。

Bolo 的作者是 Meinolf Amekudzi。原版游戏的制作人员名单使用了他当时的名字 Meinolf Schneider。

SM124 显示器的刷新率为 71.2 Hz。现存 Atari 零售版的主循环通常每两个刷新周期显示一帧新的游戏画面，因此从代码推算的上限约为每秒 35.6 帧。原机实际运行时的帧率尚未测量。

**如果显示器支持，建议将刷新率设为 70 Hz。** 游戏会测量浏览器的实际刷新周期。如果每帧游戏画面占用整数个刷新周期，且与 Atari 原版周期的偏差在约 2% 以内，游戏就会同步到这一节奏。在 70 Hz 下，每两次刷新显示一帧，均匀地达到每秒 35 帧，比原版的目标速度慢约 1.7%。在 60 Hz 下，游戏保持每秒 35.6 步，因此球的某些位置只显示一个刷新周期，另一些则显示两个周期。

游戏画面上方的 **平稳 30 帧/秒** 按钮默认关闭。在 60 Hz 下开启后，屏幕每刷新两次，游戏前进一步。球的移动更均匀，游戏速度约慢 16%。再次点击即可恢复原速。浏览器会记住选择。在 70 Hz 下，两种设置均为每秒 35 帧。

## 在本地游玩

在仓库目录中使用 Node.js 启动服务器。

    node preview.mjs

打开 http://127.0.0.1:8786/ ，点击封面即可播放片头和音乐。再次点击可跳到菜单。点击下方的开始提示即可进入游戏。按 F4 查看最高分榜，按 F5 查看砖块分值表。

## 网站托管

将 `docs/` 目录中的内容复制到静态 Web 服务器上。使用 GitHub Pages 时，可选择 `main` 分支的 `/docs` 文件夹作为发布源。如需进行封闭测试，请在托管服务中限制访问。

## 运行测试

    node --test classic.test.mjs
