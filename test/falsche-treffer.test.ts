// Version 1.5.2: falsche Treffer aus Blindtests und älteren Prüfsets (Auftrag 30b).
// Je Muster eigene Varianten und Gegenproben, die weiter gefunden werden müssen. Nur erfundene Personen und Angaben.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { erkenneStufe1, ladeWoerterbuecher } from '../src/index.ts';

await ladeWoerterbuecher();
const T = (s: string) => s.replace(/⇥/g, '\t').replace(/⏎/g, '\n');
const mitStufe = (s: string) => erkenneStufe1(T(s)).map((x) => `${x.typ}:${x.text}:${x.sicherheit}`);
const hat = (s: string, erwartet: string[], nicht: RegExp[] = []) => {
  const f = mitStufe(s);
  for (const e of erwartet) assert.ok(f.includes(e), `${JSON.stringify(s)}: ${e} fehlt in ${f.join(' | ')}`);
  for (const n of nicht) assert.ok(!f.some((x) => n.test(x)), `${JSON.stringify(s)}: ${n} in ${f.join(' | ')}`);
  return f;
};
const ohne = (s: string, nicht: RegExp) => hat(s, [], [nicht]);

test('1: Etikett mit Satz als Wert – kein Fund; Eigenname oder Einrichtungswort allein höchstens wahrscheinlich', () => {
  ohne('Einrichtung: wird nächste Woche geliefert', /^EINRICHTUNG:/);
  ohne('Einrichtung: Schreibtisch und zwei Stühle', /^EINRICHTUNG:/);
  ohne('Einrichtung: laut Plan', /^EINRICHTUNG:/);
  ohne('Träger: Doppel-T-Träger aus Stahl', /^EINRICHTUNG:/);
  ohne('Träger: Holzbalken 12 cm', /^EINRICHTUNG:/);
  // Gegenproben: Einrichtungswort und Eigenname sicher; nur eines davon wahrscheinlich
  hat('Einrichtung: Wohngruppe Ahornweg', ['EINRICHTUNG:Wohngruppe Ahornweg:sicher']);
  hat('Träger: Sozialdienst Lahntal', ['EINRICHTUNG:Sozialdienst Lahntal:sicher']);
  hat('Einrichtung: Brücke Westerland', ['EINRICHTUNG:Brücke Westerland:wahrscheinlich']);
  hat('Träger: AWO Kreisverband Talheim', ['EINRICHTUNG:AWO Kreisverband Talheim:sicher']);
});

test('2: Zahl nach Durchwahl-, Proben- oder DVR-Etikett mit Einheit oder Sachwort – kein Fund', () => {
  ohne('App. 2 Kapseln morgens', /^TELEFON:/);
  ohne('Das Apparat 200 Modell ist defekt.', /^TELEFON:/);
  ohne('Probe 250 ml Urin', /AUFTRAGSNUMMER|PROBENNUMMER/);
  ohne('DVR 16 Kameras im Flur', /^VORGANGSNUMMER:/);
  ohne('Bitte 3 mal täglich App. 5 mg geben', /^TELEFON:/);
  // Gegenproben: echte Durchwahl und echte Nummern
  hat('Rückfragen unter App. 4471.', ['TELEFON:4471:sicher']);
  hat('Station 3 (App. 2231)', ['TELEFON:2231:sicher']);
  hat('erreichbar unter Apparat 2231', ['TELEFON:2231:sicher']);
  hat('DVR 0012345', ['VORGANGSNUMMER:0012345:sicher']);
});

test('3: Einrichtungswort mit gewöhnlichem Wort oder Zeitwort – kein Fund, Artikel nie Teil der Stelle', () => {
  ohne('Die Pension Kosten sind gestiegen.', /^EINRICHTUNG:/);
  ohne('Metzgerei Angebote der Woche', /^EINRICHTUNG:/);
  ohne('Die Kurzzeitpflege Plätze sind belegt.', /^EINRICHTUNG:/);
  ohne('Sie zieht ins Haus Freitag nachmittag.', /^EINRICHTUNG:/);
  // Gegenproben: Name am Satzende, nach "aus der", mit Eigenname oder Adresse
  hat('Sie kommt aus der Tagespflege Regenbogen.', ['EINRICHTUNG:Tagespflege Regenbogen:wahrscheinlich'], [/:Die /]);
  hat('Übernachtung im Hotel Krone · Marktplatz 3', ['EINRICHTUNG:Hotel Krone:wahrscheinlich']);
  hat('Er wohnt im Haus Morgenrot in Waldstadt.', [], [/Haus Morgenrot in/]);
});

