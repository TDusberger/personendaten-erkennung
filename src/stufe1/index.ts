// Stufe 1: regelbasierte Erkennung. Reine Funktion text → Funde[] (ohne Sprachmodell, ohne Netz).
import type { Fund } from '../typen.ts';
import { ABRECHNUNGSZIFFER, findeAbrechnungsziffern } from './abrechnung.ts';
import { findeAngaben } from './angaben.ts';
import { findeBerufe } from './beruf.ts';
import { findeDaten } from './daten.ts';
import { findeMuster } from './muster.ts';
import { findeNamen } from './namen.ts';
import { findeOrte } from './orte.ts';
import { zusammenziehen } from './sperrung.ts';
import { findeSchutz } from './schutz.ts';
import { findeWendungen } from './wendungen.ts';
import { findeTabellenfelder } from './tabelle.ts';
import {
  W,
  bisFeldgrenze,
  esc,
  pruefeGeladen,
  woerterbuecherGeladen,
  istKleinschreibText,
  ladeWoerterbuecher,
  normal,
  type Kandidat,
  type Schutz,
} from './werkzeuge.ts';

export { ladeWoerterbuecher, woerterbuecherGeladen };

export type { Schutz };

function ueberlappt(a: { start: number; ende: number }, b: { start: number; ende: number }): boolean {
  return a.start < b.ende && b.start < a.ende;
}

/** Entitätsschlüssel für Nicht-Namen: gleicher Text (normalisiert) → gleiche Entität. */
function schluessel(text: string, k: Kandidat): string {
  if (k.entitaet) return k.entitaet;
  const roh = text.slice(k.start, k.ende);
  const n = ['IBAN', 'KVNR', 'KREDITKARTE', 'RVNR', 'STEUER_ID', 'TELEFON', ...NUMMERN].includes(k.typ)
    ? roh.replace(/[\s()/.-]/g, '').toUpperCase()
    : normal(roh).replace(/\s+/g, ' ');
  return `${k.typ}:${n}`;
}

export interface Stufe1Ergebnis {
  funde: Fund[];
  /** Geschützte Bereiche (zur Anzeige/Fehlersuche) */
  schutz: Schutz[];
}

export interface Stufe1Optionen {
  /**
   * Eigene Einrichtungen, die erhalten bleiben (z. B. "Universitätsklinikum Musterstadt"). Treffer werden nicht
   * ersetzt – auch nicht ihre Bestandteile (Ort im Namen). Standard: leer.
   */
  eigeneEinrichtungen?: string[];
}

/** Bereiche der eigenen Einrichtungen im Text (ganze Wörter, Groß-/Kleinschreibung egal). */
export function eigeneBereiche(text: string, namen: string[]): Schutz[] {
  if (!woerterbuecherGeladen()) return bereicheVon(text, namen);
  const z = zusammenziehen(text);
  return bereicheVon(z.text, namen).map((s) => ({ ...s, ...z.bereich(s.start, s.ende) }));
}
function bereicheVon(text: string, namen: string[]): Schutz[] {
  const aus: Schutz[] = [];
  for (const n of namen.map((x) => x.trim()).filter((x) => x.length >= 2)) {
    const re = new RegExp(`(?<![\\p{L}\\p{N}])${esc(n).replace(/\\? /g, '[ \\t]+')}(?![\\p{L}\\p{N}])`, 'giu');
    for (const m of text.matchAll(re)) aus.push({ start: m.index, ende: m.index + m[0].length, grund: `Eigene Einrichtung („${n}“)` });
  }
  return aus;
}

const NUMMERN = ['FALLNUMMER', 'PATIENTENNUMMER', 'AUFTRAGSNUMMER', 'VORGANGSNUMMER', 'PERSONALNUMMER', 'ARZTNUMMER'];
const kompakt = (x: string) => x.replace(/[\s()/.-]/g, '').toUpperCase();

/**
 * Gleiche Entität → gleicher Platzhalter, auch über Regeln hinweg:
 * - dieselbe Nummer mit verschiedenem Nummerntyp (Fall-/Patientennummer) → häufigster Typ, eine Entität;
 * - Institutionskennzeichen (nur Ziffern) einer Krankenkasse → die Kasse, wenn im Dokument genau eine genannt ist.
 */
