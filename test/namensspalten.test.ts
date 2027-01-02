// Version 1.6.3: weitere Namensspalten (Anonymitäts-Check Nr. 35). Nur erfundene Personen und Angaben.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { erkenneStufe1, ladeWoerterbuecher } from '../src/index.ts';

await ladeWoerterbuecher();
const PERSON = /^(?:PERSON|PATIENT|ARZT|PFLEGE|PERSONAL|ANGEHOERIGER)$/;
const personen = (t: string, kontext: 'medizin' | 'allgemein') =>
  erkenneStufe1(t, { kontext }).filter((f) => PERSON.test(f.typ)).map((f) => `${f.typ}${f.sicherheit === 'unsicher' ? '?' : ''}:${f.text}`);

/** Überschrift → Typ im Kontext medizin und allgemein */
const SPALTEN: [string, string, string][] = [
  ['Bewohner', 'PATIENT', 'PERSON'], ['Bewohnerin', 'PATIENT', 'PERSON'], ['Bewohner/in', 'PATIENT', 'PERSON'],
  ['Klient', 'PATIENT', 'PERSON'], ['Klientin', 'PATIENT', 'PERSON'], ['Betreute', 'PATIENT', 'PERSON'], ['Betreuter', 'PATIENT', 'PERSON'],
  ['Mitarbeiter', 'PERSONAL', 'PERSONAL'], ['Mitarbeiterin', 'PERSONAL', 'PERSONAL'],
  ['Kunde', 'PERSON', 'PERSON'], ['Kundin', 'PERSON', 'PERSON'], ['Kunde/Kundin', 'PERSON', 'PERSON'],
  ['Teilnehmer', 'PERSON', 'PERSON'], ['Teilnehmerin', 'PERSON', 'PERSON'], ['Mieter', 'PERSON', 'PERSON'], ['Mieterin', 'PERSON', 'PERSON'],
  ['Schüler', 'PERSON', 'PERSON'], ['Schülerin', 'PERSON', 'PERSON'], ['Person', 'PERSON', 'PERSON'],
  // schon vorher Namensspalte
  ['Versicherte', 'PATIENT', 'PERSON'], ['Versicherter', 'PATIENT', 'PERSON'],
];
const tabellen = (kopf: string) => ({
  Tab: `${kopf}\tFlur\tBett\tAktenzeichen\nKlara Birkenfeld\t3\t12\t4711882\nOttokar Wiesengrund\t4\t17\t4711777`,
  Semikolon: `${kopf};Flur;Bett;Aktenzeichen\nKlara Birkenfeld;3;12;4711882\nOttokar Wiesengrund;4;17;4711777`,
  CSV: `"${kopf}","Flur","Bett","Aktenzeichen"\n"Klara Birkenfeld","3","12","4711882"\n"Ottokar Wiesengrund","4","17","4711777"`,
});

test('Nr. 35: weitere Namensspalten in Tab, Semikolon und CSV, beide Namen sicher', () => {
  for (const [kopf, med, allg] of SPALTEN) for (const [art, t] of Object.entries(tabellen(kopf))) {
    assert.deepEqual(personen(t, 'medizin'), [`${med}:Klara Birkenfeld`, `${med}:Ottokar Wiesengrund`], `${kopf} (${art}, medizin)`);
    assert.deepEqual(personen(t, 'allgemein'), [`${allg}:Klara Birkenfeld`, `${allg}:Ottokar Wiesengrund`], `${kopf} (${art}, allgemein)`);
  }
});

test('Nr. 35: dieselben Wörter als Etikett mit Doppelpunkt', () => {
  for (const [kopf] of SPALTEN) for (const kontext of ['medizin', 'allgemein'] as const) {
    const p = personen(`${kopf}: Ottokar Wiesengrund\nFlur: 4`, kontext);
    assert.deepEqual(p.map((x) => x.replace(/^\w+:/, '')), ['Ottokar Wiesengrund'], `${kopf}: (${kontext}) ${p.join(' | ')}`);
  }
});

test('Nr. 35: Nummern und übrige Spalten wie bisher, Kopf keine Person', () => {
  const f = erkenneStufe1(tabellen('Bewohner').Tab).map((x) => `${x.typ}:${x.text}`);
  assert.ok(f.includes('VORGANGSNUMMER:4711882') && f.includes('VORGANGSNUMMER:4711777'), f.join(' | '));
  assert.ok(!f.some((x) => /Bewohner|Flur|Aktenzeichen/.test(x)), f.join(' | '));
});

test('Nr. 35: Gegenproben – Wörter im Satz, Platzhalter und Nicht-Namen bleiben ohne Personenfund', () => {
  for (const t of [
    'Der Bewohner wurde heute mobilisiert.',
    'Jede Person erhält einen Ausweis.',
    'Kunde⇥Flur⏎unbekannt⇥3⏎siehe oben⇥4'.replace(/⇥/g, '\t').replace(/⏎/g, '\n'),
    'Teilnehmer: keine',
    'Person: siehe Anlage',
    'Mitarbeiter: 12',
  ]) assert.deepEqual(personen(t, 'medizin'), [], t);
});
