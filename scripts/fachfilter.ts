// Gemeinsamer Filter für die Fachwortlisten aus Wikidata und Wiktionary (seit 1.6.0). Die Listen dienen allein dazu,
// Fachwörter nicht als möglichen Namen gelb zu melden (Verdachtsstellen). Deshalb wird alles entfernt, was auch ein
// Name sein kann: Ein Wort, das zugleich Vor- oder Familienname ist, bleibt bewusst verdächtig.
import { join } from 'node:path';
import { W } from '../src/stufe1/werkzeuge.ts';
import { normal } from '../src/woerterbuecher/hilfen.ts';
import { wikidataNamen } from './wikidata.ts';

/** Einzelwort oder Bindestrichwort in lateinischer Schrift (Ziffern nur nach einem Bindestrich: „Interleukin-6“) */
const FORM = /^\p{Script=Latin}[\p{Script=Latin}\p{M}]*(?:-[\p{Script=Latin}\p{M}\p{N}]+)*$/u;

export interface Filter {
  /** prüft ein Wort; Rückgabe: normalisierte Form oder der Grund, warum es entfällt */
  pruefe(wort: string): { ok: string } | { weg: string };
}

export function fachfilter(wurzel: string): Filter {
  // Namensformen aus Wikidata (Vor- und Familiennamen in sechs Sprachen, Rohdaten von erzeuge-namensbremse.ts)
  const namen = wikidataNamen(join(wurzel, '.cache', 'woerterbuecher', 'wikidata'));
  if (namen.size < 100_000) throw new Error(`Nur ${namen.size} Namensformen aus Wikidata – zuerst npm run namensbremse:erzeugen`);
  const istName = (n: string) =>
    W.vornamen.has(n) || W.nachnamen.has(n) || W.vornamenMehrdeutig.has(n) || W.nachnamenMehrdeutig.has(n) || W.namensbremse.has(n) || namen.has(n);
  const istOrt = (n: string) => W.gemeinden.has(n) || W.gemeindenMehrdeutig.has(n) || W.orte.has(n);
  // schon bekannt: Aufnahme wäre doppelt (Größe), Ergebnis unverändert
  const bekannt = (n: string) => W.fachwoerter.has(n) || W.medizin.has(n) || W.fach.has(n) || W.labor.has(n) || W.wirkstoffe.has(n) || W.arzneimittel.has(n);
  return {
    pruefe(wort) {
      const w = wort.trim();
      if (!FORM.test(w)) return { weg: 'form' };
      if (w.replace(/[^\p{L}]/gu, '').length < 4) return { weg: 'kurz' };
      const n = normal(w);
      // jeder Teil eines Bindestrichworts zählt einzeln: „Wolf-Hirschhorn“ enthält einen Namen
      const teile = n.split('-').filter((t) => /\p{L}/u.test(t));
      if (teile.some(istName)) return { weg: 'name' };
      if (teile.some(istOrt)) return { weg: 'ort' };
      if (W.haeufig.has(n) || W.allgemein.has(n) || W.funktion.has(n) || W.englisch.has(n)) return { weg: 'allgemein' };
      if (bekannt(n)) return { weg: 'bekannt' };
      return { ok: n };
    },
  };
}
