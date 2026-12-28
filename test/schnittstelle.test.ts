// Version 1.4.0: Sicherheitsstufe je Fund, Kontext "allgemein", Sitzung für Stücke, Tabellen aus PDF/Bild (Rückmeldung 19),
// Spalte vor Postleitzahl. Nur erfundene Personen und Angaben. ⇥ = Tabulator, ⏎ = Zeilenumbruch.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { erkenneStufe1, erstelleSitzung, ladeWoerterbuecher, SICHERHEIT_JE_REGEL, SICHERHEITEN, type Fund } from '../src/index.ts';

await ladeWoerterbuecher();
const T = (s: string) => s.replace(/⇥/g, '\t').replace(/⏎/g, '\n');
const funde = (s: string, opt = {}) => erkenneStufe1(T(s), opt).map((x) => `${x.typ}:${x.text}`);
const stufe = (s: string, text: string) => erkenneStufe1(T(s)).find((x) => x.text === text)?.sicherheit;
const enthaelt = (s: string, erwartet: string[], opt = {}) => {
  const f = funde(s, opt);
  for (const e of erwartet) assert.ok(f.includes(e), `${JSON.stringify(s)}: ${e} fehlt in ${f.join(' | ')}`);
  return f;
};
const PERSONEN = new Set(['PATIENT', 'ANGEHOERIGER', 'ARZT', 'PFLEGE', 'PERSONAL', 'PERSON']);

// Testkorpus des Anonymisierers (Nachbarordner), wenn vorhanden
const KORPUS = new URL('../../anonymisierer/testdaten/', import.meta.url);
const korpus = existsSync(KORPUS) ? readdirSync(KORPUS).filter((f) => f.endsWith('.txt')).map((f) => [f, readFileSync(new URL(f, KORPUS), 'utf8')] as const) : [];

// Beispiele quer durch die Regeln
const BEISPIELE = [
  'IBAN: DE89 3704 0044 0532 0130 00, Name: Ottokar Wiesengrund, geb. 03.04.1949',
  'Frau Wiesengrund kam. Kundin Ilka Bramsche rief an. Heute kam Sebastian. Sebastian Kleinhenz kam.',
  'Mitgliedsnummer: 88231 · Ident: PID-77-004512 · Wir fahren nach Bergen. · auf der 3a · Station 4, Zimmer 12',
  'Tel. 030 23125123, Mail a.b@example.org, Lindenallee 12, 10115 Berlin, KVNR A123456780',
  'Name⇥Station⇥Fallnummer⏎Klara Birkenfeld⇥3⇥4711882⏎4711999⏎Seefeld⏎Konrad Ulmenhof⇥5⇥4711883',
];

test('Sicherheit: jede Regel im Quelltext hat eine Stufe in der Tabelle', () => {
  const ordner = new URL('../src/stufe1/', import.meta.url);
  const quelltext = readdirSync(ordner).filter((f) => f.endsWith('.ts') && f !== 'sicherheit.ts').map((f) => readFileSync(new URL(f, ordner), 'utf8')).join('\n');
  // Regelnamen mit Bindestrich: alle Zeichenketten dieser Form, außer zwei Wörtern, die keine Regel sind
  const KEINE_REGEL = new Set(['name-email' /* nur verfolgt, nie ein Fund */, 'reha-platz' /* Wort einer Liste */]);
  const regeln = new Set([...quelltext.matchAll(/'([a-z][a-z0-9]*(?:-[a-z0-9]+)+)'/g)].map((m) => m[1]).filter((r) => !KEINE_REGEL.has(r)));
  // Regelnamen aus einem Wort
  for (const r of ['email', 'plz', 'station', 'zimmer', 'einrichtung', 'ipv4', 'ipv6', 'geburtsjahr']) {
    assert.ok(quelltext.includes(`'${r}'`), `Regel ${r} gibt es nicht mehr`);
    regeln.add(r);
  }
  for (const r of regeln) assert.ok(SICHERHEIT_JE_REGEL[r] !== undefined, `Regel ${r} hat keine Sicherheitsstufe`);
  // Unterfälle ("regel:unterfall") gehören zu einer Regel und kommen im Quelltext vor
  for (const k of Object.keys(SICHERHEIT_JE_REGEL)) {
    const [regel, unterfall] = k.split(':');
    assert.ok(regeln.has(regel), `Tabelle nennt ${regel}, die es nicht gibt`);
    if (unterfall) assert.ok(quelltext.includes(`:${unterfall}'`) || quelltext.includes(`'${k}'`), `Unterfall ${k} wird nirgends gesetzt`);
  }
  for (const v of Object.values(SICHERHEIT_JE_REGEL)) assert.ok(v === 'wie-person' || SICHERHEITEN.includes(v), v);
});

