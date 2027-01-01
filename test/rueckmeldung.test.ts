// Version 1.3.0: Rückmeldung aus dem Anonymitäts-Check (Tabellen, Namen außerhalb der Medizin, Kontakt, Adressen, Nummern).
// Jedes Beispiel der Rückmeldung steht hier mit seiner Nummer. Nur erfundene Personen und Angaben.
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
const PERSON = /^(?:PERSON|PATIENT|ARZT|PFLEGE|PERSONAL|ANGEHOERIGER):/;
const personen = (s: string) => funde(s).filter((x) => PERSON.test(x)).map((x) => x.replace(/^\w+:/, ''));
const enthaelt = (s: string, erwartet: string[]) => {
  const f = funde(s);
  for (const e of erwartet) assert.ok(f.includes(e), `${JSON.stringify(s)}: ${e} fehlt in ${f.join(' | ')}`);
  return f;
};

test('1, 17: Spaltenköpfe sind keine Personen, Werte nach Spaltenkopf typisiert', () => {
  const f1 = enthaelt('Name⇥Personalnummer⇥Fallnummer⏎Klara Birkenfeld⇥77123⇥4711882', ['PERSONALNUMMER:77123', 'FALLNUMMER:4711882']);
  assert.deepEqual(personen('Name⇥Personalnummer⇥Fallnummer⏎Klara Birkenfeld⇥77123⇥4711882'), ['Klara Birkenfeld']);
  assert.ok(!f1.some((x) => /Personalnummer|Fallnummer|^ORT:/.test(x)), f1.join(' | '));
  const f17 = funde('Name⇥Foto⏎Henrike Seefeld⇥–');
  assert.deepEqual(personen('Name⇥Foto⏎Henrike Seefeld⇥–'), ['Henrike Seefeld']);
  assert.ok(!f17.some((x) => /Foto|^ORT:/.test(x)), f17.join(' | '));
  // Kopfzeilen mit weiteren Überschriften (Vorname, Nr., Telefon, Station, Zimmer, Datum) bleiben stehen
  const f = funde('Nachname⇥Vorname⇥Nr.⇥Telefon⇥Station⇥Zimmer⇥Datum⏎Brandstätter⇥Ludwig⇥17⇥0621 4410-2210⇥3B⇥12⇥14.03.2025');
  assert.ok(!f.some((x) => /Nachname|Vorname|Telefon|Station|Zimmer|Datum/.test(x.split(':')[1])), f.join(' | '));
  assert.ok(f.includes('ZIMMER:12') && f.includes('STATION:3B') && f.includes('TELEFON:0621 4410-2210'), f.join(' | '));
});

test('11: leere Zellen – Werte rutschen nicht nach links (Tabulator, Semikolon, senkrechter Strich)', () => {
  for (const t of [
    'Name⇥Station⇥Zimmer⇥Telefon⏎Klara Birkenfeld⇥⇥12⇥030 23125123',
    'Name;Station;Zimmer;Telefon⏎Klara Birkenfeld;;12;030 23125123',
    '| Name | Station | Zimmer | Telefon |⏎|---|---|---|---|⏎| Klara Birkenfeld | | 12 | 030 23125123 |',
    'Name,Station,Zimmer,Telefon⏎Klara Birkenfeld,,12,030 23125123',
  ]) {
    const f = enthaelt(t, ['ZIMMER:12', 'TELEFON:030 23125123']);
    assert.ok(!f.some((x) => x.startsWith('STATION:')), `${t}: ${f.join(' | ')}`);
    assert.deepEqual(personen(t), ['Klara Birkenfeld'], t);
  }
  // mit Strich in der leeren Zelle wie bisher
  enthaelt('Name⇥Station⇥Zimmer⇥Telefon⏎Klara Birkenfeld⇥–⇥12⇥030 23125123', ['ZIMMER:12']);
});

test('10: Spalte „Name“ – der Wert ist eine Person, auch wenn er zugleich Ort ist', () => {
  for (const t of ['Name;Vorname;Tel⏎Birkenfeld;Klara;030 23125123', 'Name⇥Vorname⇥Tel⏎Birkenfeld⇥Klara⇥030 23125123', 'Nachname,Vorname,Telefon⏎Birkenfeld,Klara,030 23125123', '| Nachname | Vorname | Tel |⏎| Birkenfeld | Klara | 030 23125123 |']) {
    const f = enthaelt(t, ['TELEFON:030 23125123']);
    assert.deepEqual(personen(t).sort(), ['Birkenfeld', 'Klara'], `${t}: ${f.join(' | ')}`);
    assert.ok(!f.some((x) => x.startsWith('ORT:')), `${t}: ${f.join(' | ')}`);
  }
});

test('Tabellen: Semikolon und Komma nur mit Kopfzeile; Fließtext mit Semikolon bleibt Fließtext', () => {
  assert.deepEqual(funde('Patient stabil; Kontrolle morgen; Labor unauffällig.'), []);
  assert.deepEqual(funde('Wir besprachen Befund, Therapie, Verlauf und Nachsorge.'), []);
  enthaelt('Name;Personalnummer;Station⏎Klara Birkenfeld;77123;4', ['PERSONALNUMMER:77123', 'STATION:4']);
});

