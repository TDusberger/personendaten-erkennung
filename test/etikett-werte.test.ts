// Version 1.6.1 (Auftrag 35, Teil A): allgemeine Regeln gegen unpassende Werte nach Etiketten, mit eigenen Varianten und
// Gegenproben. Die Beispiele aus Rückmeldung Nr. 33/34 stehen in rueckmeldung.test.ts. Nur erfundene Angaben.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { erkenneStufe1, ladeWoerterbuecher } from '../src/index.ts';

await ladeWoerterbuecher();
const mitStufe = (s: string) => erkenneStufe1(s).map((x) => `${x.typ}:${x.text}:${x.sicherheit}`);
const nichts = (s: string) => assert.deepEqual(mitStufe(s), [], s);
const hat = (s: string, e: string) => assert.ok(mitStufe(s).includes(e), `${s}: ${e} fehlt in ${mitStufe(s).join(' | ')}`);

test('1. Kurze Zahl mit gezähltem Hauptwort ist keine Kennung – für alle Etiketten', () => {
  for (const s of ['Telefon: 3 Leitungen belegt', 'Zimmer 4 Kisten abholen', 'Station 12 Betten frei', 'Fax: 5 Bogen', 'Kasse: 2 Rechnungen offen', 'Konto 3 Buchungen offen', 'Station 2 Kilometer entfernt', 'Probe 250 Mikroliter']) nichts(s);
});

test('1. Gegenproben: Kennung bleibt bei Etikett, Rolle, Name, Fachgebiet, Lage, Kette und langer Nummer', () => {
  hat('Station 7, Zimmer 3', 'STATION:7:sicher');
  hat('Zimmer 4 Bett 2', 'ZIMMER:4:sicher');
  hat('Zimmer 214 Herr Seefeld', 'ZIMMER:214:sicher');
  hat('Zimmer 12 Fuchs', 'ZIMMER:12:sicher');
  hat('Station 4 Intensiv', 'STATION:4:sicher');
  hat('Station 2 Ebene 3', 'STATION:2:sicher');
  hat('Zimmer 12 Einzelzimmer', 'ZIMMER:12:sicher');
  hat('Einsendung 20251231 Blutbild', 'AUFTRAGSNUMMER:20251231:sicher');
  hat('Konto 4711882 Sparkasse', 'KONTONUMMER:4711882:sicher');
  hat('Tel. 0621 383-4419 Zentrale', 'TELEFON:0621 383-4419:sicher');
  assert.ok(mitStufe('Station 3 Nord').some((x) => x.startsWith('STATION:3')));
  assert.ok(mitStufe('Station 4 Kardiologie').some((x) => x.startsWith('STATION:4')));
});

test('1. Kein Ort auf dem gezählten Wort, Postleitzahl mit Ort bleibt', () => {
  nichts('Probe 20250 Milliliter');
  nichts('Auftrag 12345 Kilogramm');
  assert.ok(mitStufe('wohnhaft 10115 Berlin').some((x) => x.startsWith('PLZ:10115:')));
});

test('2. Passwort: Satzzeichen am Ende zählen nicht, ein Wort nach ist/lautet unsicher', () => {
  for (const s of ['Passwort falsch!', 'Kennwort abgelaufen?', 'PIN gesperrt!', 'Das Passwort ist falsch.', 'Passwort ist abgelaufen', 'Das Passwort ist Nordlicht und gilt ab Montag.']) nichts(s);
  assert.deepEqual(mitStufe('Das neue Kennwort lautet Sonnenblume!'), ['PASSWORT:Sonnenblume:unsicher']);
  assert.deepEqual(mitStufe('Das Passwort war Morgenrot.'), ['PASSWORT:Morgenrot:unsicher']);
  hat('Das Passwort ist 4711', 'PASSWORT:4711:sicher');
  hat('Passwort: Tr4um!haus', 'PASSWORT:Tr4um!haus:sicher');
  hat('Passwort: geheim', 'PASSWORT:geheim:sicher');
});

test('3. Platzhalter nach allen Etiketten ergeben keinen Fund', () => {
  for (const s of ['Name: NN', 'Arzt: N.N.', 'Patient: N. N.', 'Betreuer: NN', 'Arbeitgeber: keine Angabe', 'Beruf: k. A.', 'Beruf: ohne', 'Telefon: k. A.', 'Kasse: ohne', 'Arbeitgeber: derzeit keiner', 'Telefon: zurzeit nicht']) nichts(s);
  hat('Name: Nina Neumann', 'PATIENT:Nina Neumann:sicher');
  assert.ok(mitStufe('Pat. G. H. (71)').some((x) => x.startsWith('PATIENT:G. H.')));
  assert.ok(mitStufe('Beruf: derzeit arbeitslos').some((x) => x.startsWith('BERUF:')));
});
