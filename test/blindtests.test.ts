// Version 1.5.0: Lücken aus Blindtests (Auftrag 30). Je Muster eigene Varianten und Gegenproben; die Beispiele im Auftrag
// waren erfunden, die Regeln sind allgemein. Nur erfundene Personen, Einrichtungen und Nummern.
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

test('1a: Einrichtungswort mit Eigenname (Residenz, Pflegeformen, Verbindungswort groß)', () => {
  enthaelt('Bewohnerin der Seniorenresidenz Am Weidengrund', 'EINRICHTUNG:Seniorenresidenz Am Weidengrund');
  enthaelt('Aufnahme aus der Tagespflege Regenbogen', 'EINRICHTUNG:Tagespflege Regenbogen');
  enthaelt('Rückverlegung ins Pflegeheim Abendfrieden', 'EINRICHTUNG:Pflegeheim Abendfrieden');
  enthaelt('Wohnstift Kastanienhof, Zimmer 12', 'EINRICHTUNG:Wohnstift Kastanienhof');
  enthaelt('Aushilfe im Gasthof Zum Hirschen', 'EINRICHTUNG:Gasthof Zum Hirschen');
  // Gegenproben: Gattung ohne Namen bleibt
  for (const s of ['Kurzzeitpflege ist beantragt.', 'Rückkehr ins Pflegeheim geplant.', 'Reha-Klinik ab Montag', 'Tagespflege zweimal pro Woche']) ohne(s, /^EINRICHTUNG:/);
});

test('1b: "Haus" mit Namen im Wohn- oder Pflegezusammenhang', () => {
  enthaelt('Sie zieht nächste Woche ins Haus Abendrot.', 'EINRICHTUNG:Haus Abendrot');
  enthaelt('lebt seit 2019 im Haus Rosengarten Nordheim', 'EINRICHTUNG:Haus Rosengarten Nordheim');
  enthaelt('Entlassung zurück ins Haus Lindenhof', 'EINRICHTUNG:Haus Lindenhof');
  for (const s of ['wohnt im Haus der Tochter', 'Haus- und Facharzt informiert', 'lebt allein im Haus', 'wohnt im Haus Nr. 4', 'Haus 3, Station 2', 'Der Hausbesuch im Haus Ihrer Tochter']) ohne(s, /^EINRICHTUNG:/);
  // Ohne Wohn- oder Pflegezusammenhang nicht ("Haus Müller" als Familienname gehört der Namensregel)
  ohne('Das Haus Morgenrot ist ein Roman.', /^EINRICHTUNG:/);
});

test('1c: Krankenhaus mit Träger und Verbindungswort', () => {
  enthaelt('Verlegung ins Krankenhaus vom Guten Hirten St. Martha', 'EINRICHTUNG:Krankenhaus vom Guten Hirten St. Martha');
  enthaelt('Krankenhaus der Barmherzigen Brüder Talstadt', 'EINRICHTUNG:Krankenhaus der Barmherzigen Brüder Talstadt');
  enthaelt('Bericht des Diakoniekrankenhauses Bethanien-Nord', 'EINRICHTUNG:Diakoniekrankenhauses Bethanien-Nord');
  for (const s of ['Klinik für Kardiologie', 'Klinik für Innere Medizin und Geriatrie', 'Praxis der Tochter']) ohne(s, /^EINRICHTUNG:/);
});

test('1d: Name nach Verbundwort', () => {
  enthaelt('Befund vom Laborverbund Südwest-Analytik', 'EINRICHTUNG:Laborverbund Südwest-Analytik');
  enthaelt('Mitglied im Praxisnetz Saaraue', 'EINRICHTUNG:Praxisnetz Saaraue');
  enthaelt('Ärzteverbund Oberwald', 'EINRICHTUNG:Ärzteverbund Oberwald');
  ohne('Das Netzwerk Gesundheit tagt.', /^EINRICHTUNG:/);
});

