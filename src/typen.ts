// Gemeinsames Vokabular: Typen der Stellen und Form der Funde.

/** Typen von Stellen, die ersetzt werden (Platzhalter [TYP_n]). */
export const ERSETZ_TYPEN = [
  // Personen
  'PATIENT',
  'ANGEHOERIGER',
  'ARZT',
  'PFLEGE',
  'PERSONAL', // sonstiges Personal: Therapie, MTA, Sozialdienst, Verwaltung, IT …
  'PERSON', // sonstige Dritte: Zahlungsempfänger, Betreuer, Nachbarn …
  // Zeit
  'GEBURTSDATUM', // → Alter in Jahren, ab 90 "≥ 90"
  'DATUM', // → konsistenter zufälliger Versatz pro Dokument
  'ALTER', // nur Altersangaben ≥ 90 → "≥ 90"
  // Kennnummern
  'FALLNUMMER',
  'PATIENTENNUMMER',
  'AUFTRAGSNUMMER',
  'KVNR',
  'ARZTNUMMER', // LANR, BSNR
  'RVNR', // Rentenversicherungsnummer
  'PERSONALNUMMER',
  'VORGANGSNUMMER', // Ticket-, Genehmigungs-, Antrags-, Aktenzeichen
  'STEUER_ID',
  'AUSWEISNUMMER', // Personalausweis, Reisepass
  'KENNZEICHEN', // Kfz-Kennzeichen
  'KRANKENKASSE',
  // Kontakt / Ort
  'ADRESSE', // Straße + Hausnummer
  'PLZ',
  'ORT',
  'EINRICHTUNG', // Namen von Kliniken, Praxen, Laboren, Heimen, Ämtern, Banken (nicht: Fachabteilungen)
  'TELEFON',
  'EMAIL',
  // Finanzen
  'IBAN',
  'KONTONUMMER', // alte Kontonummer und Bankleitzahl (seit 1.3.0)
  'KREDITKARTE',
  // Zugangsdaten
  'BENUTZERNAME',
  'PASSWORT',
  'SCHLUESSEL', // API-Schlüssel, Token, Sitzungskennungen
  'IP_ADRESSE',
  'RECHNERNAME',
  // Aufenthalt
  'STATION',
  'ZIMMER',
  // Sozialdaten
  'BERUF',
  'ARBEITGEBER',
  'PERSONENMERKMAL', // Familienstand, Staatsangehörigkeit – nur als Feld in Lebenslauf, Personalbogen, Stammdaten
] as const;

export type ErsetzTyp = (typeof ERSETZ_TYPEN)[number];

/**
 * Wie sicher ein Fund eine Personenangabe ist (seit 1.4.0), festgelegt je Regel (Tabelle in src/stufe1/sicherheit.ts):
 * - sicher: Prüfziffer stimmt, Feld mit Etikett oder Spaltenkopf, E-Mail, Telefon im Muster
 * - wahrscheinlich: Wortliste und Zusammenhang (Vorname + Nachname, Anrede + Name, PLZ + Ort, Straße + Hausnummer)
 * - unsicher: Zusammenhang ohne Wortliste, mehrdeutige Gemeinden und Namen, allgemeine Nummern
 */
export type Sicherheit = 'sicher' | 'wahrscheinlich' | 'unsicher';
export const SICHERHEITEN: readonly Sicherheit[] = ['sicher', 'wahrscheinlich', 'unsicher'];

/** Ein Fund einer Erkennungsstufe. start/ende sind JavaScript-String-Indizes (UTF-16), ende exklusiv. */
export interface Fund {
  typ: ErsetzTyp;
  start: number;
  ende: number;
  text: string;
  quelle: 'regel' | 'sprachmodell' | 'anwender';
  /** Name der auslösenden Regel, z. B. "iban-pruefsumme" */
  regel: string;
  /** Für den Anwender lesbare Begründung */
  begruendung: string;
  /** Schlüssel der Entität: gleiche Entität → gleicher Platzhalter */
  entitaet?: string;
  /** Sicherheitsstufe (seit 1.4.0; Stufe 1 setzt sie immer, Funde aus anderen Quellen können sie weglassen) */
  sicherheit?: Sicherheit;
}
