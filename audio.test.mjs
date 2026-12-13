import test from "node:test";
import assert from "node:assert/strict";
import { GameAudio } from "./docs/audio.mjs";

class Context {
    state = "suspended";
    calls = 0;
    sampleRate = 44100;
    starts = 0;
    resume() {
        this.calls++;
        this.state = "running";
        return Promise.resolve();
    }
    createBuffer() { return {copyToChannel() {}}; }
    createBufferSource() { return {connect() {}, start: () => this.starts++}; }
}

function setup(t, AudioContext = Context) {
    const doc = new EventTarget(), win = new EventTarget();
    Object.assign(globalThis, {document:doc, window:win, AudioContext});
    t.after(() => {
        delete globalThis.document;
        delete globalThis.window;
        delete globalThis.AudioContext;
    });
    const audio = new GameAudio({tables:{hit:{ticks:1, rows:[[15,255,100]]}}});
    audio.BindActivation(assert.fail);
    return {audio, doc, win};
}

test("A pending pointerdown unlock does not prevent click or touchend from enabling effects", t => {
    const {audio, doc} = setup(t, class extends Context {
        resume() {
            if (!this.pending) return this.pending = new Promise(() => {});
            return super.resume();
        }
    });
    doc.dispatchEvent(new Event("pointerdown"));
    const context = audio.context;
    assert.equal(context.state, "suspended");
    doc.dispatchEvent(new Event("click"));
    audio.Play(1, "hit");
    assert.equal(context.starts, 1);
    doc.dispatchEvent(new Event("keydown"));
    assert.equal(context.calls, 1);
    context.state = "interrupted";
    doc.dispatchEvent(new Event("touchend"));
    audio.Play(2, "hit");
    assert.equal(context.starts, 2);
});

test("Effects recover on interruption and foreground events without overriding mute", t => {
    const {audio, doc, win} = setup(t);
    win.dispatchEvent(new Event("pageshow"));
    assert.equal(audio.context, undefined);
    doc.dispatchEvent(new Event("keydown"));
    const context = audio.context;
    context.state = "interrupted";
    context.onstatechange();
    assert.equal(context.state, "running");
    doc.hidden = true;
    context.state = "suspended";
    doc.dispatchEvent(new Event("visibilitychange"));
    assert.equal(context.state, "suspended");
    doc.hidden = false;
    doc.dispatchEvent(new Event("visibilitychange"));
    assert.equal(context.state, "running");
    audio.muted = true;
    context.state = "suspended";
    win.dispatchEvent(new Event("focus"));
    assert.equal(context.state, "suspended");
    doc.dispatchEvent(new Event("click"));
    audio.Play(1, "hit");
    assert.equal(context.starts, 0);
    audio.muted = false;
    context.state = "suspended";
    win.dispatchEvent(new Event("focus"));
    assert.equal(context.state, "running");
});
