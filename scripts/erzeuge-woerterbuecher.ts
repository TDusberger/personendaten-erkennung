// Erzeugt die Wörterbücher aus amtlichen bzw. freien Quellen (einmalig beim Aktualisieren,
// nicht zur Laufzeit). Die erzeugten .ts-Dateien liegen im Repository; zur Laufzeit wird
// nichts von fremden Servern geladen. Rohdaten werden in .cache/woerterbuecher/ zwischengespeichert.
//
// Aufruf: npm run woerterbuecher:erzeugen
//
// Quellen (Stand und Lizenz siehe LIZENZEN.md):
//  - Gemeindeverzeichnis GV-ISys, Statistisches Bundesamt (Destatis), Stand 31.12.2024,
//    Datenlizenz Deutschland – Namensnennung – Version 2.0
//  - Liste der häufigen Vornamen in Berlin 2012–2023, Open Data Berlin, CC BY 3.0 DE
//  - FrequencyWords de_50k (Hermit Dave, OpenSubtitles 2018), Inhalt CC BY-SA 4.0: zur Kennzeichnung
//    mehrdeutiger Wörter und – als Auszug der häufigsten Wörter ohne Namen – in haeufige-woerter.ts

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { leseXlsx } from './xlsx.ts';
import { normal } from '../src/woerterbuecher/hilfen.ts';
import { ORTE } from '../src/woerterbuecher/orte.ts';
import { VORNAMEN, MEHRDEUTIGE_VORNAMEN } from '../src/woerterbuecher/vornamen.ts';
import { NACHNAMEN, MEHRDEUTIGE_NACHNAMEN } from '../src/woerterbuecher/nachnamen.ts';
import { FUNKTIONSWOERTER, ALLGEMEINE_WOERTER } from '../src/woerterbuecher/allgemein.ts';
import { ABKUERZUNGEN, EPONYME, LABORPARAMETER, MEDIZINISCHE_WOERTER, WIRKSTOFFE } from '../src/woerterbuecher/erhalt.ts';
import { EINRICHTUNGS_WOERTER, FACH_WOERTER } from '../src/woerterbuecher/einrichtungen.ts';
import { BERUFE } from '../src/woerterbuecher/berufe.ts';

const wurzel = join(dirname(fileURLToPath(import.meta.url)), '..');
const cache = join(wurzel, '.cache', 'woerterbuecher');
const ziel = join(wurzel, 'src', 'woerterbuecher');
mkdirSync(cache, { recursive: true });

const GV_URL =
  'https://www.destatis.de/DE/Themen/Laender-Regionen/Regionales/Gemeindeverzeichnis/Administrativ/Archiv/GVAuszugJ/31122024_Auszug_GV.xlsx?__blob=publicationFile';
const FREQ_URL = 'https://raw.githubusercontent.com/hermitdave/FrequencyWords/master/content/2018/de/de_50k.txt';
const BERLIN_JAHRE = [2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023];
const BERLIN_BEZIRKE = [
  'charlottenburg-wilmersdorf', 'friedrichshain-kreuzberg', 'lichtenberg', 'marzahn-hellersdorf', 'mitte', 'neukoelln',
  'pankow', 'reinickendorf', 'spandau', 'steglitz-zehlendorf', 'tempelhof-schoeneberg', 'treptow-koepenick',
];
const berlinUrl = (j: number, b: string) => `https://github.com/berlin/haeufige-vornamen-berlin/raw/main/data/${j}/${b}.csv`;

async function hole(url: string, datei: string): Promise<Buffer> {
  const pfad = join(cache, datei);
  if (existsSync(pfad)) return readFileSync(pfad);
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  const b = Buffer.from(await r.arrayBuffer());
  writeFileSync(pfad, b);
  return b;
}

