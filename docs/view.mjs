import { BindReplay } from "./replay.mjs?v=22d2cde24ba0";
import { BindAI } from "./ai-control.mjs?v=cee83ab3821c";
import { BindWorkshop } from "./workshop.mjs?v=b2adbcf478b3";
import { BindTouchPad } from "./touch-pad.mjs?v=88e253899bce";
import { BindLanguageSelector, GameText } from "./language.mjs";
import { AtariRandom, Ball, BallReserve, DisplayLevel, GameRoom, Paddle, PrepareHazards, ReadShape } from "./classic.mjs?v=93dc4c4e9e39";
import { GameAudio } from "./audio.mjs?v=faf6be55330f";
import { Stone, STONE_BY_NUMBER, STONE_TYPES } from "./stones.mjs?v=769ef4b3e171";

const context = document.querySelector("canvas").getContext("2d");
const frame = context.createImageData(640, 400);
const bits = new Uint8Array(640 * 400);
const resources = new Map();
const shapes = new Map();
const background = new Uint8Array(bits.length);
let workshop, previewRoom = null, previewDisk = null;
let random = new AtariRandom();
let paddle, ball, stones, activeLevel, levelIndex, reserve;
let dx = 0, dy = 0;
let aiControl, aiAssisted = false;
let freeMouse = false, touchMode = false;
// ASH gameplay normally presents one frame every two SM124 vertical blanks.
const STEP_MS = 2 * 1000 / 71.2;
let lastTick = null;
let previousRefresh = null, refreshPeriod = 0, refreshDivisor = 0;
let refreshRemainder = 0;
const refreshSamples = [];

function syncPixelWidth() {
    const ratio = window.devicePixelRatio || 1;
    document.documentElement.style.setProperty("--pixel-width", 640 / ratio + "px");
    matchMedia(`(resolution: ${ratio}dppx)`).addEventListener("change", syncPixelWidth, {once:true});
}
function setPixelExact(enabled) {
    document.documentElement.classList.toggle("pixel-exact", enabled);
    for (const button of document.querySelectorAll(".native-size")) {
        button.setAttribute("aria-pressed", String(enabled));
    }
}
syncPixelWidth();
try { setPixelExact(localStorage.getItem("bolo1986.nativeSize") === "true"); } catch {}
document.addEventListener("click", event => {
    if (!event.target.closest(".native-size")) return;
    const enabled = !document.documentElement.classList.contains("pixel-exact");
    setPixelExact(enabled);
    try { localStorage.setItem("bolo1986.nativeSize", String(enabled)); } catch {}
});

const cadenceButton = document.querySelector("#cadence");
let smooth30 = false;
try { smooth30 = localStorage.getItem("bolo1986.smooth30") === "true"; } catch {}
cadenceButton.setAttribute("aria-pressed", String(smooth30));
cadenceButton.addEventListener("click", () => {
    smooth30 = !smooth30;
    cadenceButton.setAttribute("aria-pressed", String(smooth30));
    try { localStorage.setItem("bolo1986.smooth30", String(smooth30)); } catch {}
    refreshDivisor = cadenceDivisor(refreshPeriod);
});

function cadenceDivisor(period) {
    if (!period) return 0;
    const divisor = Math.round(STEP_MS / period);
    if (Math.abs(divisor * period / STEP_MS - 1) <= 0.02) return divisor;
    if (!smooth30) return 0;
    const slowDivisor = Math.round(1000 / (30 * period));
    return Math.abs(slowDivisor * period * 30 / 1000 - 1) <= 0.02 ? slowDivisor : 0;
}

function measureRefresh(now) {
    const interval = previousRefresh === null ? 0 : now - previousRefresh;
    previousRefresh = now;
    if (interval <= 0 || interval > 100) {
        refreshSamples.length = 0;
        refreshPeriod = 0;
        refreshDivisor = 0;
        return;
    }
    refreshSamples.push(interval);
    if (refreshSamples.length < 60) return;
    const sorted = refreshSamples.splice(0).sort((a, b) => a - b);
    const median = (sorted[29] + sorted[30]) / 2;
    // Ignore occasional missed callbacks. Require a stable cluster before locking.
    const typical = sorted.filter(value => Math.abs(value - median) < median * 0.07);
    const period = typical.reduce((sum, value) => sum + value, 0) / typical.length;
    refreshPeriod = typical.length >= 54 ? period : 0;
    refreshDivisor = cadenceDivisor(refreshPeriod);
}

function gameSteps(now) {
    if (lastTick === null) {
        lastTick = now;
        refreshRemainder = 0;
        return 0;
    }
    const elapsed = Math.min(250, Math.max(0, now - lastTick));
    lastTick = now;
    if (refreshDivisor) {
        const periods = Math.round(elapsed / refreshPeriod);
        if (Math.abs(elapsed / refreshPeriod - periods) < 0.25) {
            // Keep phase in fractions of a game step across monitor changes.
            refreshRemainder += periods / refreshDivisor;
        } else {
            refreshRemainder += elapsed / STEP_MS;
        }
    } else {
        refreshRemainder += elapsed / STEP_MS;
    }
    const steps = Math.floor(refreshRemainder + 1e-9);
    refreshRemainder -= steps;
    return steps;
}
const END_FRAMES = [40,41,40,41,42,41,42,43,42,43,44,43,44,45,45,45,45];
// BOLO.M: StickReadyAni, NormStickBlinking and StickDestroyAni.
const READY_FRAMES = [45,44,43,42,41,40];
const NORMAL_FRAMES = [30,31,32,33,34,33,32,31];
const STAR_FRAMES = [0,1,2,3,4,5,6,5,4,3,2,1];
let phase = "playing", phaseFrame = 0;
let replay;
let stars = [];
let levelFade = null;
const LAST_PLAYABLE_LEVEL = 50;
let levelTens = null;
let requestedLevel = null;
let audio;
const overture = new Audio("./Also-sprach-Zarathustra.wav");
overture.preload = "auto";
let intro = "loading";
let titlePage = -1;
let menuPage = "main";
let hasGame = false;
let paused = false;
let muted = false;
let noticeStarted = 0;
let highScores = [];
const scoreEndpoint = location.hostname === "mamekudz.github.io"
    ? "https://microgulp.dev/bolo-1986/highscores" : "/bolo-1986/highscores";
