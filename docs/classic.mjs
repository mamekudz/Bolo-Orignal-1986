// Historical file layout from BOLO.M: StoneMatrix followed by BoloLevelInfos.
export function ReadLevel(_data, _index) {
    if (_data.byteLength !== 38604 || _data.getUint32(0) !== 38604 ||
        !Number.isInteger(_index) || _index < 0 || _index >= 100) throw new RangeError("STONES.BOL");
    const cells = [];
    for (let y = 0; y < 12; y++) {
        for (let x = 0; x < 15; x++) {
            const ordinal = _data.getUint16(4 + ((_index * 15 + x) * 12 + y) * 2);
            if (ordinal > 47) throw new RangeError("StoneType " + ordinal);
            if (ordinal) cells.push({ ordinal, x, y });
        }
    }
    const info = 36004 + _index * 26;
    return {
        cells, stickX: _data.getInt16(info), stickY: _data.getInt16(info + 4),
        ballX: _data.getInt16(info + 8), ballY: _data.getInt16(info + 12),
        gravity: _data.getUint16(info + 16), ice: _data.getUint16(info + 18)
    };
}

// ASH TEXT $C0D4, $0764 and $06D8. The active ball is outside the reserve.
export class BallReserve {
    constructor() { this.count = 5; }

    launch() {
        if (this.count === 0) return false;
        this.count--;
        return true;
    }

    credit(amount = 1) {
        this.count = Math.min(99, this.count + amount);
    }
}

// ASH TEXT $0020, $0368 and $34FA. The table has a stride of 21 words.
// Only the first 20 columns are visited. The editor's slot 50 is unrelated.
const ghostRows = [
    "00001111100000000000",
    "00001111100000000000",
    "00001010100000000000",
    "00011111110000000000",
    "01111000111100000000",
    "01111101111120400000",
    "11111111111113000000",
    "11111111111110050000",
    "11111111111110400000",
    "11111111111110324000",
    "11111111111110200000",
    "01111111111103520000",
    "01111111111103200000",
    "00011111110030400000",
    "00011111110405300000",
    "00001111100502000000",
    "00001111104300000000",
    "00000111050200000000",
    "00000111001000000000",
    "00000111040000000000"
];
const ghostShapes = [0, 73, 71, 71, 72, 70];
const ghostBounds = { 70:[-5,-5,9,9], 71:[-5,-5,10,10], 72:[-6,-5,12,11], 73:[-6,-6,12,12] };

export function CreateFinalRoom() {
    const cells = [];
    for (let column = 0; column < 20; column++) {
        for (let row = 0; row < 20; row++) {
            const type = Number(ghostRows[row][column]);
            if (!type) continue;
            const shape = ghostShapes[type];
            const x = 200 + row * 5 + column * 10 + (type === 2 ? column + 2 : 0);
            const y = 70 + row * 10 - column * 5;
            const [ox, oy, width, height] = ghostBounds[shape];
            cells.push({ active:true, ghost:true, shape, x, y,
                left:x + ox, top:y + oy, right:x + ox + width - 1, bottom:y + oy + height - 1 });
        }
    }
    return { cells, stickX:320, stickY:340, ballX:320, ballY:300, gravity:13, ice:16, finalRoom:true };
}

