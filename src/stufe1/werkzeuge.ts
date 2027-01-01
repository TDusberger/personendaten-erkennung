// Gemeinsame Hilfen für die Regeln der Stufe 1.
import type { ErsetzTyp, Sicherheit } from '../typen.ts';
import { menge, normal as normalRoh } from '../woerterbuecher/hilfen.ts';
import { VORNAMEN, MEHRDEUTIGE_VORNAMEN } from '../woerterbuecher/vornamen.ts';
import { NACHNAMEN, MEHRDEUTIGE_NACHNAMEN } from '../woerterbuecher/nachnamen.ts';
import { FUNKTIONSWOERTER, ALLGEMEINE_WOERTER } from '../woerterbuecher/allgemein.ts';
import {
  ABKUERZUNGEN,
  DIAGNOSE_BEGRIFFE,
  EPONYME,
  LABORPARAMETER,
  MEDIZINISCHE_WOERTER,
  WIRKSTOFFE,
} from '../woerterbuecher/erhalt.ts';
import { EINRICHTUNGS_WOERTER, FACH_WOERTER } from '../woerterbuecher/einrichtungen.ts';
import { BERUFE } from '../woerterbuecher/berufe.ts';
import { EPONYME_ERWEITERT, PRODUKTE } from '../woerterbuecher/eponyme-produkte.ts';
import { ORTE } from '../woerterbuecher/orte.ts';
import { GEMEINDEN, GEMEINDEN_MEHRDEUTIG } from '../woerterbuecher/gemeinden.ts';
import { VORNAMEN_BERLIN, VORNAMEN_BERLIN_MEHRDEUTIG } from '../woerterbuecher/vornamen-berlin.ts';
import { MARKER_KUERZEL } from '../woerterbuecher/marker-kuerzel.ts';

/** Zwischenspeicher für normal(): dieselben Wörter werden in einem Text sehr oft verglichen */
const NORMAL = new Map<string, string>();
/** Normalisiert für Wörterbuchvergleiche (siehe hilfen.ts), mit Zwischenspeicher für kurze Zeichenketten. */
export function normal(s: string): string {
  if (s.length > 40) return normalRoh(s);
  let n = NORMAL.get(s);
  if (n === undefined) {
    if (NORMAL.size >= 200_000) NORMAL.clear();
    n = normalRoh(s);
    NORMAL.set(s, n);
  }
  return n;
}

/** Ein Kandidat vor der Auflösung von Überschneidungen. */
export interface Kandidat {
  typ: ErsetzTyp;
  start: number;
  ende: number;
  regel: string;
  begruendung: string;
  /** Höher gewinnt bei Überschneidung. */
  prio: number;
  /** Schlüssel der Entität (gleiche Entität → gleicher Platzhalter). */
  entitaet?: string;
  /** Wortbasierte Kandidaten werden von Erhalt-Stellen (Eponyme, Wirkstoffe …) verdrängt. */
  wortbasiert?: boolean;
  /** Schlüssel in der Sicherheitstabelle, wenn er von der Regel abweicht ("name-kontext:unbekannt"); sonst gilt regel */
  stufe?: string;
  /** Sicherheitsstufe, wenn sie nicht aus der Tabelle kommt (verfolgte Namen: wie die Person) */
  sicherheit?: Sicherheit;
  /** Typ im Kontext "allgemein", wenn er vom Typ abweichen kann (Personen) */
  typAllgemein?: ErsetzTyp;
}

/** Bereich, der nie ersetzt werden darf (Eponym-Phrase, Wirkstoff, Laborparameter …). */
export interface Schutz {
  start: number;
  ende: number;
  grund: string;
}

/** Wird erst mit ladeWoerterbuecher() gefüllt */
const nachgeladen = {
  haeufig: new Set<string>(),
  fachwoerter: new Set<string>(),
  arzneimittel: new Set<string>(),
  eponymeKatalog: new Set<string>(),
  englisch: new Set<string>(),
  namensbremse: new Set<string>(),
  berufeWikidata: new Set<string>(),
};
/** Wird erst mit ladeFachlexikon() gefüllt (seit 1.6.2; vorher mit ladeWoerterbuecher()) */
const fachlexikon = new Set<string>();
let laden: Promise<void> | null = null;
let bereit = false;
let lexikonLaden: Promise<void> | null = null;
let lexikonBereit = false;

