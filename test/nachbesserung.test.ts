// Version 1.5.1: Nachbesserungen zu den Blindtests (Auftrag 30a). Je Punkt mindestens drei eigene Varianten und
// Gegenproben; die Beispiele im Auftrag waren erfunden, die Regeln sind allgemein. Nur erfundene Personen, Orte und Werte.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { erkenneStufe1, ladeWoerterbuecher } from '../src/index.ts';

await ladeWoerterbuecher();
const T = (s: string) => s.replace(/⇥/g, '\t').replace(/⏎/g, '\n');
const funde = (s: string) => {
  const t = T(s);
  const f = erkenneStufe1(t);
  for (const x of f) assert.equal(t.slice(x.start, x.ende), x.text, 'Position passt zum übergebenen Text');
  return f.map((x) => `${x.typ}:${x.text}`);
};
const enthaelt = (s: string, ...erwartet: string[]) => {
  const f = funde(s);
  for (const e of erwartet) assert.ok(f.includes(e), `${JSON.stringify(s)}: ${e} fehlt in ${f.join(' | ')}`);
};
const ohne = (s: string, muster: RegExp) => {
  const f = funde(s);
  assert.ok(!f.some((x) => muster.test(x)), `${JSON.stringify(s)}: unerwartet ${f.join(' | ')}`);
};
const sicherheit = (s: string, text: string) => erkenneStufe1(T(s)).find((x) => x.text === text)?.sicherheit;

test('1a: Beruf am Anfang der Zeile nach "Sozialanamnese:" (auch mit Zusatz im Kopf)', () => {
  enthaelt('Sozialanamnese:⏎Gleisbauerin bei der Bahn, ledig.', 'BERUF:Gleisbauerin');
  enthaelt('Sozialanamnese / Wohnsituation:⏎Hafenarbeiter, lebt mit Partnerin.', 'BERUF:Hafenarbeiter');
  enthaelt('Soziales:⏎- Raumausstatterin, zwei Kinder', 'BERUF:Raumausstatterin');
  enthaelt('Sozialanamnese / Lebenssituation: Kranführer, verheiratet', 'BERUF:Kranführer');
  // Gegenproben: Lebensweise und Familienstand sind kein Beruf
  for (const s of ['Sozialanamnese:⏎Raucher, 30 pack years', 'Sozialanamnese:⏎Witwer, lebt allein', 'Sozialanamnese:⏎verheiratet, drei Kinder', 'Soziales:⏎Italiener, spricht gut Deutsch']) ohne(s, /^BERUF:/);
});

test('1b: "in den Beruf als", "Wiedereinstieg als", "Umschulung zur/zum" mit Berufsendung', () => {
  enthaelt('Sie plant den Wiedereinstieg in den Beruf als Fachverkäuferin.', 'BERUF:Fachverkäuferin');
  enthaelt('Wiedereinstieg als Industriekauffrau ab Herbst', 'BERUF:Industriekauffrau');
  enthaelt('Derzeit Umschulung zum Anlagenmechaniker.', 'BERUF:Anlagenmechaniker');
  enthaelt('Umschulung zur Gleisbauerin bewilligt', 'BERUF:Gleisbauerin');
  for (const s of ['Wiedereinstieg als Folge der Reha', 'Umschulung zur Zeit nicht möglich', 'Rückkehr in den Beruf als Ziel']) ohne(s, /^BERUF:/);
});

test('1c: "früher", "ehemals", "ehemalige(r)" + Wort aus der Berufsliste', () => {
  enthaelt('Patientin, früher Schneiderin, jetzt berentet.', 'BERUF:Schneiderin');
  enthaelt('Er war ehemals Tischler.', 'BERUF:Tischler');
  enthaelt('Die ehemalige Näherin lebt allein.', 'BERUF:Näherin');
  enthaelt('früher Köchin in einer Kantine', 'BERUF:Köchin');
  enthaelt('ehem. Bäuerin, Witwe', 'BERUF:Bäuerin');
  // Gegenproben: Lebensweise, Rolle und Krankheit bleiben
  for (const s of ['früher Raucher, jetzt abstinent', 'früher Diabetiker', 'ehemaliger Patient der Station', 'früher Rentner', 'früher Leiter der Gruppe']) ohne(s, /^BERUF:/);
});

test('2: Grußformel nach einem Satzende in derselben Zeile', () => {
  enthaelt('Bitte klären, ob eine Kurzzeitpflege nötig ist. Vielen Dank Ilinca Morar, Wohnbereich 2', 'PERSON:Ilinca Morar');
  enthaelt('Die Unterlagen folgen. Herzliche Grüße Tamara Lindqvist', 'PERSON:Tamara Lindqvist');
  enthaelt('Alles erledigt! Danke Jonas Wiebeck, Sozialdienst', 'PERSON:Jonas Wiebeck');
  enthaelt('Rückmeldung erbeten? Viele Grüße Tondern Ulbrich, Pflegeleitung', 'PERSON:Tondern Ulbrich');
  assert.equal(sicherheit('Die Unterlagen folgen. Herzliche Grüße Tamara Lindqvist', 'Tamara Lindqvist'), 'wahrscheinlich');
  assert.equal(sicherheit('Rückmeldung erbeten? Viele Grüße Tondern Ulbrich, Pflegeleitung', 'Tondern Ulbrich'), 'unsicher');
  // Gegenproben: ohne Vorname und ohne Rolle nicht; kein Name nach der Formel
  for (const s of ['Rückmeldung erbeten? Viele Grüße Tondern Ulbrich', 'Wir danken Ihnen. Vielen Dank für die Zusammenarbeit', 'Bitte nicht vergessen. Vielen Dank Sonnenschein', 'Erledigt. Danke Ihnen Allen']) ohne(s, /^(?:PERSON|PATIENT|ARZT):/);
});

