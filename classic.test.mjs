import test from "node:test";
import assert from "node:assert/strict";
import { Stone, STONE_TYPES } from "./docs/stones.mjs";
import { readFileSync } from "node:fs";
import { Ball, Paddle, ReadLevel } from "./docs/classic.mjs";

// Approach the lower edge of a brick through the normal collision loop.
function hitBrick(id) {
    const level = { stickX:400, stickY:320, ice:16, gravity:10, ballX:162, ballY:92 };
    const paddle = new Paddle(level), ball = new Ball(level);
    const brick = new Stone(id, 3, 2);
    ball.y = brick.y + 28;
    ball.vy = -4;
    const stones = [brick, new Stone(1, 0, 0)];
    assert.equal(ball.Step(paddle, 0, 0, stones), true);
    return { ball, paddle, brick, stones };
}

test("Room 44 debris, rotor animation, wall and paddle callbacks", () => {
    const data = readFileSync(new URL("./docs/STONES.BOL", import.meta.url));
    const level = ReadLevel(new DataView(data.buffer, data.byteOffset, data.length), 44);
    assert.equal(level.cells.filter(c => c.ordinal === 35).length, 20);
    const debris = hitBrick(35);
    assert.equal(debris.ball.score, 200);
    assert.deepEqual(debris.ball.hazards.map(p => p.shape), [50, 51, 52]);
    for (const piece of debris.ball.hazards) Object.assign(piece, { x:9, y:100, vx:-20, vy:0 });
    debris.ball.Step(debris.paddle, 0, 0, debris.stones);
    assert.equal(debris.ball.hazards.length, 0);
    const {ball, paddle, stones} = hitBrick(46);
    assert.equal(ball.score, 300);
    const rotor = ball.hazards[0];
    assert.equal(rotor.shape, 53);
    Object.assign(rotor, {x:16, y:120, vx:-4, vy:0});
    ball.Step(paddle, 0, 0, stones);
    assert.equal(rotor.vx, 4);
    assert.equal(rotor.shape, 54);
    Object.assign(rotor, {x:paddle.x, y:paddle.y, vx:0, vy:0});
    assert.equal(ball.Step(paddle, 0, 0, stones), false);
});

test("Gravity, ice, extra life, quit and ball sizes take effect on contact", () => {
    for (const id of [10,11,12,13,37]) assert.equal(hitBrick(id).paddle.gravityType, id);
    for (const id of [16,17,18,19]) assert.equal(hitBrick(id).paddle.iceType, id);
    assert.equal(hitBrick(27).ball.extraLives, 1);
    assert.equal(hitBrick(26).ball.quit, true);
    assert.equal(hitBrick(3).ball.mass, 70000);
    assert.equal(hitBrick(4).ball.mass, 300000);
});

test("Ball hits dispatch all 46 fixed brick types and preserve the permanent bricks", () => {
    const remaining = new Set([5,6,7,8,9,14,15,26,36,40,41,42,43,44,45]);
    for (let id = 1; id <= 46; id++) {
        const {brick, ball} = hitBrick(id);
        assert.equal(brick.active, remaining.has(id), "brick " + id);
        if (id >= 21 && id <= 24) assert.equal(ball.bonus, id - 20);
        assert.equal(ball.levelStep, id === 25 ? 1 : id === 34 ? -1 : 0);
    }
});

test("A normal ball consumes the destination tunnel and a magnet passes on its field", t => {
    t.mock.method(Math, "random", () => 0.99);
    const level = { stickX:400, stickY:320, ice:16, gravity:10, ballX:162, ballY:100 };
    for (const id of [38,39]) {
        const paddle = new Paddle(level), ball = new Ball(level);
        const source = new Stone(id, 3, 2), destination = new Stone(id, 7, 5);
        const stones = [source, destination];
        if (id === 38) ball.magnet = source;
        ball.vy = -4;
        ball.Step(paddle, 0, 0, stones);
        if (id === 38) {
            assert.equal(ball.magnet, destination);
            assert.equal(source.active, false);
        } else {
            assert.equal(source.active, true);
            assert.equal(destination.active, false);
            assert.ok(Math.abs(ball.x - destination.x - 19) < 2);
        }
    }
});

test("The classic paddle reflects at a stone even with a large mouse movement", () => {
    const level = { ice:16, gravity:10, ballX:400, ballY:300 };
    const ball = new Ball(level), paddle = new Paddle(level);
    Object.assign(paddle, { x:180, y:230 });
    const stone = { x:160, y:170, active:true, spec:{} };
    assert.equal(ball.Step(paddle, 0, -180, [stone]), true);
    assert.equal(paddle.y, 200);
    assert.ok(paddle.vy > 0);
    assert.equal(ball.score, 0);
    ball.Step(paddle, 0, 0, [stone]);
    assert.ok(paddle.y > 200);
});

test("Arrow stones kick once on the next step, including permanent arrows", () => {
    for (const [removable, fixed, x, y] of [
        ["UPS","FUS",0,-1], ["DOS","FDS",0,1], ["LES","FLS",-1,0],
        ["RIS","FRS",1,0], ["LUS","FAS",-1,-1], ["RUS","FBS",1,-1]
    ]) {
        for (const id of [removable, fixed]) {
            const arrow = new Stone(STONE_TYPES[id].ordinal, 5, 4);
            const level = { ice:16, gravity:10, stickX:500, stickY:310,
                ballX:arrow.x + (x < 0 ? -8 : x > 0 ? 45 : 15),
                ballY:arrow.y + (x ? 10 : y < 0 ? -8 : 29) };
            const paddle = new Paddle(level), ball = new Ball(level);
            const stones = [arrow, new Stone(STONE_TYPES.DOS.ordinal, 12, 3)];
            ball.vx = -x * 6;
            ball.vy = x ? 0 : -y * 6;
            ball.Step(paddle, 0, 0, stones);
            assert.equal(arrow.active, id === fixed, id);
            assert.equal(ball.score, STONE_TYPES[id].points, id);
            ball.Step(paddle, 0, 0, stones);
            assert.equal(ball.vx, x * 750000 / 65536, id);
            assert.equal(ball.vy, y * 750000 / 65536, id);
            ball.vx = ball.vy = 0;
            ball.Step(paddle, 0, 0, stones);
            assert.equal(ball.vx, 0, id);
            assert.equal(ball.vy, 0, id);
        }
    }
});

test("Arrow hits in the original level 33 layout accelerate the moving ball", () => {
    const data = readFileSync(new URL("./docs/STONES.BOL", import.meta.url));
    const level = ReadLevel(new DataView(data.buffer, data.byteOffset, data.length), 33);
    for (const [column, row, xDirection, yDirection] of [[6,2,0,1], [6,5,1,-1], [9,5,-1,-1]]) {
        const stones = level.cells.map(c => new Stone(c.ordinal, c.x, c.y));
        const arrow = stones[level.cells.findIndex(c => c.x === column && c.y === row)];
        const ball = new Ball(level), paddle = new Paddle(level);
        ball.x = arrow.x + 18;
        ball.y = arrow.y + (yDirection > 0 ? -8 : 29);
        ball.vy = yDirection * 3;
        ball.Step(paddle, 0, 0, stones);
        assert.equal(arrow.active, false);
        const before = { x:ball.x, y:ball.y };
        ball.Step(paddle, 0, 0, stones);
        assert.equal(ball.vx, xDirection * 750000 / 65536);
        assert.equal(ball.vy, yDirection * 750000 / 65536);
        assert.ok(Math.abs(ball.y - before.y) > 11);
        assert.equal(Math.sign(ball.x - before.x), xDirection);
    }
});