/** Wörter, die als gewöhnliche Wörter oder Fachbegriffe gelten (für Mehrdeutigkeit). */
async function ladeWortlisten() {
  const freq = new Set(
    (await hole(FREQ_URL, 'de_50k.txt'))
      .toString('utf8')
      .split('\n')
      .map((z) => normal(z.split(' ')[0] ?? ''))
      .filter(Boolean),
  );
  const fach = new Set(
    [
      ...FUNKTIONSWOERTER, ...ALLGEMEINE_WOERTER, ...ABKUERZUNGEN, ...EPONYME, ...LABORPARAMETER, ...MEDIZINISCHE_WOERTER,
      ...WIRKSTOFFE, ...EINRICHTUNGS_WOERTER, ...FACH_WOERTER, ...BERUFE,
    ].map(normal),
  );
  const namen = new Set([...VORNAMEN, ...MEHRDEUTIGE_VORNAMEN, ...NACHNAMEN, ...MEHRDEUTIGE_NACHNAMEN].map(normal));
  return { freq, fach, namen };
}

const kopf = (zeilen: string[]) => zeilen.map((z) => `// ${z}`).join('\n');
const alsListe = (a: string[]) => '`\n' + a.join('\n') + '\n`';

// ------------------------------------------------------------------ Gemeinden

function gemeindeVarianten(roh: string): string[] {
  let name = roh.replace(/,.*$/, '').trim(); // ", Stadt", ", Hansestadt" …
  const v = new Set<string>();
  const ohneKlammer = name.replace(/\s*\(.*?\)\s*/g, ' ').trim(); // "Essen (Oldenburg)" → "Essen"
  v.add(ohneKlammer);
  // "Frankfurt am Main", "Weiler bei Monzingen", "Neustadt an der Weinstraße" → zusätzlich "Frankfurt" usw.
  const basis = /^(.+?)\s+(?:am|an der|an den|bei|im|in der|in|ob der|ob|vor der|auf der|unter|a\.|a\.d\.|i\.|v\.d\.)\s/.exec(ohneKlammer);
  if (basis) v.add(basis[1]);
  name = '';
  return [...v].filter((x) => x.replace(/[^\p{L}]/gu, '').length >= 3);
}

async function gemeinden() {
  const { freq, fach, namen } = await ladeWortlisten();
  const zeilen = leseXlsx(await hole(GV_URL, 'gv-31122024.xlsx'));
  const gross = new Set(ORTE.map(normal));
  const eindeutig = new Set<string>();
  const mehrdeutig = new Set<string>();
  let anzahl = 0;
  for (const z of zeilen) {
    if (z.A !== '60' || !z.H) continue; // Satzart 60 = Gemeinde
    anzahl++;
    for (const v of gemeindeVarianten(z.H)) {
      const n = normal(v);
      if (gross.has(n)) continue; // Groß- und Mittelstädte: eigene Liste orte.ts
      const einWort = !/[\s-]/.test(v);
      const erstes = normal(v.split(/[\s-]/)[0]);
      const unsicher = einWort ? freq.has(n) || fach.has(n) || namen.has(n) || v.length <= 4 : fach.has(n) || (freq.has(erstes) && /\s/.test(v) && !/^bad\s/i.test(v) && v.split(/\s/).length === 2 && freq.has(normal(v.split(/\s/)[1])));
      (unsicher ? mehrdeutig : eindeutig).add(v);
    }
  }
  for (const m of mehrdeutig) eindeutig.delete(m);
  const sortiere = (s: Set<string>) => [...s].sort((a, b) => a.localeCompare(b, 'de'));
  const inhalt = `${kopf([
    'ERZEUGT von scripts/erzeuge-woerterbuecher.ts – nicht von Hand ändern.',
    'Quelle: Statistisches Bundesamt (Destatis), Gemeindeverzeichnis GV-ISys, Gemeinden in Deutschland',
    'nach Fläche, Bevölkerung und Postleitzahl, Gebietsstand 31.12.2024.',
    'Lizenz: Datenlizenz Deutschland – Namensnennung – Version 2.0 (https://www.govdata.de/dl-de/by-2-0).',
    'Bearbeitung: Zusätze („, Stadt“, Klammern) entfernt, Kurzformen („Frankfurt“ aus „Frankfurt am Main“) ergänzt,',
    'Städte aus orte.ts ausgelassen, mehrdeutige Namen (gewöhnliches Wort, Name, Fachbegriff, ≤ 4 Buchstaben) getrennt.',
    `${anzahl} Gemeinden → ${eindeutig.size} eindeutige und ${mehrdeutig.size} mehrdeutige Namensformen.`,
  ])}
import { zeilen } from './hilfen.ts';

/** Gemeindenamen, die praktisch nur als Ort vorkommen: auch ohne Kontext ein Ort. */
export const GEMEINDEN = zeilen(${alsListe(sortiere(eindeutig))});

/** Gemeindenamen, die zugleich gewöhnliche Wörter oder Namen sind ("Weil", "Linden", "Kreuz"): nur mit Kontext. */
export const GEMEINDEN_MEHRDEUTIG = zeilen(${alsListe(sortiere(mehrdeutig))});
`;
  writeFileSync(join(ziel, 'gemeinden.ts'), inhalt, 'utf8');
  console.log(`gemeinden.ts: ${anzahl} Gemeinden, ${eindeutig.size} eindeutig, ${mehrdeutig.size} mehrdeutig`);
}