function vereinheitliche(funde: Fund[]): void {
  const jeWert = new Map<string, Fund[]>();
  for (const f of funde) if (NUMMERN.includes(f.typ)) jeWert.set(kompakt(f.text), [...(jeWert.get(kompakt(f.text)) ?? []), f]);
  for (const [wert, liste] of jeWert) {
    const zaehl = new Map<string, number>();
    for (const f of liste) zaehl.set(f.typ, (zaehl.get(f.typ) ?? 0) + 1);
    const typ = [...zaehl].sort((a, b) => b[1] - a[1])[0][0] as Fund['typ'];
    for (const f of liste) { f.typ = typ; f.entitaet = `${typ}:${wert}`; }
  }
  const kassen = funde.filter((f) => f.typ === 'KRANKENKASSE');
  const namen = new Set(kassen.filter((f) => /\p{L}/u.test(f.text)).map((f) => f.entitaet));
  if (namen.size === 1) {
    const ziel = [...namen][0];
    for (const f of kassen) if (/^[\d\s]+$/.test(f.text)) f.entitaet = ziel;
  }
}

/** Kette akademischer Titel unmittelbar vor einer Stelle ("Prof. Dr. med. ", "Dipl.-Psych. ", "PD Dr. "). */
const TITEL_DAVOR = /(?<![\p{L}\p{N}.-])(?:(?:Prof\.|Dr\.(?:[ \t]?(?:med|rer|phil|jur|dent|vet|nat|pol|oec|ing|habil|h\.[ \t]?c|mult)\.)*(?:-Ing\.)?|PD|Priv\.-Doz\.|apl\.[ \t]?Prof\.|Dipl\.-[\p{L}]+\.?|cand\.[ \t]?(?:med|pharm|psych|dent)\.|MUDr\.|Mag\.|M\.[ \t]?Sc\.|B\.[ \t]?Sc\.)[ \t]+)+$/u;

/** Regeln für Nummern mit eigenem Etikett oder gültiger Prüfziffer: gelten auch dort, wo eine Abrechnungsziffer stehen könnte. */
const ETIKETTIERT = /^(?:(?:fall|patienten|auftrags|vorgangs|personal|arzt)nummer-kontext|nummer-verfolgt|kvnr|ausweis|ik-|aktenzeichen|iban|kreditkarte|rvnr|steuer-id)/;

const PERSONEN = new Set(['PATIENT', 'ANGEHOERIGER', 'ARZT', 'PFLEGE', 'PERSONAL', 'PERSON']);

/**
 * Die Regel für Schulen und Institute kürzt keine Einrichtung, die eine andere Regel weiter fasst ("MRT Institut
 * Dr. Rosenhain & Partner"): überlappende Stellen werden eine Einrichtung.
 */
function verbindeBildung(kandidaten: Kandidat[], gesperrt: (k: Kandidat) => boolean): void {
  const andere = kandidaten.filter((k) => (k.typ === 'EINRICHTUNG' || k.typ === 'ARBEITGEBER') && k.regel !== 'einrichtung-bildung' && !gesperrt(k));
  for (const b of kandidaten) {
    if (b.regel !== 'einrichtung-bildung' || gesperrt(b)) continue;
    for (let k = andere.find((x) => ueberlappt(x, b)); k; k = andere.find((x) => ueberlappt(x, b) && (x.start < b.start || x.ende > b.ende))) {
      b.start = Math.min(b.start, k.start);
      b.ende = Math.max(b.ende, k.ende);
      b.prio = Math.max(b.prio, k.prio);
      if (k.typ === 'ARBEITGEBER') b.typ = k.typ;
    }
  }
}

/** Funde und Schutzbereiche, immer in Positionen des übergebenen Textes (auch bei gesperrter Schrift). */
export function erkenneStufe1Detail(text: string, opt: Stufe1Optionen = {}): Stufe1Ergebnis {
  // Ohne Häufigkeitsliste wären Fachwörter nach Rollenwörtern wieder Namen: lieber abbrechen als still schlechter erkennen
  pruefeGeladen();
  const z = zusammenziehen(text);
  if (z.text === text) return erkenne(text, opt);
  const { funde, schutz } = erkenne(z.text, opt);
  let bis = 0;
  return {
    funde: funde.map((f, i) => {
      // Ein Fund in einem gesperrten Wort deckt die ganze Sperrung ab – außer dort steht schon der Nachbarfund
      const ganz = z.bereich(f.start, f.ende);
      const start = ganz.start < bis ? z.zuOriginal(f.start) : ganz.start;
      const ende = funde[i + 1] && z.zuOriginal(funde[i + 1].start) < ganz.ende ? z.zuOriginal(f.ende) : ganz.ende;
      bis = ende;
      return { ...f, start, ende, text: text.slice(start, ende) };
    }),
    schutz: schutz.map((s) => ({ ...s, ...z.bereich(s.start, s.ende) })),
  };
}