test('Sicherheit: jeder Fund hat eine Stufe, seine Regel steht in der Tabelle', () => {
  for (const t of [...BEISPIELE.map(T), ...korpus.map(([, x]) => x)]) {
    for (const f of erkenneStufe1(t)) {
      assert.ok(f.sicherheit && SICHERHEITEN.includes(f.sicherheit), `${f.regel}: ${f.sicherheit}`);
      assert.ok(SICHERHEIT_JE_REGEL[f.regel] !== undefined, `Regel ${f.regel} fehlt in der Tabelle`);
    }
  }
});

test('Sicherheit: Stufen nach der Richtschnur', () => {
  // sicher: Prüfziffer, Etikett, Spaltenkopf, Telefon, E-Mail
  assert.equal(stufe('IBAN: DE89 3704 0044 0532 0130 00', 'DE89 3704 0044 0532 0130 00'), 'sicher');
  assert.equal(stufe('Name: Ottokar Wiesengrund', 'Ottokar Wiesengrund'), 'sicher');
  assert.equal(stufe('Pflege: Jonas Brückmann', 'Jonas Brückmann'), 'sicher');
  assert.equal(stufe('Name⇥Telefon⏎Klara Birkenfeld⇥030 23125123', 'Klara Birkenfeld'), 'sicher');
  assert.equal(stufe('Tel. 030 23125123', '030 23125123'), 'sicher');
  assert.equal(stufe('Mail a.b@example.org', 'a.b@example.org'), 'sicher');
  // wahrscheinlich: Anrede + Name, Rolle + Name aus der Liste, PLZ + Ort, Straße + Hausnummer
  assert.equal(stufe('Frau Wiesengrund kam.', 'Wiesengrund'), 'wahrscheinlich');
  assert.equal(stufe('Mutter Maria Brücke', 'Maria Brücke'), 'wahrscheinlich');
  assert.equal(stufe('Lindenallee 12, 10115 Berlin', '10115'), 'wahrscheinlich');
  assert.equal(stufe('Lindenallee 12, 10115 Berlin', 'Lindenallee 12'), 'wahrscheinlich');
  // unsicher: unbekanntes Wort nach Rolle oder Vornamen, Vorname allein, mehrdeutige Gemeinde, allgemeine Nummer
  assert.equal(stufe('Kundin Ilka Bramsche rief an.', 'Ilka Bramsche'), 'unsicher');
  assert.equal(stufe('Sebastian Kleinhenz kam.', 'Sebastian Kleinhenz'), 'unsicher');
  assert.equal(stufe('Heute kam Sebastian.', 'Sebastian'), 'unsicher');
  assert.equal(stufe('Wir fahren nach Bergen.', 'Bergen'), 'unsicher');
  assert.equal(stufe('Ident: PID-77-004512', 'PID-77-004512'), 'unsicher');
  // verfolgte Namen: wie die sicherste Erwähnung derselben Person
  const f = erkenneStufe1('Name: Ottokar Wiesengrund\nWiesengrund kam später.');
  assert.equal(f.find((x) => x.regel === 'name-verfolgt')?.sicherheit, 'sicher');
});

