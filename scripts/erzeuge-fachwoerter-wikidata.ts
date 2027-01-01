// Erzeugt die medizinisch-biologische Fachwortliste aus Wikidata (src/woerterbuecher/fachwoerter-wikidata.ts, CC0; seit 1.6.0).
//
// Aufruf: npm run fachwoerter-wikidata:erzeugen [-- --neu]     --neu: Rohdaten neu laden statt aus .cache/
//         … [-- --nur-vorhanden]   nur die schon geladenen Rohdaten verwenden (Zwischenstand, wenn der Dienst bremst)
// Der Dienst erlaubt je Nutzer 600 s Rechenzeit pro Stunde; ein vollständiger Abruf kann deshalb mehrere Läufe brauchen
// (bereits geladene Dateien werden nicht erneut abgefragt).
// Rohdaten (nicht im Repository): .cache/woerterbuecher/wikidata-fach/*.tsv, geladen über die öffentliche Abfrage QLever
// (Universität Freiburg).
//
// Inhalt: deutsche und englische Bezeichnungen, Aliasse und deutsche Wikipedia-Titel der Datenobjekte in den Klassen unten (Instanz oder Unterklasse), bei
// Erregern zusätzlich der wissenschaftliche Name von Taxa mit deutscher Bezeichnung („Klebsiella“, „Candida“ entfällt als
// Vorname). Nur Einzel- und Bindestrichwörter, Filter siehe fachfilter.ts. Die Liste wirkt nur auf die Verdachtsstellen:
// ein Wort von hier gilt dort als Fachwort, solange kein Namenszusammenhang davorsteht. Die Erkennung (Stufe 1) nutzt sie nicht.
import { existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ladeWoerterbuecher } from '../src/stufe1/werkzeuge.ts';
import { fachfilter } from './fachfilter.ts';
import { vorderkodiert } from './vorderkodiert.ts';
import { frage, namenAus } from './wikidata.ts';

const wurzel = join(dirname(fileURLToPath(import.meta.url)), '..');
const roh = join(wurzel, '.cache', 'woerterbuecher', 'wikidata-fach');
mkdirSync(roh, { recursive: true });
const neu = process.argv.includes('--neu');
const nurVorhanden = process.argv.includes('--nur-vorhanden');

/** Klassen: Instanzen (auch von Unterklassen) und Unterklassen */
export const KLASSEN: Record<string, [string, string]> = {
  protein: ['Q8054', 'Protein'],
  enzym: ['Q8047', 'Enzym'],
  hormon: ['Q11364', 'Hormon'],
  antikoerper: ['Q79460', 'Antikörper'],
  antigen: ['Q103537', 'Antigen'],
  zytokin: ['Q212354', 'Zytokin'],
  gen: ['Q7187', 'Gen'],
  zelltyp: ['Q189118', 'Zelltyp'],
  zelle: ['Q7868', 'Zelle'],
  gewebe: ['Q40397', 'Gewebe'],
  anatomie: ['Q4936952', 'anatomische Struktur'],
  organ: ['Q712378', 'Organ'],
  proteinfamilie: ['Q417841', 'Proteinfamilie'],
  biomarker: ['Q864574', 'Biomarker (auch Tumor- und immunhistochemische Marker)'],
  faerbung: ['Q2332446', 'Färbung (Färbemethode)'],
  faerbetechnik: ['Q17123268', 'Färbetechnik'],
  farbstoff: ['Q189720', 'Farbstoff'],
  erreger: ['Q170065', 'Krankheitserreger'],
};
/** Taxa (alle Unterordnungen über „übergeordnetes Taxon“) */
export const TAXA: Record<string, [string, string]> = {
  bakterien: ['Q10876', 'Bakterien'],
  pilze: ['Q764', 'Pilze'],
  riboviria: ['Q62002503', 'Viren: Riboviria'],
  duplodnaviria: ['Q91894151', 'Viren: Duplodnaviria'],
  monodnaviria: ['Q91894429', 'Viren: Monodnaviria'],
  varidnaviria: ['Q91895631', 'Viren: Varidnaviria'],
  fadenwuermer: ['Q5185', 'Fadenwürmer'],
  plattwuermer: ['Q124900', 'Plattwürmer'],
  kinetoplastea: ['Q131630', 'Kinetoplastea (Trypanosomen, Leishmanien)'],
  diplomonadida: ['Q136575', 'Diplomonadida (Giardia)'],
  trichomonadida: ['Q1653094', 'Trichomonadida'],
  plasmodium: ['Q130948', 'Plasmodium'],
  toxoplasma: ['Q9360606', 'Toxoplasma'],
  milben: ['Q19137', 'Milben'],
};

// Je Klasse zwei Abfragen: deutsche Bezeichnung und Aliasse; dazu englische Bezeichnung und Aliasse und der Titel des
// deutschen Wikipedia-Artikels – viele Eiweiß- und Markernamen sind international und haben in Wikidata keine deutsche
// Bezeichnung („Synaptophysin“, „Calretinin“, „brachyury“). Englische Allgemeinwörter entfernt der Filter.
const NAMEN = '{ ?x rdfs:label ?l . FILTER(LANG(?l) = "de") } UNION { ?x skos:altLabel ?l . FILTER(LANG(?l) = "de") }';
const EXTRA =
  '{ ?x rdfs:label ?l . FILTER(LANG(?l) = "en") } UNION { ?x skos:altLabel ?l . FILTER(LANG(?l) = "en") } UNION { ?a schema:about ?x ; schema:isPartOf <https://de.wikipedia.org/> ; schema:name ?l }';