const pendingScores = new Map();
let scoreSync = Promise.resolve();
let scoreStatus = "";
let introStarted = 0;
// Reconstructed display times in seconds. Keep the final logo up during the coda.
const titleCueSeconds = [0, 3, 5, 10, 16, 22];
// GrayPattern and SoftLineTab from the Atari FADINGS.I.
const grayThreshold = [
    64,32,56,24,62,30,54,22, 16,48,8,40,14,46,6,38,
    52,20,60,28,50,18,58,26, 4,36,12,44,2,34,10,42,
    61,29,53,21,63,31,55,23, 13,45,5,37,15,47,7,39,
    49,17,57,25,51,19,59,27, 1,33,9,41,3,35,11,43
];
const foldHeights = [0,2,5,10,18,27,39,52,67,83,100,119,139,159,180,200,
    221,242,262,282,300,318,334,349,362,374,383,391,396,399,400];
let titleFade = null;
BindLanguageSelector(() => {
    cadenceButton.textContent = GameText("Smooth 30 fps");
    _ControlHint();
    if (intro === "menu" || intro === "notice") drawMenu();
    else if (intro === "ready" || intro === "playing") drawTitle();
    if (intro === "game" && activeLevel) {
        _Background();
        _DrawFigures();
    }
});
const stoneIds = Object.fromEntries(Object.entries(STONE_TYPES).map(([id, spec]) => [spec.ordinal, id]));
function _Play(_slot, _effect) {
    if (_slot) audio.Play(_slot, _effect);
    else {
        const entry = audio.bank.stones[stoneIds[_effect]];
        if (entry) audio.Play(...entry);
    }
}

function _Draw(_file, _id, _x, _y, _mode = "masked") {
    const key = _file + "/" + _id;
    if (!shapes.has(key)) shapes.set(key, ReadShape(resources.get(_file), _id));
    const shape = shapes.get(key);
    for (let y = 0; y < shape.height; y++) {
        const sy = _y + shape.oy + y;
        if (sy < 0 || sy >= 400) continue;
        for (let x = 0; x < shape.width; x++) {
            const sx = _x + shape.ox + x;
            if (sx < 0 || sx >= 640) continue;
            const index = (x >> 3) * shape.height + y;
            const bit = 128 >> (x & 7);
            const pixel = sy * 640 + sx;
            if (_mode === "replace" || (_mode !== "ink" && !(shape.mask[index] & bit))) bits[pixel] = 0;
            if (_mode !== "mask" && (shape.image[index] & bit)) bits[pixel] = 1;
        }
    }
}

function _Rail(_dx, _dy, _shadow) {
    const mode = _shadow ? "mask" : "masked";
    for (const x of [0, 632]) {
        _Draw("BOLO.SHL", 20, x + _dx, _dy, mode);
        _Draw("BOLO.SHL", 20, x + _dx, (x === 0 && !_shadow ? 359 : 360) + _dy, mode);
        for (let i = 0; i < 22; i++) _Draw("BOLO.SHL", 22, x + _dx, 8 + i * 16 + _dy, mode);
    }
    for (let i = 0; i < 39; i++) {
        _Draw("BOLO.SHL", 21, 8 + i * 16 + _dx, _dy, mode);
        _Draw("BOLO.SHL", 23, 8 + i * 16 + _dx, 360 + _dy);
    }
}

function _Digits(_value, _count, _x) {
    const text = String(_value).padStart(_count, "0");
    for (let i = 0; i < text.length; i++) _Draw("SCOREDIG.SHL", text.charCodeAt(i), _x + 16 * i, 372, "replace");
}

function _Show(_index, _score = 0, _reserve = new BallReserve()) {
    if (!hasGame && !replay?.player) aiAssisted = false;
    document.querySelector("#cover").hidden = true;
    // Level transitions reuse the reserve. Only a fresh Classic game replaces the recording.
    if (replay && !replay.player && !previewRoom && !previewDisk && _reserve !== reserve) replay.Start(random);
    intro = "game";
    hasGame = true;
    paused = false;
    titleFade = null;
    overture.pause();
    levelIndex = _index;
    activeLevel = previewRoom ?? GameRoom(previewDisk ?? resources.get("STONES.BOL"), _index, random);
    if (!activeLevel.finalRoom) random.integer(0, 1000); // ASH $2CBE, conditional integrity check
    stones = activeLevel.finalRoom ? activeLevel.cells : activeLevel.cells.map(cell => new Stone(cell.ordinal, cell.x, cell.y));
    PrepareHazards(stones, random);
    reserve = _reserve;
    beginAttempt(_score);
    _ControlHint();
}

function beginAttempt(_score, previousMagnet = null) {
    aiControl?.Reset();
    levelTens = requestedLevel = null;
    const from = bits.slice();
    paddle = new Paddle(activeLevel, random);
    ball = new Ball(activeLevel, random);
    ball.resumeField(stones, previousMagnet);
    activeLevel.mat ??= random.integer(0, 9);
    ball.score = _score;
    _Background();
    _ResetInput();
    stars = [];
    phase = "fade";
    phaseFrame = 0;
    levelFade = { from, mode: random.integer(0, 2), direction: random.integer(0, 3) };
    _DrawFigures();
}