test('1e: Feld "Einrichtung:", "Träger:", "Betreuungsverein:"', () => {
  enthaelt('Einrichtung: Wohngruppe Ahornweg', 'EINRICHTUNG:Wohngruppe Ahornweg');
  enthaelt('Träger: Sozialdienst Lahntal', 'EINRICHTUNG:Sozialdienst Lahntal');
  enthaelt('Betreuungsverein: Brücke Westerland', 'EINRICHTUNG:Brücke Westerland');
  for (const s of ['Einrichtung: Kardiologie', 'Träger: Caritas', 'Einrichtung: keine']) ohne(s, /^EINRICHTUNG:/);
});

test('1f: Fachrichtung mit Lage und Ort als Praxisname', () => {
  enthaelt('Befund der Radiologie am Schlossplatz Bruchsal', 'EINRICHTUNG:Radiologie am Schlossplatz Bruchsal');
  enthaelt('Überweisung an Dermatologie im Zentrum Speyer', 'EINRICHTUNG:Dermatologie im Zentrum Speyer');
  enthaelt('Kardiologie am Rathaus Landau', 'EINRICHTUNG:Kardiologie am Rathaus Landau');
  for (const s of ['Radiologie im 2. OG', 'Kardiologie im Verlauf Mainz', 'Neurologie am Montag Mannheim']) ohne(s, /^EINRICHTUNG:(?:Radiologie|Kardiologie|Neurologie)/);
  // Abteilung in einer Einrichtung: die Fachrichtung bleibt stehen
  enthaelt('Neurologie im Klinikum Mannheim', 'EINRICHTUNG:Klinikum Mannheim');
});

test('1g: Sportverein', () => {
  enthaelt('Trainer beim SV Moorwiesen', 'EINRICHTUNG:SV Moorwiesen');
  enthaelt('spielt Handball im TSV Oberried 1898', 'EINRICHTUNG:TSV Oberried 1898');
  enthaelt('Fan des 1. FC Kranichfeld', 'EINRICHTUNG:1. FC Kranichfeld');
  for (const s of ['SV Nr. 123', 'im TV Programm', 'nach FC Untersuchung']) ohne(s, /^EINRICHTUNG:/);
});

test('1h: Arbeitgeber nach Beruf', () => {
  enthaelt('Lagerist bei Spedition Kranzberger', 'ARBEITGEBER:Spedition Kranzberger');
  enthaelt('Verkäuferin im Autohaus Wendling', 'ARBEITGEBER:Autohaus Wendling');
  enthaelt('Maler bei Malerbetrieb Oschatz', 'ARBEITGEBER:Malerbetrieb Oschatz');
  for (const s of ['Lehrer im Ruhestand', 'Maurer bei der Firma', 'Oberarzt im Klinikum Talheim']) ohne(s, /^ARBEITGEBER:/);
});

test('2a: Titel + Initiale + Nachname ist ARZT, auch wenn der Nachname ein Wort ist', () => {
  for (const s of ['Dr. med. K. Herz', 'gez. Dr. B. Lunge', 'Prof. Dr. T. Wolf']) assert.ok(funde(s).some((x) => /^ARZT:.*\p{Lu}\. \p{Lu}\p{Ll}+$/u.test(x)), `${s}: ${funde(s).join(' | ')}`);
  for (const s of ['Dr. med. K. Morgen', 'Dr. K. Marcumar', 'Dr. K. Klinik']) ohne(s, /^ARZT:/);
});

test('2b: Grußformel – mit Listenvorname ein Name, sonst nur mit Rolle danach (unsicher)', () => {
  enthaelt('Danke, Jonas Brunnhuber', 'PERSON:Jonas Brunnhuber');
  enthaelt('Beste Grüße⏎Raluca Iordache, Wohnbereich 3', 'PERSON:Raluca Iordache');
  assert.equal(sicherheit('Beste Grüße⏎Raluca Iordache, Wohnbereich 3', 'Raluca Iordache'), 'unsicher');
  enthaelt('Vielen Dank! Oana Mureșan (Nachtdienst)', 'PERSON:Oana Mureșan');
  for (const s of ['Danke, Liebe Kollegen', 'Viele Grüße⏎Ihr Praxisteam', 'Herzlich Willkommen', 'Gute Besserung', 'Danke Großes Blutbild']) ohne(s, /^(?:PERSON|PATIENT|ARZT):/);
});

