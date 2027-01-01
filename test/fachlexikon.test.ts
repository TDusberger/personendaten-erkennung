// Version 1.6.0: medizinisch-biologische Fachwörter aus Wikidata und Wiktionary, Marker-Kürzel. Die Listen wirken nur auf
// die Verdachtsstellen; die Erkennung bleibt unverändert, und Namen haben Vorrang. Nur erfundene Personen und Angaben.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { erkenneStufe1, ladeFachlexikon, ladeWoerterbuecher } from '../src/index.ts';
import { imFachlexikon, istMarkerKuerzel, W } from '../src/bausteine.ts';
import { normal } from '../src/stufe1/werkzeuge.ts';

await Promise.all([ladeWoerterbuecher(), ladeFachlexikon()]); // das Fachlexikon seit 1.6.2 eigens
const personen = (s: string) => erkenneStufe1(s.replace(/⏎/g, '\n')).filter((f) => /^(?:PERSON|PATIENT|ARZT|PFLEGE|PERSONAL|ANGEHOERIGER)$/.test(f.typ)).map((f) => f.text);

test('Fachwörter aus Pathologie und Labor stehen im Fachlexikon (auch gebeugt)', () => {
  for (const w of ['Zytokeratin', 'Brachyury', 'Vimentin', 'Synaptophysin', 'Granulozyten', 'Zytokeratine', 'Calretinin', 'Chromogranin', 'Mesothel', 'Klebsiella', 'Leukozyten']) {
    assert.ok(imFachlexikon(w) || W.fachwoerter.has(normal(w)), `${w} fehlt`);
  }
});

test('Marker-Kürzel: mit Ziffer oder Trennzeichen; reine kurze Buchstabenkürzel nicht (können Initialen sein)', () => {
  for (const w of ['Ki-67', 'Ki67', 'KI 67', 'CK20', 'CK5/6', 'TTF-1', 'S100', 'CD20', 'CD3', 'PAX8', 'GATA3', 'HER2', 'PD-L1', 'MLH1', 'MSH2', 'BRCA1/2', 'ROS1', 'PRAME']) {
    assert.ok(istMarkerKuerzel(w), `${w} fehlt`);
  }
  for (const w of ['ALK', 'ER', 'PR', 'POLE', 'AK', 'HM', 'Kern', 'Ki', 'CD', 'XY12']) assert.ok(!istMarkerKuerzel(w), `${w} gilt fälschlich als Marker`);
});

// „Frau Herz“ ersetzt die Erkennung nicht (wie bisher, „Herz“ ist ein medizinisches Wort); dafür meldet die Anwendung die
// Stelle gelb – das prüft der Anonymisierer (scripts/teste-verdacht.ts). Hier: Die Wörter stehen nicht im Fachlexikon, und
// die Erkennung findet weiter, was sie bisher fand.
test('Vorrang der Namen: Wörter aus den Namenslisten stehen nicht im Fachlexikon', () => {
  for (const w of ['Herz', 'Wolf', 'Kern', 'Brand', 'Fuchs', 'Fink', 'Hahn', 'Krebs']) assert.ok(!imFachlexikon(w), `${w} steht im Fachlexikon`);
  assert.ok(personen('Dr. Wolf untersuchte den Patienten.').some((p) => /Wolf/.test(p)));
  assert.ok(personen('Name: Kern⏎Diagnose: Asthma').some((p) => /Kern/.test(p)));
  assert.ok(personen('Patient: Brand, Thomas').some((p) => /Brand/.test(p)));
});

test('Kein Vor- oder Familienname aus den Namenslisten im Fachlexikon', () => {
  const doppelt = [...W.fachlexikon].filter((w) => W.vornamen.has(w) || W.nachnamen.has(w) || W.vornamenMehrdeutig.has(w) || W.nachnamenMehrdeutig.has(w));
  assert.deepEqual(doppelt, []);
});

test('Lizenz: Wiktionary-Liste trägt CC BY-SA 4.0 im Kopf, Wikidata-Liste CC0', () => {
  const wikt = readFileSync(new URL('../src/woerterbuecher/fachwoerter-wiktionary.ts', import.meta.url), 'utf8');
  const wd = readFileSync(new URL('../src/woerterbuecher/fachwoerter-wikidata.ts', import.meta.url), 'utf8');
  assert.match(wikt.slice(0, 800), /CC BY-SA 4\.0/);
  assert.match(wd.slice(0, 800), /CC0/);
});
