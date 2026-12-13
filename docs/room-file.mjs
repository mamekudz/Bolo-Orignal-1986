import { ReadLevel } from "./classic.mjs?v=fc336c6b7899";

// BOLO.M stores the 100 matrices first, then the 100 start records.
// Only the middle word of the three FutureStone fields is unused in the ASH files.
function indexOfRoom(n) {
    if (!Number.isInteger(n) || n < 0 || n >= 100) throw new RangeError("Room");
    return n;
}

export class RoomFile {
    constructor(data) {
        if (data.byteLength !== 38604) throw new RangeError("STONES.BOL");
        this.bytes = new Uint8Array(data.buffer, data.byteOffset, data.byteLength).slice();
        this.view = new DataView(this.bytes.buffer);
        for (let n = 0; n < 100; n++) {
            const room = this.read(n);
            if (![10,11,12,13,37].includes(room.gravity) || ![16,17,18,19].includes(room.ice) ||
                room.cells.some(cell => cell.ordinal > 46) ||
                [room.ballX, room.stickX].some(x => x < 0 || x >= 640) ||
                [room.ballY, room.stickY].some(y => y < 0 || y >= 400)) {
                throw new RangeError("STONES.BOL #" + n);
            }
        }
    }

    read(n) { return ReadLevel(this.view, n); }

    // BOLOWERK.PRG TEXT $4D22 and ABOLO.PRG $2C22. The inner loop clears
    // D1 on each pass. Rotate after adding each individual column-major word.
    checksum(n) {
        const start = 4 + indexOfRoom(n) * 360;
        const p = 36004 + n * 26;
        let value = 0;
        for (let i = start; i < start + 360; i += 2) {
            value = (value + this.view.getUint16(i)) >>> 0;
            value = (value >>> 1) | (value << 31);
        }
        for (const offset of [16, 18]) {
            value = (((value << 1) | (value >>> 31)) + this.view.getUint16(p + offset)) >>> 0;
        }
        for (const offset of [8, 12, 0, 4]) value = (value + this.view.getUint32(p + offset)) >>> 0;
        return value;
    }

    // Repair older browser exports as well. Keep the editing snapshot intact for undo.
    serialize() {
        const bytes = this.bytes.slice();
        const out = new DataView(bytes.buffer);
        for (let n = 0; n < 100; n++) {
            const p = 36004 + 26 * n;
            const value = this.checksum(n);
            out.setUint16(p + 20, value & 65535);
            out.setUint16(p + 24, value >>> 16);
        }
        return bytes;
    }

    stone(n, x, y, id) {
        if (![x,y,id].every(Number.isInteger) || x < 0 || x >= 15 || y < 0 || y >= 12 ||
            id < 0 || id > 46) throw new RangeError("Stone");
        this.view.setUint16(4 + indexOfRoom(n) * 360 + 24 * x + 2 * y, id);
    }

    position(n, stick, x, y) {
        const p = 36004 + indexOfRoom(n) * 26 + (stick ? 0 : 8);
        if (!Number.isInteger(x) || !Number.isInteger(y)) throw new RangeError("Position");
        this.view.setInt32(p, Math.max(stick ? 41 : 8, Math.min(stick ? 598 : 632, x)) * 65536);
        this.view.setInt32(p+4, Math.max(stick ? 17 : 14, Math.min(stick ? 352 : 354, y)) * 65536);
    }

    physics(n, gravity, ice) {
        if (![10,11,12,13,37].includes(gravity) || ![16,17,18,19].includes(ice)) throw new RangeError("Physics");
        const p = 36004 + 26 * indexOfRoom(n);
        this.view.setUint16(p+16, gravity);
        this.view.setUint16(p+18, ice);
    }

    clear(n) {
        const p = 4 + 360 * indexOfRoom(n);
        this.bytes.fill(0, p, p+360);
    }

    transfer(from, to, swap) {
        indexOfRoom(from);
        indexOfRoom(to);
        for (const [base,size] of [[4,360],[36004,26]]) {
            const a = base + size * from, b = base + size * to;
            const saved = swap && this.bytes.slice(b,b+size);
            this.bytes.copyWithin(b,a,a+size);
            if (swap) this.bytes.set(saved,a);
        }
    }
}