test('9: Nachname, der zugleich Ort ist, nach Vorname, in der Unterschrift und allein in einer Zeile', () => {
  for (const t of ['Mit freundlichen Grüßen⏎Klara Birkenfeld', 'Klara Birkenfeld', 'Heute kam Klara Birkenfeld zur Kontrolle.', 'Viele Grüße⏎Henrike Seefeld']) {
    assert.deepEqual(funde(t).filter((x) => !x.startsWith('DATUM')), [`PERSON:${T(t).split(/\n| kam | zur/).find((x) => /Birkenfeld|Seefeld/.test(x))}`], t);
  }
  // Stadt als Nachname nur in der Unterschrift oder allein; sonst bleibt der Ort ein Ort
  assert.deepEqual(personen('Mit freundlichen Grüßen⏎Anna Berlin'), ['Anna Berlin']);
  assert.ok(funde('Klinik St. Georg Leipzig').every((x) => !PERSON.test(x)));
  enthaelt('Wir fuhren mit Klara nach Birkenfeld.', ['ORT:Birkenfeld']);
});

test('2: Rollenwörter außerhalb der Medizin vor zwei großgeschriebenen Wörtern', () => {
  assert.deepEqual(personen('Unser Mieter Ottokar Wiesengrund zahlt nicht.'), ['Ottokar Wiesengrund']);
  for (const r of ['Mieter', 'Vermieter', 'Eigentümer', 'Schüler', 'Schülerin', 'Lehrer', 'Kunde', 'Kundin', 'Mitarbeiter', 'Bewohner', 'Antragsteller', 'Bewerber', 'Mandant', 'Beschuldigter', 'Zeuge'])
    assert.deepEqual(personen(`Laut ${r} Ottokar Wiesengrund ist alles erledigt.`), ['Ottokar Wiesengrund'], r);
  // ein Wort aus der Namensliste genügt; ein Sachwort nicht
  assert.deepEqual(personen('Die Kundin Müller rief an.'), ['Müller']);
  assert.deepEqual(personen('Der Kunde Zufriedenheit ist wichtig.'), []);
  assert.deepEqual(personen('Der Mitarbeiter der Station kam.'), []);
});

test('16: „Frau Holle“ bleibt, wie es ist', () => {
  assert.deepEqual(funde('Frau Holle ist ein Märchen.'), ['PATIENT:Holle']);
});

test('3: verschleierte E-Mail-Adressen', () => {
  for (const t of ['klara.birkenfeld(at)example.org', 'klara.birkenfeld [at] example [dot] org', 'klara.birkenfeld at example dot org', 'klara.birkenfeld (at) example (dot) org', 'klara.birkenfeld{at}example{dot}org', 'k.birkenfeld [at] praxis-muster.de'])
    assert.deepEqual(funde(t), [`EMAIL:${t}`], t);
  assert.deepEqual(funde('Wir treffen uns at home.'), []);
});

test('7: Profil-Adressen und @-Kennungen mit Plattformname', () => {
  enthaelt('https://www.linkedin.com/in/klara-birkenfeld', ['BENUTZERNAME:klara-birkenfeld']);
  enthaelt('@klara_birke auf Instagram', ['BENUTZERNAME:klara_birke']);
  for (const [t, k] of [['xing.com/profile/Klara_Birkenfeld', 'Klara_Birkenfeld'], ['https://instagram.com/klara.birke', 'klara.birke'], ['facebook.com/klara.birkenfeld.9', 'klara.birkenfeld.9'], ['https://x.com/kbirke', 'kbirke'], ['github.com/kbirkenfeld', 'kbirkenfeld'], ['Auf X: @kbirke', 'kbirke'], ['TikTok @klara.birke', 'klara.birke']])
    enthaelt(t, [`BENUTZERNAME:${k}`]);
  // ohne Plattformbezug kein Fund; E-Mail und Dosierung bleiben, was sie sind
  assert.deepEqual(funde('Bitte @alle beachten.'), []);
  assert.deepEqual(funde('Metoprolol @ 5 mg'), []);
  assert.deepEqual(funde('klara@example.org auf Instagram'), ['EMAIL:klara@example.org']);
  assert.deepEqual(funde('https://www.instagram.com/p/Cx12abc'), []);
});

test('4, 5, 12: Straße mit Datum, Postfach, Präposition und Artikel gehören zur Adresse', () => {
  assert.deepEqual(funde('Straße des 17. Juni 135, 10623 Berlin'), ['ADRESSE:Straße des 17. Juni 135', 'PLZ:10623', 'ORT:Berlin']);
  assert.deepEqual(funde('Postfach 1234, 10115 Berlin'), ['ADRESSE:Postfach 1234', 'PLZ:10115', 'ORT:Berlin']);
  assert.deepEqual(funde('Am Alten Markt 3, 14467 Potsdam'), ['ADRESSE:Am Alten Markt 3', 'PLZ:14467', 'ORT:Potsdam']);
  for (const a of ['Am Alten Markt 3', 'An der Alster 5', 'Im Winkel 2', 'Zum Hafen 1', 'Auf dem Berg 7'])
    enthaelt(`${a}, 20457 Hamburg`, [`ADRESSE:${a}`]);
  enthaelt('Platz der Republik 1, 11011 Berlin', ['ADRESSE:Platz der Republik 1']);
  enthaelt('Straße des 18. Oktober, 04103 Leipzig', ['ADRESSE:Straße des 18. Oktober']);
  enthaelt('Postfach 12 34 56', ['ADRESSE:Postfach 12 34 56']);
  // ohne Adresse bleibt es Text
  for (const t of ['Im Verlauf 3 Episoden.', 'Am Tag 2 Fieber.', 'Am Montag 3 Tabletten.']) assert.deepEqual(funde(t), [], t);
  enthaelt('Am 17. Juni 2025 kam sie.', ['DATUM:17. Juni 2025']);
});