test('Kontext allgemein: Personen ohne medizinischen Zusammenhang sind PERSON', () => {
  const opt = { kontext: 'allgemein' as const };
  const t = 'Frau Wiesengrund kam. Patientin Hasenbein. Dr. Kranich und Dr. med. Seefeld. Tochter Anna Weber. Schwester Ilse Brams. Pflege: Jonas Brückmann.';
  enthaelt(t, ['PATIENT:Wiesengrund', 'PATIENT:Hasenbein', 'ARZT:Dr. Kranich', 'ARZT:Dr. med. Seefeld', 'ANGEHOERIGER:Anna Weber', 'PFLEGE:Ilse Brams', 'PFLEGE:Jonas Brückmann']);
  enthaelt(t, ['PERSON:Wiesengrund', 'PATIENT:Hasenbein', 'PERSON:Dr. Kranich', 'ARZT:Dr. med. Seefeld', 'ANGEHOERIGER:Anna Weber', 'PERSON:Ilse Brams', 'PFLEGE:Jonas Brückmann'], opt);
  // Namensspalte: PERSON; Spalte "Patient": PATIENT
  enthaelt('Name⇥Telefon⏎Klara Birkenfeld⇥030 23125123', ['PERSON:Klara Birkenfeld'], opt);
  enthaelt('Patient⇥Telefon⏎Klara Birkenfeld⇥030 23125123', ['PATIENT:Klara Birkenfeld'], opt);
  // Mietsache
  enthaelt('Mieter Ottokar Wiesengrund, vertreten durch Herrn Konrad Ulmenhof', ['PERSON:Ottokar Wiesengrund', 'PERSON:Konrad Ulmenhof'], opt);
  // Station nur mit Etikett
  assert.ok(funde('Er liegt auf der 3a.').includes('STATION:3a'));
  assert.ok(!funde('Er liegt auf der 3a.', opt).some((x) => x.startsWith('STATION')));
  enthaelt('Station 4, Zimmer 12', ['STATION:4', 'ZIMMER:12'], opt);
  // Standard bleibt medizin
  assert.deepEqual(funde(t), funde(t, { kontext: 'medizin' }));
});

test('Kontext allgemein: dieselben Stellen, nur Personentypen ändern sich', { skip: !korpus.length && 'Testkorpus nicht gefunden' }, () => {
  for (const [datei, t] of [...korpus, ...BEISPIELE.map((b, i) => [`Beispiel ${i}`, T(b)] as const)]) {
    const m = erkenneStufe1(t), a = erkenneStufe1(t, { kontext: 'allgemein' });
    const zuA = new Map(a.map((x) => [`${x.start}-${x.ende}`, x]));
    for (const x of m) {
      const y = zuA.get(`${x.start}-${x.ende}`);
      // einzige Ausnahme: Station ohne Etikett ("auf der 3a")
      if (!y) { assert.equal(x.regel, 'station-auf', `${datei}: ${x.typ} ${x.text} fehlt`); continue; }
      if (y.typ !== x.typ) assert.ok(PERSONEN.has(x.typ) && PERSONEN.has(y.typ), `${datei}: ${x.text} ${x.typ} → ${y.typ}`);
      assert.equal(y.regel, x.regel);
    }
    assert.ok(a.every((y) => m.some((x) => x.start === y.start && x.ende === y.ende)), datei);
  }
});

/** Funde eines in Stücke geteilten Texts über eine Sitzung, Positionen auf den ganzen Text verschoben */
function inStuecken(t: string, schnitte: number[]): Fund[] {
  const s = erstelleSitzung();
  const grenzen = [0, ...schnitte, t.length];
  return grenzen.slice(0, -1).flatMap((a, i) => s.erkenne(t.slice(a, grenzen[i + 1])).map((f) => ({ ...f, start: f.start + a, ende: f.ende + a })));
}
const NUMMERN = /NUMMER|KVNR|RVNR|STEUER_ID|IBAN|TELEFON/;

