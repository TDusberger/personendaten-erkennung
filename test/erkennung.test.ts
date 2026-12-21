// Nur erfundene Personen und Angaben.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { istGueltigeIban, istGueltigeKvnr, versetze } from '../src/bausteine.ts';
import { ERSETZ_TYPEN, erkenneStufe1, ladeWoerterbuecher, schutzbereiche, type Stufe1Optionen } from '../src/index.ts';

await ladeWoerterbuecher();
const funde = (t: string, o?: Stufe1Optionen) => erkenneStufe1(t, o).map((f) => `${f.typ}:${f.text}`);

test('Brief: Personen, Daten, Nummern; Stellen passen zum Text', () => {
  const t = 'Entlassungsbrief\nPatient: Herr Ludwig Brandstätter, geb. 14.03.1958\nFallnummer: 4711882\nAufnahme am 28.04.2025 mit Pneumonie, Therapie mit Amoxicillin.\nWohnhaft: Lindenstraße 12, 68159 Mannheim\nMit freundlichen Grüßen\nDr. med. Annika Hollmann';
  const f = erkenneStufe1(t);
  for (const x of f) {
    assert.equal(t.slice(x.start, x.ende), x.text);
    assert.ok(ERSETZ_TYPEN.includes(x.typ) && x.regel && x.begruendung);
  }
  const s = funde(t);
  for (const x of ['PATIENT:Ludwig Brandstätter', 'GEBURTSDATUM:14.03.1958', 'FALLNUMMER:4711882', 'DATUM:28.04.2025', 'ADRESSE:Lindenstraße 12', 'PLZ:68159', 'ORT:Mannheim', 'ARZT:Dr. med. Annika Hollmann'])
    assert.ok(s.includes(x), `${x} fehlt in ${s.join(' | ')}`);
  assert.ok(!s.some((x) => /Pneumonie|Amoxicillin/.test(x)));
});

test('Gleiche Person, gleiche Entität', () => {
  const p = erkenneStufe1('Herr Ludwig Brandstätter kam am Montag. Herr Brandstätter klagte über Husten.').filter((f) => f.text.includes('Brandstätter'));
  assert.equal(p.length, 2);
  assert.equal(p[0].entitaet, p[1].entitaet);
});

test('Eponyme und Fachbegriffe bleiben, mit Anrede sind sie Namen', () => {
  assert.deepEqual(funde('Morbus Crohn und Parkinson-Syndrom bekannt, Einteilung nach Neer.'), []);
  assert.deepEqual(funde('Herr Crohn wurde aufgenommen.').map((x) => x.split(':')[1]), ['Crohn']);
});

test('Englische Bezeichnungen sind keine Namen, im Namenszusammenhang doch', () => {
  assert.deepEqual(funde('Projekt Patient Journey und Patient Safety'), []);
  assert.equal(schutzbereiche('Projekt Patient Journey').length, 1);
  assert.ok(funde('Patient: Journey, Peter, geb. 01.02.1960').some((x) => x.includes('Journey')));
});

test('Eigene Einrichtungen bleiben stehen', () => {
  const t = 'Verlegung aus dem Universitätsklinikum Musterstadt am 02.05.2025.';
  assert.ok(funde(t).some((x) => x.startsWith('EINRICHTUNG:')));
  assert.deepEqual(funde(t, { eigeneEinrichtungen: ['Universitätsklinikum Musterstadt'] }), ['DATUM:02.05.2025']);
});

test('Bausteine: Prüfsummen und Datumsversatz', () => {
  assert.ok(istGueltigeIban('DE89 3704 0044 0532 0130 00') && !istGueltigeIban('DE89 3704 0044 0532 0130 01'));
  assert.equal(istGueltigeKvnr('A000000000'), false);
  assert.equal(versetze('28.02.2025', 1, 2025), '01.03.2025');
});
