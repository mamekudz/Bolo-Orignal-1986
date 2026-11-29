# Bolo Classic 1986

**[立即畅玩 Bolo](https://mamekudz.github.io/Bolo-Orignal-1986/)**

[English](README.md) · [Deutsch](README.de-DE.md) · [Español](README.es-ES.md) · [Français](README.fr-FR.md) · [日本語](README.ja-JP.md) · [한국어](README.ko-KR.md) · [Русский](README.ru-RU.md) · [简体中文](README.zh-CN.md)

[![BOLO](bolo-logo.png)](https://mamekudz.github.io/Bolo-Orignal-1986/)

![Bolo · Atari ST](docs/bolo-cover.webp)

这是 Atari ST 版的独立浏览器修复版。整个静态网站都在 `docs/` 目录中，也可以部署在网站的子路径下。

SM124 显示器的刷新率为 71.2 Hz。现存 Atari 零售版的主循环通常每两个刷新周期显示一帧新的游戏画面，因此从代码推算的上限约为每秒 35.6 帧。重制版在所有关卡都采用这一节奏。原机实际运行时的帧率尚未测量。

## 在本地游玩

在仓库目录中使用 Node.js 启动服务器。

    node preview.mjs

打开 http://127.0.0.1:8786/ ，点击封面即可播放片头和音乐。再次点击可跳到菜单。点击下方的开始提示即可进入游戏。按 F4 查看最高分榜，按 F5 查看砖块分值表。

## 网站托管

将 `docs/` 目录中的内容复制到静态 Web 服务器上。使用 GitHub Pages 时，可选择 `main` 分支的 `/docs` 文件夹作为发布源。如需进行封闭测试，请在托管服务中限制访问。

## 运行测试

    node --test classic.test.mjs

## 原版的纸质证书

据 Meinolf Schneider 回忆，1986 年的 Atari 版有一张独立设计的证书，游戏会将其直接输出到打印机。`Urkunde.ZIP` 中的 `URK.TIF` 属于 1993 年版。

在磁盘镜像 `Bolo_ASH.stx` 中，存放程序的盘面包含 `AUTO/ABOLO.PRG`、六个图形文件和 `STONES.BOL`。程序中有一段祝贺玩家击败 MEGA-GHOST 的文字。打印例程和证书数据仍有待确认。后续调查应使用磁盘镜像中的可执行文件，因为它与开发目录存档中的同名文件在二进制内容上有所不同。