test('Sitzung: Personen und Nummern aus früheren Stücken gelten in den folgenden', () => {
  const stuecke = ['Aufnahme von Herrn Ottokar Wiesengrund, Fallnummer: 4711882.\n', 'Verlauf unauffällig.\n', 'Wiesengrund wurde entlassen, Rückfragen unter 4711882.\n'];
  // ohne Sitzung kennt das letzte Stück weder Namen noch Nummer
  assert.deepEqual(funde(stuecke[2]), []);
  const s = erstelleSitzung();
  const je = stuecke.map((x) => s.erkenne(x));
  assert.deepEqual(je[2].map((f) => `${f.typ}:${f.text}:${f.start}`), ['PATIENT:Wiesengrund:0', 'FALLNUMMER:4711882:46']);
  // derselbe Entitätsschlüssel wie im ersten Stück
  assert.equal(je[2][0].entitaet, je[0].find((f) => f.typ === 'PATIENT')!.entitaet);
  assert.equal(je[2][1].entitaet, je[0].find((f) => f.typ === 'FALLNUMMER')!.entitaet);
  // eine neue Person im späteren Stück bekommt einen neuen Schlüssel
  const neu = s.erkenne('Besuch von Frau Henrike Seefeld.');
  assert.notEqual(neu[0].entitaet, je[0][0].entitaet);
});

test('Sitzung: ein Text in Stücken ergibt dieselben Personen und Nummern wie in einem Aufruf', () => {
  const brief = T(
    'Klinikum Rheinaue · Kardiologie⏎⏎Herrn Dr. med. Jochen Albrecht⏎Lindenallee 12⏎10115 Berlin⏎⏎' +
      'Patientin: Henrike Seefeld, geb. 03.04.1949, Fallnummer 4711882⏎⏎Sehr geehrter Herr Kollege Albrecht,⏎⏎' +
      'wir berichten über Frau Seefeld, die vom 12.03. bis 18.03.2025 stationär behandelt wurde. Ihre Tochter Anna Seefeld ' +
      'begleitete sie. Frau Seefeld ist unter 030 23125123 erreichbar.⏎⏎Rückfragen bitte mit der Fallnummer 4711882.⏎⏎' +
      'Mit freundlichen Grüßen⏎Dr. Elif Yıldırım⏎⏎cc: Hausärztin Dr. Petra Kranich⏎Seefeld, Henrike – Kopie an Dr. Albrecht',
  );
  const ganz = erkenneStufe1(brief).filter((f) => PERSONEN.has(f.typ) || NUMMERN.test(f.typ)).map((f) => `${f.start}-${f.ende} ${f.typ}`);
  // Schnitte an allen Zeilen- und Absatzgrenzen nach der ersten Nennung jeder Person
  const zeilen = [...brief.matchAll(/\n/g)].map((m) => m.index + 1).filter((i) => i > brief.indexOf('Sehr geehrter'));
  for (const schnitte of [...zeilen.map((z) => [z]), zeilen.filter((_, i) => i % 2 === 0), zeilen]) {
    const s = inStuecken(brief, schnitte).filter((f) => PERSONEN.has(f.typ) || NUMMERN.test(f.typ)).map((f) => `${f.start}-${f.ende} ${f.typ}`);
    assert.deepEqual(s, ganz, `Schnitte ${schnitte.join(',')}`);
  }
});

test('Sitzung: Korpus an Absatzgrenzen geteilt – keine Nummer geht verloren', { skip: !korpus.length && 'Testkorpus nicht gefunden' }, () => {
  for (const [datei, t] of korpus) {
    const absaetze = [...t.matchAll(/\n\n/g)].map((m) => m.index + 2);
    if (!absaetze.length) continue;
    const ganz = new Set(erkenneStufe1(t).filter((f) => NUMMERN.test(f.typ)).map((f) => `${f.start}-${f.ende} ${f.typ}`));
    const s = new Set(inStuecken(t, absaetze).filter((f) => NUMMERN.test(f.typ)).map((f) => `${f.start}-${f.ende} ${f.typ}`));
    assert.deepEqual([...s].sort(), [...ganz].sort(), datei);
  }
});

test('4a: unter einem Tabellenkopf geht die Spalte vor der Postleitzahl', () => {
  for (const t of ['Personalnummer⇥Name⏎77123⇥Konrad Ulmenhof', 'Personalnummer;Name⏎77123;Konrad Ulmenhof', 'Personalnummer,Name,Station⏎77123,Konrad Ulmenhof,4', 'Personalnummer   Name⏎77123            Konrad Ulmenhof']) {
    const f = enthaelt(t, ['PERSONALNUMMER:77123', 'PATIENT:Konrad Ulmenhof']);
    assert.ok(!f.some((x) => /^(?:PLZ|ORT):/.test(x)), `${t}: ${f.join(' | ')}`);
  }
  // Spalte PLZ bleibt Postleitzahl, Ort-Spalte Ort
  enthaelt('PLZ⇥Ort⇥Name⏎10115⇥Berlin⇥Konrad Ulmenhof', ['PLZ:10115', 'ORT:Berlin', 'PATIENT:Konrad Ulmenhof']);
  // ohne Tabelle wie bisher
  enthaelt('Anschrift: Lindenallee 12, 10115 Berlin', ['PLZ:10115', 'ORT:Berlin']);
});

