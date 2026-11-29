/** Relative touchpad with a separate, held action button. */
export function BindTouchPad(canvas, {enabled, start, move, action, tap}) {
    let steering = null, button = null;
    const fingers = new Map();
    let menuGesture = false, tapOrigin = null;

    function releaseButton() {
        if (button !== null && !menuGesture) action?.(false);
        button = null;
    }
    function clear() {
        releaseButton();
        steering = null;
        fingers.clear();
        tapOrigin = null;
        menuGesture = false;
    }
    canvas.addEventListener("touchstart", event => {
        if (!fingers.size) {
            menuGesture = !enabled();
            if (menuGesture && !tap) return;
        }
        event.preventDefault();
        for (const touch of event.changedTouches) {
            fingers.set(touch.identifier, [touch.clientX, touch.clientY]);
            if (steering === null) {
                steering = touch.identifier;
                if (menuGesture) tapOrigin = [touch.clientX, touch.clientY];
                else start();
            } else if (button === null) {
                button = touch.identifier;
                tapOrigin = null;
                if (menuGesture) tap(touch.clientX, touch.clientY);
                else action?.(true, touch.clientX, touch.clientY);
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
            if (tapOrigin && Math.hypot(touch.clientX-tapOrigin[0], touch.clientY-tapOrigin[1]) > 10) tapOrigin = null;
            if (touch.identifier === steering && !menuGesture && enabled()) move(touch.clientX-old[0], touch.clientY-old[1]);
        }
    }, {passive:false});
    function end(event) {
        if (!fingers.size) return;
        if (event.cancelable) event.preventDefault();
        for (const touch of event.changedTouches) {
            if (touch.identifier === steering && tapOrigin) {
                tapOrigin = null;
                if (event.type === "touchend") tap(touch.clientX, touch.clientY);
            }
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
