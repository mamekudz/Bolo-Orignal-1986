import { NativeWorker } from "./aigcf-native-agent.mjs?v=2d4bdd53b504";
import { Clearance, CreateMonitor } from "./ai-observation.mjs?v=22f7e7962bf5";
import { BrowserAgent } from "./aigcf-browser-agent.mjs?v=3561aace11be";
import { GameText } from "./language.mjs";

export function BindAI(_host) {
    let tick = 0, observedTick = -1, observed = null, lastAction = { dx: 0, dy: 0 };
    const monitor = CreateMonitor();
    let nativeState = "disconnected", stopReason = "";
    const selector = document.createElement("select"); selector.id = "ai-agent";
    const label = document.createElement("label"); label.htmlFor = selector.id;
    for (const value of ["rule", "model", "native", "native-model"]) { const option = document.createElement("option"); option.value = value; selector.append(option); }
    const note = document.createElement("span"); note.id = "ai-model-note";
    const panel = document.createElement("section");
    panel.id = "ai-controls";
    panel.style.cssText = "display:flex;flex-wrap:wrap;gap:.5rem;align-items:center;margin:.6rem 0";
    const start = document.createElement("button"), pause = document.createElement("button"), stop = document.createElement("button");
    const status = document.createElement("output");
    const connection = document.createElement("output"); connection.id = "ai-connection"; connection.setAttribute("role", "status");
    const reason = document.createElement("output"); reason.id = "ai-stop-reason"; reason.setAttribute("role", "status");
    const shortcut = document.createElement("span");
    shortcut.id = "ai-shortcut";
    status.id = "ai-status"; status.setAttribute("role", "status");
    start.id = "ai-start"; pause.id = "ai-pause"; stop.id = "ai-stop";
    const bot = new BrowserAgent({
        lateAction: "remaining",
        worker: () => {
            if (selector.value.startsWith("native")) return new NativeWorker({ agent: selector.value === "native-model" ? "model" : "rule", onState: (_state) => { nativeState = _state; _Render(); } });
            const worker = new Worker(new URL("./ai-worker.mjs?v=3091113f4a54", import.meta.url), { type: "module" });
            worker.postMessage({ type: "initialize", agent: selector.value });
            return worker;
        },
        validate: (_action) => {
            if (!_action || _action.ticks !== 4 || !["dx", "dy"].every((_key) => Number.isInteger(_action[_key]) && Math.abs(_action[_key]) <= 16)) throw new Error("invalid_agent_action");
        }
    });
    function _Render() {
        label.textContent = GameText("Local AI");
        selector.options[0].textContent = GameText("Rule bot");
        selector.options[1].textContent = GameText("Trained model (experimental)");
        selector.options[2].textContent = GameText("Local service: rule bot");
        selector.options[3].textContent = GameText("Local service: trained model (experimental)");
        const connectionText = {
            disconnected: "Not connected. Open the AIGCF extension, enable this tab, then start.",
            connecting: "Connecting to the local AI service...",
            ready: selector.value === "native-model" ? "Local service connected: trained model. No online learning." : "Local service connected: reference rule bot. No online learning.",
            host_missing: "Local AI service is not installed for this extension. Open AIGCF installation help.",
            host_disconnected: "Local AI service disconnected. Control returned to you. Start to reconnect.",
            extension_unavailable: "AIGCF extension unavailable. Enable this tab in the extension and try again.",
            host_timeout: "Local AI service did not respond. Check the service in the AIGCF extension.",
            protocol_mismatch: "Incompatible local AI service. Update the service and extension together.",
            invalid_request: "The local AI request was rejected. Control returned to you."
        };
        connection.hidden = !selector.value.startsWith("native");
        connection.textContent = GameText(nativeState === "disconnected" && stopReason ? "Local AI session ended. Start to reconnect." : connectionText[nativeState] || connectionText.host_disconnected);
        reason.textContent = bot.error ? GameText("AI stopped because of a connection or agent error.") : GameText(stopReason);
        reason.hidden = !reason.textContent;
        note.textContent = GameText("Model trained offline; does not learn during play.");
        note.hidden = !["model", "native-model"].includes(selector.value);
        start.textContent = GameText("Let local AI play");
        pause.textContent = GameText("Pause AI");
        stop.textContent = GameText("Take over manually");
        shortcut.textContent = GameText("Toggle local AI: B");
        status.textContent = bot.error ? GameText("Local AI stopped after an error.") : bot.state === "running"
            ? ["model", "native-model"].includes(selector.value) ? GameText("Experimental trained model · CPU · assisted game · no highscore submission") : GameText("Local rule-based AI · assisted game · no highscore submission")
            : bot.state === "paused" ? GameText("AI paused · manual control") : _host.assisted() ? GameText("Manual control · assisted game · no highscore submission") : GameText("Manual control");
        start.disabled = bot.state === "running";
        pause.disabled = bot.state !== "running";
        stop.disabled = bot.state === "stopped";
    }
    function _Stop(_pause = false, _reason = "AI stopped by the game.") {
        if (bot.state !== "stopped") stopReason = _reason;
        if (_pause) bot.Pause(); else bot.Stop();
        _host.release(); _Render();
    }
    function _ResetObservation() {
        tick = 0; observedTick = -1; observed = null; lastAction = { dx: 0, dy: 0 }; monitor.Reset();
    }
    function _Observe() {
        const state = _host.observe();
        if (!state) return null;
        if (!["model", "native-model"].includes(selector.value)) return { ball: state.ball, paddle: state.paddle };
        if (observedTick !== tick) {
            observed = { ball: state.ball, paddle: state.paddle, motion: state.motion, obstacles: state.obstacles,
                clearance: Clearance(state.paddle, state.obstacles), stall: monitor.Observe(state, lastAction) };
            observedTick = tick;
        }
        return observed;
    }
    function _Request() {
        if (bot.state !== "running") return;
        if (selector.value.startsWith("native") && nativeState !== "ready") return;
        const state = _Observe();
        if (!state) return;
        bot.Request(selector.value === "native-model" ? { schema: "bolo-counterfactual/3", tick, ball: state.ball, paddle: state.paddle, motion: state.motion, clearance: state.clearance, stall: state.stall } : selector.value === "native" ? { schema: "bolo-tracking-observation/1", tick, ball: state.ball, paddle: state.paddle } : { tick, research: state });
        if (bot.state !== "running") _Stop();
    }
    start.onclick = () => { _host.start(); stopReason = ""; _ResetObservation(); bot.Start(); _Request(); _Render(); };
    pause.onclick = () => _Stop(true, "AI paused using the pause button.");
    stop.onclick = () => _Stop(false, "Manual control selected.");
    selector.onchange = () => { _Stop(false, "AI selection changed."); _ResetObservation(); };
    panel.append(label, selector, start, pause, stop, shortcut, status, connection, note, reason);
    start.setAttribute("aria-keyshortcuts", "b");
    stop.setAttribute("aria-keyshortcuts", "b");
    document.addEventListener("keydown", (_event) => {
        if (_event.defaultPrevented || _event.repeat || _event.ctrlKey || _event.altKey || _event.metaKey || _event.key.toLowerCase() !== "b") return;
        if (_event.target.closest?.("input, textarea, select, [contenteditable]:not([contenteditable=false])") || _host.canToggle?.() === false) return;
        _event.preventDefault();
        if (bot.state === "running") _Stop(false, "AI stopped using the B shortcut."); else start.onclick();
    });
    document.querySelector("main header").after(panel);
    document.querySelector("#language")?.addEventListener("change", _Render);
    window.addEventListener("blur", () => { if (bot.state === "running") _Stop(true, "AI paused because the game window lost focus."); });
    document.addEventListener("visibilitychange", () => { if (document.hidden && bot.state === "running") _Stop(true, "AI paused because the game tab was hidden."); });
    window.addEventListener("pagehide", () => _Stop(false, "AI stopped because the game page was closed."));
    _host.canvas.addEventListener("pointerdown", () => { if (bot.state === "running") _Stop(false, "Manual control selected by clicking the playfield."); }, { capture: true });
    _Render();
    return {
        Running: () => bot.state === "running",
        Stop: _Stop,
        Reset() { _ResetObservation(); if (bot.state === "running") bot.Start(); },
        Poll() { _Request(); _Render(); },
        Next() { _Observe(); const action = bot.Take(tick++); lastAction = action ?? { ticks: 1, dx: 0, dy: 0 }; return lastAction; },
        After() { _Request(); }
    };
}