function erkenne(text: string, opt: Stufe1Optionen): Stufe1Ergebnis {
  const klein = istKleinschreibText(text);
  const ziffern = findeAbrechnungsziffern(text);
  const kandidaten: Kandidat[] = [
    ...findeMuster(text),
    ...findeDaten(text),
    ...findeOrte(text, ziffern),
    ...findeAngaben(text),
    ...findeNamen(text, klein),
    ...findeBerufe(text, klein),
  ]
    // Kein Fund geht über eine Feldgrenze (Tab, mehrere Leerzeichen, Zeilenumbruch) hinaus
    .map((k) => {
      const e = bisFeldgrenze(text, k.start, k.ende);
      return e === null ? null : e === k.ende ? k : { ...k, ende: e };
    })
    .filter((k): k is Kandidat => k !== null && k.ende > k.start)
    // Abrechnungsziffern sind weder Jahr ("2006") noch Rufnummer oder Kennnummer ("11302X")
    .filter((k) => ETIKETTIERT.test(k.regel) || !ziffern.some((z) => ueberlappt(z, k)));
  const schutz = [...findeSchutz(text), ...ziffern];
  const eigene = bereicheVon(text, opt.eigeneEinrichtungen ?? []);

  verbindeBildung(kandidaten, (k) => (k.wortbasiert && schutz.some((s) => ueberlappt(s, k))) || eigene.some((s) => ueberlappt(s, k)));

  // Verfolgte Namen und Namen allein aus dem Wörterbuch wachsen nicht in eine längere Entität anderen Typs hinein
  // und spalten sie nicht ("BKK Linde" bleibt eine Kasse, auch wenn "Linde" sonst als Name verfolgt wird)
  const fremd = (k: Kandidat) =>
    !PERSONEN.has(k.typ) && !(k.wortbasiert && schutz.some((s) => ueberlappt(s, k))) && !eigene.some((s) => ueberlappt(s, k));
  const huelle = kandidaten.filter(fremd);
  const schwach = (k: Kandidat) => k.regel === 'name-verfolgt' || k.regel === 'name-woerterbuch';
  for (let i = kandidaten.length - 1; i >= 0; i--) {
    const k = kandidaten[i];
    if (schwach(k) && huelle.some((h) => h.start <= k.start && h.ende >= k.ende && h.ende - h.start > k.ende - k.start)) kandidaten.splice(i, 1);
  }

  kandidaten.sort((a, b) => b.prio - a.prio || b.ende - b.start - (a.ende - a.start) || a.start - b.start);
  const angenommen: Kandidat[] = [];
  for (const k of kandidaten) {
    if (k.wortbasiert && schutz.some((s) => ueberlappt(s, k))) continue;
    // Eigene Einrichtung: weder als Ganzes noch in Teilen ersetzen
    if (eigene.some((s) => ueberlappt(s, k)) && ['EINRICHTUNG', 'ORT', 'ARBEITGEBER', 'PERSON', 'PATIENT', 'ARZT'].includes(k.typ)) continue;
    if (angenommen.some((a) => ueberlappt(a, k))) continue;
    angenommen.push(k);
  }
  // Tabellenzeilen "Etikett → Wert": Typ übernehmen (Datum → Geburtsdatum) und nicht abgedeckte Teile des Werts ergänzen
  for (const f of findeTabellenfelder(text)) {
    // In einem Sachwert (Kasse, Einrichtung …) ist ein nur verfolgter Name kein eigener Fund – der Wert bleibt ganz
    if (!PERSONEN.has(f.typ)) {
      for (const a of angenommen.filter((x) => x.start >= f.start && x.ende <= f.ende && PERSONEN.has(x.typ) && schwach(x))) {
        angenommen.splice(angenommen.indexOf(a), 1);
      }
    }
    const innen = angenommen.filter((a) => a.start >= f.start && a.ende <= f.ende);
    for (const a of innen) if (a.typ === 'DATUM' && f.typ === 'GEBURTSDATUM') a.typ = 'GEBURTSDATUM';
    if (angenommen.some((a) => ueberlappt(a, f) && (a.start < f.start || a.ende > f.ende))) continue;
    if (eigene.some((s) => ueberlappt(s, f))) continue;
    // Datum: die Datumsregeln sind genauer – ist dort schon ein Datum erkannt, nichts ergänzen (Uhrzeit bleibt)
    if ((f.typ === 'DATUM' || f.typ === 'GEBURTSDATUM') && innen.some((a) => a.typ === 'DATUM' || a.typ === 'GEBURTSDATUM')) continue;
    // Personen: ist der Wert schon als Person erkannt, nichts ergänzen (Titel, Kommata bleiben stehen)
    if (PERSONEN.has(f.typ) && innen.some((a) => PERSONEN.has(a.typ))) continue;
    // Sachwerte (Kasse, Nummer, Station …): ganzer Wert als EINE Stelle, wenn darin nur Funde desselben Typs liegen
    if (!PERSONEN.has(f.typ) && innen.length && innen.every((a) => a.typ === f.typ)) {
      let s0 = f.start, e0 = f.ende;
      while (s0 < e0 && /[\s,;:/()·-]/.test(text[s0])) s0++;
      while (e0 > s0 && /[\s,;:/()·.-]/.test(text[e0 - 1])) e0--;
      if (innen.length > 1 || innen[0].start !== s0 || innen[0].ende !== e0) {
        for (const a of innen) angenommen.splice(angenommen.indexOf(a), 1);
        angenommen.push({ ...innen[0], start: s0, ende: e0, regel: 'tabelle-wert', begruendung: `Wert in einer Tabellenzeile nach „${f.etikett}“`, entitaet: undefined });
      }
      continue;
    }
    let p = f.start;
    const luecken: { start: number; ende: number }[] = [];
    for (const a of [...innen].sort((x, y) => x.start - y.start)) {
      if (a.start > p) luecken.push({ start: p, ende: a.start });
      p = Math.max(p, a.ende);
    }
    if (p < f.ende) luecken.push({ start: p, ende: f.ende });
    for (const l of luecken) {
      let s = l.start, e = l.ende;
      while (s < e && /[\s,;:/()·-]/.test(text[s])) s++;
      while (e > s && /[\s,;:/()·.-]/.test(text[e - 1])) e--;
      if (e <= s || !/[\p{L}\p{N}]/u.test(text.slice(s, e))) continue;
      // Titel und Fachabteilungen allein nicht ergänzen
      if (/^(?:(?:Dr\.?|Prof\.?|med\.?|Herrn?|Frau|Hr\.?|Fr\.?|Schwester|Sr\.?|Pfl\.?|Pfleger(?:in)?|cand\.?|PD)(?:[ \t]+|$))+$/i.test(text.slice(s, e) + ' ')) continue;
      if (schutz.some((x) => ueberlappt(x, { start: s, ende: e }))) continue;
      // Fachabteilungen bleiben erhalten ("Station: Kardiologie")
      if (text.slice(s, e).split(/[\s/-]+/).every((w) => W.fach.has(normal(w)) || W.funktion.has(normal(w)))) continue;
      angenommen.push({
        typ: f.typ, start: s, ende: e, regel: 'tabelle-wert', prio: 0,
        begruendung: `Wert in einer Tabellenzeile nach „${f.etikett}“`,
      });
    }
  }
  // Akademische Titel direkt vor einer Person gehören zur Stelle ("Frau Dr. Martina Seefeld" → "Dr. Martina Seefeld"),
  // bei allen Personentypen; Anrede (Herr/Frau) bleibt stehen. Der Ersatz übernimmt Titel-Teile unverändert.
  for (const a of angenommen) {
    if (!PERSONEN.has(a.typ)) continue;
    const vor = text.slice(Math.max(0, a.start - 48), a.start);
    const m = TITEL_DAVOR.exec(vor);
    if (!m) continue;
    const s = a.start - m[0].length;
    if (angenommen.some((b) => b !== a && b.start < a.start && b.ende > s)) continue;
    a.start = s;
  }
  angenommen.sort((a, b) => a.start - b.start);

  const funde: Fund[] = angenommen.map((k) => ({
    typ: k.typ,
    start: k.start,
    ende: k.ende,
    text: text.slice(k.start, k.ende),
    quelle: 'regel',
    regel: k.regel,
    begruendung: k.begruendung,
    entitaet: schluessel(text, k),
  }));
  vereinheitliche(funde);
  return { funde, schutz };
}

