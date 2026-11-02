import { PADS } from "./game.ts";
export class Instrument {
  private context?: AudioContext;
  private voices = new Set<OscillatorNode>();
  note(pad: number) {
    try {
      this.context ??= new AudioContext();
      const ctx = this.context;
      if (ctx.state === "closed") return;
      void ctx.resume().catch(() => {});
      const osc = ctx.createOscillator(),
        gain = ctx.createGain();
      osc.type = pad === 3 ? "triangle" : "sine";
      osc.frequency.value = PADS[pad].hz;
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.38);
      osc.connect(gain);
      gain.connect(ctx.destination);
      this.voices.add(osc);
      osc.onended = () => {
        this.voices.delete(osc);
        osc.disconnect();
        gain.disconnect();
      };
      osc.start();
      osc.stop(ctx.currentTime + 0.4);
    } catch {
      /* The visual game remains playable without Web Audio. */
    }
  }
  stop() {
    for (const osc of this.voices) {
      try {
        osc.stop();
      } catch {
        /* Already stopped. */
      }
    }
    this.voices.clear();
  }
  destroy() {
    this.stop();
    void this.context?.close().catch(() => {});
  }
}