function _DrawHudLabel(_key, _shape, _x, _y, _width, _mode) {
    const label = GameText(_key);
    if (label === _key) {
        _Draw("BOLO.SHL", _shape, _x, _y, _mode);
        return;
    }
    const surface = document.createElement("canvas");
    surface.width = _width;
    surface.height = 28;
    const brush = surface.getContext("2d");
    brush.font = "bold 20px monospace";
    brush.fillText(label, 0, 22, _width);
    const pixels = brush.getImageData(0, 0, _width, 28).data;
    for (let y = 0; y < 28; y++) {
        for (let x = 0; x < _width; x++) {
            if (pixels[(y * _width + x) * 4 + 3] >= 96) bits[(368 + y) * 640 + _x + x] = 1;
        }
    }
}

function _Background() {
    bits.fill(0);
    for (let y = 0; y < 12; y++) {
        for (let x = 0; x < 20; x++) _Draw("BOLO.SHL", activeLevel.mat, x * 32, y * 32, "ink");
    }
    _Rail(-10, 16, true);
    _Rail(0, 0, false);
    if (activeLevel.finalRoom) _Draw("BOLO.SHL", 65, 280, 280, "ink");
    for (const stone of stones) {
        if (!stone.active) continue;
        if (stone.ghost) {
            _Draw("BOLO.SHL", stone.shape, stone.x, stone.y, "ink");
            continue;
        }
        _Draw("STONES1.SHL", 0, stone.x - 2, stone.y + 3, "mask");
        _Draw("STONES1.SHL", 0, stone.x, stone.y, "mask");
        _Draw("STONES1.SHL", stone === ball.magnet ? 48 : stone.spec.shape, stone.x, stone.y, "ink");
    }
    bits.fill(0, 368 * 640);
    for (const [x, spec] of [[0, STONE_BY_NUMBER[paddle.gravityType]], [40, STONE_BY_NUMBER[paddle.iceType]], [80, STONE_TYPES["B" + ball.bonus + "S"]]]) {
        _Draw("STONES1.SHL", spec.shape, x, 370, "ink");
    }
    for (let i = 0; i < Math.min(3, reserve.count); i++) _Draw("BOLO.SHL", 50, 180 + 15 * i, 378);
    _DrawHudLabel("Level", 114, 251, 370, 103, "ink");
    const scoreDigits = Math.max(6, String(ball.score).length);
    const scoreX = 640 - 4 - 16 * scoreDigits;
    _Draw("BOLO.SHL", 100, scoreX - 77, 372, "replace");
    _Digits(reserve.count, 2, 130);
    _Digits(DisplayLevel(levelIndex, !!previewRoom), 2, 358);
    _Digits(ball.score, scoreDigits, scoreX);
    background.set(bits);
    ball.boardChanged = false;
}

// FADINGS.I: MoveFading with SoftLineTab / SoftRowTab (horizontal offsets in bytes).
const horizontalSteps = [0,2,8,17,28,40,53,64,73,79,80].map(bytes => bytes * 8);
function drawLevelFade() {
    const { from, direction, mode } = levelFade;
    const horizontal = direction >= 2;
    const size = horizontal ? 640 : 400;
    // The monochrome floor repeats every two rows. Keep its phase during vertical slides.
    const distance = horizontal ? horizontalSteps[phaseFrame] : foldHeights[phaseFrame] & ~1;
    const positive = direction === 1 || direction === 2;
    const offset = positive ? distance : -distance;
    const incoming = offset + (positive ? -size : size);
    function copy(source, shift) {
        if (!horizontal) {
            const start = Math.max(0, -shift) * 640;
            bits.set(source.subarray(start, Math.min(400, 400 - shift) * 640), Math.max(0, shift) * 640);
        } else {
            for (let row = 0; row < bits.length; row += 640) {
                bits.set(source.subarray(row + Math.max(0, -shift), row + Math.min(640, 640 - shift)), row + Math.max(0, shift));
            }
        }
    }
    if (mode === 2) bits.set(background);
    copy(from, mode === 1 ? 0 : offset);
    if (mode !== 2) copy(background, incoming);
    presentBits();
}

// ASH $D40C allocates six simultaneous blinking stars.
function spark(x,y) {
    if (stars.length < 6) stars.push({x,y,frame:0});
}

function startReady() {
    levelFade = null;
    phase = "ready";
    phaseFrame = 0;
    for (let i = 0; i < 5; i++) {
        stars.push({x: paddle.x + random.integer(-15, 15),
            y: paddle.y + random.integer(-5, 5), frame: 0});
    }
    spark(ball.x, ball.y);
    audio.Play(3, "BoloLevelBegin");
}

function _DrawFigures() {
    if (phase === "fade") { drawLevelFade(); return; }
    const ending = phase === "lost" || phase === "complete";
    bits.set(background);
    const sequence = ending ? END_FRAMES : phase === "ready" ? READY_FRAMES : NORMAL_FRAMES;
    const shape = sequence[phaseFrame];
    if (shape !== undefined && shape !== 45) _Draw("BOLO.SHL", shape, Math.floor(paddle.x) - 10, Math.floor(paddle.y) + 16, "mask");
    if (!ending) _Draw("BOLO.SHL", ball.shape, Math.floor(ball.x) - 10, Math.floor(ball.y) + 16, "mask");
    for (const piece of ball.hazards) {
        _Draw(piece.ghost ? "BOLO.SHL" : piece.shape === 50 ? "STONES1.SHL" : "STONES2.SHL", piece.shape,
            Math.floor(piece.x) - 10, Math.floor(piece.y) + 16, "mask");
    }
    if (shape !== undefined && shape !== 45) _Draw("BOLO.SHL", shape, Math.floor(paddle.x), Math.floor(paddle.y));
    if (!ending) _Draw("BOLO.SHL", ball.shape, Math.floor(ball.x), Math.floor(ball.y));
    for (const piece of ball.hazards) {
        _Draw(piece.ghost ? "BOLO.SHL" : piece.shape === 50 ? "STONES1.SHL" : "STONES2.SHL", piece.shape, Math.floor(piece.x), Math.floor(piece.y));
    }
    for (const star of stars) _Draw("STARS.SHL", STAR_FRAMES[star.frame], Math.floor(star.x), Math.floor(star.y));
    bits.set(background.subarray(368 * 640), 368 * 640);
    presentBits();
}

