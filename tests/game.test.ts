import test from "node:test";
import assert from "node:assert/strict";
import {
  MODES,
  createGame,
  normalizeSeed,
  sequence,
  phrase,
  answer,
  reversed,
  start,
  listeningDone,
  hit,
  advance,
  repeat,
  pause,
  resume,
  readSave,
  record,
} from "../src/game.ts";
import type { Game, Mode } from "../src/game.ts";
const complete = (g: Game) =>
  answer(g).reduce((state, pad) => hit(state, pad), g);
test("seed is bounded and deterministic without adjacent equal notes", () => {
  for (const seed of [1, 6143, 999999, -1, Infinity]) {
    const notes = sequence(seed, 10);
    assert.equal(notes.length, 10);
    assert.deepEqual(notes, sequence(seed, 10));
    notes.forEach((n, i) => {
      assert(n >= 0 && n <= 4);
      if (i) assert.notEqual(n, notes[i - 1]);
    });
  }
  assert.equal(normalizeSeed(NaN), 6143);
  assert.equal(normalizeSeed(0), 1);
  assert.equal(normalizeSeed(1e9), 999999);
});
test("both complete campaigns are finite, reach victory and have exact maximum scores", () => {
  for (const mode of ["sereno", "contratempo"] as Mode[]) {
    let g = start(createGame(mode));
    for (let r = 0; r < MODES[mode].rounds; r++) {
      assert.equal(g.round, r);
      g = complete(listeningDone(g));
      if (r < MODES[mode].rounds - 1) {
        assert.equal(g.phase, "between");
        g = advance(g);
      }
    }
    assert.equal(g.phase, "won");
    assert.equal(g.score, mode === "sereno" ? 3900 : 5600);
    assert.equal(g.errors, 0);
    assert.strictEqual(hit(g, 0), g);
  }
});
test("sereno inverts only 3 and 6; contratempo inverts even phrases", () => {
  for (const mode of ["sereno", "contratempo"] as Mode[]) {
    for (let round = 0; round < MODES[mode].rounds; round++) {
      const g = { ...createGame(mode), round };
      const reverse =
        mode === "sereno" ? round === 2 || round === 5 : round % 2 === 1;
      assert.equal(reversed(g), reverse);
      assert.deepEqual(answer(g), reverse ? phrase(g).reverse() : phrase(g));
    }
  }
});
test("each new round extends the original prefix by exactly one note", () => {
  const g = createGame();
  for (let round = 1; round < 6; round++) {
    const a = phrase({ ...g, round: round - 1 }),
      b = phrase({ ...g, round });
    assert.equal(b.length, a.length + 1);
    assert.deepEqual(b.slice(0, -1), a);
  }
});
test("input is accepted only in response phase and valid range", () => {
  const g = createGame();
  assert.strictEqual(hit(g, 0), g);
  const input = listeningDone(start(g));
  for (const bad of [-1, 5, 1.5, NaN])
    assert.strictEqual(hit(input, bad), input);
  assert.strictEqual(advance(input), input);
  assert.strictEqual(listeningDone(input), input);
});
test("correct partial response advances progress without points", () => {
  const g = listeningDone(start(createGame())),
    n = hit(g, answer(g)[0]);
  assert.equal(n.progress, 1);
  assert.equal(n.score, 0);
  assert.equal(g.progress, 0);
});
test("error clears the prefix, consumes one life, keeps phrase and permits retry", () => {
  const g = listeningDone(start(createGame()));
  const partial = hit(g, answer(g)[0]);
  const n = hit(partial, (answer(g)[1] + 1) % 5);
  assert.equal(n.phase, "retry");
  assert.equal(n.errors, 1);
  assert.equal(n.progress, 0);
  assert.equal(n.roundErrors, 1);
  const retried = repeat(n);
  assert.equal(retried.phase, "listening");
  assert.equal(retried.assisted, false);
  assert.deepEqual(phrase(retried), phrase(g));
  assert.equal(complete(listeningDone(retried)).score, 300);
});
test("three errors terminate the session and cannot be replayed for extra score", () => {
  let g = listeningDone(start(createGame()));
  for (let i = 0; i < 3; i++) {
    g = hit(g, (answer(g)[0] + 1) % 5);
    if (i < 2) g = listeningDone(repeat(g));
  }
  assert.equal(g.phase, "lost");
  assert.equal(g.errors, 3);
  assert.equal(g.score, 0);
  assert.strictEqual(repeat(g), g);
  assert.strictEqual(hit(g, 1), g);
});
test("voluntary replay marks guided session and clears partial progress", () => {
  let g = listeningDone(start(createGame()));
  g = hit(g, answer(g)[0]);
  const replay = repeat(g);
  assert.equal(replay.assisted, true);
  assert.equal(replay.progress, 0);
  assert.equal(replay.errors, 0);
  assert.deepEqual(phrase(replay), phrase(g));
});
test("completed phrase scores once and next round resets only round errors/progress", () => {
  const g = complete(listeningDone(start(createGame())));
  assert.equal(g.score, 400);
  assert.strictEqual(hit(g, 0), g);
  const n = advance(g);
  assert.equal(n.round, 1);
  assert.equal(n.progress, 0);
  assert.equal(n.score, 400);
  assert.equal(n.phase, "listening");
});
test("pause preserves response progress; listening resumes as listening; repeated pause is inert", () => {
  let g = listeningDone(start(createGame()));
  g = hit(g, answer(g)[0]);
  const p = pause(g);
  assert.equal(p.phase, "paused");
  assert.strictEqual(pause(p), p);
  assert.strictEqual(hit(p, 1), p);
  const r = resume(p);
  assert.equal(r.progress, 1);
  assert.equal(r.phase, "input");
  assert.equal(r.assisted, false);
  assert.equal(resume(pause(start(createGame()))).phase, "listening");
});
test("new session resets errors score assistance and keeps reproducible seed", () => {
  const g = createGame("contratempo", 44);
  assert.equal(g.phase, "ready");
  assert.equal(g.errors, 0);
  assert.equal(g.score, 0);
  assert.equal(g.progress, 0);
  assert.equal(g.assisted, false);
  assert.deepEqual(g.sequence, createGame("contratempo", 44).sequence);
  assert.throws(() => createGame("bad" as Mode), RangeError);
});
test("save rejects corrupt schema and filters unsafe scores/preferences", () => {
  for (const raw of [null, "bad", "null", "{}", '{"version":2}'])
    assert.deepEqual(readSave(raw).best, {});
  const s = readSave(
    '{"version":1,"sound":"true","reduced":true,"best":{"sereno-solo":-1,"sereno-guided":3900,"contratempo-solo":999999,"other":4},"wins":{"sereno":-1,"contratempo":4}}',
  );
  assert.equal(s.sound, false);
  assert.equal(s.reduced, true);
  assert.deepEqual(s.best, { "sereno-guided": 3900 });
  assert.deepEqual(s.wins, { sereno: 0, contratempo: 4 });
});
test("records separate modes and solo/guided, keep maximum and never mutate baseline", () => {
  const base = readSave(null),
    g = { ...createGame(), phase: "won" as const, score: 3900 };
  assert.strictEqual(record(base, createGame()), base);
  const one = record(base, g);
  assert.equal(one.best["sereno-solo"], 3900);
  assert.equal(base.wins.sereno, 0);
  assert.equal(record(one, { ...g, score: 3000 }).best["sereno-solo"], 3900);
  const guided = record(one, { ...g, assisted: true, score: 3500 });
  assert.equal(guided.best["sereno-guided"], 3500);
  assert.equal(guided.best["sereno-solo"], 3900);
  assert.equal(guided.wins.sereno, 2);
});
