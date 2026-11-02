type Timer = ReturnType<typeof setTimeout>;
export class SequencePlayer {
  private timers: Timer[] = [];
  private generation = 0;
  private schedule: typeof setTimeout;
  private clear: typeof clearTimeout;
  constructor(
    schedule: typeof setTimeout = globalThis.setTimeout.bind(globalThis),
    clear: typeof clearTimeout = globalThis.clearTimeout.bind(globalThis),
  ) {
    this.schedule = schedule;
    this.clear = clear;
  }
  cancel() {
    this.generation++;
    for (const timer of this.timers) this.clear(timer);
    this.timers = [];
  }
  play(
    notes: readonly number[],
    interval: number,
    onNote: (pad: number | null, index: number) => void,
    onDone: () => void,
  ) {
    this.cancel();
    const token = this.generation;
    const later = (fn: () => void, delay: number) =>
      this.timers.push(
        this.schedule(() => {
          if (token === this.generation) fn();
        }, delay),
      );
    notes.forEach((pad, i) => {
      later(() => onNote(pad, i), 400 + i * interval);
      later(() => onNote(null, i), 400 + i * interval + interval * 0.65);
    });
    later(
      () => {
        this.timers = [];
        onDone();
      },
      400 + notes.length * interval,
    );
  }
}