test('2c: Kürzel in Spalten wie Impfarzt, geprüft von, Unterschrift', () => {
  enthaelt('Datum⇥Impfstoff⇥Impfarzt⏎03.04.2025⇥Comirnaty⇥KLM', 'PERSONAL:KLM');
  enthaelt('Datum;Maßnahme;geprüft von⏎03.04.2025;Verbandwechsel;TR', 'PERSONAL:TR');
  enthaelt('Datum⇥Unterschrift⏎03.04.2025⇥AWe', 'PERSONAL:AWe');
});

test('2d: Initialen nach Patient(in), Pat., Fall N:, Anrede', () => {
  enthaelt('2. Patientin F.R. (64) mit Synkope', 'PATIENT:F.R.');
  enthaelt('Fallbeispiel 4: H.-P. W., 52 Jahre', 'PATIENT:H.-P. W.');
  enthaelt('Pat. T.K. kommt zur Kontrolle.', 'PATIENT:T.K.');
  enthaelt('Fall 3: Herr J.S. (77)', 'PATIENT:J.S.');
  for (const s of ['Patient mit EKG und CT', 'Fall 1: CT und MRT', 'Pat. ASS 100', 'Patient i.v. versorgt', 'Fall 2: z.B. Sturz']) ohne(s, /^(?:PATIENT|PERSON):/);
});

test('3a: Gemischte Nummern nach Proben-, Auftrags-, Labor-, Barcode-, Einsendeetikett', () => {
  enthaelt('Probennummer QX-25/04471', 'AUFTRAGSNUMMER:QX-25/04471');
  enthaelt('Auftragsnr. MB 3318-207', 'AUFTRAGSNUMMER:MB 3318-207');
  enthaelt('Barcode: 44 1207 9935', 'AUFTRAGSNUMMER:44 1207 9935');
  enthaelt('Probe RT-71/0042 eingegangen', 'AUFTRAGSNUMMER:RT-71/0042');
  enthaelt('Einsendung 2026/55190', 'AUFTRAGSNUMMER:2026/55190');
  ohne('Barcode: 44 1207 9935', /^TELEFON:/);
  for (const s of ['Probe 100 ml', 'Probe vom 03.04.2026']) ohne(s, /^AUFTRAGSNUMMER:/);
});

test('3b: Durchwahl allein ist TELEFON', () => {
  enthaelt('bitte App. 4417 anrufen', 'TELEFON:4417');
  enthaelt('Durchwahl 318', 'TELEFON:318');
  enthaelt('Apparat -2290', 'TELEFON:-2290');
  enthaelt('DW 77', 'TELEFON:77');
  for (const s of ['Durchwahl bitte ab 14 Uhr', 'Bewegungsapparat 2 Jahre', 'die App. 12 Mal geöffnet']) ohne(s, /^TELEFON:/);
});

test('3c: Österreichische SVNR ist KVNR, DVR eine Kennnummer', () => {
  enthaelt('SVNR 4471 230385', 'KVNR:4471 230385');
  enthaelt('SV-Nr.: 1209 011277', 'KVNR:1209 011277');
  enthaelt('Sozialversicherungsnummer 7730150992', 'KVNR:7730150992');
  enthaelt('DVR 0094417', 'VORGANGSNUMMER:0094417');
  enthaelt('DVR-Nr.: 3001288', 'VORGANGSNUMMER:3001288');
  ohne('SVNR folgt', /^KVNR:/);
});

