import test from "node:test";
import assert from "node:assert/strict";
import { Stone, STONE_TYPES } from "./docs/stones.mjs";
import { readFileSync } from "node:fs";
import { AtariRandom, Ball, BallReserve, CreateFinalRoom, DisplayLevel, GameRoom, Paddle, PhaseOffset, PrepareHazards, ReadLevel } from "./docs/classic.mjs";

test("ASH random bit order and inclusive signed ranges", () => {
    const rng = new AtariRandom();
    assert.deepEqual(Array.from({length:10}, () => rng.next()),
        [0x2e84,0x21f2,0x9d73,0xb9e8,0x35ac,0x9812,0x3a77,0xb707,0x03ff,0x56db]);
    const signed = new AtariRandom();
    assert.equal(signed.integer(-3000,3000), (0x2e84 % 6001) - 3000);
    assert.equal(signed.integer(1,1), 1);
    assert.equal(signed.integer(0,47), 3);
});

test("50 countdown stages cover all 100 slots on each disk, then the separate ghost", () => {
    for (const name of ["STONES","WORKSHOP"]) {
        const bytes = readFileSync(new URL("./docs/" + name + ".BOL",import.meta.url));
        const data = new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
        for (let slot = 0; slot < 100; slot++) {
            const stage = slot >> 1;
            const random = { integer: () => slot % 2 ? 2 : 1 };
            const room = GameRoom(data,stage,random);
            assert.equal(room.slot,slot);
            assert.deepEqual(room.cells,ReadLevel(data,slot).cells);
            assert.equal(DisplayLevel(stage,false),50-stage);
            assert.equal(DisplayLevel(slot,true),slot);
        }
        assert.equal(GameRoom(data,50,new AtariRandom()).cells.length,185);
        assert.equal(DisplayLevel(50,false),0);
        assert.throws(() => GameRoom(data,51,new AtariRandom()),RangeError);
    }
});

test("Phase factors truncate toward zero and retain the full endpoint", () => {
    for (const sign of [-1,1]) {
        const speed = sign * 65537 / 65536;
        assert.deepEqual([1,2,3].map(i => PhaseOffset(speed,i)*65536),
            [21845*sign,43690*sign,65537*sign]);
    }
});

test("Repeated reflections queue a signed release impulse, a gap resets the counter", () => {
    const ball = new Ball({ballX:120,ballY:120},{integer:(min,max) => min});
    for (const hit of [true,true,false,true,true]) ball.recordReflection(hit);
    assert.equal(ball.arrowImpulseX,0);
    ball.recordReflection(true);
    assert.equal(ball.arrowImpulseX,-1000000/65536);
    assert.equal(ball.arrowImpulseY,-1000000/65536);
});

test("Joker rejects excluded IDs and debris velocities are assigned before contact", () => {
    const ids = [0,47,37,4];
    const joker = new Stone(15,0,0);
    joker.Change(1,{integer:() => ids.shift()});
    assert.equal(joker.spec.ordinal,4);
    const stone = new Stone(35,0,0), random = new AtariRandom();
    PrepareHazards([stone],random);
    const state = random.words.slice();
    const ball = new Ball({ballX:200,ballY:300},random);
    ball.applyBallEffect(stone,[stone],null);
    assert.equal(ball.hazards.length,3);
    assert.deepEqual(random.words,state);
});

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

