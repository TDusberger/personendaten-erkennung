// Stufe 1: regelbasierte Erkennung. Reine Funktion text → Funde[] (ohne Sprachmodell, ohne Netz).
import type { ErsetzTyp, Fund } from '../typen.ts';
import { ABRECHNUNGSZIFFER, findeAbrechnungsziffern } from './abrechnung.ts';
import { findeAngaben } from './angaben.ts';
import { findeBerufe } from './beruf.ts';
import { findeDaten } from './daten.ts';
import { findeMuster, type WerteGedaechtnis } from './muster.ts';
import { findeNamen, istRollenwort, typAllgemeinSpalte, type NamenGedaechtnis } from './namen.ts';
import { sicherer, stufeVon } from './sicherheit.ts';
import { findeOrte } from './orte.ts';
import { zusammenziehen } from './sperrung.ts';
import { findeSchutz } from './schutz.ts';
import { findeWendungen } from './wendungen.ts';
import { findeTabellenfelder } from './tabelle.ts';
import { Belegt, Bereiche, Raster } from './bereiche.ts';
import {
  MENGE_DANACH,
  W,
  bekanntesSachwort,
  bisFeldgrenze,
  hatSachEndung,
  esc,
  pruefeGeladen,
  woerterbuecherGeladen,
  istKleinschreibText,
  ladeWoerterbuecher,
  ladeFachlexikon,
  fachlexikonGeladen,
  normal,
  type Kandidat,
  type Schutz,
} from './werkzeuge.ts';

export { fachlexikonGeladen, ladeFachlexikon, ladeWoerterbuecher, woerterbuecherGeladen };

export type { Schutz };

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
  /**
   * Art der Texte (seit 1.4.0). "medizin" (Standard): Personen mit Anrede, aus Namensspalten und nach allgemeinen Rollen
   * sind PATIENT. "allgemein" (Miet-, Schul-, Kunden-, Rechtssachen): diese sind PERSON; ARZT, PFLEGE und PATIENT nur bei
   * eindeutigem Zusammenhang ("Dr. med.", "Ärztin", "Pflege:", "Patient:"), Verwandte bleiben ANGEHOERIGER;
   * Stationen nur mit Etikett ("Station 4", nicht "auf der 3a"). Dieselben Stellen, nur andere Typen.
   */
  kontext?: 'medizin' | 'allgemein';
}

/** Gedächtnis einer Sitzung (siehe erstelleSitzung): bekannte Personen und Nummern aus früheren Stücken */
export interface Gedaechtnis extends NamenGedaechtnis, WerteGedaechtnis {}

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
const NUMMERNSPALTE = new Set(['FALLNUMMER', 'PATIENTENNUMMER', 'AUFTRAGSNUMMER', 'VORGANGSNUMMER', 'PERSONALNUMMER', 'ARZTNUMMER', 'KVNR', 'KONTONUMMER', 'TELEFON', 'PLZ']);

/**
 * Die Regel für Schulen und Institute kürzt keine Einrichtung, die eine andere Regel weiter fasst ("MRT Institut
 * Dr. Rosenhain & Partner"): überlappende Stellen werden eine Einrichtung.
 */
function verbindeBildung(kandidaten: Kandidat[], gesperrt: (k: Kandidat) => boolean): void {
  const andere = new Raster(kandidaten.filter((k) => (k.typ === 'EINRICHTUNG' || k.typ === 'ARBEITGEBER') && k.regel !== 'einrichtung-bildung' && !gesperrt(k)));
  for (const b of kandidaten) {
    if (b.regel !== 'einrichtung-bildung' || gesperrt(b)) continue;
    for (let k: Kandidat | undefined = andere.ueberlappend(b)[0]; k; k = andere.ueberlappend(b).find((x) => x.start < b.start || x.ende > b.ende)) {
      b.start = Math.min(b.start, k.start);
      b.ende = Math.max(b.ende, k.ende);
      b.prio = Math.max(b.prio, k.prio);
      if (k.typ === 'ARBEITGEBER') b.typ = k.typ;
    }
  }
}

