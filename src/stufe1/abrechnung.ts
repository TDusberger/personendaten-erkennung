// Abrechnungsziffern (GOÄ, GOZ, EBM, BEMA): keine Personendaten, sie bleiben stehen. Geschützt wird nur über den
// Zusammenhang – Spaltenkopf, Gebührenordnung direkt davor, Form der Rechnungszeile –, nie über die Zahl allein:
// Eine Liste gültiger Ziffern würde fast jede kleine Zahl schützen, auch Patienten- und Fallnummern.
//
// GOÄ/GOZ/BEMA: ein bis vier Ziffern, evtl. mit Buchstabe ("1", "2404", "269a").
// EBM (GOP): fünf Ziffern, oft mit führender 0, evtl. mit Buchstabe ("03040", "11302X").
import type { Schutz } from './werkzeuge.ts';

export const ABRECHNUNGSZIFFER = 'Abrechnungsziffer';

const KURZ = '\\d{1,4}[A-Za-z]?';
const EBM = '\\d{5}[A-Z]?';
/** Ende einer Ziffer: kein Teil einer längeren Nummer ("2025-10447"), eines Datums, eines Betrags oder einer Uhrzeit */
const ENDE = '(?![\\p{L}\\p{N}]|[-–/.,:]\\d|[ \\t]?(?:€|%|EUR(?!\\p{L})))';
const TRENNER = '(?:[ \\t]*(?:,|;|\\+|&|/|-|–)[ \\t]*|[ \\t]+(?:und|oder|sowie|bis|bzw\\.|neben|plus)[ \\t]+)(?:(?:Nrn?\\.|Ziffern?|GOÄ|GOP|EBM)[ \\t]*)?';
const reihe = (z: string, trenner = TRENNER) => `${z}(?![\\p{L}\\p{N}])(?:${trenner}${z}(?![\\p{L}\\p{N}]))*${ENDE}`;

const NUMMERNWORT = '(?:Nrn?\\.?|Nummern?|Ziffern?|Ziff\\.|Positionen|Position|Pos\\.)';
const KATALOG_KURZ = '(?:UV-)?(?:GOÄ|GOAE|GOZ|BEMA)';
const KATALOG_EBM = '(?:EBM|GOP|Gebührenordnungsposition(?:en)?)';
const ZIFFERNWORT = '(?:Leistungs|Abrechnungs|Gebühren)ziffern?';
/** "GOÄ 2404", "GOÄ-Nrn. 2003 bis 2006", "nach Nr. 2404 GOÄ" steht unten */
const FLIESSTEXT = [
  `${KATALOG_KURZ}(?:[ \\t-]*${NUMMERNWORT})?[ \\t]*:?[ \\t]*(${reihe(KURZ)})`,
  // EBM-Nummern stehen auch ohne Trennzeichen nebeneinander ("GOP 03000 03040")
  `${KATALOG_EBM}(?:[ \\t-]*${NUMMERNWORT})?[ \\t]*:?[ \\t]*(${reihe(EBM, `(?:${TRENNER}|[ \\t]+)`)})`,
  `${ZIFFERNWORT}[ \\t]*:?[ \\t]*(${reihe(`(?:${EBM}|${KURZ})`)})`,
].map((q) => new RegExp(`(?<![\\p{L}\\p{N}])${q}`, 'gu'));
/** "Nr. 2404 GOÄ", "Ziffern 1 und 5 der GOÄ", "Ziffer 03040 EBM" */
const NACHGESTELLT = new RegExp(
  `(?<![\\p{L}\\p{N}-])${NUMMERNWORT}[ \\t]*(${reihe(`(?:${EBM}|${KURZ})`)})(?=[ \\t]+(?:(?:der|des|nach|laut|gemäß)[ \\t]+)?(?:${KATALOG_KURZ}|EBM)(?!\\p{L}))`,
  'gu',
);
/** Gebührenordnung irgendwo im Text: Voraussetzung dafür, dass "Ziffer 2006" allein genügt */
const GEBUEHRENORDNUNG = new RegExp(`(?<![\\p{L}\\p{N}])(?:${KATALOG_KURZ}|EBM|GOP|Gebührenordnung\\p{L}*|${ZIFFERNWORT})(?!\\p{L})`, 'u');
const ZIFFER_ALLEIN = new RegExp(`(?<![\\p{L}\\p{N}-])Ziffern?[ \\t]+(${reihe(`(?:${EBM}|${KURZ})`)})`, 'gu');
/**
 * Weitere Nummer im selben Satz nach einer Ziffer mit Gebührenordnung ("GOÄ-Nr. 1, ferner Nr. 2006"). Nur nach Komma oder
 * Bindewort: nach einem Hauptwort ("Rechnung Nr. 4711", "Patient Nr. 4711") ist es eine andere Nummer.
 */
