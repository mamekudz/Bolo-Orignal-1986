import test from "node:test";
import assert from "node:assert/strict";
import { Stone, STONE_TYPES } from "./docs/stones.mjs";
import { readFileSync } from "node:fs";
import { Ball, Paddle, ReadLevel } from "./docs/classic.mjs";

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