/** Bricht ab, solange die Wörterbücher fehlen: nie still schlechter erkennen. */
export function pruefeGeladen(): void {
  if (!bereit) throw new Error('personendaten-erkennung: Wörterbücher noch nicht geladen – zuerst „await ladeWoerterbuecher()“.');
}
function geladen(liste: Set<string>): Set<string> {
  pruefeGeladen();
  return liste;
}

/** Wortlisten (normalisiert, siehe normal()). Die nachgeladenen brechen vor ladeWoerterbuecher() mit einem Fehler ab. */
export const W = {
  vornamen: menge(VORNAMEN, VORNAMEN_BERLIN, VORNAMEN_BERLIN_MEHRDEUTIG),
  // Vornamen aus der Berliner Statistik nie allein, nur mit folgendem Nachnamen oder Auslöser
  vornamenMehrdeutig: menge(MEHRDEUTIGE_VORNAMEN, VORNAMEN_BERLIN, VORNAMEN_BERLIN_MEHRDEUTIG),
  nachnamen: menge(NACHNAMEN),
  nachnamenMehrdeutig: menge(MEHRDEUTIGE_NACHNAMEN),
  funktion: menge(FUNKTIONSWOERTER),
  allgemein: menge(ALLGEMEINE_WOERTER),
  eponyme: menge(EPONYME, EPONYME_ERWEITERT),
  /** Produkt- und Gerätenamen (Implantate, Netze, Präparate …) */
  produkte: menge(PRODUKTE),
  wirkstoffe: menge(WIRKSTOFFE),
  labor: menge(LABORPARAMETER),
  abk: menge(ABKUERZUNGEN),
  medizin: menge(MEDIZINISCHE_WOERTER),
  einrichtung: menge(EINRICHTUNGS_WOERTER),
  fach: menge(FACH_WOERTER),
  berufe: menge(BERUFE),
  orte: menge(ORTE),
  gemeinden: menge(GEMEINDEN),
  gemeindenMehrdeutig: menge(GEMEINDEN_MEHRDEUTIG),
  /**
   * Häufige deutsche Wörter ohne Namen (Häufigkeitsliste, siehe LIZENZEN.md). Wird erst mit
   * ladeWoerterbuecher() gefüllt (eigene Datei vom selben Ursprung, nachgeladen beim Start der Stufe 1).
   */
  get haeufig(): Set<string> {
    return geladen(nachgeladen.haeufig);
  },
  /**
   * Medizinisches Fachwörterbuch (abgeleitete Einzelwörter aus ICD-10-GM/OPS/Alpha-ID-SE, OpenThesaurus,
   * EMA; siehe LIZENZEN.md). Nur für die Verdachtsstellen: ein Wort von hier ist ein
   * Sachwort, solange kein Namenszusammenhang (Anrede, Titel, Namensfeld, Unterschrift) davorsteht.
   * Wird mit ladeWoerterbuecher() nachgeladen.
   */
  get fachwoerter(): Set<string> {
    return geladen(nachgeladen.fachwoerter);
  },
  /**
   * Arzneimittel- und Wirkstoffnamen aus Wikidata, die in keiner anderen Liste stehen. Zweck wie fachwoerter, aber NUR als
   * ganzes Wort vergleichen: Mit Beugungsendungen oder als Teil zusammengesetzter Wörter ergeben sie auch Familiennamen.
   */
  get arzneimittel(): Set<string> {
    return geladen(nachgeladen.arzneimittel);
  },
  /**
   * Personennamen aus Eponym-Zusammenhängen der BfArM-Kataloge (nicht in den Namenslisten). Anders als W.eponyme
   * nur zusammen mit einem Eponym-Zusammenhang geschützt ("X-Syndrom", "X'sche", "nach X", "X Syndrom"), nie allein –
   * kurze Katalog-Eponyme sind oft zugleich seltene Familiennamen.
   */
  get eponymeKatalog(): Set<string> {
    return geladen(nachgeladen.eponymeKatalog);
  },
  /**
   * Englische Allgemeinwörter (SCOWL, ohne Namen und Orte; siehe LIZENZEN.md). Für die
   * gelben Stellen, die Rückübersetzung und – nur zusammen mit namensbremse – die Ausnahme „Patient Safety“ in namen.ts.
   * Wird mit ladeWoerterbuecher() nachgeladen.
   */
  get englisch(): Set<string> {
    return geladen(nachgeladen.englisch);
  },
  /**
   * Englische Wörter, die laut Wikidata auch Vor- oder Familienname sind. NUR als Bremse: Sie gelten nie
   * als „nur englisches Wort“. Nicht zur Erkennung von Namen verwenden.
   */
  get namensbremse(): Set<string> {
    return geladen(nachgeladen.namensbremse);
  },
  /** Berufe aus Wikidata (CC0, normalisiert, männliche und weibliche Form; seit 1.5.0). Nur im Kontext als BERUF. Nachgeladen. */
  get berufeWikidata(): Set<string> {
    return geladen(nachgeladen.berufeWikidata);
  },
  /**
   * Medizinisch-biologische Fachwörter aus Wikidata (CC0) und Wiktionary (CC BY-SA 4.0) mit Beugungsformen (seit 1.6.0):
   * Eiweiße, Gene, Zellen, Gewebe, Anatomie, Marker, Färbungen, Erreger. Ohne Vor-, Familien- und Ortsnamen. NUR für die
   * Verdachtsstellen (wie fachwoerter, ohne Namenszusammenhang); die Erkennung nutzt die Liste nicht. Seit 1.6.2 nur
   * mit ladeFachlexikon() nachgeladen, nicht mehr mit ladeWoerterbuecher(); vorher leer (ohne Fehler).
   */
  get fachlexikon(): Set<string> {
    return fachlexikon;
  },
  diagnosen: menge(DIAGNOSE_BEGRIFFE),
};

