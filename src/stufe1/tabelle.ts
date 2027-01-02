// Tabellen- und Formularzeilen aus Bezeichnung und Wert: "Krankenkasse<TAB>Wert<TAB>Station<TAB>Wert",
// "Patient      Lena Müller" (Spalten mit mehreren Leerzeichen) oder "Geburtsdatum: 12.03.1961".
// Steht ein bekanntes Etikett am Anfang eines Feldes und folgt eine Feldgrenze, ist der Wert bis zur
// nächsten Feldgrenze eine zu ersetzende Stelle des passenden Typs – auch wenn der Wert in keinem
// Wörterbuch steht. Die eigentlichen Regeln (Namen, Daten, Nummern …) haben Vorrang; die Tabellenregel
// füllt danach nur die Teile des Werts, die keine andere Regel abgedeckt hat.
import type { ErsetzTyp } from '../typen.ts';
import { keineAllgemeineKennung } from './muster.ts';
import { istBeruf, mitBerufsendung } from './beruf.ts';
import { einrichtungsWert } from './orte.ts';
import { KEIN_WERT, MENGE_DANACH, W, bekanntesSachwort, keinNameAlsWert, istKeinName, normal, siehtWieSachwortAus } from './werkzeuge.ts';

/** Kennnummer-Form (Ziffern ≥ 5 mit Buchstabe oder Bindestrich); dieselbe Regel wie in muster.ts. */
function kennnummer(w: string): boolean {
  const t = w.trim();
  return /^[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*$/u.test(t) && (t.match(/\d/g) ?? []).length >= 5 && /[\p{L}-]/u.test(t);
}
/** Wert hinter "Patient:"/"Name:", der wie eine Kennnummer aussieht, ist eine Kennnummer und kein Name. */
const wertTyp = (w: string, typ: ErsetzTyp): ErsetzTyp => (PERSONEN.has(typ) && kennnummer(w) ? 'PATIENTENNUMMER' : typ);

interface Etikett {
  re: string;
  typ: ErsetzTyp;
}

const E = (re: string, typ: ErsetzTyp): Etikett => ({ re, typ });

// seit 1.5.0 auch Impfarzt, Unterschrift, geprüft/kontrolliert/erstellt/freigegeben von, abgezeichnet, Paraphe
const KUERZEL_ETIKETT = 'kürzel|kuerzel|hz\\.?|handzeichen|visum|sign\\.?|signatur|durchgeführt von|durchgeführt|ausgeführt von|erledigt von|verabreicht von|gegeben von|impfarzt|impfärztin|impfende[rn]?|unterschrift|abgezeichnet(?: von)?|gegengezeichnet(?: von)?|geprüft von|kontrolliert von|erstellt von|freigegeben von|paraphe|arzt-?kürzel|arztkürzel|pflege-?kürzel';
/** Spaltenkopf bzw. Etikett für Personenkürzel ("Kürzel", "Hz", "Handzeichen", "Visum", "Sign.", "durchgeführt von")? */
export function istKuerzelEtikett(e: string): boolean {
  return new RegExp(`^(?:${KUERZEL_ETIKETT})$`, 'iu').test(e.trim().replace(/:$/, '').trim());
}

/** Reihenfolge egal: Längere Bezeichnungen werden zuerst probiert. */
const ETIKETTEN: Etikett[] = [
  E('patient(?:in)?|patient/in|patientenname|name|vorname|nachname|name, vorname|nachname, vorname|vor- und nachname|familienname|geburtsname|mädchenname|versicherte[rn]?|name des versicherten|name, vorname des versicherten', 'PATIENT'),
  // Seit 1.6.3 (Anonymitäts-Check Nr. 35): weitere Namensspalten. Bewohner, Klient, Betreute wie "Name" (PATIENT, im
  // Kontext "allgemein" PERSON), Mitarbeiter PERSONAL, die übrigen PERSON
  E('bewohner(?:in)?|bewohner/in|klient(?:in)?|klient/in|betreute[rn]?', 'PATIENT'),
  E('mitarbeiter(?:in)?|mitarbeiter/in', 'PERSONAL'),
  E('kunde|kundin|kunde/kundin|teilnehmer(?:in)?|teilnehmer/in|mieter(?:in)?|mieter/in|schüler(?:in)?|schüler/in|person', 'PERSON'),
  E('geburtsdatum|geb\\.?-?datum|geboren(?: am)?|geb\\.(?: am)?|geburtstag', 'GEBURTSDATUM'),
  E('krankenkasse|krankenversicherung|kasse|versicherung|kostenträger|krankenkasse bzw\\. kostenträger|versicherungsträger|ik|ik-?nr\\.?|institutionskennzeichen|kassen-?ik', 'KRANKENKASSE'),
  // Alter: nur Werte ab 90 sind zu ersetzen (wie im Fließtext), siehe pruefeWert (seit 1.4.2)
  E('alter|alter \\((?:j\\.?|jahre)\\)|alter in jahren|alter/jahre|lebensalter', 'ALTER'),
  E('(?:behandelnde[rn]?|einweisende[rn]?|überweisende[rn]?|zuständige[rn]?) (?:arzt|ärztin)|arzt|ärztin|hausarzt|hausärztin|einweiser(?:in)?|zuweiser(?:in)?|überweiser(?:in)?|oberarzt|oberärztin|stationsarzt|stationsärztin|facharzt|fachärztin|behandler(?:in)?|operateur(?:in)?|unterschrift arzt|anästhesie|anästhesist(?:in)?|narkose|assistenz|1\\. assistenz|chirurg(?:in)?', 'ARZT'),
  E('pflegekraft|bezugspflege|pflegefachkraft|zuständige pflegekraft|springer(?:in)?|instrumentierende pflege|op-pflege|anästhesiepflege', 'PFLEGE'),
  E('angehörige[rn]?|kontaktperson|notfallkontakt|bezugsperson|ansprechpartner(?:in)? angehörige', 'ANGEHOERIGER'),
  E('betreuer(?:in)?|gesetzliche[rr]? betreuer(?:in)?|bevollmächtigte[rn]?|vorsorgebevollmächtigte[rn]?', 'PERSON'),
  // Spalten mit Personenkürzeln (Durchführungsnachweise, Pflegedokumentation)
  E(KUERZEL_ETIKETT, 'PERSONAL'),
  E('station|station/bereich|stat\\.', 'STATION'),
  E('zimmer|zimmer-?nr\\.?|zimmernummer|bett|bettplatz', 'ZIMMER'),
  E('fallnummer|fall-?nr\\.?|fall-id|fallzahl|aufnahmenummer|aufnahme-?nr\\.?|fall', 'FALLNUMMER'),
  E('patienten-?id|patienten-?nr\\.?|patientennummer|pat\\.-?nr\\.?|pat\\.-?id|pid|mrn', 'PATIENTENNUMMER'),
  E('personalnummer|personal-?nr\\.?|pers\\.-?nr\\.?|mitarbeiter-?nr\\.?|mitarbeiternummer|dienstnummer', 'PERSONALNUMMER'),
  E('vorgangsnummer|vorgangs-?nr\\.?|aktenzeichen|az\\.?|kundennummer|kunden-?nr\\.?|vertragsnummer|vertrags-?nr\\.?|matrikelnummer|matrikel-?nr\\.?|mitgliedsnummer|mitglieds-?nr\\.?|rechnungsnummer|rechnungs-?nr\\.?|bestellnummer|bestell-?nr\\.?', 'VORGANGSNUMMER'),
  E('kontonummer|konto-?nr\\.?|konto|kto\\.?(?:-?nr\\.?)?|blz|bankleitzahl', 'KONTONUMMER'),
  E('versichertennummer|versicherten-?nr\\.?|vers\\.-?nr\\.?|krankenversichertennummer|kvnr|versicherten-id', 'KVNR'),
  E('auftragsnummer|auftrags-?nr\\.?|auftrag|order-?nr\\.?|einsendenummer|labornummer', 'AUFTRAGSNUMMER'),
  E('adresse|anschrift|wohnanschrift|straße|strasse|straße, hausnummer|straße und hausnummer', 'ADRESSE'),
  E('wohnort|ort|geburtsort|geburtsland|plz, ort|plz/ort|plz und ort', 'ORT'),
  E('plz|postleitzahl', 'PLZ'),
  E('telefon|tel\\.?|telefonnummer|rufnummer|mobil|mobilnummer|handy|fax|kontakt telefon', 'TELEFON'),
  E('e-?mail|e-?mail-adresse|mail', 'EMAIL'),
  E('arbeitgeber(?:in)?|firma', 'ARBEITGEBER'),
  // Seit 1.5.0: "Einrichtung: Wohngruppe Kastanie", "Träger: Lebenshilfe Westpfalz", "Betreuungsverein: …"
  E('einrichtung|pflegeeinrichtung|wohneinrichtung|heim|pflegeheim|wohnheim|träger|einrichtungsträger|betreuungsverein|pflegedienst|ambulanter pflegedienst|zuweisende einrichtung|einweisende einrichtung|verein', 'EINRICHTUNG'),
  E('beruf|tätigkeit|ausgeübter beruf', 'BERUF'),
  E('aufnahmedatum|aufnahme am|aufnahme|entlassdatum|entlassungsdatum|entlassung am|entlassung|untersuchungsdatum|eingangsdatum|eingang|datum|befunddatum|op-datum|op-tag', 'DATUM'),
];

const ETIKETT_RE = new RegExp(
  `^(?:${ETIKETTEN.map((e) => e.re).sort((a, b) => b.length - a.length).join('|')})$`,
  'iu',
);

/** Bekanntes Etikett? (auch für das Abschneiden überschüssiger Wörter an Namen) */
export function istEtikett(wort: string): boolean {
  return ETIKETT_RE.test(wort.trim().replace(/:$/, ''));
}

/** Etiketten, längstes Muster zuerst, einmal übersetzt */
let ETIKETTEN_RE: { re: RegExp; typ: ErsetzTyp }[] | undefined;
const TYP_GEMERKT = new Map<string, ErsetzTyp | null>();

function typVon(etikett: string): ErsetzTyp | null {
  const e = etikett.trim().replace(/:$/, '').trim();
  let typ = TYP_GEMERKT.get(e);
  if (typ !== undefined) return typ;
  ETIKETTEN_RE ??= [...ETIKETTEN].sort((a, b) => b.re.length - a.re.length).map((x) => ({ re: new RegExp(`^(?:${x.re})$`, 'iu'), typ: x.typ }));
  typ = ETIKETTEN_RE.find((x) => x.re.test(e))?.typ ?? (allgemeineNummer(e) ? 'VORGANGSNUMMER' : null);
  if (TYP_GEMERKT.size >= 50_000) TYP_GEMERKT.clear();
  TYP_GEMERKT.set(e, typ);
  return typ;
}

/** Sonstiges Nummern-Etikett ("Mitgliedsnummer", "Versicherungsschein-Nr."), keine Ruf-, Haus- oder Artikelnummer. */
function allgemeineNummer(e: string): boolean {
  const m = /^(\p{L}{3,}?)(?:-?nummer|-?nr\.?)$/iu.exec(e);
  return !!m && !keineAllgemeineKennung(m[1]);
}

/** Altersangabe ab 90 am Anfang eines Werts */
const ALTER_AB_90 = /^(?:9\d|1[0-2]\d)(?![\d.,])/;

/** Werte, die keine Angabe sind. */

export interface Tabellenfeld {
  etikett: string;
  typ: ErsetzTyp;
  /** Bereich des Werts */
  start: number;
  ende: number;
  /** Zeile ohne Tabulatoren unter einem Tabellenkopf: Spalte nur vermutet (seit 1.4.0) */
  vermutet?: boolean;
  /** Wert passt nur zum Teil zum Typ: wahrscheinlich statt sicher (seit 1.5.2, Einrichtung ohne Einrichtungswort oder Eigennamen) */
  teilweise?: boolean;
  /** Wert ist ein gewöhnliches Wort allein, als Einrichtung oder Name nicht bestätigt (seit 1.5.4) */
  unbestaetigt?: boolean;
}

const PERSONEN = new Set<ErsetzTyp>(['PATIENT', 'ANGEHOERIGER', 'ARZT', 'PFLEGE', 'PERSONAL', 'PERSON']);

interface Feld {
  text: string;
  start: number;
  /** Spalte: zählt leere Zellen zwischen zwei Tabulatoren mit, damit die Werte dahinter nicht nach links rutschen */
  index: number;
}

/** Felder einer Zeile: durch Tabulator oder ≥ 2 Leerzeichen getrennt. Zwei Tabulatoren hintereinander sind eine leere Zelle. */
function felder(zeile: string, offset: number): Feld[] {
  const aus: Feld[] = [];
  let index = 0;
  let pos = 0;
  for (const zelle of zeile.split('\t')) {
    if (!zelle.trim()) index++;
    for (const m of zelle.matchAll(/\S(?:.*?\S)?(?= {2,}|$)/g)) aus.push({ text: m[0], start: offset + pos + m.index, index: index++ });
    pos += zelle.length + 1;
  }
  return aus;
}

/** Trennzeichen von Tabellen ohne Tabulator: Semikolon, senkrechter Strich, Komma (CSV mit Kopfzeile). */
const TRENNER = [';', '|', ','] as const;
type Trenner = (typeof TRENNER)[number];

/** Felder einer Zeile mit Trennzeichen; leere Zellen zählen mit; Werte in Anführungszeichen dürfen das Trennzeichen enthalten. */
function felderMit(zeile: string, offset: number, d: Trenner): Feld[] {
  const aus: Feld[] = [];
  let index = 0;
  let i = 0;
  // Markdown-Tabelle: Rand-Striche gehören zu keiner Zelle
  if (d === '|') {
    const l = /^[ \t]*\|/.exec(zeile);
    if (l) i = l[0].length;
  }
  while (i <= zeile.length) {
    let j = i;
    let zitat = false;
    while (j < zeile.length && (zitat || zeile[j] !== d)) {
      if (zeile[j] === '"') zitat = !zitat;
      j++;
    }
    const roh = zeile.slice(i, j);
    const links = roh.length - roh.trimStart().length;
    let t = roh.trim();
    let s = offset + i + links;
    // Anführungszeichen gehören nicht zur Zelle, auch typografische aus der Texterkennung ("Name”, „Name“), seit 1.4.2
    const inZeichen = /^(["„“”]+)\s*(.*?)\s*["“”]+$/s.exec(t);
    if (inZeichen && t.length >= 2) { s += t.indexOf(inZeichen[2], inZeichen[1].length); t = inZeichen[2]; }
    if (t) aus.push({ text: t, start: s, index });
    index++;
    if (j >= zeile.length) break;
    i = j + 1;
    if (d === '|' && /^[ \t]*$/.test(zeile.slice(i))) break;
  }
  return aus;
}

/** Spaltenköpfe ohne Personenbezug (für das Erkennen von Kopfzeilen). */
const SPALTENKOPF = /^(?:foto|bild|lichtbild|anmerkung|anmerkungen|notiz|notizen|sonstiges|termin|uhr|abteilung|bereich|funktion|rolle|position|klasse|gruppe|stand|zeit|uhrzeit|beginn|ende|saal|raum|nr\.?|nummer|id|geschlecht|m\/w(?:\/d)?|lfd\.? nr\.?|pos\.?|eingriff|op|prozedur|diagnose|diagnosen|befund|bemerkung|bemerkungen|hinweis|hinweise|leistung|ziffer|goä|ebm|betrag|menge|anzahl|faktor|medikament|wirkstoff|dosis|dosierung|einheit|wert|referenz|norm|status|priorität|art|typ|dauer|lagerung|seite|material|verfahren|untersuchung|frage|fragestellung|ergebnis|kommentar|bett\/zimmer|maßnahme|massnahme|maßnahmen|pflegemaßnahme|gabe|verabreichung|durchführung|kontrolle|verband|tag|schicht|dienst|jahr|monat|quartal|woche|wochentag|kategorie|bezeichnung|beschreibung|vermerk|vermerke|gewicht|größe|groesse|bmi|blutgruppe|allergie|allergien|fachabteilung|fachbereich|klinik|aufnahmegrund|einweisungsgrund|verweildauer|liegedauer|entlassart|entlassungsart|pflegegrad|kostenstelle|icd|ops|drg|summe|gesamt|preis|kosten|therapie|erledigt|versicherungsstatus|versichertenstatus|charge|chargennummer|chargen-nr\.?|lot|verfall|verfallsdatum|haltbarkeit|hersteller|pzn|produkt|artikel|bestand|lagerort|ablauf|verbrauch|lieferung)$/iu;

/** Unbekannte Spaltenüberschrift: kurz, ohne Ziffern, kein Name und keine Anrede ("Herkunft", "Visite") */
function kurzesKopfwort(t: string): boolean {
  const w = t.replace(/:$/, '').trim().split(/\s+/);
  return t.length <= 25 && w.length <= 2 && !/\d/.test(t) && /^\p{L}/u.test(t) &&
    w.every((x) => !/^(?:herrn?|frau|dr\.?|prof\.?)$/i.test(x) && (istKeinName(x) || (!W.vornamen.has(normal(x)) && !W.nachnamen.has(normal(x)))));
}

/**
 * Kopfzeile einer Spaltentabelle: nur Bezeichnungen, mindestens zwei davon Etiketten mit Personenbezug. Seit 1.4.2 auch:
 * ein Etikett mit Personenbezug und sonst nur kurze unbekannte Überschriften ("Name⇥Herkunft"), wenn die nächste Zeile
 * wie eine Zeile darunter aussieht – mindestens zwei Felder, höchstens so viele wie der Kopf, nicht mit einem Etikett
 * beginnend (sonst ist es ein Formular untereinander: "Name⇥Okafor⏎Geburtsdatum⇥…").
 */
function istKopfzeile(f: { text: string }[], naechste?: { text: string }[]): boolean {
  if (naechste && f.length >= 2 && !f.some((x) => /\d/.test(x.text) || x.text.length > 30) && f.some((x) => typVon(x.text)) &&
    f.every((x) => istKopfwort(x.text) || kurzesKopfwort(x.text)) &&
    naechste.length >= 2 && naechste.length <= f.length && !istKopfwort(naechste[0].text)) return true;
  if (f.length < 2 || f.some((x) => /\d/.test(x.text) || x.text.length > 30)) return false;
  const etiketten = f.filter((x) => typVon(x.text)).length;
  const bekannt = f.filter((x) => typVon(x.text) || SPALTENKOPF.test(x.text.replace(/:$/, ''))).length;
  // Tabelle mit Kürzel-Spalte ("Maßnahme | Uhrzeit | Hz"): ein Kürzel-Kopf genügt, wenn die übrigen Köpfe bekannt sind
  if (f.some((x) => istKuerzelEtikett(x.text))) return bekannt / f.length >= 0.7;
  // Nur bekannte Köpfe, mindestens einer mit Personenbezug ("Name | Foto", "Name | Personalnummer | Fallnummer")
  if (etiketten >= 1 && bekannt === f.length) return true;
  return f.length >= 3 && etiketten >= 2 && bekannt / f.length >= 0.7;
}

/** Ist das Feld eine Spaltenüberschrift (Etikett oder bekannter Kopf)? Solche Felder sind nie selbst ein Wert. */
export function istKopfwort(t: string): boolean {
  return !!typVon(t) || SPALTENKOPF.test(t.replace(/:$/, '').trim());
}

/** Letztes Ergebnis: mehrere Regeln fragen für denselben Text nach den Tabellenfeldern */
let zuletzt: { text: string; felder: Tabellenfeld[] } | undefined;

/** Findet "Etikett → Wert"-Paare: nebeneinander (Etikett, Wert, Etikett, Wert …) und in Spaltentabellen (Kopfzeile oben). */
export function findeTabellenfelder(text: string): Tabellenfeld[] {
  if (zuletzt?.text !== text) zuletzt = { text, felder: sucheTabellenfelder(text) };
  return [...zuletzt.felder];
}

function sucheTabellenfelder(text: string): Tabellenfeld[] {
  const aus: Tabellenfeld[] = [];
  let pos = 0;
  /** Aktive Spaltentabelle: Spalten mit Position (bei Leerzeichen-Spalten) bzw. Index (bei Tabulatoren und Trennzeichen). */
  let kopf: { text: string; spalte: number; index: number }[] | null = null;
  let kopfTab = false;
  /** Trennzeichen der aktiven Tabelle (";", "|", ","), sonst null */
  let trenner: Trenner | null = null;
  /** Formular untereinander: Etikett allein auf einer Zeile, Wert in der nächsten nicht leeren Zeile. */
  let wartend: { etikett: string; typ: ErsetzTyp } | null = null;
  const zeilen = text.split('\n');
  let zi = 0;
  for (; zi < zeilen.length; zi++) {
    const zeile = zeilen[zi];
    const offset = pos;
    pos += zeile.length + 1;
    const z = zeile.replace(/\r$/, '');
    // Zeile einer Tabelle mit Trennzeichen: in derselben Art zerlegen; eine Zeile ohne das Zeichen beendet die Tabelle
    if (kopf && trenner) {
      if (trenner === '|' && /^[ \t|:-]+$/.test(z) && z.includes('-')) continue; // Trennlinie einer Markdown-Tabelle
      if (z.includes(trenner)) {
        werteZeile(felderMit(z, offset, trenner), offset);
        continue;
      }
      kopf = null;
      trenner = null;
    }
    const f = felder(z, offset);
    // Zeile einer Tabulator-Tabelle mit höchstens einer gefüllten Zelle ("⇥4⇥") oder ganz ohne ("⇥⇥"): gehört zur Tabelle,
    // solange sie Tabulatoren enthält und nicht mehr Spalten hat als der Kopf – sonst gingen alle Werte darunter verloren
    if (kopf && kopfTab && f.length < 2 && z.includes('\t') && z.replace(/\t+$/, '').split('\t').length <= kopfSpalten()) {
      // eine eingerückte Bemerkung ("⇥Patient mobil, Visite um 8 Uhr.") ist kein Wert, die Tabelle läuft trotzdem weiter
      werteZeile(f.filter((x) => x.text.length <= 40 && x.text.split(/\s+/).length <= 4 && !/[.!?]$/.test(x.text)), offset);
      continue;
    }
    // Aus PDF und Bild kommt dieselbe Zeile oft ohne Tabulatoren ("4C"): ein einzelner kurzer Wert beendet die Tabelle
    // ebenfalls nicht. Welcher Spalte er gehört, ist nicht sicher: gemeldet wird er mit der Spalte, zu deren Art er als
    // einzige passt, ein Wert mit Ziffern sonst als allgemeine Nummer (beides "vermutet", Sicherheit unsicher)
    if (kopf && kopfTab && f.length === 1 && !z.includes('\t') && f[0].text.length <= 20 && f[0].text.split(/\s+/).length <= 2 && !/[.!?:]$/.test(f[0].text) && !typVon(f[0].text)) {
      const sp = vermuteSpalte(f[0].text, kopf);
      if (sp) aus.push({ etikett: sp.etikett, typ: sp.typ, start: f[0].start, ende: f[0].start + f[0].text.length, vermutet: true });
      continue;
    }
    if (!f.length) { kopf = null; continue; } // Leerzeile beendet eine Tabelle (ein wartendes Etikett bleibt)
    if (wartend) {
      const w = wartend;
      wartend = null;
      const wt = kasseKuerzen(vorEtikett(f[0].text), w.typ);
      // Nur ein kurzer Wert, kein Satz und kein weiteres Etikett ("Station\nDie Patientin wurde …" ist kein Wert)
      const kurz = wt.length <= 40 && wt.split(/\s+/).length <= 5 && !/[.!?]\s+\p{L}/u.test(wt) && !/\p{Ll}{3,}\.$/u.test(wt);
      // Ein Tabellenkopf mit Trennzeichen ist kein Wert ("Kostenträger:⏎Name;IK;Kasse", seit 1.4.2)
      const kopfMitTrenner = !z.includes('\t') && TRENNER.some((d) => z.includes(d) && felderMit(z, offset, d).length >= 2 && felderMit(z, offset, d).every((y) => istKopfwort(y.text)));
      if (kurz && !kopfMitTrenner && !typVon(f[0].text) && !/^[^:]{2,40}:/.test(f[0].text) && pruefeWert(wt, wertTyp(wt, w.typ))) {
        aus.push({ etikett: w.etikett, typ: wertTyp(wt, w.typ), start: f[0].start, ende: f[0].start + wt.length });
        if (f.length === 1) continue;
      }
    }
    if (f.length === 1 && typVon(f[0].text) && !kopf) {
      wartend = { etikett: f[0].text.replace(/:$/, ''), typ: typVon(f[0].text)! };
      continue;
    }
    if (istKopfzeile(f, felder(naechste(), 0))) {
      kopf = f.map((x) => ({ text: x.text, spalte: x.start - offset, index: x.index }));
      kopfTab = z.includes('\t');
      trenner = null;
      continue;
    }
    // Kopfzeile mit Trennzeichen ("Name;Vorname;Tel", "| Name | Station |", CSV "Name,Vorname,Telefon")
    if (!z.includes('\t')) {
      const d = TRENNER.find((x) => {
        if (!z.includes(x)) return false;
        const fd = felderMit(z, offset, x);
        const nd = naechste().includes(x) ? felderMit(naechste(), 0, x) : [];
        // CSV mit Komma: ab drei Spalten; mit zwei Spalten nur, wenn alle Zellen in Anführungszeichen stehen oder nur
        // bekannte Köpfe, und die nächste Zeile ebenso zwei Spalten hat (seit 1.4.2; "Müller, Hans" bleibt Text)
        const zweiOk = x !== ',' || fd.length >= 3 ||
          (fd.length === 2 && nd.length === 2 && (/^[ \t]*["„“”]+[^"„“”,]*["“”]+[ \t]*,[ \t]*["„“”]+[^"„“”,]*["“”]+[ \t]*$/.test(z) || fd.every((y) => istKopfwort(y.text))));
        return fd.length >= 2 && zweiOk && fd.every((y) => y.text.split(/\s+/).length <= 3) && istKopfzeile(fd, nd.length ? nd : undefined);
      });
      if (d) {
        kopf = felderMit(z, offset, d).map((x) => ({ text: x.text, spalte: x.start - offset, index: x.index }));
        trenner = d;
        continue;
      }
    }
    if (kopf && f.length >= 2) {
      werteZeile(f, offset);
      continue;
    }
    kopf = null;
    for (let i = 0; i < f.length; i++) {
      const feld = f[i];
      // a) Etikett allein im Feld, Wert im nächsten Feld (Tabulator / Spalten); eine weitere Überschrift ist kein Wert
      let typ = typVon(feld.text);
      if (typ && i + 1 < f.length && !istKopfwort(f[i + 1].text)) {
        const wert = f[i + 1];
        const wt = kasseKuerzen(vorEtikett(wert.text), typ);
        if (pruefeWert(wt, wertTyp(wt, typ))) aus.push({ etikett: feld.text, typ: wertTyp(wt, typ), start: wert.start, ende: wert.start + wt.length });
        i++;
        continue;
      }
      // b) "Etikett: Wert" innerhalb eines Feldes (kurzer Wert, endet an der Feldgrenze)
      const m = /^([^:]{2,40}):[ ]?(\S.*)$/u.exec(feld.text);
      if (m) {
        typ = typVon(m[1]);
        // Folgt im selben Feld ein weiteres "Etikett:", endet der Wert davor ("Fall-Nr.: 123 Pat.-ID: 456")
        const weiteres = /\s+\p{L}[\p{L}.\/-]*(?: \p{L}[\p{L}.\/-]*){0,2}:(?:\s|$)/u.exec(m[2]);
        const wertText = kasseKuerzen(vorEtikett((weiteres ? m[2].slice(0, weiteres.index) : m[2]).trim()), typ);
        if (typ && wertText.length <= 60 && wertText.split(/\s+/).length <= 6 && pruefeWert(wertText, wertTyp(wertText, typ))) {
          const s = feld.start + m[0].length - m[2].length;
          aus.push({ etikett: m[1], typ: wertTyp(wertText, typ), start: s, ende: s + wertText.length });
        }
      }
    }
  }
  // Alter: nur die Zahl ist die Stelle ("93 J." → "93")
  for (const a of aus) if (a.typ === 'ALTER') a.ende = a.start + ALTER_AB_90.exec(text.slice(a.start, a.ende))![0].length;
  // Einrichtung: der Wert muss zum Typ passen; sicher nur mit Einrichtungswort und Eigennamen (seit 1.5.2)
  return aus.filter((a) => {
    if (PERSONEN.has(a.typ)) {
      const w = text.slice(a.start, a.ende);
      if (!/\s/.test(w) && keinNameAlsWert(w)) a.unbestaetigt = true;
      return true;
    }
    if (a.typ !== 'EINRICHTUNG') return true;
    const stufe = einrichtungsWert(text.slice(a.start, a.ende), a.etikett);
    if (stufe === 'wahrscheinlich') a.teilweise = true;
    if (stufe === 'unsicher') a.unbestaetigt = true;
    return stufe !== null;
  });

  /** Nächste Zeile (ohne Zeilenende) */
  function naechste(): string {
    return (zeilen[zi + 1] ?? '').replace(/\r$/, '');
  }

  /** Spaltenzahl des aktiven Kopfs (leere Kopfzellen zählen mit) */
  function kopfSpalten(): number {
    return Math.max(...kopf!.map((k) => k.index)) + 1;
  }

  /** Zeile einer Spaltentabelle: jedes Feld der Spalte zuordnen, unter der es steht */
  function werteZeile(f: Feld[], offset: number) {
    for (const feld of f) {
      const sp = kopfTab || trenner
        ? kopf!.find((k) => k.index === feld.index)
        : [...kopf!].reverse().find((k) => k.spalte <= feld.start - offset + 2);
      if (!sp) continue;
      const typ = typVon(sp.text);
      if (!typ) continue;
      const wt = vorEtikett(feld.text);
      if (pruefeWert(wt, wertTyp(wt, typ))) aus.push({ etikett: sp.text, typ: wertTyp(wt, typ), start: feld.start, ende: feld.start + wt.length });
    }
  }
}

/** Passt ein Wert seiner Form nach zu einer Spalte dieses Typs? (für Zeilen, deren Spalte nicht bekannt ist) */
function passtZuTyp(w: string, typ: ErsetzTyp): boolean {
  const ziffern = (w.match(/\d/g) ?? []).length;
  if (PERSONEN.has(typ)) {
    // Jedes Wort sieht wie ein Name aus: kein Fach- oder Allgemeinwort ("Visite", "Kardiologie")
    return !ziffern && /^\p{Lu}[\p{L}'’-]+(?:,? \p{Lu}[\p{L}'’-]+)?$/u.test(w) &&
      w.split(/,? /).every((x) => !istKeinName(x) && (W.vornamen.has(normal(x)) || W.nachnamen.has(normal(x)) || !siehtWieSachwortAus(x)));
  }
  switch (typ) {
    case 'DATUM':
    case 'GEBURTSDATUM':
      return /^\d{1,2}\.\s?\d{1,2}\.\s?(?:\d{2}|\d{4})?$/.test(w);
    case 'TELEFON':
      return /^\+?[\d ()/-]+$/.test(w) && ziffern >= 6 && /\d[ /-]?\d/.test(w);
    case 'PLZ':
      return /^\d{5}$/.test(w);
    case 'ZIMMER':
      return /^\d{1,4}[a-z]?$/.test(w); // "12a"; "4C" ist eher eine Station
    case 'STATION':
      return /^(?=[\p{L}\d-]*\d)[\p{L}\d-]{1,6}$/u.test(w);
    case 'KVNR':
      return /^[A-Z] ?\d{3} ?\d{3} ?\d{3}$/.test(w);
    case 'EMAIL':
      return w.includes('@');
    case 'FALLNUMMER':
    case 'PATIENTENNUMMER':
    case 'AUFTRAGSNUMMER':
    case 'VORGANGSNUMMER':
    case 'PERSONALNUMMER':
    case 'ARZTNUMMER':
    case 'KONTONUMMER':
      // Kennnummer: Buchstaben, Ziffern, Bindestrich und Schrägstrich, mindestens fünf Ziffern (ein Datum ist keine)
      return /^[\p{L}\d][\p{L}\d/-]*$/u.test(w) && ziffern >= 5;
    default:
      return false;
  }
}

/**
 * Spalte für einen einzelnen Wert in einer Zeile ohne Tabulatoren unter einem Tab-Kopf: die einzige Spalte, zu der er
 * passt; ein Name in die Namensspalte(n); ein Wert mit Ziffern ohne eindeutige Spalte als allgemeine Nummer.
 */
function vermuteSpalte(w: string, kopf: { text: string }[]): { etikett: string; typ: ErsetzTyp } | null {
  const spalten = kopf.flatMap((k) => { const typ = typVon(k.text); return typ ? [{ etikett: k.text.replace(/:$/, ''), typ }] : []; });
  const passend = spalten.filter((s) => passtZuTyp(w, s.typ) && pruefeWert(w, s.typ));
  if (/\d/.test(w)) {
    if (passend.length === 1) return passend[0];
    return KEIN_WERT.test(w) ? null : { etikett: 'Nummer', typ: 'VORGANGSNUMMER' };
  }
  // Name: alle Namensspalten haben denselben Typ, sonst PERSON
  if (!passend.length) return null;
  const typen = new Set(passend.map((s) => s.typ));
  return { etikett: passend[0].etikett, typ: typen.size === 1 ? passend[0].typ : 'PERSON' };
}

/** Kürzt einen Wert vor einem weiteren Etikett im selben Feld ("TK, Vers.-Nr. …"). */
/**
 * Wert nach "Kasse:"/"Krankenkasse:" (seit 1.5.1): endet am Komma, Strichpunkt oder Satzende; Angaben zur Mitgliedschaft
 * und gewöhnliche Wörter am Ende gehören nicht zum Namen ("BKK, Mitglied seit 2010" → "BKK", "AOK Bescheinigung" → "AOK").
 * Ein Wert, der nur aus solchen Wörtern besteht, ist keine Kasse.
 */
const MITGLIEDSCHAFT = /^(?:mitglied(?:schaft)?|versichert|versicherte[rn]?|familienversichert|pflichtversichert|freiwillig|seit|status|beitrag|hauptversicherte[rn]?|mitversichert)$/;
function kasseKuerzen(w: string, typ: ErsetzTyp | null | undefined): string {
  if (typ !== 'KRANKENKASSE') return w;
  if (/^\d/.test(w)) return w.split(/[,;]/)[0].trimEnd(); // IK-Nummer
  let v = w.split(/[,;]|\.(?=\s|$)/)[0].trimEnd();
  const kein = (x: string) => {
    const n = normal(x);
    if (/^\p{Ll}/u.test(x) || MITGLIEDSCHAFT.test(n)) return true;
    if (/kasse|versicherung|knappschaft/.test(n) || W.orte.has(n) || W.gemeinden.has(n)) return false;
    return W.haeufig.has(n) || W.allgemein.has(n) || W.funktion.has(n) || /(?:ung|heit|keit|nis|tät|ion|ment|bogen|karte|schein|antrag|formular|nummer)$/.test(n);
  };
  const woerter = [...v.matchAll(/\S+/g)];
  let n = woerter.length;
  while (n > 0 && kein(woerter[n - 1][0])) n--;
  // Ein einzelnes gewöhnliches Wort mit Großbuchstabe bleibt, wenn es allein steht ("Knappschaft", "Barmer"); nur
  // Mitgliedschaftswörter und Kleingeschriebenes sind nie eine Kasse
  if (n === 0) return woerter.length === 1 && /^\p{Lu}/u.test(woerter[0][0]) && !MITGLIEDSCHAFT.test(normal(woerter[0][0])) ? v : '';
  v = v.slice(0, woerter[n - 1].index! + woerter[n - 1][0].length);
  return v;
}

function vorEtikett(w: string): string {
  const woerter = [...w.matchAll(/\S+/g)];
  for (let j = 1; j < woerter.length; j++) {
    const ein = woerter[j][0].replace(/[:,]$/, '');
    const zwei = woerter[j + 1] ? `${ein} ${woerter[j + 1][0].replace(/[:,]$/, '')}` : '';
    if (istEtikett(ein) || (zwei && istEtikett(zwei))) return w.slice(0, woerter[j].index).replace(/[\s,;]+$/, '');
  }
  return w;
}

function pruefeWert(w: string, typ: ErsetzTyp): boolean {
  if (!/[\p{L}\p{N}]/u.test(w) || w.length > 80 || KEIN_WERT.test(w)) return false;
  // Alter: nur ab 90 ("93", "93 J."), darunter bleibt es stehen
  if (typ === 'ALTER') return ALTER_AB_90.test(w);
  // Zahl mit Einheit, Zählwort oder Uhrzeit ist bei keinem Typ ein Personenbezug ("Telefon: 8 bis 12 Uhr", "Fax: 3 Seiten",
  // "Kasse: 20 Euro", seit 1.5.4)
  const menge = /^\d+(?:[.,]\d+)?(.*)$/u.exec(w);
  if (menge && MENGE_DANACH.test(menge[1])) return false;
  // Einrichtung: großgeschrieben, mit mindestens einem Wort, das keine Gattung, Fachrichtung und kein Fachwort ist (seit 1.5.0)
  if (typ === 'EINRICHTUNG' && (!/^\p{Lu}/u.test(w) || w.split(/[\s-]+/).every((x) => !/^\p{Lu}/u.test(x) || W.einrichtung.has(normal(x)) || W.fach.has(normal(x)) || W.medizin.has(normal(x))))) return false;
  // Beruf (seit 1.5.2): Besteht der Wert nur aus großgeschriebenen medizinischen oder gewöhnlichen Wörtern, die weder in
  // den Berufslisten stehen noch eine Berufsendung haben, ist er kein Beruf ("Beruf: Fieber"); Angaben wie "arbeitslos" bleiben
  if (typ === 'BERUF') {
    const woerter = w.split(/[\s,/]+/).filter((x) => /^\p{L}/u.test(x));
    // seit 1.5.4 auch Zusammensetzungen aus gewöhnlichen Wörtern ("Beruf: Schichtarbeit")
    const sachwort = (x: string) => /^\p{Lu}/u.test(x) && !istBeruf(x) && !mitBerufsendung(x) &&
      (W.haeufig.has(normal(x)) || bekanntesSachwort(x) || W.medizin.has(normal(x)) || W.fach.has(normal(x)) || W.wirkstoffe.has(normal(x)) || W.labor.has(normal(x)) || W.allgemein.has(normal(x)) || W.funktion.has(normal(x)));
    if (woerter.length && woerter.every(sachwort)) return false;
  }
  if (PERSONEN.has(typ)) {
    // Namen: Wörter groß (oder Titel/Initialen/Partikel), kein Satz
    const woerter = w.split(/\s+/);
    if (woerter.length > 6) return false;
    // Ein einzelnes gewöhnliches Wort, das in keiner Namensliste steht, ist kleingeschrieben kein Name; großgeschrieben kann es
    // ein seltener Nachname sein ("Brecht") und wird unten als unbestätigt markiert (seit 1.5.4, Nachtrag)
    if (woerter.length === 1 && keinNameAlsWert(w) && !/^\p{Lu}/u.test(w)) return false;
    if (!woerter.every((x) => /^(?:\p{Lu}|Dr\.|Prof\.|med\.|von|van|de|zu|der|den|dem|und|u\.|,)/u.test(x) || /^\p{Lu}/u.test(x.replace(/^[(,]/, '')))) return false;
  }
  // Datum: nur mit Datumsangabe (Uhrzeiten allein sind kein Datum)
  if ((typ === 'DATUM' || typ === 'GEBURTSDATUM') && !/\d{1,2}\.\s?\d{1,2}\.|\d{1,2}\.\s?\p{L}{3,}|\d{4}|\d{1,2}\/\d{2,4}/u.test(w)) return false;
  if (['DATUM', 'GEBURTSDATUM', 'TELEFON', 'PLZ', 'ZIMMER', 'FALLNUMMER', 'PATIENTENNUMMER', 'AUFTRAGSNUMMER', 'KVNR', 'PERSONALNUMMER', 'VORGANGSNUMMER', 'KONTONUMMER', 'ARZTNUMMER'].includes(typ) && !/\d/.test(w) && !/^[A-Z]\d/.test(w)) {
    // Nummern/Datum: muss Ziffern enthalten (KVNR beginnt mit Buchstaben, enthält aber Ziffern)
    return false;
  }
  return true;
}