const WEITERE = new RegExp(`(?:[,;(]|(?<!\\p{L})(?:und|oder|sowie|ferner|zusätzlich|auch|neben|plus|nach))[ \\t]+Nrn?\\.[ \\t]*(${reihe(KURZ)})`, 'gu');

const DATUM = '\\d{1,2}\\.\\d{1,2}\\.(?:\\d{4}|\\d{2})?';
const BETRAG = '(?:\\d{1,3}(?:\\.\\d{3})+|\\d+),\\d{2}';
const LUECKE = '[ \\t|;]+';
/**
 * Rechnungszeile "Datum – Ziffer – Leistungstext – (Anzahl) – Faktor – Betrag" ohne Spaltenkopf. Faktor UND Betrag sind Pflicht:
 * Eine Zeile mit Datum, Nummer, Text und Betrag allein ist auch eine Buchung im Kontoauszug.
 */
const ZEILE = new RegExp(
  `^[ \\t|]*(?:(?:${DATUM})${LUECKE})?(?:${NUMMERNWORT}[ \\t]*)?((?:${EBM}|${KURZ}))${LUECKE}(?=\\p{L})([^\\n]*?[^ \\t|;\\n])${LUECKE}(?:\\d{1,2}[ \\t]?x?${LUECKE})?` +
    `(?:x[ \\t]?)?[0-9],\\d{1,3}(?:-?fach|x)?${LUECKE}(?:\\d{1,2}${LUECKE})?(?:(?:€|EUR)[ \\t]*${BETRAG}|${BETRAG}[ \\t]*(?:€|EUR))[ \\t|]*\\r?$`,
  'gmu',
);
/** Steht so etwas in der Zeile, ist die Zahl am Anfang womöglich dessen Nummer */
const ANDERE_NUMMER = /(?<!\p{L})(?:Rechnung|Patient|Fall|Versicher|Kunde|Auftrag|Vorgang|Konto)/iu;

/** Spaltenkopf, der für sich genommen eine Gebührenordnung nennt */
const KOPF_STARK = new RegExp(
  `^(?:(?:${KATALOG_KURZ}|EBM|GOP)(?:[ /-]*(?:${NUMMERNWORT}|GOZ|GOÄ|GOP|EBM))?|Gebührenordnungsposition(?:en)?|${ZIFFERNWORT}|Geb(?:ühren)?\\.?-?Nr\\.?)$`,
  'iu',
);
/** Spaltenkopf, der nur in einer Rechnungstabelle eine Abrechnungsziffer meint */
const KOPF_SCHWACH = new RegExp(`^${NUMMERNWORT}$`, 'iu');
const RECHNUNGSKOPF = /^(?:Leistung(?:en|stext|sbeschreibung|sbezeichnung)?|Bezeichnung(?: der Leistung)?|Faktor|Steigerung(?:ssatz|sfaktor)?|Satz|Punkte|Punktzahl)$/iu;
/** Kopf eines Felds mit Personenbezug: dann ist "Nr." womöglich eine Patienten- oder Rechnungsnummer */
const PERSONENKOPF = /(?:patient|name|versicher|fall|rechnung|kunde|auftrag|geb)/iu;
const FELD_ZIFFERN = new RegExp(`^(${KURZ}|${EBM})(?![\\p{L}\\p{N}])(?:(?:[ \\t]*[,;+/][ \\t]*|[ \\t]+)(?:${KURZ}|${EBM})(?![\\p{L}\\p{N}]))*(?=$|[ \\t]+\\p{L})${ENDE}`, 'u');

interface Feld {
  text: string;
  start: number;
}

/** Felder einer Zeile: "|", Tabulator (leere Felder zählen mit) oder mindestens zwei Leerzeichen. */
function felder(zeile: string): { art: 'index' | 'spalte'; felder: Feld[] } {
  const zeichen = zeile.includes('|') ? '|' : zeile.includes('\t') ? '\t' : null;
  const aus: Feld[] = [];
  const re = zeichen ? new RegExp(`[^${zeichen === '|' ? '|' : '\\t'}]*`, 'g') : /\S+(?: \S+)*/g;
  let p = 0;
  if (zeichen) {
    for (const t of zeile.split(zeichen)) {
      aus.push({ text: t.trim(), start: p + (t.length - t.trimStart().length) });
      p += t.length + 1;
    }
  } else for (const m of zeile.matchAll(re)) aus.push({ text: m[0], start: m.index });
  return { art: zeichen ? 'index' : 'spalte', felder: aus };
}

