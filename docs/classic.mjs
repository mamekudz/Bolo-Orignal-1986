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
        this.setIce(_level.ice);
        this.setGravity(_level.gravity);
    }

    setIce(type) {
        this.iceType = type;
        this.friction = [0x8000, 0x9400, 0xa800, 0xb800][type - 16] / 65536;
    }

    setGravity(type) {
        this.gravityType = type;
        this.gravityX = type === 37 ? randomInteger(-3000, 3000) * 10 / 65536 : 0;
        this.gravity = type === 37 ? randomInteger(-3000, 3000) * 10 / 65536 : [0, 0x4000, 0x6000, 0x8000][type - 10] / 65536 || 0;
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
            this.vx *= -0.5;
        }
        if (this.y < 17 || this.y > 352) {
            this.y = Math.max(17, Math.min(352, this.y));
            this.vy *= -0.5;
        }
    }
}

function randomInteger(min, max) {
    return min + Math.floor(Math.random() * (max - min + 1));
}

const debrisBounds = [[0, 0, 32, 13], [0, 5, 24, 17], [18, 0, 20, 22]];
function movingStone(x, y, shape) {
    const rotor = shape === 53;
    const scale = rotor ? 1 / 16 : 1 / 4;
    let vx, vy;
    do {
        vx = randomInteger(-80, 80) * scale;
        vy = randomInteger(-80, 80) * scale;
    } while (Math.floor(vx) === 0 && Math.floor(vy) === 0);
    return { x, y, vx, vy, shape, rotor, frame: 0 };
}

function advanceHazards(ball, paddle) {
    let survived = true;
    ball.hazards = ball.hazards.filter(piece => {
        piece.x += piece.vx;
        piece.y += piece.vy;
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
        this.hazards = [];
        this.shape = 50;
        this.mass = 5000;
        this.pendingBall = null;
        this.radius = 6;
        this.extraLives = 0;
        this.quit = false;
        this.magnet = null;
    }

    HitStone(_stone, _method, _stones) {
        const spec = _stone.spec;
        const previousScore = this.score;
        this.score += _stone[_method](this.bonus);
        this.extraLives += Math.floor(this.score / 5000) - Math.floor(previousScore / 5000);
        if (spec.factor) this.bonus = spec.factor;
        this.boardChanged = true;
        if (spec.levelStep) this.levelStep = spec.levelStep;
        else if (!_stone.active && spec.target && !_stones.some(stone => stone.active && stone.spec.target)) this.levelStep = 1;
    }

    selectMagnet(stones) {
        const magnets = stones.filter(stone => stone.active && stone.spec.ordinal === 38);
        this.magnet = magnets.length ? magnets[randomInteger(0, magnets.length - 1)] : null;
    }

    applyBallEffect(stone, stones, paddle) {
        const id = stone.spec.ordinal;
        if (id >= 2 && id <= 4) {
            this.pendingBall = id - 2;
        } else if ((id >= 10 && id <= 13) || id === 37) paddle.setGravity(id);
        else if (id >= 16 && id <= 19) paddle.setIce(id);
        else if (id === 26) this.quit = true;
        else if (id === 27) this.extraLives++;
        else if (id === 35) {
            for (const shape of [50, 51, 52]) this.hazards.push(movingStone(stone.x, stone.y, shape));
        } else if (id === 46) this.hazards.push(movingStone(stone.x + 19, stone.y + 11, 53));
        else if (id === 39 && this.shape === 50) {
            const tunnels = stones.filter(target => target.active && target.spec.ordinal === 39);
            const exit = tunnels[randomInteger(0, tunnels.length - 1)];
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
        for (let phase = 0; phase < 3; phase++) {
            this.updateBallSize(_stones, _paddle);
            const dx = this.vx / 3, dy = this.vy / 3;
            let contact = _Contact(this.x - px, this.y - py, dx - sx, dy - sy, -33-this.radius, 33+this.radius, -9-this.radius, 7+this.radius);
            let stone = null;
            for (const candidate of _stones) {
                if (!candidate.active) continue;
                const hit = _Contact(this.x, this.y, dx, dy, candidate.x - this.radius, candidate.x + 37 + this.radius,
                    candidate.y - this.radius, candidate.y + 21 + this.radius);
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
            }
            if (this.y < 8 + this.radius) {
                _sound?.(1, "LoudBallCushion");
                this.y = 8 + this.radius;
                this.vy = Math.abs(this.vy);
            }
            if (this.y > 402) return false;
        }
        return advanceHazards(this, _paddle);
    }
}