// Unshifted image and mask. Each byte column contains all scan lines.
export function ReadShape(_data, _id) {
    const base = _data.getUint32(8 + 4 * _id);
    if (!base || _id >= _data.getUint16(4)) throw new RangeError("SHL " + _id);
    const width = _data.getUint16(base + 4);
    const height = _data.getUint16(base + 6);
    function _Plane(_field) {
        const block = base + _data.getUint32(base + _field);
        if (_data.getUint16(block + 6) !== height) throw new RangeError("SHL height");
        return new Uint8Array(_data.buffer, _data.byteOffset + block + 8, Math.ceil(width / 8) * height);
    }
    return { width, height, ox: _data.getInt16(base), oy: _data.getInt16(base + 2),
        image: _Plane(12), mask: _Plane(44) };
}
// BOLO.M: MoveStickAndBall, SetIce and the rectangular StickGamefield.
// ASH TEXT $29788. The 12-bit index addresses the first 256 bytes of RND.
const randomTable = [
    0xe7, 0x2b, 0xc7, 0x80, 0x61, 0x9f, 0xa5, 0x60, 0xbb, 0xc7, 0x82, 0x0a, 0x76, 0x3f, 0xab, 0xd8,
    0x66, 0x75, 0xab, 0xfe, 0x17, 0x38, 0x46, 0xe3, 0xab, 0x28, 0x76, 0xd9, 0xfb, 0x78, 0x2a, 0x5d,
    0xfb, 0x37, 0x29, 0xa7, 0x10, 0x03, 0x94, 0x8d, 0xf8, 0x73, 0xdc, 0x12, 0xfa, 0x62, 0x90, 0x32,
    0xb6, 0x72, 0xfe, 0xad, 0xdf, 0x27, 0x63, 0x8a, 0x08, 0x38, 0x92, 0xbd, 0xf7, 0x6e, 0x78, 0xab,
    0x32, 0x49, 0xbf, 0x01, 0x7f, 0xbc, 0xd6, 0x52, 0x93, 0x6b, 0xd9, 0x28, 0x10, 0x93, 0x8f, 0x21,
    0x09, 0x3b, 0xf6, 0x20, 0x02, 0x38, 0x1a, 0xd3, 0x87, 0x30, 0x5b, 0xc1, 0x63, 0x47, 0xbd, 0x03,
    0x97, 0x45, 0x1b, 0xca, 0xe9, 0x64, 0x89, 0x02, 0x27, 0xf7, 0x89, 0x3e, 0x03, 0x84, 0x67, 0xc0,
    0x17, 0x26, 0xfe, 0x02, 0xbc, 0xa8, 0x36, 0x70, 0x12, 0x36, 0x39, 0xd0, 0xde, 0x87, 0x10, 0xab,
    0xcb, 0xe7, 0xef, 0xc0, 0xc9, 0x82, 0x74, 0x01, 0x34, 0x62, 0x9c, 0xd3, 0x65, 0x02, 0x73, 0xb1,
    0x78, 0x2b, 0xd3, 0x0a, 0xbd, 0xe4, 0x52, 0xa8, 0xbc, 0x81, 0x40, 0x10, 0xdf, 0x63, 0x87, 0xfe,
    0x98, 0xd6, 0x73, 0x0d, 0xbf, 0x98, 0x36, 0xa5, 0x90, 0x34, 0xfd, 0x7b, 0xa7, 0x3b, 0xc8, 0xd3,
    0x93, 0x78, 0xfb, 0x7e, 0xb9, 0xd8, 0x6e, 0xf0, 0x10, 0x8b, 0xd7, 0x3e, 0x19, 0x38, 0x0d, 0xa1,
    0x93, 0x0b, 0xf7, 0xd7, 0x23, 0x9d, 0x0c, 0xe3, 0x73, 0xfe, 0x8d, 0xdb, 0x0e, 0x89, 0xa4, 0x19,
    0x73, 0x8b, 0xfe, 0x53, 0x99, 0x17, 0x66, 0xfd, 0x90, 0x3b, 0xf7, 0xa8, 0x33, 0x67, 0x8d, 0xa1,
    0xbf, 0xf8, 0xe9, 0xa0, 0xd9, 0xe8, 0x30, 0x1c, 0xbc, 0x83, 0x67, 0x6f, 0xf7, 0x16, 0xa5, 0xd8,
    0x98, 0x3b, 0xfc, 0xad, 0xad, 0xf4, 0x35, 0xf6, 0xb9, 0x8a, 0xd5, 0xe1, 0x98, 0xbd, 0x7e, 0xaf
];

function rotateWord(x) {
    return ((x << 1) & 65535) | ((x >>> 15) & 1);
}

