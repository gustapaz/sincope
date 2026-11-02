import test from "node:test";
import assert from "node:assert/strict";
import { SequencePlayer } from "../src/player.ts";
function fake() {
  let clock = 0,
    id = 0;
  const tasks = new Map<number, { at: number; fn: () => void }>();
  const callbacks: (() => void)[] = [];
  return {
    tasks,
    callbacks,
    schedule: ((fn: () => void, delay = 0) => {
      tasks.set(++id, { at: clock + delay, fn });
      callbacks.push(fn);
      return id;
    }) as unknown as typeof setTimeout,
    clear: ((id: number) => tasks.delete(id)) as unknown as typeof clearTimeout,
    run() {
      while (tasks.size) {
        const [key, t] = [...tasks].sort((a, b) => a[1].at - b[1].at)[0];
        clock = t.at;
        tasks.delete(key);
        t.fn();
      }
    },
    next() {
      const [key, t] = [...tasks].sort((a, b) => a[1].at - b[1].at)[0];
      clock = t.at;
      tasks.delete(key);
      t.fn();
    },
  };
}
test("player presents every note then silence and ends once after complete duration", () => {
  const f = fake(),
    p = new SequencePlayer(f.schedule, f.clear),
    events: unknown[] = [];
  p.play(
    [2, 4, 1],
    500,
    (n, i) => events.push([n, i]),
    () => events.push("done"),
  );
  f.run();
  assert.deepEqual(events, [
    [2, 0],
    [null, 0],
    [4, 1],
    [null, 1],
    [1, 2],
    [null, 2],
    "done",
  ]);
  assert.equal(f.tasks.size, 0);
});
test("cancelling removes timers and stale callbacks cannot change state", () => {
  const f = fake(),
    p = new SequencePlayer(f.schedule, f.clear),
    events: unknown[] = [];
  p.play(
    [1, 2],
    500,
    (n) => events.push(n),
    () => events.push("done"),
  );
  f.next();
  p.cancel();
  assert.equal(f.tasks.size, 0);
  for (const fn of f.callbacks) fn();
  assert.deepEqual(events, [1]);
});
test("starting a new playback cancels the previous generation", () => {
  const f = fake(),
    p = new SequencePlayer(f.schedule, f.clear),
    events: unknown[] = [];
  p.play(
    [1, 2],
    500,
    (n) => events.push(n),
    () => events.push("old"),
  );
  const stale = [...f.callbacks];
  p.play(
    [4],
    720,
    (n) => events.push(n),
    () => events.push("new"),
  );
  for (const fn of stale) fn();
  f.run();
  assert.deepEqual(events, [4, null, "new"]);
});
test("repeated cancel and restart never accumulate concurrent sequences", () => {
  const f = fake(),
    p = new SequencePlayer(f.schedule, f.clear);
  let done = 0;
  for (let i = 0; i < 10; i++) {
    p.play(
      [0, 1, 2],
      500,
      () => {},
      () => done++,
    );
    p.cancel();
  }
  p.cancel();
  assert.equal(f.tasks.size, 0);
  p.play(
    [3],
    500,
    () => {},
    () => done++,
  );
  f.run();
  assert.equal(done, 1);
});
