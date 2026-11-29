/** Relative touchpad with a separate, held action button. */
export function BindTouchPad(canvas, {enabled, start, move, action}) {
    let steering = null, button = null;
    const fingers = new Map();

    function releaseButton() {
        if (button !== null) action?.(false);
        button = null;
    }
    function clear() {
        releaseButton();
        steering = null;
        fingers.clear();
    }
    canvas.addEventListener("touchstart", event => {
        if (!enabled()) return;
        event.preventDefault();
        for (const touch of event.changedTouches) {
            fingers.set(touch.identifier, [touch.clientX, touch.clientY]);
            if (steering === null) {
                steering = touch.identifier;
                start();
            } else if (button === null) {
                button = touch.identifier;
                action?.(true);
            }
        }
    }, {passive:false});
    canvas.addEventListener("touchmove", event => {
        if (!fingers.size) return;
        event.preventDefault();
        for (const touch of event.changedTouches) {
            const old = fingers.get(touch.identifier);
            if (!old) continue;
            fingers.set(touch.identifier, [touch.clientX, touch.clientY]);
            if (touch.identifier === steering && enabled()) move(touch.clientX-old[0], touch.clientY-old[1]);
        }
    }, {passive:false});
    function end(event) {
        if (!fingers.size) return;
        if (event.cancelable) event.preventDefault();
        for (const touch of event.changedTouches) {
            fingers.delete(touch.identifier);
            if (touch.identifier === button) releaseButton();
            if (touch.identifier === steering) steering = null;
        }
        if (steering === null && fingers.size) {
            releaseButton();
            steering = fingers.keys().next().value;
        }
    }
    canvas.addEventListener("touchend", end, {passive:false});
    canvas.addEventListener("touchcancel", end, {passive:false});
    window.addEventListener("blur", clear);
    document.addEventListener("visibilitychange", () => { if (document.hidden) clear(); });
}