test('4: Stationen mit Leerzeichen und Stationsarten', () => {
  enthaelt('Verlegung auf Station H 2 A', 'STATION:H 2 A');
  enthaelt('Station M 5, Zimmer 3', 'STATION:M 5');
  enthaelt('Intensivstation N 1', 'STATION:N 1');
  enthaelt('weiter auf der IMC 4', 'STATION:4');
  enthaelt('Wachstation 2', 'STATION:2');
  for (const s of ['auf der 7', 'Intensivstation 3 Tage', 'IMC 2 Tage', 'Wetterstation 3', 'Station ab 3 Uhr']) ohne(s, /^STATION:/);
});

test('5: Beruf nach Beruf:, Sozialanamnese:, zuletzt, arbeitet/tätig als', () => {
  enthaelt('Sozialanamnese: Industriekauffrau, verheiratet', 'BERUF:Industriekauffrau');
  enthaelt('Sozialanamnese: ledig, Gerüstbauer, 1 Kind', 'BERUF:Gerüstbauer');
  enthaelt('zuletzt Fensterputzerin', 'BERUF:Fensterputzerin');
  enthaelt('arbeitet als Küchenhilfskraft', 'BERUF:Küchenhilfskraft');
  enthaelt('tätig als Polstermeisterin', 'BERUF:Polstermeisterin');
  enthaelt('Beruf: Orgelbauer', 'BERUF:Orgelbauer');
  for (const s of ['als Folge der Operation', 'als Notfall aufgenommen', 'Sozialanamnese: berentet, früher Raucher', 'Sozialanamnese: Nichtraucher, Witwer', 'zuletzt Fieber', 'zuletzt Erbrechen', 'Die Tochter kommt als Spenderin infrage.']) ohne(s, /^BERUF:/);
});

test('6: Teiltreffer ganz – Ort mit Zusatz, Kasse mit Region, Passwort', () => {
  enthaelt('wohnt in Ludwigshafen-Mundenheim', 'ORT:Ludwigshafen-Mundenheim');
  enthaelt('aus Neustadt an der Waldnaab', 'ORT:Neustadt an der Waldnaab');
  enthaelt('aus Bad Kranichfeld am Main', 'ORT:Bad Kranichfeld am Main');
  enthaelt('versichert bei der BKK Moorland', 'KRANKENKASSE:BKK Moorland');
  enthaelt('Kasse BKK Süd-Mitte', 'KRANKENKASSE:BKK Süd-Mitte');
  enthaelt('Passwort: Winter2027?', 'PASSWORT:Winter2027?');
  ohne('in Berlin am Morgen', /^ORT:Berlin am/);
  ohne('in Mannheim an der Klinik', /^ORT:Mannheim an/);
  ohne('versichert bei der AOK Bescheinigung', /^KRANKENKASSE:AOK Bescheinigung/);
});

test('7: Ungefähre Monatsangaben sind DATUM, relative bleiben', () => {
  enthaelt('seit Mitte Februar Husten', 'DATUM:Mitte Februar');
  enthaelt('Ende Sept. 2025 gestürzt', 'DATUM:Ende Sept. 2025');
  enthaelt('Anfang Juni Kontrolle', 'DATUM:Anfang Juni');
  for (const s of ['Mitte des Monats', 'Ende der Woche', 'Anfang des Jahres']) ohne(s, /^DATUM:/);
});

test('8: Nachname, der auch Ort ist, auf Etikett oder Armband ist Teil des Namens', () => {
  // Ohne Zusammenhang PERSON (im medizinischen Kontext PATIENT); wichtig: kein ORT
  for (const [s, name] of [['Henrike Seefeld 4711555', 'Henrike Seefeld'], ['Konrad Altenburg, 03.04.1938', 'Konrad Altenburg'], ['Greta Lindau 4471882 w', 'Greta Lindau']]) {
    assert.ok(funde(s).some((x) => x === `PERSON:${name}` || x === `PATIENT:${name}`), `${s}: ${funde(s).join(' | ')}`);
    ohne(s, /^ORT:/);
  }
});
