import test from "node:test";
import assert from "node:assert/strict";
import {AtariRandom} from "./docs/classic.mjs";
import {ReadReplay,Recording,Playback} from "./docs/replay.mjs";

test("Classic preserves fractional movement, menu RNG state and level changes",()=>{
    const rng=new AtariRandom(42), record=new Recording(rng);
    const expected=[];
    for (let t=0;t<120;t++) {
        if (t===30) {
            for(let i=0;i<115;i++) rng.next();
            record.resume=true;
        }
        record.Tick(rng,t===60 ? 0 : null,t===90);
        record.Move(t===10 ? 1/3 : 0,t===75 ? -5.125 : 0);
        expected.push(rng.next());
    }
    const data=ReadReplay(JSON.stringify(record.data));
    assert.equal(data.moves.length,2);
    assert.equal(data.assisted,true);
    for(let i=0;i<2;i++) {
        const player=new Playback(data), random=new AtariRandom();
        random.words=data.seed.slice();
        for(let t=0;t<120;t++) {
            assert.equal(player.Next(random),t===60 ? 0 : null);
            assert.equal(player.input?.[1]??0,t===10 ? 1/3 : 0);
            assert.equal(player.input?.[2]??0,t===75 ? -5.125 : 0);
            assert.equal(random.next(),expected[t]);
        }
        assert.ok(player.ended);
    }
});

test("Classic rejects incompatible, oversized and unordered input streams",()=>{
    const record=new Recording(new AtariRandom());
    record.Tick(new AtariRandom(),null,false);
    for (const patch of [
        {format:"other"}, {seed:[]}, {ticks:0}, {ticks:400001}, {assisted:"true"},
        {moves:[[0,1,1],[0,2,2]]}, {moves:[[1,0,1]]}, {moves:[[0,0,null]]},
        {moves:[[0,2e10,0]]}, {resumes:[[0,[1]]]}, {jumps:[[0,51]]},
        {ticks:2,jumps:[[1,2],[0,3]]}
    ]) assert.throws(()=>ReadReplay(JSON.stringify({...record.data,...patch})));
    assert.throws(()=>ReadReplay("{"));
});
