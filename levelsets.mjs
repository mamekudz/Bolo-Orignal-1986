import { createHash } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";

export const setsPath = "/bolo-1986/levelsets";
export function levelSetHandler(directory, RoomFile, origins = ["https://mamekudz.github.io", "https://microgulp.dev"]) {
    const folder = join(directory, "levelsets");
    const index = join(folder, "index.json");
    const path = id => join(folder, id + ".bol");
    let queue = Promise.resolve();
    const recent = new Map();

    async function list() {
        try { return JSON.parse(await readFile(index, "utf8")); }
        catch (error) { if (error.code === "ENOENT") return []; throw error; }
    }

    async function publish(title, bytes, client) {
        const id = createHash("sha256").update(bytes).digest("hex");
        const rows = await list();
        const match = rows.find(row => row.id === id);
        if (match) return [409, match];
        if (rows.length >= 1000) return [507];
        const now = Date.now();
        for (const [key, record] of recent) if (now >= record.until) recent.delete(key);
        const record = recent.get(client) ?? { count:0, until:now + 60000 };
        if (record.count >= 5) return [429];
        record.count++;
        recent.set(client, record);
        const row = { id, title, created:new Date(now).toISOString() };
        await mkdir(folder, { recursive:true });
        await writeFile(path(id), bytes, { mode:0o600 });
        await writeFile(index + ".tmp", JSON.stringify([row, ...rows]), { mode:0o600 });
        await rename(index + ".tmp", index);
        return [201, row];
    }

    return async (req, res) => {
        const origin = req.headers.origin;
        const headers = { "Cache-Control":"no-store", "Vary":"Origin",
            "Access-Control-Allow-Methods":"GET, POST, OPTIONS", "Access-Control-Allow-Headers":"Content-Type" };
        if (origins.includes(origin)) headers["Access-Control-Allow-Origin"] = origin;
        const reply = (code, data) => res.writeHead(code, { ...headers, "Content-Type":"application/json" }).end(JSON.stringify(data));
        try {
            if (origin && !origins.includes(origin)) return reply(403);
            if (req.method === "OPTIONS") return reply(204);
            if (req.method === "GET") {
                if (req.url === setsPath) return reply(200, await list());
                const id = req.url.slice(setsPath.length + 1);
                if (req.url !== setsPath + "/" + id || !/^[a-f0-9]{64}$/.test(id) ||
                    !(await list()).some(row => row.id === id)) return reply(404);
                const bytes = await readFile(path(id));
                return res.writeHead(200, { ...headers, "Content-Type":"application/octet-stream" }).end(bytes);
            }
            if (req.method !== "POST" || req.url !== setsPath) return reply(405);
            if (!origins.includes(origin)) return reply(403);
            if (req.headers["content-type"]?.split(";")[0] !== "application/json") return reply(415);
            const chunks = [];
            let length = 0;
            for await (const chunk of req) {
                length += chunk.length;
                if (length > 53000) return reply(413);
                chunks.push(chunk);
            }
            let title, bytes;
            try {
                const body = JSON.parse(Buffer.concat(chunks).toString());
                title = body.title.trim();
                if (!/^[\p{L}\p{M}\p{N} .,!?'()_+-]{1,48}$/u.test(title) || !/[\p{L}\p{N}]/u.test(title) ||
                    typeof body.data !== "string" || body.data.length !== 51472) return reply(400);
                bytes = Buffer.from(body.data, "base64");
                const file = new RoomFile(new DataView(bytes.buffer, bytes.byteOffset, bytes.length));
                if (!bytes.equals(file.serialize())) return reply(400);
            } catch { return reply(400); }
            const client = req.socket.remoteAddress === "127.0.0.1" && process.env.STATE_DIRECTORY
                ? req.headers["x-real-ip"] || req.socket.remoteAddress : req.socket.remoteAddress;
            const job = queue.then(() => publish(title, bytes, client));
            queue = job.catch(() => {});
            return reply(...await job);
        } catch { return reply(500); }
    };
}
