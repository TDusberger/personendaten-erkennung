// Erzeugt das medizinische Fachwörterbuch (src/woerterbuecher/fachwoerter-*.ts) aus den
// Rohdaten in .cache/woerterbuecher/roh/ (selbst herunterzuladen, nicht im Repository; Bezugsquellen: README.md).
//
// Aufruf: npm run fachwoerter:erzeugen
//
// Ausgeliefert werden nur abgeleitete Einzelwörter (klein geschrieben, normalisiert, sortiert),
// keine Codes, keine Katalogzeilen. Quellen und Lizenzen: LIZENZEN.md.
//
//  - ICD-10-GM 2026 Alphabet, OPS 2027 Alphabet, Alpha-ID-SE 2027 (BfArM, EDV-Fassung):
//    Wörter der Katalogtexte als Sachwörter; Personennamen aus Eponym-Zusammenhängen
//    („X-Syndrom“, „Morbus X“, „X'sche …“, „nach X“) getrennt als Eponyme.
//  - OpenThesaurus (Daniel Naber, LGPL 2.1 oder CC BY-SA 4.0): großgeschriebene Einzelwörter (Substantive).
//  - EMA, Liste der zentral zugelassenen Humanarzneimittel: Handelsnamen und Wirkstoffe (INN).
//
// Je Quelle eigene Dateien, damit die Lizenzen getrennt bleiben: Was in den BfArM-Katalogen steht, liegt nur in
// fachwoerter-bfarm-*, sonst in fachwoerter-ema, und nur der Rest aus OpenThesaurus in fachwoerter-openthesaurus-*.
//
// Herausgefiltert: Vor- und Nachnamen (auch mehrdeutige), Gemeinden, Orte – sie sollen nicht
// pauschal als Sachwort gelten.

import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { leseXlsx } from './xlsx.ts';
import { vorderkodiert } from './vorderkodiert.ts';
import { normal } from '../src/woerterbuecher/hilfen.ts';
import { ORTE } from '../src/woerterbuecher/orte.ts';
import { VORNAMEN, MEHRDEUTIGE_VORNAMEN } from '../src/woerterbuecher/vornamen.ts';
import { NACHNAMEN, MEHRDEUTIGE_NACHNAMEN } from '../src/woerterbuecher/nachnamen.ts';
import { GEMEINDEN, GEMEINDEN_MEHRDEUTIG } from '../src/woerterbuecher/gemeinden.ts';
import { VORNAMEN_BERLIN, VORNAMEN_BERLIN_MEHRDEUTIG } from '../src/woerterbuecher/vornamen-berlin.ts';
import { EPONYME } from '../src/woerterbuecher/erhalt.ts';
import { EPONYME_ERWEITERT } from '../src/woerterbuecher/eponyme-produkte.ts';
import { HAEUFIGE_WOERTER } from '../src/woerterbuecher/haeufige-woerter.ts';

const wurzel = join(dirname(fileURLToPath(import.meta.url)), '..');
const roh = join(wurzel, '.cache', 'woerterbuecher', 'roh');
const zielOrdner = join(wurzel, 'src', 'woerterbuecher');

/** Sucht eine Rohdatei in .cache/woerterbuecher/roh/ (entpackt) oder .cache/woerterbuecher/ (heruntergeladen). */
function datei(muster: RegExp): string {
  for (const ord of [roh, dirname(roh)]) {
    const f = readdirSync(ord).find((d) => muster.test(d));
    if (f) return join(ord, f);
  }
  throw new Error(`Rohdatei fehlt in ${roh}: ${muster}`);
}

// Namen und Orte: in Gemeindenamen mit Leerzeichen jedes Wort einzeln.
const namen = new Set<string>();
for (const l of [VORNAMEN, MEHRDEUTIGE_VORNAMEN, NACHNAMEN, MEHRDEUTIGE_NACHNAMEN, VORNAMEN_BERLIN, VORNAMEN_BERLIN_MEHRDEUTIG])
  for (const w of l) namen.add(normal(w));
const orte = new Set<string>();
for (const l of [ORTE, GEMEINDEN, GEMEINDEN_MEHRDEUTIG])
  for (const g of l) {
    orte.add(normal(g));
    for (const t of g.split(/[\s,/()-]+/)) if (t.length >= 4 && /^[A-ZÄÖÜ]/.test(t)) orte.add(normal(t));
  }
