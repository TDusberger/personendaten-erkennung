// Version 1.5.4: „sicher“ nur mit Etikett und passendem Wert, für alle Etiketten. Eigene Varianten je Muster (nicht aus
// der Rückmeldung) und Gegenproben, die weiter gefunden werden müssen. Nur erfundene Personen und Angaben.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { erkenneStufe1, ladeWoerterbuecher } from '../src/index.ts';

await ladeWoerterbuecher();
const T = (s: string) => s.replace(/⇥/g, '\t').replace(/⏎/g, '\n');
const mitStufe = (s: string) => erkenneStufe1(T(s)).map((x) => `${x.typ}:${x.text}:${x.sicherheit}`);
const nichts = (s: string, typ?: RegExp) => {
  const f = mitStufe(s).filter((x) => !typ || typ.test(x));
  assert.deepEqual(f, [], `${JSON.stringify(s)}: ${f.join(' | ')}`);
};
const hat = (s: string, e: string) => assert.ok(mitStufe(s).includes(e), `${JSON.stringify(s)}: ${e} fehlt in ${mitStufe(s).join(' | ')}`);

test('Einrichtung: gewöhnliches Wort unsicher, Sachwort und Satz nichts, Name wie bisher', () => {
  hat('Pflegeeinrichtung: Bergblick', 'EINRICHTUNG:Bergblick:unsicher');
  // unbekanntes Wort gilt wie bisher als Eigenname: wahrscheinlich
  hat('Pflegeeinrichtung: Lerchenwiese', 'EINRICHTUNG:Lerchenwiese:wahrscheinlich');
  hat('Träger: Morgenstern', 'EINRICHTUNG:Morgenstern:unsicher');
  hat('Name⇥Einrichtung⇥Zimmer⏎Ottokar Wiesengrund⇥Abendrot⇥14', 'EINRICHTUNG:Abendrot:unsicher');
  for (const s of ['Einrichtung: Behandlung', 'Einrichtung: Montag', 'Einrichtung: Kardiologie', 'Träger: Stahlträger', 'Einrichtung: wird nächste Woche geliefert']) nichts(s, /^EINRICHTUNG/);
  hat('Einrichtung: Seniorenheim Lindental', 'EINRICHTUNG:Seniorenheim Lindental:sicher');
});

test('Passwort: Varianten mit Umlaut, Wortteil, Satz; echte Werte bleiben', () => {
  for (const s of ['Das Passwort öffnet die Datei.', 'Kennwörter werden verschlüsselt.', 'Siehe kennwort.txt im Ordner', 'Kennwort: bitte beim Support erfragen', 'Pass auf die Stufe auf.']) nichts(s, /^PASSWORT/);
  hat('Kennwort: Tulpe88', 'PASSWORT:Tulpe88:sicher');
  hat('Passwort = Lindenblatt', 'PASSWORT:Lindenblatt:sicher');
  hat('Das Kennwort lautet Bergsee!7 und gilt ab heute.', 'PASSWORT:Bergsee!7:sicher');
});

test('Gewöhnliches Wort wird nie weiterverfolgt', () => {
  // Eine Kennung, die ein gewöhnliches Wort ist, kommt nicht als Passwort oder Benutzername an anderen Stellen vor
  const f = mitStufe('Passwort: Sommer⏎Im Sommer fahren wir weg.');
  assert.ok(!f.some((x) => x.startsWith('PASSWORT:Sommer') && f.filter((y) => y.startsWith('PASSWORT:')).length > 1), f.join(' | '));
});

