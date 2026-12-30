// Erzeugt die Berufsliste aus Wikidata (src/woerterbuecher/berufe-wikidata.ts, CC0).
//
// Aufruf: npm run berufe:erzeugen [-- --neu]     --neu: Rohdaten neu laden statt aus .cache/
// Rohdaten (nicht im Repository): .cache/woerterbuecher/wikidata/beruf-*.tsv, geladen über die öffentliche Abfrage QLever
// (Universität Freiburg) – deutsche Bezeichnungen und weibliche Formen (P2521) aller Datenobjekte „Beruf“ (Q28640) und
// „Tätigkeit“ (Q12737077).
//
// Als BERUF gilt ein Wort von hier nur im Kontext („Beruf:“, „arbeitet als“, „zuletzt“ …), siehe stufe1/beruf.ts.
// Ausgeliefert werden nur Einzelwörter (Bindestrich erlaubt) in lateinischer Schrift, ohne Wörter der Liste häufiger
// Wörter, die keine Berufsendung haben („Model“, „Tester“, „Kantor“ kommen sonst als gewöhnliches Wort oder Name vor).
import { existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ladeWoerterbuecher, W } from '../src/stufe1/werkzeuge.ts';
import { normal } from '../src/woerterbuecher/hilfen.ts';
import { BERUFE } from '../src/woerterbuecher/berufe.ts';
import { vorderkodiert } from './vorderkodiert.ts';
import { frage, namenAus } from './wikidata.ts';

const wurzel = join(dirname(fileURLToPath(import.meta.url)), '..');
const roh = join(wurzel, '.cache', 'woerterbuecher', 'wikidata');
mkdirSync(roh, { recursive: true });
const neu = process.argv.includes('--neu');

const KLASSEN = { beruf: 'Q28640', taetigkeit: 'Q12737077' };
const FELDER: Record<string, string> = { de: '@de@rdfs:label', weiblich: 'wdt:P2521' };
const ENDUNG = /(?:erin|frau|mann|kraft|meister(?:in)?|helfer(?:in)?|schwester|pfleger(?:in)?|arbeiter(?:in)?|fahrer(?:in)?|händler(?:in)?|techniker(?:in)?|ist(?:in)?|loge|login|eur(?:in)?|ant(?:in)?|ent(?:in)?)$/;

const ROLLE = /^(?:spender|empfaenger|traeger|held|koenig|kaiser|fan|gast|mitglied|partner|kandidat|opfer|zeuge|freund|feind|nachbar|bewohner|teilnehmer|besucher|kunde|klient|patient|proband|leiter|chef|vorsitzende[rn]?)(?:in|innen)?$/;

await ladeWoerterbuecher();
const eigene = new Set(BERUFE.map((b) => normal(b)));
const woerter = new Set<string>();
let eintraege = 0;
let stand = 0;
for (const [art, klasse] of Object.entries(KLASSEN)) {
  for (const [feld, pfad] of Object.entries(FELDER)) {
    const datei = join(roh, `${art}-${feld}.tsv`);
    const filter = feld === 'weiblich' ? ' FILTER(LANG(?l) = "de")' : '';
    if (neu || !existsSync(datei)) await frage(datei, `SELECT DISTINCT ?l WHERE { ?x wdt:P31 wd:${klasse} . ?x ${pfad} ?l .${filter} }`);
    stand = Math.max(stand, statSync(datei).mtimeMs);
    const { zeilen, namen } = namenAus(datei);
    eintraege += namen.length;
    for (const b of namen) {
      if (!/^\p{Lu}[\p{Ll}ß]+(?:-\p{Lu}?[\p{Ll}ß]+)*$/u.test(b) || b.length < 4 || b.length > 35) continue;
      const n = normal(b);
      if (W.haeufig.has(n) && !eigene.has(n) && !ENDUNG.test(n)) continue;
      // Tätigkeiten und Sachwörter statt Personen ("Bloggen", "Aktivismus", "Bibliothekswesen", "Erbschleicherei")
      if (/(?:ung|heit|keit|schaft|wesen|tum|ismus|ik|ei|taet|ion|en|ur|ing|nis|age|ment|ie|(?:de|ve|ss)rlag|laden)$/.test(n) && !/(?:innen|mann|frau)$/.test(n)) continue;
      // Rollen und Funktionen statt Berufe ("als Spenderin infrage", "Leiterin", "Held") – Funktionen haben eigene Regeln
      if (ROLLE.test(n) || (W.funktion.has(n) && !eigene.has(n))) continue;
      // Medizinische Fachwörter nur als Heilberuf ("Flechten" bleibt draußen)
      if ((W.fachwoerter.has(n) || W.medizin.has(n)) && !eigene.has(n) && !/(?:arzt|aerztin|therapeut(?:in)?|chirurg(?:in)?|log(?:e|in)|pfleger(?:in)?|schwester|helfer(?:in)?)$/.test(n)) continue;
      woerter.add(n);
    }
    console.log(`${art}-${feld}: ${zeilen} Zeilen`);
  }
}
if (woerter.size < 3000) throw new Error(`Nur ${woerter.size} Berufe – Rohdaten unvollständig?`);
const liste = [...woerter].sort();
const ziel = join(wurzel, 'src', 'woerterbuecher', 'berufe-wikidata.ts');
writeFileSync(
  ziel,
  `// Erzeugt von scripts/erzeuge-berufe.ts – nicht von Hand ändern.
// Quelle: Wikidata, deutsche Bezeichnungen und weibliche Formen der Datenobjekte „Beruf“ und „Tätigkeit“, CC0 1.0.
// Abruf ${new Date(stand).toISOString().slice(0, 10)}. Als BERUF gilt ein Wort nur im Kontext (stufe1/beruf.ts).
//
// Format: sortiert, normalisiert, vorderkodiert (erstes Zeichen = Länge des gemeinsamen Präfixes, 0–9a–z).
// ${liste.length} Wörter (aus ${eintraege} Einträgen).

export const BERUFE_WIKIDATA_KODIERT: string = ${JSON.stringify(vorderkodiert(liste))};
`,
);
console.log(`berufe-wikidata.ts: ${liste.length} Wörter (${Math.round(statSync(ziel).size / 1024)} kB) aus ${eintraege} Einträgen`);
