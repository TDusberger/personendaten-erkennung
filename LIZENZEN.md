# Lizenzen

<!-- Geschrieben von scripts/schreibe-lizenzen.ts aus src/quellen.ts – nicht von Hand ändern. -->

## Code

Der Programmcode steht unter der [MIT-Lizenz](LICENSE).

## Wortlisten

**Die MIT-Lizenz gilt nicht für die Wortlisten aus fremden Quellen.** Sie behalten die Lizenz ihrer Quelle, siehe unten;
jede erzeugte Datei nennt sie außerdem im Kopf. Wer das Paket weitergibt oder in eine Anwendung einbaut, muss diese
Angaben mitliefern (in Programmen: `import { QUELLEN } from 'personendaten-erkennung/quellen'`).

### Gemeindenamen

- **Quelle:** Statistisches Bundesamt (Destatis), Gemeindeverzeichnis-Informationssystem GV-ISys
- **Stand:** Gebietsstand 31.12.2024
- **Lizenz:** [Datenlizenz Deutschland – Namensnennung – Version 2.0 (dl-de/by-2-0)](https://www.govdata.de/dl-de/by-2-0)
- **Bearbeitet:** Zusätze entfernt, Kurzformen ergänzt, in eindeutige und mehrdeutige Namen geteilt; für Ersatzwerte zusätzlich Postleitzahl und Bevölkerung je Gemeinde
- **Dateien:** `src/woerterbuecher/gemeinden.ts`, `src/woerterbuecher/gemeinden-ersatz.ts`

### Zusätzliche Vornamen

- **Quelle:** Open Data Berlin – Liste der häufigen Vornamen (Daten der Berliner Standesämter)
- **Stand:** Jahrgänge 2012–2023
- **Lizenz:** [Creative Commons Namensnennung 3.0 Deutschland (CC BY 3.0 DE)](https://creativecommons.org/licenses/by/3.0/de/)
- **Bearbeitet:** nur Namen mit mindestens 5 Nennungen; nur mit Kontext verwendet; für Ersatzwerte zusätzlich das Geschlecht (ab 90 % der Nennungen)
- **Dateien:** `src/woerterbuecher/vornamen-berlin.ts`, `src/woerterbuecher/vornamen-geschlecht.ts`

### Häufige deutsche Wörter

- **Quelle:** FrequencyWords, de_50k (Hermit Dave), Daten aus OpenSubtitles 2018
- **Stand:** Ausgabe 2018
- **Lizenz:** [Creative Commons Namensnennung – Weitergabe unter gleichen Bedingungen 4.0 (CC BY-SA 4.0)](https://creativecommons.org/licenses/by-sa/4.0/deed.de)
- **Bearbeitet:** Auszug aus den 20.000 häufigsten Einträgen ohne Namen; die bearbeitete Liste steht unter derselben Lizenz
- **Dateien:** `src/woerterbuecher/haeufige-woerter.ts`

### Englische Allgemeinwörter

- **Quelle:** SCOWL (Spell Checker Oriented Word Lists), © 2000–2018 Kevin Atkinson; darin Daten aus WordNet 1.6 (© 1997 Princeton University), VarCon (© Kevin Atkinson, © Benjamin Titze) und Ispell (© 1993 Geoff Kuenning)
- **Stand:** Version 2020.12.07, Stufen 10–55
- **Lizenz:** Freie Lizenz: Nutzung, Änderung und Weitergabe erlaubt, Copyright- und Erlaubnisvermerk Pflicht (vollständiger Text)
- **Lizenztext (mitliefern):** [SCOWL-Copyright.txt](lizenztexte/SCOWL-Copyright.txt)
- **Bearbeitet:** nur Einzelwörter ab 4 Buchstaben; Eigennamen, Orte und Wörter, die auch deutsche Familiennamen sind, entfernt; dient allein dazu, englische Wörter nicht für Namen zu halten
- **Dateien:** `src/woerterbuecher/englisch.ts`

### Englische Wörter, die auch Namen sind

- **Quelle:** Wikidata, Datenobjekte „Familienname“ und „Vorname“
- **Stand:** Abruf 21.12.2026
- **Lizenz:** [Creative Commons Zero 1.0 (CC0, gemeinfrei)](https://creativecommons.org/publicdomain/zero/1.0/deed.de)
- **Bearbeitet:** nur Namen in lateinischer Schrift, die zugleich in der englischen Wortliste stehen; dient allein dazu, solche Wörter weiter als Namen zu behandeln
- **Dateien:** `src/woerterbuecher/namensbremse.ts`

### Berufsbezeichnungen

- **Quelle:** Wikidata, deutsche Bezeichnungen und weibliche Formen (P2521) der Datenobjekte „Beruf“ (Q28640) und „Tätigkeit“ (Q12737077)
- **Stand:** Abruf 29.12.2026
- **Lizenz:** [Creative Commons Zero 1.0 (CC0, gemeinfrei)](https://creativecommons.org/publicdomain/zero/1.0/deed.de)
- **Bearbeitet:** nur Einzelwörter in lateinischer Schrift; Tätigkeits- und Sachwörter, Rollen („Spenderin“), Funktionen, medizinische Fachwörter außer Heilberufen und häufige Wörter ohne Berufsendung entfernt; gilt nur im Kontext („Beruf:“, „arbeitet als“) als Beruf
- **Dateien:** `src/woerterbuecher/berufe-wikidata.ts`

### Medizinisches Fachwörterbuch: Diagnosen- und Prozedurenwörter

- **Quelle:** ICD-10-GM Version 2026 Alphabetisches Verzeichnis und OPS Version 2027 Alphabetisches Verzeichnis, herausgegeben vom Bundesinstitut für Arzneimittel und Medizinprodukte (BfArM) im Auftrag des Bundesministeriums für Gesundheit (BMG) unter Beteiligung der Arbeitsgruppe ICD des Kuratoriums für Fragen der Klassifikation im Gesundheitswesen (KKG). Das ICD-Alphabet ist auf Basis des Diagnosenthesaurus des Zentralinstituts für die kassenärztliche Versorgung (Zi), Berlin, entstanden. Die Erstellung erfolgt unter Verwendung der maschinenlesbaren Fassung des BfArM.
- **Stand:** ICD-10-GM 2026 (EDV-Fassung 26.09.2025), OPS 2027 (EDV-Fassung 06.11.2026)
- **Lizenz:** [Downloadbedingungen des BfArM (amtliches Werk, §§ 5, 62, 63 UrhG; Quellenangabe Pflicht)](https://www.bfarm.de)
- **Bearbeitet:** Abgeleitete Wortliste, keine Klassifikation; die Klassifikationen selbst werden nicht verändert oder weitergegeben. Nur einzelne Wörter (keine Codes, keine Katalogtexte); Personen- und Ortsnamen entfernt; dient allein dazu, Fachwörter nicht als möglichen Namen zu melden
- **Dateien:** `src/woerterbuecher/fachwoerter-bfarm-1.ts`, `src/woerterbuecher/fachwoerter-bfarm-2.ts`

### Medizinisches Fachwörterbuch: seltene Erkrankungen und Eponyme

- **Quelle:** Alpha-ID-SE, herausgegeben vom BfArM. Die Erstellung erfolgt unter Verwendung der maschinenlesbaren Fassung des Bundesinstituts für Arzneimittel und Medizinprodukte (BfArM). Für die in der Alpha-ID-SE enthaltenen Orpha-Kennnummern ist der Inhaber der Nutzungsrechte das INSERM US14 (Institut national de la santé et de la recherche médicale), 96, rue Didot, 75014 Paris, Frankreich.
- **Stand:** Version 2027 (EDV-Fassung 25.09.2026)
- **Lizenz:** [Downloadbedingungen des BfArM (Quellenangabe Pflicht)](https://www.bfarm.de)
- **Bearbeitet:** Abgeleitete Wortliste, keine Klassifikation; die Klassifikationen selbst werden nicht verändert oder weitergegeben. Nur einzelne Wörter (keine Codes, keine Orpha-Kennnummern); Personennamen aus Eponymen („X-Syndrom“, „Morbus X“) getrennt geführt und nur zusammen mit dem Fachbegriff geschützt
- **Dateien:** `src/woerterbuecher/fachwoerter-bfarm-1.ts`, `src/woerterbuecher/fachwoerter-bfarm-2.ts`

### Medizinisches Fachwörterbuch: Wirkstoffe und Handelsnamen

- **Quelle:** © European Medicines Agency – Liste der zentral zugelassenen Humanarzneimittel (Medicines report)
- **Stand:** Abruf Dezember 2026
- **Lizenz:** [Wiederverwendung mit Quellenangabe erlaubt](https://www.ema.europa.eu)
- **Bearbeitet:** nur Handelsnamen (erstes Wort) und Wirkstoffbezeichnungen, die nicht schon in den Wörtern der BfArM-Kataloge stehen
- **Dateien:** `src/woerterbuecher/fachwoerter-ema.ts`

### Medizinisches Fachwörterbuch: Arzneimittel- und Wirkstoffnamen

- **Quelle:** Wikidata, Datenobjekte zu Arzneimitteln und Wirkstoffen (mit ATC-Code, INN oder Wirkstoffangabe)
- **Stand:** Abruf 21.12.2026
- **Lizenz:** [Creative Commons Zero 1.0 (CC0, gemeinfrei)](https://creativecommons.org/publicdomain/zero/1.0/deed.de)
- **Bearbeitet:** nur deutsche, englische und sprachübergreifende Bezeichnungen, davon Einzelwörter und erste Wörter; ohne Wörter, die auch Vor- oder Familienname oder Ort sind oder schon in einer anderen Liste stehen; dient allein dazu, Arzneinamen nicht als möglichen Namen zu melden
- **Dateien:** `src/woerterbuecher/arzneimittel.ts`

### Medizinisches Fachwörterbuch: Befund-, Pflege- und Anatomiesprache

- **Quelle:** OpenThesaurus – Synonyme und Assoziationen, © Daniel Naber (openthesaurus.de), Textversion
- **Stand:** Abruf Dezember 2026
- **Lizenz:** [GNU Lesser General Public License 2.1 oder später (LGPL), wahlweise Creative Commons CC BY-SA 4.0 – wie die Quelle](https://www.gnu.org/licenses/old-licenses/lgpl-2.1.html)
- **Lizenztext (mitliefern):** [OpenThesaurus-LICENSE.txt](lizenztexte/OpenThesaurus-LICENSE.txt)
- **Bearbeitet:** nur großgeschriebene Einzelwörter (Substantive), ohne Personen- und Ortsnamen und ohne Wörter der BfArM- und EMA-Listen; eigene Dateien, Erzeugung nachvollziehbar mit scripts/erzeuge-fachwoerter.ts im Paket personendaten-erkennung
- **Dateien:** `src/woerterbuecher/fachwoerter-openthesaurus-1.ts`, `src/woerterbuecher/fachwoerter-openthesaurus-2.ts`

### Medizinisch-biologische Fachwörter: Eiweiße, Gene, Zellen, Gewebe, Anatomie, Marker, Färbungen, Erreger

- **Quelle:** Wikidata, deutsche und englische Bezeichnungen und Aliasse ausgewählter Klassen und die Titel ihrer deutschen Wikipedia-Artikel; wissenschaftliche Namen von Erreger-Taxa mit deutscher Bezeichnung
- **Stand:** Abruf 31.12.2026
- **Lizenz:** [Creative Commons Zero 1.0 (CC0, gemeinfrei)](https://creativecommons.org/publicdomain/zero/1.0/deed.de)
- **Bearbeitet:** nur Einzel- und Bindestrichwörter in lateinischer Schrift ab 4 Buchstaben (englische Bezeichnungen, Wikipedia-Titel und Gene ab 6), ohne Abkürzungen und Gensymbole; ohne Wörter, die auch Vor- oder Familienname oder Ort sind, ohne häufige und schon anderswo geführte Wörter; dient allein dazu, Fachwörter nicht als möglichen Namen zu melden; Erzeugung mit scripts/erzeuge-fachwoerter-wikidata.ts
- **Dateien:** `src/woerterbuecher/fachwoerter-wikidata.ts`

### Medizinisch-biologische Fachwörter mit Beugungsformen

- **Quelle:** Wiktionary, das freie Wörterbuch (de.wiktionary.org), Wiktionary-Autorinnen und -Autoren; öffentlicher Datenbank-Dump
- **Stand:** Dump vom 01.12.2026
- **Lizenz:** [Creative Commons Namensnennung – Weitergabe unter gleichen Bedingungen 4.0 (CC BY-SA 4.0) – wie die Quelle](https://creativecommons.org/licenses/by-sa/4.0/deed.de)
- **Bearbeitet:** nur Stichwörter mit Fachgebietsangabe Medizin, Anatomie, Biologie, Biochemie, Pharmakologie, Mikrobiologie, Pathologie und verwandten Angaben und ihre Beugungsformen; Einzelwörter ab 4 Buchstaben, ohne Vor-, Familien- und Ortsnamen und ohne Wörter anderer Listen; eigene Datei, Erzeugung mit scripts/erzeuge-fachwoerter-wiktionary.ts im Paket personendaten-erkennung
- **Dateien:** `src/woerterbuecher/fachwoerter-wiktionary.ts`

### Kürzel von Markern aus Pathologie und Labor

- **Quelle:** Eigene Zusammenstellung aus allgemeinem Fachwissen (keine Datenbank oder geschützte Liste übernommen)
- **Stand:** Dezember 2026
- **Lizenz:** Teil des Projekts, keine fremde Lizenz
- **Bearbeitet:** nur für die Verdachtsstellen: diese Kürzel gelten nicht als Kennnummer, Handzeichen oder Stationskürzel
- **Dateien:** `src/woerterbuecher/marker-kuerzel.ts`

### Medizinische Eponyme, Hersteller- und Produktnamen

- **Quelle:** Eigene Zusammenstellung aus allgemeinem Fachwissen (keine Datenbank oder geschützte Liste übernommen)
- **Stand:** Dezember 2026
- **Lizenz:** Teil des Projekts, keine fremde Lizenz
- **Bearbeitet:** häufige Familiennamen, Städte und Allerweltswörter entfernt; nur als Schutz gegen falsche Ersetzung verwendet
- **Dateien:** `src/woerterbuecher/eponyme-produkte.ts`, `src/woerterbuecher/erhalt.ts`

### Übrige Listen (Vor- und Nachnamen, Städte, Krankenkassen, Einrichtungswörter, Berufe, allgemeine Wörter, englische Wendungen)

- **Quelle:** Eigene Zusammenstellung aus allgemeinem Wissen (keine Datenbank oder geschützte Liste übernommen)
- **Stand:** Dezember 2026
- **Lizenz:** Teil des Projekts, keine fremde Lizenz
- **Dateien:** `src/woerterbuecher/vornamen.ts`, `src/woerterbuecher/nachnamen.ts`, `src/woerterbuecher/orte.ts`, `src/woerterbuecher/krankenkassen.ts`, `src/woerterbuecher/einrichtungen.ts`, `src/woerterbuecher/berufe.ts`, `src/woerterbuecher/allgemein.ts`, `src/woerterbuecher/englische-wendungen.ts`

## Nicht enthalten

- Rohdaten der Quellen (Bezugsquellen: README.md)
- die Liste der zuzahlungsbefreiten Arzneimittel des GKV-Spitzenverbands und die ATC-Klassifikation des WIdO (aus nutzungsrechtlichen Gründen nicht verwendet)
