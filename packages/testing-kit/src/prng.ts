/** Deterministic seeded Mulberry32 PRNG for reproducible tests and fixtures. */
export class SeededRng {
  private state: number;

  constructor(seed = 0x2024_0901) {
    this.state = seed >>> 0;
  }

  /** Uniform float in [0, 1). */
  public next(): number {
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(this.state ^ (this.state >>> 15), 1 | this.state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /** Integer in [min, max] inclusive. */
  public int(min: number, max: number): number {
    const lo = Math.ceil(Math.min(min, max));
    const hi = Math.floor(Math.max(min, max));
    return lo + Math.floor(this.next() * (hi - lo + 1));
  }

  /** Float in [min, max). */
  public float(min: number, max: number): number {
    return min + this.next() * (max - min);
  }

  public chance(probability: number): boolean {
    return this.next() < probability;
  }

  public pick<T>(items: readonly T[]): T {
    if (items.length === 0) throw new Error("SeededRng.pick: empty array");
    return items[this.int(0, items.length - 1)]!;
  }

  public weightedPick<T>(entries: ReadonlyArray<{ readonly value: T; readonly weight: number }>): T {
    const total = entries.reduce((s, e) => s + Math.max(0, e.weight), 0);
    if (total <= 0) throw new Error("SeededRng.weightedPick: non-positive total weight");
    let r = this.next() * total;
    for (const e of entries) {
      r -= Math.max(0, e.weight);
      if (r <= 0) return e.value;
    }
    return entries[entries.length - 1]!.value;
  }

  public shuffle<T>(items: readonly T[]): T[] {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = this.int(0, i);
      const tmp = copy[i]!;
      copy[i] = copy[j]!;
      copy[j] = tmp;
    }
    return copy;
  }

  /** Box-Muller standard normal sample scaled by (mean, stdDev). */
  public normal(mean = 0, stdDev = 1): number {
    const u1 = Math.max(1e-12, this.next());
    const u2 = this.next();
    const z = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
    return mean + z * stdDev;
  }

  public digits(count: number): string {
    let s = "";
    for (let i = 0; i < count; i++) s += String(this.int(0, 9));
    return s;
  }

  public uuid(): string {
    const hex = "0123456789abcdef";
    const seg = (n: number) => {
      let s = "";
      for (let i = 0; i < n; i++) s += hex[this.int(0, 15)];
      return s;
    };
    return `${seg(8)}-${seg(4)}-4${seg(3)}-${"89ab"[this.int(0, 3)]}${seg(3)}-${seg(12)}`;
  }

  /** Fork an independent child RNG derived deterministically from current state. */
  public fork(): SeededRng {
    return new SeededRng(this.int(1, 0xffffffff));
  }
}