function presentBits(destination = context) {
    for (let i = 0; i < bits.length; i++) {
        const value = bits[i] ? 255 : 0;
        frame.data[i * 4] = frame.data[i * 4 + 1] = frame.data[i * 4 + 2] = value;
        frame.data[i * 4 + 3] = 255;
    }
    destination.putImageData(frame, 0, 0);
}

function titleText(text, baseline, file = "AVANTG24.SHL", left = null) {
    const glyphs = Array.from(text, ch => ch.charCodeAt(0));
    const font = resources.get(file);
    // The Atari fonts have a small character set. Render unsupported scripts into the same one-bit buffer.
    const available = glyphs.every(id => id < font.getUint16(4) && font.getUint32(8 + 4 * id));
    const widthLimit = 640 - (left ?? 0);
    if (!available || glyphs.reduce((sum, id) => sum + ReadShape(font, id).width, 0) > widthLimit) {
        const surface = document.createElement("canvas");
        surface.width = widthLimit;
        surface.height = file === "AVANTG18.SHL" ? 22 : 30;
        const brush = surface.getContext("2d");
        brush.font = (surface.height - 4) + "px sans-serif";
        brush.fillStyle = "white";
        brush.textAlign = left === null ? "center" : "left";
        brush.fillText(text, left === null ? widthLimit / 2 : 0, surface.height - 4, widthLimit);
        const pixels = brush.getImageData(0, 0, widthLimit, surface.height).data;
        for (let y = 0; y < surface.height; y++) {
            for (let x = 0; x < widthLimit; x++) {
                if (pixels[(y * widthLimit + x) * 4 + 3] >= 96) {
                    bits[(baseline - surface.height + 4 + y) * 640 + (left ?? 0) + x] = 1;
                }
            }
        }
        return;
    }
    const widths = glyphs.map(id => ReadShape(resources.get(file), id).width);
    let x = left ?? Math.floor((640 - widths.reduce((a,b) => a+b, 0)) / 2);
    glyphs.forEach((id, i) => {
        _Draw(file, id, x, baseline, "ink");
        x += widths[i];
    });
}

function renderTitleFade(now) {
    const { from, to, start, gray } = titleFade;
    const step = Math.max(0, Math.floor((now - start) / 20));
    if (step >= (gray ? 20 : foldHeights.length * 2 - 1)) {
        bits.set(to);
        titleFade = null;
    } else if (step === titleFade.step) {
        return;
    } else if (gray) {
        const phase = Math.floor(step * 64 / 20);
        for (let y = 0; y < 400; y++) {
            const row = (y & 7) * 8;
            for (let x = 0, i = y * 640; x < 640; x++, i++) {
                bits[i] = grayThreshold[row + (x & 7)] <= phase ? to[i] : from[i];
            }
        }
    } else {
        const folding = step < foldHeights.length;
        const source = folding ? from : to;
        const height = foldHeights[folding ? foldHeights.length - 1 - step : step - foldHeights.length];
        const top = 200 - Math.floor(height / 2);
        bits.fill(0);
        for (let y = 0; y < height; y++) {
            const offset = Math.floor(y * 400 / height) * 640;
            bits.set(source.subarray(offset, offset + 640), (top + y) * 640);
        }
    }
    if (titleFade) titleFade.step = step;
    presentBits();
}

function drawTitle(start = null, now = start) {
    const from = start === null ? null : bits.slice();
    bits.fill(0);
    // The six cards follow the credit sequence in ABOLO.PRG. Card timing is approximate.
    switch (titlePage) {
        case 0:
            ["APPLICATION","SYSTEMS","HEIDELBERG"].forEach((s,i) => titleText(s,185+30*i));
            break;
        case 1: titleText(GameText("presents"),187); break;
        case -1: // Start screen and the still shown after the overture.
        case 2:  // Original title card in ABOLO.PRG.
            _Draw("BOLO.SHL",113,245,156,"ink");
            _Draw("BOLO.SHL",112,398,156,"ink");
            break;
        case 3:
        case 4:
        case 5: {
            const labels = ["Idea, Programming, Graphics, & Sound","Producer","Music"];
            titleText(GameText(labels[titlePage-3]),180,"AVANTG18.SHL",20);
            titleText(["Meinolf Schneider","MEGAMAX MODULA-2 Compiler","Richard Strauss"][titlePage-3],220);
            break;
        }
    }
    if (from) {
        titleFade = { from, to: bits.slice(), start, gray: titlePage === 0 || titlePage === 1 };
        renderTitleFade(now);
    } else {
        titleFade = null;
        presentBits();
    }
}

function nextMenuLanguage() {
    const selector = document.querySelector("#language");
    return selector.options[(selector.selectedIndex + 1) % selector.options.length];
}