function ausTabellen(text: string, add: (start: number, ende: number) => void): void {
  let kopf: { art: 'index' | 'spalte'; nr: number; felder: Feld[] } | null = null;
  let pos = 0;
  for (const roh of text.split('\n')) {
    const offset = pos;
    pos += roh.length + 1;
    const zeile = roh.replace(/\r$/, '');
    if (!zeile.trim()) {
      kopf = null; // Leerzeile beendet die Tabelle
      continue;
    }
    const z = felder(zeile);
    if (z.felder.length >= 2 && !/\d/.test(zeile)) {
      // Zeichenreste vor dem Wort stammen vom Tabellenrand eingelesener Bilder ("°GOP", "_GOÄ")
      const texte = z.felder.map((f) => f.text.replace(/^[^\p{L}\p{N}]+/u, '').replace(/:$/, ''));
      let nr = texte.findIndex((t) => KOPF_STARK.test(t));
      if (nr < 0 && texte.some((t) => RECHNUNGSKOPF.test(t)) && !texte.some((t) => PERSONENKOPF.test(t))) nr = texte.findIndex((t) => KOPF_SCHWACH.test(t));
      if (nr >= 0) {
        kopf = { art: z.art, nr, felder: z.felder };
        continue;
      }
    }
    if (!kopf || z.art !== kopf.art) continue;
    const { nr, felder: k } = kopf;
    let feld: Feld | undefined;
    if (kopf.art === 'index') feld = z.felder[nr];
    // Leerzeichen-Spalten: das Feld, dessen nächster Spaltenkopf (links- oder rechtsbündig) die Ziffernspalte ist
    else {
      const abstand = (f: Feld, h: Feld) => Math.min(Math.abs(f.start - h.start), Math.abs(f.start + f.text.length - h.start - h.text.length));
      feld = z.felder.find((f) => /^\d/.test(f.text) && k.every((h, i) => i === nr || abstand(f, k[nr]) < abstand(f, h)) && abstand(f, k[nr]) <= 6);
    }
    const m = feld && FELD_ZIFFERN.exec(feld.text);
    if (m) add(offset + feld!.start, offset + feld!.start + m[0].length);
  }
}

/**
 * Tabelle, deren Zellen einzeln untereinander stehen (aus Word oder PDF kopiert): Ziffer, Leistungstext, evtl. Anzahl,
 * Faktor und Betrag je in einer eigenen Zeile.
 */
const ZELLEN = new RegExp(
  `(?<=^|\\n)[ \\t]*((?:${EBM}|${KURZ}))[ \\t]*\\r?\\n[ \\t]*(\\p{L}[^\\n]*)\\n(?:[ \\t]*\\d{1,2}[ \\t]*\\r?\\n)?[ \\t]*[0-9],\\d{1,3}[ \\t]*\\r?\\n[ \\t]*(?:(?:€|EUR)[ \\t]*${BETRAG}|${BETRAG}[ \\t]*(?:€|EUR))[ \\t]*(?=\\r?\\n|$)`,
  'gu',
);

/** Abrechnungsziffern im Text (nur die Ziffern selbst, ohne "GOÄ" und Leistungstext). */
export function findeAbrechnungsziffern(text: string): Schutz[] {
  const aus: Schutz[] = [];
  const add = (start: number, ende: number) => {
    if (!aus.some((a) => a.start < ende && start < a.ende)) aus.push({ start, ende, grund: ABRECHNUNGSZIFFER });
  };
  /** letzte Gruppe am Ende des Treffers */
  const amEnde = (m: RegExpExecArray, versatz = 0) => add(versatz + m.index + m[0].length - m[1].length, versatz + m.index + m[0].length);

  ausTabellen(text, add);
  for (const m of text.matchAll(ZEILE)) {
    if (ANDERE_NUMMER.test(m[2])) continue;
    const s = m.index + m[0].indexOf(m[1], new RegExp(`^[ \\t|]*(?:${DATUM})?`, 'u').exec(m[0])![0].length);
    add(s, s + m[1].length);
  }
  for (const m of text.matchAll(ZELLEN)) {
    if (ANDERE_NUMMER.test(m[2])) continue;
    const s = m.index + m[0].indexOf(m[1]);
    add(s, s + m[1].length);
  }
  for (const re of [...FLIESSTEXT, NACHGESTELLT]) for (const m of text.matchAll(re)) amEnde(m);
  if (GEBUEHRENORDNUNG.test(text)) for (const m of text.matchAll(ZIFFER_ALLEIN)) amEnde(m);
  for (const a of [...aus]) {
    // Rest des Satzes (Punkte nach "Nr."/"Nrn." beenden ihn nicht)
    const rest = /^(?:Nrn?\.|[^\n.!?])*/u.exec(text.slice(a.ende, a.ende + 160))![0];
    const vor = text.slice(Math.max(0, a.start - 24), a.start);
    if (!GEBUEHRENORDNUNG.test(vor)) continue;
    for (const m of rest.matchAll(WEITERE)) amEnde(m, a.ende);
  }
  return aus.sort((a, b) => a.start - b.start);
}