test('8, 13, 14: Nummern mit Etikett; Bestellung ist keine Patientennummer', () => {
  enthaelt('Matrikelnummer 3141592, Mitgliedsnummer: 99812', ['VORGANGSNUMMER:3141592', 'VORGANGSNUMMER:99812']);
  assert.deepEqual(funde('Kundennummer 4711882'), ['VORGANGSNUMMER:4711882']);
  assert.deepEqual(funde('Bestellung 2024-0815 über 14 Stühle'), ['VORGANGSNUMMER:2024-0815']);
  for (const [t, w] of [['Versicherungsscheinnummer VS-2024/118', 'VS-2024/118'], ['Steuernummer 21/815/08150', '21/815/08150'], ['Vertrags-Nr. 88-4711', '88-4711'], ['Akten-Nr.: 4711/23', '4711/23'], ['Rechnungsnummer 2024-118', '2024-118'], ['Leistungsempfängernr. 123456', '123456']])
    enthaelt(t, [`VORGANGSNUMMER:${w}`]);
  // bekannte Etiketten wie bisher
  enthaelt('Personalnummer 77123', ['PERSONALNUMMER:77123']);
  enthaelt('Fallnummer 4711882', ['FALLNUMMER:4711882']);
  // keine Personenkennung: Ruf-, Haus-, Artikel-, Chargen-, Versions- und Abrechnungsnummern
  enthaelt('Telefonnummer 0621 4410-2210', ['TELEFON:0621 4410-2210']);
  for (const t of ['Hausnummer 12', 'Artikelnummer 4711-0815', 'Chargennummer 123456', 'Versionsnummer 2.4.1', 'Seitennummer 123', 'Ziffernnummer 2404', 'PZN-Nr. 01234567', 'Bestellung 2024 aufgegeben.', 'Bestellung 14 Stühle.'])
    assert.ok(!funde(t).some((x) => x.startsWith('VORGANGSNUMMER') || x.startsWith('PATIENTENNUMMER')), `${t}: ${funde(t).join(' | ')}`);
  // Abkürzung in Großbuchstaben als Spaltenkopf, auch verlesen ("GOÄ-Nr." → "GOÃ-Nr."): keine allgemeine Nummer
  for (const kopf of ['GOÃ-Nr.', 'GOX-Nr.', 'EBM-Nr.', 'BEMA-Nr.']) {
    const t = `Datum\t${kopf}\tLeistung\tBetrag\n14.03.2025\t491\tInfiltrationsanästhesie\t12,70 €\n21.03.2025\t2006\tBehandlung einer Wunde\t8,45 €`;
    assert.ok(!funde(t).some((x) => x.startsWith('VORGANGSNUMMER')), `${kopf}: ${funde(t).join(' | ')}`);
  }
});

test('6: Kontonummer und Bankleitzahl (neuer Typ KONTONUMMER)', () => {
  assert.deepEqual(funde('Konto 532013000, BLZ 37040044'), ['KONTONUMMER:532013000', 'KONTONUMMER:37040044']);
  for (const [t, w] of [['Kto.-Nr. 1234567', '1234567'], ['Kontonummer: 0532 013000', '0532 013000'], ['Bankleitzahl 370 400 44', '370 400 44']]) enthaelt(t, [`KONTONUMMER:${w}`]);
  assert.deepEqual(funde('Konto 2 ist leer.'), []);
  // in der Tabelle nach Spaltenkopf
  enthaelt('Name⇥Konto⇥BLZ⏎Klara Birkenfeld⇥532013000⇥37040044', ['KONTONUMMER:532013000', 'KONTONUMMER:37040044']);
});

test('15: Versionsnummern sind keine IP-Adresse', () => {
  for (const t of ['Version 1.2.3.4 der Software', 'v1.2.3.4', 'Build 10.0.19045.1', 'Firmware 2.1.0.3']) assert.deepEqual(funde(t), [], t);
  assert.deepEqual(funde('Server 192.168.10.24 nicht erreichbar'), ['IP_ADRESSE:192.168.10.24']);
});

// ---------------------------------------------------------------- 1.3.1 (Rückmeldung Nr. 18)

