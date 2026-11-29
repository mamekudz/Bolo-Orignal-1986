import test from "node:test";
import assert from "node:assert/strict";
import { Ball, Paddle } from "./docs/classic.mjs";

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
