// Version 1.6.2: Das Fachlexikon (Wikidata, Wiktionary) lädt nur ladeFachlexikon(), nicht ladeWoerterbuecher(). Vorher
// liefert imFachlexikon() false, ohne Fehler; die Erkennung ist mit und ohne Fachlexikon gleich. Nur erfundene Angaben.
// Eigene Datei: node --test startet je Datei einen eigenen Vorgang, das Lexikon ist hier also anfangs nicht geladen.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { erkenneStufe1, fachlexikonGeladen, ladeFachlexikon, ladeWoerterbuecher, woerterbuecherGeladen } from '../src/index.ts';
import { imFachlexikon, W } from '../src/bausteine.ts';

const TEXT = 'Pat. Henrike Seefeld, geb. 14.03.1958. Immunhistochemie: Zytokeratin positiv, Vimentin negativ, Brachyury fokal. Dr. Ludwig Brandstätter';

test('vor dem Laden: imFachlexikon() false ohne Fehler, auch vor ladeWoerterbuecher()', async () => {
  assert.equal(fachlexikonGeladen(), false);
  assert.equal(imFachlexikon('Zytokeratin'), false);
  assert.equal(W.fachlexikon.size, 0);
  await ladeWoerterbuecher();
  assert.equal(woerterbuecherGeladen(), true);
  assert.equal(fachlexikonGeladen(), false, 'ladeWoerterbuecher() lädt das Fachlexikon nicht mehr');
  assert.equal(imFachlexikon('Brachyury'), false);
});

test('nach ladeFachlexikon(): Wörter gefunden, Erkennung unverändert', async () => {
  await ladeWoerterbuecher();
  const vorher = JSON.stringify(erkenneStufe1(TEXT));
  await Promise.all([ladeFachlexikon(), ladeFachlexikon()]);
  assert.equal(fachlexikonGeladen(), true);
  for (const w of ['Zytokeratin', 'Brachyury', 'Zytokeratine']) assert.ok(imFachlexikon(w), w);
  assert.ok(W.fachlexikon.size > 10000);
  assert.equal(JSON.stringify(erkenneStufe1(TEXT)), vorher);
});