/**
 * Lädt die großen Wortlisten nach (dynamischer Import → eigene Dateien vom selben Ursprung, kein Fremdserver). Einmal
 * abwarten, bevor erkannt wird; danach ist alles synchron. Schlägt das Laden fehl (Netzfehler), wird das Versprechen
 * abgelehnt; ein erneuter Aufruf lädt neu.
 */
export function ladeWoerterbuecher(): Promise<void> {
  laden ??= Promise.all([
    import('../woerterbuecher/haeufige-woerter.ts'),
    import('../woerterbuecher/fachwoerter-bfarm-1.ts'),
    import('../woerterbuecher/fachwoerter-bfarm-2.ts'),
    import('../woerterbuecher/fachwoerter-ema.ts'),
    import('../woerterbuecher/fachwoerter-openthesaurus-1.ts'),
    import('../woerterbuecher/fachwoerter-openthesaurus-2.ts'),
    import('../woerterbuecher/arzneimittel.ts'),
    import('../woerterbuecher/englisch.ts'),
    import('../woerterbuecher/namensbremse.ts'),
    import('../woerterbuecher/berufe-wikidata.ts'),
  ]).then(([h, b1, b2, ema, t1, t2, am, en, nb, bw]) => {
    for (const w of menge(h.HAEUFIGE_WOERTER)) nachgeladen.haeufig.add(w);
    for (const f of [b1, b2, ema, t1, t2]) vorderdekodiert(f.FACHWOERTER_KODIERT, nachgeladen.fachwoerter);
    vorderdekodiert(am.ARZNEIMITTEL_KODIERT, nachgeladen.arzneimittel);
    for (const w of b1.EPONYME_KATALOG.split(' ')) if (w) nachgeladen.eponymeKatalog.add(w);
    vorderdekodiert(en.ENGLISCH_KODIERT, nachgeladen.englisch);
    vorderdekodiert(nb.NAMENSBREMSE_KODIERT, nachgeladen.namensbremse);
    vorderdekodiert(bw.BERUFE_WIKIDATA_KODIERT, nachgeladen.berufeWikidata);
    bereit = true;
  }).catch((fehler: unknown) => {
    // Fehlgeschlagenes Laden nicht merken: Der nächste Aufruf versucht es neu
    laden = null;
    throw fehler;
  });
  return laden;
}