// RANDOMS.I, verified against the A5-based ASH implementation at $29890.
export class AtariRandom {
    constructor(seed = 0xe3a8) {
        this.words = [];
        for (let i = 15; i >= 0; i--) {
            this.words.push(seed & 65535);
            seed = rotateWord(seed + i);
        }
    }

    next() {
        let result = 0;
        for (const word of this.words) {
            // BTST on a byte uses only three of the four extracted bit indices.
            result = (result << 1) | ((randomTable[(word >>> 4) & 255] >>> (word & 7)) & 1);
        }
        let addend = result;
        for (let i = 0; i < 16; i++) {
            this.words[i] = (this.words[i] + addend + 0x23) & 65535;
            addend = rotateWord(addend);
        }
        return result;
    }

    integer(min, max) {
        return min + ((this.next() & 32767) % (max - min + 1));
    }
}

// $BCC0 selects one of two matrices per stage. $48D4 counts down to the ghost.
export function GameRoom(data, stage, random) {
    if (!Number.isInteger(stage) || stage < 0 || stage > 50) throw new RangeError("Stage");
    const variant = (random.integer(0, 1000) >> 1) & 1;
    if (stage === 50) return CreateFinalRoom();
    const slot = 2 * stage + variant;
    const level = ReadLevel(data, slot);
    level.slot = slot;
    return level;
}

export function DisplayLevel(stage, preview) {
    return preview ? stage : 50 - stage;
}

function fixed(value) {
    return Math.trunc(value * 65536) / 65536;
}

// FigurePhaseMove, factors from $D42C. A full step lands on the exact endpoint.
export function PhaseOffset(speed, phase) {
    return Math.trunc(speed * Math.floor(phase * 65536 / 3)) / 65536;
}

export class Paddle {
    constructor(_level, random = new AtariRandom()) {
        this.random = random;
        this.x = _level.stickX;
        this.y = _level.stickY;
        this.vx = 0;
        this.vy = 0;
        this.setIce(_level.ice);
        this.setGravity(_level.gravity);
    }

    setIce(type) {
        this.iceType = type;
        this.friction = [0x8000, 0x9400, 0xa800, 0xb800][type - 16] / 65536;
    }

    setGravity(type) {
        this.gravityType = type;
        this.gravityX = type === 37 ? this.random.integer(-3000, 3000) * 10 / 65536 : 0;
        this.gravity = type === 37 ? this.random.integer(-3000, 3000) * 10 / 65536 : [0, 0x4000, 0x6000, 0x8000][type - 10] / 65536 || 0;
    }

    Step(_mouseX, _mouseY) {
        this.vx += _mouseX * 90000 / 65536 + this.gravityX;
        this.vy += _mouseY * 90000 / 65536 + this.gravity;
        this.vx = Math.trunc(this.vx * this.friction * 65536) / 65536;
        this.vy = Math.trunc(this.vy * this.friction * 65536) / 65536;
        this.x += this.vx;
        this.y += this.vy;
        this.hitRail = this.x < 41 || this.x > 598 || this.y < 17 || this.y > 352;
        // The 67 x 17 paddle has its reference point at (33, 9).
        if (this.x < 41 || this.x > 598) {
            this.x = Math.max(41, Math.min(598, this.x));
            this.vx = fixed(this.vx * -0.5);
        }
        if (this.y < 17 || this.y > 352) {
            this.y = Math.max(17, Math.min(352, this.y));
            this.vy = fixed(this.vy * -0.5);
        }
    }
}

const debrisBounds = [[0, 0, 32, 13], [0, 5, 24, 17], [18, 0, 20, 22]];
function movingStone(x, y, shape, random) {
    const rotor = shape === 53;
    const scale = rotor ? 1 / 16 : 1 / 4;
    let vx, vy;
    do {
        vx = random.integer(-80, 80) * scale;
        vy = random.integer(-80, 80) * scale;
    } while (Math.floor(vx) === 0 && Math.floor(vy) === 0);
    return { x, y, vx, vy, shape, rotor, frame: 0 };
}

