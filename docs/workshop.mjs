import { GameText as t } from "./language.mjs";
import { RoomFile } from "./room-file.mjs?v=a35d0a6a5060";

const number = n => String(n).padStart(2, "0");
const clamp = (n, max) => Math.max(0, Math.min(max, n));

export function BindWorkshop({ resources, types, bits, draw, rail, text, present, suspend, test, stop, playOriginal }) {
    const button = document.querySelector("#workshop");
    const panel = document.createElement("section");
    panel.id = "editor";
    panel.hidden = true;
    document.body.append(panel);
    const main = document.querySelector("main");
    const label = () => button.textContent = t("Workshop");
    label();
    document.querySelector("#language").addEventListener("change", label);
    let file, initial, room = 0, mark = null, tool = 1, help = false, testing = false, dirty = false;
    let resume, canvas, ctx, palette, brush, source = "workshop", drag = null, loading = false;
    let paintedTool = null;
    const history = [];
    const el = id => panel.querySelector("#" + id);
    const names = () => ["Graphics / text","Place paddle","Place ball","Load","Save","Clear","Mark","Copy","Swap","Exit"].map(key => t(key));
    const endpoint = location.hostname === "mamekudz.github.io"
        ? "https://microgulp.dev/bolo-1986/levelsets" : "/bolo-1986/levelsets";
    const bar = document.createElement("nav");
    bar.id = "collections";
    bar.innerHTML = `<label for="sets"></label><select id="sets"></select>
        <button id="refresh">↻</button><button id="startSet"></button>
        <strong hidden></strong><button id="original" hidden></button>
        <small role="status"></small>`;
    main.querySelector("header").after(bar);
    const select = bar.querySelector("select"), refresh = bar.querySelector("#refresh");
    const startSet = bar.querySelector("#startSet"), original = bar.querySelector("#original");
    const active = bar.querySelector("strong"), message = bar.querySelector("small");
    const caption = bar.querySelector("label");
    let listing = false, revision = 0;
    let community = false, busy = false, rows = [], publishing = false;
    function updateBar() {
        const playing = testing || community;
        caption.hidden = select.hidden = refresh.hidden = startSet.hidden = playing;
        original.hidden = active.hidden = !playing;
        original.textContent = "← " + t("Back to original");
        button.hidden = community;
        button.disabled = busy && !listing;
        select.disabled = refresh.disabled = busy;
        startSet.disabled = loading || (busy && (!listing || !!select.value));
        startSet.textContent = "▶ " + t("Play");
        caption.textContent = t("Level sets");
        refresh.title = t("Refresh");
        refresh.setAttribute("aria-label", refresh.title);
        if (select.options.length) select.options[0].text = t("Original");
        if (playing) active.textContent = (community ? select.selectedOptions[0].text : t("Workshop")) + " · " + t("No leaderboard");
    }
    function options(chosen = "") {
        select.replaceChildren(new Option(t("Original"), ""));
        for (const row of rows) select.add(new Option("★ " + row.title, row.id));
        select.value = rows.some(row => row.id === chosen) ? chosen : "";
        updateBar();
    }
    async function refreshList() {
        if (busy || testing || community) return;
        listing = busy = true;
        const previous = revision;
        updateBar();
        message.textContent = "";
        try {
            const response = await fetch(endpoint, { signal:AbortSignal.timeout(8000) });
            if (!response.ok) throw Error();
            const data = await response.json();
            if (!Array.isArray(data) || !data.every(row => /^[a-f0-9]{64}$/.test(row.id) && typeof row.title === "string")) throw Error();
            if (previous !== revision) return;
            rows = data;
            options(select.value);
            if (!rows.length) message.textContent = t("No published sets yet.");
        } catch { message.textContent = t("Level server unavailable."); }
        finally { listing = busy = false; updateBar(); }
    }
    function backToOriginal() {
        if (!community && !testing) return;
        community = testing = false;
        stop();
        select.value = "";
        message.textContent = "";
        updateBar();
        resume();
    }
    original.onclick = backToOriginal;
    select.onchange = updateBar;
    refresh.onclick = refreshList;
    startSet.onclick = async () => {
        if (loading || (busy && (!listing || select.value)) || testing || community) return;
        if (!select.value) { playOriginal(); return; }
        busy = true;
        updateBar();
        message.textContent = "";
        try {
            const response = await fetch(endpoint + "/" + select.value, { signal:AbortSignal.timeout(10000) });
            if (!response.ok) throw Error();
            const disk = new DataView(await response.arrayBuffer());
            const checked = new RoomFile(disk);
            if (checked.serialize().some((v,i) => v !== checked.bytes[i])) throw Error();
            resume = suspend();
            community = true;
            test(0, null, disk);
        } catch {
            if (community) backToOriginal();
            message.textContent = t("Level server unavailable.");
        } finally { busy = false; updateBar(); }
    };
    document.querySelector("#language").addEventListener("change", updateBar);
    options();

    async function publish() {
        if (publishing) return;
        const title = prompt(t("Public title (1–48 characters)"))?.trim();
        if (!title) return;
        if (!/^[\p{L}\p{M}\p{N} .,!?'()_+-]{1,48}$/u.test(title) || !/[\p{L}\p{N}]/u.test(title)) {
            alert(t("Use letters and numbers, up to 48 characters."));
            return;
        }
        if (!confirm(t("Publish all 100 layouts for everyone?") + "\n" + title)) return;
        publishing = true;
        el("publish").disabled = true;
        const data = btoa(String.fromCharCode(...file.serialize()));
        let status;
        try {
            const response = await fetch(endpoint, { method:"POST", headers:{"Content-Type":"application/json"},
                body:JSON.stringify({ title, data }), signal:AbortSignal.timeout(15000) });
            if (response.status === 429) status = t("Try again in a minute.");
            else {
                if (response.status !== 201 && response.status !== 409) throw Error();
                const row = await response.json();
                status = (response.status === 409 ? t("Already published") : t("Published")) + " · " + row.title;
                revision++;
                rows = [row, ...rows.filter(r => r.id !== row.id)];
                if (!community && (!busy || listing)) options(select.value);
                message.textContent = "";
            }
        } catch { status = t("Level server unavailable."); }
        publishing = false;
        el("publish").disabled = false;
        el("result").textContent = status;
        if (panel.hidden) message.textContent = status;
    }

    function render() {
        const level = file.read(room);
        el("room").value = number(room);
        const first = room - room % 2;
        el("pair").textContent = t("Stage") + " " + number(50 - first / 2) +
            " · " + t("Images") + " " + number(first) + " / " + number(first + 1);
        el("gravity").value = level.gravity;
        el("ice").value = level.ice;
        el("undo").disabled = !history.length;
        el("marked").textContent = mark === null ? "" : t("Marked") + " " + number(mark);
        el("status").textContent = (dirty ? "● " : "") + (help ? "F1" : tool < 0 ? names()[-tool] :
            tool === 0 ? t("Eraser") : t("Brick") + " " + number(tool));
        for (const b of panel.querySelectorAll("[data-f]")) {
            const n = Number(b.dataset.f);
            b.disabled = (n === 8 || n === 9) && (mark === null || mark === room);
            b.setAttribute("aria-pressed", String(n === 1 ? help : n === 2 ? tool === -1 : n === 3 && tool === -2));
        }
        bits.fill(0);
        if (help) {
            // BOLOWERK.PRG: original title graphics and function key baselines.
            draw("BOLO.SHL",113,245,0,"ink");
            draw("BOLO.SHL",112,398,10,"ink");
            text(t("Workshop").toUpperCase(),105,"AVANTG18.SHL");
            const hints = document.documentElement.lang.startsWith("de") ? ["Umschaltung Graphik / Text", "Startposition des Schlägers setzen",
                "Startposition des Balles setzen", "Bilder laden", "Bilder abspeichern", "Bild löschen",
                "Bild markieren", "Bild kopieren", "Bilder tauschen", "Programm beenden"] :
                document.documentElement.lang.startsWith("en") ? ["Switch graphics / text", "Start position of stick", "Start position of ball",
                "Load images", "Save images", "Clear image", "Mark image", "Copy image", "Change images", "Quit program"] : names();
            hints.forEach((name,i) => {
                text("F" + (i+1),140+i*20,"AVANTG18.SHL",50);
                text(": " + name,140+i*20,"AVANTG18.SHL",80);
            });
            text(t("Left mouse button places an object."),345,"AVANTG18.SHL");
            text("APPLICATION SYSTEMS HEIDELBERG",375,"AVANTG18.SHL");
            text("Englerstr. 3  D-6900 Heidelberg  Telefon 06221/300002",395,"AVANTG18.SHL");
        } else {
            rail(0,0,false);
            for (const cell of level.cells) draw("STONES1.SHL",types[cell.ordinal].shape,24+cell.x*40,16+cell.y*28,"ink");
            draw("BOLO.SHL",30,level.stickX,level.stickY);
            draw("BOLO.SHL",50,level.ballX,level.ballY);
            draw("STONES1.SHL",types[level.gravity].shape,8,371,"ink");
            draw("STONES1.SHL",types[level.ice].shape,48,371,"ink");
            text(t("Image") + " " + number(room),388,"AVANTG18.SHL",230);
            if (mark !== null) text(t("Marked") + " " + number(mark),388,"AVANTG18.SHL",486);
        }
        present(ctx);
        if (paintedTool === tool) return;
        paintedTool = tool;
        bits.fill(0);
        for (let id=1; id<=46; id++) draw("STONES1.SHL",types[id].shape,id%16*40+1,Math.floor(id/16)*30+4,"ink");
        present(brush);
        brush.lineWidth = 1;
        brush.strokeStyle = "#fff";
        brush.beginPath();
        brush.moveTo(12,7); brush.lineTo(28,23);
        brush.moveTo(12,23); brush.lineTo(28,7); brush.stroke();
        if (tool >= 0) {
            brush.strokeStyle = "#ffca62";
            brush.lineWidth = 2;
            brush.strokeRect(tool%16*40+1,Math.floor(tool/16)*30+1,38,28);
        }
    }

    function checkpoint() {
        history.push({ bytes:file.bytes.slice(), room });
        if (history.length > 64) history.shift();
        dirty = true;
    }

    function undo() {
        const state = history.pop();
        if (!state) return;
        file.bytes.set(state.bytes);
        room = state.room;
        dirty = file.bytes.some((b,i) => b !== initial[i]);
        render();
    }

    function replace(data, origin) {
        const next = new RoomFile(data);
        if (dirty && !confirm(t("Discard unsaved changes?"))) return false;
        file = next;
        initial = file.bytes.slice();
        dirty = false;
        source = origin;
        room = 0;
        mark = null;
        help = false;
        history.length = 0;
        return true;
    }

    function download() {
        const link = document.createElement("a");
        link.href = URL.createObjectURL(new Blob([file.serialize()],{type:"application/octet-stream"}));
        link.download = "STONES.BOL";
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href),30000);
        initial = file.bytes.slice();
        dirty = false;
    }

    function action(n) {
        if (n === 10) {
            help = false;
            panel.hidden = true;
            main.hidden = false;
            select.value = "";
            updateBar();
            resume();
            return;
        }
        help = n === 1 && !help;
        if (n === 2 || n === 3) tool = 1-n;
        if (n === 4) el("file").click();
        if (n === 5) download();
        if (n === 6 && confirm(t("Clear all bricks?"))) {
            checkpoint();
            file.clear(room);
        }
        if (n === 7) mark = room;
        if ((n === 8 || n === 9) && mark !== null && mark !== room) {
            checkpoint();
            file.transfer(mark,room,n === 9);
        }
        render();
    }

    function selectRoom(n) {
        room = clamp(Math.trunc(n) || 0,99);
        help = false;
        render();
    }

    function point(event, surface) {
        const box = surface.getBoundingClientRect();
        return [Math.floor((event.clientX-box.left)*surface.width/box.width),
            Math.floor((event.clientY-box.top)*surface.height/box.height)];
    }

    function paint(event) {
        const [x,y] = point(event,canvas);
        if (x<0 || y<0 || x>=640 || y>=360) return;
        if (drag.id < 0) {
            if (!drag.started) checkpoint();
            file.position(room,drag.id === -1,x,y);
        } else {
            const col = Math.floor((x-23)/40), row = Math.floor((y-13)/28);
            if (col<0 || col>=15 || row<0 || row>=12 || drag.cell === row*15+col) return;
            drag.cell = row*15+col;
            if (!drag.started) checkpoint();
            file.stone(room,col,row,drag.id);
        }
        drag.started = true;
        render();
    }
    function build() {
        paintedTool = null;
        drag = null;
        panel.innerHTML = `
            <header><h1>BOLO · ${t("Workshop")} <small>v${document.querySelector('[name="application-version"]').content}</small></h1>
            <button type="button" class="native-size" aria-pressed="false" title="640 × 400">1:1</button>
            <button id="publish">↑ ${t("Publish")}</button>
            <button id="leave">← ${t("Leave workshop")}</button></header>
            <nav><select id="source" aria-label="${t("Disk")}">
                <option value="workshop">${t("Workshop disk")}</option>
                <option value="game">${t("Game disk")}</option>
                <option value="local" disabled>STONES.BOL</option>
            </select>
            <button id="campaign">▶ ${t("Play collection")} · ${t("50 stages")}</button>
            <button id="play">▶ ${t("Test")}</button></nav>
            <nav><button id="prev" aria-label="${t("Previous image")}">◀</button>
            <label>${t("Image")} <input id="room" type="number" min="0" max="99"></label>
            <button id="next" aria-label="${t("Next image")}">▶</button>
            <label>${t("Gravity")} <select id="gravity">
            <option value="10">0</option><option value="11">1</option><option value="12">2</option><option value="13">3</option><option value="37">?</option>
            </select></label>
            <label>${t("Ice")} <select id="ice">${[0,1,2,3].map(i=>'<option value="'+(16+i)+'">'+i+'</option>').join("")}</select></label>
            <button id="undo">↶ ${t("Undo")}</button></nav>
            <canvas id="board" width="640" height="400"></canvas>
            <div class="info"><span id="pair"></span><span id="result" role="status"></span></div>
            <div class="info"><span id="status"></span><span id="marked"></span>
            <span>${t("Drag to paint · Right-click to erase")}</span></div>
            <canvas id="palette" width="640" height="90"></canvas>
            <div class="keys">${names().map((name,i)=>'<button data-f="'+(i+1)+'"><b>F'+(i+1)+'</b> '+name+'</button>').join("")}</div>
            <div class="info" id="storage">${t("Changes stay in this tab. F5 downloads all 100 layouts as STONES.BOL.")}</div>
            <input id="file" hidden type="file" accept=".bol,.BOL">`;
        panel.querySelector(".native-size").setAttribute("aria-pressed", String(document.documentElement.classList.contains("pixel-exact")));
        el("source").value = source;
        el("source").onchange = e => {
            const origin = e.target.value;
            replace(resources.get(origin === "workshop" ? "WORKSHOP.BOL" : "STONES.BOL"),origin);
            e.target.value = source;
            render();
        };
        el("file").onchange = async e => {
            const input = e.target, upload = input.files[0];
            if (!upload) return;
            input.value = "";
            try {
                if (upload.size !== 38604) throw new RangeError();
                const data = await upload.arrayBuffer();
                if (input.isConnected && !panel.hidden && replace(new DataView(data),"local")) {
                    el("source").value = source;
                    render();
                }
            } catch { alert(t("Invalid STONES.BOL")); }
        };
        function start(campaign, event) {
            testing = true;
            updateBar();
            message.textContent = "";
            el("result").textContent = "";
            panel.hidden = true;
            main.hidden = false;
            if (campaign) test(0, null, new DataView(file.serialize().buffer), event);
            else test(room, file.read(room), null, event);
        }
        el("publish").onclick = publish;
        el("publish").disabled = publishing;
        el("leave").onclick = () => action(10);
        el("play").onclick = event => start(false, event);
        el("campaign").onclick = event => start(true, event);
        el("prev").onclick = () => selectRoom((room+99)%100);
        el("next").onclick = () => selectRoom((room+1)%100);
        el("room").onchange = e => selectRoom(e.target.valueAsNumber);
        el("undo").onclick = undo;
        for (const id of ["ice","gravity"]) el(id).onchange = () => {
            checkpoint();
            file.physics(room,Number(el("gravity").value),Number(el("ice").value));
            render();
        };
        for (const b of panel.querySelectorAll("[data-f]")) b.onclick = () => action(Number(b.dataset.f));
        canvas = el("board");
        ctx = canvas.getContext("2d");
        palette = el("palette");
        brush = palette.getContext("2d");
        palette.onpointerdown = e => {
            const [x,y] = point(e,palette);
            const id = Math.floor(y/30)*16 + Math.floor(x/40);
            if (id >= 0 && id <= 46) { tool = id; help = false; render(); }
        };
        canvas.oncontextmenu = e => e.preventDefault();
        canvas.onpointerdown = e => {
            if (help) { action(1); return; }
            if (!e.isPrimary || (e.button !== 0 && e.button !== 2)) return;
            canvas.setPointerCapture(e.pointerId);
            drag = { id:e.button === 2 ? 0 : tool, pointer:e.pointerId };
            paint(e);
        };
        canvas.onpointermove = e => { if (drag?.pointer === e.pointerId) paint(e); };
        canvas.onlostpointercapture = () => { drag = null; };
    }

    function returnToEditor(score) {
        if (community) { backToOriginal(); return; }
        testing = false;
        updateBar();
        help = false;
        stop();
        main.hidden = true;
        panel.hidden = false;
        if (Number.isInteger(score)) el("result").textContent = t("Score") + " " + score;
        render();
    }

    void refreshList();
    button.onclick = async () => {
        if (testing) { returnToEditor(); return; }
        if (loading || community || (busy && !listing)) return;
        loading = true;
        updateBar();
        try {
            if (!file) {
                const response = await fetch("./WORKSHOP.BOL");
                if (!response.ok) throw Error("WORKSHOP.BOL " + response.status);
                resources.set("WORKSHOP.BOL",new DataView(await response.arrayBuffer()));
                replace(resources.get("WORKSHOP.BOL"),"workshop");
            }
            build();
            resume = suspend();
            main.hidden = true;
            panel.hidden = false;
            render();
        } catch (error) {
            main.hidden = false;
            panel.hidden = true;
            if (resume) resume();
            document.querySelector("#error").textContent = error.message;
        } finally { loading = false; updateBar(); }
    };
    window.addEventListener("beforeunload",e => {
        if (dirty) { e.preventDefault(); e.returnValue = true; }
    });
    document.addEventListener("keydown", e => {
        if (panel.hidden) return;
        e.stopImmediatePropagation();
        if (e.altKey || e.shiftKey) return;
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
            e.preventDefault();
            undo();
        } else if (!e.ctrlKey && !e.metaKey && /^F([1-9]|10)$/.test(e.key)) {
            e.preventDefault();
            if (!e.repeat) action(Number(e.key.slice(1)));
        } else if (e.key === "Escape") action(help ? 1 : 10);
        else if (e.key === "PageUp" || e.key === "PageDown") {
            e.preventDefault();
            selectRoom(room + (e.key === "PageDown" ? 1 : -1));
        }
    },true);
    return { returnToEditor };
}