/**
 * Lädt das medizinisch-biologische Fachlexikon aus Wikidata und Wiktionary nach (seit 1.6.2; rund 490 KB ungepackt).
 * Die Erkennung braucht es nicht, nur Verdachtsstellen über imFachlexikon() und W.fachlexikon. Vorher liefert
 * imFachlexikon() false, ohne Fehler. Unabhängig von ladeWoerterbuecher(); fehlgeschlagenes Laden wird nicht gemerkt.
 */
export function ladeFachlexikon(): Promise<void> {
  lexikonLaden ??= Promise.all([import('../woerterbuecher/fachwoerter-wikidata.ts'), import('../woerterbuecher/fachwoerter-wiktionary.ts')])
    .then(([fwd, fwt]) => {
      vorderdekodiert(fwd.FACHWOERTER_WIKIDATA_KODIERT, fachlexikon);
      vorderdekodiert(fwt.FACHWOERTER_WIKTIONARY_KODIERT, fachlexikon);
      lexikonBereit = true;
    })
    .catch((fehler: unknown) => {
      lexikonLaden = null;
      throw fehler;
    });
  return lexikonLaden;
}

/** Ist das Fachlexikon geladen? (seit 1.6.2) */
export function fachlexikonGeladen(): boolean {
  return lexikonBereit;
}

/** Entpackt eine vorderkodierte Wortliste (erstes Zeichen = Länge des gemeinsamen Präfixes, 0–9a–z). */
function vorderdekodiert(kodiert: string, ziel: Set<string>): void {
  let vor = '';
  for (const t of kodiert.split(' ')) {
    if (!t) continue;
    const w = vor.slice(0, parseInt(t[0], 36)) + t.slice(1);
    ziel.add(w);
    vor = w;
  }
}

/** Sind die Wörterbücher geladen? */
export function woerterbuecherGeladen(): boolean {
  return bereit;
}