test('18: Zeile mit nur einer gefüllten Zelle beendet die Tabulator-Tabelle nicht', () => {
  const kopf = 'Name⇥Station⇥Fallnummer⏎';
  const alle = ['STATION:4', 'STATION:5', 'FALLNUMMER:4711882', 'FALLNUMMER:4711883'];
  // Fall 18: halbleere Zeile in der Mitte
  const f = funde(`${kopf}Klara Birkenfeld⇥3⇥4711882⏎⇥4⇥⏎Konrad Ulmenhof⇥5⇥4711883`);
  for (const e of [...alle, 'STATION:3']) assert.ok(f.includes(e), `${e} fehlt in ${f.join(' | ')}`);
  assert.ok(f.some((x) => /^(?:PATIENT|PERSON):Konrad Ulmenhof$/.test(x)), f.join(' | '));
  // am Anfang, direkt unter dem Kopf
  enthaelt(`${kopf}⇥4⇥⏎Konrad Ulmenhof⇥5⇥4711883`, ['STATION:4', 'STATION:5', 'FALLNUMMER:4711883']);
  // am Ende
  enthaelt(`${kopf}Klara Birkenfeld⇥3⇥4711882⏎⇥⇥4711884`, ['FALLNUMMER:4711882', 'FALLNUMMER:4711884']);
  // mehrere hintereinander, darunter eine ganz leere Zeile aus Tabulatoren
  enthaelt(`${kopf}Klara Birkenfeld⇥3⇥4711882⏎⇥4⇥⏎⇥⇥⏎⇥⇥4711884⏎Konrad Ulmenhof⇥5⇥4711883`, [...alle, 'FALLNUMMER:4711884']);
  // ohne abschließenden Tabulator ("⇥4")
  enthaelt(`${kopf}Klara Birkenfeld⇥3⇥4711882⏎⇥4⏎Konrad Ulmenhof⇥5⇥4711883`, alle);
  // aus PDF/Bild ohne Tabulatoren ("4C" allein): Tabelle läuft weiter; seit 1.4.0 wird der Wert mit der Spalte gemeldet,
  // zu der er als einzige passt (Rückmeldung 19, siehe schnittstelle.test.ts)
  enthaelt(`Name⇥Personalnummer⇥Station⏎Jonas Brückmann⇥77101⇥4B⏎4C⏎Grace Okafor⇥77158⇥4C`, ['PERSONALNUMMER:77158', 'STATION:4C']);
  // ein Satz ohne Tabulator beendet sie weiterhin
  const s = funde(`Name⇥Station⏎Klara Birkenfeld⇥3⏎Die Visite fand um 8 Uhr statt.⏎Hinweis⇥4711882`);
  assert.ok(!s.some((x) => x.startsWith('STATION:4711882')), s.join(' | '));
  // eine eingerückte Bemerkung ist kein Wert, beendet die Tabelle aber auch nicht
  const b = funde(`${kopf}Klara Birkenfeld⇥3⇥4711882⏎⇥Patient mobil, Visite um 8 Uhr.⏎Konrad Ulmenhof⇥5⇥4711883`);
  assert.ok(!b.some((x) => x.includes('Visite')), b.join(' | '));
  assert.ok(b.includes('FALLNUMMER:4711883') && b.includes('STATION:5'), b.join(' | '));
});

test('18: echte Leerzeile beendet die Tabelle, ein neuer Kopf gilt neu', () => {
  const f = funde('Name⇥Station⇥Fallnummer⏎Klara Birkenfeld⇥3⇥4711882⏎⏎Name⇥Zimmer⇥Telefon⏎Konrad Ulmenhof⇥12⇥030 23125123');
  for (const e of ['STATION:3', 'FALLNUMMER:4711882', 'ZIMMER:12', 'TELEFON:030 23125123']) assert.ok(f.includes(e), `${e} fehlt in ${f.join(' | ')}`);
  // nach der Leerzeile kein Kopf: eine einzelne Zahl ist kein Tabellenwert mehr
  const g = funde('Name⇥Station⏎Klara Birkenfeld⇥3⏎⏎⇥4');
  assert.ok(!g.includes('STATION:4'), g.join(' | '));
  // mehr Spalten als der Kopf: keine Zeile dieser Tabelle
  const h = funde('Name⇥Station⏎Klara Birkenfeld⇥3⏎⇥⇥⇥⇥7');
  assert.ok(!h.some((x) => x.endsWith(':7')), h.join(' | '));
});

test('18: Semikolon, senkrechter Strich und CSV mit halbleerer Zeile', () => {
  const alle = ['STATION:4', 'STATION:5', 'FALLNUMMER:4711883'];
  enthaelt('Name;Station;Fallnummer⏎Klara Birkenfeld;3;4711882⏎;4;⏎;;⏎Konrad Ulmenhof;5;4711883', alle);
  enthaelt('| Name | Station | Fallnummer |⏎|---|---|---|⏎| Klara Birkenfeld | 3 | 4711882 |⏎| | 4 | |⏎| | | |⏎| Konrad Ulmenhof | 5 | 4711883 |', alle);
  enthaelt('Name,Station,Fallnummer⏎Klara Birkenfeld,3,4711882⏎,4,⏎,,⏎Konrad Ulmenhof,5,4711883', alle);
});

// ---------------------------------------------------------------- Version 1.4.1: Spaltenkopf vor Nachbarschaftsregeln

/** Fund mit Typ, Text und Sicherheit */
const mitStufe = (s: string) => erkenneStufe1(T(s)).map((x) => `${x.typ}:${x.text}:${x.sicherheit}`);
const hat = (s: string, erwartet: string[], nicht: RegExp[] = []) => {
  const f = mitStufe(s);
  for (const e of erwartet) assert.ok(f.includes(e), `${JSON.stringify(s)}: ${e} fehlt in ${f.join(' | ')}`);
  for (const n of nicht) assert.ok(!f.some((x) => n.test(x)), `${JSON.stringify(s)}: ${n} in ${f.join(' | ')}`);
  return f;
};