// MakeFigures assigns velocities at construction, before the first hit.
export function PrepareHazards(stones, random) {
    for (const stone of stones) {
        if (stone.ghost) {
            stone.velocity = [random.integer(-10, 10), random.integer(-10, 10)];
        } else if (stone.spec.ordinal === 35) {
            stone.pieces = [50, 51, 52].map(shape => movingStone(stone.x, stone.y, shape, random));
        } else if (stone.spec.ordinal === 46) {
            stone.pieces = [movingStone(stone.x + 19, stone.y + 11, 53, random)];
        }
    }
}

function advanceHazards(ball, paddle) {
    let survived = true;
    ball.hazards = ball.hazards.filter(piece => {
        piece.x += piece.vx;
        piece.y += piece.vy;
        if (piece.ghost) {
            piece.vy += 0.5;
            piece.shape = 70 + (piece.frame++ % 4);
            const [ox, oy, width, height] = ghostBounds[piece.shape];
            const x = piece.x + ox, y = piece.y + oy;
            if (x < 8 || x + width > 632 || y < 8 || y + height > 360) return false;
            if (x > paddle.x + 33 || x + width <= paddle.x - 33 ||
                y > paddle.y + 7 || y + height <= paddle.y - 9) return true;
            survived = false;
            return false;
        }
        const [ox, oy, w, h] = piece.rotor ? [-7, -7, 13, 13] : debrisBounds[piece.shape - 50];
        const left = 8 - ox, right = 632 - w - ox;
        const top = 8 - oy, bottom = 360 - h - oy;
        if (piece.x < left || piece.x > right || piece.y < top || piece.y > bottom) {
            if (!piece.rotor) return false;
            if (piece.x < left || piece.x > right) piece.vx *= -1;
            if (piece.y < top || piece.y > bottom) piece.vy *= -1;
            piece.x = Math.max(left, Math.min(right, piece.x));
            piece.y = Math.max(top, Math.min(bottom, piece.y));
        }
        if (piece.rotor) piece.shape = 53 + piece.frame++ % 3;
        const px = Math.max(paddle.x - 33, Math.min(paddle.x + 33, piece.x));
        const py = Math.max(paddle.y - 9, Math.min(paddle.y + 7, piece.y));
        const hit = piece.rotor ? (piece.x-px)**2 + (piece.y-py)**2 <= 36 :
            piece.x+ox <= paddle.x+33 && piece.x+ox+w-1 >= paddle.x-33 &&
            piece.y+oy <= paddle.y+7 && piece.y+oy+h-1 >= paddle.y-9;
        if (hit) survived = false;
        return !hit;
    });
    return survived;
}

const BALL_LIMIT = 750000 / 65536;
function _LimitBall(_speed) {
    return Math.max(-BALL_LIMIT, Math.min(BALL_LIMIT, _speed));
}

// BallCollStick divides each 16.16 numerator before multiplying by the mass.
function _MassTerm(_mass, _speed, totalMass) {
    return _mass * Math.trunc(_speed * 65536 / totalMass) / 65536;
}

// First entry into a rectangle expanded by the normal ball's radius.
function _Contact(_x, _y, _dx, _dy, _left, _right, _top, _bottom) {
    if (!_dx && (_x < _left || _x > _right)) return null;
    if (!_dy && (_y < _top || _y > _bottom)) return null;
    const xNear = _dx ? ((_dx > 0 ? _left : _right) - _x) / _dx : -Infinity;
    const yNear = _dy ? ((_dy > 0 ? _top : _bottom) - _y) / _dy : -Infinity;
    const xFar = _dx ? ((_dx > 0 ? _right : _left) - _x) / _dx : Infinity;
    const yFar = _dy ? ((_dy > 0 ? _bottom : _top) - _y) / _dy : Infinity;
    const time = Math.max(xNear, yNear);
    if (time < 0 || time > 1 || time > Math.min(xFar, yFar)) return null;
    return { time, vertical: yNear >= xNear };
}