function drawMenu() {
    const line = (message, y, x = null) => titleText(message, y, "AVANTG18.SHL", x);
    bits.fill(0);
    if (intro === "notice") {
        line(GameText("There are fifty levels"), 185);
        line(GameText("to go until you beat the MEGA-GHOST..."), 212);
    } else if (menuPage === "main") {
        _Draw("BOLO.SHL", 113, 245, 10, "ink");
        _Draw("BOLO.SHL", 112, 398, 10, "ink");
        line(GameText("written by Meinolf Schneider"), 127);
        const items = ["interrupt game", muted ? "sound on" : "sound off", "game recess", "look at high score list",
            "look at score table", "Language", "Info about Megamax Modula-2", "Info about Bolo"];
        items.forEach((item, i) => line("F" + (i + 1) + " : " + GameText(item) + (i === 5 ? " → " + nextMenuLanguage().text : ""), 155 + i * 20, 24));
        line(hasGame ? (GameText("Resume game")) :
            (GameText("Press the left mouse button to start game !")), 346);
        line("APPLICATION SYSTEMS HEIDELBERG", 375);
    } else if (menuPage === "quitBrick") {
        line(GameText("You have hit the QUIT brick."), 180);
        line(GameText("Press the mouse button to continue !"), 220);
    } else if (menuPage === "victory") {
        line(GameText("!!  C O N G R A T U L A T I O N  !!"), 150);
        line(GameText("You have beaten the MEGA-GHOST !"), 180);
        line(GameText("G A M E"), 240);
        line(GameText("O V E R"), 270);
    } else if (menuPage === "scores") {
        line(GameText("HIGH SCORE LISTING"), 52);
        highScores.forEach(([name, score], i) => {
            line(String(i + 1), 89 + 26*i, 100);
            line(name || "-", 89 + 26*i, 160);
            line(String(score), 89 + 26*i, 430);
        });
    } else if (menuPage === "points") {
        line(GameText("SCORE TABLE"), 52);
        const types = STONE_BY_NUMBER.filter(spec => spec.points > 0);
        types.forEach((spec, i) => {
            const x = 35 + Math.floor(i / 8) * 130, y = 78 + (i % 8) * 34;
            _Draw("STONES1.SHL", spec.shape, x, y, "ink");
            line(String(spec.points), y + 19, x + 44);
        });
    } else if (menuPage === "compiler") {
        line("MEGAMAX Modula-2", 145);
        line(GameText("This game was produced with the"), 195);
        line(GameText("Megamax Modula-2 Compiler."), 223);
    } else {
        line("BOLO", 135);
        line("Meinolf Schneider", 180);
        line("Application Systems Heidelberg", 220);
        line(GameText("Music: Richard Strauss"), 260);
    }
    presentBits();
}

function enterMenu(page = "main") {
    aiControl?.Stop(false, page === "scores" ? "AI stopped at the end of the game." : "AI stopped because a game menu was opened.");
    if (previewRoom || (previewDisk && page === "main")) { workshop.returnToEditor(); return; }
    paused = false;
    levelTens = null;
    overture.pause();
    intro = "menu";
    titleFade = null;
    menuPage = page;
    if (page === "scores") refreshScores();
    if (document.pointerLockElement === context.canvas) document.exitPointerLock();
    freeMouse = false;
    touchMode = false;
    context.canvas.style.cursor = "";
    _ResetInput();
    drawMenu();
    _ControlHint();
}

function menuAction(n) {
    if (n === 1) { hasGame = false; enterMenu(); }
    if (n === 2) {
        muted = !muted;
        audio.muted = overture.muted = muted;
        if (muted) for (const voice of audio.voices.values()) voice.stop();
        if (intro === "menu") drawMenu();
    }
    if (n === 3) {
        if (intro === "game") {
            paused = !paused;
            levelTens = null;
            _ResetInput();
            _ControlHint();
        }
        else if (hasGame) { replay.Resume(); intro = "game"; _ResetInput(); _DrawFigures(); _ControlHint(); }
    }
    if (n === 4) enterMenu("scores");
    if (n === 5) enterMenu("points");
    if (n === 6) {
        const language = document.querySelector("#language");
        language.value = nextMenuLanguage().value;
        language.dispatchEvent(new Event("change"));
    }
    if (n === 7) enterMenu("compiler");
    if (n === 8) enterMenu("about");
}

function refreshScores() {
    scoreSync = scoreSync.then(async () => {
        async function request(entry) {
            const options = { cache:"no-store", credentials:"omit", referrerPolicy:"no-referrer",
                signal:AbortSignal.timeout(8000) };
            if (entry) Object.assign(options, { method:"POST", headers:{"Content-Type":"application/json"},
                body:JSON.stringify(entry) });
            const response = await fetch(scoreEndpoint, options);
            if (!response.ok) throw Error("HTTP " + response.status);
            const rows = await response.json();
            if (!Array.isArray(rows) || rows.length < 1 || rows.length > 9 || !rows.every(row => Array.isArray(row) &&
                typeof row[0] === "string" && /^[a-zA-Z0-9 ._-]{0,11}$/.test(row[0]) && Number.isSafeInteger(row[1]))) throw Error("Invalid scores");
            highScores = rows;
        }
        if (pendingScores.size) {
            for (const [id, entry] of pendingScores) {
                await request(entry);
                pendingScores.delete(id);
            }
        } else await request();
        scoreStatus = "";
    }).catch(() => {
        scoreStatus = pendingScores.size ? "Score not saved. Press F4 to retry." : "Leaderboard server unavailable.";
    }).then(() => {
        if (intro === "menu" && menuPage === "scores") { drawMenu(); _ControlHint(); }
    });
}

function finishGame() {
    if (replay?.player) return;
    if (previewRoom || previewDisk) { workshop.returnToEditor(ball.score); return; }
    hasGame = false;
    if (!aiAssisted && ball.score > 0 && (highScores.length < 9 || ball.score > highScores.at(-1)[1])) {
        const name = window.prompt(GameText("Enter your name:")) || "";
        const player = name.replace(/[^a-zA-Z0-9 ._-]/g, "").trim().slice(0, 11);
        if (player) {
            const id = crypto.randomUUID();
            pendingScores.set(id, { id, name:player, score:ball.score });
        }
    }
    enterMenu("scores");
}

