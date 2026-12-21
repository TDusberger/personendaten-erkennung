// Tabellen- und Formularzeilen aus Bezeichnung und Wert: "Krankenkasse<TAB>Wert<TAB>Station<TAB>Wert",
// "Patient      Lena Müller" (Spalten mit mehreren Leerzeichen) oder "Geburtsdatum: 12.03.1961".
// Steht ein bekanntes Etikett am Anfang eines Feldes und folgt eine Feldgrenze, ist der Wert bis zur
// nächsten Feldgrenze eine zu ersetzende Stelle des passenden Typs – auch wenn der Wert in keinem
// Wörterbuch steht. Die eigentlichen Regeln (Namen, Daten, Nummern …) haben Vorrang; die Tabellenregel
// füllt danach nur die Teile des Werts, die keine andere Regel abgedeckt hat.
import type { ErsetzTyp } from '../typen.ts';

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

const KUERZEL_ETIKETT = 'kürzel|kuerzel|hz\\.?|handzeichen|visum|sign\\.?|signatur|durchgeführt von|durchgeführt|ausgeführt von|erledigt von|verabreicht von|gegeben von';
/** Spaltenkopf bzw. Etikett für Personenkürzel ("Kürzel", "Hz", "Handzeichen", "Visum", "Sign.", "durchgeführt von")? */
export function istKuerzelEtikett(e: string): boolean {
  return new RegExp(`^(?:${KUERZEL_ETIKETT})$`, 'iu').test(e.trim().replace(/:$/, '').trim());
}

