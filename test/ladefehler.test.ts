// Ladefehler beim ersten Versuch: nicht merken, der nächste Aufruf lädt neu. Eigene Datei = eigener Prozess.
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { test } from 'node:test';

test('Nach einem Ladefehler lädt ein erneuter Aufruf neu', async () => {
  let kaputt = true;
  let versuche = 0;
  registerHooks({
    resolve(name, kontext, weiter) {
      if (name.endsWith('fachwoerter-ema.ts')) {
        versuche++;
        if (kaputt) throw new Error('Netzfehler (simuliert)');
      }
      return weiter(name, kontext);
    },
  });
  const { erkenneStufe1, ladeWoerterbuecher, woerterbuecherGeladen } = await import('../src/index.ts');
  await assert.rejects(ladeWoerterbuecher(), /simuliert/);
  assert.equal(woerterbuecherGeladen(), false);
  assert.throws(() => erkenneStufe1('Text'), /noch nicht geladen/);
  kaputt = false;
  await ladeWoerterbuecher();
  assert.equal(woerterbuecherGeladen(), true);
  assert.equal(versuche, 2);
  await ladeWoerterbuecher();
  assert.equal(versuche, 2, 'nach Erfolg nicht noch einmal laden');
  assert.equal(erkenneStufe1('Herr Ludwig Brandstätter').length, 1);
});
