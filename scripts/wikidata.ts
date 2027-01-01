// Gemeinsam für die Skripte mit Wikidata-Daten (CC0): Abfrage über QLever (Universität Freiburg) und die Namensformen.
import { readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { normal } from '../src/woerterbuecher/hilfen.ts';

const PRAEFIXE = `PREFIX wdt: <http://www.wikidata.org/prop/direct/>
PREFIX wd: <http://www.wikidata.org/entity/>
PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
PREFIX skos: <http://www.w3.org/2004/02/skos/core#>
PREFIX schema: <http://schema.org/>
`;

const DIENSTE = ['https://qlever.dev/api/wikidata', 'https://query.wikidata.org/sparql'];

/** Führt eine Abfrage mit der Spalte ?l aus und speichert das Ergebnis. QLever (Universität Freiburg) begrenzt die
 *  Rechenzeit je Stunde; lehnt es ab, wird der Abfragedienst von Wikidata versucht (gleiches Format, 60 s je Abfrage),
 *  sonst gewartet. */
export async function frage(datei: string, abfrage: string): Promise<void> {
  for (let versuch = 1; versuch <= 8; versuch++) {
    const status: number[] = [];
    for (const dienst of DIENSTE) {
      const r = await fetch(dienst, { method: 'POST', headers: { Accept: 'text/tab-separated-values', 'User-Agent': 'wortlisten-skript/1.0' }, body: new URLSearchParams({ query: PRAEFIXE + abfrage }), signal: AbortSignal.timeout(180_000) }).catch(() => null);
      const text = r ? await r.text().catch(() => '') : '';
      status.push(r?.status ?? 0);
      if (r?.ok && text.startsWith('?l\n') && !text.includes('"exception"') && !text.includes('TimeoutException')) {
        writeFileSync(`${datei}.teil`, text);
        renameSync(`${datei}.teil`, datei);
        return;
      }
    }
    console.log(`  ${datei.split(/[\\/]/).pop()}: HTTP ${status.join('/')}, neuer Versuch in 25 s`);
    await new Promise((f) => setTimeout(f, 25_000));
  }
  throw new Error(`Nicht geladen: ${datei}`);
}

/** Bezeichnungen einer Namensdatei (*.tsv von erzeuge-namensbremse.ts): lateinische Schrift, ohne Klammerzusatz */
export function namenAus(datei: string): { zeilen: number; namen: string[] } {
  const zeilen = readFileSync(datei, 'utf8').split('\n').slice(1);
  const namen = zeilen.map((z) => z.replace(/^"/, '').replace(/"(?:@[\w-]+)?$/, '').replace(/\s*\(.*$/, '')).filter((n) => /^[\p{Script=Latin}\p{M}\s.'’ʼ-]+$/u.test(n));
  return { zeilen: zeilen.length, namen };
}

/** Namensformen normalisiert, auch die Teile mehrteiliger Namen */
export function namensformen(name: string): string[] {
  return [name, ...name.split(/[\s-]+/)].filter(Boolean).map((t) => normal(t).replace(/['’ʼ.]/g, ''));
}

/** Alle Namensformen aus den Rohdaten im Ordner */
export function wikidataNamen(ordner: string): Set<string> {
  const aus = new Set<string>();
  for (const d of readdirSync(ordner).filter((d) => d.endsWith('.tsv'))) for (const n of namenAus(join(ordner, d)).namen) for (const f of namensformen(n)) aus.add(f);
  return aus;
}
