// Erzeugt die Namensbremse (src/woerterbuecher/namensbremse.ts) aus Wikidata (CC0).
//
// Aufruf: npm run namensbremse:erzeugen [-- --neu]     --neu: Rohdaten neu laden statt aus .cache/
// Rohdaten (nicht im Repository): .cache/woerterbuecher/wikidata/, geladen über die öffentliche Abfrage QLever
// (Universität Freiburg) – alle Datenobjekte „Familienname“ (Q101352) und „Vorname“ (Q202444) samt Unterklassen.
//
// Die Liste dient NUR als Bremse: Ein Wort darin gilt in Stufe 1 nie als „nur englisches Wort“. Sie erkennt keine Namen.
// Gefragt wird sie ausschließlich für Wörter der englischen Liste; ausgeliefert wird deshalb nur die Schnittmenge.
// Nach jeder Änderung an englisch.ts neu erzeugen.
import { existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ladeWoerterbuecher, W } from '../src/stufe1/werkzeuge.ts';
import { normal } from '../src/woerterbuecher/hilfen.ts';
import { vorderkodiert } from './vorderkodiert.ts';

const wurzel = join(dirname(fileURLToPath(import.meta.url)), '..');
const roh = join(wurzel, '.cache', 'woerterbuecher', 'wikidata');
mkdirSync(roh, { recursive: true });
const neu = process.argv.includes('--neu');

const KLASSEN = { familienname: 'Q101352', vorname: 'Q202444' };
/** Bezeichnungen in Sprachen mit lateinischer Schrift ("mul" = alle Sprachen) und die Schreibweise in der Ursprungssprache */
const FELDER: Record<string, string> = { mul: '@mul@rdfs:label', en: '@en@rdfs:label', de: '@de@rdfs:label', fr: '@fr@rdfs:label', es: '@es@rdfs:label', nl: '@nl@rdfs:label', nativ: 'wdt:P1705' };

/** Lädt eine Abfrage; der Dienst erlaubt 30 s Rechenzeit je Minute, bei Ablehnung wird gewartet. */
async function lade(datei: string, klasse: string, feld: string): Promise<void> {
  const query = `PREFIX wdt: <http://www.wikidata.org/prop/direct/>
PREFIX wd: <http://www.wikidata.org/entity/>
PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
SELECT ?l WHERE { ?c wdt:P279* wd:${klasse} . ?x wdt:P31 ?c . ?x ${feld} ?l }`;
  for (let versuch = 1; versuch <= 8; versuch++) {
    const r = await fetch('https://qlever.dev/api/wikidata', { method: 'POST', headers: { Accept: 'text/tab-separated-values', 'User-Agent': 'wortlisten-skript/1.0' }, body: new URLSearchParams({ query }) });
    const text = await r.text();
    if (r.ok && text.startsWith('?l\n') && !text.includes('"exception"')) {
      writeFileSync(`${datei}.teil`, text);
      renameSync(`${datei}.teil`, datei);
      return;
    }
    console.log(`  ${datei.split(/[\\/]/).pop()}: HTTP ${r.status}, neuer Versuch in 25 s`);
    await new Promise((f) => setTimeout(f, 25_000));
  }
  throw new Error(`Nicht geladen: ${datei}`);
}

await ladeWoerterbuecher();
const namen = new Set<string>();
let eintraege = 0;
let stand = 0;
for (const [art, klasse] of Object.entries(KLASSEN)) {
  for (const [feld, pfad] of Object.entries(FELDER)) {
    const datei = join(roh, `${art}-${feld}.tsv`);
    if (neu || !existsSync(datei)) await lade(datei, klasse, pfad);
    stand = Math.max(stand, statSync(datei).mtimeMs);
    const zeilen = readFileSync(datei, 'utf8').split('\n').slice(1);
    for (const z of zeilen) {
      const name = z.replace(/^"/, '').replace(/"(?:@[\w-]+)?$/, '').replace(/\s*\(.*$/, '');
      if (!/^[\p{Script=Latin}\p{M}\s.'’ʼ-]+$/u.test(name)) continue;
      eintraege++;
      // auch die Teile mehrteiliger Namen
      for (const t of [name, ...name.split(/[\s-]+/)]) if (t) namen.add(normal(t).replace(/['’ʼ.]/g, ''));
    }
    console.log(`${art}-${feld}: ${zeilen.length} Zeilen`);
  }
}
if (namen.size < 400_000) throw new Error(`Nur ${namen.size} Namen – Rohdaten unvollständig?`);
const liste = [...W.englisch].filter((w) => namen.has(w)).sort();
const ziel = join(wurzel, 'src', 'woerterbuecher', 'namensbremse.ts');
writeFileSync(
  ziel,
  `// Erzeugt von scripts/erzeuge-namensbremse.ts – nicht von Hand ändern.
// Quelle: Wikidata, Datenobjekte „Familienname“ und „Vorname“ in lateinischer Schrift, CC0 1.0. Abruf ${new Date(stand).toISOString().slice(0, 10)}.
// Nur die Wörter, die zugleich in englisch.ts stehen (andere werden nie nachgeschlagen). NUR als Bremse: Ein Wort von
// hier gilt nie als „nur englisches Wort“. Nicht zur Erkennung von Namen verwenden.
//
// Format: sortiert, vorderkodiert (erstes Zeichen = Länge des gemeinsamen Präfixes, 0–9a–z).
// ${liste.length} Wörter (aus ${namen.size} Namensformen).

export const NAMENSBREMSE_KODIERT: string = ${JSON.stringify(vorderkodiert(liste))};
`,
);
console.log(`namensbremse.ts: ${liste.length} Wörter (${Math.round(statSync(ziel).size / 1024)} kB) aus ${namen.size} Namensformen (${eintraege} Einträge)`);
for (const w of process.argv.slice(2).filter((x) => !x.startsWith('--'))) console.log(`  ${w}: ${namen.has(normal(w)) ? 'Name' : '–'}${W.englisch.has(normal(w)) ? ', englisch' : ''}`);
