// Version 1.2.0: Etikettenzeilen, E-Mail-Namen, Großbuchstaben, gesperrte Schrift, Bildungseinrichtungen, Formularfelder.
// Nur erfundene Personen und Angaben.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { erkenneStufe1, erkenneStufe1Detail, ladeWoerterbuecher, schutzbereiche, zusammenziehen } from '../src/index.ts';
import { nameAusLokalteil } from '../src/bausteine.ts';

await ladeWoerterbuecher();
const funde = (t: string) => {
  const f = erkenneStufe1(t);
  for (const x of f) assert.equal(t.slice(x.start, x.ende), x.text, 'Position passt zum übergebenen Text');
  return f.map((x) => `${x.typ}:${x.text}`);
};
const personen = (t: string) => funde(t).filter((x) => /^(PERSON|PATIENT|ARZT|PFLEGE|PERSONAL|ANGEHOERIGER):/.test(x)).map((x) => x.replace(/^\w+:/, ''));

test('Etikett und Armband: Nachname vor oder nach dem Vornamen, Nummer dahinter', () => {
  for (const [t, name] of [
    ['Brandstätter Ludwig 4711882', 'Brandstätter Ludwig'],
    ['Brandstätter, Ludwig 4711882', 'Brandstätter, Ludwig'],
    ['Ludwig Brandstätter 4711882', 'Ludwig Brandstätter'],
    ['Brandstätter Ludwig *14.03.1958', 'Brandstätter Ludwig'],
    ['Brandstätter, Ludwig, geb. 14.03.1958, m', 'Brandstätter, Ludwig'],
    ['BRANDSTÄTTER LUDWIG 14.03.1958', 'BRANDSTÄTTER LUDWIG'],
    ['4711882 Brandstätter Ludwig', 'Brandstätter Ludwig'],
    ['Brandstätter Ludwig Martin 4711882', 'Brandstätter Ludwig Martin'],
    ['Musterfrau Henrike 4711882', 'Musterfrau Henrike'],
    ['Koch Anna 4711882', 'Koch Anna'],
    ['Station\t3\nBrandstätter Ludwig\t4711882', 'Brandstätter Ludwig'],
  ]) assert.deepEqual(personen(t), [name], t);
  for (const t of ['Brandstätter Ludwig 4711882', 'Brandstätter, Ludwig 14.03.1958 4711882', 'BRANDSTÄTTER LUDWIG *14.03.1958 m 4711882', 'Brandstätter, Ludwig, geb. 14.03.1958, 4711882'])
    assert.ok(funde(t).includes('PATIENTENNUMMER:4711882'), t);
  assert.deepEqual(personen('Heute kam Brandstätter Ludwig zur Kontrolle.'), ['Brandstätter Ludwig']);
});

test('Bekanntes Sachwort neben dem Vornamen gehört nicht zum Namen', () => {
  for (const t of ['Visite Ludwig 4711882', 'Abschlussgespräch Ludwig geführt.', 'Diabetes Ludwig 4711882', 'Mobilisation Ludwig', 'Station Ludwig', 'Patient Ludwig'])
    assert.deepEqual(personen(t), ['Ludwig'], t);
});

test('Name aus der E-Mail-Adresse gilt im ganzen Text', () => {
  const t = 'Kontakt: henrike.musterfrau@example.org\nMusterfrau hat zugesagt. Rückruf an Henrike.';
  const f = erkenneStufe1(t).filter((x) => x.typ === 'PERSON');
  assert.deepEqual(f.map((x) => x.text), ['Musterfrau', 'Henrike']);
  assert.equal(f[0].entitaet, f[1].entitaet);
  assert.deepEqual(personen('p-mueller@example.org\nLaut Müller und Mueller'), ['Müller', 'Mueller']);
  assert.deepEqual(personen('hmueller@example.org\nLaut Müller ja'), ['Müller']);
  assert.equal(nameAusLokalteil('hmueller', 'kein Name'), null);
  for (const l of ['info', 'praxis.mueller', 'kontakt.station3', 'sekretariat', 'team.anna', 'no-reply', 'befund.labor', 'qrst.xyzw']) assert.equal(nameAusLokalteil(l, 'Müller'), null, l);
  assert.deepEqual(nameAusLokalteil('anna-lena.mueller-weber2'), { vornamen: ['Anna-Lena'], nachname: 'Mueller-Weber' });
});

