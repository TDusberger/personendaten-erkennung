// Erzeugt die medizinisch-biologische Fachwortliste aus dem deutschen Wiktionary
// (src/woerterbuecher/fachwoerter-wiktionary.ts, CC BY-SA 4.0 wie die Quelle; seit 1.6.0).
//
// Aufruf: npm run fachwoerter-wiktionary:erzeugen
// Rohdaten (nicht im Repository): .cache/woerterbuecher/wiktionary/dewiktionary-latest-pages-articles.xml.bz2, der
// öffentliche Dump von https://dumps.wikimedia.org/dewiktionary/latest/ (Entpacken über das Programm bzip2).
//
// Aufgenommen werden deutsche Einträge mit einer Fachgebietsangabe aus FACHGEBIETE – als Vorlage {{K|…}}, als
// kursive Angabe am Anfang einer Bedeutung (''[[Biologie]], [[Medizin]]:'') oder über einen Verweis auf ein medizinisches
// Nachschlagewerk (DocCheck Flexikon, Pschyrembel) –, dazu alle Beugungsformen aus der Flexionstabelle („Zytokeratine“).
// Einträge, die auf derselben Seite auch als Nachname, Vorname oder Ortsname geführt werden („Herz“), entfallen ganz.
// Filter siehe fachfilter.ts. Wirkt nur auf die Verdachtsstellen, die Erkennung (Stufe 1) nutzt die Liste nicht.
import { spawn } from 'node:child_process';
import { existsSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';
import { ladeWoerterbuecher } from '../src/stufe1/werkzeuge.ts';
import { fachfilter } from './fachfilter.ts';
import { vorderkodiert } from './vorderkodiert.ts';

const wurzel = join(dirname(fileURLToPath(import.meta.url)), '..');
const dump = join(wurzel, '.cache', 'woerterbuecher', 'wiktionary', 'dewiktionary-latest-pages-articles.xml.bz2');
if (!existsSync(dump)) throw new Error(`Dump fehlt: ${dump} (von https://dumps.wikimedia.org/dewiktionary/latest/ laden)`);

export const FACHGEBIETE = [
  'Medizin', 'Anatomie', 'Biologie', 'Biochemie', 'Pharmakologie', 'Mikrobiologie', 'Pathologie',
  // eng verwandte Angaben, die Wiktionary für dieselben Wörter verwendet
  'Physiologie', 'Genetik', 'Molekularbiologie', 'Zellbiologie', 'Zytologie', 'Histologie', 'Immunologie', 'Virologie',
  'Bakteriologie', 'Mykologie', 'Parasitologie', 'Hämatologie', 'Onkologie', 'Pharmazie', 'Labor', 'Labormedizin',
];
const GEBIET = new RegExp(`^(?:${FACHGEBIETE.join('|')})$`);
const NAMENS_WORTART = /\{\{Wortart\|(?:Nachname|Vorname|Familienname|Toponym|Eigenname)\|Deutsch\}\}/;
const NACHSCHLAGEWERK = /\{\{Ref-(?:DocCheck|Pschyrembel)\|/;
const FLEXION = /^\|(?:(?:Nominativ|Genitiv|Dativ|Akkusativ) (?:Singular|Plural)(?: \d)?\*?|Plural(?: \d)?|Singular(?: \d)?)=(.+)$/;

/** Fachgebiet in einer Bedeutungszeile? */
function mitFachgebiet(zeile: string): boolean {
  for (const k of zeile.matchAll(/\{\{K\|([^}]*)\}\}/g)) if (k[1].split('|').some((x) => GEBIET.test(x.trim()))) return true;
  // kursive Angabe am Anfang: :[1] ''[[Biologie]], [[Medizin]]'': …
  const kursiv = /^:\[[\d,–-]+\]\s*''([^']*)''/.exec(zeile);
  if (kursiv) for (const x of kursiv[1].matchAll(/\[\[([^\]|]+)/g)) if (GEBIET.test(x[1].trim())) return true;
  return false;
}

/** Wörter eines deutschen Abschnitts: Titel und Beugungsformen, wenn er ein Fachwort ist */
function auswerten(titel: string, text: string, aus: Set<string>): boolean {
  const deutsch = text.split(/^== /m).filter((a) => /^[^\n]*\(\{\{Sprache\|Deutsch\}\}\)/.test(a));
  if (!deutsch.length || deutsch.some((a) => NAMENS_WORTART.test(a))) return false;
  const abschnitt = deutsch.join('\n');
  const zeilen = abschnitt.split('\n');
  const bedeutungen = zeilen.filter((z) => /^:\[/.test(z));
  if (!bedeutungen.some(mitFachgebiet) && !NACHSCHLAGEWERK.test(abschnitt)) return false;
  aus.add(titel);
  for (const z of zeilen) {
    const f = FLEXION.exec(z);
    if (f) for (const w of f[1].split(/<br\s*\/?>|,/)) if (w.trim() && w.trim() !== '—') aus.add(w.trim());
  }
  return true;
}

await ladeWoerterbuecher();
const filter = fachfilter(wurzel);
const roh = new Set<string>();
let seiten = 0;
let fach = 0;
const bz = spawn('bzip2', ['-dc', dump], { stdio: ['ignore', 'pipe', 'inherit'] });
const rl = createInterface({ input: bz.stdout, crlfDelay: Infinity });
let titel = '';
let ns = '';
let text: string[] | null = null;
const ent = (s: string) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
for await (const zeile of rl) {
  const t = /^\s*<title>(.*)<\/title>/.exec(zeile);
  if (t) { titel = ent(t[1]); text = null; continue; }
  const n = /^\s*<ns>(\d+)<\/ns>/.exec(zeile);
  if (n) { ns = n[1]; continue; }
  if (ns !== '0') continue;
  const anfang = zeile.indexOf('<text');
  if (anfang >= 0) text = [zeile.slice(zeile.indexOf('>', anfang) + 1)];
  else if (text) text.push(zeile);
  if (text && zeile.includes('</text>')) {
    seiten++;
    const inhalt = ent(text.join('\n').replace(/<\/text>.*$/s, ''));
    text = null;
    if (auswerten(titel, inhalt, roh)) fach++;
  }
}
const woerter = new Set<string>();
const weg: Record<string, number> = {};
for (const w of roh) {
  const r = filter.pruefe(w);
  if ('weg' in r) weg[r.weg] = (weg[r.weg] ?? 0) + 1;
  else woerter.add(r.ok);
}
if (woerter.size < 2000) throw new Error(`Nur ${woerter.size} Fachwörter – Dump unvollständig?`);
const liste = [...woerter].sort();
const stand = new Date(statSync(dump).mtimeMs).toISOString().slice(0, 10);
const ziel = join(wurzel, 'src', 'woerterbuecher', 'fachwoerter-wiktionary.ts');
writeFileSync(
  ziel,
  `// Erzeugt von scripts/erzeuge-fachwoerter-wiktionary.ts – nicht von Hand ändern.
// Quelle: Wiktionary, das freie Wörterbuch (de.wiktionary.org), Wiktionary-Autorinnen und -Autoren; Dump vom ${stand}.
// Lizenz: Creative Commons Namensnennung – Weitergabe unter gleichen Bedingungen 4.0 (CC BY-SA 4.0),
// https://creativecommons.org/licenses/by-sa/4.0/deed.de – gilt für diese Datei, nicht für den Code des Pakets (MIT).
// Bearbeitet: nur Stichwörter mit medizinisch-biologischer Fachgebietsangabe und ihre Beugungsformen, Einzelwörter, ohne
// Vor-, Familien- und Ortsnamen und ohne Wörter anderer Listen. Nur für die Verdachtsstellen.
//
// Format: sortiert, normalisiert, vorderkodiert (erstes Zeichen = Länge des gemeinsamen Präfixes, 0–9a–z).
// ${liste.length} Wörter (aus ${fach} Einträgen mit Fachgebiet, ${roh.size} Formen).

export const FACHWOERTER_WIKTIONARY_KODIERT: string = ${JSON.stringify(vorderkodiert(liste))};
`,
);
console.log(`${seiten} Seiten, ${fach} Fachwort-Einträge, ${roh.size} Formen`);
console.log('entfallen:', JSON.stringify(weg));
console.log(`fachwoerter-wiktionary.ts: ${liste.length} Wörter (${Math.round(statSync(ziel).size / 1024)} kB)`);