test('4: Arbeitgeber braucht Eigenname, Rechtsform oder Firmenwort; Wetter-, Zustands- und Zeitwörter nie', () => {
  ohne('Fahrer bei Nebel ausgerutscht', /^ARBEITGEBER:/);
  ohne('Maurer bei Frost ohne Arbeit', /^ARBEITGEBER:/);
  ohne('Verkäufer bei Dienstbeginn erschöpft', /^ARBEITGEBER:/);
  ohne('Gärtner bei Regen unterwegs', /^ARBEITGEBER:/);
  // Gegenproben
  hat('Er ist Fahrer bei Spedition Ostermann.', ['ARBEITGEBER:Spedition Ostermann:wahrscheinlich']);
  hat('Techniker bei Siemens', ['ARBEITGEBER:Siemens:wahrscheinlich']);
});

test('5: Sachen mit Berufsendung keine Berufe; neue Endungen und Zeilenumbruch nach dem Auslöser', () => {
  ohne('Hilfsmittel: Rollator, Duschhocker, Badewannenlifter', /^BERUF:/);
  ohne('Der Filter ist Halter und Deckel zugleich.', /^BERUF:/);
  ohne('Versorgt mit Treppenlifter und Rollstuhl', /^BERUF:/);
  // Gegenproben: neue Endungen und Umbruch
  hat('Er arbeitet als Platzwart.', ['BERUF:Platzwart:wahrscheinlich']);
  hat('Sie arbeitet als Gastwirtin.', ['BERUF:Gastwirtin:wahrscheinlich']);
  hat('Von Beruf Werkzeugmacher', ['BERUF:Werkzeugmacher:wahrscheinlich']);
  hat('Sie war zuletzt⏎Gärtnermeisterin', ['BERUF:Gärtnermeisterin:wahrscheinlich']);
  hat('Beruf: arbeitslos', [], []);
  assert.ok(mitStufe('Beruf: arbeitslos').some((x) => x.startsWith('BERUF:arbeitslos')));
});

test('6: Name nach Gruß- oder Dankformel mit Komma, Nachname zugleich Ort', () => {
  hat('Viele Grüße, Lotte Freiburg', ['PERSON:Lotte Freiburg:wahrscheinlich'], [/^ORT:/]);
  hat('Danke, Sabine Speyer', ['PERSON:Sabine Speyer:wahrscheinlich'], [/^ORT:/]);
  hat('Vielen Dank Henrike Seefeld', ['PERSON:Henrike Seefeld:wahrscheinlich'], [/^ORT:/]);
  hat('Danke, Ottokar Wiesengrund, Pflege', ['PERSON:Ottokar Wiesengrund:unsicher']);
  // Gegenproben: zwei Orte nach der Formel bleiben Orte; Sachwörter sind kein Name
  hat('Viele Grüße, Mannheim Heidelberg', ['ORT:Mannheim:wahrscheinlich', 'ORT:Heidelberg:wahrscheinlich'], [/^PERSON:/]);
  ohne('Vielen Dank, Rückmeldung folgt', /^PERSON:/);
});

test('7: Doppelinitial gehört ganz zum Namen', () => {
  hat('Dr. med. H.-J. Krause', ['ARZT:Dr. med. H.-J. Krause:wahrscheinlich']);
  hat('H.-J. Krause kam zur Visite', ['PERSON:H.-J. Krause:wahrscheinlich']);
  hat('Frau A.-K. Lindqvist', ['PATIENT:A.-K. Lindqvist:wahrscheinlich']);
  hat('Herr K.-H. Brenner, geb. 1950', ['PATIENT:K.-H. Brenner:wahrscheinlich']);
  // Gegenprobe: einfache Initiale wie bisher
  hat('Dr. H. Krause', ['ARZT:Dr. H. Krause:wahrscheinlich']);
});

