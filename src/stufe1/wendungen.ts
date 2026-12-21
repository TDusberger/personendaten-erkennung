// Feste englische Wendungen: „Patient Journey“, „Junior Product Manager“ … sind keine Namen – nur als ganze
// Wendung und nicht im Namenszusammenhang. Steht ein Wort daraus anderswo als Name fest, entscheiden die Aufrufer.
import { ENGLISCHE_WENDUNGEN } from '../woerterbuecher/englische-wendungen.ts';
import { esc, type Schutz } from './werkzeuge.ts';

/** Schutzgrund einer festen Wendung */
export const WENDUNG = 'Feste englische Wendung';

const WENDUNG_RE = new RegExp(`(?<![\\p{L}\\p{N}-])(?:${ENGLISCHE_WENDUNGEN.map((w) => w.split(' ').map(esc).join('[ \\u00a0]')).join('|')})(?![\\p{L}\\p{N}]|-\\p{L})`, 'gu');
/** Anrede, Titel oder Namensfeld direkt davor */
const NAME_DAVOR =
  /(?:(?<!\p{L})(?:Herrn?|Frau|Hr\.|Fr\.|Dr\.|Prof\.|PD|Schwester|Sr\.|Pfleger(?:in)?|med\.|dent\.)[ \u00a0\t]+|(?<!\p{L})(?:Name|Vorname|Nachname|Familienname|Geburtsname|Patient(?:in)?|Pat\.|Versicherte[rn]?|Ansprechpartner(?:in)?|Angehörige[rn]?|Kontaktperson|Bezugsperson|Betreuer(?:in)?|Bevollmächtigte[rn]?|Hausarzt|Hausärztin|Arzt|Ärztin|Unterschrift|gez\.)(?:,[ \t]*Vorname)?[ \t]*(?::[ \t]*|\t[ \t]*| {2,}))$/u;
/** Geburtsdatum oder Alter dahinter; eine Jahreszahl ab 2000 („Patient Journey 2025“) ist keines von beiden */
const ALTER_DANACH = /^[ \t]*[,(]?[ \t]*(?:\n[ \t]*)?(?:geb|\*|Geburtsdatum|Alter|(?!20\d\d(?!\d))\d)/iu;

/** Steht [start, ende) in einem Namenszusammenhang? */
export const imNamenszusammenhang = (text: string, start: number, ende: number): boolean =>
  NAME_DAVOR.test(text.slice(Math.max(0, start - 60), start)) || ALTER_DANACH.test(text.slice(ende, ende + 30));

/** Feste Wendungen im Text, ohne solche im Namenszusammenhang */
export function findeWendungen(text: string): Schutz[] {
  return [...text.matchAll(WENDUNG_RE)]
    .map((m) => ({ start: m.index, ende: m.index + m[0].length, grund: WENDUNG }))
    .filter((w) => !imNamenszusammenhang(text, w.start, w.ende));
}