test('20: Nummer unter einem Spaltenkopf hat den Typ der Spalte, nicht „Nummer nach dem Namen“', () => {
  const ok = ['FALLNUMMER:4711555:sicher'];
  const nicht = [/^PATIENTENNUMMER:/];
  hat('Name⇥Fallnummer⏎Henrike Seefeld⇥4711555', ok, nicht);
  // leere Zellen dazwischen
  hat('Name⇥Station⇥Fallnummer⏎Henrike Seefeld⇥⇥4711555', ok, nicht);
  hat('Name⇥Station⇥Zimmer⇥Fallnummer⏎Henrike Seefeld⇥⇥⇥4711555', ok, nicht);
  // Semikolon, senkrechter Strich, CSV (ab drei Spalten), CSV in Anführungszeichen
  hat('Name;Fallnummer⏎Henrike Seefeld;4711555', ok, nicht);
  hat('Name|Fallnummer⏎Henrike Seefeld|4711555', ok, nicht);
  hat('| Name | Fallnummer |⏎|---|---|⏎| Henrike Seefeld | 4711555 |', ok, nicht);
  hat('Name,Station,Fallnummer⏎Henrike Seefeld,,4711555⏎Klara Birkenfeld,4C,4711556', [...ok, 'FALLNUMMER:4711556:sicher'], nicht);
  hat('"Name","Station","Fallnummer"⏎"Henrike Seefeld","","4711555"', ok, nicht);
  // mit Geburtsdatum dazwischen (wie auf einem Etikett)
  hat('Name⇥Geburtsdatum⇥Fallnummer⏎Henrike Seefeld⇥12.03.1971⇥4711555', [...ok, 'GEBURTSDATUM:12.03.1971:sicher'], nicht);
  // andere Nummernspalten
  hat('Name⇥Personalnummer⏎Henrike Seefeld⇥4711555', ['PERSONALNUMMER:4711555:sicher'], nicht);
  hat('Name⇥Kontonummer⏎Henrike Seefeld⇥532013999', ['KONTONUMMER:532013999:sicher'], nicht);
  // Spalte "Patientennummer": bleibt Patientennummer
  hat('Name⇥Patientennummer⏎Henrike Seefeld⇥4711555', ['PATIENTENNUMMER:4711555:sicher']);
});

test('20: Etikett in der Zelle ist stärker als der Spaltenkopf und wird nicht mit ersetzt', () => {
  hat('Name⇥Fallnummer⏎Henrike Seefeld⇥PID 4711555', ['PATIENTENNUMMER:4711555:sicher'], [/^FALLNUMMER:/, /PID/]);
  hat('Name;Fallnummer⏎Henrike Seefeld;PID 4711555', ['PATIENTENNUMMER:4711555:sicher'], [/^FALLNUMMER:/, /PID/]);
  hat('Name⇥Fallnummer⏎Henrike Seefeld⇥Fall-Nr. 4711555', ['FALLNUMMER:4711555:sicher'], [/Fall-Nr/]);
  hat('Name⇥Telefon⏎Henrike Seefeld⇥Tel. 030 23125999', ['TELEFON:030 23125999:sicher'], [/Tel\./]);
});

test('20: ohne Tabelle bleibt „Nummer nach dem Namen“ (Etikett, Armband)', () => {
  hat('Henrike Seefeld 4711555', ['PATIENTENNUMMER:4711555:wahrscheinlich']);
  hat('Brandstätter Ludwig 4711882', ['PATIENTENNUMMER:4711882:wahrscheinlich']);
  hat('Brandstätter Ludwig, 12.03.1971, 4711882', ['PATIENTENNUMMER:4711882:wahrscheinlich']);
  // zwei Spalten mit Komma: seit 1.4.2 eine Tabelle, wenn die Köpfe bekannt sind (siehe unten); sonst Text wie bisher
  hat('Name,Fallnummer⏎Henrike Seefeld,4711555', ['FALLNUMMER:4711555:sicher'], [/^PATIENTENNUMMER:/]);
});

test('20: gleicher Mechanismus – Ort nach PLZ und Etikett im Spaltenkopf', () => {
  // der Wert nach der Postleitzahl steht in der Spalte "Name": kein Ort
  hat('PLZ⇥Name⏎10115⇥Konrad Ulmenhof', ['PLZ:10115:sicher'], [/^ORT:/]);
  assert.deepEqual(personen('PLZ⇥Name⏎10115⇥Konrad Ulmenhof'), ['Konrad Ulmenhof']);
  // PLZ und Ort in eigenen Spalten bleiben
  hat('Name⇥PLZ⇥Wohnort⏎Henrike Seefeld⇥10115⇥Berlin', ['PLZ:10115:sicher', 'ORT:Berlin:sicher']);
  // der Spaltenkopf "Fallnummer" ist kein Etikett für die erste Zelle der nächsten Zeile
  hat('PLZ⇥Fallnummer⏎10115⇥4711555', ['PLZ:10115:sicher', 'FALLNUMMER:4711555:sicher'], [/^FALLNUMMER:10115/]);
  // ohne Tabelle: Etikett am Zeilenende gilt weiter für die Nummer darunter
  hat('Fallnummer⏎4711555', ['FALLNUMMER:4711555:sicher']);
});

// ---------------------------------------------------------------- Version 1.4.2: Lücken aus den Nebenbefunden von 1.4.1