test('3: Praxis, Zentrum, Apotheke mit gewöhnlichem Wort als Namen nur an passender Stelle', () => {
  enthaelt('Zahnarztpraxis Brücke⏎Hauptstr. 4, 68159 Mannheim', 'EINRICHTUNG:Zahnarztpraxis Brücke');
  enthaelt('Hausarztpraxis Kirche · Am Markt 2', 'EINRICHTUNG:Hausarztpraxis Kirche');
  enthaelt('Gemeinschaftspraxis Mitte · Tel. 06221 556677', 'EINRICHTUNG:Gemeinschaftspraxis Mitte');
  enthaelt('Überweisung an die Hausarztpraxis Garten.', 'EINRICHTUNG:Hausarztpraxis Garten');
  enthaelt('Befund von der Augenarztpraxis Turm kam heute.', 'EINRICHTUNG:Augenarztpraxis Turm');
  enthaelt('Stadtapotheke Mühle, 69117 Heidelberg', 'EINRICHTUNG:Stadtapotheke Mühle');
  enthaelt('Gesundheitszentrum Rose⏎Weg 2', 'EINRICHTUNG:Gesundheitszentrum Rose');
  // "zur Abklärung" gehört nicht zum Namen
  enthaelt('Überweisung an die Kinderarztpraxis Sonnenblume zur Abklärung.', 'EINRICHTUNG:Kinderarztpraxis Sonnenblume');
  // Gegenproben: Zeitangabe, Sachwort, gewöhnliches Wort mitten im Satz
  for (const s of ['Hausarztpraxis Montag geschlossen', 'Zahnarztpraxis Notdienst', 'Bitte die Hausarztpraxis Bescheid geben.', 'Die Hausarztpraxis Garten ist schön.', 'Ich war in der Hausarztpraxis Morgen.', 'Augenarztpraxis Termin vereinbaren']) ohne(s, /^EINRICHTUNG:/);
});

test('4: Titel vor einem Eponym als Namen geht vor dem Schutzbereich', () => {
  enthaelt('Mit freundlichen Grüßen⏎Dr. med. K. Parkinson', 'ARZT:Dr. med. K. Parkinson');
  enthaelt('Prof. Dr. med. W. Bechterew, Chefarzt', 'ARZT:Prof. Dr. med. W. Bechterew');
  enthaelt('Befund: Dr. med. dent. L. Hashimoto', 'ARZT:Dr. med. dent. L. Hashimoto');
  enthaelt('Gesehen von Dr. M. Basedow', 'ARZT:Dr. M. Basedow');
  enthaelt('Prof. Dr. Alzheimer, Oberarzt', 'ARZT:Prof. Dr. Alzheimer');
  // Gegenproben: der Fachbegriff bleibt
  for (const s of ['Morbus Parkinson seit Jahren', 'Parkinson-Syndrom', 'Alzheimer-Demenz', 'nach Parkinson-Kriterien', 'V. a. M. Crohn', 'Morbus Basedow', 'Hashimoto-Thyreoiditis']) ohne(s, /^(?:PERSON|PATIENT|ARZT):/);
});

test('5a: Mitgliedschaft und gewöhnliche Wörter gehören nicht zum Kassennamen', () => {
  enthaelt('Kasse: BKK, Mitglied seit 2010', 'KRANKENKASSE:BKK');
  enthaelt('Krankenkasse: AOK, versichert seit 2015', 'KRANKENKASSE:AOK');
  enthaelt('Kasse: Barmer, familienversichert', 'KRANKENKASSE:Barmer');
  enthaelt('Krankenkasse: AOK Bescheinigung folgt', 'KRANKENKASSE:AOK');
  enthaelt('Krankenkasse: Techniker Krankenkasse', 'KRANKENKASSE:Techniker Krankenkasse');
  for (const s of ['Kasse: BKK, Mitglied seit 2010', 'Krankenkasse: AOK, versichert seit 2015', 'Kasse: Barmer, familienversichert', 'Krankenkasse: AOK Bescheinigung folgt']) {
    ohne(s, /^KRANKENKASSE:.*(?:Mitglied|versichert|seit|Bescheinigung)/);
  }
});

