import { SeededRng } from "./prng.js";

export interface Arbitrary<T> {
  generate(rng: SeededRng): T;
  shrink?(value: T): T[];
}

export function arbInt(min: number, max: number): Arbitrary<number> {
  return {
    generate: (rng) => rng.int(min, max),
    shrink(v) {
      if (v === 0 || (min > 0 && v === min)) return [];
      const target = min <= 0 && max >= 0 ? 0 : min;
      const mid = Math.trunc((v + target) / 2);
      const step = v > target ? v - 1 : v + 1;
      const out = [target];
      if (mid !== v && mid !== target) out.push(mid);
      if (step !== v && step !== target && step !== mid) out.push(step);
      return out;
    },
  };
}

export function arbFloat(min: number, max: number): Arbitrary<number> {
  return {
    generate: (rng) => rng.float(min, max),
    shrink(v) {
      if (Math.abs(v) < 1e-6) return [];
      return [Number((v * 0.5).toFixed(4)), 0].filter((c) => c >= min && c <= max);
    },
  };
}

export function arbLngLatMA(): Arbitrary<readonly [number, number]> {
  return {
    generate: (rng) => [Number(rng.float(-16.5, -1.5).toFixed(4)), Number(rng.float(21.5, 35.8).toFixed(4))],
  };
}

export function arbOneOf<T>(values: readonly T[]): Arbitrary<T> {
  return { generate: (rng) => rng.pick(values) };
}

export function arbString(maxLen = 24, alphabet = "abcdefghijklmnopqrstuvwxyz0123456789 "): Arbitrary<string> {
  return {
    generate(rng) {
      const len = rng.int(0, maxLen);
      let s = "";
      for (let i = 0; i < len; i++) s += alphabet[rng.int(0, alphabet.length - 1)];
      return s;
    },
    shrink(v) {
      if (v.length === 0) return [];
      return ["", v.slice(0, Math.floor(v.length / 2)), v.slice(1)];
    },
  };
}

export function arbArray<T>(item: Arbitrary<T>, minLen = 0, maxLen = 16): Arbitrary<T[]> {
  return {
    generate(rng) {
      const len = rng.int(minLen, maxLen);
      const out: T[] = [];
      for (let i = 0; i < len; i++) out.push(item.generate(rng));
      return out;
    },
    shrink(arr) {
      if (arr.length <= minLen) return [];
      const half = Math.max(minLen, Math.floor(arr.length / 2));
      return [arr.slice(0, half), arr.slice(1)];
    },
  };
}

export interface PropertyRunResult<T> {
  readonly passed: boolean;
  readonly runs: number;
  readonly seed: number;
  readonly counterexample?: T;
  readonly shrunkCounterexample?: T;
  readonly error?: string;
}

/** Run a deterministic property-based check with basic counterexample shrinking. */
export function forAll<T>(
  arb: Arbitrary<T>,
  predicate: (value: T) => boolean | void,
  options: { runs?: number; seed?: number; maxShrinkSteps?: number } = {}
): PropertyRunResult<T> {
  const runs = options.runs ?? 100;
  const seed = options.seed ?? 0x2026_1220;
  const maxShrink = options.maxShrinkSteps ?? 100;
  const rng = new SeededRng(seed);

  const testOne = (val: T): { ok: boolean; err?: string } => {
    try {
      const res = predicate(val);
      return res === false ? { ok: false, err: "Predicate returned false" } : { ok: true };
    } catch (e) {
      return { ok: false, err: e instanceof Error ? e.message : String(e) };
    }
  };

  for (let i = 0; i < runs; i++) {
    const val = arb.generate(rng);
    const outcome = testOne(val);
    if (!outcome.ok) {
      let best = val;
      if (arb.shrink) {
        let steps = 0;
        let improved = true;
        while (improved && steps < maxShrink) {
          improved = false;
          for (const cand of arb.shrink(best)) {
            steps++;
            if (!testOne(cand).ok) {
              best = cand;
              improved = true;
              break;
            }
          }
        }
      }
      return {
        passed: false,
        runs: i + 1,
        seed,
        counterexample: val,
        shrunkCounterexample: best,
        error: outcome.err ?? "Property failed",
      };
    }
  }
  return { passed: true, runs, seed };
}
