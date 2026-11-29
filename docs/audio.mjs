// YM2149 tone/noise gates and four-bit volume driven by the Atari effect rows.
export function RenderEffect(_table, _rate) {
    const samplesPerRow = _rate * _table.ticks * 200 * 255 / 2457600;
    const pcm = new Float32Array(Math.ceil(samplesPerRow * _table.rows.length));
    let tonePhase = 0, noisePhase = 0, shift = 1, offset = 0;
    for (let row = 0; row < _table.rows.length; row++) {
        const [volume, noise, period] = _table.rows[row];
        const toneOn = period < 0x8000, noiseOn = noise < 128;
        const amplitude = volume ? 0.16 * 10 ** ((volume - 15) * 1.5 / 10) : 0;
        const end = Math.ceil((row + 1) * samplesPerRow);
        for (; offset < end; offset++) {
            tonePhase = (tonePhase + 125000 / (_rate * Math.max(1, period & 4095))) % 1;
            noisePhase += 125000 / (_rate * Math.max(1, noise & 31));
            while (noisePhase >= 1) {
                shift = (shift >>> 1) | (((shift ^ (shift >>> 3)) & 1) << 16);
                noisePhase--;
            }
            const high = (!toneOn || tonePhase < 0.5) && (!noiseOn || (shift & 1));
            pcm[offset] = high ? amplitude : -amplitude;
        }
    }
    return pcm;
}

export class GameAudio {
    constructor(_bank) {
        this.bank = _bank;
        this.buffers = new Map();
        this.voices = new Map();
    }

    async Enable() {
        this.context ??= new AudioContext();
        await this.context.resume();
    }

    Play(_slot, _name) {
        if (this.muted || this.context?.state !== "running") return;
        const table = this.bank.tables[_name];
        if (!table) return;
        if (!this.buffers.has(_name)) {
            const pcm = RenderEffect(table, this.context.sampleRate);
            const buffer = this.context.createBuffer(1, pcm.length, this.context.sampleRate);
            buffer.copyToChannel(pcm, 0);
            this.buffers.set(_name, buffer);
        }
        this.voices.get(_slot)?.stop();
        const voice = this.context.createBufferSource();
        voice.buffer = this.buffers.get(_name);
        voice.connect(this.context.destination);
        voice.onended = () => {
            voice.disconnect();
            if (this.voices.get(_slot) === voice) this.voices.delete(_slot);
        };
        this.voices.set(_slot, voice);
        voice.start();
    }
}
