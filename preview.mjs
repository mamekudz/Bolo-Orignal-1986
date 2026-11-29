import { createServer } from "node:http";
import { readdir, readFile } from "node:fs/promises";
import { extname } from "node:path";

const site = new URL("./docs/", import.meta.url);
const types = { ".html": "text/html; charset=utf-8", ".mjs": "text/javascript", ".json": "application/json", ".wav": "audio/wav", ".webp": "image/webp" };
const routes = new Map();
async function collect(directory, prefix) {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
        if (entry.name.startsWith(".")) continue;
        const path = prefix + entry.name;
        if (entry.isDirectory()) await collect(new URL(entry.name + "/", directory), path + "/");
        if (entry.isFile()) routes.set(path, new URL(entry.name, directory));
    }
}
await collect(site, "/");
routes.set("/", routes.get("/index.html"));
createServer(async (request, response) => {
    const file = routes.get(request.url.split("?")[0]);
    if (!file) return response.writeHead(404).end();
    try {
        const body = await readFile(file);
        response.writeHead(200, { "Content-Type": types[extname(file.pathname)] ?? "application/octet-stream" });
        response.end(body);
    } catch {
        response.writeHead(500).end();
    }
}).listen(8786, "127.0.0.1", () => console.log("http://127.0.0.1:8786/"));