function advanceTitle() {
    if (intro === "ready") {
        document.querySelector("#cover").hidden = true;
        intro = "playing";
        introStarted = performance.now();
        titlePage = 0;
        drawTitle(introStarted);
        _ControlHint();
        overture.play().catch(error => {
            if (intro !== "playing") return;
            document.querySelector("#error").textContent = error.message;
            _ControlHint();
        });
    } else if (intro === "playing") enterMenu();
    else if (intro === "menu") {
        if (menuPage === "victory" || menuPage === "quitBrick") finishGame();
        else if (menuPage !== "main") enterMenu();
        else if (hasGame) menuAction(3);
        else {
            intro = "notice";
            noticeStarted = performance.now();
            drawMenu();
            _ControlHint();
        }
    } else if (intro === "notice") _Show(0);
}

function _ResetInput() {
    dx = dy = 0;
    lastTick = null;
}

function _ControlHint() {
    const menu = document.querySelector("#touch-menu");
    replay?.Update(!!(previewRoom || previewDisk || intro === "editor"));
    menu.hidden = intro !== "game" || !!replay?.player;
    if (replay?.player) {
        context.canvas.style.cursor = "";
        document.querySelector("#control").textContent = "";
        return;
    }
    menu.setAttribute("aria-label", GameText("Click to open the menu."));
    if (intro === "menu" || intro === "notice") {
        document.querySelector("#control").textContent = intro === "menu" && menuPage === "scores" && scoreStatus ? GameText(scoreStatus) : "";
        return;
    }
    if (intro !== "game") {
        document.querySelector("#control").textContent = GameText(intro === "playing"
            ? "Click to open the menu." : "Click the title picture to hear the music.");
        return;
    }
    if (paused) {
        document.querySelector("#control").textContent = "F3 · " + GameText("Resume game");
        return;
    }
    const captured = touchMode || freeMouse || document.pointerLockElement === context.canvas;
    context.canvas.style.cursor = captured ? "none" : "";
    document.querySelector("#control").textContent = GameText(touchMode ? "Drag to steer." : captured ? "Esc · Release mouse" : "Click the field to capture the mouse.");
}

function _Move(_event) {
    if (!freeMouse && document.pointerLockElement !== context.canvas) return;
    const rect = context.canvas.getBoundingClientRect();
    dx += _event.movementX * 640 / rect.width;
    dy += _event.movementY * 400 / rect.height;
}

function readLevelDigit(event) {
    if (intro !== "game" || paused || phase !== "playing" || !/^[0-9]$/.test(event.key)) return false;
    if (event.ctrlKey || event.altKey || event.metaKey ||
        event.target.closest?.("input, select, textarea, [contenteditable=true]")) return false;
    event.preventDefault();
    if (event.repeat) return true;
    const digit = Number(event.key);
    if (levelTens === null) {
        levelTens = 10 * digit;
    } else {
        const target = levelTens + digit;
        levelTens = null;
        if (target > LAST_PLAYABLE_LEVEL) return true;
        requestedLevel = target;
        startEnding(true);
        _DrawFigures();
    }
    return true;
}

function startEnding(survived) {
    phase = survived ? "complete" : "lost";
    phaseFrame = 0;
    spark(ball.x, ball.y);
    audio.Play(1, survived ? "BoloLevelEnd" : "StickDestroy");
}

function stopPreviewRoom() {
    previewRoom = null;
    previewDisk = null;
    intro = "editor";
    replay?.Update(true);
    overture.pause();
    const cover = document.querySelector("#cover");
    if (cover) cover.hidden = true;
    if (document.pointerLockElement === context.canvas) document.exitPointerLock();
    freeMouse = touchMode = false;
    _ResetInput();
}

