/** Zerlegt eine durch Leerraum getrennte Wortliste. */
export function liste(s: string): string[] {
  return s.split(/\s+/).filter(Boolean);
}

/** Normalisiert für Wörterbuchvergleiche: klein, ä→ae, ö→oe, ü→ue, ß→ss, Akzente entfernt. */
export function normal(s: string): string {
  return s
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ı/g, 'i')
    .replace(/ł/g, 'l')
    .replace(/đ/g, 'd');
}

export function menge(...listen: string[][]): Set<string> {
  const m = new Set<string>();
  for (const l of listen) for (const w of l) m.add(normal(w));
  return m;
}

/** Zerlegt eine zeilenweise Liste (für Namen mit Leerzeichen, z. B. "Bad Dürkheim"). */
export function zeilen(s: string): string[] {
  return s.split('\n').map((z) => z.trim()).filter(Boolean);
}