/** Begründung eines Tabellenwerts */
/** Stufe eines Tabellenwerts: Spalte nur vermutet → unsicher, Wert passt nur zum Teil → wahrscheinlich, sonst sicher */
/** Nummernarten, bei denen eine Zahl mit Einheit danach eine Menge ist (seit 1.5.4) */
const NUMMERN_TYPEN = new Set<string>(['ZIMMER', 'STATION', 'KONTONUMMER', 'AUFTRAGSNUMMER', 'FALLNUMMER', 'PATIENTENNUMMER', 'VORGANGSNUMMER', 'PERSONALNUMMER', 'ARZTNUMMER', 'TELEFON', 'PLZ']);

function feldStufe(f: { vermutet?: boolean; teilweise?: boolean; unbestaetigt?: boolean }): string | undefined {
  return f.vermutet ? 'tabelle-wert:vermutet' : f.unbestaetigt ? 'tabelle-wert:unbestaetigt' : f.teilweise ? 'tabelle-wert:teilweise' : undefined;
}

function wertGrund(f: { etikett: string; vermutet?: boolean; teilweise?: boolean; unbestaetigt?: boolean }): string {
  if (f.vermutet) return `Wert in einer Tabellenzeile ohne Spaltenzuordnung, vermutlich „${f.etikett}“`;
  return `Wert in einer Tabellenzeile nach „${f.etikett}“${f.teilweise || f.unbestaetigt ? ', Name nicht bestätigt' : ''}`;
}

/**
 * Für Stellen h: Gibt es eine, die k ganz enthält und länger ist? (wie h.some((x) => x.start <= k.start &&
 * x.ende >= k.ende && x.ende - x.start > k.ende - k.start), aber mit Binärsuche)
 */
function umschliesst(h: readonly { start: number; ende: number }[]): (k: { start: number; ende: number }) => boolean {
  const s = [...h].sort((a, b) => a.start - b.start);
  const maxEnde = [-Infinity];
  for (const x of s) maxEnde.push(Math.max(maxEnde[maxEnde.length - 1], x.ende));
  return (k) => {
    let lo = 0, hi = s.length;
    while (lo < hi) { const m = (lo + hi) >> 1; if (s[m].start < k.start) lo = m + 1; else hi = m; }
    // früher beginnend: reicht eine bis k.ende, ist sie länger
    if (maxEnde[lo] >= k.ende) return true;
    // gleich beginnend: muss weiter reichen
    for (let i = lo; i < s.length && s[i].start === k.start; i++) if (s[i].ende > k.ende) return true;
    return false;
  };
}

/** Funde und Schutzbereiche, immer in Positionen des übergebenen Textes (auch bei gesperrter Schrift). */
export function erkenneStufe1Detail(text: string, opt: Stufe1Optionen = {}): Stufe1Ergebnis {
  return erkenneMitGedaechtnis(text, opt);
}

