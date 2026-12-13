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

    accelerate(_mouseX, _mouseY) {
        this.vx += _mouseX * 90000 / 65536 + this.gravityX;
        this.vy += _mouseY * 90000 / 65536 + this.gravity;
        this.vx = Math.trunc(this.vx * this.friction * 65536) / 65536;
        this.vy = Math.trunc(this.vy * this.friction * 65536) / 65536;
    }
}

// ASH $232BA adds the squares of the signed high words of both 16.16 components.
function speedSquared(body) {
    return Math.floor(body.vx) ** 2 + Math.floor(body.vy) ** 2;
}

function impact(sound, slot, effect, speed, soft, loud) {
    if (speed > soft) sound?.(slot, (speed > loud ? "Loud" : "Soft") + effect);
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

const rotorBounds = [-7,-7,13,13];
// ASH $B852 runs these figures after MoveStickAndBall, even during the
// paddle's end sequence. Only the integer words enter FiguresOutsideTest.
function advanceHazards(ball, paddle) {
    let survived = true;
    const px = Math.floor(paddle.x), py = Math.floor(paddle.y)-1;
    ball.hazards = ball.hazards.filter(piece => {
        // AnimateFigures ($243D4) applies acceleration before displacement.
        if (piece.ghost) piece.vy += 0.5;
        piece.x += piece.vx;
        piece.y += piece.vy;
        if (piece.ghost) piece.shape = 70 + piece.frame++ % 4;
        if (piece.rotor) piece.shape = 53 + piece.frame++ % 3;

        // SetShapeFigureBoundary runs once, before the animation starts.
        const [ox,oy,w,h] = piece.ghost ? ghostBounds[piece.initialShape ?? 70] :
            piece.rotor ? rotorBounds : debrisBounds[piece.shape-50];
        const rx = w >> 1, ry = h >> 1;
        const x = Math.floor(piece.x)+ox+rx, y = Math.floor(piece.y)+oy+ry;
        const side = x-rx < 8 || x+rx > 632;
        const top = y-ry < 8;
        const bottom = y+ry > 360;
        if (side || top || bottom) {
            if (piece.rotor) {
                // RotorOutside ($28B4) reverses speed without snapping to the rail.
                if (side) piece.vx *= -1;
                if (top || bottom) piece.vy *= -1;
            } else if (!(piece.ghost && top)) {
                // BlockOutside ($297E) keeps a fragment in flight above the field.
                return false;
            }
        }
        const dx = Math.abs(x-px)-33, dy = Math.abs(y-py)-8;
        const hit = piece.rotor ? Math.max(0,dx)**2 + Math.max(0,dy)**2 < rx*rx :
            dx < rx && dy < ry;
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

// First entry into an axis-aligned rectangle.
function _Contact(_x, _y, _dx, _dy, _left, _right, _top, _bottom) {
    if (!_dx && (_x <= _left || _x >= _right)) return null;
    if (!_dy && (_y <= _top || _y >= _bottom)) return null;
    const xNear = _dx ? ((_dx > 0 ? _left : _right) - _x) / _dx : -Infinity;
    const yNear = _dy ? ((_dy > 0 ? _top : _bottom) - _y) / _dy : -Infinity;
    const xFar = _dx ? ((_dx > 0 ? _right : _left) - _x) / _dx : Infinity;
    const yFar = _dy ? ((_dy > 0 ? _bottom : _top) - _y) / _dy : Infinity;
    const time = Math.max(xNear, yNear);
    if (time < 0 || time > 1 || time > Math.min(xFar, yFar)) return null;
    return { time, vertical: yNear >= xNear };
}

// ASH $23DF2/$23E9E: disk vs rectangle. Sweep through the rounded corners
// too, since a fast mouse movement can cross a whole corner in one phase.
function diskContact(x, y, dx, dy, left, right, top, bottom, radius) {
    if ((!dx && !dy) || Math.max(x,x+dx) < left-radius || Math.min(x,x+dx) > right+radius ||
        Math.max(y,y+dy) < top-radius || Math.min(y,y+dy) > bottom+radius) return null;
    const entry = _Contact(x,y,dx,dy,left-radius,right+radius,top-radius,bottom+radius);
    const t = entry?.time ?? 0;
    const ax = x + dx*t, ay = y + dy*t;
    const cx = Math.max(left,Math.min(right,ax)), cy = Math.max(top,Math.min(bottom,ay));
    if (ax === cx || ay === cy) return entry;
    const u = x-cx, v = y-cy;
    const dot = u*dx + v*dy;
    if (dot >= 0) return null;
    const speed = dx*dx + dy*dy;
    const det = dot*dot - speed*(u*u + v*v - radius*radius);
    if (det <= 0) return null;
    const time = (-dot - Math.sqrt(det)) / speed;
    if (time < 0 || time > 1) return null;
    // VerHor ($4A06) uses the last free Y, not the normal of the corner.
    // When already inside both projected spans, reflect the approaching axis.
    const vertical = !dx || (dy !== 0 && (y <= top-radius || y >= bottom+radius || u*dx >= 0));
    return { time, vertical };
}

// SetBallType $092A and SetShapeFigureBoundary $22E34 add the extra
// two pixels for the big ball. The odd-sized shapes are offset by (-1,-1).
const ballSizes = [
    {shape:50, radius:6, offset:0, mass:5000},
    {shape:53, radius:13, offset:-1, mass:70000},
    {shape:52, radius:23, offset:-1, mass:300000}
];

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
        Object.assign(this, ballSizes[0]);
        this.pendingBall = null;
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
        this.hazards.push({ ghost:true, x:piece.x, y:piece.y, initialShape:piece.shape, frame:0, shape:70, vx, vy });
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

    selectMagnet(stones, previous = null) {
        const magnets = stones.filter(stone => stone.active && !stone.ghost && stone.spec.ordinal === 38);
        if (!magnets.length || (magnets.length === 1 && magnets[0] === previous)) {
            this.magnet = null;
            return;
        }
        // ASH $2428 draws from the full list until a different magnet wins.
        do {
            this.magnet = magnets[this.random.integer(0, magnets.length - 1)];
        } while (this.magnet === previous);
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
        const {radius,offset} = ballSizes[type];
        const cx = this.x+offset, cy = this.y+offset;
        const overlaps = (left, right, top, bottom) => {
            const x = cx - Math.max(left, Math.min(cx, right));
            const y = cy - Math.max(top, Math.min(cy, bottom));
            return x*x + y*y < radius*radius;
        };
        if (cx-radius < 2 || cx+radius > 638 || cy-radius < 8 ||
            cy+radius > 408 || overlaps(paddle.x-33, paddle.x+33, paddle.y-9, paddle.y+7) ||
            stones.some(s => s.active && overlaps(s.x, s.x+38, s.y, s.y+22))) return;
        Object.assign(this, ballSizes[type]);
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

    advanceHazards(paddle) {
        return advanceHazards(this,paddle);
    }

    Step(paddle, mouseX, mouseY, stones, sound = null, spark = null) {
        const alive = this.move(paddle,mouseX,mouseY,stones,sound,spark);
        const safe = this.advanceHazards(paddle);
        // SetLevelEnd and DestroyStick cannot replace an existing end sequence.
        return alive && (safe || this.levelStep !== 0);
    }

    move(_paddle, _mouseX, _mouseY, _stones, _sound, spark) {
        _paddle.accelerate(_mouseX, _mouseY);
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
        // ASH $60CA starts with a zero-displacement phase. In a free
        // position this breaks any reflection streak from the last frame.
        this.recordReflection(false);
        let segment = 0, stickSegment = 0, stoppedAtStone = false;
        for (let phase = 0; phase < 3; phase++) {
            this.updateBallSize(_stones, _paddle);
            // MoveStickAndBall, ASH $6132..$64EC. Test the ball against the
            // previous paddle position, then the paddle against the accepted ball.
            const px = _paddle.x, py = _paddle.y;
            const dx = PhaseOffset(this.vx, segment + 1) - PhaseOffset(this.vx, segment);
            const dy = PhaseOffset(this.vy, segment + 1) - PhaseOffset(this.vy, segment);
            segment++;
            const bx = this.x + this.offset, by = this.y + this.offset;
            let contact = diskContact(bx-px, by-py, dx, dy, -33,33,-9,7,this.radius);
            let stone = null;
            for (const candidate of _stones) {
                if (!candidate.active) continue;
                const hit = candidate.ghost ?
                    diskContact(bx,by,dx,dy,candidate.left,candidate.right,candidate.top,candidate.bottom,this.radius) :
                    diskContact(bx,by,dx,dy,candidate.x,candidate.x+38,candidate.y,candidate.y+22,this.radius);
                if (hit && (!contact || hit.time < contact.time)) {
                    contact = hit;
                    stone = candidate;
                }
            }
            if (!stone?.ghost) this.recordReflection(!!contact);
            const fraction = contact ? contact.time : 1;
            const nx = fixed(this.x + dx * fraction), ny = fixed(this.y + dy * fraction);
            const wallX = nx+this.offset < 2 + this.radius || nx+this.offset > 638 - this.radius;
            const wallY = ny+this.offset < 8 + this.radius;
            const ballHit = !stone && contact;
            if (wallX || wallY || contact) {
                // Both collision tests must see the last free position. Clamping
                // after the paddle has moved can put the ball inside the paddle.
                segment = 0;
            } else {
                this.x = nx;
                this.y = ny;
            }
            if (this.y + this.offset + this.radius > 408) return false;

            const sx = stoppedAtStone ? 0 : PhaseOffset(_paddle.vx, stickSegment+1) - PhaseOffset(_paddle.vx, stickSegment);
            const sy = stoppedAtStone ? 0 : PhaseOffset(_paddle.vy, stickSegment+1) - PhaseOffset(_paddle.vy, stickSegment);
            stickSegment++;
            const stickHit = diskContact(this.x+this.offset-px, this.y+this.offset-py, -sx,-sy,
                -33,33,-9,7,this.radius);
            let first = stickHit, obstacle = null;
            for (const target of _stones) {
                if (!target.active || target.ghost) continue;
                const hit = _Contact(px, py, sx, sy, target.x-33, target.x+70, target.y-7, target.y+30);
                if (hit && (!first || hit.time < first.time)) {
                    first = hit;
                    obstacle = target;
                }
            }
            const travel = first ? first.time : 1;
            const tx = fixed(px + sx * travel), ty = fixed(py + sy * travel);
            const side = tx < 41 || tx > 598, end = ty < 17 || ty > 352;
            if (side || end) {
                impact(_sound, 2, "StickCushion", speedSquared(_paddle), 2, 9);
                // StickIsOutSide $55B6/$5674/$572A/$57DE. Top replaces the
                // pending vector, other edges add to it. Speed.X/Y are signed high words.
                const impulse = 10000 / 65536;
                const vx = Math.floor(_paddle.vx), vy = Math.floor(_paddle.vy);
                if (end && vy < -10) {
                    this.arrowImpulseX = 0;
                    this.arrowImpulseY = -impulse;
                }
                if (end && vy > 10) this.arrowImpulseY += impulse;
                if (side && Math.abs(vx) > 10) this.arrowImpulseX += Math.sign(vx)*impulse;
                if (side) spark?.(px+Math.sign(sx)*33,py-1);
                if (end) spark?.(px,py-1+Math.sign(sy)*8);
                if (side) _paddle.vx = fixed(_paddle.vx * -0.5);
                if (end) _paddle.vy = fixed(_paddle.vy * -0.5);
                stickSegment = 0;
                first = obstacle = null;
            } else if (first && !obstacle) {
                stickSegment = 0;
            } else {
                _paddle.x = tx;
                _paddle.y = ty;
            }

            // SetNewSpeedOfBallAndStick resolves rails before the mutual hit.
            if (wallX || wallY) {
                impact(_sound, 1, "BallCushion", speedSquared(this), 2, 9);
                if (wallX) spark?.(bx+Math.sign(dx)*this.radius,by);
                if (wallY) spark?.(bx,by-this.radius);
                if (wallX) this.vx *= -1;
                if (wallY) this.vy *= -1;
            }
            const mutual = ballHit || (!obstacle && first);
            if (mutual) {
                impact(_sound, 2, "BallStickColl", speedSquared(this)+speedSquared(_paddle), 4, 30);
                const x = this.x+this.offset, y = this.y+this.offset;
                if (mutual.vertical) spark?.(x,y+Math.sign(py-1-y)*this.radius);
                else spark?.(x+Math.sign(px-x)*this.radius,y);
                this.HitPaddle(_paddle, mutual.vertical);
                segment = stickSegment = 0;
            }
            if (stone) {
                if (contact.vertical) spark?.(bx,by+Math.sign(dy)*this.radius);
                else spark?.(bx+Math.sign(dx)*this.radius,by);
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
                    if (stone === this.magnet) this.selectMagnet(_stones,stone);
                    this.HitStone(stone, stone.spec.onBallHit, _stones);
                    if (this.levelStep) return true;
                }
            }
            // ASH $5C84..$5CD6 dispatches ball hits before paddle hits.
            if (obstacle?.active) {
                if (first.vertical) spark?.(tx,ty-1+Math.sign(sy)*8);
                else spark?.(tx+Math.sign(sx)*33,ty-1);
                stoppedAtStone = true;
                if (first.vertical) _paddle.vy *= -1;
                else _paddle.vx *= -1;
                if (obstacle.spec.destroyPaddle) return false;
                if (obstacle.spec.onPaddleHit) {
                    _sound?.(3, "StickStone");
                    this.HitStone(obstacle, obstacle.spec.onPaddleHit, _stones);
                    if (this.levelStep) return true;
                }
            }
        }
        return true;
    }
}
