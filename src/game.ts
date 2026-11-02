export type Mode = "sereno" | "contratempo";
export type Phase =
  | "ready"
  | "listening"
  | "input"
  | "between"
  | "retry"
  | "won"
  | "lost"
  | "paused";
export const MODES = {
  sereno: { name: "Sereno", rounds: 6, base: 3, interval: 720 },
  contratempo: { name: "Contratempo", rounds: 7, base: 4, interval: 500 },
} as const;
export const PADS = [
  { name: "Pulso", symbol: "●", color: "#c86643", hz: 261.63 },
  { name: "Brisa", symbol: "≈", color: "#769a7a", hz: 293.66 },
  { name: "Gota", symbol: "◒", color: "#879dd1", hz: 329.63 },
  { name: "Faísca", symbol: "✳", color: "#dba943", hz: 392 },
  { name: "Névoa", symbol: "∩", color: "#c48da3", hz: 440 },
] as const;
export interface Game {
  mode: Mode;
  seed: number;
  round: number;
  sequence: number[];
  phase: Phase;
  previous: "listening" | "input" | null;
  progress: number;
  errors: number;
  roundErrors: number;
  score: number;
  assisted: boolean;
}
export function normalizeSeed(n: number): number {
  return Number.isFinite(n)
    ? Math.max(1, Math.min(999999, Math.floor(n)))
    : 6143;
}
export function sequence(seed: number, length: number): number[] {
  let value = normalizeSeed(seed) >>> 0;
  const result: number[] = [];
  for (let i = 0; i < length; i++) {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
    let pad = value % 5;
    if (pad === result.at(-1)) pad = (pad + 1 + ((value >>> 16) % 4)) % 5;
    result.push(pad);
  }
  return result;
}
export function createGame(mode: Mode = "sereno", seed = 6143): Game {
  if (!Object.hasOwn(MODES, mode)) throw new RangeError("Modo inválido");
  return {
    mode,
    seed: normalizeSeed(seed),
    round: 0,
    sequence: sequence(seed, MODES[mode].base + MODES[mode].rounds - 1),
    phase: "ready",
    previous: null,
    progress: 0,
    errors: 0,
    roundErrors: 0,
    score: 0,
    assisted: false,
  };
}
export function phrase(g: Game): number[] {
  return g.sequence.slice(0, MODES[g.mode].base + g.round);
}
export function reversed(g: Game): boolean {
  return g.mode === "sereno" ? (g.round + 1) % 3 === 0 : g.round % 2 === 1;
}
export function answer(g: Game): number[] {
  const p = phrase(g);
  return reversed(g) ? p.reverse() : p;
}
export function start(g: Game): Game {
  return g.phase === "ready" ? { ...g, phase: "listening" } : g;
}
export function listeningDone(g: Game): Game {
  return g.phase === "listening" ? { ...g, phase: "input", progress: 0 } : g;
}
export function hit(g: Game, pad: number): Game {
  if (g.phase !== "input" || !Number.isInteger(pad) || pad < 0 || pad > 4)
    return g;
  const expected = answer(g);
  if (pad !== expected[g.progress]) {
    const errors = g.errors + 1;
    return {
      ...g,
      errors,
      roundErrors: g.roundErrors + 1,
      progress: 0,
      phase: errors >= 3 ? "lost" : "retry",
    };
  }
  const progress = g.progress + 1;
  if (progress < expected.length) return { ...g, progress };
  return {
    ...g,
    progress,
    score: g.score + expected.length * 100 + (g.roundErrors === 0 ? 100 : 0),
    phase: g.round === MODES[g.mode].rounds - 1 ? "won" : "between",
  };
}
export function advance(g: Game): Game {
  return g.phase === "between"
    ? {
        ...g,
        round: g.round + 1,
        roundErrors: 0,
        progress: 0,
        phase: "listening",
      }
    : g;
}
export function repeat(g: Game): Game {
  if (g.phase !== "input" && g.phase !== "retry") return g;
  return {
    ...g,
    phase: "listening",
    progress: 0,
    assisted: g.assisted || g.phase === "input",
  };
}
export function pause(g: Game): Game {
  return g.phase === "input" || g.phase === "listening"
    ? { ...g, previous: g.phase, phase: "paused" }
    : g;
}
export function resume(g: Game): Game {
  return g.phase === "paused"
    ? { ...g, phase: g.previous ?? "input", previous: null }
    : g;
}
export interface Save {
  version: 1;
  sound: boolean;
  reduced: boolean;
  best: Record<string, number>;
  wins: Record<Mode, number>;
}
export function readSave(raw: string | null): Save {
  const base: Save = {
    version: 1,
    sound: false,
    reduced: false,
    best: {},
    wins: { sereno: 0, contratempo: 0 },
  };
  try {
    const v = JSON.parse(raw ?? "null");
    if (v?.version !== 1) return base;
    for (const m of ["sereno", "contratempo"] as Mode[]) {
      for (const category of ["solo", "guided"]) {
        const key = `${m}-${category}`,
          n = v.best?.[key];
        if (Number.isInteger(n) && n >= 0 && n <= 5600) base.best[key] = n;
      }
      const wins = v.wins?.[m];
      base.wins[m] =
        Number.isInteger(wins) && wins >= 0 && wins <= 999999 ? wins : 0;
    }
    return { ...base, sound: v.sound === true, reduced: v.reduced === true };
  } catch {
    return base;
  }
}
export function record(save: Save, g: Game): Save {
  if (g.phase !== "won") return save;
  const key = `${g.mode}-${g.assisted ? "guided" : "solo"}`;
  return {
    ...save,
    best: { ...save.best, [key]: Math.max(save.best[key] ?? 0, g.score) },
    wins: { ...save.wins, [g.mode]: Math.min(999999, save.wins[g.mode] + 1) },
  };
}