test("A normal ball consumes the destination tunnel and a magnet passes on its field", () => {
    const level = { stickX:400, stickY:320, ice:16, gravity:10, ballX:162, ballY:100 };
    for (const id of [38,39]) {
        const paddle = new Paddle(level), ball = new Ball(level, { integer: (min, max) => max });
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

test("The active ball leaves the reserve until a room is completed", () => {
    const reserve = new BallReserve();
    assert.equal(reserve.count, 5);
    assert.ok(reserve.launch());
    assert.equal(reserve.count, 4);
    reserve.credit();
    assert.equal(reserve.count, 5);
    for (let i = 0; i < 5; i++) assert.ok(reserve.launch());
    assert.equal(reserve.count, 0);
    assert.equal(reserve.launch(), false);
    reserve.credit(100);
    assert.equal(reserve.count, 99);
});

test("A surviving magnet keeps its field when the ball is replaced", () => {
    const ball = new Ball({ballX:320, ballY:300});
    const magnets = [0, 1].map(() => ({active:true, spec:{ordinal:38}}));
    ball.resumeField(magnets, magnets[1]);
    assert.equal(ball.magnet, magnets[1]);
    magnets[1].active = false;
    ball.resumeField(magnets, magnets[1]);
    assert.equal(ball.magnet, magnets[0]);
});

test("ASH room 50 uses the separate figure table and its own start positions", () => {
    const room = CreateFinalRoom();
    assert.equal(room.cells.length, 185);
    assert.deepEqual([room.stickX,room.stickY,room.ballX,room.ballY,room.gravity,room.ice], [320,340,320,300,13,16]);
    assert.ok(room.cells.some(p => p.x === 240 && p.y === 50 && p.shape === 73));
    assert.deepEqual([...new Set(room.cells.map(p => p.shape))].sort(), [70,71,72,73]);
    const ball = new Ball(room), paddle = new Paddle(room);
    ball.score = 4900;
    const piece = room.cells.find(p => p.x === 240 && p.y === 50);
    ball.x = piece.x;
    ball.y = piece.top - 8;
    ball.vy = 6;
    assert.ok(ball.Step(paddle, 0, 0, room.cells));
    assert.equal(piece.active, false);
    assert.equal(ball.score, 5000);
    assert.equal(ball.extraLives, 1);
    assert.equal(ball.vy, -(6 + 0.5) / 2);
    assert.equal(paddle.gravityType, 37);
    assert.equal(ball.hazards.length, 1);
    assert.equal(ball.levelStep, 0);
    const retry = new Ball(room);
    assert.equal(retry.hazards.length, 0);
    assert.equal(room.cells.filter(p => p.active).length, 184);
    assert.equal(CreateFinalRoom().cells.filter(p => p.active).length, 185);
});

test("The final fragment completes the room and a detached fragment can destroy the paddle", () => {
    const room = CreateFinalRoom(), paddle = new Paddle(room), ball = new Ball(room);
    const piece = room.cells[0];
    ball.hitGhost(piece, [piece], paddle);
    assert.equal(ball.levelStep, 1);
    const retry = new Ball(room);
    retry.hazards.push({ghost:true, x:320, y:340, vx:0, vy:0, frame:0, shape:70});
    assert.equal(retry.Step(new Paddle(room), 0, 0, []), false);
    assert.equal(retry.hazards.length, 0);
});

test("Pressing the ball against a rail keeps it on the same side and repeats both sounds", () => {
    for (const radius of [6,13,23]) {
        for (const [nx,ny] of [[0,-1],[-1,0],[1,0]]) {
            for (const force of [4,12,120]) {
                const cx = 320 + nx * (317-radius), cy = ny ? 9+radius : 200;
                const shift = radius === 6 ? 0 : 1;
                const gap = radius + (ny ? 9 : 33);
                const level = { ice:16, gravity:10, ballX:cx+shift, ballY:cy+shift,
                    stickX:cx-nx*(gap+1), stickY:cy-ny*(gap+1) };
                const paddle = new Paddle(level), ball = new Ball(level);
                ball.pendingBall = [6,13,23].indexOf(radius);
                ball.updateBallSize([],paddle);
                assert.equal(ball.radius, radius);
                const events = [];
                for (let frame=0; frame<25; frame++) {
                    assert.ok(ball.Step(paddle,force*nx,force*ny,[],(slot,name)=>events.push([slot,name])));
                    assert.ok((ball.x-shift-paddle.x)*nx + (ball.y-shift-paddle.y)*ny >= gap);
                    assert.ok(ball.y-shift >= 8+radius && ball.x-shift >= 2+radius && ball.x-shift <= 638-radius);
                }
                // Low pressure on the heaviest ball can stay below both audio thresholds.
                if (force >= 12) {
                    for (const [channel,effect] of [[1,"BallCushion"],[2,"BallStickColl"]])
                        assert.ok(events.filter(([slot,name])=>slot===channel && name.endsWith(effect)).length>2, effect);
                }
                ball.Step(paddle,-nx*180,-ny*180,[]);
                assert.ok((ball.x-shift-paddle.x)*nx + (ball.y-shift-paddle.y)*ny > gap);
            }
        }
    }
});

test("ASH collision speed thresholds select silence, soft or loud on each channel", () => {
    for (const [speed, wall, stick] of [[1,null,null],[2,"Soft",null],[3,"Soft","Soft"],
        [4,"Loud","Soft"],[5,"Loud","Soft"],[6,"Loud","Loud"]]) {
        for (const rail of [true,false]) {
            const level = { ice:16, gravity:10, ballX:320, ballY:rail?14:100, stickX:320, stickY:rail?300:115 };
            const ball = new Ball(level), sounds = [];
            ball.vy = rail ? -speed : speed;
            ball.Step(new Paddle(level),0,0,[],(slot,name)=>sounds.push([slot,name]));
            const volume = rail ? wall : stick;
            assert.deepEqual(sounds, volume ? [[rail?1:2, volume+(rail?"BallCushion":"BallStickColl")]] : []);
        }
    }
});

test("A fast paddle hitting any rail gives the ball a delayed impulse, even at a distance", () => {
    for (const [x,y,dx,dy] of [[320,17,0,-1],[320,352,0,1],[41,200,-1,0],[598,200,1,0],[598,17,1,-1]]) {
        const level = { ice:16, gravity:10, ballX:220, ballY:130, stickX:x, stickY:y };
        for (const speed of [10,11]) {
            const paddle = new Paddle(level), ball = new Ball(level);
            paddle.vx = 2*speed*dx;
            paddle.vy = 2*speed*dy;
            const stars = [];
            ball.Step(paddle,0,0,[],null,(x,y)=>stars.push([x,y]));
            assert.equal(ball.vx,0);
            assert.equal(ball.vy,0);
            assert.equal(stars.length, Math.abs(dx)+Math.abs(dy));
            ball.Step(paddle,0,0,[]);
            assert.equal(ball.vx,speed>10 ? dx*10000/65536 : 0);
            assert.equal(ball.vy,speed>10 ? dy*10000/65536 : 0);
        }
    }
});

test("The ball grazes the empty part of a brick corner, then contacts the rounded boundary", () => {
    const level = { ice:16, gravity:10, ballX:93, ballY:95, stickX:300, stickY:300 };
    const paddle = new Paddle(level), ball = new Ball(level);
    const brick = {active:true,x:100,y:100,spec:{ordinal:5}};
    const sparks = [];
    ball.vx = 3;
    const step = () => ball.Step(paddle,0,0,[brick],null,(x,y)=>sparks.push([x,y]));
    step();
    assert.equal(ball.x,96);
    assert.equal(sparks.length,0);
    step();
    assert.equal(sparks.length,1);
    assert.equal(ball.vx,-3);
    assert.ok((ball.x-100)**2+(ball.y-100)**2 >= 36);
});

test("Ball growth waits for clearance and the bottom loss boundary follows the new disk", () => {
    for (const [type,radius,shift] of [[0,6,0],[1,13,1],[2,23,1]]) {
        const level = { ice:16, gravity:10, ballX:250, ballY:20, stickX:320, stickY:300 };
        const paddle = new Paddle(level), ball = new Ball(level);
        ball.pendingBall = type;
        ball.y = 8+radius+shift-1;
        ball.updateBallSize([],paddle);
        assert.equal(ball.pendingBall,type);
        ball.y++;
        ball.updateBallSize([],paddle);
        assert.equal(ball.radius,radius);
        assert.equal(ball.pendingBall,null);
        ball.y = 408-radius+shift;
        assert.ok(ball.Step(paddle,0,0,[]));
        ball.vy = 4;
        assert.equal(ball.Step(paddle,0,0,[]),false);
    }
});

test("Detached MEGA-GHOST pieces accelerate before moving and fall back from above the screen", () => {
    const room = CreateFinalRoom(), ball = new Ball(room), paddle = new Paddle(room);
    const piece = room.cells[0];
    piece.velocity = [0,-5];
    ball.hitGhost(piece,room.cells,paddle);
    const fragment = ball.hazards[0];
    fragment.y = 14;
    ball.advanceHazards(paddle);
    assert.equal(fragment.y,9.5);
    assert.equal(fragment.shape,70);
    for (let frame=1; frame<20; frame++) ball.advanceHazards(paddle);
    assert.equal(ball.hazards.length,1);
    assert.equal(fragment.y,19);
    Object.assign(fragment,{x:1,y:40});
    ball.advanceHazards(paddle);
    assert.equal(ball.hazards.length,0);
});

test("The rotor reverses velocity outside the rail and keeps its overshoot", () => {
    const room = CreateFinalRoom(), ball = new Ball(room), paddle = new Paddle(room);
    const rotor = {rotor:true,x:16,y:170,vx:-4,vy:0,frame:0,shape:53};
    ball.hazards.push(rotor);
    ball.advanceHazards(paddle);
    assert.deepEqual([rotor.x,rotor.vx,rotor.shape],[12,4,53]);
    ball.advanceHazards(paddle);
    assert.deepEqual([rotor.x,rotor.vx,rotor.shape],[16,4,54]);
});

test("Magnet selection discards a repeat draw before removing the old magnet", () => {
    const magnets = [0,1,2].map(n=>({active:true,spec:{ordinal:38},x:n*40,y:20}));
    const choices = [1,1,2];
    const ball = new Ball({ballX:300,ballY:320},{integer(min,max){
        assert.deepEqual([min,max],[0,2]);
        return choices.shift();
    }});
    ball.selectMagnet(magnets,magnets[1]);
    assert.equal(ball.magnet,magnets[2]);
    assert.equal(choices.length,0);
    ball.selectMagnet([magnets[2]],magnets[2]);
    assert.equal(ball.magnet,null);
});
