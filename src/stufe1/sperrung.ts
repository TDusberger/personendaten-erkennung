// Gesperrte Schrift ("H e n r i k e   M u s t e r f r a u"): Buchstaben zusammenziehen, Positionen zurückrechnen.
// Als Sperrung gilt nur eine Folge einzelner Buchstaben (Bindestrich dazwischen erlaubt) mit überall gleichem Abstand.
import { istEinrichtungsKompositum } from './orte.ts';
import { W, normal, pruefeGeladen, siehtWieSachwortAus } from './werkzeuge.ts';

export interface Zusammengezogen {
  /** Text ohne Sperrung; ohne Fund einer Sperrung genau der übergebene Text */
  text: string;
  /** Index im zusammengezogenen Text → Index im übergebenen Text (auch für ein exklusives Ende) */
  zuOriginal: (index: number) => number;
  /** Bereich im zusammengezogenen Text → Bereich im übergebenen Text; deckt angeschnittene Sperrungen ganz ab */
  bereich: (start: number, ende: number) => { start: number; ende: number };
}

const LEER = '[ \\u00a0\\u2002-\\u200a\\u202f]';
const BUCHSTABE = '\\p{L}\\p{M}*';
const FOLGE = new RegExp(`(?<![\\p{L}\\p{N}\\p{M}])${BUCHSTABE}(${LEER}{1,3})(?:(?:${BUCHSTABE}|-)\\1(?!${LEER}))*${BUCHSTABE}(?![\\p{L}\\p{N}\\p{M}]|[.'’]\\p{L})`, 'gu');
/** Breitere Lücke zwischen zwei gesperrten Wörtern; mehr Leerzeichen sind eine Spaltengrenze */
const WORTLUECKE = new RegExp(`^${LEER}{2,8}$`, 'u');

function istSperrung(wort: string): boolean {
  const b = [...wort.normalize('NFC').replace(/-/g, '')];
  if (/^-|-$|--/.test(wort) || b.length < 3) return false;
  // Aufzählung oder Ankreuzfelder ("A B C D", "x x x x")
  if (new Set(b.map((x) => x.toLowerCase())).size < 2 || b.every((x, i) => i === 0 || x.codePointAt(0) === b[i - 1].codePointAt(0)! + 1)) return false;
  // Drei Buchstaben nur in Wortform ("J a n"), sonst Kürzel ("T N M", "m w d")
  return b.length > 3 || /^\p{Lu}\p{Ll}+$/u.test(b.join(''));
}

/** Wortgrenzen in einer Sperrung ohne breitere Lücke: klein→groß, bei Großbuchstaben nach einem Vornamen der Liste */
function wortgrenzen(wort: string): number[] {
  const aus = [...wort.matchAll(/(?<=\p{Ll}\p{M}*)(?=\p{Lu})/gu)].map((m) => m.index);
  if (aus.length || !/^\p{Lu}{8,}$/u.test(wort) || siehtWieSachwortAus(wort) || W.fachwoerter.has(normal(wort)) || istEinrichtungsKompositum(wort)) return aus;
  for (let i = wort.length - 4; i >= 4; i--) {
    const rest = wort.slice(i);
    if (W.vornamen.has(normal(wort.slice(0, i))) && !W.haeufig.has(normal(wort.slice(0, i))) && !siehtWieSachwortAus(rest)) return [i];
  }
  return aus;
}

export function zusammenziehen(text: string): Zusammengezogen {
  pruefeGeladen();
  const stellen: { start: number; ende: number; luecke: number }[] = [];
  for (const m of text.matchAll(FOLGE)) {
    if (istSperrung(m[0].replaceAll(m[1], ''))) stellen.push({ start: m.index, ende: m.index + m[0].length, luecke: m[1].length });
  }
  if (!stellen.length) return { text, zuOriginal: (i) => i, bereich: (start, ende) => ({ start, ende }) };

  let neu = '';
  /** Index im neuen Text → Index im Original */
  const karte: number[] = [];
  const woerter: { start: number; ende: number }[] = [];
  const nimm = (von: number, bis: number) => {
    for (let i = von; i < bis; i++) karte.push(i);
    neu += text.slice(von, bis);
  };
  let p = 0;
  stellen.forEach((s, k) => {
    const davor = text.slice(p, s.start);
    const vorige = stellen[k - 1];
    if (vorige && WORTLUECKE.test(davor) && davor.length > s.luecke) {
      karte.push(p);
      neu += ' ';
    } else nimm(p, s.start);
    const zeichen = [...text.slice(s.start, s.ende).matchAll(new RegExp(`[^${LEER.slice(1, -1)}]+`, 'gu'))];
    const wort = zeichen.map((z) => z[0]).join('');
    const grenzen = new Set(wortgrenzen(wort));
    let anfang = neu.length;
    let i = 0;
    for (const z of zeichen) {
      if (grenzen.has(i)) {
        woerter.push({ start: anfang, ende: neu.length });
        karte.push(s.start + z.index - s.luecke);
        neu += ' ';
        anfang = neu.length;
      }
      nimm(s.start + z.index, s.start + z.index + z[0].length);
      i += z[0].length;
    }
    woerter.push({ start: anfang, ende: neu.length });
    p = s.ende;
  });
  nimm(p, text.length);
  karte.push(text.length);
  const zuOriginal = (i: number) => karte[Math.max(0, Math.min(i, neu.length))];
  return {
    text: neu,
    zuOriginal,
    bereich(start, ende) {
      for (const w of woerter) {
        if (w.start < start && start < w.ende) start = w.start;
        if (w.start < ende && ende < w.ende) ende = w.ende;
      }
      return { start: zuOriginal(start), ende: zuOriginal(ende) };
    },
  };
}
