// Vor dem Laden: klarer Abbruch statt schwächerer Erkennung. Eigene Datei = eigener Prozess, damit nichts geladen ist.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { siehtWieSachwortAus, W } from '../src/bausteine.ts';
import { erkenneStufe1, erkenneStufe1Detail, ladeWoerterbuecher, schutzbereiche, woerterbuecherGeladen } from '../src/index.ts';

const FEHLT = /Wörterbücher noch nicht geladen/;

test('Aufruf vor dem Laden bricht ab, auch bei leerem Text; danach synchron', async () => {
  assert.equal(woerterbuecherGeladen(), false);
  for (const t of ['', 'Herr Ludwig Brandstätter']) {
    assert.throws(() => erkenneStufe1(t), FEHLT);
    assert.throws(() => erkenneStufe1Detail(t), FEHLT);
    assert.throws(() => schutzbereiche(t), FEHLT);
  }
  for (const n of ['haeufig', 'fachwoerter', 'arzneimittel', 'eponymeKatalog', 'englisch', 'namensbremse', 'berufeWikidata'] as const) assert.throws(() => W[n], FEHLT, n);
  assert.throws(() => siehtWieSachwortAus('Brandstätter'), FEHLT);

  await Promise.all([ladeWoerterbuecher(), ladeWoerterbuecher()]);
  assert.equal(woerterbuecherGeladen(), true);
  assert.ok(W.fachwoerter.size > 120_000 && W.arzneimittel.size > 13_000 && W.haeufig.size > 17_000 && W.englisch.size > 60_000 && W.namensbremse.size > 7_000 && W.berufeWikidata.size > 5_000 && W.eponymeKatalog.size > 500);
  assert.equal(erkenneStufe1('Herr Ludwig Brandstätter')[0].typ, 'PATIENT');
});

test('Die großen Listen hängen an keinem statischen Import (sonst wächst die Erstladung)', () => {
  const src = join(import.meta.dirname, '..', 'src');
  const statisch = new Set<string>();
  const lauf = (datei: string) => {
    if (statisch.has(datei)) return;
    statisch.add(datei);
    for (const m of readFileSync(datei, 'utf8').matchAll(/^(?:import|export)\s(?:[^;']*?\sfrom\s)?'(\.[^']+)'/gm)) lauf(join(dirname(datei), m[1]));
  };
  lauf(join(src, 'index.ts'));
  lauf(join(src, 'bausteine.ts'));
  assert.ok([...statisch].some((d) => d.endsWith('gemeinden.ts')), 'Suche findet Importe');
  assert.deepEqual([...statisch].filter((d) => /fachwoerter|arzneimittel|englisch\.ts|namensbremse|berufe-wikidata|haeufige-woerter|-ersatz|geschlecht|quellen/.test(d)), []);
});