/** Gemeinden nach erstem Wort: für Namen aus mehreren Wörtern ("Bad Dürkheim", "Weiler bei Monzingen"). */
export const GEMEINDE_INDEX = (() => {
  const m = new Map<string, { woerter: string[]; mehrdeutig: boolean }[]>();
  const rein = (liste: string[], mehrdeutig: boolean) => {
    for (const g of liste) {
      const woerter = [...g.matchAll(/\p{L}[\p{L}\p{M}]*(?:['’-]\p{L}[\p{L}\p{M}]*)*/gu)].map((x) => normal(x[0]));
      if (!woerter.length) continue;
      const l = m.get(woerter[0]) ?? [];
      l.push({ woerter, mehrdeutig });
      m.set(woerter[0], l);
    }
  };
  rein(GEMEINDEN, false);
  rein(GEMEINDEN_MEHRDEUTIG, true);
  for (const l of m.values()) l.sort((a, b) => b.woerter.length - a.woerter.length);
  return m;
})();

/**
 * Feldgrenzen: Tabulator, zwei oder mehr Leerzeichen, Zeilenumbruch. Kein Fund darf darüber hinausgehen
 * (Tabellen "Bezeichnung<TAB>Wert", Formulare mit Leerzeichen-Spalten).
 */
export const FELDGRENZE = /\t| {2,}|\r?\n/;

/** Kürzt einen Bereich an der ersten Feldgrenze; null, wenn danach kein Buchstabe/keine Ziffer übrig bleibt. */
export function bisFeldgrenze(text: string, start: number, ende: number): number | null {
  const m = FELDGRENZE.exec(text.slice(start, ende));
  if (!m) return ende;
  let e = start + m.index;
  while (e > start && /[\s,;:/(-]/.test(text[e - 1])) e--;
  return /[\p{L}\p{N}]/u.test(text.slice(start, e)) ? e : null;
}

/** Orte, die zugleich häufige Wörter oder Namen sind: nur mit Kontext. */
export const MEHRDEUTIGE_ORTE = menge([
  'Essen', 'Halle', 'Weil', 'Singen', 'Hagen', 'Kiel', 'Marl', 'Hamm', 'Brandenburg', 'Landau', 'Neustadt',
  'Witten', 'Bergisch', 'Schwäbisch', 'Bad', 'Sankt', 'Weimar', 'Celle', 'Gera', 'Rheine', 'Wesel', 'Unna',
  'Lingen', 'Herne', 'Moers', 'Hilden', 'Ahlen', 'Menden', 'Bergheim', 'Passau', 'Stolberg', 'Rom', 'Bern',
  'Posen', 'Danzig', 'Linz', 'Graz', 'Siegen', 'Minden', 'Speyer', 'Worms', 'Trier', 'Ulm', 'Fulda', 'Hameln',
]);

/** true, wenn das Wort kein Name sein kann (Funktionswort, allgemeines Wort, medizinischer Begriff). */
export function istKeinName(wort: string): boolean {
  const n = normal(wort);
  return (
    W.funktion.has(n) ||
    W.allgemein.has(n) ||
    W.wirkstoffe.has(n) ||
    W.labor.has(n) ||
    W.abk.has(n) ||
    W.medizin.has(n) ||
    W.fach.has(n) ||
    W.einrichtung.has(n)
  );
}

export function istGross(wort: string): boolean {
  return /^\p{Lu}/u.test(wort);
}

export function istKlein(wort: string): boolean {
  return /^\p{Ll}/u.test(wort);
}

/** Wortzeichen (Buchstaben/Ziffern)? */
export function istWortzeichen(c: string | undefined): boolean {
  return c !== undefined && /[\p{L}\p{N}]/u.test(c);
}

export interface Token {
  text: string;
  start: number;
  ende: number;
}

/** Wörter aus Buchstaben (mit Bindestrich und Apostroph innen). */
export function tokens(text: string): Token[] {
  const erg: Token[] = [];
  for (const m of text.matchAll(/\p{L}[\p{L}\p{M}]*(?:['’-]\p{L}[\p{L}\p{M}]*)*/gu)) {
    erg.push({ text: m[0], start: m.index, ende: m.index + m[0].length });
  }
  return erg;
}

/** Prüft, ob [start, ende) an beiden Seiten an Nicht-Wortzeichen grenzt. */
export function freiStehend(text: string, start: number, ende: number): boolean {
  return !istWortzeichen(text[start - 1]) && !istWortzeichen(text[ende]);
}

/** Levenshtein-Abstand, abgebrochen bei > max. */
export function abstand(a: string, b: string, max = 1): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const vorher = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const akt = [i];
    let zeilenMin = i;
    for (let j = 1; j <= b.length; j++) {
      const k = a[i - 1] === b[j - 1] ? 0 : 1;
      akt[j] = Math.min(vorher[j] + 1, akt[j - 1] + 1, vorher[j - 1] + k);
      zeilenMin = Math.min(zeilenMin, akt[j]);
    }
    if (zeilenMin > max) return max + 1;
    vorher.splice(0, vorher.length, ...akt);
  }
  return vorher[b.length];
}

/** Anfang der Zeile, in der pos liegt. */
export function zeilenAnfang(text: string, pos: number): number {
  return text.lastIndexOf('\n', pos - 1) + 1;
}

export function zeilenEnde(text: string, pos: number): number {
  const i = text.indexOf('\n', pos);
  return i < 0 ? text.length : i;
}

/** Anteil kleingeschriebener Wörter am Wortanfang einer Zeile/eines Textes (für "alles klein"-Texte). */
export function istKleinschreibText(text: string): boolean {
  const t = tokens(text).filter((x) => x.text.length > 2);
  if (t.length < 20) return false;
  const klein = t.filter((x) => istKlein(x.text)).length;
  return klein / t.length >= 0.7;
}

/**
 * Einheit, Zähl- oder Sachwort direkt nach einer Zahl (seit 1.5.2): dann ist die Zahl eine Menge, keine Nummer
 * ("App. 12 Tabletten", "Probe 12345 Stück", "DVR 123 Kanäle", "Apparat 3000 Serie"). Seit 1.5.4 auch Gewichte, Flächen
 * und Rauminhalte ("Probe 20250 Gramm", "Zimmer 20 Quadratmeter"), Bereiche ("8 bis 12 Uhr", "3–5 Tage") und
 * Fristen mit „Ende“ ("Einsendung 20251231 bis Jahresende").
 */
const EINHEIT = '(?:stück|stk\\.?|tabletten?|tbl\\.?|tabl\\.?|kapseln?|kps\\.?|dragees?|tropfen|trpf\\.?|hübe|hub|ampullen?|amp\\.?|beutel|btl\\.?|flaschen?|packungen?|pckg\\.?|dosen|einheiten|ie\\b|i\\.e\\.|mg\\b|µg\\b|mcg\\b|ml\\b|l\\b|g\\b|kg\\b|mmol|%|prozent|‰|°|grad\\b|mal\\b|x\\b|uhr\\b|h\\b|min\\b|minuten?|sekunden?|stunden?|betten|plätze|tage?n?\\b|wochen?\\b|monate?n?\\b|jahre?n?\\b|euro\\b|eur\\b|€|cent|personen|patient(?:en|innen)?|fälle|exemplare?|seiten?|punkte?|teile|artikel|serien?|modelle?|geräte?|kanäle|kanal|baureihe|reihe|version|watt|volt|bar\\b|(?:kilo|milli|mikro|nano|zenti|dezi)(?:gramm|liter|meter)n?|meter|km\\b|cm\\b|mm\\b|gramm|kilogramm|milligramm|mikrogramm|liter|litern|quadratmetern?|qm\\b|m²|m2\\b|kubikmetern?|m³|zentimetern?|millimetern?|kilometern?|metern|std\\.?|sek\\.?|nächte|nächten|übernachtungen)(?![\\p{L}])';
export const MENGE_DANACH = new RegExp(
  `^[ \\t]*(?:(?:[–-]|bis)[ \\t]*\\d+(?:[.,]\\d+)?[ \\t]*)?${EINHEIT}|^[ \\t]+(?:bis|zum|zur|ab)[ \\t]+(?:(?:jahres|monats|wochen|quartals|semester)?ende|(?:jahres|monats|quartals)?anfang)(?![\\p{L}])`,
  'iu',
);

/** Kein Wert nach einem Etikett ("unbekannt", "siehe Vertrag", "k. A."); gilt für alle Etikettregeln */
// seit 1.5.4 auch Platzhalter aus Formularen ("Name: Pflichtfeld", "Telefon: bitte eintragen")
// seit 1.6.1 auch "N. N.", "NN" und "derzeit ohne/keine/nicht"
export const KEIN_WERT = /^(?:n\.\s?n\.?(?!\p{L})|nn(?![\p{L}\p{N}])|(?:derzeit|zurzeit|z\.\s?zt\.|aktuell|momentan|bisher|noch)\s+(?:ohne|keine?[mnrs]?|nicht)\b|unbekannt|keine?|nicht\b|k\.\s?a\.?|entfällt|n\.\s?a\.?|n\/a|–|-+|\?+|ja|nein|siehe\b|s\.\s?o\.?|wie oben|leer|ohne|offen|pflicht(?:feld|angabe)|platzhalter|freitext|optional|bitte\b|eintragen|ausfüllen|folgt\b|xxx+|tbd\b)\b/iu;
export const istKeinWert = (w: string): boolean => KEIN_WERT.test(w.trim());

export function esc(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Endungen deutscher Hauptwörter, Therapie-, Befund- und Diagnosebegriffe. Familiennamen enden praktisch nie so;
 * Namen aus den Namenslisten werden vorher ausgenommen.
 */
const SACH_ENDUNG = new RegExp(
  '\\p{L}{3,}(?:' +
    [
      'ung', 'ungen', 'ion', 'ionen', 'ie', 'ien', 'heit', 'keit', 'schaft', 'tät', 'ismus', 'anz', 'enz', 'ment', 'nis',
      'itis', 'ose', 'osen', 'om', 'ome', 'ämie', 'pathie', 'urie', 'algie', 'kultur', 'therapie', 'hygiene', 'infarkt',
      'karzinom', 'insuffizienz', 'schule', 'training', 'strich', 'medikation', 'plex', 'tomie', 'gramm', 'skopie',
      'plastik', 'logie', 'syndrom', 'befund', 'diagnostik', 'abusus', 'blutung', 'fraktur', 'ulkus', 'ulcus', 'tumor',
      'stenose', 'sklerose', 'status', 'anamnese', 'visite', 'beratung', 'kontrolle', 'gabe', 'wechsel', 'probe',
      'punktion', 'entnahme', 'versorgung', 'mobilisation', 'pflege', 'dienst', 'leiden', 'störung', 'schwäche',
      'mittel', 'stoff', 'lösung', 'salbe', 'präparat', 'tropfen', 'kapsel', 'kapseln', 'tablette', 'tabletten', 'spray',
      'gabe', 'serum', 'kontrast', 'zugang', 'katheter', 'sonde', 'verband', 'pflaster',
    ].join('|') +
    ')$',
  'iu',
);

/** Typische Endung eines Sach- oder Fachworts ("Notdienst", "Abklärung", "Kontrolle") */
export function hatSachEndung(w: string): boolean {
  return SACH_ENDUNG.test(w);
}

/** Großbuchstaben-Kürzel wie KHK, COPD, ADHS, pAVK, HWS – keine Namen. */
export function istKuerzel(w: string): boolean {
  return /^\p{Ll}\p{Lu}{2,}\p{Ll}?$/u.test(w) || /^\p{Lu}{2,}\p{Ll}$/u.test(w) || /^\p{Lu}{2,4}$/u.test(w);
}

/**
 * Sieht das Wort wie ein Substantiv oder Fachwort aus (und nicht wie ein Name)? Wörter aus den Namenslisten nie.
 * Grundlage: Erhaltungs- und Fachlisten, Häufigkeitsliste deutscher Wörter, typische Endungen, Kürzel.
 */
export function siehtWieSachwortAus(w: string): boolean {
  const teile = w.split('-').filter(Boolean);
  if (teile.length > 1) return siehtWieSachwortAus(teile[teile.length - 1]) && !teile.every((x) => istName(x));
  const n = normal(w);
  if (istName(w)) return false;
  return (
    istKeinName(w) ||
    W.eponyme.has(n) ||
    W.diagnosen.has(n) ||
    W.haeufig.has(n) ||
    W.berufe.has(n) ||
    SACH_ENDUNG.test(w) ||
    istKuerzel(w)
  );
}

/** Zweiter Teil vieler Familiennamen ("Rosenbaum", "Schönfeld"): macht aus zwei Wörtern keinen Sachbegriff */
const NAMENS_ENDE = /(?:baum|stein|berg|berger|feld|bach|bacher|mann|thal|hof|hofer|wald|burg|burger|dorf|meier|maier|mayer|meyer|mueller|huber|bauer|hauer|stern|vogel|hahn|busch|blum|horst|kamp|brink|heim|hausen|brand|brecht|schmidt|holz|kopf|land|hardt|hart|reich|rich|wein|korn|frau)$/;

/** Aus zwei bekannten Wörtern zusammengesetzt ("Abschlussgespräch", "Entlassbrief", mit Fugen-s/-n)? */
function zusammengesetzt(n: string): boolean {
  if (n.length < 8 || NAMENS_ENDE.test(n)) return false;
  const wort = (x: string) => W.haeufig.has(x) || W.allgemein.has(x) || W.medizin.has(x) || W.fach.has(x) || W.einrichtung.has(x) || (x.length >= 5 && W.fachwoerter.has(x));
  for (let i = 3; i <= n.length - 4; i++) {
    if (!wort(n.slice(i))) continue;
    const vorn = n.slice(0, i);
    if (wort(vorn) || (vorn.length >= 5 && (wort(vorn.replace(/(?:s|n|en|es)$/, '')) || wort(`${vorn}e`) || wort(`${vorn}en`)))) return true;
  }
  return false;
}

/**
 * Bekanntes Sach- oder Fachwort laut Wortlisten (nicht nach der bloßen Endung), auch als Zusammensetzung aus zwei
 * bekannten Wörtern. Wörter aus den Namenslisten nie.
 */
export function bekanntesSachwort(w: string): boolean {
  if (istName(w)) return false;
  const teile = w.split('-').filter(Boolean);
  if (teile.length > 1) return teile.some((x) => !istName(x) && bekanntesSachwort(x)) && !teile.some(istName);
  const n = normal(w);
  return (
    istKeinName(w) || W.eponyme.has(n) || W.produkte.has(n) || W.diagnosen.has(n) || W.berufe.has(n) ||
    W.haeufig.has(n) || W.fachwoerter.has(n) || W.arzneimittel.has(n) || zusammengesetzt(n)
  );
}

/**
 * Unpassender Wert nach einem Namensetikett (seit 1.5.4): ein Wort mit Kleinbuchstaben (keine Initialen, kein Kürzel),
 * das in keiner Namensliste, aber direkt in einer Wortliste steht ("Pflichtfeld" fängt KEIN_WERT, "Tisch", "Fieber").
 * Zusammensetzungen zählen nicht: viele Familiennamen sind welche ("Oberlaender", "Sonnenschein").
 */
export function keinNameAlsWert(w: string): boolean {
  if (!/\p{Ll}/u.test(w) || istName(w)) return false;
  const n = normal(w);
  return W.haeufig.has(n) || istKeinName(w);
}

function istName(w: string): boolean {
  const n = normal(w);
  return W.vornamen.has(n) || W.nachnamen.has(n);
}

/** Schlüssel eines Marker-Kürzels: ohne Groß-/Kleinschreibung, Bindestrich und Leerraum ("Ki 67" = "Ki-67" = "KI67") */
const markerSchluessel = (w: string) => w.toLowerCase().replace(/[\s-]+/g, '');
const MARKER = new Set(MARKER_KUERZEL.map(markerSchluessel));

/**
 * Kürzel eines Markers aus Pathologie und Labor ("CK20", "Ki-67", "PD-L1", "BRCA1/2"; seit 1.6.0)? Nur für die
 * Verdachtsstellen. Reine Buchstabenkürzel bis 4 Zeichen ("ER", "ALK", "POLE") zählen nicht: Sie können Initialen, ein
 * Handzeichen oder ein Name sein und bleiben dort verdächtig, wo sie es bisher waren.
 */
export function istMarkerKuerzel(w: string): boolean {
  if (!MARKER.has(markerSchluessel(w))) return false;
  return /[\d\/.&]/.test(w) || w.replace(/[^\p{L}]/gu, '').length >= 5;
}

/** Beugungsendungen, die vor dem Nachschlagen im Fachlexikon abgetrennt werden */
const FACH_BEUGUNG = ['', 's', 'es', 'n', 'en', 'e', 'er', 'ern'];

/**
 * Medizinisch-biologisches Fachwort aus Wikidata oder Wiktionary, auch gebeugt ("Zytokeratine", "Granulozyten"; seit
 * 1.6.0)? Nur als ganzes Wort. Vor- und Familiennamen stehen nicht in der Liste. NUR für die Verdachtsstellen.
 * Vorher ladeFachlexikon() abwarten (seit 1.6.2); ohne geladenes Lexikon immer false.
 */
export function imFachlexikon(w: string): boolean {
  const n = normalRoh(w);
  return FACH_BEUGUNG.some((e) => n.length - e.length >= 4 && n.endsWith(e) && W.fachlexikon.has(n.slice(0, n.length - e.length)));
}
