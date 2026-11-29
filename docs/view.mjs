import { BindTouchPad } from "./touch-pad.mjs";
import { BindLanguageSelector, GameText } from "./language.mjs";
import { Ball, Paddle, ReadLevel, ReadShape } from "./classic.mjs";
import { GameAudio } from "./audio.mjs";
import { Stone, STONE_BY_NUMBER, STONE_TYPES } from "./stones.mjs";

const context = document.querySelector("canvas").getContext("2d");
const selector = document.querySelector("#level");
const previous = document.querySelector("#previous");
const next = document.querySelector("#next");
const frame = context.createImageData(640, 400);
const bits = new Uint8Array(640 * 400);
const resources = new Map();
const shapes = new Map();
const background = new Uint8Array(bits.length);
let paddle, ball, stones, activeLevel, levelIndex, lives;
let dx = 0, dy = 0;
let freeMouse = false, touchMode = false;
let lastTick = 0;
const END_FRAMES = [40,41,40,41,42,41,42,43,42,43,44,43,44,45,45,45,45];
let endFrame = -1;
let audio;
const overture = new Audio("./Also-sprach-Zarathustra.wav");
overture.preload = "auto";
let intro = "loading";
let titlePage = -1;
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
    _ControlHint();
    document.querySelector("label span").textContent = GameText("Level");
    for (const [button, key] of [[previous, "Previous level (F3)"], [next, "Next level (F4)"]]) {
        button.title = GameText(key);
        button.setAttribute("aria-label", button.title);
    }
    if (intro !== "loading" && intro !== "game") drawTitle();
    if (activeLevel) {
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

function _Show(_index, _score = 0, _lives = 10) {
    document.querySelector("#cover").hidden = true;
    intro = "game";
    titleFade = null;
    overture.pause();
    levelIndex = _index;
    activeLevel = ReadLevel(resources.get("STONES.BOL"), _index);
    stones = activeLevel.cells.map(cell => new Stone(cell.ordinal, cell.x, cell.y));
    lives = _lives;
    endFrame = -1;
    paddle = new Paddle(activeLevel);
    ball = new Ball(activeLevel);
    ball.score = _score;
    audio.Play(3, "BoloLevelBegin");
    _Background();
    _ResetInput();
    _DrawFigures();
    selector.value = String(_index);
    previous.disabled = _index === 0;
    next.disabled = _index === 99;
    _ControlHint();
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
    const level = activeLevel;
    bits.fill(0);
    for (let y = 0; y < 12; y++) {
        for (let x = 0; x < 20; x++) _Draw("BOLO.SHL", 0, x * 32, y * 32, "ink");
    }
    _Rail(-10, 16, true);
    _Rail(0, 0, false);
    for (const stone of stones) {
        if (!stone.active) continue;
        _Draw("STONES1.SHL", 0, stone.x - 2, stone.y + 3, "mask");
        _Draw("STONES1.SHL", 0, stone.x, stone.y, "mask");
        _Draw("STONES1.SHL", stone.spec.shape, stone.x, stone.y, "ink");
    }
    bits.fill(0, 368 * 640);
    for (const [x, spec] of [[0, STONE_BY_NUMBER[level.gravity]], [40, STONE_BY_NUMBER[level.ice]], [80, STONE_TYPES["B" + ball.bonus + "S"]]]) {
        _Draw("STONES1.SHL", spec.shape, x, 370, "ink");
    }
    for (let i = 0; i < Math.min(3, lives); i++) _Draw("BOLO.SHL", 50, 180 + 15 * i, 378);
    _DrawHudLabel("Level", 114, 251, 370, 103, "ink");
    const scoreDigits = Math.max(6, String(ball.score).length);
    const scoreX = 640 - 4 - 16 * scoreDigits;
    _DrawHudLabel("Score", 100, scoreX - 88, 372, 84, "replace");
    _Digits(lives, 2, 130);
    _Digits(levelIndex, 2, 358);
    _Digits(ball.score, scoreDigits, scoreX);
    background.set(bits);
    ball.boardChanged = false;
}

function _DrawFigures() {
    bits.set(background);
    const shape = endFrame < 0 ? 30 : END_FRAMES[endFrame];
    if (shape !== undefined && shape !== 45) _Draw("BOLO.SHL", shape, Math.floor(paddle.x) - 10, Math.floor(paddle.y) + 16, "mask");
    if (endFrame < 0) _Draw("BOLO.SHL", 50, Math.floor(ball.x) - 10, Math.floor(ball.y) + 16, "mask");
    if (shape !== undefined && shape !== 45) _Draw("BOLO.SHL", shape, Math.floor(paddle.x), Math.floor(paddle.y));
    if (endFrame < 0) _Draw("BOLO.SHL", 50, Math.floor(ball.x), Math.floor(ball.y));
    bits.set(background.subarray(368 * 640), 368 * 640);
    presentBits();
}

function presentBits() {
    for (let i = 0; i < bits.length; i++) {
        const value = bits[i] ? 255 : 0;
        frame.data[i * 4] = frame.data[i * 4 + 1] = frame.data[i * 4 + 2] = value;
        frame.data[i * 4 + 3] = 255;
    }
    context.putImageData(frame, 0, 0);
}

function titleText(text, baseline, file = "AVANTG24.SHL", left = null) {
    const glyphs = Array.from(text, ch => ch.charCodeAt(0));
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
    const de = document.documentElement.lang.startsWith("de");
    bits.fill(0);
    // The six cards follow the credit sequence in ABOLO.PRG. Card timing is approximate.
    switch (titlePage) {
        case 0:
            ["APPLICATION","SYSTEMS","HEIDELBERG"].forEach((s,i) => titleText(s,185+30*i));
            break;
        case 1: titleText(de ? "präsentiert" : "presents",187); break;
        case -1: // Start screen and the still shown after the overture.
        case 2:  // Original title card in ABOLO.PRG.
            _Draw("BOLO.SHL",113,245,156,"ink");
            _Draw("BOLO.SHL",112,398,156,"ink");
            break;
        case 3:
        case 4:
        case 5: {
            const labels = de ? ["Idee, Programmierung, Graphiken & Klänge","Produzent","Musik"] :
                ["Idea, Programming, Graphics, & Sound","Producer","Music"];
            titleText(labels[titlePage-3],180,"AVANTG18.SHL",20);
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
    } else if (intro === "playing") _Show(0);
}

function _ResetInput() {
    dx = dy = 0;
    lastTick = 0;
}

function _ControlHint() {
    if (intro !== "game") {
        document.querySelector("#control").textContent = GameText(intro === "playing"
            ? "Click to start the game." : "Click the title picture to hear the music.");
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

function _Tick(_now) {
    if (intro !== "game") {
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
    if (!touchMode && !freeMouse && document.pointerLockElement !== context.canvas) {
        requestAnimationFrame(_Tick);
        return;
    }
    const interval = 1000 / 25;
    if (!lastTick || _now - lastTick > 150) lastTick = _now - interval;
    const oldX = Math.floor(paddle.x), oldY = Math.floor(paddle.y);
    const ballX = Math.floor(ball.x), ballY = Math.floor(ball.y);
    let dirty = false;
    while (_now - lastTick >= interval) {
        if (endFrame >= 0) {
            lastTick += interval;
            dx = dy = 0;
            if (endFrame < END_FRAMES.length) {
                endFrame++;
                dirty = true;
                if (endFrame === END_FRAMES.length && levelIndex < 99) {
                    _Show(Math.max(0, levelIndex + ball.levelStep), ball.score, lives);
                    break;
                }
            }
            continue;
        }
        if (!ball.Step(paddle, dx, dy, stones, _Play)) {
            audio.Play(1, "StickDestroy");
            if (--lives === 0) {
                _Show(levelIndex);
                break;
            }
            const score = ball.score;
            paddle = new Paddle(activeLevel);
            ball = new Ball(activeLevel);
            ball.score = score;
            ball.boardChanged = true;
        }
        if (ball.boardChanged) {
            _Background();
            dirty = true;
        }
        if (ball.levelStep) {
            endFrame = 0;
            audio.Play(1, "BoloLevelEnd");
            dirty = true;
        }
        dx = dy = 0;
        lastTick += interval;
    }
    if (dirty || oldX !== Math.floor(paddle.x) || oldY !== Math.floor(paddle.y) ||
        ballX !== Math.floor(ball.x) || ballY !== Math.floor(ball.y)) _DrawFigures();
    requestAnimationFrame(_Tick);
}

try {
    const bank = await fetch("./sounds.json");
    if (!bank.ok) throw new Error("sounds.json · HTTP " + bank.status);
    audio = new GameAudio(await bank.json());
    async function _EnableAudio() {
        try {
            await audio.Enable();
            document.removeEventListener("pointerdown", _EnableAudio);
            document.removeEventListener("keydown", _EnableAudio);
        } catch (_error) {
            document.querySelector("#error").textContent = _error.message;
        }
    }
    document.addEventListener("pointerdown", _EnableAudio);
    document.addEventListener("keydown", _EnableAudio);
    await Promise.all(["STONES.BOL", "STONES1.SHL", "BOLO.SHL", "SCOREDIG.SHL", "AVANTG18.SHL", "AVANTG24.SHL"].map(async (_file) => {
        const response = await fetch("./" + _file);
        if (!response.ok) throw new Error(_file + " · HTTP " + response.status);
        resources.set(_file, new DataView(await response.arrayBuffer()));
    }));
    for (let i = 0; i < 100; i++) selector.add(new Option(String(i).padStart(2, "0"), String(i)));
    intro = "ready";
    drawTitle();
    _ControlHint();
    BindTouchPad(context.canvas, {
        enabled: () => Boolean(activeLevel),
        start() { touchMode=true; _ControlHint(); },
        move(x,y) {
            const r=context.canvas.getBoundingClientRect();
            dx+=x*640/r.width; dy+=y*400/r.height;
        }
    });
    context.canvas.addEventListener("click", async (_event) => {
        if (intro !== "game") {
            advanceTitle();
            if (intro !== "game") return;
            if (_event.pointerType === "touch") { touchMode = true; _ControlHint(); return; }
        }
        if (_event.button !== 0 || freeMouse || document.pointerLockElement === context.canvas) return;
        touchMode=false;
        try {
            await context.canvas.requestPointerLock();
        } catch {
            freeMouse = true;
            _ResetInput();
            _ControlHint();
        }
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
    requestAnimationFrame(_Tick);
    selector.disabled = false;
    selector.onchange = () => _Show(Number(selector.value));
    previous.onclick = () => _Show(Number(selector.value) - 1);
    next.onclick = () => _Show(Number(selector.value) + 1);
    document.addEventListener("keydown", (_event) => {
        if (intro !== "game" && !_event.repeat && ["Enter"," "].includes(_event.key)
            && !["SELECT","BUTTON"].includes(_event.target.tagName)) {
            _event.preventDefault();
            advanceTitle();
            return;
        }
        if (_event.key === "Escape") {
            touchMode=false;
            freeMouse = false;
            if (document.pointerLockElement === context.canvas) document.exitPointerLock();
            _ResetInput();
            _ControlHint();
            return;
        }
        if (_event.key !== "F3" && _event.key !== "F4") return;
        _event.preventDefault();
        (_event.key === "F3" ? previous : next).click();
    });
} catch (_error) {
    document.querySelector("#error").textContent = _error.message;
}