const bekannteEponyme = new Set([...EPONYME, ...EPONYME_ERWEITERT].map(normal));

const WORT = /[A-Za-zÄÖÜäöüßÀ-ÿ]+(?:-[A-Za-zÄÖÜäöüßÀ-ÿ]+)*/g;
const fach = new Map<string, number>(); // Wort → Herkunft (Bitmaske, nur für die Statistik)
const eponymKandidaten = new Map<string, number>(); // normalisiert → Vorkommen im Eponym-Zusammenhang
const katalogZaehler = new Map<string, number>(); // normalisiert → alle Vorkommen in den Katalogen
const merkeEponym = (w: string) => {
  const n = normal(w);
  eponymKandidaten.set(n, (eponymKandidaten.get(n) ?? 0) + 1);
};
const HERKUNFT = { icd: 1, ops: 2, alpha: 4, thes: 8, ema: 16 } as const;

function fuegeHinzu(w: string, h: number) {
  if (w.length < 4) return;
  const n = normal(w);
  fach.set(n, (fach.get(n) ?? 0) | h);
}

// Köpfe, vor denen mit Bindestrich typischerweise ein Personenname steht.
const EPONYM_KOPF =
  /^(?:Syndrom|Krankheit|Erkrankung|Zeichen|Reflex|Phänomen|Fraktur|Operation|Plastik|Zyste|Tumor|Anomalie|Sequenz|Komplex|Trias|Ulkus|Ulcus|Hernie|Läsion|Lähmung|Parese|Test|Methode|Zelle|Zellen|Körperchen|Knötchen|Linie|Punkt|Ring|Divertikel|Ödem|Dystrophie|Myopathie|Atrophie|Ataxie|Chorea|Demenz|Enzephalopathie|Neuropathie|Krise|Kontraktur|Deformität|Kolitis|Hepatitis|Lymphom|Sarkom|Thyreoiditis|Gangrän|Aneurysma|Fistel|Schiene|Prothese|Naht|Zugang|Klassifikation|Score|Schema|Lappen|Gang|Kanal|Membran|Raum|Band|Drüse|Ganglion)$/;

