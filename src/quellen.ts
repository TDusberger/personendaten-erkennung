// Herkunft, Stand und Lizenz jeder Wortliste. Einzige Quelle dieser Angaben: LIZENZEN.md wird daraus geschrieben
// (npm run lizenzen:schreiben), Anwendungen zeigen die Liste an. Neue Liste → hier eintragen, sonst scheitert der Test.

export interface Quelle {
  was: string;
  quelle: string;
  stand: string;
  lizenz: string;
  url?: string;
  /** Lizenztext, der mitgeliefert werden muss (Datei in lizenztexte/) */
  lizenztext?: string;
  bearbeitet?: string;
  /** Dateien in src/woerterbuecher/ */
  dateien: string[];
}

const KEINE_KLASSIFIKATION =
  'Abgeleitete Wortliste, keine Klassifikation; die Klassifikationen selbst werden nicht verändert oder weitergegeben.';

export const QUELLEN: Quelle[] = [
  {
    was: 'Gemeindenamen',
    quelle: 'Statistisches Bundesamt (Destatis), Gemeindeverzeichnis-Informationssystem GV-ISys',
    stand: 'Gebietsstand 31.12.2024',
    lizenz: 'Datenlizenz Deutschland – Namensnennung – Version 2.0 (dl-de/by-2-0)',
    url: 'https://www.govdata.de/dl-de/by-2-0',
    bearbeitet:
      'Zusätze entfernt, Kurzformen ergänzt, in eindeutige und mehrdeutige Namen geteilt; für Ersatzwerte zusätzlich Postleitzahl und Bevölkerung je Gemeinde',
    dateien: ['gemeinden.ts', 'gemeinden-ersatz.ts'],
  },
  {
    was: 'Zusätzliche Vornamen',
    quelle: 'Open Data Berlin – Liste der häufigen Vornamen (Daten der Berliner Standesämter)',
    stand: 'Jahrgänge 2012–2023',
    lizenz: 'Creative Commons Namensnennung 3.0 Deutschland (CC BY 3.0 DE)',
    url: 'https://creativecommons.org/licenses/by/3.0/de/',
    bearbeitet: 'nur Namen mit mindestens 5 Nennungen; nur mit Kontext verwendet; für Ersatzwerte zusätzlich das Geschlecht (ab 90 % der Nennungen)',
    dateien: ['vornamen-berlin.ts', 'vornamen-geschlecht.ts'],
  },
  {
    was: 'Häufige deutsche Wörter',
    quelle: 'FrequencyWords, de_50k (Hermit Dave), Daten aus OpenSubtitles 2018',
    stand: 'Ausgabe 2018',
    lizenz: 'Creative Commons Namensnennung – Weitergabe unter gleichen Bedingungen 4.0 (CC BY-SA 4.0)',
    url: 'https://creativecommons.org/licenses/by-sa/4.0/deed.de',
    bearbeitet: 'Auszug aus den 20.000 häufigsten Einträgen ohne Namen; die bearbeitete Liste steht unter derselben Lizenz',
    dateien: ['haeufige-woerter.ts'],
  },
  {
    was: 'Englische Allgemeinwörter',
    quelle:
      'SCOWL (Spell Checker Oriented Word Lists), © 2000–2018 Kevin Atkinson; darin Daten aus WordNet 1.6 (© 1997 Princeton University), VarCon (© Kevin Atkinson, © Benjamin Titze) und Ispell (© 1993 Geoff Kuenning)',
    stand: 'Version 2020.12.07, Stufen 10–55',
    lizenz: 'Freie Lizenz: Nutzung, Änderung und Weitergabe erlaubt, Copyright- und Erlaubnisvermerk Pflicht (vollständiger Text)',
    lizenztext: 'SCOWL-Copyright.txt',
    bearbeitet:
      'nur Einzelwörter ab 4 Buchstaben; Eigennamen, Orte und Wörter, die auch deutsche Familiennamen sind, entfernt; dient allein dazu, englische Wörter nicht für Namen zu halten',
    dateien: ['englisch.ts'],
  },
  {
    was: 'Englische Wörter, die auch Namen sind',
    quelle: 'Wikidata, Datenobjekte „Familienname“ und „Vorname“',
    stand: 'Abruf 21.12.2026',
    lizenz: 'Creative Commons Zero 1.0 (CC0, gemeinfrei)',
    url: 'https://creativecommons.org/publicdomain/zero/1.0/deed.de',
    bearbeitet: 'nur Namen in lateinischer Schrift, die zugleich in der englischen Wortliste stehen; dient allein dazu, solche Wörter weiter als Namen zu behandeln',
    dateien: ['namensbremse.ts'],
  },
  {
    was: 'Berufsbezeichnungen',
    quelle: 'Wikidata, deutsche Bezeichnungen und weibliche Formen (P2521) der Datenobjekte „Beruf“ (Q28640) und „Tätigkeit“ (Q12737077)',
    stand: 'Abruf 29.12.2026',
    lizenz: 'Creative Commons Zero 1.0 (CC0, gemeinfrei)',
    url: 'https://creativecommons.org/publicdomain/zero/1.0/deed.de',
    bearbeitet:
      'nur Einzelwörter in lateinischer Schrift; Tätigkeits- und Sachwörter, Rollen („Spenderin“), Funktionen, medizinische Fachwörter außer Heilberufen und häufige Wörter ohne Berufsendung entfernt; gilt nur im Kontext („Beruf:“, „arbeitet als“) als Beruf',
    dateien: ['berufe-wikidata.ts'],
  },
  {
    was: 'Medizinisches Fachwörterbuch: Diagnosen- und Prozedurenwörter',
    quelle:
      'ICD-10-GM Version 2026 Alphabetisches Verzeichnis und OPS Version 2027 Alphabetisches Verzeichnis, herausgegeben vom Bundesinstitut für Arzneimittel und Medizinprodukte (BfArM) im Auftrag des Bundesministeriums für Gesundheit (BMG) unter Beteiligung der Arbeitsgruppe ICD des Kuratoriums für Fragen der Klassifikation im Gesundheitswesen (KKG). Das ICD-Alphabet ist auf Basis des Diagnosenthesaurus des Zentralinstituts für die kassenärztliche Versorgung (Zi), Berlin, entstanden. Die Erstellung erfolgt unter Verwendung der maschinenlesbaren Fassung des BfArM.',
    stand: 'ICD-10-GM 2026 (EDV-Fassung 26.09.2025), OPS 2027 (EDV-Fassung 06.11.2026)',
    lizenz: 'Downloadbedingungen des BfArM (amtliches Werk, §§ 5, 62, 63 UrhG; Quellenangabe Pflicht)',
    url: 'https://www.bfarm.de',
    bearbeitet: `${KEINE_KLASSIFIKATION} Nur einzelne Wörter (keine Codes, keine Katalogtexte); Personen- und Ortsnamen entfernt; dient allein dazu, Fachwörter nicht als möglichen Namen zu melden`,
    dateien: ['fachwoerter-bfarm-1.ts', 'fachwoerter-bfarm-2.ts'],
  },
  {
    was: 'Medizinisches Fachwörterbuch: seltene Erkrankungen und Eponyme',
    quelle:
      'Alpha-ID-SE, herausgegeben vom BfArM. Die Erstellung erfolgt unter Verwendung der maschinenlesbaren Fassung des Bundesinstituts für Arzneimittel und Medizinprodukte (BfArM). Für die in der Alpha-ID-SE enthaltenen Orpha-Kennnummern ist der Inhaber der Nutzungsrechte das INSERM US14 (Institut national de la santé et de la recherche médicale), 96, rue Didot, 75014 Paris, Frankreich.',
    stand: 'Version 2027 (EDV-Fassung 25.09.2026)',
    lizenz: 'Downloadbedingungen des BfArM (Quellenangabe Pflicht)',
    url: 'https://www.bfarm.de',
    bearbeitet: `${KEINE_KLASSIFIKATION} Nur einzelne Wörter (keine Codes, keine Orpha-Kennnummern); Personennamen aus Eponymen („X-Syndrom“, „Morbus X“) getrennt geführt und nur zusammen mit dem Fachbegriff geschützt`,
    dateien: ['fachwoerter-bfarm-1.ts', 'fachwoerter-bfarm-2.ts'],
  },
  {
    was: 'Medizinisches Fachwörterbuch: Wirkstoffe und Handelsnamen',
    quelle: '© European Medicines Agency – Liste der zentral zugelassenen Humanarzneimittel (Medicines report)',
    stand: 'Abruf Dezember 2026',
    lizenz: 'Wiederverwendung mit Quellenangabe erlaubt',
    url: 'https://www.ema.europa.eu',
    bearbeitet: 'nur Handelsnamen (erstes Wort) und Wirkstoffbezeichnungen, die nicht schon in den Wörtern der BfArM-Kataloge stehen',
    dateien: ['fachwoerter-ema.ts'],
  },
  {
    was: 'Medizinisches Fachwörterbuch: Arzneimittel- und Wirkstoffnamen',
    quelle: 'Wikidata, Datenobjekte zu Arzneimitteln und Wirkstoffen (mit ATC-Code, INN oder Wirkstoffangabe)',
    stand: 'Abruf 21.12.2026',
    lizenz: 'Creative Commons Zero 1.0 (CC0, gemeinfrei)',
    url: 'https://creativecommons.org/publicdomain/zero/1.0/deed.de',
    bearbeitet:
      'nur deutsche, englische und sprachübergreifende Bezeichnungen, davon Einzelwörter und erste Wörter; ohne Wörter, die auch Vor- oder Familienname oder Ort sind oder schon in einer anderen Liste stehen; dient allein dazu, Arzneinamen nicht als möglichen Namen zu melden',
    dateien: ['arzneimittel.ts'],
  },
  {
    was: 'Medizinisches Fachwörterbuch: Befund-, Pflege- und Anatomiesprache',
    quelle: 'OpenThesaurus – Synonyme und Assoziationen, © Daniel Naber (openthesaurus.de), Textversion',
    stand: 'Abruf Dezember 2026',
    lizenz: 'GNU Lesser General Public License 2.1 oder später (LGPL), wahlweise Creative Commons CC BY-SA 4.0 – wie die Quelle',
    url: 'https://www.gnu.org/licenses/old-licenses/lgpl-2.1.html',
    lizenztext: 'OpenThesaurus-LICENSE.txt',
    bearbeitet:
      'nur großgeschriebene Einzelwörter (Substantive), ohne Personen- und Ortsnamen und ohne Wörter der BfArM- und EMA-Listen; eigene Dateien, Erzeugung nachvollziehbar mit scripts/erzeuge-fachwoerter.ts im Paket personendaten-erkennung',
    dateien: ['fachwoerter-openthesaurus-1.ts', 'fachwoerter-openthesaurus-2.ts'],
  },
  {
    was: 'Medizinisch-biologische Fachwörter: Eiweiße, Gene, Zellen, Gewebe, Anatomie, Marker, Färbungen, Erreger',
    quelle: 'Wikidata, deutsche und englische Bezeichnungen und Aliasse ausgewählter Klassen und die Titel ihrer deutschen Wikipedia-Artikel; wissenschaftliche Namen von Erreger-Taxa mit deutscher Bezeichnung',
    stand: 'Abruf 31.12.2026',
    lizenz: 'Creative Commons Zero 1.0 (CC0, gemeinfrei)',
    url: 'https://creativecommons.org/publicdomain/zero/1.0/deed.de',
    bearbeitet:
      'nur Einzel- und Bindestrichwörter in lateinischer Schrift ab 4 Buchstaben (englische Bezeichnungen, Wikipedia-Titel und Gene ab 6), ohne Abkürzungen und Gensymbole; ohne Wörter, die auch Vor- oder Familienname oder Ort sind, ohne häufige und schon anderswo geführte Wörter; dient allein dazu, Fachwörter nicht als möglichen Namen zu melden; Erzeugung mit scripts/erzeuge-fachwoerter-wikidata.ts',
    dateien: ['fachwoerter-wikidata.ts'],
  },
  {
    was: 'Medizinisch-biologische Fachwörter mit Beugungsformen',
    quelle: 'Wiktionary, das freie Wörterbuch (de.wiktionary.org), Wiktionary-Autorinnen und -Autoren; öffentlicher Datenbank-Dump',
    stand: 'Dump vom 01.12.2026',
    lizenz: 'Creative Commons Namensnennung – Weitergabe unter gleichen Bedingungen 4.0 (CC BY-SA 4.0) – wie die Quelle',
    url: 'https://creativecommons.org/licenses/by-sa/4.0/deed.de',
    bearbeitet:
      'nur Stichwörter mit Fachgebietsangabe Medizin, Anatomie, Biologie, Biochemie, Pharmakologie, Mikrobiologie, Pathologie und verwandten Angaben und ihre Beugungsformen; Einzelwörter ab 4 Buchstaben, ohne Vor-, Familien- und Ortsnamen und ohne Wörter anderer Listen; eigene Datei, Erzeugung mit scripts/erzeuge-fachwoerter-wiktionary.ts im Paket personendaten-erkennung',
    dateien: ['fachwoerter-wiktionary.ts'],
  },
  {
    was: 'Kürzel von Markern aus Pathologie und Labor',
    quelle: 'Eigene Zusammenstellung aus allgemeinem Fachwissen (keine Datenbank oder geschützte Liste übernommen)',
    stand: 'Dezember 2026',
    lizenz: 'Teil des Projekts, keine fremde Lizenz',
    bearbeitet: 'nur für die Verdachtsstellen: diese Kürzel gelten nicht als Kennnummer, Handzeichen oder Stationskürzel',
    dateien: ['marker-kuerzel.ts'],
  },
  {
    was: 'Medizinische Eponyme, Hersteller- und Produktnamen',
    quelle: 'Eigene Zusammenstellung aus allgemeinem Fachwissen (keine Datenbank oder geschützte Liste übernommen)',
    stand: 'Dezember 2026',
    lizenz: 'Teil des Projekts, keine fremde Lizenz',
    bearbeitet: 'häufige Familiennamen, Städte und Allerweltswörter entfernt; nur als Schutz gegen falsche Ersetzung verwendet',
    dateien: ['eponyme-produkte.ts', 'erhalt.ts'],
  },
  {
    was: 'Übrige Listen (Vor- und Nachnamen, Städte, Krankenkassen, Einrichtungswörter, Berufe, allgemeine Wörter, englische Wendungen)',
    quelle: 'Eigene Zusammenstellung aus allgemeinem Wissen (keine Datenbank oder geschützte Liste übernommen)',
    stand: 'Dezember 2026',
    lizenz: 'Teil des Projekts, keine fremde Lizenz',
    dateien: ['vornamen.ts', 'nachnamen.ts', 'orte.ts', 'krankenkassen.ts', 'einrichtungen.ts', 'berufe.ts', 'allgemein.ts', 'englische-wendungen.ts'],
  },
];
