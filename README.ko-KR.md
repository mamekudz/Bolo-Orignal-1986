# Bolo Classic 1986

**[지금 Bolo 플레이하기](https://mamekudz.github.io/Bolo-Orignal-1986/)**

[English](README.md) · [Deutsch](README.de-DE.md) · [Español](README.es-ES.md) · [Français](README.fr-FR.md) · [日本語](README.ja-JP.md) · [한국어](README.ko-KR.md) · [Русский](README.ru-RU.md) · [简体中文](README.zh-CN.md)

[![BOLO](bolo-logo.png)](https://mamekudz.github.io/Bolo-Orignal-1986/)

![Bolo · Atari ST](docs/bolo-cover.webp)

Atari ST판을 브라우저에서 즐길 수 있도록 복원한 버전입니다. 정적 웹사이트 전체가 `docs/`에 들어 있어 하위 경로에서도 호스팅할 수 있습니다.

SM124 모니터의 화면 주사율은 71.2Hz입니다. 현존하는 아타리 판매판의 게임 루프는 보통 화면을 두 번 갱신할 때마다 새 게임 화면을 한 장 표시합니다. 코드에서 계산한 상한은 초당 약 35.6프레임입니다. 복원판은 모든 레벨에 이 주기를 적용합니다. 원래 기기에서의 실제 프레임 수는 아직 측정하지 않았습니다.

## 로컬에서 플레이하기

저장소 디렉터리에서 Node.js로 서버를 실행합니다.

    node preview.mjs

http://127.0.0.1:8786/ 에서 표지를 클릭하면 음악과 함께 오프닝이 시작됩니다. 다시 클릭하면 메뉴로 이동합니다. 아래쪽의 시작 안내를 클릭해 게임을 시작하세요. F4는 최고 점수 목록을, F5는 블록별 점수표를 엽니다.

## 웹 호스팅

`docs/`의 내용을 정적 웹 서버에 복사합니다. GitHub Pages에서는 `main` 브랜치의 `/docs` 폴더를 배포 소스로 선택합니다. 비공개 테스트를 진행하려면 호스팅 서비스에서 접근을 제한하세요.

## 테스트 실행

    node --test classic.test.mjs

## 당시의 인쇄용 상장

Meinolf Schneider에 따르면 1986년 Atari판에는 독자적인 디자인의 상장이 있었으며 게임에서 프린터로 직접 출력했습니다. `Urkunde.ZIP`에 들어 있는 `URK.TIF` 파일은 1993년판의 것입니다.

디스크 이미지 `Bolo_ASH.stx`에서 프로그램이 담긴 면에는 `AUTO/ABOLO.PRG`, 그래픽 파일 6개, `STONES.BOL`이 있습니다. 프로그램에는 MEGA-GHOST를 물리친 플레이어를 축하하는 메시지가 들어 있습니다. 인쇄 루틴과 상장 데이터는 아직 확인되지 않았습니다. 보관된 개발 디렉터리의 동명 파일과 바이너리가 다르므로 후속 조사에는 디스크 이미지에 있는 실행 파일을 사용해야 합니다.