test('Großbuchstaben und Name über zwei Zeilen', () => {
  assert.deepEqual(personen('HENRIKE MUSTERFRAU\nPflegefachfrau'), ['HENRIKE MUSTERFRAU']);
  assert.deepEqual(personen('Name: HENRIKE MUSTERFRAU'), ['HENRIKE MUSTERFRAU']);
  assert.deepEqual(personen('Frau MUSTERFRAU kam'), ['MUSTERFRAU']);
  const f = erkenneStufe1('LEBENSLAUF\n\nHENRIKE\nMUSTERFRAU\nLindenstraße 4');
  assert.deepEqual(f.filter((x) => x.typ === 'PERSON').map((x) => x.text), ['HENRIKE', 'MUSTERFRAU']);
  assert.equal(f[0].entitaet, f[1].entitaet);
  for (const t of ['BEFUND\nDIAGNOSE', 'Lebenslauf\nBerlin', 'ANNA KLINIK', 'KONTROLLE IN ZWEI WOCHEN']) assert.deepEqual(personen(t), [], t);
});

test('Zusammenziehen: Rückabbildung, Unicode, mehrere Sperrungen, gemischter Text', () => {
  const t = 'Vorab M ü l l e r - G r o ß, dann J a n   S t r a u ß';
  const z = zusammenziehen(t);
  assert.equal(z.text, 'Vorab Müller-Groß, dann Jan Strauß');
  assert.equal(z.zuOriginal(0), 0);
  assert.equal(z.zuOriginal(z.text.length), t.length);
  for (const [w, o] of [['Müller-Groß', 'M ü l l e r - G r o ß'], ['Jan', 'J a n'], ['Strauß', 'S t r a u ß'], ['dann', 'dann']]) {
    const s = z.text.indexOf(w);
    assert.equal(t.slice(z.zuOriginal(s), z.zuOriginal(s + w.length)), o);
  }
  // Anfang und Ende des Textes, zerlegte Umlaute, geschützte Leerzeichen
  for (const [g, w] of [['H e n r i k e', 'Henrike'], ['\nH e n r i k e\n', '\nHenrike\n'], ['M u\u0308 l l e r', 'Mu\u0308ller'], ['H\u00a0e\u00a0n\u00a0r\u00a0i\u00a0k\u00a0e', 'Henrike'], ['H e n r i k e M u s t e r', 'Henrike Muster']]) {
    const x = zusammenziehen(g);
    assert.equal(x.text, w);
    assert.equal(x.zuOriginal(x.text.length), g.length);
  }
});

test('Ohne Sperrung bleibt der Text unverändert', () => {
  for (const t of ['', 'Herr Ludwig Brandstätter', 'A B C D', 'T N M', 'x x x x', 'm w d', 'pT2 p N 0', 'Typ A B', 'a) b) c)', 'H\te\tn\tr\ti\tk\te']) {
    const z = zusammenziehen(t);
    assert.equal(z.text, t);
    assert.deepEqual([z.zuOriginal(0), z.zuOriginal(t.length)], [0, t.length]);
  }
});

test('Gesperrte Namen: Fund deckt die ganze Sperrung, Positionen im übergebenen Text', () => {
  assert.deepEqual(personen('H e n r i k e   M u s t e r f r a u, geb. 01.02.1990'), ['H e n r i k e   M u s t e r f r a u']);
  assert.deepEqual(personen('H E N R I K E   M U S T E R F R A U'), ['H E N R I K E   M U S T E R F R A U']);
  assert.deepEqual(personen('Frau M u s t e r f r a u kam'), ['M u s t e r f r a u']);
  const t = 'Frau H e n r i k e   M u s t e r f r a u\nFrau Musterfrau kam am 02.05.2025.';
  const { funde: f, schutz } = erkenneStufe1Detail(t);
  assert.deepEqual(f.map((x) => x.text), ['H e n r i k e   M u s t e r f r a u', 'Musterfrau', '02.05.2025']);
  assert.equal(f[0].entitaet, f[1].entitaet);
  assert.ok([...schutz, ...schutzbereiche(t)].every((s) => s.start >= 0 && s.ende <= t.length));
  const s = schutzbereiche('H e n r i k e hat M o r b u s   C r o h n').find((x) => /C r o h n$/.test('H e n r i k e hat M o r b u s   C r o h n'.slice(x.start, x.ende)));
  assert.ok(s, 'Schutzbereich in gesperrter Schrift');
});