/** Wie erkenneStufe1Detail; mit Gedächtnis gelten Personen und Nummern früherer Stücke auch hier (und es wird ergänzt). */
export function erkenneMitGedaechtnis(text: string, opt: Stufe1Optionen, gedaechtnis?: Gedaechtnis): Stufe1Ergebnis {
  // Ohne Häufigkeitsliste wären Fachwörter nach Rollenwörtern wieder Namen: lieber abbrechen als still schlechter erkennen
  pruefeGeladen();
  const z = zusammenziehen(text);
  if (z.text === text) return erkenne(text, opt, gedaechtnis);
  const { funde, schutz } = erkenne(z.text, opt, gedaechtnis);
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

/** Großgeschriebenes Wort direkt nach einer Zahl, nicht am Satzende abgekürzt */
const WORT_NACH_ZAHL = /^[ \t]+(\p{Lu}[\p{Ll}\p{M}]+(?:-\p{L}+)*)(?![\p{L}\p{N}.])/u;
const LAGEWORT = /^(?:nord|nordens?|süd|südens?|ost|ostens?|west|westens?|mitte|links|rechts|oben|unten|vorne|hinten|alt|neu)$/iu;

/**
 * Gezähltes Hauptwort nach einer kurzen Zahl (seit 1.6.1): "7 Haltestellen", "3 Kunden", "2 Blatt". Dann zählt die Zahl
 * etwas und ist keine Kennung. Gezählt wird ein bekanntes Hauptwort in der Mehrzahl (Endung -n, -en, -s) oder ein Maßwort,
 * das nach Zahlen in der Einzahl steht (Blatt, Bogen, Paar, Satz, Dutzend). Nicht, wenn das Wort ein Etikett, eine Rolle
 * oder Anrede, ein Einrichtungs- oder Fachgebietswort, ein Ort, ein Name oder eine Lageangabe ist ("Station 7 Zimmer 3",
 * "Zimmer 4 Herr …", "Station 4 Kardiologie", "Station 3 Nord"), und nicht, wenn danach eine weitere Kennung folgt
 * ("Haus 3", "Ebene B"). Lange Zahlen (ab 5 Ziffern) sind vor einem Sachwort eher Kennungen ("Einsendung 20251231
 * Blutbild"); für sie gelten nur Einheiten. Gibt die Länge von Leerraum und Wort zurück.
 */
const MASSWORT = /^(?:blatt|bogen|paar|satz|dutzend)$/u;
function hauptwortNachZahl(rest: string, zahl: string): number {
  if (zahl.length > 4) return 0;
  const m = WORT_NACH_ZAHL.exec(rest);
  if (!m) return 0;
  const w = m[1];
  const n = normal(w);
  if (!MASSWORT.test(n) && (zahl === '1' || !/(?:n|s)$/u.test(n))) return 0;
  if (istRollenwort(w) || LAGEWORT.test(w) || W.einrichtung.has(n) || W.fach.has(n) || W.gemeinden.has(n) || W.orte.has(n) || W.vornamen.has(n) || W.nachnamen.has(n)) return 0;
  if (/^[ \t]+(?:\d|\p{Lu}(?![\p{L}]))/u.test(rest.slice(m[0].length))) return 0;
  return bekanntesSachwort(w) || hatSachEndung(w) ? m[0].length : 0;
}

/**
 * Zahl und Hauptwort nach einem Nummern- oder Ortsetikett sind eine Menge, keine Kennung (seit 1.6.1, für alle
 * Etiketten gemeinsam): "Station 7 Haltestellen entfernt", "Probe 20250 Milliliter", "Fax: 2 Blatt", "Kasse: 3 Kunden".
 * Die Zahl allein, ein Etikettwert aus Zahl und Hauptwort und ein Ort, der auf das Hauptwort fällt, entfallen.
 * Postleitzahlen haben kein Etikett und bleiben ("10117 Altstadt").
 */
function ohneZahlMitHauptwort(text: string, kandidaten: Kandidat[]): Kandidat[] {
  const mengen: [number, number][] = [];
  const bleibt = kandidaten.filter((k) => {
    const roh = text.slice(k.start, k.ende);
    // Einheit (wie bis 1.6.0, auch nach Postleitzahlen)
    if (NUMMERN_TYPEN.has(k.typ) && /^\d+$/.test(roh)) {
      const einheit = MENGE_DANACH.exec(text.slice(k.ende, k.ende + 40));
      if (einheit) {
        mengen.push([k.start, k.ende + einheit[0].length]);
        return false;
      }
    }
    // gezähltes Hauptwort: nur nach einem Etikett, also nicht nach Postleitzahlen
    if (k.typ === 'PLZ' || !(NUMMERN_TYPEN.has(k.typ) || k.typ === 'KRANKENKASSE' || k.regel.startsWith('tabelle-wert'))) return true;
    const zahl = /^\d+(?=$|[ \t])/.exec(roh);
    if (!zahl || (roh.length > zahl[0].length && !k.regel.startsWith('tabelle-wert') && k.typ !== 'KRANKENKASSE' && k.typ !== 'TELEFON')) return true;
    const ende = k.start + zahl[0].length;
    const l = hauptwortNachZahl(text.slice(ende, ende + 60), zahl[0]);
    if (!l) return true;
    mengen.push([k.start, ende + l]);
    return false;
  });
  if (!mengen.length) return bleibt;
  const auf = (k: Kandidat) => mengen.some(([s, e]) => k.start < e && k.ende > s);
  return bleibt.filter((k) => !((k.typ === 'ORT' || k.typ === 'PLZ' || k.regel.startsWith('ort-nach-plz')) && auf(k)));
}

function erkenne(text: string, opt: Stufe1Optionen, gedaechtnis?: Gedaechtnis): Stufe1Ergebnis {
  const allgemein = opt.kontext === 'allgemein';
  const klein = istKleinschreibText(text);
  const ziffern = findeAbrechnungsziffern(text);
  const zifferB = new Bereiche(ziffern);
  let kandidaten: Kandidat[] = [
    ...findeMuster(text, gedaechtnis),
    ...findeDaten(text),
    ...findeOrte(text, ziffern, klein),
    ...findeAngaben(text),
    ...findeNamen(text, klein, gedaechtnis),
    ...findeBerufe(text, klein),
  ]
    // Kein Fund geht über eine Feldgrenze (Tab, mehrere Leerzeichen, Zeilenumbruch) hinaus
    .map((k) => {
      const e = bisFeldgrenze(text, k.start, k.ende);
      return e === null ? null : e === k.ende ? k : { ...k, ende: e };
    })
    .filter((k): k is Kandidat => k !== null && k.ende > k.start)
    // Abrechnungsziffern sind weder Jahr ("2006") noch Rufnummer oder Kennnummer ("11302X")
    .filter((k) => ETIKETTIERT.test(k.regel) || !zifferB.ueberlappt(k))
    // Kontext "allgemein": Station nur mit Etikett ("auf der 3a" ist dort keine Station)
    .filter((k) => !(allgemein && k.regel === 'station-auf'));
  // Zahl mit Einheit, Zählwort oder Frist danach ist eine Menge, keine Nummer – für alle Nummernarten (seit 1.5.4:
  // "Zimmer 20 Quadratmeter", "Station 5 Minuten entfernt", "Konto 12000 Euro überzogen", "Probe 20250 Gramm"); seit 1.6.1
  // auch mit gezähltem Hauptwort, und ein Ort auf dem Wort danach entfällt mit
  kandidaten = ohneZahlMitHauptwort(text, kandidaten);
  const schutz = [...findeSchutz(text), ...ziffern];
  const eigene = bereicheVon(text, opt.eigeneEinrichtungen ?? []);
  const schutzB = new Bereiche(schutz), eigeneB = new Bereiche(eigene);

  verbindeBildung(kandidaten, (k) => (k.wortbasiert && schutzB.ueberlappt(k)) || eigeneB.ueberlappt(k));

  // Verfolgte Namen und Namen allein aus dem Wörterbuch wachsen nicht in eine längere Entität anderen Typs hinein
  // und spalten sie nicht ("BKK Linde" bleibt eine Kasse, auch wenn "Linde" sonst als Name verfolgt wird)
  const fremd = (k: Kandidat) =>
    !PERSONEN.has(k.typ) && !(k.wortbasiert && schutzB.ueberlappt(k)) && !eigeneB.ueberlappt(k);
  const huelle = umschliesst(kandidaten.filter(fremd));
  const schwach = (k: Kandidat) => k.regel === 'name-verfolgt' || k.regel === 'name-woerterbuch';
  kandidaten = kandidaten.filter((k) => !(schwach(k) && huelle(k)));

  kandidaten.sort((a, b) => b.prio - a.prio || b.ende - b.start - (a.ende - a.start) || a.start - b.start);
  let angenommen: Kandidat[] = [];
  const belegt = new Belegt();
  for (const k of kandidaten) {
    if (k.wortbasiert && schutzB.ueberlappt(k)) continue;
    // Eigene Einrichtung: weder als Ganzes noch in Teilen ersetzen
    if (eigeneB.ueberlappt(k) && ['EINRICHTUNG', 'ORT', 'ARBEITGEBER', 'PERSON', 'PATIENT', 'ARZT'].includes(k.typ)) continue;
    if (belegt.ueberlappt(k)) continue;
    angenommen.push(k);
    belegt.fuegeHinzu(k);
  }
  // Tabellenzeilen "Etikett → Wert": Typ übernehmen (Datum → Geburtsdatum) und nicht abgedeckte Teile des Werts ergänzen.
  // Die angenommenen Stellen liegen dafür in einem Raster nach Textposition (Reihenfolge bleibt die der Annahme).
  const raster = new Raster(angenommen);
  for (const f of findeTabellenfelder(text)) {
    const drin = (x: Kandidat) => x.start >= f.start && x.ende <= f.ende;
    // Wert aus Zahl und gewöhnlichem Hauptwort ("Fax: 2 Blatt", "Kasse: 3 Kunden") ist keiner (seit 1.6.1); Personen,
    // Datum, Alter und Adressen haben eigene Regeln
    if (!PERSONEN.has(f.typ) && !['DATUM', 'GEBURTSDATUM', 'ALTER', 'ADRESSE', 'PLZ'].includes(f.typ)) {
      const z = /^[\s:]*(\d+)(?=[ \t])/.exec(text.slice(f.start, f.ende));
      if (z && hauptwortNachZahl(text.slice(f.start + z[0].length, f.ende), z[1])) {
        for (const a of raster.ueberlappend(f).filter(drin)) if (a.typ === f.typ || NUMMERN_TYPEN.has(a.typ)) raster.entferne(a);
        continue;
      }
    }
    // In einem Sachwert (Kasse, Einrichtung …) ist ein nur verfolgter Name kein eigener Fund – der Wert bleibt ganz
    if (!PERSONEN.has(f.typ)) {
      for (const a of raster.ueberlappend(f).filter((x) => drin(x) && PERSONEN.has(x.typ) && schwach(x))) raster.entferne(a);
    }
    const nah = raster.ueberlappend(f);
    const innen = nah.filter(drin);
    for (const a of innen) if (a.typ === 'DATUM' && f.typ === 'GEBURTSDATUM') a.typ = 'GEBURTSDATUM';
    // Ein Fund passender Art in einem Feld mit Etikett oder Spaltenkopf ist mindestens so sicher wie der Tabellenwert
    for (const a of innen) {
      if (a.typ === f.typ || (PERSONEN.has(a.typ) && PERSONEN.has(f.typ))) {
        a.sicherheit = sicherer(a.sicherheit ?? stufeVon(a.stufe ?? a.regel), stufeVon(feldStufe(f) ?? 'tabelle-wert'));
      }
    }
    if (nah.some((a) => !drin(a))) continue;
    if (eigeneB.ueberlappt(f)) continue;
    // Datum: die Datumsregeln sind genauer – ist dort schon ein Datum erkannt, nichts ergänzen (Uhrzeit bleibt)
    if ((f.typ === 'DATUM' || f.typ === 'GEBURTSDATUM') && innen.some((a) => a.typ === 'DATUM' || a.typ === 'GEBURTSDATUM')) continue;
    // Personen: ist der Wert schon als Person erkannt, nichts ergänzen (Titel, Kommata bleiben stehen)
    if (PERSONEN.has(f.typ) && innen.some((a) => PERSONEN.has(a.typ))) continue;
    // Sachwerte (Kasse, Nummer, Station …): ganzer Wert als EINE Stelle, wenn darin nur Funde desselben Typs liegen
    if (!PERSONEN.has(f.typ) && innen.length && innen.every((a) => a.typ === f.typ)) {
      let s0 = f.start, e0 = f.ende;
      while (s0 < e0 && /[\s,;:/()·-]/.test(text[s0])) s0++;
      while (e0 > s0 && /[\s,;:/()·.-]/.test(text[e0 - 1])) e0--;
      // Nummernspalte: ein Etikett vor der ersten Nummer gehört nicht zur Stelle ("Fall-Nr. 4711555"), seit 1.4.1
      const erste = Math.min(...innen.map((a) => a.start));
      if (NUMMERNSPALTE.has(f.typ) && !/\d/.test(text.slice(s0, erste))) s0 = Math.max(s0, erste);
      if (innen.length > 1 || innen[0].start !== s0 || innen[0].ende !== e0) {
        for (const a of innen) raster.entferne(a);
        raster.dazu({ ...innen[0], start: s0, ende: e0, regel: 'tabelle-wert', begruendung: wertGrund(f), entitaet: undefined, stufe: feldStufe(f), sicherheit: undefined });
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
      // Nummernspalte: ein Rest ohne Ziffer ist das Etikett in der Zelle ("PID 4711555"), keine Nummer (seit 1.4.1)
      if (NUMMERNSPALTE.has(f.typ) && innen.length && !/\d/.test(text.slice(s, e))) continue;
      // Titel und Fachabteilungen allein nicht ergänzen
      if (/^(?:(?:Dr\.?|Prof\.?|med\.?|Herrn?|Frau|Hr\.?|Fr\.?|Schwester|Sr\.?|Pfl\.?|Pfleger(?:in)?|cand\.?|PD)(?:[ \t]+|$))+$/i.test(text.slice(s, e) + ' ')) continue;
      if (schutzB.ueberlappt({ start: s, ende: e })) continue;
      // Fachabteilungen bleiben erhalten ("Station: Kardiologie")
      if (text.slice(s, e).split(/[\s/-]+/).every((w) => W.fach.has(normal(w)) || W.funktion.has(normal(w)))) continue;
      raster.dazu({
        typ: f.typ, start: s, ende: e, regel: 'tabelle-wert', prio: 0, begruendung: wertGrund(f),
        stufe: feldStufe(f),
        typAllgemein: PERSONEN.has(f.typ) ? typAllgemeinSpalte(f.etikett, f.typ as Parameters<typeof typAllgemeinSpalte>[1]) : undefined,
      });
    }
  }
  angenommen = raster.liste();
  // Akademische Titel direkt vor einer Person gehören zur Stelle ("Frau Dr. Martina Seefeld" → "Dr. Martina Seefeld"),
  // bei allen Personentypen; Anrede (Herr/Frau) bleibt stehen. Der Ersatz übernimmt Titel-Teile unverändert.
  // Nachbarn über ein Raster statt über alle Stellen (seit 1.5.3; vorher je Person mit Titel über die ganze Liste)
  const nachbarn = new Raster(angenommen);
  for (const a of angenommen) {
    if (!PERSONEN.has(a.typ)) continue;
    const vor = text.slice(Math.max(0, a.start - 48), a.start);
    const m = TITEL_DAVOR.exec(vor);
    if (!m) continue;
    const s = a.start - m[0].length;
    if (s < a.start ? nachbarn.ueberlappend({ start: s, ende: a.start }).some((b) => b !== a) : angenommen.some((b) => b !== a && b.start < a.start && b.ende > s)) continue;
    a.start = s;
    nachbarn.dazu(a); // neue Lage auch in den Blöcken davor auffindbar

  }
  angenommen.sort((a, b) => a.start - b.start);

  const funde: Fund[] = angenommen.map((k) => ({
    typ: allgemein ? ((k.typAllgemein ?? k.typ) as ErsetzTyp) : k.typ,
    start: k.start,
    ende: k.ende,
    text: text.slice(k.start, k.ende),
    quelle: 'regel',
    regel: k.regel,
    begruendung: k.begruendung,
    entitaet: schluessel(text, k),
    sicherheit: k.sicherheit ?? stufeVon(k.stufe ?? k.regel),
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

/** Sitzung für einen langen Text in Stücken (siehe erstelleSitzung) */
export interface Sitzung {
  /** Funde eines Stücks, in Positionen dieses Stücks */
  erkenne(text: string): Fund[];
  /** Funde und Schutzbereiche eines Stücks, in Positionen dieses Stücks */
  erkenneDetail(text: string): Stufe1Ergebnis;
}

/**
 * Sitzung für sehr lange Texte, die der Aufrufer in Stücke teilt (seit 1.4.0): Personen und Nummern, die in einem Stück
 * erkannt wurden, gelten auch in den folgenden Stücken – wie innerhalb eines einzigen Aufrufs. Personen behalten über
 * alle Stücke denselben Entitätsschlüssel ("person:3"). Was erst in einem späteren Stück erkannt wird, findet die
 * Sitzung in früheren Stücken nicht nachträglich.
 */
export function erstelleSitzung(opt: Stufe1Optionen = {}): Sitzung {
  const g: Gedaechtnis = { personen: [], werte: new Map() };
  return {
    erkenneDetail: (text) => erkenneMitGedaechtnis(text, opt, g),
    erkenne: (text) => erkenneMitGedaechtnis(text, opt, g).funde,
  };
}

/** Stufe 1: text → Funde (Typ, Position, Regel, Begründung, Entität). */
export function erkenneStufe1(text: string, opt: Stufe1Optionen = {}): Fund[] {
  return erkenneStufe1Detail(text, opt).funde;
}