export class Ball {
    constructor(_level, random = new AtariRandom()) {
        this.random = random;
        this.x = _level.ballX;
        this.y = _level.ballY;
        this.vx = this.vy = 0;
        this.arrowImpulseX = 0;
        this.arrowImpulseY = 0;
        this.reflections = 0;
        this.reflected = false;
        this.score = 0;
        this.boardChanged = false;
        this.bonus = 1;
        this.levelStep = 0;
        this.hazards = [];
        this.shape = 50;
        this.mass = 5000;
        this.pendingBall = null;
        this.radius = 6;
        this.extraLives = 0;
        this.quit = false;
        this.magnet = null;
    }

    // ContinueBoloLevel only picks a new magnet when the field is empty.
    resumeField(stones, previousMagnet) {
        if (previousMagnet?.active && stones.includes(previousMagnet)) this.magnet = previousMagnet;
        else this.selectMagnet(stones);
    }

    // ASH $181C, $334E, $0662. The detached piece has its own acceleration.
    hitGhost(piece, stones, paddle, sound) {
        const previous = this.score;
        this.score += 100 * this.bonus;
        this.extraLives += Math.floor(this.score / 5000) - Math.floor(previous / 5000);
        this.vx = fixed(this.vx * 0.5);
        this.vy = fixed(this.vy * 0.5);
        piece.active = false;
        this.boardChanged = true;
        const [vx, vy] = piece.velocity ?? [this.random.integer(-10, 10), this.random.integer(-10, 10)];
        this.hazards.push({ ghost:true, x:piece.x, y:piece.y, frame:0, shape:70, vx, vy });
        paddle.setGravity(37);
        const effect = this.random.integer(0, 4);
        sound?.([1, 2, 3, 2, 1][effect], ["FixStone", "Fix1Stone", "Fix2Stone", "Fix3Stone", "Fix4Stone"][effect]);
        if (!stones.some(target => target.active)) this.levelStep = 1;
    }

    HitStone(_stone, _method, _stones) {
        const spec = _stone.spec;
        const previousScore = this.score;
        this.score += _stone[_method](this.bonus, this.random);
        this.extraLives += Math.floor(this.score / 5000) - Math.floor(previousScore / 5000);
        if (spec.factor) this.bonus = spec.factor;
        this.boardChanged = true;
        if (spec.levelStep) this.levelStep = spec.levelStep;
        else if (!_stone.active && spec.target && !_stones.some(stone => stone.active && stone.spec.target)) this.levelStep = 1;
    }

    selectMagnet(stones) {
        const magnets = stones.filter(stone => stone.active && !stone.ghost && stone.spec.ordinal === 38);
        this.magnet = magnets.length ? magnets[this.random.integer(0, magnets.length - 1)] : null;
    }

    applyBallEffect(stone, stones, paddle) {
        const id = stone.spec.ordinal;
        if (id >= 2 && id <= 4) {
            this.pendingBall = id - 2;
        } else if ((id >= 10 && id <= 13) || id === 37) paddle.setGravity(id);
        else if (id >= 16 && id <= 19) paddle.setIce(id);
        else if (id === 26) this.quit = true;
        else if (id === 27) this.extraLives++;
        else if (id === 35 || id === 46) {
            if (!stone.pieces) PrepareHazards([stone], this.random);
            this.hazards.push(...stone.pieces);
        }
        else if (id === 39 && this.shape === 50) {
            const tunnels = stones.filter(target => target.active && target.spec.ordinal === 39);
            const exit = tunnels[this.random.integer(0, tunnels.length - 1)];
            this.x = exit.x + 19;
            this.y = exit.y + 11;
            return exit;
        }
        return stone;
    }

