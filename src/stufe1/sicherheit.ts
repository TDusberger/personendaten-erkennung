// Sicherheitsstufe je Regel (seit 1.4.0). Festgelegt je Regel, nicht je Text: Wer die Regel kennt, kennt die Stufe.
//
// Einige Regeln haben feste Unterfälle mit eigener Stufe ("regel:unterfall"); das Feld `regel` des Funds bleibt
// unverändert. Richtschnur:
// - sicher: Prüfziffer stimmt (IBAN, KVNR, RVNR, Steuer-ID, Kreditkarte), Feld mit Etikett ("Name:", "Pat.-Nr.",
//   Spaltenkopf), E-Mail, Telefon im Muster
// - wahrscheinlich: Wortliste und Zusammenhang (Vorname + Nachname, Anrede + Name, PLZ + Ort, Straße + Hausnummer)
// - unsicher: Zusammenhang ohne Wortliste (unbekanntes Wort nach Rolle oder Vornamen), mehrdeutige Gemeinden und
//   Namen, allgemeine Nummernregel
import type { Sicherheit } from '../typen.ts';

/** "wie-person": verfolgte Namen haben die Stufe der sichersten Erwähnung derselben Person */
export const SICHERHEIT_JE_REGEL: Readonly<Record<string, Sicherheit | 'wie-person'>> = {
  // Namen
  'name-kontext:etikett': 'sicher', // "Name: …", "Patient: …", "Patient<TAB>…"
  'name-kontext:unbestaetigt': 'unsicher', // nach Namensetikett ein gewöhnliches Wort aus keiner Namensliste ("Name: Brecht", Nachtrag 1.5.4)
  'name-kontext': 'wahrscheinlich', // nach Anrede oder Titel ("Frau …", "Dr. …") oder nach Rolle mit Namen aus der Liste
  'name-kontext:unbekannt': 'unsicher', // nach Rolle ohne Anrede, kein Namensteil in den Namenslisten ("Antragsteller Feldberg")
  'name-tabelle': 'sicher', // unter einem Spaltenkopf ("Name", "Arzt")
  'name-tabelle:unbestaetigt': 'unsicher', // Namensspalte mit einem gewöhnlichen Wort aus keiner Namensliste ("Brecht", Nachtrag 1.5.4)
  'name-tabelle:vermutet': 'unsicher', // Zeile ohne Tabulatoren unter dem Kopf: Spalte nur vermutet
  'name-kuerzel': 'sicher', // Spalte "Kürzel", "Hz"
  'name-kuerzel:vermutet': 'unsicher',
  'name-woerterbuch': 'wahrscheinlich', // Vorname aus der Liste mit Nachnamen aus der Liste
  'name-woerterbuch:unbekannt': 'unsicher', // Vorname aus der Liste, Nachname in keiner Liste
  'name-woerterbuch:vorname': 'unsicher', // Vorname allein
  'name-zwei-zeilen': 'wahrscheinlich',
  'name-gruss': 'wahrscheinlich', // nach Gruß- oder Dankformel, ein Wort ist ein Vorname aus der Liste (seit 1.5.0)
  'name-gruss:rolle': 'unsicher', // nach Gruß- oder Dankformel, kein Vorname aus der Liste, aber Rolle danach ("…, Pflege")
  'name-initiale': 'wahrscheinlich',
  'name-initialen': 'wahrscheinlich', // nur Initialen nach "Patient(in)", "Pat.", "Fall 1:", Anrede ("Patientin G.H.", seit 1.5.0)
  'name-handzeichen': 'wahrscheinlich',
  'name-dienstkuerzel': 'wahrscheinlich',
  'name-kuerzel-klammer': 'wahrscheinlich',
  'name-verfolgt': 'wie-person',
  // Zeit
  'datum-numerisch': 'sicher',
  'datum-iso': 'sicher',
  'datum-monatsname': 'sicher',
  'geburtsdatum-kontext': 'sicher',
  'alter-90': 'sicher',
  'datum-monat-jahr': 'wahrscheinlich',
  'datum-ungefaehr': 'wahrscheinlich',
  'einrichtung-etikett': 'sicher', // Wert nach "Einrichtung:", "Träger:" (seit 1.5.0)
  'einrichtung-etikett:teilweise': 'wahrscheinlich', // Wert mit nur Einrichtungswort oder nur Eigennamen (seit 1.5.2)
  'einrichtung-etikett:unbestaetigt': 'unsicher', // ein gewöhnliches Wort allein ("Einrichtung: Sonnenhang", seit 1.5.4)
  'einrichtung-haus': 'wahrscheinlich', // "ins Haus Morgenrot" im Wohn-/Pflegezusammenhang (seit 1.5.0)
  'einrichtung-fach-ort': 'wahrscheinlich', // "Radiologie am Markt Speyer" (seit 1.5.0)
  'einrichtung-verein': 'wahrscheinlich', // "TSV Unterau" (seit 1.5.0) // "Mitte Januar", "Ende Oktober 2025" (seit 1.5.0)
  'datum-monat-jahr-numerisch': 'wahrscheinlich',
  'datum-teil': 'wahrscheinlich',
  'datum-jahreszeit': 'wahrscheinlich',
  'datum-ablauf': 'wahrscheinlich',
  'datum-jahr-kontext': 'wahrscheinlich',
  'datum-jahr-ereignis': 'wahrscheinlich',
  'datum-jahr-vor-ereignis': 'wahrscheinlich', // Jahr vor einem Eingriff oder Ereignis (seit 1.5.1)
  'datum-jahr-zeittafel': 'wahrscheinlich',
  'geburtsjahr': 'wahrscheinlich',
  // Prüfziffern: stimmt sie, sicher; Format nach Etikett mit falscher Prüfziffer (Tippfehler?) wahrscheinlich
  'iban-pruefsumme': 'sicher',
  'kvnr-pruefsumme': 'sicher',
  'rvnr-pruefsumme': 'sicher',
  'steuer-id-pruefsumme': 'sicher',
  'kreditkarte-luhn': 'sicher',
  'iban-kontext': 'wahrscheinlich',
  'kvnr-kontext': 'wahrscheinlich',
  'rvnr-kontext': 'wahrscheinlich',
  'svnr-label': 'sicher', // österreichische SVNR nach Etikett (seit 1.5.0)
  'steuer-id-kontext': 'wahrscheinlich',
  // Kennnummern mit eigenem Etikett
  'kvnr-label': 'sicher',
  'fallnummer-kontext': 'sicher',
  'patientennummer-kontext': 'sicher',
  'auftragsnummer-kontext': 'sicher',
  'vorgangsnummer-kontext': 'sicher',
  'personalnummer-kontext': 'sicher',
  'arztnummer-kontext': 'sicher',
  'ausweis-kontext': 'sicher',
  'ik-kontext': 'sicher',
  'kontonummer-kontext': 'sicher',
  'bankleitzahl-kontext': 'sicher',
  'aktenzeichen-etikett': 'sicher',
  'nummer-verfolgt': 'sicher', // derselbe Wert steht an anderer Stelle mit Etikett
  'ausweis-format': 'wahrscheinlich',
  'aktenzeichen-gericht': 'wahrscheinlich',
  'aktenzeichen-register': 'wahrscheinlich',
  'kfz-kennzeichen': 'wahrscheinlich',
  'nummer-nach-name': 'wahrscheinlich',
  // Allgemeine Nummernregel
  'nummer-etikett': 'unsicher', // "Mitgliedsnummer: …" – Etikett allgemein gebildet
  'kennnummer-format': 'unsicher', // Kennnummer ohne Etikett
  // Kontakt
  'email': 'sicher',
  'email-verschleiert': 'wahrscheinlich',
  'telefon-kontext': 'sicher',
  'telefon-national': 'sicher',
  'telefon-international': 'sicher',
  // Zugangsdaten und Technik
  'benutzer-kontext': 'sicher',
  'passwort-kontext': 'sicher',
  'passwort-kontext:unbestaetigt': 'unsicher', // ein großgeschriebenes Wort nach "Passwort ist/lautet" ("Nordlicht", seit 1.6.1)
  'schluessel-kontext': 'sicher',
  'rechner-kontext': 'sicher',
  'profil-adresse': 'sicher',
  'ipv4': 'sicher',
  'ipv6': 'sicher',
  'schluessel-format': 'wahrscheinlich',
  'rechner-format': 'wahrscheinlich',
  'profil-kennung': 'wahrscheinlich',
  // Orte und Adressen
  'plz-kontext': 'sicher',
  'plz': 'wahrscheinlich', // PLZ mit Ort
  'ort-nach-plz': 'wahrscheinlich',
  'adresse-strasse': 'wahrscheinlich',
  'adresse-zweiwortig': 'wahrscheinlich',
  'adresse-praeposition': 'wahrscheinlich',
  'adresse-artikel': 'wahrscheinlich',
  'adresse-quadrat': 'wahrscheinlich',
  'adresse-postfach': 'wahrscheinlich',
  'ort-woerterbuch': 'wahrscheinlich',
  'ort-gemeinde': 'wahrscheinlich',
  'ort-gemeinde:mehrdeutig': 'unsicher', // Gemeinde, deren Name auch ein Wort ist, nur mit Ortskontext
  'ort-datumszeile': 'wahrscheinlich',
  'ort-absenderzeile': 'wahrscheinlich',
  'ort-zusatz': 'wahrscheinlich',
  'ort-ortsteil': 'wahrscheinlich', // bekannter Ort mit Bindestrich und Ortsteil (seit 1.5.1)
  'ort-verfolgt': 'wahrscheinlich',
  'ort-endung': 'unsicher', // unbekanntes Wort mit Ortsendung nach Präposition
  // Einrichtungen, Kassen, Aufenthalt, Sozialdaten
  'krankenkasse-woerterbuch': 'sicher',
  'krankenkasse-kontext': 'wahrscheinlich',
  'einrichtung': 'wahrscheinlich',
  'einrichtung-bildung': 'wahrscheinlich',
  'unternehmen-rechtsform': 'wahrscheinlich',
  'station': 'sicher', // nach "Station"
  'zimmer': 'sicher', // nach "Zimmer", "Bett"
  'station-auf': 'unsicher', // "auf der 3a"
  'merkmal-formular': 'sicher',
  'arbeitgeber-etikett': 'sicher',
  'arbeitgeber-kontext': 'wahrscheinlich',
  'arbeitgeber-nach-beruf': 'wahrscheinlich',
  'beruf-kontext': 'wahrscheinlich',
  // Tabellen
  'tabelle-wert': 'sicher', // Wert nach Etikett oder unter Spaltenkopf
  'tabelle-wert:unbestaetigt': 'unsicher', // Spalte "Einrichtung" oder Namensspalte mit einem gewöhnlichen Wort allein (seit 1.5.4)
  'tabelle-wert:teilweise': 'wahrscheinlich', // Wert passt nur zum Teil zum Typ (Einrichtung ohne Einrichtungswort oder Eigennamen, seit 1.5.2)
  'tabelle-wert:vermutet': 'unsicher', // Zeile ohne Tabulatoren unter einem Tabellenkopf: Spalte nur vermutet
};

const RANG: Record<Sicherheit, number> = { unsicher: 0, wahrscheinlich: 1, sicher: 2 };

/** Die sicherere von zwei Stufen */
export function sicherer(a: Sicherheit, b: Sicherheit): Sicherheit {
  return RANG[a] >= RANG[b] ? a : b;
}

/** Stufe eines Schlüssels ("regel" oder "regel:unterfall"); unbekannte Schlüssel gelten als unsicher (ein Test wacht darüber). */
export function stufeVon(schluessel: string): Sicherheit {
  const s = SICHERHEIT_JE_REGEL[schluessel];
  return s === undefined || s === 'wie-person' ? 'unsicher' : s;
}
