import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { createServer } from "node:http";
import { pathToFileURL } from "node:url";

export const scorePath = "/bolo-1986/highscores";
const maxRows = 9;
const origins = ["https://mamekudz.github.io", "https://microgulp.dev"];

export function scoreHandler(directory, seedFile, allowedOrigins = origins, options = {}) {
    const file = join(directory, "highscores.json");
    let queue = Promise.resolve();

    async function update(entry) {
        let rows;
        let changed = false;
        try {
            rows = JSON.parse(await readFile(file, "utf8"));
        } catch (error) {
            if (error.code !== "ENOENT") throw error;
            rows = [];
        }
        // Older releases stored Atari seed rows without IDs. Player submissions always have UUIDs.
        if (!rows.length || rows.some(row => !row.id)) {
            changed = rows.length > 0;
            rows = rows.filter(row => row.id);
            if (options.seed) {
                rows.push(...options.seed.map(([name,score],i)=>({id:'seed-'+i,name,score})));
            } else {
                const seed = await readFile(seedFile);
                for (let pos = 4; pos + 16 <= seed.length; pos += 16) {
                    rows.push({ id:"seed-" + pos, name:seed.toString("latin1", pos + 1, pos + 1 + Math.min(11, seed[pos])),
                        score:seed.readUInt32BE(pos + 12) });
                }
            }
        }
        if (entry && !rows.some(row => row.id === entry.id)) {
            rows.push(entry);
            changed = true;
        }
        if (changed) {
            rows.sort((a, b) => b.score - a.score);
            rows = rows.slice(0, options.limit ?? maxRows);
            await mkdir(directory, { recursive:true });
            await writeFile(file + ".tmp", JSON.stringify(rows), { mode:0o600 });
            await rename(file + ".tmp", file);
        }
        return rows.map(row => [row.name, row.score]);
    }

    return async function handle(req, res) {
        const origin = req.headers.origin;
        const reply = (code, data) => res.writeHead(code, {
            "Content-Type":"application/json", "Cache-Control":"no-store", "Vary":"Origin",
            ...(allowedOrigins.includes(origin) ? { "Access-Control-Allow-Origin":origin } : {}),
            "Access-Control-Allow-Methods":"GET, POST, OPTIONS", "Access-Control-Allow-Headers":"Content-Type"
        }).end(data === undefined ? undefined : JSON.stringify(data));
        if (req.url !== (options.path ?? scorePath)) return reply(404);
        if (origin && !allowedOrigins.includes(origin)) return reply(403);
        if (req.method === "OPTIONS") return reply(204);
        if (!["GET", "POST"].includes(req.method)) return reply(405);
        let entry;
        if (req.method === "POST") {
            if (!allowedOrigins.includes(origin)) return reply(403);
            if (req.headers["content-type"]?.split(";")[0] !== "application/json") return reply(415);
            let size = 0;
            const chunks = [];
            try {
                for await (const chunk of req) {
                    size += chunk.length;
                    if (size > 1024) return reply(413);
                    chunks.push(chunk);
                }
                const {name, score, id} = JSON.parse(Buffer.concat(chunks).toString());
                if (typeof name !== "string" || !(options.namePattern ?? /^[a-zA-Z0-9 ._-]{1,11}$/).test(name) || !name.trim() ||
                    !Number.isSafeInteger(score) || score < 1 || score > 0xffffffff ||
                    typeof id !== "string" || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)) return reply(400);
                entry = { id, name:name.trim(), score };
            } catch { return reply(400); }
        }
        const request = queue.then(() => update(entry));
        queue = request.catch(() => {});
        try { reply(200, await request); } catch { reply(500); }
    };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const handle = scoreHandler(process.env.STATE_DIRECTORY, process.argv[2]);
    const { levelSetHandler, setsPath } = await import("./levelsets.mjs");
    const { RoomFile } = await import("./docs/room-file.mjs");
    const sets = levelSetHandler(process.env.STATE_DIRECTORY, RoomFile);
    createServer((req,res) => (req.url.startsWith(setsPath) ? sets : handle)(req,res)).listen(18768, "127.0.0.1");
}