    updateBallSize(stones, paddle) {
        const type = this.pendingBall;
        if (type === null) return;
        const radius = [6, 13, 19][type];
        const overlaps = (left, right, top, bottom) => {
            const x = this.x - Math.max(left, Math.min(this.x, right));
            const y = this.y - Math.max(top, Math.min(this.y, bottom));
            return x*x + y*y < radius*radius;
        };
        if (this.x-radius < 2 || this.x+radius > 638 || this.y-radius < 8 ||
            this.y+radius > 408 || overlaps(paddle.x-33, paddle.x+33, paddle.y-9, paddle.y+7) ||
            stones.some(s => s.active && overlaps(s.x, s.x+37, s.y, s.y+21))) return;
        this.shape = [50, 53, 52][type];
        this.mass = [5000, 70000, 300000][type];
        this.radius = radius;
        this.pendingBall = null;
    }

    HitPaddle(_paddle, _vertical) {
        const totalMass = this.mass + 70000;
        const bx = this.vx, by = this.vy, sx = _paddle.vx, sy = _paddle.vy;
        this.vx = _LimitBall(_MassTerm(this.mass, bx, totalMass) + _MassTerm(70000, _vertical ? bx + sx : 2 * sx - bx, totalMass));
        this.vy = _LimitBall(_MassTerm(this.mass, by, totalMass) + _MassTerm(70000, _vertical ? 2 * sy - by : by + sy, totalMass));
        _paddle.vx = _MassTerm(70000, sx, totalMass) + _MassTerm(this.mass, _vertical ? bx + sx : 2 * bx - sx, totalMass);
        _paddle.vy = _MassTerm(70000, sy, totalMass) + _MassTerm(this.mass, _vertical ? 2 * by - sy : by + sy, totalMass);
    }

    // ASH $6230..$62EE counts pairs of adjacent contact phases. The
    // release uses signed impulses, unlike the later BOLO.M listing.
    recordReflection(hit) {
        this.reflections = hit && this.reflected ? this.reflections + 1 : 0;
        this.reflected = hit;
        if (this.reflections > 1) {
            this.reflections = 0;
            this.arrowImpulseX += this.random.integer(-1000, 1000) * 1000 / 65536;
            this.arrowImpulseY += this.random.integer(-1000, 1000) * 1000 / 65536;
        }
    }