test('5b: Kurzname + Regionswort vor einem Satzzeichen', () => {
  enthaelt('Name: Lore Fenz, Krankenkasse: BKK Talgrund. Hausarzt folgt.', 'KRANKENKASSE:BKK Talgrund');
  enthaelt('Versichert über die BKK Moorheide.', 'KRANKENKASSE:BKK Moorheide');
  enthaelt('Versichert bei der IKK Sonnental, seit 2012.', 'KRANKENKASSE:IKK Sonnental');
  // Gegenproben: gewöhnliches Wort, Fachwort, Abkürzungspunkt
  enthaelt('Krankenkasse: AOK Bescheinigung. Folgt', 'KRANKENKASSE:AOK');
  enthaelt('Kasse: BKK Formular.', 'KRANKENKASSE:BKK');
  enthaelt('Versichert bei der AOK. Danach Sturz', 'KRANKENKASSE:AOK');
  ohne('Versichert bei der AOK. Danach Sturz', /^KRANKENKASSE:AOK Danach/);
  ohne('Kasse: BKK Formular.', /^KRANKENKASSE:BKK Formular/);
});

test('6a: Jahreszahl vor einem Eingriff oder Ereignis ist ein Datum', () => {
  enthaelt('Vor-OPs: (2017, Hemikolektomie), (2015: Appendektomie)', 'DATUM:2017', 'DATUM:2015');
  enthaelt('2012 – Cholezystektomie', 'DATUM:2012');
  enthaelt('2009 Tonsillektomie, 2014 Sectio', 'DATUM:2009', 'DATUM:2014');
  enthaelt('2016 laparoskopische Cholezystektomie', 'DATUM:2016');
  enthaelt('(2020: Radiusfraktur rechts)', 'DATUM:2020');
});

test('6b: Jahreszahl nach einem Ereignis mit bis zu vier Wörtern dazwischen', () => {
  enthaelt('Voroperation in offener Technik 2013', 'DATUM:2013');
  enthaelt('Knie-TEP links, auswärts 2019', 'DATUM:2019');
  enthaelt('Hüft-TEP rechts 2018 in Mannheim', 'DATUM:2018');
  enthaelt('Leistenhernienoperation beidseits in Vollnarkose 2011', 'DATUM:2011');
});

test('6c: Gegenproben – Jahreszahlen ohne Ereignis bleiben', () => {
  for (const s of [
    'Kodierung nach ICD-10-GM 2026',
    'gemäß Leitlinie 2021',
    'S3-Leitlinie von 2022',
    'Leitlinie von 2021: Sectio empfohlen',
    'Version 2024 des Programms',
    'Baujahr 1998, Gerät defekt',
    'Kreatinin 2017 µmol/l',
    'Heparin 2000 IE s.c.',
    'Kreatinin 2017 Sectio',
    'ICD-10-GM 2026 Kodierung der Fraktur',
    '2000 Patienten mit Herzinfarkt',
  ]) ohne(s, /^DATUM:/);
});

test('7: bekannter Ort mit Bindestrich und Ortsteil ist ein Ort', () => {
  enthaelt('wohnhaft in Speyer-Nord, verheiratet', 'ORT:Speyer-Nord');
  enthaelt('Sie kommt aus Worms-Hochheim.', 'ORT:Worms-Hochheim');
  enthaelt('Verlegung nach Karlsruhe-Durlach.', 'ORT:Karlsruhe-Durlach');
  enthaelt('Heidelberg-Pfaffengrund, 2. OG', 'ORT:Heidelberg-Pfaffengrund');
  enthaelt('Brief an Mannheim-Neckarau', 'ORT:Mannheim-Neckarau');
  // Gegenproben: Fach-, Einrichtungs- und gewöhnliches Wort, Doppelname, Bundesland
  for (const s of ['Mannheim-Klinikum', 'die Heidelberg-Studie zeigt', 'im Speyer-Krankenhaus', 'Mainz-Ambulanz', 'Worms-Kriterien', 'Berlin-Marathon', 'Baden-Württemberg']) ohne(s, /^ORT:/);
  ohne('Frau Mannheim-Kessler', /^ORT:/);
  ohne('Anna Speyer-Lindner', /^ORT:/);
});

test('8: Passwort mit Klammereinschub zwischen Etikett und Doppelpunkt', () => {
  enthaelt('Kennwort (vom Support bestätigt): Winter2027#', 'PASSWORT:Winter2027#');
  enthaelt('Passwort (neu, seit Montag): Lindenhof!88', 'PASSWORT:Lindenhof!88');
  enthaelt('PIN (Notfall): 4711', 'PASSWORT:4711');
  enthaelt('Benutzername (Praxis-PC): m.kessler', 'BENUTZERNAME:m.kessler');
  // Die Passwortregel geht vor der Namensverfolgung: kein Teil des Passworts als Name
  const f = funde('Herr Winter kam. Kennwort (vom Support bestätigt): Winter2027#');
  assert.ok(f.includes('PASSWORT:Winter2027#'), f.join(' | '));
  assert.equal(f.filter((x) => x === 'PATIENT:Winter').length, 1, f.join(' | '));
  // Gegenproben: Einschub ohne Wert
  for (const s of ['Kennwort (siehe Zettel)', 'Das Passwort (siehe oben) bitte ändern.']) ohne(s, /^PASSWORT:/);
});
