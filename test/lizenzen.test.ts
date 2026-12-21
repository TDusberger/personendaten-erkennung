import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { lizenzenText } from '../scripts/schreibe-lizenzen.ts';
import { QUELLEN } from '../src/quellen.ts';

const wurzel = join(import.meta.dirname, '..');
const listen = join(wurzel, 'src', 'woerterbuecher');

test('LIZENZEN.md ist aktuell (sonst: npm run lizenzen:schreiben)', () => {
  assert.equal(readFileSync(join(wurzel, 'LIZENZEN.md'), 'utf8').replace(/\r\n/g, '\n'), lizenzenText());
});

test('Jede Wortliste hat eine Quelle, jede genannte Datei gibt es', () => {
  const genannt = new Set(QUELLEN.flatMap((q) => q.dateien));
  assert.deepEqual(readdirSync(listen).filter((d) => d !== 'hilfen.ts' && !genannt.has(d)), []);
  for (const d of genannt) assert.ok(existsSync(join(listen, d)), d);
  for (const q of QUELLEN) if (q.lizenztext) assert.ok(existsSync(join(wurzel, 'lizenztexte', q.lizenztext)), q.lizenztext);
});

test('Lizenz steht in den Dateien selbst', () => {
  const kopf = (d: string) => readFileSync(join(listen, d), 'utf8').slice(0, 1500);
  for (const d of readdirSync(listen).filter((x) => x.startsWith('fachwoerter-openthesaurus'))) assert.match(kopf(d), /LGPL 2\.1[\s\S]*CC BY-SA 4\.0/);
  for (const d of readdirSync(listen).filter((x) => x.startsWith('fachwoerter-bfarm'))) assert.match(kopf(d), /keine Klassifikation; die Klassifikationen selbst werden nicht verändert oder weitergegeben/);
  assert.match(kopf('haeufige-woerter.ts'), /CC BY-SA 4\.0/);
  assert.match(kopf('englisch.ts'), /Copyright 2000-2018 by Kevin Atkinson/);
});
