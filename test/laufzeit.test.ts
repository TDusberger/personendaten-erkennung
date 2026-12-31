// Version 1.5.3: nur Laufzeit. Die geänderten Stellen liefern dasselbe wie vorher, auch wiederholt und bei vielen Treffern.
// Nur erfundene Personen und Angaben.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { nameAusLokalteil, namenAusEmails } from '../src/bausteine.ts';
import { erkenneStufe1, ladeWoerterbuecher } from '../src/index.ts';

await ladeWoerterbuecher();
const funde = (s: string) => erkenneStufe1(s).map((x) => `${x.typ}:${x.text}`);

test('Krankenkassen: zwischengespeicherte Muster, Groß-/Kleinschreibung wie vorher, wiederholt gleich', () => {
  const s = 'Versichert bei der AOK Bayern, früher bei der barmer; Zusatz über die HUK-Coburg.';
  const a = funde(s);
  assert.ok(a.some((x) => x.startsWith('KRANKENKASSE:AOK')), a.join(' | '));
  assert.ok(a.includes('KRANKENKASSE:barmer'), a.join(' | '));
  for (let i = 0; i < 3; i++) assert.deepEqual(funde(s), a);
  // Neu geladene Wortlisten ändern nichts
  return ladeWoerterbuecher().then(() => assert.deepEqual(funde(s), a));
});

test('Postleitzahl mit kleingeschriebenem Ort nur in „alles klein“-Texten', () => {
  const klein = 'wir wohnen seit dem umzug in 79104 freiburg, die nachbarn sind nett und der garten ist groß, alles in ordnung soweit und gut.';
  assert.ok(funde(klein).some((x) => x.startsWith('ORT:freiburg') || x.includes('79104 freiburg')), funde(klein).join(' | '));
  const normal = 'Die Probe 79104 wurde gestern verschickt und kam heute an. Im Labor wurde sie sofort bearbeitet und befundet.';
  assert.ok(!funde(normal).some((x) => x.startsWith('ORT:')), funde(normal).join(' | '));
});

test('Titel vor vielen Personen: Titel gehört zur Stelle, nicht wenn ein anderer Fund davor überlappt', () => {
  const zeilen = Array.from({ length: 300 }, (_, i) => `Termin ${i + 1}: Frau Dr. Henrike Seefeld und Herr Prof. Konrad Ulmenhof.`).join('\n');
  const f = funde(zeilen);
  assert.equal(f.filter((x) => x.endsWith(':Dr. Henrike Seefeld')).length, 300);
  assert.equal(f.filter((x) => x.endsWith(':Prof. Konrad Ulmenhof')).length, 300);
});

test('Namen aus E-Mail-Adressen der Form „hmusterfrau@“: Wörter einmal je Text, Ergebnis wie vorher', () => {
  const s = 'Antwort an kseefeld@beispiel.de, mwinterberg@beispiel.de und tkrause@beispiel.de. Seefeld und Krause sind informiert.';
  assert.deepEqual(namenAusEmails(s), [{ vornamen: [], nachname: 'Krause', start: 61, ende: 68 }]);
  assert.deepEqual(nameAusLokalteil('tkrause', 'Frau Krause ruft an'), { vornamen: [], nachname: 'Krause' });
  assert.equal(nameAusLokalteil('tkrause', 'ohne Namen'), null);
});