function katalogZeile(text: string, h: number) {
  const zeile = text;
  // Eponym-Zusammenhänge
  for (const m of text.matchAll(/(?:^|[\s(])([A-ZÄÖÜ][a-zäöüßéèáàíóúëï']+)-(?=([A-ZÄÖÜ][a-zäöüß]+))/g)) {
    const kopfStart = (m.index ?? 0) + m[0].length;
    const rest = text.slice(kopfStart);
    const kopf = rest.match(/^[A-ZÄÖÜ][a-zäöüß]+/)?.[0] ?? '';
    if (EPONYM_KOPF.test(kopf)) merkeEponym(m[1]);
  }
  for (const m of text.matchAll(/\bMorbus\s+([A-ZÄÖÜ][a-zäöüßéèáàíóúëï]+)/g)) merkeEponym(m[1]);
  for (const m of text.matchAll(/\b([A-ZÄÖÜ][a-zäöüßéèáàíóúëï]+)(?:'|’)sche[nmrs]?\b/g)) merkeEponym(m[1]);
  // „nach X“ nur im OPS (Operationsverfahren); im ICD meint es meist „Zustand nach …“.
  if (h === HERKUNFT.ops)
    for (const m of zeile.matchAll(/\bnach\s+([A-ZÄÖÜ][a-zäöüßéèáàíóúëï]+)(?=\s*(?:$|[,;)]|und\b|\[|-\s))/g)) merkeEponym(m[1]);
  // Alle Wörter, Bindestrich-Wörter auch in Teilen
  for (const m of text.matchAll(WORT)) {
    const w = m[0];
    fuegeHinzu(w, h);
    for (const t of w.split('-')) katalogZaehler.set(normal(t), (katalogZaehler.get(normal(t)) ?? 0) + 1);
    if (w.includes('-')) for (const t of w.split('-')) fuegeHinzu(t, h);
  }
}

function leseKatalog(pfad: string, h: number) {
  for (const z of readFileSync(pfad, 'utf8').split(/\r?\n/)) {
    if (!z) continue;
    const felder = z.split('|');
    katalogZeile(felder[felder.length - 1] ?? '', h);
  }
}

leseKatalog(datei(/^icd10gm\d+alpha_edvtxt_\d+\.txt$/), HERKUNFT.icd);
leseKatalog(datei(/^ops\d+alpha_edvtxt_\d+\.txt$/), HERKUNFT.ops);
leseKatalog(datei(/^alphaidse\d+_edvtxt_\d+\.txt$/), HERKUNFT.alpha);

// OpenThesaurus: nur großgeschriebene Einzelwörter (Substantive), ohne Klammerzusätze
for (const z of readFileSync(join(roh, 'openthesaurus.txt'), 'utf8').split('\n')) {
  if (z.startsWith('#')) continue;
  for (let e of z.split(';')) {
    e = e.replace(/\([^)]*\)/g, '').trim();
    if (/^[A-ZÄÖÜ][a-zäöüß]+(?:-[A-ZÄÖÜ]?[a-zäöüß]+)*$/.test(e)) {
      fuegeHinzu(e, HERKUNFT.thes);
      if (e.includes('-')) for (const t of e.split('-')) fuegeHinzu(t, HERKUNFT.thes);
    }
  }
}

// Wirkstoffe in deutscher Schreibung ergänzen: -ine → -in, -e am Ende weg, ph → f, c → k/z bleibt.
function eingedeutscht(inn: string): string[] {
  const w = inn.toLowerCase();
  const r = new Set([w]);
  if (w.endsWith('ine')) r.add(w.slice(0, -1));
  else if (w.endsWith('e')) r.add(w.slice(0, -1));
  if (w.endsWith('ate')) r.add(w.slice(0, -3) + 'at');
  if (w.endsWith('ide')) r.add(w.slice(0, -1));
  return [...r];
}

// EMA: nur Humanarzneimittel; Handelsname = erstes Wort; Wirkstoffe aus INN
const emaPfad = datei(/^medicines-output-medicines-report.*\.xlsx$/);
let kopf = false;
for (const z of leseXlsx(readFileSync(emaPfad))) {
  if (!kopf) {
    kopf = /^Category$/i.test(z.A ?? '');
    continue;
  }
  if ((z.A ?? '').trim() !== 'Human') continue;
  const name = (z.B ?? '').trim().split(/\s+/)[0] ?? '';
  if (/^[A-Za-z][A-Za-z-]{3,}$/.test(name)) fuegeHinzu(name, HERKUNFT.ema);
  for (const inn of `${z.G ?? ''} ${z.H ?? ''}`.split(/[\s,;/()]+/))
    if (/^[a-z]{5,}$/i.test(inn)) for (const v of eingedeutscht(inn)) fuegeHinzu(v, HERKUNFT.ema);
}

// Eponyme: nur, wenn nicht ohnehin als Vor- oder Nachname geführt (Namenslisten haben Vorrang).
const eponyme = new Set<string>();
// Ein Wort gilt als Eponym, wenn es überwiegend im Eponym-Zusammenhang vorkommt und kein
// gewöhnliches Substantiv ist (OpenThesaurus) – so fallen „Abszess-Operation“ u. Ä. heraus.
for (const [n, k] of eponymKandidaten) {
  if (n.length < 3 || n.length > 12 || namen.has(n) || bekannteEponyme.has(n)) continue;
  if (k * 2 < (katalogZaehler.get(n) ?? 0)) continue;
  if (((fach.get(n) ?? 0) & HERKUNFT.thes) !== 0) continue;
  eponyme.add(n);
}

// Sachwörter: ohne Namen, Orte und Eponyme
const haeufig = new Set(HAEUFIGE_WOERTER.map(normal));
const woerter: string[] = [];
let ohneNamen = 0;
for (const n of fach.keys()) {
  if (namen.has(n) || orte.has(n) || eponyme.has(n) || bekannteEponyme.has(n)) {
    ohneNamen++;
    continue;
  }
  if (!/^[a-z-]+$/.test(n)) continue; // nur normalisierte lateinische Buchstaben
  if (haeufig.has(n)) continue; // steht schon in haeufige-woerter.ts
  woerter.push(n);
}
woerter.sort();

const format = '// Format: sortiert, vorderkodiert (erstes Zeichen = Länge des gemeinsamen Präfixes, 0–9a–z).\n';
const BFARM = HERKUNFT.icd | HERKUNFT.ops | HERKUNFT.alpha;
/** Dateien je Quelle; große in Teilen, damit jede nachgeladene Datei unter der Chunk-Grenze von Vite (500 kB) bleibt */
const QUELLEN = [
  {
    name: 'bfarm', teile: 2, gehoert: (h: number) => (h & BFARM) !== 0,
    lizenz: `// Quelle: ICD-10-GM Version 2026 und OPS Version 2027, Alphabetische Verzeichnisse, herausgegeben vom Bundesinstitut für
// Arzneimittel und Medizinprodukte (BfArM) im Auftrag des Bundesministeriums für Gesundheit (BMG); Alpha-ID-SE Version 2027.
// Die Erstellung erfolgt unter Verwendung der maschinenlesbaren Fassung des BfArM (§ 63 UrhG).
// Abgeleitete Wortliste, keine Klassifikation; die Klassifikationen selbst werden nicht verändert oder weitergegeben.
`,
  },
  {
    name: 'ema', teile: 1, gehoert: (h: number) => (h & BFARM) === 0 && (h & HERKUNFT.ema) !== 0,
    lizenz: '// Quelle: © European Medicines Agency, Liste der zentral zugelassenen Humanarzneimittel (Wiederverwendung mit Quellenangabe).\n',
  },
  {
    name: 'openthesaurus', teile: 2, gehoert: (h: number) => h === HERKUNFT.thes,
    lizenz: `// Quelle: OpenThesaurus (www.openthesaurus.de), Copyright (C) 2003-2025 Daniel Naber.
// LIZENZ DIESER DATEI: wie die Quelle, wahlweise GNU LGPL 2.1 (oder später) oder CC BY-SA 4.0 – NICHT die MIT-Lizenz des Codes.
// Lizenztext: lizenztexte/OpenThesaurus-LICENSE.txt. Bearbeitet: nur großgeschriebene Einzelwörter, ohne Namen und Orte,
// normalisiert; erzeugt mit scripts/erzeuge-fachwoerter.ts.
`,
  },
];
let summe = 0;
for (const q of QUELLEN) {
  const w = woerter.filter((x) => q.gehoert(fach.get(x)!));
  summe += w.length;
  for (let i = 0; i < q.teile; i++) {
    const h = w.slice(Math.floor((i * w.length) / q.teile), Math.floor(((i + 1) * w.length) / q.teile));
    const name = `fachwoerter-${q.name}${q.teile > 1 ? `-${i + 1}` : ''}.ts`;
    const inhalt =
      '// Erzeugt von scripts/erzeuge-fachwoerter.ts – nicht von Hand ändern. Siehe LIZENZEN.md.\n' +
      '// Abgeleitete Einzelwörter (keine Codes, keine Katalogtexte), ohne Personennamen und Orte.\n' +
      q.lizenz + format + `// Teil ${i + 1} von ${q.teile}: ${h.length} Wörter.\n\n` +
      `export const FACHWOERTER_KODIERT: string = ${JSON.stringify(vorderkodiert(h))};\n` +
      (q.name === 'bfarm' && i === 0
        ? `\n/** Personennamen aus Eponym-Zusammenhängen der Kataloge (nicht in den Namenslisten). */\nexport const EPONYME_KATALOG: string = ${JSON.stringify([...eponyme].sort().join(' '))};\n`
        : '');
    writeFileSync(join(zielOrdner, name), inhalt);
    console.log(`${name}: ${h.length} Wörter, ${Math.round(Buffer.byteLength(inhalt) / 1024)} kB`);
  }
}
if (summe !== woerter.length) throw new Error(`Aufteilung unvollständig: ${summe} von ${woerter.length}`);
const zaehl = (b: number) => woerter.filter((w) => (fach.get(w)! & b) !== 0).length;
console.log(
  `Fachwörter: ${woerter.length} (ICD ${zaehl(HERKUNFT.icd)}, OPS ${zaehl(HERKUNFT.ops)}, Alpha-ID-SE ${zaehl(HERKUNFT.alpha)}, ` +
    `OpenThesaurus ${zaehl(HERKUNFT.thes)}, EMA ${zaehl(HERKUNFT.ema)}); herausgefiltert als Name/Ort/Eponym: ${ohneNamen}; Katalog-Eponyme: ${eponyme.size}`,
);