const abfragen: [string, string, string][] = [];
for (const [k, [q]] of Object.entries(KLASSEN)) {
  const welche = `{ ?x wdt:P31/wdt:P279* wd:${q} } UNION { ?x wdt:P279+ wd:${q} }`;
  abfragen.push([k, 'haupt', `SELECT DISTINCT ?l WHERE { ${welche} ${NAMEN} }`]);
  abfragen.push([k, 'extra', `SELECT DISTINCT ?l WHERE { ${welche} ${EXTRA} }`]);
}
// Taxa: nur solche mit deutscher Bezeichnung (medizinisch und allgemein bekannte; sonst wären es Hunderttausende
// entlegene Gattungen), dazu ihr wissenschaftlicher Name
for (const [k, [q]] of Object.entries(TAXA)) {
  abfragen.push([k, 'haupt', `SELECT DISTINCT ?l WHERE { ?x rdfs:label ?d . FILTER(LANG(?d) = "de") ?x wdt:P171* wd:${q} . { ${NAMEN} } UNION { ?x wdt:P225 ?l } }`]);
}

const WORTFORM = /^\p{Lu}?[\p{Ll}\p{M}]+(?:-[\p{Ll}\p{M}\p{N}]+)*$/u;
await ladeWoerterbuecher();
const filter = fachfilter(wurzel);
const woerter = new Set<string>();
const weg: Record<string, number> = {};
const jeKlasse: Record<string, number> = {};
let eintraege = 0;
let stand = 0;
let fehlend = 0;
for (const [klasse, teil, abfrage] of abfragen) {
  // ältere Läufe haben Bezeichnung und Aliasse getrennt abgelegt (klasse-de.tsv, klasse-alias.tsv)
  const getrennt = ['de', 'alias'].map((f) => join(roh, `${klasse}-${f}.tsv`));
  const datei = join(roh, teil === 'haupt' ? `${klasse}.tsv` : `${klasse}-${teil}.tsv`);
  const dateien = teil === 'haupt' && !neu && getrennt.every((d) => existsSync(d)) ? getrennt : [datei];
  if (dateien[0] === datei && (neu || !existsSync(datei))) {
    if (nurVorhanden) { fehlend++; continue; }
    await frage(datei, abfrage);
  }
  const namen: string[] = [];
  for (const d of dateien) {
    stand = Math.max(stand, statSync(d).mtimeMs);
    for (const n of namenAus(d).namen) namen.push(n);
  }
  eintraege += namen.length;
  // Gensymbole und Abkürzungen („yfiF“, „PTEN“, „acoD“) sind keine Wörter: nur Schreibweisen ohne Großbuchstaben im
  // Wortinneren. Englische Bezeichnungen, Wikipedia-Titel und Gene zusätzlich erst ab 6 Buchstaben – darunter sind es fast
  // nur Gen- und Proteinkürzel bakterieller Gene („akgr“, „clpa“).
  const lang = teil === 'extra' || klasse === 'gen';
  for (const b of namen) {
    if (!WORTFORM.test(b.trim()) || (lang && b.replace(/[^\p{L}]/gu, '').length < 6)) {
      weg.form = (weg.form ?? 0) + 1;
      continue;
    }
    const r = filter.pruefe(b);
    if ('weg' in r) {
      weg[r.weg] = (weg[r.weg] ?? 0) + 1;
      continue;
    }
    // deutsche Schreibweise der Vorsilben Cyto-/Cysto- ("cytokeratin" → "zytokeratin")
    const varianten = [r.ok, ...(/^cy(?:t|st)/.test(r.ok) ? [`z${r.ok.slice(1)}`] : [])];
    for (const v of varianten) {
      const p = v === r.ok ? r : filter.pruefe(v);
      if (!('ok' in p)) continue;
      if (!woerter.has(p.ok)) jeKlasse[klasse] = (jeKlasse[klasse] ?? 0) + 1;
      woerter.add(p.ok);
    }
  }
}
if (fehlend) console.log(`Zwischenstand: ${fehlend} Abfragen fehlen noch`);
if (!fehlend && woerter.size < 5000) throw new Error(`Nur ${woerter.size} Fachwörter – Rohdaten unvollständig?`);
const liste = [...woerter].sort();
const ziel = join(wurzel, 'src', 'woerterbuecher', 'fachwoerter-wikidata.ts');
writeFileSync(
  ziel,
  `// Erzeugt von scripts/erzeuge-fachwoerter-wikidata.ts – nicht von Hand ändern.
// Quelle: Wikidata, deutsche und englische Bezeichnungen, Aliasse und deutsche Wikipedia-Titel medizinisch-biologischer
// Klassen (Eiweiße, Gene, Zellen, Gewebe, Anatomie, Marker, Färbungen, Erreger), wissenschaftliche Namen von Erreger-Taxa;
// CC0 1.0. Abruf ${new Date(stand).toISOString().slice(0, 10)}.
// Nur für die Verdachtsstellen (kein Einfluss auf die Erkennung). Ohne Vor-, Familien- und Ortsnamen.
//
// Format: sortiert, normalisiert, vorderkodiert (erstes Zeichen = Länge des gemeinsamen Präfixes, 0–9a–z).
// ${liste.length} Wörter (aus ${eintraege} Einträgen).

export const FACHWOERTER_WIKIDATA_KODIERT: string = ${JSON.stringify(vorderkodiert(liste))};
`,
);
console.log('neu je Klasse (erste Klasse zählt):', JSON.stringify(jeKlasse));
console.log('entfallen:', JSON.stringify(weg));
console.log(`fachwoerter-wikidata.ts: ${liste.length} Wörter (${Math.round(statSync(ziel).size / 1024)} kB) aus ${eintraege} Einträgen`);
