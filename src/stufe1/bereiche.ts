// Schnelle Überschneidungsabfragen für Stellen [start, ende): statt jede Stelle mit allen anderen zu vergleichen
// (quadratisch in der Textlänge), sortiert und mit Binärsuche.

interface Stelle {
  start: number;
  ende: number;
}

/** Erste Position i in a (aufsteigend nach start), an der a[i].start >= x. */
function abStart<T extends Stelle>(a: T[], x: number): number {
  let lo = 0, hi = a.length;
  while (lo < hi) {
    const m = (lo + hi) >> 1;
    if (a[m].start < x) lo = m + 1;
    else hi = m;
  }
  return lo;
}

/** Feste Menge von Stellen (dürfen sich überschneiden): Gibt es eine, die [start, ende) überschneidet? */
export class Bereiche {
  private readonly s: Stelle[];
  /** maxEnde[i] = größtes Ende unter s[0..i) */
  private readonly maxEnde: number[];
  constructor(stellen: readonly Stelle[]) {
    this.s = [...stellen].sort((a, b) => a.start - b.start);
    this.maxEnde = [-Infinity];
    for (const x of this.s) this.maxEnde.push(Math.max(this.maxEnde[this.maxEnde.length - 1], x.ende));
  }
  get leer(): boolean {
    return this.s.length === 0;
  }
  /** Wie stellen.some((s) => s.start < q.ende && q.start < s.ende) */
  ueberlappt(q: Stelle): boolean {
    if (!this.s.length) return false;
    return this.maxEnde[abStart(this.s, q.ende)] > q.start;
  }
}

/** Wachsende Menge sich nicht überschneidender Stellen (angenommene Funde). */
export class Belegt {
  private readonly s: Stelle[] = [];
  /** Wie belegt.some((a) => a.start < q.ende && q.start < a.ende) */
  ueberlappt(q: Stelle): boolean {
    const i = abStart(this.s, q.start);
    if (i < this.s.length && this.s[i].start < q.ende) return true;
    return i > 0 && this.s[i - 1].ende > q.start;
  }
  /** Fügt eine Stelle hinzu, die keine vorhandene überschneidet. */
  fuegeHinzu(q: Stelle): void {
    this.s.splice(abStart(this.s, q.start), 0, { start: q.start, ende: q.ende });
  }
}

/**
 * Stellen in der Reihenfolge, in der sie hinzukamen, nach Textposition auffindbar (Raster aus Blöcken von 256
 * Zeichen). Entfernen markiert nur; liste() gibt die verbliebenen in Einfügereihenfolge.
 */
export class Raster<T extends Stelle> {
  private readonly bloecke = new Map<number, T[]>();
  private readonly reihe = new Map<T, number>();
  private readonly weg = new Set<T>();
  private n = 0;
  constructor(stellen: Iterable<T> = []) {
    for (const x of stellen) this.dazu(x);
  }
  dazu(x: T): void {
    this.reihe.set(x, this.n++);
    for (let b = x.start >> 8; b <= (Math.max(x.start, x.ende - 1) >> 8); b++) {
      const l = this.bloecke.get(b);
      if (l) l.push(x);
      else this.bloecke.set(b, [x]);
    }
  }
  entferne(x: T): void {
    this.weg.add(x);
  }
  /** Verbliebene Stellen, die [start, ende) überschneiden, in Einfügereihenfolge */
  ueberlappend(q: Stelle): T[] {
    const aus = new Set<T>();
    for (let b = q.start >> 8; b <= ((q.ende - 1) >> 8); b++) {
      for (const x of this.bloecke.get(b) ?? []) if (!this.weg.has(x) && x.start < q.ende && q.start < x.ende) aus.add(x);
    }
    return [...aus].sort((a, b) => this.reihe.get(a)! - this.reihe.get(b)!);
  }
  /** Alle verbliebenen Stellen in Einfügereihenfolge */
  liste(): T[] {
    return [...this.reihe.keys()].filter((x) => !this.weg.has(x));
  }
}
