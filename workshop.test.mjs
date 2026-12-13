import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { RoomFile } from "./docs/room-file.mjs";
import { AtariRandom, Ball, Paddle, PrepareHazards } from "./docs/classic.mjs";
import { Stone } from "./docs/stones.mjs";

const load = name => readFileSync(new URL("./docs/" + name + ".BOL", import.meta.url));
const sha = bytes => createHash("sha256").update(bytes).digest("hex");

test("Both historical disks round-trip and all 200 room layouts can be initialized", () => {
    const layouts = new Set();
    for (const [name, digest] of [
        ["WORKSHOP","b317c818404267b9ebb2b7f0d84c98178d810c29e083992120656df7f9a0eec9"],
        ["STONES","56865aa5a27d7544e241f88e6d4458eadee65c04c020f9411e749f1c0eb1e663"]
    ]) {
        const input = load(name);
        const file = new RoomFile(input);
        for (let n = 0; n < 100; n++) {
            const level = file.read(n);
            layouts.add(JSON.stringify(level.cells));
            const stones = level.cells.map(c => new Stone(c.ordinal,c.x,c.y));
            const paddle = new Paddle(level), ball = new Ball(level);
            ball.selectMagnet(stones);
            ball.Step(paddle,0,0,stones);
            assert.ok([ball.x,ball.y,paddle.x,paddle.y].every(Number.isFinite));
            file.clear(n);
            for (const cell of level.cells) file.stone(n,cell.x,cell.y,cell.ordinal);
            file.physics(n,level.gravity,level.ice);
        }
        assert.equal(sha(file.serialize()),digest);
        assert.equal(sha(input),digest);
    }
    assert.equal(layouts.size,200);
});

test("Copy and swap include fractional positions and the entire room record", () => {
    const file = new RoomFile(load("WORKSHOP"));
    file.view.setUint16(36006, 0x1234);
    const before = file.bytes.slice();
    const record = n => file.bytes.slice(36004+26*n,36030+26*n);
    const first = record(0);
    file.transfer(0,99,true);
    assert.deepEqual(record(99),first);
    file.transfer(0,99,true);
    assert.deepEqual(file.bytes,before);
    file.transfer(0,50,false);
    assert.deepEqual(record(50),first);
    assert.deepEqual(file.read(50),file.read(0));
    assert.deepEqual(record(0),first);
});

test("Edits use column-major big-endian cells and independent start vectors", () => {
    const original = load("STONES");
    const file = new RoomFile(original);
    file.stone(99,14,11,46);
    assert.equal(file.view.getUint16(36002),46);
    file.position(99,true,180,260);
    file.position(99,false,92,48);
    file.physics(99,37,19);
    const room = new RoomFile(file.serialize()).read(99);
    assert.deepEqual([room.stickX,room.stickY,room.ballX,room.ballY,room.gravity,room.ice],[180,260,92,48,37,19]);
    assert.deepEqual(file.serialize().slice(-4,-2),new Uint8Array(original.subarray(-4,-2)));
    assert.notEqual(original.readUInt16BE(36002),46);
});

test("An edited grid updates the split ASH checksum and preserves the middle word", () => {
    const file = new RoomFile(load("STONES"));
    assert.equal(file.checksum(0),0x0c78809c);
    file.view.setUint16(36026,0x1234);
    file.stone(0,0,0,46);
    const output = Buffer.from(file.serialize());
    assert.equal(output.subarray(36024,36030).toString("hex"),"009c12340c84");
    assert.deepEqual(output.subarray(36030),load("STONES").subarray(36030));
    assert.equal(file.view.getUint16(36028),0x0c78);
    assert.equal(new RoomFile(output).checksum(0),0x0c84009c);
});

test("Invalid files, end markers, and out-of-range edits are rejected", () => {
    const bytes = load("STONES");
    assert.throws(() => new RoomFile(bytes.subarray(1)),RangeError);
    const file = new RoomFile(bytes);
    assert.throws(() => file.stone(0,15,0,1),RangeError);
    assert.throws(() => file.transfer(0,100,true),RangeError);
    assert.throws(() => file.physics(0,9,16),RangeError);
    bytes.writeUInt16BE(47,4);
    assert.throws(() => new RoomFile(bytes),RangeError);
});

test("Ball and paddle remain separated during scripted play on both disks", () => {
    for (const disk of ["STONES","WORKSHOP"]) {
        const file = new RoomFile(load(disk));
        for (let n=0; n<100; n++) {
            const level = file.read(n), random = new AtariRandom();
            const paddle = new Paddle(level,random), ball = new Ball(level,random);
            const stones = level.cells.map(c=>new Stone(c.ordinal,c.x,c.y));
            PrepareHazards(stones,random);
            ball.resumeField(stones);
            for (let frame=0; frame<400; frame++) {
                const dx = frame%90 === 0 ? 0 : Math.round(20*Math.sin(frame*0.18+n));
                const dy = frame<14 ? -14 : Math.round(14*Math.cos(frame*0.13+n));
                const alive = ball.Step(paddle,dx,dy,stones);
                const where = disk + " #" + n + " frame " + frame;
                assert.ok([ball.x,ball.y,ball.vx,ball.vy,paddle.x,paddle.y,paddle.vx,paddle.vy].every(Number.isFinite),where);
                if (!alive || ball.levelStep || ball.quit) break;
                const x = Math.max(0,Math.abs(ball.x+ball.offset-paddle.x)-33);
                const y = Math.max(0,Math.abs(ball.y+ball.offset-paddle.y+1)-8);
                assert.ok(x*x+y*y >= ball.radius*ball.radius-0.0001,where);
            }
        }
    }
});
