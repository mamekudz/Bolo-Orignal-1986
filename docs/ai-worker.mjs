import { steer } from "./ai-rules.mjs?v=0fdd62f0df68";

self.onmessage = (_event) => {
    const { id, generation, observation } = _event.data;
    try {
        if (!Number.isSafeInteger(observation?.tick) || observation.tick < 0) throw new Error("invalid_observation");
        for (const [part, fields] of [["ball", ["x", "y", "vx", "vy"]], ["paddle", ["x", "y"]]]) {
            const value = observation.research?.[part];
            if (!value || Object.keys(value).length !== fields.length || !fields.every((_field) => Number.isFinite(value[_field]))) throw new Error("invalid_observation");
        }
        self.postMessage({ id, generation, action: steer(observation) });
    } catch { self.postMessage({ id, generation, error: "invalid_observation" }); }
};