// ------------------------------------------------------------------ Vornamen

async function vornamen() {
  const { freq, fach } = await ladeWortlisten();
  const summe = new Map<string, number>();
  const auftraege: Promise<void>[] = [];
  for (const j of BERLIN_JAHRE) {
    for (const b of BERLIN_BEZIRKE) {
      auftraege.push(
        hole(berlinUrl(j, b), `berlin-${j}-${b}.csv`).then((buf) => {
          const [kopfzeile, ...rest] = buf.toString('utf8').replace(/^﻿/, '').split(/\r?\n/);
          const sp = kopfzeile.split(',');
          const iName = sp.indexOf('vorname'), iAnz = sp.indexOf('anzahl');
          for (const z of rest) {
            const f = z.split(',');
            const name = f[iName]?.trim();
            if (!name) continue;
            summe.set(name, (summe.get(name) ?? 0) + Number(f[iAnz] ?? 0));
          }
        }),
      );
    }
  }
  await Promise.all(auftraege);
  const vorhanden = new Set([...VORNAMEN, ...MEHRDEUTIGE_VORNAMEN].map(normal));
  const eindeutig: string[] = [];
  const mehrdeutig: string[] = [];
  for (const [name, n] of summe) {
    // seltene Einträge (Tippfehler, Einzelfälle) und Bindestrich-Doppelnamen auslassen
    if (n < 5 || !/^\p{Lu}\p{Ll}+(?:['’]\p{Ll}+)?$/u.test(name)) continue;
    const nn = normal(name);
    if (vorhanden.has(nn) || name.length < 3) continue;
    if (fach.has(nn)) continue; // Fachbegriff oder gewöhnliches Wort aus den eigenen Listen
    (freq.has(nn) ? mehrdeutig : eindeutig).push(name);
  }
  const sortiere = (a: string[]) => a.sort((x, y) => x.localeCompare(y, 'de'));
  const inhalt = `${kopf([
    'ERZEUGT von scripts/erzeuge-woerterbuecher.ts – nicht von Hand ändern.',
    'Quelle: Liste der häufigen Vornamen in Berlin 2012–2023 (alle Bezirke), Open Data Berlin',
    '(daten.berlin.de, Daten der Berliner Standesämter, bereitgestellt über github.com/berlin/haeufige-vornamen-berlin).',
    'Lizenz: Creative Commons Namensnennung 3.0 Deutschland (CC BY 3.0 DE).',
    'Bearbeitung: nur Namen mit mindestens 5 Nennungen; Namen aus vornamen.ts ausgelassen; Namen, die zugleich',
    'gewöhnliche Wörter sind (Häufigkeitsliste), als mehrdeutig getrennt.',
    `${eindeutig.length} eindeutige und ${mehrdeutig.length} mehrdeutige zusätzliche Vornamen.`,
  ])}
import { liste } from './hilfen.ts';

/** Zusätzliche Vornamen aus der Berliner Vornamenstatistik. */
export const VORNAMEN_BERLIN = liste(${alsListe(sortiere(eindeutig))});

/** Zusätzliche Vornamen, die zugleich gewöhnliche Wörter sind: nur mit Kontext. */
export const VORNAMEN_BERLIN_MEHRDEUTIG = liste(${alsListe(sortiere(mehrdeutig))});
`;
  writeFileSync(join(ziel, 'vornamen-berlin.ts'), inhalt, 'utf8');
  console.log(`vornamen-berlin.ts: ${summe.size} Namen gelesen, ${eindeutig.length} eindeutig, ${mehrdeutig.length} mehrdeutig`);
}

// ------------------------------------------------------------------ Häufige Wörter

/** Anzahl der häufigsten Einträge der Häufigkeitsliste, aus denen der Auszug gebildet wird. */
const HAEUFIGE_WOERTER_ANZAHL = 20000;

async function haeufigeWoerter() {
  const roh = (await hole(FREQ_URL, 'de_50k.txt')).toString('utf8').split('\n').map((z) => z.split(' ')[0] ?? '');
  // Alle Namenslisten einschließlich der Berliner Vornamen: Namen stehen nie in diesem Auszug
  const berlin = readFileSync(join(ziel, 'vornamen-berlin.ts'), 'utf8').split('\n').filter((z) => /^\p{Lu}\p{Ll}+/u.test(z));
  const namen = new Set([...VORNAMEN, ...MEHRDEUTIGE_VORNAMEN, ...NACHNAMEN, ...MEHRDEUTIGE_NACHNAMEN, ...berlin].map(normal));
  const woerter = [...new Set(roh.slice(0, HAEUFIGE_WOERTER_ANZAHL).filter((w) => /^\p{Ll}{4,}$/u.test(w)).map(normal))]
    .filter((w) => !namen.has(w))
    .sort((x, y) => x.localeCompare(y, 'de'));
  const inhalt = `${kopf([
    'ERZEUGT von scripts/erzeuge-woerterbuecher.ts – nicht von Hand ändern.',
    'Quelle: FrequencyWords, de_50k (Hermit Dave, aus OpenSubtitles 2018), github.com/hermitdave/FrequencyWords.',
    'Lizenz des Inhalts: Creative Commons Namensnennung – Weitergabe unter gleichen Bedingungen 4.0 (CC BY-SA 4.0).',
    'LIZENZ DIESER DATEI: CC BY-SA 4.0 wie die Quelle – NICHT die MIT-Lizenz des Codes.',
    `Bearbeitung: die ${HAEUFIGE_WOERTER_ANZAHL} häufigsten Einträge, nur Wörter aus mindestens 4 Kleinbuchstaben,`,
    'ohne alle Vor- und Nachnamen der Namenslisten (auch der Berliner Vornamen). Kleinschreibung wie in der Quelle.',
    `${woerter.length} Wörter.`,
  ])}
import { zeilen } from './hilfen.ts';

/** Häufige deutsche Wörter (ohne Namen): ein großgeschriebenes Wort aus dieser Liste ist nach einem Rollenwort kein Name. */
export const HAEUFIGE_WOERTER = zeilen(${alsListe(woerter)});
`;
  writeFileSync(join(ziel, 'haeufige-woerter.ts'), inhalt, 'utf8');
  console.log(`haeufige-woerter.ts: ${woerter.length} Wörter`);
}

// ------------------------------------------------------------------ Ersatzwerte

/**
 * Daten für Ersatzwerte: Gemeinden mit PLZ und Einwohnerzahl (Ersatzort ähnlicher Größe, passende PLZ) und
 * das Geschlecht der Berliner Vornamen (Ersatzvorname gleichen Geschlechts).
 */
async function ersatzdaten() {
  const zeilen = leseXlsx(await hole(GV_URL, 'gv-31122024.xlsx'));
  const eindeutig = new Set(readFileSync(join(ziel, 'gemeinden.ts'), 'utf8').split(/GEMEINDEN_MEHRDEUTIG/)[0].split('\n').map((z) => z.trim()));
  const gross = new Set(ORTE.map(normal));
  const aus: string[] = [];
  for (const z of zeilen) {
    if (z.A !== '60' || !z.H || !z.N) continue;
    const [name, ...weitere] = gemeindeVarianten(z.H);
    if (!name) continue;
    const einw = Number(z.J ?? 0);
    // wählbar als Ersatz: eindeutiger Name (kein gewöhnliches Wort, kein Personenname), ohne Sonderzeichen
    const waehlbar = (eindeutig.has(name) || gross.has(normal(name))) && /^[\p{L} -]+$/u.test(name) && name.length <= 24 ? 1 : 0;
    aus.push([name, z.N, einw, waehlbar, weitere.join('|')].join(';'));
  }
  const inhalt = `${kopf([
    'ERZEUGT von scripts/erzeuge-woerterbuecher.ts – nicht von Hand ändern.',
    'Quelle: Statistisches Bundesamt (Destatis), Gemeindeverzeichnis GV-ISys, Gemeinden in Deutschland',
    'nach Fläche, Bevölkerung und Postleitzahl, Gebietsstand 31.12.2024.',
    'Lizenz: Datenlizenz Deutschland – Namensnennung – Version 2.0 (https://www.govdata.de/dl-de/by-2-0).',
    'Bearbeitung: je Gemeinde Name (ohne Zusätze), Postleitzahl, Bevölkerung, ob als Ersatzort wählbar (eindeutiger',
    'Name ohne Sonderzeichen), Kurzformen. Nur für Ersatzwerte (Ort ähnlicher Größe, passende PLZ).',
    `${aus.length} Gemeinden.`,
  ])}
import { zeilen } from './hilfen.ts';

/** Zeilen "Name;PLZ;Einwohner;wählbar(0/1);Kurzformen(|)". */
export const GEMEINDEN_ERSATZ = zeilen(${alsListe(aus)});
`;
  writeFileSync(join(ziel, 'gemeinden-ersatz.ts'), inhalt, 'utf8');

  // Geschlecht der Berliner Vornamen (ab 90 % eines Geschlechts)
  const je = new Map<string, { w: number; m: number }>();
  for (const j of BERLIN_JAHRE) {
    for (const b of BERLIN_BEZIRKE) {
      const [kopfzeile, ...rest] = (await hole(berlinUrl(j, b), `berlin-${j}-${b}.csv`)).toString('utf8').replace(/^\uFEFF/, '').split(/\r?\n/);
      const sp = kopfzeile.split(',');
      const iName = sp.indexOf('vorname'), iAnz = sp.indexOf('anzahl'), iG = sp.indexOf('geschlecht');
      for (const z of rest) {
        const f = z.split(',');
        const name = f[iName]?.trim();
        if (!name || !/^\p{Lu}\p{Ll}+$/u.test(name)) continue;
        const e = je.get(name) ?? { w: 0, m: 0 };
        if (f[iG] === 'w') e.w += Number(f[iAnz] ?? 0);
        else if (f[iG] === 'm') e.m += Number(f[iAnz] ?? 0);
        je.set(name, e);
      }
    }
  }
  const w: string[] = [], m: string[] = [];
  for (const [name, e] of je) {
    if (e.w + e.m < 5) continue;
    if (e.w >= 0.9 * (e.w + e.m)) w.push(name);
    else if (e.m >= 0.9 * (e.w + e.m)) m.push(name);
  }
  const sortiere = (a: string[]) => a.sort((x, y) => x.localeCompare(y, 'de'));
  const inhalt2 = `${kopf([
    'ERZEUGT von scripts/erzeuge-woerterbuecher.ts – nicht von Hand ändern.',
    'Quelle: Liste der häufigen Vornamen in Berlin 2012–2023 (alle Bezirke), Open Data Berlin, CC BY 3.0 DE.',
    'Bearbeitung: Geschlecht je Vorname, wenn mindestens 90 % der Nennungen (mindestens 5) einem Geschlecht zugeordnet sind.',
    `${w.length} weibliche, ${m.length} männliche Vornamen. Nur für Ersatzwerte (Geschlecht des Ersatznamens).`,
  ])}
import { liste } from './hilfen.ts';

export const VORNAMEN_WEIBLICH_BERLIN = liste(${alsListe(sortiere(w))});

export const VORNAMEN_MAENNLICH_BERLIN = liste(${alsListe(sortiere(m))});
`;
  writeFileSync(join(ziel, 'vornamen-geschlecht.ts'), inhalt2, 'utf8');
  console.log(`gemeinden-ersatz.ts: ${aus.length} Gemeinden; vornamen-geschlecht.ts: ${w.length} w, ${m.length} m`);
}

await gemeinden();
await vornamen();
await haeufigeWoerter();
await ersatzdaten();
