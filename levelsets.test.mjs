import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { RoomFile } from "./docs/room-file.mjs";
import { levelSetHandler, setsPath } from "./levelsets.mjs";

test("Public sets persist separately, reject invalid uploads and deduplicate concurrent posts", async t => {
    const dir = await mkdtemp(join(tmpdir(),"bolo-sets-"));
    const origin = "http://localhost";
    const handler = () => levelSetHandler(dir, RoomFile, [origin]);
    let serve = handler();
    const server = createServer((req,res) => serve(req,res));
    await new Promise(resolve => server.listen(0,"127.0.0.1",resolve));
    t.after(async () => {
        server.close();
        await rm(dir,{recursive:true,force:true});
    });
    const url = "http://127.0.0.1:" + server.address().port + setsPath;
    const disk = await readFile(new URL("./docs/WORKSHOP.BOL",import.meta.url));
    const file = new RoomFile(new DataView(disk.buffer,disk.byteOffset,disk.length));
    file.clear(2);
    file.stone(2,5,4,1);
    const bytes = Buffer.from(file.serialize());
    const post = (data=bytes, title="Über den Wolken", from=origin) => fetch(url,{
        method:"POST", headers:{origin:from,"Content-Type":"application/json"},
        body:JSON.stringify({title,data:data.toString("base64")})
    });
    assert.deepEqual(await (await fetch(url)).json(),[]);
    assert.equal((await post(bytes,"Test","https://invalid.example")).status,403);
    assert.equal((await post(bytes,"<img>")).status,400);
    assert.equal((await post(bytes.subarray(1))).status,400);
    const corrupt = Buffer.from(bytes);
    corrupt[36004+20] ^= 1;
    assert.equal((await post(corrupt)).status,400);
    assert.equal((await post(Buffer.alloc(54000))).status,413);
    assert.deepEqual((await Promise.all([post(),post()])).map(r=>r.status).sort(),[201,409]);
    serve = handler();
    const rows = await (await fetch(url)).json();
    assert.equal(rows.length,1);
    assert.equal(rows[0].title,"Über den Wolken");
    const result = await fetch(url+"/"+rows[0].id);
    assert.deepEqual(Buffer.from(await result.arrayBuffer()),bytes);
    assert.equal((await fetch(url+"/bad")).status,404);
});