test('Bildungseinrichtungen mit Eigennamen; Institute und Schulungen bleiben', () => {
  for (const n of ['Philipps-Universität (Marburg)', 'Elisabethschule', 'Institut Rosenhain', 'Ruprecht-Karls-Universität', 'Goethe-Gymnasium', 'Universität Heidelberg', 'Akademie für Gesundheitsberufe Rosenhain'])
    assert.deepEqual(funde(`Abschluss: ${n}\n2008`).filter((x) => x.startsWith('EINRICHTUNG')), [`EINRICHTUNG:${n}`], n);
  for (const t of ['Institut für Pathologie', 'Institut für Klinische Chemie', 'Institut für Radiologie', 'Teilnahme an der Rückenschule', 'Diabetesschulung', 'Akademie für Pflege, Modul Wunde', 'Robert-Koch-Institut', 'an der Universität', 'MRT-Institut'])
    assert.deepEqual(funde(t), [], t);
});

test('Schulen und Institute mit Zusatz: die ganze Einrichtung, nicht nur der Anfang', () => {
  for (const [t, ganz] of [
    ['Besuch: CT und MRT Institut Dr. Mustermann & Partner GmbH', 'MRT Institut Dr. Mustermann & Partner GmbH'],
    ['Radiologisches Institut Dr. Beispiel & Kollegen'], ['Institut Prof. Muster GmbH & Co. KG'], ['Röntgeninstitut Dr. Name, Stadt', 'Röntgeninstitut Dr. Name'],
    ['Institut Dr. Brandstätter MVZ GmbH'], ['MVZ Institut Dr. Brandstätter GmbH'], ['Institut Brandstätter Praxisgemeinschaft'], ['Institut Dr. Brandstätter & Dr. Hollmann'],
    ['Institut Prof. Dr. rer. nat. K. von Berg GbR'], ['Zentrum für Radiologie am Institut Rosenhain GmbH'], ['Universität Heidelberg Klinikum'], ['Universitätsklinikum Mannheim GmbH'],
    ['Akademie Brandstätter gGmbH'], ['Akademie für Gesundheit Brandstätter GmbH'], ['Fahrschule Brandstätter GmbH & Co. KG'], ['Elisabethschule Mannheim e. V.'],
  ]) assert.deepEqual(funde(t).filter((x) => !x.startsWith('ORT')), [`EINRICHTUNG:${ganz ?? t}`], t);
  assert.deepEqual(funde('Arbeitet bei Institut Dr. Brandstätter & Partner GmbH'), ['ARBEITGEBER:Institut Dr. Brandstätter & Partner GmbH']);
  // Was danach kommt, gehört nicht dazu
  assert.deepEqual(funde('Institut Rosenhain & Frau Hollmann'), ['EINRICHTUNG:Institut Rosenhain', 'PATIENT:Hollmann']);
  assert.deepEqual(funde('Institut Rosenhain und Therapie'), ['EINRICHTUNG:Institut Rosenhain']);
  assert.deepEqual(funde('Kontrolle im Röntgeninstitut am Montag'), []);
});

test('Familienstand und Staatsangehörigkeit nur im Formular', () => {
  const f = funde('Name: Henrike Musterfrau\nGeburtsdatum: 01.02.1990\nGeburtsort: Kassel\nFamilienstand: ledig\nStaatsangehörigkeit: deutsch');
  for (const x of ['ORT:Kassel', 'PERSONENMERKMAL:ledig', 'PERSONENMERKMAL:deutsch']) assert.ok(f.includes(x), `${x} fehlt in ${f.join(' | ')}`);
  for (const t of [
    'Sozialanamnese: Familienstand: verheiratet, zwei Kinder.',
    'Sozialanamnese\nFamilienstand: verheiratet\nKinder: zwei\nStaatsangehörigkeit: deutsch',
    'Die Patientin ist verheiratet und hat die deutsche Staatsangehörigkeit.',
    'Familienstand: ledig',
  ]) assert.ok(!funde(t).some((x) => x.startsWith('PERSONENMERKMAL')), t);
});

test('Spaltenkopf mit Zeichenresten vom Tabellenrand (eingelesenes Bild)', () => {
  assert.deepEqual(funde('Datum\t°GOP\tLeistung\tAnzahl\n-\t03000\tVersichertenpauschale\t1\n-\t11302X\tZuschlag\t1'), []);
});