/** Reihenfolge egal: Längere Bezeichnungen werden zuerst probiert. */
const ETIKETTEN: Etikett[] = [
  E('patient(?:in)?|patient/in|patientenname|name|vorname|nachname|name, vorname|nachname, vorname|vor- und nachname|familienname|geburtsname|mädchenname|versicherte[rn]?|name des versicherten|name, vorname des versicherten', 'PATIENT'),
  E('geburtsdatum|geb\\.?-?datum|geboren(?: am)?|geb\\.(?: am)?|geburtstag', 'GEBURTSDATUM'),
  E('krankenkasse|krankenversicherung|kasse|versicherung|kostenträger|krankenkasse bzw\\. kostenträger|versicherungsträger', 'KRANKENKASSE'),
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
  E('versichertennummer|versicherten-?nr\\.?|vers\\.-?nr\\.?|krankenversichertennummer|kvnr|versicherten-id', 'KVNR'),
  E('auftragsnummer|auftrags-?nr\\.?|auftrag|order-?nr\\.?|einsendenummer|labornummer', 'AUFTRAGSNUMMER'),
  E('adresse|anschrift|wohnanschrift|straße|strasse|straße, hausnummer|straße und hausnummer', 'ADRESSE'),
  E('wohnort|ort|geburtsort|geburtsland|plz, ort|plz/ort|plz und ort', 'ORT'),
  E('plz|postleitzahl', 'PLZ'),
  E('telefon|tel\\.?|telefonnummer|rufnummer|mobil|mobilnummer|handy|fax|kontakt telefon', 'TELEFON'),
  E('e-?mail|e-?mail-adresse|mail', 'EMAIL'),
  E('arbeitgeber(?:in)?|firma', 'ARBEITGEBER'),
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

function typVon(etikett: string): ErsetzTyp | null {
  const e = etikett.trim().replace(/:$/, '').trim();
  for (const x of [...ETIKETTEN].sort((a, b) => b.re.length - a.re.length)) {
    if (new RegExp(`^(?:${x.re})$`, 'iu').test(e)) return x.typ;
  }
  return null;
}

/** Werte, die keine Angabe sind. */
const KEIN_WERT = /^(?:unbekannt|keine?|nicht\b|k\.\s?a\.?|entfällt|n\.\s?a\.?|n\/a|–|-+|\?+|ja|nein|siehe\b|s\.\s?o\.?|wie oben|leer|ohne|offen)\b/iu;

export interface Tabellenfeld {
  etikett: string;
  typ: ErsetzTyp;
  /** Bereich des Werts */
  start: number;
  ende: number;
}

const PERSONEN = new Set<ErsetzTyp>(['PATIENT', 'ANGEHOERIGER', 'ARZT', 'PFLEGE', 'PERSONAL', 'PERSON']);

/** Felder einer Zeile: durch Tabulator oder ≥ 2 Leerzeichen getrennt. */
function felder(zeile: string, offset: number): { text: string; start: number }[] {
  const aus: { text: string; start: number }[] = [];
  const re = /[^\t]+?(?=\t| {2,}|$)/g;
  for (const m of zeile.matchAll(re)) {
    const roh = m[0];
    const links = roh.length - roh.trimStart().length;
    const t = roh.trim();
    if (t) aus.push({ text: t, start: offset + m.index + links });
  }
  return aus;
}

/** Spaltenköpfe ohne Personenbezug (für das Erkennen von Kopfzeilen). */
const SPALTENKOPF = /^(?:zeit|uhrzeit|beginn|ende|saal|raum|nr\.?|nummer|id|geschlecht|m\/w(?:\/d)?|alter|lfd\.? nr\.?|pos\.?|eingriff|op|prozedur|diagnose|diagnosen|befund|bemerkung|bemerkungen|hinweis|hinweise|leistung|ziffer|goä|ebm|betrag|menge|anzahl|faktor|medikament|wirkstoff|dosis|dosierung|einheit|wert|referenz|norm|status|priorität|art|typ|dauer|lagerung|seite|material|verfahren|untersuchung|frage|fragestellung|ergebnis|kommentar|bett\/zimmer|maßnahme|massnahme|maßnahmen|pflegemaßnahme|gabe|verabreichung|durchführung|kontrolle|verband|tag|schicht|dienst)$/iu;

/** Kopfzeile einer Spaltentabelle: nur Bezeichnungen, mindestens zwei davon Etiketten mit Personenbezug. */
function istKopfzeile(f: { text: string }[]): boolean {
  if (f.length < 2 || f.some((x) => /\d/.test(x.text) || x.text.length > 30)) return false;
  const etiketten = f.filter((x) => typVon(x.text)).length;
  const bekannt = f.filter((x) => typVon(x.text) || SPALTENKOPF.test(x.text.replace(/:$/, ''))).length;
  // Tabelle mit Kürzel-Spalte ("Maßnahme | Uhrzeit | Hz"): ein Kürzel-Kopf genügt, wenn die übrigen Köpfe bekannt sind
  if (f.some((x) => istKuerzelEtikett(x.text))) return bekannt / f.length >= 0.7;
  return f.length >= 3 && etiketten >= 2 && bekannt / f.length >= 0.7;
}

/** Findet "Etikett → Wert"-Paare: nebeneinander (Etikett, Wert, Etikett, Wert …) und in Spaltentabellen (Kopfzeile oben). */
export function findeTabellenfelder(text: string): Tabellenfeld[] {
  const aus: Tabellenfeld[] = [];
  let pos = 0;
  /** Aktive Spaltentabelle: Spalten mit Position (bei Leerzeichen-Spalten) bzw. Index (bei Tabulatoren). */
  let kopf: { text: string; spalte: number; index: number }[] | null = null;
  let kopfTab = false;
  /** Formular untereinander: Etikett allein auf einer Zeile, Wert in der nächsten nicht leeren Zeile. */
  let wartend: { etikett: string; typ: ErsetzTyp } | null = null;
  for (const zeile of text.split('\n')) {
    const offset = pos;
    pos += zeile.length + 1;
    const z = zeile.replace(/\r$/, '');
    const f = felder(z, offset);
    if (!f.length) { kopf = null; continue; } // Leerzeile beendet eine Tabelle (ein wartendes Etikett bleibt)
    if (wartend) {
      const w = wartend;
      wartend = null;
      const wt = vorEtikett(f[0].text);
      // Nur ein kurzer Wert, kein Satz und kein weiteres Etikett ("Station\nDie Patientin wurde …" ist kein Wert)
      const kurz = wt.length <= 40 && wt.split(/\s+/).length <= 5 && !/[.!?]\s+\p{L}/u.test(wt) && !/\p{Ll}{3,}\.$/u.test(wt);
      if (kurz && !typVon(f[0].text) && !/^[^:]{2,40}:/.test(f[0].text) && pruefeWert(wt, wertTyp(wt, w.typ))) {
        aus.push({ etikett: w.etikett, typ: wertTyp(wt, w.typ), start: f[0].start, ende: f[0].start + wt.length });
        if (f.length === 1) continue;
      }
    }
    if (f.length === 1 && typVon(f[0].text) && !kopf) {
      wartend = { etikett: f[0].text.replace(/:$/, ''), typ: typVon(f[0].text)! };
      continue;
    }
    if (istKopfzeile(f)) {
      kopf = f.map((x, i) => ({ text: x.text, spalte: x.start - offset, index: i }));
      kopfTab = z.includes('\t');
      continue;
    }
    if (kopf && f.length >= 2) {
      // Zeile einer Spaltentabelle: jedes Feld der Spalte zuordnen, unter der es steht
      for (let i = 0; i < f.length; i++) {
        const sp = kopfTab
          ? kopf[i]
          : [...kopf].reverse().find((k) => k.spalte <= f[i].start - offset + 2);
        if (!sp) continue;
        const typ = typVon(sp.text);
        if (!typ) continue;
        const wt = vorEtikett(f[i].text);
        if (pruefeWert(wt, wertTyp(wt, typ))) aus.push({ etikett: sp.text, typ: wertTyp(wt, typ), start: f[i].start, ende: f[i].start + wt.length });
      }
      continue;
    }
    kopf = null;
    for (let i = 0; i < f.length; i++) {
      const feld = f[i];
      // a) Etikett allein im Feld, Wert im nächsten Feld (Tabulator / Spalten)
      let typ = typVon(feld.text);
      if (typ && i + 1 < f.length && !typVon(f[i + 1].text)) {
        const wert = f[i + 1];
        const wt = vorEtikett(wert.text);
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
        const wertText = vorEtikett((weiteres ? m[2].slice(0, weiteres.index) : m[2]).trim());
        if (typ && wertText.length <= 60 && wertText.split(/\s+/).length <= 6 && pruefeWert(wertText, wertTyp(wertText, typ))) {
          const s = feld.start + m[0].length - m[2].length;
          aus.push({ etikett: m[1], typ: wertTyp(wertText, typ), start: s, ende: s + wertText.length });
        }
      }
    }
  }
  return aus;
}

/** Kürzt einen Wert vor einem weiteren Etikett im selben Feld ("TK, Vers.-Nr. …"). */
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
  if (PERSONEN.has(typ)) {
    // Namen: Wörter groß (oder Titel/Initialen/Partikel), kein Satz
    const woerter = w.split(/\s+/);
    if (woerter.length > 6) return false;
    if (!woerter.every((x) => /^(?:\p{Lu}|Dr\.|Prof\.|med\.|von|van|de|zu|der|den|dem|und|u\.|,)/u.test(x) || /^\p{Lu}/u.test(x.replace(/^[(,]/, '')))) return false;
  }
  // Datum: nur mit Datumsangabe (Uhrzeiten allein sind kein Datum)
  if ((typ === 'DATUM' || typ === 'GEBURTSDATUM') && !/\d{1,2}\.\s?\d{1,2}\.|\d{1,2}\.\s?\p{L}{3,}|\d{4}|\d{1,2}\/\d{2,4}/u.test(w)) return false;
  if (['DATUM', 'GEBURTSDATUM', 'TELEFON', 'PLZ', 'ZIMMER', 'FALLNUMMER', 'PATIENTENNUMMER', 'AUFTRAGSNUMMER', 'KVNR'].includes(typ) && !/\d/.test(w) && !/^[A-Z]\d/.test(w)) {
    // Nummern/Datum: muss Ziffern enthalten (KVNR beginnt mit Buchstaben, enthält aber Ziffern)
    return false;
  }
  return true;
}
