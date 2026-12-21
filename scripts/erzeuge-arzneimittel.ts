// Erzeugt die Liste der Arzneimittel- und Wirkstoffnamen (src/woerterbuecher/arzneimittel.ts) aus Wikidata (CC0).
//
// Aufruf: npm run arzneimittel:erzeugen [-- --neu]     --neu: Rohdaten neu laden statt aus .cache/
// Rohdaten (nicht im Repository): .cache/woerterbuecher/wikidata-arzneimittel/, geladen über die öffentliche Abfrage
// QLever (Universität Freiburg): Datenobjekte mit ATC-Code, Wirkstoffe, Arzneimittel und pharmazeutische Produkte mit
// ihren deutschen, englischen und sprachübergreifenden Bezeichnungen und Aliassen sowie der INN.
//
// Die Liste dient NUR dazu, Arzneinamen nicht als möglichen Personennamen zu melden. Bremse: Ein Wort, das laut Wikidata
// auch Vor- oder Familienname ist (Rohdaten von erzeuge-namensbremse.ts), kommt nicht hinein. Nur als ganzes Wort vergleichen.
// Nach fachwoerter, englisch und namensbremse ausführen: Was dort steht, wird hier ausgelassen.
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ladeWoerterbuecher, W } from '../src/stufe1/werkzeuge.ts';
import { normal } from '../src/woerterbuecher/hilfen.ts';
import { frage, wikidataNamen } from './wikidata.ts';
import { vorderkodiert } from './vorderkodiert.ts';

const wurzel = join(dirname(fileURLToPath(import.meta.url)), '..');
const roh = join(wurzel, '.cache', 'woerterbuecher', 'wikidata-arzneimittel');
mkdirSync(roh, { recursive: true });
const neu = process.argv.includes('--neu');

/** Welche Datenobjekte sind Arzneimittel oder Wirkstoffe? */
const GRUPPEN: Record<string, string> = {
  atc: '?x wdt:P267 ?a .',
  wirkstoff: '?x wdt:P3780 ?a .', // Wirkstoff in …
  fertigarznei: '?x wdt:P3781 ?a .', // hat Wirkstoff …
  arzneimittel: '?x wdt:P31/wdt:P279* wd:Q12140 .',
  produkt: '?x wdt:P31/wdt:P279* wd:Q28885102 .',
  inn: '?x wdt:P2275 ?a .',
  behandlung: '?a wdt:P2176 ?x .', // Medikament zur Behandlung von …
};
const FELDER: Record<string, string> = {
  name: '?x rdfs:label ?l . FILTER(LANG(?l) IN ("de", "en", "mul"))',
  alias: '?x skos:altLabel ?l . FILTER(LANG(?l) IN ("de", "en", "mul"))',
  inn: '?x wdt:P2275 ?l . FILTER(LANG(?l) IN ("de", "en"))',
};

await ladeWoerterbuecher();
const namen = wikidataNamen(join(wurzel, '.cache', 'woerterbuecher', 'wikidata'));
if (namen.size < 400_000) throw new Error(`Nur ${namen.size} Namen – zuerst npm run namensbremse:erzeugen`);
const vorhanden = (n: string) => W.fachwoerter.has(n) || W.haeufig.has(n) || W.allgemein.has(n) || W.funktion.has(n) || W.wirkstoffe.has(n) || W.produkte.has(n) || W.medizin.has(n) || W.labor.has(n) || W.englisch.has(n);
const istName = (n: string) => namen.has(n) || W.vornamen.has(n) || W.vornamenMehrdeutig.has(n) || W.nachnamen.has(n) || W.nachnamenMehrdeutig.has(n) || W.namensbremse.has(n) || W.eponyme.has(n) || W.eponymeKatalog.has(n);
const istOrt = (n: string) => W.orte.has(n) || W.gemeinden.has(n) || W.gemeindenMehrdeutig.has(n);

const liste = new Set<string>();
const weg = { vorhanden: new Set<string>(), name: new Set<string>(), ort: new Set<string>() };
let stand = 0;
for (const [gruppe, muster] of Object.entries(GRUPPEN)) {
  const vorher = liste.size;
  for (const [feld, pfad] of Object.entries(FELDER)) {
    const datei = join(roh, `${gruppe}-${feld}.tsv`);
    if (neu || !existsSync(datei)) await frage(datei, `SELECT DISTINCT ?l WHERE { ${muster} ${pfad} }`);
    stand = Math.max(stand, statSync(datei).mtimeMs);
    for (const z of readFileSync(datei, 'utf8').split('\n').slice(1)) {
      const text = z.replace(/^"/, '').replace(/"(?:@[\w-]+)?$/, '').trim();
      // Einzelwort, oder das erste Wort einer mehrteiligen Bezeichnung ("Musteron forte", "mustersäure hydrochlorid")
      const wort = /^[\p{L}]+(?:-[\p{L}]+)*(?=$|[\s®™,(/])/u.exec(text)?.[0];
      if (!wort) continue;
      const n = normal(wort);
      // ab 4 Buchstaben; Abkürzungen und Formelteile ("DMSO", "N-acetyl…") nicht
      if (!/^[a-z]{4,}(?:-[a-z]{2,})*$/.test(n) || /\p{Ll}\p{Lu}/u.test(wort) || (/^\p{Lu}+$/u.test(wort) && wort.length < 6)) continue;
      if (istName(n) || n.split('-').some(istName)) weg.name.add(n);
      else if (istOrt(n) || n.split('-').some(istOrt)) weg.ort.add(n);
      else if (vorhanden(n)) weg.vorhanden.add(n);
      else liste.add(n);
    }
  }
  console.log(`${gruppe}: +${liste.size - vorher}`);
}
if (liste.size < 1_000) throw new Error(`Nur ${liste.size} Wörter – Rohdaten unvollständig?`);
const woerter = [...liste].sort();
const ziel = join(wurzel, 'src', 'woerterbuecher', 'arzneimittel.ts');
writeFileSync(
  ziel,
  `// Erzeugt von scripts/erzeuge-arzneimittel.ts – nicht von Hand ändern. Siehe LIZENZEN.md.
// Quelle: Wikidata, Datenobjekte zu Arzneimitteln und Wirkstoffen, CC0 1.0. Abruf ${new Date(stand).toISOString().slice(0, 10)}.
// Arzneimittel- und Wirkstoffnamen, die in keiner anderen Liste stehen; ohne Wörter, die auch Vor- oder Familienname oder Ort sind.
// Format: sortiert, vorderkodiert (erstes Zeichen = Länge des gemeinsamen Präfixes, 0–9a–z). ${woerter.length} Wörter.

export const ARZNEIMITTEL_KODIERT: string = ${JSON.stringify(vorderkodiert(woerter))};
`,
);
console.log(`arzneimittel.ts: ${woerter.length} Wörter (${Math.round(statSync(ziel).size / 1024)} kB); ausgelassen: ${weg.vorhanden.size} schon vorhanden, ${weg.name.size} zugleich Name, ${weg.ort.size} zugleich Ort`);