test('19: Tabelle aus PDF/Bild, eine Zeile mit nur einem Wert ohne Tabulatoren', () => {
  const kopf = 'Name⇥Station⇥Zimmer⇥Fallnummer⏎Klara Birkenfeld⇥3⇥12⇥4711882⏎';
  const fuss = '⏎Konrad Ulmenhof⇥5⇥14⇥4711883';
  const zeile = (w: string) => erkenneStufe1(T(kopf + w + fuss)).find((f) => f.text === w);
  // genau eine passende Spalte: deren Typ; sonst allgemeine Nummer – beides unsicher
  assert.equal(zeile('4711999')?.typ, 'FALLNUMMER');
  assert.equal(zeile('4711999')?.sicherheit, 'unsicher');
  assert.equal(zeile('4711999')?.regel, 'tabelle-wert');
  assert.equal(zeile('17')?.typ, 'VORGANGSNUMMER'); // passt zu Station und Zimmer
  assert.equal(zeile('4C')?.typ, 'STATION');
  assert.equal(zeile('532013999')?.typ, 'FALLNUMMER');
  assert.equal(zeile('030 23125999')?.typ, 'TELEFON'); // erkennt die Telefonregel ohnehin
  // Namen: PATIENT wie in den übrigen Zeilen, auch unbekannte Vornamen und Nachnamen, die Orte sind
  for (const n of ['Ottokar Wiesengrund', 'Petra Schmidt', 'Mathilde Hasenbein', 'Hasenbein, Mathilde', 'Seefeld']) {
    assert.equal(zeile(n)?.typ, 'PATIENT', n);
  }
  // Geburtsdatum mit passender Spalte
  const g = erkenneStufe1(T('Name⇥Geburtsdatum⇥Fallnummer⏎Klara Birkenfeld⇥01.02.1950⇥4711882⏎02.11.1971⏎Konrad Ulmenhof⇥03.04.1949⇥4711883'));
  assert.equal(g.find((f) => f.text === '02.11.1971')?.typ, 'GEBURTSDATUM');
  // Wörter, die kein Name sind, bleiben stehen; danach läuft die Tabelle weiter
  for (const w of ['Visite', 'Kardiologie', 'entfällt']) {
    const f = funde(kopf + w + fuss);
    assert.ok(!f.some((x) => x.includes(w)), `${w}: ${f.join(' | ')}`);
    assert.ok(f.includes('FALLNUMMER:4711883'), f.join(' | '));
  }
  // in einer Tab-Zeile (mit Tabulatoren) gilt die Spalte, nicht die Vermutung
  assert.equal(erkenneStufe1(T(kopf + '⇥⇥⇥4711999' + fuss)).find((f) => f.text === '4711999')?.sicherheit, 'sicher');
});

test('README: jede Regel steht in der Zeile ihrer Sicherheitsstufe', () => {
  const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');
  const zeile = (anfang: string) => readme.split('\n').find((z) => z.startsWith(anfang)) ?? '';
  const zeilen = { sicher: zeile('| `sicher` |'), wahrscheinlich: zeile('| `wahrscheinlich` |'), unsicher: zeile('| `unsicher` |'), 'wie-person': zeile('| wie die Person |') };
  for (const [regel, s] of Object.entries(SICHERHEIT_JE_REGEL)) {
    for (const [stufe, z] of Object.entries(zeilen)) {
      assert.equal(z.includes(`\`${regel}\``), stufe === s, `README: ${regel} gehört zu ${s}${stufe !== s ? `, steht bei ${stufe}` : ''}`);
    }
  }
});
