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
export class Paddle {
    constructor(_level) {
        this.x = _level.stickX;
        this.y = _level.stickY;
        this.vx = 0;
        this.vy = 0;
        this.friction = [0x8000, 0x9400, 0xa800, 0xb800][_level.ice - 16] / 65536;
        this.gravity = [0, 0x4000, 0x6000, 0x8000][_level.gravity - 10] / 65536 || 0;
    }

    Step(_mouseX, _mouseY) {
        this.vx += _mouseX * 90000 / 65536;
        this.vy += _mouseY * 90000 / 65536 + this.gravity;
        this.vx = Math.trunc(this.vx * this.friction * 65536) / 65536;
        this.vy = Math.trunc(this.vy * this.friction * 65536) / 65536;
        this.x += this.vx;
        this.y += this.vy;
        this.hitRail = this.x < 41 || this.x > 598 || this.y < 17 || this.y > 352;
        // The 67 x 17 paddle has its reference point at (33, 9).
        if (this.x < 41 || this.x > 598) {
            this.x = Math.max(41, Math.min(598, this.x));
            this.vx *= -0.5;
        }
        if (this.y < 17 || this.y > 352) {
            this.y = Math.max(17, Math.min(352, this.y));
            this.vy *= -0.5;
        }
    }
}

const BALL_LIMIT = 750000 / 65536;
function _LimitBall(_speed) {
    return Math.max(-BALL_LIMIT, Math.min(BALL_LIMIT, _speed));
}

// BallCollStick divides each 16.16 numerator before multiplying by the mass.
function _MassTerm(_mass, _speed) {
    return _mass * Math.trunc(_speed * 65536 / 75000) / 65536;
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
    constructor(_level) {
        this.x = _level.ballX;
        this.y = _level.ballY;
        this.vx = this.vy = 0;
        this.arrowImpulseX = 0;
        this.arrowImpulseY = 0;
        this.score = 0;
        this.boardChanged = false;
        this.bonus = 1;
        this.levelStep = 0;
    }

    HitStone(_stone, _method, _stones) {
        const spec = _stone.spec;
        this.score += _stone[_method](this.bonus);
        if (spec.factor) this.bonus = spec.factor;
        this.boardChanged = true;
        if (spec.levelStep) this.levelStep = spec.levelStep;
        else if (!_stone.active && spec.target && !_stones.some(stone => stone.active && stone.spec.target)) this.levelStep = 1;
    }

    HitPaddle(_paddle, _vertical) {
        const bx = this.vx, by = this.vy, sx = _paddle.vx, sy = _paddle.vy;
        this.vx = _LimitBall(_MassTerm(5000, bx) + _MassTerm(70000, _vertical ? bx + sx : 2 * sx - bx));
        this.vy = _LimitBall(_MassTerm(5000, by) + _MassTerm(70000, _vertical ? 2 * sy - by : by + sy));
        _paddle.vx = _MassTerm(70000, sx) + _MassTerm(5000, _vertical ? bx + sx : 2 * bx - sx);
        _paddle.vy = _MassTerm(70000, sy) + _MassTerm(5000, _vertical ? 2 * by - sy : by + sy);
    }

    Step(_paddle, _mouseX, _mouseY, _stones, _sound = null) {
        let px = _paddle.x, py = _paddle.y;
        _paddle.Step(_mouseX, _mouseY);
        if (_paddle.hitRail) _sound?.(2, "LoudStickCushion");
        const travelX = _paddle.x - px, travelY = _paddle.y - py;
        let firstHit = null, obstacle = null;
        for (const target of _stones) {
            if (!target.active) continue;
            const hit = _Contact(px, py, travelX, travelY, target.x - 33, target.x + 37 + 33,
                target.y - 7, target.y + 21 + 9);
            if (hit && (!firstHit || hit.time < firstHit.time)) {
                firstHit = hit;
                obstacle = target;
            }
        }
        if (firstHit) {
            _paddle.x = px + travelX * firstHit.time;
            _paddle.y = py + travelY * firstHit.time;
            if (firstHit.vertical) _paddle.vy *= -1;
            else _paddle.vx *= -1;
            if (obstacle.spec.destroyPaddle) return false;
            if (obstacle.spec.onPaddleHit) {
                _sound?.(1, "StickStone");
                this.HitStone(obstacle, obstacle.spec.onPaddleHit, _stones);
                if (this.levelStep) return true;
            }
        }
        let sx = (_paddle.x - px) / 3, sy = (_paddle.y - py) / 3;
        this.vx = _LimitBall(this.vx + this.arrowImpulseX);
        this.vy = _LimitBall(this.vy + _paddle.gravity + this.arrowImpulseY);
        this.arrowImpulseX = this.arrowImpulseY = 0;
        for (let phase = 0; phase < 3; phase++) {
            const dx = this.vx / 3, dy = this.vy / 3;
            let contact = _Contact(this.x - px, this.y - py, dx - sx, dy - sy, -39, 39, -15, 13);
            let stone = null;
            for (const candidate of _stones) {
                if (!candidate.active) continue;
                const hit = _Contact(this.x, this.y, dx, dy, candidate.x - 6, candidate.x + 43,
                    candidate.y - 6, candidate.y + 27);
                if (hit && (!contact || hit.time < contact.time)) {
                    contact = hit;
                    stone = candidate;
                }
            }
            const fraction = contact ? contact.time : 1;
            this.x += dx * fraction;
            this.y += dy * fraction;
            if (contact && !stone) {
                px += sx * fraction;
                py += sy * fraction;
                _paddle.x = px;
                _paddle.y = py;
                this.HitPaddle(_paddle, contact.vertical);
                _sound?.(2, "LoudBallStickColl");
                sx = sy = 0;
            } else {
                px += sx;
                py += sy;
            }
            if (stone) {
                _sound?.(0, stone.spec.ordinal);
                if (contact.vertical) this.vy *= -1;
                else this.vx *= -1;
                // BallReflectAtFigure queues BallAddAcceleration for the next game step.
                if (stone.spec.arrowDirection) {
                    const [x, y] = stone.spec.arrowDirection;
                    this.arrowImpulseX += x * (10000000 / 65536);
                    this.arrowImpulseY += y * (10000000 / 65536);
                }
                if (stone.spec.onBallHit) {
                    this.HitStone(stone, stone.spec.onBallHit, _stones);
                    if (this.levelStep) return true;
                }
            }
            if (this.x < 8 || this.x > 632) {
                _sound?.(1, "LoudBallCushion");
                this.x = Math.max(8, Math.min(632, this.x));
                this.vx *= -1;
            }
            if (this.y < 14) {
                _sound?.(1, "LoudBallCushion");
                this.y = 14;
                this.vy = Math.abs(this.vy);
            }
            if (this.y > 402) return false;
        }
        return true;
    }
}