test('Platzhalter und gewöhnliche Wörter nach Etiketten: kein Fund', () => {
  for (const s of ['Patient: unbekannt', 'Kürzel: folgt', 'Pat.-Nr.: siehe Etikett', 'LANR: Pflichtfeld', 'Benutzer: unbekannt', 'Benutzername: siehe Vertrag', 'Kasse: unbekannt', 'Kasse: privat', 'Arbeitgeber: keine Angabe', 'Telefon: bitte eintragen', 'Beruf: Wechselschicht']) nichts(s);
  hat('Name: Koch', 'PATIENT:Koch:sicher');
  hat('kontakt mutter: Fr. Oberlaender', 'ANGEHOERIGER:Oberlaender:sicher');
  hat('Benutzer: hmueller', 'BENUTZERNAME:hmueller:sicher');
  hat('versichert bei der aok', 'KRANKENKASSE:aok:wahrscheinlich');
  hat('Arbeitgeber: Siemens', 'ARBEITGEBER:Siemens:sicher');
});

test('Zahl mit Einheit, Bereich oder Frist: keine Nummer', () => {
  for (const s of ['Fallnummer: 12 Seiten', 'Fall-Nr. 3 Tage', 'Auftragsnummer 500 Stück', 'Vorgangsnummer: 30 Minuten', 'Personalnummer 40 Stunden', 'Aktenzeichen 14 Tage', 'Tel. 10 bis 12 Uhr', 'Telefon: 30 Minuten', 'Station: 3 Betten frei', 'Zimmer: 25 qm', 'Konto 2500 EUR im Minus', 'Probe 1500 Milligramm', 'Einsendung 20261130 zum Monatsende', 'IK: 20 Euro']) nichts(s);
  hat('Zimmer 312 bis Freitag belegt', 'ZIMMER:312:sicher');
  hat('Bett 2', 'ZIMMER:2:sicher');
  hat('Fax: 0621 383-4419', 'TELEFON:0621 383-4419:sicher');
  hat('Probe 77412 eingegangen', 'AUFTRAGSNUMMER:77412:sicher');
});

test('„Sr“ als Schwester nur mit Punkt oder vor großem Namen', () => {
  nichts('Rechte: sr:admin und rw:gast');
  hat('Sr. Anna kommt um 8.', 'PFLEGE:Anna:wahrscheinlich');
  hat('Sr Anna Brettschneider kommt um 8.', 'PFLEGE:Anna Brettschneider:wahrscheinlich');
});

// Nachtrag 1.5.4: Seltene Nachnamen, die zugleich gewöhnliche Wörter sind, dürfen nie verloren gehen. Großgeschrieben nach
// einem Namensetikett oder in einer Namensspalte: unsicher gemeldet; kleingeschrieben, Platzhalter und Sätze: kein Fund.
test('Nachtrag: gewöhnliches Wort nach Namensetikett unsicher, Platzhalter nichts', () => {
  hat('Name: Brecht', 'PATIENT:Brecht:unsicher');
  hat('Name: Kanne', 'PATIENT:Kanne:unsicher');
  hat('Bezugsperson⏎Name: Brecht   Vorname: Siegl', 'PATIENT:Brecht:unsicher');
  hat('Bezugsperson⏎Name: Brecht   Vorname: Siegl', 'PATIENT:Siegl:sicher'); // kein gewöhnliches Wort: sicher wie bisher
  hat('Nachname⇥Vorname⏎Brecht⇥Anna', 'PATIENT:Brecht:unsicher');
  hat('Patient: Hammer', 'PATIENT:Hammer:sicher'); // steht in der Nachnamenliste: sicher wie bisher
  hat('Patient: Tisch', 'PATIENT:Tisch:unsicher'); // so gewollt
  // eigene Varianten
  hat('Nachname: Fink', 'PATIENT:Fink:sicher');
  hat('Angehörige: Becher', 'ANGEHOERIGER:Becher:unsicher');
  hat('Name;Station⏎Lampe;3', 'PATIENT:Lampe:unsicher');
  for (const s of ['Name: unbekannt', 'Name: Pflichtfeld', 'Name: siehe oben', 'Name: tisch', 'Patient: bitte eintragen', 'Nachname: folgt']) nichts(s, /^(?:PATIENT|PERSON|ANGEHOERIGER):/);
  // Gegenproben: Namen aus den Listen bleiben sicher
  hat('Name: Klara Birkenfeld', 'PATIENT:Klara Birkenfeld:sicher');
});