function _Tick(_now) {
    aiControl?.Poll();
    if (!document.hidden) measureRefresh(_now);
    if (intro !== "game") {
        // ASH $CB2E consumes a random number while polling the menu.
        // One poll per visible browser frame approximates the Atari busy loop.
        if (!document.hidden && (intro === "menu" || intro === "ready")) random.integer(0,100);
        if (intro === "notice" && _now - noticeStarted >= 2800) _Show(0);
        if (intro === "playing") {
            const seconds = Math.max(0, (_now - introStarted) / 1000);
            const page = seconds >= 30 ? -1 : titleCueSeconds.findLastIndex(start => start <= seconds);
            if (page !== titlePage) {
                titlePage = page;
                drawTitle(introStarted + (titleCueSeconds[page] ?? 30) * 1000, _now);
            } else if (titleFade) renderTitleFade(_now);
        }
        requestAnimationFrame(_Tick);
        return;
    }
    const player = replay?.player;
    if (paused || (player && (player.ended || (player.paused && !player.single))) ||
        (!player && phase === "playing" && !aiControl?.Running() && !touchMode && !freeMouse && document.pointerLockElement !== context.canvas)) {
        lastTick = null;
        requestAnimationFrame(_Tick);
        return;
    }
    const steps = player?.single ? 1 : gameSteps(_now);
    if (player?.single) { player.single = false; lastTick = null; }
    const mouseX = steps ? dx / steps : 0;
    const mouseY = steps ? dy / steps : 0;
    if (steps) dx = dy = 0;
    for (let step = 0; step < steps && intro === "game"; step++) {
        if (player) {
            if (player.ended) break;
            const jump = player.Next(random);
            if (jump !== null && phase === "playing") {
                requestedLevel = jump;
                startEnding(true);
            }
        } else if (replay && !previewRoom && !previewDisk) {
            replay.Tick(random,phaseFrame === 0 ? requestedLevel : null,aiAssisted);
        }
        for (const star of stars) star.frame++;
        stars = stars.filter(star => star.frame < STAR_FRAMES.length);
        if (phase === "fade") {
            dx = dy = 0;
            const steps = levelFade.direction >= 2 ? horizontalSteps : foldHeights;
            if (++phaseFrame === steps.length) startReady();
        } else if (phase === "ready") {
            dx = dy = 0;
            if (++phaseFrame === READY_FRAMES.length) {
                if (!reserve.launch()) { if (player) player.Finish(); else finishGame(); break; }
                _Background();
                phase = "playing";
                phaseFrame = 0;
                if (!player && !aiControl?.Running() && !touchMode && !freeMouse && document.pointerLockElement !== context.canvas) {
                    lastTick = null;
                    break;
                }
            }
        } else if (phase === "playing") {
            phaseFrame = (phaseFrame + 1) % NORMAL_FRAMES.length;
            const aiInput = aiControl?.Running() ? aiControl.Next() : null;
            const x = player ? player.input?.[1] ?? 0 : aiInput?.dx ?? mouseX;
            const y = player ? player.input?.[2] ?? 0 : aiInput?.dy ?? mouseY;
            if (replay && !player && !previewRoom && !previewDisk) replay.Move(x,y);
            const survived = ball.Step(paddle, x, y, stones, _Play, spark);
            aiControl?.After();
            dx = dy = 0;
            if (ball.quit && player) { player.Finish(); break; }
            if (ball.quit) { hasGame = false; enterMenu("quitBrick"); break; }
            if (ball.extraLives) _Play(3, "ExtraBall");
            reserve.credit(ball.extraLives);
            ball.extraLives = 0;
            if (ball.boardChanged) _Background();
            if (!survived || ball.levelStep) startEnding(survived);
        } else {
            ball.advanceHazards(paddle);
            if (++phaseFrame < END_FRAMES.length) continue;
            if (previewRoom) { workshop.returnToEditor(); break; }
            if (phase === "lost") {
                if (!reserve.count) { if (player) player.Finish(); else finishGame(); }
                else beginAttempt(ball.score, ball.magnet);
            } else {
                reserve.credit();
                const nextLevel = requestedLevel ?? (levelIndex + ball.levelStep);
                if (nextLevel > LAST_PLAYABLE_LEVEL && player) player.Finish();
                else if (nextLevel > LAST_PLAYABLE_LEVEL) { hasGame = false; enterMenu("victory"); }
                else _Show(Math.max(0, nextLevel), ball.score, reserve);
            }
            break;
        }
    }
    if (steps && intro === "game") _DrawFigures();
    if (steps && player) replay.Progress();
    requestAnimationFrame(_Tick);
}