/**
 * Schutzbereiche eines Textes (Eponyme, Wirkstoffe, Laborparameter, Familienanamnese, Fachgebiete, Studienkennungen)
 * sowie Abrechnungsziffern, feste englische Wendungen und eigene Einrichtungen – für Stufe 2: Vorschläge darin werden nicht ersetzt, nur als Hinweis gezeigt.
 */
export function schutzbereiche(text: string, opt: Stufe1Optionen = {}): Schutz[] {
  pruefeGeladen();
  const z = zusammenziehen(text);
  return [...findeSchutz(z.text), ...findeAbrechnungsziffern(z.text), ...findeWendungen(z.text), ...bereicheVon(z.text, opt.eigeneEinrichtungen ?? [])].map((s) => ({ ...s, ...z.bereich(s.start, s.ende) }));
}

export { ABRECHNUNGSZIFFER };
export { zusammenziehen, type Zusammengezogen } from './sperrung.ts';
export { istErhaltText } from './schutz.ts';
export { WENDUNG } from './wendungen.ts';

/** Stufe 1: text → Funde (Typ, Position, Regel, Begründung, Entität). */
export function erkenneStufe1(text: string, opt: Stufe1Optionen = {}): Fund[] {
  return erkenneStufe1Detail(text, opt).funde;
}