test('9a: Titel und Dienststellung sind nie Namen und unter Unterschriften kein Beruf', () => {
  hat('Sehr geehrter Herrn Professor Dr. Lindqvist,', ['ARZT:Dr. Lindqvist:wahrscheinlich'], [/Professor/]);
  hat('an Frau Professorin Seefeld', ['PATIENT:Seefeld:wahrscheinlich'], [/Professorin/]);
  hat('Herrn Doktor Lindqvist', ['PATIENT:Lindqvist:wahrscheinlich'], [/Doktor/]);
  hat('Mit freundlichen Grüßen⏎⏎Dr. Ottmar Brenner⏎(Chefarzt)', ['ARZT:Dr. Ottmar Brenner:wahrscheinlich'], [/^BERUF:/]);
  hat('Dr. Lena Seefeld (Oberärztin)', ['ARZT:Dr. Lena Seefeld:wahrscheinlich'], [/^BERUF:|^ORT:/]);
  hat('Dr. Brenner, Oberarzt, Hernienzentrum', ['ARZT:Dr. Brenner:wahrscheinlich'], [/Hernienzentrum/]);
  // Gegenproben: Beruf in Klammern nach einem Angehörigen; Ortszusatz in Klammern
  hat('Ehemann Konrad Ulmenhof (Lehrer)', ['BERUF:Lehrer:wahrscheinlich']);
  hat('wohnt in Halle (Saale)', ['ORT:Halle (Saale):wahrscheinlich']);
  hat('Oberarzt, Brenner', ['ARZT:Brenner:wahrscheinlich']);
});

test('9b: Bank vor IBAN/BIC und Registergericht vor HRB/HRA sind keine Einrichtung', () => {
  ohne('Sparkasse Freiburg · IBAN DE12 3456 7890 1234 5678 90', /^EINRICHTUNG:/);
  ohne('Amtsgericht Freiburg HRB 708114', /^EINRICHTUNG:/);
  ohne('Registergericht: Amtsgericht Mannheim, HRA 4471', /^EINRICHTUNG:/);
  ohne('Volksbank Rhein-Neckar eG, BIC GENODE61MA2', /^EINRICHTUNG:/);
  // Gegenproben: Arbeitgeber, Klinik vor IBAN, Gericht im Satz
  hat('Der Patient arbeitet bei der Sparkasse Freiburg.', ['ARBEITGEBER:Sparkasse Freiburg:wahrscheinlich']);
  hat('Klinikum Rheinaue · IBAN DE12 3456 7890 1234 5678 90', ['EINRICHTUNG:Klinikum Rheinaue:wahrscheinlich']);
  hat('Verhandlung am Amtsgericht Freiburg wegen Betreuung', ['EINRICHTUNG:Amtsgericht Freiburg:wahrscheinlich']);
});

test('9c: „Ort, Datum“ nur mit Ortsnamen', () => {
  ohne('Chat Teams, 14.03.25', /^ORT:/);
  ohne('Telefonnotiz Pforte, 14.03.2025', /^ORT:/);
  ohne('Protokoll, 14.03.2025', /^ORT:/);
  ohne('Übergabe Frühdienst, 02.05.2025', /^ORT:/);
  // Gegenproben: Ort aus der Liste, zweiteiliger Ort, unbekannter Ort mit Ortsendung oder ohne Sachwort
  hat('Freiburg, 14.03.2025', ['ORT:Freiburg:wahrscheinlich']);
  hat('Bad Wimpfen, 14.03.2025', ['ORT:Bad Wimpfen:wahrscheinlich']);
  hat('Lindqvisthausen, 14.03.2025', ['ORT:Lindqvisthausen:wahrscheinlich']);
  hat('Ostervelde, den 14.03.2025', ['ORT:Ostervelde:wahrscheinlich']);
});

test('9d: Sach- und Etikettwörter nie als Person, nie verfolgt', () => {
  ohne('Lebt mit Ehefrau, Pflegegrad 3.', /^ANGEHOERIGER:/);
  ohne('Lebt mit Tochter, Wohnung im 2. OG.', /^ANGEHOERIGER:/);
  ohne('Patientin: Anna Fall⏎Fall 1: Sturz', /:Fall:/);
  hat('Name⇥Hersteller⇥PZN⏎Klara Birkenfeld⇥Medac⇥01234567', ['PATIENT:Klara Birkenfeld:sicher'], [/Hersteller|PZN/]);
  // Gegenproben: Name mit Anrede nach Komma; unbekannter Name ohne Komma
  hat('Die Tochter, Frau Hesselbach-Krieg, wünscht Rückruf', ['ANGEHOERIGER:Hesselbach-Krieg:wahrscheinlich']);
  hat('Ehefrau Wiesengrund', ['ANGEHOERIGER:Wiesengrund:unsicher']);
});