test('CSV mit zwei Spalten: in Anführungszeichen oder mit bekannten Köpfen eine Tabelle, Anführungszeichen nicht in der Stelle', () => {
  for (const s of ['"Name","Fallnummer"⏎"Henrike Seefeld","4711555"', 'Name,Fallnummer⏎Henrike Seefeld,4711555', '"Name";"Fallnummer"⏎"Henrike Seefeld";"4711555"', 'Name;Fallnummer⏎Henrike Seefeld;4711555', 'Name|Fallnummer⏎Henrike Seefeld|4711555', 'Name⇥Fallnummer⏎Henrike Seefeld⇥4711555']) {
    const f = hat(s, ['PATIENT:Henrike Seefeld:sicher', 'FALLNUMMER:4711555:sicher'], [/^ORT:/, /"/]);
    assert.equal(f.length, 2, f.join(' | '));
  }
  // aus der Texterkennung: typografische Anführungszeichen, Leerzeichen nach dem Komma
  hat('"Name", "Fallnummer”⏎"Ottilie Brennecke", "4712301"', ['PATIENT:Ottilie Brennecke:sicher', 'FALLNUMMER:4712301:sicher'], [/[”"]/]);
  hat('"Name”","Fallnummer"⏎"Ottilie Brennecke","4712301"', ['PATIENT:Ottilie Brennecke:sicher', 'FALLNUMMER:4712301:sicher'], [/[”"]/]);
  hat('„Name“,„Fallnummer“⏎„Ottilie Brennecke“,„4712301“', ['PATIENT:Ottilie Brennecke:sicher', 'FALLNUMMER:4712301:sicher'], [/[„“]/]);
  // in Anführungszeichen mit einem unbekannten Kopf daneben
  hat('"Name","Herkunft"⏎"Grace Okafor","Ghana"', ['PATIENT:Grace Okafor:sicher'], [/"/]);
  // mehrere Zeilen
  hat('"Name","Fallnummer"⏎"Henrike Seefeld","4711555"⏎"Klara Birkenfeld","4711556"', ['FALLNUMMER:4711555:sicher', 'FALLNUMMER:4711556:sicher']);
});

test('CSV mit zwei Spalten: Gegenproben – Text mit Komma bleibt Text', () => {
  hat('Müller, Hans⏎Berlin, 12.03.2025', ['PERSON:Müller, Hans:wahrscheinlich', 'DATUM:12.03.2025:sicher']);
  assert.deepEqual(funde('Äpfel, Birnen⏎Kirschen, Pflaumen'), []);
  assert.deepEqual(funde('Kopfschmerzen, Übelkeit⏎Schwindel, Erbrechen'), []);
  hat('Meier, K., Schulz, P.: Titel. Berlin, 2019.⏎Koch, R., Lang, T.: Anderes. Köln, 2020.', [], [/^(?:PATIENT|FALLNUMMER|ALTER):/]);
  // ein bekannter Kopf allein (ohne zweite Zeile mit zwei Spalten) ist keine Tabelle
  hat('Name, Fallnummer und Station fehlen.', [], [/^PATIENT:/]);
});

test('Spaltenkopf „Alter“: ab 90 ersetzt, darunter erhalten, nie ADRESSE', () => {
  hat('Name⇥Alter⏎Henrike Seefeld⇥93', ['ALTER:93:sicher', 'PATIENT:Henrike Seefeld:sicher'], [/^ADRESSE:/]);
  hat('Name⇥Alter⏎Henrike Seefeld⇥45', ['PATIENT:Henrike Seefeld:sicher'], [/^ADRESSE:/, /^ALTER:/, /45/]);
  hat('Name⇥Alter (J.)⏎Henrike Seefeld⇥93 J.', ['ALTER:93:sicher'], [/^ADRESSE:/, /Alter/]);
  hat('Name⇥Lebensalter⏎Henrike Seefeld⇥101', ['ALTER:101:sicher'], [/Lebensalter/]);
  hat('Name;Alter⏎Henrike Seefeld;95⏎Klara Birkenfeld;67', ['ALTER:95:sicher'], [/67/, /^ADRESSE:/]);
  hat('Alter: 93', ['ALTER:93:sicher']);
  assert.deepEqual(funde('Alter: 45'), []);
  // eine Straße "Alter Markt" bleibt eine Straße; über Zeilen und Tabulatoren hinweg keine
  hat('Alter Markt 3, 50667 Köln', ['ADRESSE:Alter Markt 3:wahrscheinlich']);
  hat('Alter⏎Klara Birkenfeld 93', [], [/^ADRESSE:Alter/]);
  hat('Am⇥Kiesteich 23', [], [/^ADRESSE:Am/]);
});

test('Unbekannte Kopfwörter: Kopf erkannt, Kopfwort nie Person, Name darunter sicher', () => {
  hat('Name⇥Jahr⏎Henrike Seefeld⇥1971', ['PATIENT:Henrike Seefeld:sicher'], [/Jahr/]);
  hat('Name⇥IK⏎Henrike Seefeld⇥260512345', ['PATIENT:Henrike Seefeld:sicher', 'KRANKENKASSE:260512345:sicher'], [/:IK:/, /^PATIENTENNUMMER:/]);
  hat('Name⇥Kasse⇥Status⏎Henrike Seefeld⇥AOK Bayern⇥entlassen', ['PATIENT:Henrike Seefeld:sicher', 'KRANKENKASSE:AOK Bayern:sicher'], [/Status|entlassen/]);
  hat('Name⇥Kostenträger⇥Bemerkung⏎Henrike Seefeld⇥AOK⇥mobil', ['PATIENT:Henrike Seefeld:sicher'], [/Kostenträger|Bemerkung|mobil/]);
  hat('Name⇥Aufnahme⇥Entlassung⇥Diagnose⏎Henrike Seefeld⇥12.03.2024⇥20.03.2024⇥Pneumonie', ['DATUM:12.03.2024:sicher', 'DATUM:20.03.2024:sicher'], [/Diagnose|Pneumonie|Aufnahme|Entlassung/]);
  // ein Etikett und eine unbekannte kurze Überschrift
  hat('Name⇥Herkunft⇥Besuch⏎Grace Okafor⇥Ghana⇥morgens', ['PATIENT:Grace Okafor:sicher'], [/Herkunft|Besuch/]);
  // Gegenprobe Formular untereinander: "Name⇥Okafor" ist Etikett und Wert, kein Kopf
  hat('Name⇥Okafor⏎Geburtsdatum⇥12.03.1971', ['PATIENT:Okafor:sicher', 'GEBURTSDATUM:12.03.1971:sicher']);
  hat('Patient⇥Herr Okafor⏎Station⇥4B', ['PATIENT:Okafor:sicher', 'STATION:4B:sicher']);
});

test('Etikett allein in einer Zeile: ein Tabellenkopf darunter ist kein Wert', () => {
  hat('Kostenträger:⏎Name;IK;Kasse;Status⏎Brennecke, Ottilie;108310400;AOK Niedersachsen;stationär',
    ['PATIENT:Brennecke, Ottilie:sicher', 'KRANKENKASSE:108310400:sicher', 'KRANKENKASSE:AOK Niedersachsen:sicher'], [/Name|IK;|Status|stationär/]);
  hat('Patient:⏎Name|Station⏎Henrike Seefeld|4B', ['PATIENT:Henrike Seefeld:sicher', 'STATION:4B:sicher'], [/:Name:/]);
  // ein Wert darunter bleibt ein Wert
  hat('Kostenträger:⏎AOK Bayern', ['KRANKENKASSE:AOK Bayern:sicher']);
  hat('Kasse: Barmer', ['KRANKENKASSE:Barmer:sicher']);
});

// Version 1.5.2: Rückmeldungen 21–28 (falsche Treffer mit v1.5.0, übersehene Stellen)
const leer = (s: string) => assert.deepEqual(mitStufe(s), [], s);

test('21: Etikett „Einrichtung:“/„Träger:“ mit einem Satz als Wert ist keine Einrichtung', () => {
  leer('Einrichtung: neue Möbel für das Büro');
  leer('Einrichtung: siehe Anleitung');
  leer('Träger: Stahlträger HEB 200');
});

test('22: Zahl nach „App.“, „Apparat“, „Probe“, „DVR“ mit Einheit, Zählwort oder zu wenigen Ziffern', () => {
  leer('App. 12 Tabletten täglich');
  leer('Die Apparat 3000 Serie wird eingestellt.');
  leer('Probe 12345 Stück entnommen');
  leer('DVR 123 Kanäle');
});

test('23: Einrichtungswort mit gewöhnlichem Wort mitten im Satz ist keine Einrichtung', () => {
  leer('Der Hotel Preis ist hoch.');
  leer('Bäckerei Produkte im Angebot');
  leer('Die Tagespflege Kosten steigen.');
  leer('Die Bewohner kommen ins Haus Montag früh.');
});

test('24: Wetterwort nach „bei“ ist kein Arbeitgeber', () => {
  leer('Fahrer bei Glatteis verunglückt');
});

test('25: Reiter (Register) und Treppenlifter sind keine Berufe', () => {
  leer('Die Anzeige ist Reiter und Liste zugleich.');
  leer('Sozialanamnese: Rollator, Treppenlifter');
});

test('26: Krankenkasse mit Punkt dahinter vollständig', () => {
  hat('Versichert bei der BKK Talaue.', ['KRANKENKASSE:BKK Talaue:sicher']);
});

test('27: Schornsteinfeger und Hufschmied nach „arbeitet als“', () => {
  hat('Er arbeitet als Schornsteinfeger.', ['BERUF:Schornsteinfeger:wahrscheinlich']);
  hat('Er arbeitet als Hufschmied.', ['BERUF:Hufschmied:wahrscheinlich']);
});

test('28: Name nach Dankformel mit Komma, Nachname zugleich Ort; unbekannter Name mit Rolle danach', () => {
  hat('Vielen Dank, Henrike Seefeld', ['PERSON:Henrike Seefeld:wahrscheinlich'], [/^ORT:/]);
  hat('Danke, Ottokar Wiesengrund, Wohnbereich 2', ['PERSON:Ottokar Wiesengrund:unsicher']);
});

test('Zur Kenntnis: Spaltenkopf „Charge“ ist keine Person; „Techniker bei Siemens“ ist keine Krankenkasse', () => {
  hat('Name⇥Charge⏎Klara Birkenfeld⇥X12', ['PATIENT:Klara Birkenfeld:sicher'], [/Charge/]);
  hat('Techniker bei Siemens', ['ARBEITGEBER:Siemens:wahrscheinlich'], [/^KRANKENKASSE:/]);
});

// ---- Version 1.5.4: Nr. 29–32 (Beispiele wörtlich aus der Rückmeldung)
const nichts = (s: string, typ?: RegExp) => {
  const f = mitStufe(s).filter((x) => !typ || typ.test(x));
  assert.deepEqual(f, [], `${JSON.stringify(s)}: ${f.join(' | ')}`);
};

test('29: ein gewöhnliches Wort nach „Einrichtung:“/„Träger:“ oder in der Spalte „Einrichtung“ ist EINRICHTUNG, unsicher', () => {
  for (const w of ['Sonnenhang', 'Morgenrot', 'Abendsonne', 'Regenbogen', 'Wiesengrund']) {
    assert.ok(mitStufe(`Einrichtung: ${w}`).includes(`EINRICHTUNG:${w}:unsicher`), w);
  }
  assert.ok(mitStufe('Träger: Sonnenhang').includes('EINRICHTUNG:Sonnenhang:unsicher'));
  assert.ok(mitStufe('Name⇥Einrichtung⏎Klara Birkenfeld⇥Sonnenhang').includes('EINRICHTUNG:Sonnenhang:unsicher'));
  // Begründung anders als bei sicher
  const f = erkenneStufe1('Einrichtung: Sonnenhang')[0];
  assert.match(f.begruendung, /nicht bestätigt/);
  assert.doesNotMatch(erkenneStufe1('Einrichtung: Haus Lindental')[0].begruendung, /^Wert nach „Einrichtung:“\/„Träger:“$/);
  // weiter wie bisher
  assert.ok(mitStufe('Einrichtung: Lindental').includes('EINRICHTUNG:Lindental:wahrscheinlich'));
  assert.ok(mitStufe('Einrichtung: St. Agnes').some((x) => x.startsWith('EINRICHTUNG:St. Agnes:')));
  // Gegenproben aus Nr. 21 gelten weiter
  nichts('Einrichtung: neue Möbel für das Büro', /^EINRICHTUNG/);
  nichts('Einrichtung: siehe Anleitung', /^EINRICHTUNG/);
  nichts('Träger: Stahlträger HEB 200', /^EINRICHTUNG/);
});

test('30: Passwort nur als ganzes Wort, gewöhnliches Wort ohne „:“/„=“ nie, Satz nach „:“ nie, keine Verfolgung', () => {
  nichts('Bitte Passwörter regelmäßig ändern.');
  nichts('Bitte das Passwort ändern. Wir ändern auch den Plan.');
  nichts('Das Passwort lässt sich zurücksetzen. Die Tür lässt sich öffnen.');
  nichts('Die Datei passwort.md öffnen');
  nichts('Passwort: mindestens acht Zeichen');
  assert.ok(mitStufe('Passwort: Herbst2026!').includes('PASSWORT:Herbst2026!:sicher'));
});

test('31: Etiketten mit unpassendem Wert ergeben keinen Fund', () => {
  for (const s of ['Arbeitgeber: unbekannt', 'Arbeitgeber: siehe Vertrag', 'Name: Pflichtfeld', 'Telefon: 8 bis 12 Uhr', 'Fax: 3 Seiten', 'Kasse: 20 Euro', 'Beruf: Schichtarbeit']) nichts(s);
  // Nachtrag 1.5.4: ein großgeschriebenes Wort in der Namensspalte kann ein seltener Nachname sein – unsicher statt kein Fund
  assert.deepEqual(mitStufe('Name⇥Größe⇥Farbe⏎Tisch⇥80⇥rot'), ['PATIENT:Tisch:unsicher']);
});

test('32: Nummer mit Einheit oder Frist danach ist keine Nummer, „Gramm“ kein Ort', () => {
  for (const s of ['Zimmer 20 Quadratmeter', 'Zimmer 3 Tage gebucht', 'Station 5 Minuten entfernt', 'Konto 12000 Euro überzogen', 'Probe 20250 Gramm', 'Einsendung 20251231 bis Jahresende']) nichts(s);
});

test('Zur Kenntnis 1.5.4: „sr:users“ ist keine Schwester; Gegenproben aus dem Auftrag werden weiter gefunden', () => {
  nichts('Der Hash sr:users enthält die Namen.');
  assert.ok(mitStufe('Einrichtung: Haus Lindental').some((x) => x.startsWith('EINRICHTUNG:Haus Lindental:')));
  assert.ok(mitStufe('Passwort: Herbst2026!').includes('PASSWORT:Herbst2026!:sicher'));
  assert.ok(mitStufe('Telefon: 0621 383-4418').includes('TELEFON:0621 383-4418:sicher'));
  assert.ok(mitStufe('Zimmer 312').includes('ZIMMER:312:sicher'));
  assert.ok(mitStufe('Station 4B').includes('STATION:4B:sicher'));
  assert.ok(mitStufe('Kasse: AOK Bayern').includes('KRANKENKASSE:AOK Bayern:sicher'));
  assert.ok(mitStufe('Arbeitgeber: Spedition Ostermann GmbH').includes('ARBEITGEBER:Spedition Ostermann GmbH:sicher'));
});

// ---------------------------------------------------------------- 1.6.1 (Auftrag 35, Teil A): Nr. 33 und 34

test('33: Passwort ohne Wert, Platzhalter, Zahl mit gezähltem Hauptwort ergeben keinen Fund', () => {
  for (const s of ['Passwort erforderlich!', 'Passwort vergessen?', 'Beruf: derzeit ohne', 'Name: N. N.', 'Fax: 2 Blatt', 'Kasse: 3 Kunden', 'Station 7 Haltestellen entfernt', 'Probe 20250 Milliliter']) nichts(s);
  // Gegenproben aus dem Auftrag: Etikett nach der Zahl, Rufnummer
  assert.ok(mitStufe('Station 7 Zimmer 3').includes('STATION:7:sicher'));
  assert.ok(mitStufe('Station 7 Zimmer 3').includes('ZIMMER:3:sicher'));
  assert.ok(mitStufe('Fax 0621 383-4419').includes('TELEFON:0621 383-4419:sicher'));
  assert.ok(mitStufe('Probe 2025-118 Labor Nord').includes('AUFTRAGSNUMMER:2025-118:sicher'));
});

test('34: ein großgeschriebenes Wort nach „Passwort ist/lautet“ ist ein Passwort, unsicher', () => {
  assert.deepEqual(mitStufe('Das Passwort ist Nordlicht'), ['PASSWORT:Nordlicht:unsicher']);
  assert.deepEqual(mitStufe('Das Passwort lautet Nordlicht'), ['PASSWORT:Nordlicht:unsicher']);
  // bisherige Fälle unverändert
  assert.ok(mitStufe('Passwort: Sonnenblume').includes('PASSWORT:Sonnenblume:sicher'));
  assert.ok(mitStufe('Passwort lautet Katze77').includes('PASSWORT:Katze77:sicher'));
});