    Step(_paddle, _mouseX, _mouseY, _stones, _sound = null) {
        let px = _paddle.x, py = _paddle.y;
        _paddle.Step(_mouseX, _mouseY);
        if (_paddle.hitRail) _sound?.(2, "LoudStickCushion");
        const travelX = _paddle.x - px, travelY = _paddle.y - py;
        let firstHit = null, obstacle = null;
        for (const target of _stones) {
            if (!target.active || target.ghost) continue;
            const hit = _Contact(px, py, travelX, travelY, target.x - 33, target.x + 37 + 33,
                target.y - 7, target.y + 21 + 9);
            if (hit && (!firstHit || hit.time < firstHit.time)) {
                firstHit = hit;
                obstacle = target;
            }
        }
        if (firstHit) {
            _paddle.x = fixed(px + travelX * firstHit.time);
            _paddle.y = fixed(py + travelY * firstHit.time);
            if (firstHit.vertical) _paddle.vy *= -1;
            else _paddle.vx *= -1;
            if (obstacle.spec.destroyPaddle) return false;
            if (obstacle.spec.onPaddleHit) {
                _sound?.(1, "StickStone");
                this.HitStone(obstacle, obstacle.spec.onPaddleHit, _stones);
                if (this.levelStep) return true;
            }
        }
        let stickX = _paddle.x - px, stickY = _paddle.y - py;
        let mx = 0, my = 0;
        if (this.magnet) {
            const x = this.magnet.x - Math.floor(this.x), y = this.magnet.y - Math.floor(this.y);
            const magnitude = Math.trunc(5000000 / (Math.abs(x) + Math.abs(y) || 1)) / 65536;
            mx = x < 0 ? -magnitude : magnitude;
            my = y < 0 ? -magnitude : magnitude;
        }
        this.vx = _LimitBall(this.vx + _paddle.gravityX + mx + this.arrowImpulseX);
        this.vy = _LimitBall(this.vy + _paddle.gravity + my + this.arrowImpulseY);
        this.arrowImpulseX = this.arrowImpulseY = 0;
        let segment = 0;
        for (let phase = 0; phase < 3; phase++) {
            this.updateBallSize(_stones, _paddle);
            const sx = PhaseOffset(stickX, phase + 1) - PhaseOffset(stickX, phase);
            const sy = PhaseOffset(stickY, phase + 1) - PhaseOffset(stickY, phase);
            const dx = PhaseOffset(this.vx, segment + 1) - PhaseOffset(this.vx, segment);
            const dy = PhaseOffset(this.vy, segment + 1) - PhaseOffset(this.vy, segment);
            segment++;
            let contact = _Contact(this.x - px, this.y - py, dx - sx, dy - sy, -33-this.radius, 33+this.radius, -9-this.radius, 7+this.radius);
            let stone = null;
            for (const candidate of _stones) {
                if (!candidate.active) continue;
                const hit = candidate.ghost ?
                    _Contact(this.x, this.y, dx, dy, candidate.left - this.radius, candidate.right + this.radius,
                        candidate.top - this.radius, candidate.bottom + this.radius) :
                    _Contact(this.x, this.y, dx, dy, candidate.x - this.radius, candidate.x + 37 + this.radius,
                    candidate.y - this.radius, candidate.y + 21 + this.radius);
                if (hit && (!contact || hit.time < contact.time)) {
                    contact = hit;
                    stone = candidate;
                }
            }
            if (!stone?.ghost) this.recordReflection(!!contact);
            const fraction = contact ? contact.time : 1;
            this.x = fixed(this.x + dx * fraction);
            this.y = fixed(this.y + dy * fraction);
            if (contact) segment = 0;
            if (contact && !stone) {
                px += sx * fraction;
                py += sy * fraction;
                _paddle.x = fixed(px);
                _paddle.y = fixed(py);
                this.HitPaddle(_paddle, contact.vertical);
                _sound?.(2, "LoudBallStickColl");
                stickX = stickY = 0;
            } else {
                px += sx;
                py += sy;
            }
            if (stone?.ghost) {
                if (contact.vertical) this.vy *= -1;
                else this.vx *= -1;
                this.hitGhost(stone, _stones, _paddle, _sound);
                if (this.levelStep) return true;
            } else if (stone) {
                if (stone.spec.ordinal === 38) _sound?.(1, "SimpleStone");
                else if (stone.spec.ordinal === 39) _sound?.(1, this.shape === 50 ? "Select" : "SimpleStone");
                else _sound?.(0, stone.spec.ordinal);
                if (contact.vertical) this.vy *= -1;
                else this.vx *= -1;
                // BallReflectAtFigure queues BallAddAcceleration for the next game step.
                if (stone.spec.arrowDirection) {
                    const [x, y] = stone.spec.arrowDirection;
                    this.arrowImpulseX += x * (10000000 / 65536);
                    this.arrowImpulseY += y * (10000000 / 65536);
                }
                stone = this.applyBallEffect(stone, _stones, _paddle);
                if (this.quit) return true;
                if (stone.spec.onBallHit) {
                    this.HitStone(stone, stone.spec.onBallHit, _stones);
                    if (stone === this.magnet) this.selectMagnet(_stones);
                    if (this.levelStep) return true;
                }
            }
            if (this.x < 2 + this.radius || this.x > 638 - this.radius) {
                _sound?.(1, "LoudBallCushion");
                this.x = Math.max(2 + this.radius, Math.min(638 - this.radius, this.x));
                this.vx *= -1;
                segment = 0;
            }
            if (this.y < 8 + this.radius) {
                _sound?.(1, "LoudBallCushion");
                this.y = 8 + this.radius;
                this.vy = Math.abs(this.vy);
                segment = 0;
            }
            if (this.y > 402) return false;
        }
        return advanceHazards(this, _paddle);
    }
}