try {
    const bank = await fetch("./sounds.json?v=79a11a270324");
    if (!bank.ok) throw new Error("sounds.json · HTTP " + bank.status);
    audio = new GameAudio(await bank.json());
    audio.BindActivation(error => { document.querySelector("#error").textContent = error.message; });
    await Promise.all(["STARS.SHL", "BOLO.HSC", "STONES.BOL", "STONES1.SHL", "STONES2.SHL", "BOLO.SHL", "SCOREDIG.SHL", "AVANTG18.SHL", "AVANTG24.SHL"].map(async (_file) => {
        const response = await fetch("./" + _file);
        if (!response.ok) throw new Error(_file + " · HTTP " + response.status);
        resources.set(_file, new DataView(await response.arrayBuffer()));
    }));
    workshop = BindWorkshop({
        resources, types:STONE_BY_NUMBER, bits, draw:_Draw, rail:_Rail, text:titleText, present:presentBits,
        playOriginal() {
            if (intro === "game") {
                if (paused) menuAction(3);
            } else if (hasGame) menuAction(3);
            else if (intro === "menu" && ["victory","quitBrick"].includes(menuPage)) finishGame();
            else _Show(0);
        },
        suspend() {
            const saved = [paddle,ball,stones,activeLevel,levelIndex,reserve,phase,phaseFrame,stars,levelFade,hasGame,requestedLevel];
            const savedBackground = background.slice();
            const gameRandom = random;
            stopPreviewRoom();
            return () => {
                random = gameRandom;
                [paddle,ball,stones,activeLevel,levelIndex,reserve,phase,phaseFrame,stars,levelFade,hasGame,requestedLevel] = saved;
                background.set(savedBackground);
                enterMenu();
            };
        },
        test(index, level, disk, event) {
            random = new AtariRandom();
            previewRoom = level;
            previewDisk = disk;
            _Show(index);
            if (event) void captureControls(event);
        },
        stop:stopPreviewRoom
    });
    aiControl = BindAI({
        canToggle: () => !replay?.player && !previewRoom && !previewDisk && intro !== "editor",
        canvas: context.canvas,
        assisted: () => aiAssisted,
        observe: () => intro === "game" && phase === "playing" ? {
            ball: { x: ball.x, y: ball.y, vx: ball.vx, vy: ball.vy }, paddle: { x: paddle.x, y: paddle.y },
            phase, level: levelIndex, score: ball.score,
            motion: { vx: paddle.vx, vy: paddle.vy, friction: paddle.friction, gravityX: paddle.gravityX, gravityY: paddle.gravity },
            obstacles: stones.filter((_stone) => _stone.active && !_stone.ghost).map((_stone) => ({ x: _stone.x, y: _stone.y }))
        } : null,
        start() {
            if (intro !== "game") { hasGame = false; _Show(0); }
            aiAssisted = true; paused = false; freeMouse = true; _ResetInput();
        },
        release() { _ResetInput(); if (intro === "game") freeMouse = true; }
    });
    let restoreGame;
    replay = BindReplay(GameText, {
        suspend() {
            aiControl?.Stop(false, "AI stopped for replay playback.");
            const saved = [random,paddle,ball,stones,activeLevel,levelIndex,reserve,phase,phaseFrame,
                stars,levelFade,hasGame,requestedLevel,levelTens,paused,intro,titleFade];
            const image = bits.slice(), field = background.slice();
            const cover = document.querySelector("#cover");
            const covered = cover?.hidden;
            const controls = document.querySelectorAll("#workshop, #collections, #ai-controls");
            controls.forEach(el => { el.inert = true; });
            if (document.pointerLockElement === context.canvas) document.exitPointerLock();
            freeMouse = touchMode = false;
            restoreGame = () => {
                [random,paddle,ball,stones,activeLevel,levelIndex,reserve,phase,phaseFrame,
                    stars,levelFade,hasGame,requestedLevel,levelTens,paused,intro,titleFade] = saved;
                controls.forEach(el => { el.inert = false; });
                if (cover) cover.hidden = covered;
                background.set(field);
                bits.set(image);
                _ResetInput();
                if (intro === "playing" || intro === "notice") enterMenu();
                else if (intro === "game") { _Background(); _DrawFigures(); }
                else if (intro === "menu") drawMenu();
                else presentBits();
                _ControlHint();
            };
        },
        start(seed) {
            random = new AtariRandom();
            random.words = seed.slice();
            bits.fill(0);
            _Show(0);
        },
        stop() { restoreGame(); restoreGame = null; }
    });
    const table = resources.get("BOLO.HSC");
    for (let offset = 4; offset + 16 <= table.byteLength; offset += 16) {
        const name = Array.from({length:Math.min(11, table.getUint8(offset))}, (_, i) =>
            String.fromCharCode(table.getUint8(offset + i + 1))).join("");
        highScores.push([name, table.getUint32(offset + 12)]);
    }
    refreshScores();
    overture.addEventListener("ended", () => { if (intro === "playing") enterMenu(); });
    intro = "ready";
    drawTitle();
    _ControlHint();
    function activateCanvas(x, y, positional) {
        if (intro === "game") return;
        if (intro === "menu" && menuPage === "main" && positional) {
            const rect = context.canvas.getBoundingClientRect();
            const row = Math.floor(((y - rect.top) * 400 / rect.height - 139) / 20);
            if (row >= 0 && row < 8) { menuAction(row + 1); return; }
        }
        advanceTitle();
    }
    function touchClick(x, y) {
        if (replay.player) return;
        activateCanvas(x, y, true);
        if (intro === "game") { touchMode = true; _ControlHint(); }
    }
    document.querySelector("#touch-menu").onclick = () => enterMenu();
    BindTouchPad(context.canvas, {
        enabled: () => !replay.player && intro === "game",
        start() { touchMode = true; _ControlHint(); },
        move(x, y) {
            const rect = context.canvas.getBoundingClientRect();
            dx += x * context.canvas.width / rect.width;
            dy += y * context.canvas.height / rect.height;
        },
        tap: touchClick,
        action(down, x, y) { if (down) touchClick(x, y); }
    });
    async function captureControls(_event) {
        if (replay.player) return;
        if (intro !== "game") return;
        if (_event.pointerType === "touch") { touchMode = true; _ControlHint(); return; }
        if (_event.button !== 0 || freeMouse || document.pointerLockElement === context.canvas) return;
        touchMode=false;
        try {
            await context.canvas.requestPointerLock();
        } catch {
            useFreeMouse();
        }
    }
    function useFreeMouse() {
        if (intro !== "game" || touchMode || freeMouse || document.pointerLockElement === context.canvas) return;
        freeMouse = true;
        _ResetInput();
        _ControlHint();
    }
    // Older browsers only report a failed lock through this event.
    document.addEventListener("pointerlockerror", useFreeMouse);
    context.canvas.addEventListener("click", event => {
        activateCanvas(event.clientX, event.clientY, event.detail);
        void captureControls(event);
    });
    document.addEventListener("pointerlockchange", () => {
        _ResetInput();
        _ControlHint();
        if (document.pointerLockElement === context.canvas) document.querySelector("#error").textContent = "";
    });
    context.canvas.addEventListener("mousemove", _Move);
    context.canvas.addEventListener("mouseleave", () => {
        freeMouse = false;
        _ControlHint();
        if (document.pointerLockElement !== context.canvas) _ResetInput();
    });
    window.addEventListener("blur", _ResetInput);
    document.addEventListener("visibilitychange", () => {
        previousRefresh = null;
        refreshPeriod = 0;
        refreshDivisor = 0;
        refreshSamples.length = 0;
        _ResetInput();
    });
    requestAnimationFrame(_Tick);
    document.addEventListener("keydown", (_event) => {
        if (replay.player) {
            if (_event.key === "Escape") replay.Close();
            if (_event.key === "F3" || (_event.key === " " && _event.target === document.body)) {
                _event.preventDefault();
                if (!_event.repeat) replay.Toggle();
            }
            return;
        }
        if (previewRoom || previewDisk) {
            if (_event.key === "Escape") workshop.returnToEditor();
            if (_event.key === "F3" && !_event.repeat && intro === "game") menuAction(3);
            if (intro === "menu" && ["Enter"," "].includes(_event.key)) finishGame();
            if (/^F[1-8]$/.test(_event.key)) _event.preventDefault();
            return;
        }
        if (readLevelDigit(_event)) return;
        if (intro !== "game" && !_event.repeat && ["Enter"," "].includes(_event.key)
            && !["SELECT","BUTTON"].includes(_event.target.tagName)) {
            _event.preventDefault();
            advanceTitle();
            return;
        }
        if (_event.key === "Escape") {
            if (intro === "game" || intro === "menu") { enterMenu(); return; }
            touchMode=false;
            freeMouse = false;
            if (document.pointerLockElement === context.canvas) document.exitPointerLock();
            _ResetInput();
            _ControlHint();
            return;
        }
        if (!/^F[1-8]$/.test(_event.key) || !["menu","game"].includes(intro)) return;
        _event.preventDefault();
        if (!_event.repeat) menuAction(Number(_event.key.slice(1)));
    });
} catch (_error) {
    document.querySelector("#error").textContent = _error.message;
}
