import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { once } from "node:events";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { scoreHandler, scorePath } from "./highscores.mjs";

test("the shared nine scores survive retries, concurrent writes and a restart", async () => {
    const directory = await mkdtemp(join(tmpdir(), "bolo-score-test-"));
    const origin = "https://mamekudz.github.io";
    const seed = new URL("./docs/BOLO.HSC", import.meta.url);
    let server, url;
    async function start() {
        server = createServer(scoreHandler(directory, seed));
        server.listen(0, "127.0.0.1");
        await once(server, "listening");
        url = "http://127.0.0.1:" + server.address().port + scorePath;
    }
    function stop() {
        server.closeAllConnections();
        return new Promise(resolve => server.close(resolve));
    }
    function submit(entry, from = origin) {
        return fetch(url, {method:"POST", headers:{Origin:from, "Content-Type":"application/json"},
            body:JSON.stringify(entry)});
    }
    try {
        await start();
        assert.deepEqual(await (await fetch(url)).json(), [["Meinolf", 5000]]);
        await writeFile(join(directory, "highscores.json"), JSON.stringify([
            { name:"old seed", score:60670 }, { id:randomUUID(), name:"Player", score:6500 }
        ]));
        assert.deepEqual(await (await fetch(url)).json(), [["Player", 6500], ["Meinolf", 5000]]);
        const entries = Array.from({length:10}, (_, i) => ({id:randomUUID(), name:"Test"+i, score:100000+i}));
        assert.equal((await submit(entries[0], "https://example.org")).status, 403);
        assert.equal((await submit({...entries[0], score:-1})).status, 400);
        const preflight = await fetch(url, {method:"OPTIONS", headers:{Origin:origin}});
        assert.equal(preflight.headers.get("access-control-allow-origin"), origin);
        const results = await Promise.all(entries.map(entry => submit(entry)));
        assert.ok(results.every(r => r.ok));
        const retry = await (await submit(entries[9])).json();
        assert.deepEqual(retry, entries.slice(1).reverse().map(e => [e.name, e.score]));
        await stop();
        await start();
        assert.deepEqual(await (await fetch(url)).json(), retry);
    } finally {
        if (server?.listening) await stop();
        await rm(directory, {recursive:true, force:true});
    }
});
