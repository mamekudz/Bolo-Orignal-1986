// Local Classic input recording. Only the original game data and engine are used.
const format = "bolo-classic-1986/1";
const maxTicks = 400000, maxBytes = 32 * 1024 * 1024;
const integer = (n, max) => Number.isInteger(n) && n >= 0 && n <= max;
const words = a => Array.isArray(a) && a.length === 16 && a.every(n => integer(n,65535));
const delta = n => Number.isFinite(n) && Math.abs(n) <= 1000000;

export function ReadReplay(text) {
    if (text.length > maxBytes) throw Error("size");
    const data = JSON.parse(text);
    if (data?.format !== format || !words(data.seed) || !integer(data.ticks,maxTicks) || !data.ticks ||
        typeof data.assisted !== "boolean") throw Error("header");
    for (const [rows,valid] of [
        [data.moves, r => r.length === 3 && delta(r[1]) && delta(r[2])],
        [data.jumps, r => r.length === 2 && integer(r[1],50)],
        [data.resumes, r => r.length === 2 && words(r[1])]
    ]) {
        if (!Array.isArray(rows) || rows.length > data.ticks) throw Error("events");
        let last = -1;
        for (const row of rows) {
            if (!Array.isArray(row) || !integer(row[0],data.ticks-1) || row[0] <= last || !valid(row)) throw Error("event");
            last = row[0];
        }
    }
    return data;
}

export class Recording {
    constructor(random) {
        this.data = {format,seed:random.words.slice(),ticks:0,assisted:false,moves:[],jumps:[],resumes:[]};
    }
    // A menu visit can advance the Atari RNG without consuming a game tick.
    Tick(random, jump, assisted) {
        const d = this.data;
        if (d.ticks >= maxTicks) { this.full = true; return; }
        if (this.resume) d.resumes.push([d.ticks,random.words.slice()]);
        this.resume = false;
        if (jump !== null) d.jumps.push([d.ticks,jump]);
        if (assisted) d.assisted = true;
        d.ticks++;
    }
    Move(x,y) {
        if (!this.full && (x || y)) this.data.moves.push([this.data.ticks-1,x,y]);
    }
}

export class Playback {
    constructor(data) {
        this.data = data;
        this.tick = this.move = this.jump = this.resume = 0;
        this.paused = this.single = false;
    }
    Finish() { this.data.ticks = this.tick; }
    get ended() { return this.tick >= this.data.ticks; }
    Next(random) {
        const {moves,jumps,resumes} = this.data;
        const t = this.tick++;
        if (resumes[this.resume]?.[0] === t) random.words = resumes[this.resume++][1].slice();
        this.input = moves[this.move]?.[0] === t ? moves[this.move++] : null;
        return jumps[this.jump]?.[0] === t ? jumps[this.jump++][1] : null;
    }
}

export function BindReplay(text,host) {
    const panel = document.createElement("section");
    panel.id = "replay-controls";
    panel.style.cssText = "flex-wrap:wrap;gap:.45rem;align-items:center;margin-top:.5rem;font-size:.88rem";
    document.querySelector("main").append(panel);
    const file = document.createElement("input"), status = document.createElement("output");
    file.type = "file";
    file.accept = ".json";
    file.hidden = true;
    const button = (id, action) => {
        const el = document.createElement("button");
        el.id = "replay-" + id;
        el.type = "button";
        el.onclick = action;
        panel.append(el);
        return el;
    };
    let recording, player, blocked = false, error = false;
    const save = button("save", () => {
        const blob = new Blob([JSON.stringify(recording.data)],{type:"application/json"});
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "Bolo-1986-" + new Date().toISOString().replace(/[:.]/g,"-") + ".json";
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href),30000);
    });
    const open = button("open", () => file.click());
    const pause = button("pause", () => {
        if (player.ended) {
            player = new Playback(player.data);
            host.start(player.data.seed);
        } else player.paused = !player.paused;
        render();
    });
    const step = button("step", () => { player.paused = player.single = true; render(); });
    const stop = button("stop", () => { player = null; host.stop(); render(); });
    panel.append(file,status);
    file.onchange = async () => {
        const source = file.files[0];
        file.value = "";
        if (!source) return;
        let data;
        try {
            if (source.size > maxBytes) throw Error("size");
            data = ReadReplay(await source.text());
        } catch { error = true; render(); return; }
        if (blocked || player) return;
        error = false;
        host.suspend();
        player = new Playback(data);
        host.start(data.seed);
        render();
    };
    function progress() {
        if (player) {
            status.textContent = "Replay · " + (player.data.assisted ? text("AI-assisted") + " · " : "") +
                player.tick + " / " + player.data.ticks;
            step.disabled = player.ended;
        }
    }
    function render() {
        panel.style.display = blocked ? "none" : "flex";
        save.hidden = open.hidden = !!player;
        pause.hidden = step.hidden = stop.hidden = !player;
        save.disabled = !recording?.data.ticks;
        save.textContent = text("Save replay");
        open.textContent = text("Open replay");
        pause.textContent = text(player?.ended ? "Replay again" : player?.paused ? "Resume replay" : "Pause replay");
        step.textContent = text("Next tick");
        stop.textContent = text("Close replay");
        status.textContent = error ? text("Invalid or incompatible replay.") :
            recording?.data.ticks === maxTicks ? text("Recording limit reached.") : "";
        progress();
    }
    render();
    return {
        get player() { return player; },
        Start(random) { recording = new Recording(random); error = false; render(); },
        Resume() { if (recording) recording.resume = true; },
        Tick(random,jump,assisted) {
            if (!recording || recording.full) return;
            recording.Tick(random,jump,assisted);
            if (recording.data.ticks === 1 || recording.data.ticks === maxTicks) render();
        },
        Move(x,y) { recording?.Move(x,y); },
        Update(disabled) { blocked = disabled; render(); },
        Progress() { if (player.ended) render(); else progress(); },
        Toggle: () => pause.click(),
        Close: () => stop.click()
    };
}
