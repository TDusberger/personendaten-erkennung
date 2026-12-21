// Abrechnungsziffern bleiben stehen; Kennnummern, Jahre und Orte daneben werden weiter erkannt. Alles erfunden.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ABRECHNUNGSZIFFER, erkenneStufe1, ladeWoerterbuecher, schutzbereiche } from '../src/index.ts';

await ladeWoerterbuecher();
const ziffern = (t: string) => schutzbereiche(t).filter((s) => s.grund === ABRECHNUNGSZIFFER).map((s) => t.slice(s.start, s.ende)).join(' | ');
const funde = (t: string) => erkenneStufe1(t).map((f) => `${f.typ}:${f.text}`);

const ZEILEN = [
  ['12.03.2025', '1', 'Beratung', '2,3', '10,72 €'],
  ['12.03.2025', '750', 'Auflichtmikroskopie', '1,8', '12,59 €'],
  ['14.03.2025', '2404', 'Exzision einer Geschwulst', '2,3', '74,27 €'],
  ['14.03.2025', '2006', 'Behandlung einer Wunde', '2,3', '8,45 €'],
];
const KOPF = ['Datum', 'GOÄ-Nr.', 'Leistung', 'Faktor', 'Betrag'];
const spalten = (z: string[]) => z.map((f, i) => f.padEnd([12, 9, 32, 8, 8][i])).join('').trimEnd();

test('GOÄ-Tabelle in jeder Form: nur die Daten sind Funde', () => {
  const alle = '1 | 750 | 2404 | 2006';
  const formen: Record<string, string> = {
    Tabulatoren: [KOPF, ...ZEILEN].map((z) => z.join('\t')).join('\n'),
    Striche: [KOPF, ...ZEILEN].map((z) => `| ${z.join(' | ')} |`).join('\n'),
    Spalten: [KOPF, ...ZEILEN].map(spalten).join('\n'),
    'ein Leerzeichen': [KOPF, ...ZEILEN].map((z) => z.join(' ')).join('\r\n'),
    'ohne Kopf': ZEILEN.map(spalten).join('\n'),
    'je Zelle eine Zeile': [KOPF, ...ZEILEN].flat().join('\n'),
  };
  for (const [name, t] of Object.entries(formen)) {
    assert.equal(ziffern(t), alle, name);
    assert.deepEqual(funde(t), ZEILEN.map((z) => `DATUM:${z[0]}`), name);
  }
});

test('Ziffer in der ersten Spalte ist kein Jahr der Zeittafel', () => {
  for (const kopf of ['GOÄ', 'GOZ', 'Ziffer', 'Nr.', 'Leistungsziffer']) {
    const t = `${kopf}\tLeistung\tFaktor\tBetrag\n2006\tBehandlung einer Wunde\t2,3\t8,45 €`;
    assert.deepEqual([ziffern(t), funde(t)], ['2006', []], kopf);
  }
});

test('Fließtext mit Gebührenordnung', () => {
  for (const [t, soll] of [
    ['Abgerechnet nach GOÄ 2404 am Bein.', '2404'],
    ['Abgerechnet: GOÄ-Nrn. 2003 bis 2006.', '2003 bis 2006'],
    ['Nach GOÄ-Nr. 1, 5 und 2006 (2,3-fach).', '1, 5 und 2006'],
    ['Nach GOÄ-Nr. 2404, ferner Nr. 2006 analog.', '2404 | 2006'],
    ['Angesetzt wurde Nr. 2404 GOÄ.', '2404'],
    ['Steigerung nach GOÄ begründet, Ziffer 2006 entfällt.', '2006'],
    ['Abrechnung GOP 03040 Zusatzpauschale und EBM 11302X.', '03040 | 11302X'],
    ['GOP 03000 03040 32001 angesetzt.', '03000 03040 32001'],
    ['Gebührenordnungsposition 03230: Gespräch', '03230'],
  ]) assert.deepEqual([ziffern(t), funde(t)], [soll, []], t);
});

test('EBM-Tabelle: fünfstellige Ziffern sind weder Postleitzahl noch Kennnummer', () => {
  const t = 'Datum\tGOP\tLeistung\tAnzahl\n03.02.2025\t03000, 03040\tVersichertenpauschale\t1\n03.02.2025\t32001\tLaborgrundgebühr\t1\n04.02.2025\t11302X\tZuschlag\t1';
  assert.equal(ziffern(t), '03000, 03040 | 32001 | 11302X');
  assert.deepEqual(funde(t), ['DATUM:03.02.2025', 'DATUM:03.02.2025', 'DATUM:04.02.2025']);
});

test('Grenze: Kennnummern, Jahre und Orte in derselben Rechnung werden weiter ersetzt', () => {
  const t = [
    'Rechnung Nr. 24047', 'Patienten-Nr.: 2404', 'Fallnummer: 10447', 'Versichertennummer: M123456789',
    '03046 Cottbus', 'Diabetes seit 2006, abgerechnet nach GOÄ 2404.', '',
    'Datum\tGOÄ-Nr.\tLeistung\tFaktor\tBetrag', '14.03.2025\t2404\tExzision\t2,3\t74,27 €',
  ].join('\n');
  const f = funde(t);
  for (const x of ['AUFTRAGSNUMMER:24047', 'PATIENTENNUMMER:2404', 'FALLNUMMER:10447', 'KVNR:M123456789', 'PLZ:03046', 'ORT:Cottbus', 'DATUM:2006', 'DATUM:14.03.2025']) assert.ok(f.includes(x), `${x} fehlt in ${f.join(' | ')}`);
  assert.equal(f.length, 8, f.join(' | '));
});

test('Grenze: ohne Rechnungszusammenhang ist keine Zahl geschützt', () => {
  for (const t of [
    'Rückfragen unter Nr. 2404.', 'Ziffer 2404 des Vertrags', 'Nach GOÄ 1 behandelt, Rechnung Nr. 4711 folgt.', 'Nach GOÄ 1 behandelt, Patient Nr. 4711 informiert.',
    '01.04.2025  4711  Miete April  800,00 €', 'Nr.\tPatient\tLeistung\n4711\tBrandstätter\tBeratung', 'Nr.\tDatum\tBetrag\n4711\t01.04.2025\t80,00 €',
    '14.03.2025  4711  Rechnung vom Vormonat  1,0  80,00 €', 'GOÄ 2025-10447', 'GOÄ 10447', 'EBM 1234567', 'Abrechnung nach EBM\n68161 Mannheim', 'Fall 4711, abgerechnet nach GOÄ.',
  ]) assert.ok(!/\d{4}/.test(ziffern(t)), `${t} → ${ziffern(t)}`);
});
