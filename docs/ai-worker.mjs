import { CreatePolicy } from "./ai-policy.mjs?v=98bd3334ab96";
import model from "./ai-model.mjs?v=768427119829";
let policy = null;
import { steer } from "./ai-rules.mjs?v=0fdd62f0df68";

self.onmessage = (_event) => {
    if (_event.data.type === "initialize") { policy = _event.data.agent === "model" ? CreatePolicy(model) : null; return; }
    const { id, generation, observation } = _event.data;
    try {
        if (!Number.isSafeInteger(observation?.tick) || observation.tick < 0) throw new Error("invalid_observation");
        for (const [part, fields] of [["ball", ["x", "y", "vx", "vy"]], ["paddle", ["x", "y"]]]) {
            const value = observation.research?.[part];
            if (!value || Object.keys(value).length !== fields.length || !fields.every((_field) => Number.isFinite(value[_field]))) throw new Error("invalid_observation");
        }
        self.postMessage({ id, generation, action: policy ? policy.Action(observation) : steer(observation) });
    } catch { self.postMessage({ id, generation, error: "invalid_observation" }); }
};
