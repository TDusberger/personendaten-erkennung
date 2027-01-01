# Wortlisten: Inhalt und Bearbeitung

Quelle, Stand und Lizenz jeder Liste stehen in [LIZENZEN.md](../LIZENZEN.md), Bezugsquellen der Rohdaten in der
[README](../README.md). Hier steht, wie die Listen aus den Rohdaten entstehen und wofür sie dienen. „Verdachtsstellen“ sind
Stellen, die eine Anwendung (z. B. der Anonymisierer) zum Prüfen vorlegt, ohne sie zu ersetzen.

## Gemeinden, Berliner Vornamen, häufige Wörter

**Bearbeitung `gemeinden.ts`:**

- nur Satzart 60 (Gemeinden), 10.959 Gemeinden;
- Zusätze entfernt („, Stadt“, „, Hansestadt“, Klammern wie „Essen (Oldenburg)“);
- Kurzformen ergänzt („Frankfurt“ aus „Frankfurt am Main“, „Weiler“ aus „Weiler bei Monzingen“);
- Städte, die schon in `orte.ts` stehen, ausgelassen;
- aufgeteilt in **9.815 eindeutige** und **465 mehrdeutige** Namensformen.

Als mehrdeutig gilt ein einwortiger Gemeindename, der zugleich in einer der folgenden Listen steht:

- ein gewöhnliches deutsches Wort (Häufigkeitsliste, siehe unten);
- ein Name aus `vornamen.ts`/`nachnamen.ts`;
- ein Fach- oder Allgemeinwort aus den eigenen Listen;
- oder der Name ist höchstens 4 Buchstaben lang.

Beispiele: Weil, Linden, Kreuz, Lage, Laufen, Roth.

Mehrdeutige Gemeinden zählen nur mit Kontext („in“, „aus“, „nach“, „wohnhaft in“, „Wohnort:“, PLZ davor).

**Bearbeitung `vornamen-berlin.ts`:**

- nur Namen mit mindestens 5 Nennungen über alle Jahre und Bezirke;
- keine Bindestrich-Doppelnamen;
- Namen aus `vornamen.ts` ausgelassen;
- 1.357 + 980 zusätzliche Vornamen.

Alle Namen aus dieser Liste zählen **nur mit folgendem Nachnamen oder Kontext**, nie allein. Grund: Die
Liste enthält auch Wörter wie „Selen“, die im medizinischen Text etwas anderes bedeuten.

**Bearbeitung `gemeinden-ersatz.ts`**`):

- dieselbe Quelle wie `gemeinden.ts` (Gemeindeverzeichnis GV-ISys, Stand 31.12.2024, dl-de/by-2-0);
- je Gemeinde: Name (ohne Zusätze), Postleitzahl, Bevölkerung, ob als Ersatzort wählbar (eindeutiger Name aus
  `gemeinden.ts` oder `orte.ts`, nur Buchstaben, Leerzeichen und Bindestrich, höchstens 24 Zeichen), Kurzformen;
- 10.757 Gemeinden (Gemeinden ohne Postleitzahl im Verzeichnis ausgelassen);
- Zweck: Ersatzort ähnlicher Größe (Faktor 2) und eine zum Ersatzort passende Postleitzahl (gleiche erste zwei Ziffern).

**Bearbeitung `vornamen-geschlecht.ts`**:

- dieselbe Quelle wie `vornamen-berlin.ts` (Open Data Berlin, 2012–2023, CC BY), Spalte `geschlecht`;
- ein Vorname gilt als weiblich bzw. männlich, wenn mindestens 90 % von mindestens 5 Nennungen auf ein Geschlecht entfallen;
- 1.509 weibliche, 1.515 männliche Vornamen;
- Zweck: Ersatzvorname gleichen Geschlechts (vor allem bei Namen, die nicht in `vornamen.ts` stehen).

**Bearbeitung `haeufige-woerter.ts`** (nachgeladen):

- aus den 20.000 häufigsten Einträgen von *FrequencyWords* `de_50k.txt`, nur Wörter aus mindestens 4 Kleinbuchstaben;
- ohne alle Vor- und Nachnamen der Namenslisten (auch der Berliner Vornamen);
- 17.932 Wörter, normalisiert (ä→ae …).
- Zweck: Ein großgeschriebenes Wort nach einem Rollenwort („Pflege: Abstrich“) ist kein Name, wenn es ein
  gewöhnliches Wort ist; ein verfolgter Name, der ein gewöhnliches Wort ist („Probe“), wird nur mit Anrede,
  Titel, Initiale oder angrenzendem Namensteil verfolgt.
- Dieselbe Liste dient beim Erzeugen weiterhin zur Einteilung „mehrdeutig“ bei Gemeinden und Vornamen.

## Medizinisches Fachwörterbuch

Vor der Aufteilung nach Quellen werden alle Wörter gemeinsam gefiltert. Jedes Wort steht in genau einer Datei: Wörter der
BfArM-Kataloge in `fachwoerter-bfarm-1/2.ts`, weitere aus der EMA-Liste in `fachwoerter-ema.ts`, nur der Rest aus OpenThesaurus in
`fachwoerter-openthesaurus-1/2.ts` (eigene Lizenz).

**Bearbeitung:**

- Ausgeliefert werden **nur einzelne Wörter** (klein, normalisiert ä→ae …, sortiert, vorderkodiert) – **keine Codes,
  keine Katalogzeilen, keine Orpha-Kennnummern, keine PZN oder Preise**. Die Kataloge selbst werden also nicht
  verändert weitergegeben.
- Kataloge: alle Wörter der Texte (Bindestrich-Wörter auch in Teilen), ab 4 Buchstaben.
- OpenThesaurus: nur großgeschriebene Einzelwörter (Substantive), ohne Klammerzusätze.
- EMA: nur Humanarzneimittel; Handelsname (erstes Wort) und Wirkstoff (INN, auch eingedeutscht: -ine → -in, -e weg).
- **Herausgefiltert:** alle Vor- und Nachnamen (auch mehrdeutige und Berliner Vornamen), Gemeinden und Orte (auch
  einzelne Wörter mehrwortiger Gemeindenamen) und Wörter aus `haeufige-woerter.ts` (stehen dort schon).
- **Katalog-Eponyme** (`EPONYME_KATALOG` in `fachwoerter-bfarm-1.ts`): Wörter vor „-Syndrom“, „-Krankheit“, „-Zeichen“ u. Ä.,
  nach „Morbus“, vor „'sche“ und – nur im OPS – nach „nach“; nur, wenn das Wort überwiegend in solchen Zusammenhängen
  vorkommt, kein OpenThesaurus-Substantiv ist, höchstens 12 Buchstaben hat und **nicht in den Namenslisten** steht.
  Sie werden bei der Erkennung **nur zusammen mit dem Fachbegriff** geschützt („X-Syndrom“, „X Syndrom“, „X'sche“, „nach X“),
  nie allein (Grund: kurze Katalog-Eponyme sind oft zugleich seltene Familiennamen).
- Umfang: 125.914 Wörter in fünf Dateien (jede unter der Chunk-Grenze von Vite), 601 Katalog-Eponyme.
- Verwendung: **nur** für die Verdachtsstellen: ein Wort aus dem Fachwörterbuch ist kein Namensverdacht –
  außer nach Anrede/Titel, nach einem Verwandtschaftswort, im Namensfeld, in der Unterschrift, nach einem
  Einrichtungswort und als Straßenname mit Hausnummer. Die Erkennung nutzt sie nur an einer Stelle: Ein Fachwort nach
  einem Vornamen gilt nicht als dessen Nachname.

## Arzneimittel- und Wirkstoffnamen aus Wikidata

`arzneimittel.ts`, 14.156 Wörter, 105 kB. Dient demselben Zweck wie das Fachwörterbuch, steht aber in einer eigenen Liste
(`W.arzneimittel`): **nur als ganzes Wort vergleichen.** Mit Beugungsendungen oder als Baustein zusammengesetzter Wörter ergaben
einige dieser Wörter Familiennamen, die dann nicht mehr gemeldet wurden.

- **Auswahl:** Datenobjekte mit ATC-Code, mit INN, „Wirkstoff in“ oder „hat Wirkstoff“, Unterklassen von Arzneimittel und
  pharmazeutisches Produkt, Medikamente zur Behandlung einer Krankheit. Objekte, die nur eine DrugBank-Nummer haben, fehlen
  absichtlich: überwiegend Laborchemikalien, sie verdoppeln die Liste fast ohne Nutzen.
- **Bezeichnungen:** Name, Aliasse und INN in Deutsch, Englisch und sprachübergreifend; davon das erste Wort (bei mehrteiligen
  Handelsnamen steht der Name vorn), ab 4 Buchstaben, ohne kurze Abkürzungen.
- **Herausgefiltert:** alle 792.723 Namensformen aus Wikidata (nicht nur die ausgelieferte Namensbremse), alle eigenen
  Namenslisten, Eponyme, Gemeinden und Orte – auch in Teilen von Bindestrich-Wörtern – sowie alles, was schon in einer anderen
  Liste steht. Ein Arzneiname, der zugleich ein Name ist, schützt also nicht.
- **Neu erzeugen**, wenn sich eine Namensliste oder eine andere Fachwortliste ändert.

## Fachlexikon: Eiweiße, Gene, Zellen, Erreger (seit 1.6.0)

Zwei nachgeladene Listen in einer eigenen Menge `W.fachlexikon`, **nur für die Verdachtsstellen**: Die Erkennung (Stufe 1)
liest sie nicht, `W.fachwoerter` bleibt unverändert. Abfrage mit `imFachlexikon(wort)` aus `/bausteine` (ganzes Wort, auch mit
Endung -s/-es/-n/-en/-e/-er/-ern; **nicht als Baustein zusammengesetzter Wörter** – sonst ergeben kurze Einträge Familiennamen). Seit 1.6.2 lädt sie `ladeFachlexikon()`, nicht mehr `ladeWoerterbuecher()`.

- **`fachwoerter-wikidata.ts`** (CC0, `npm run fachwoerter-wikidata:erzeugen`, 53.590 Wörter, 422 kB, gzip 186 kB):
  Bezeichnungen der Datenobjekte, die Instanz oder Unterklasse sind von Protein, Enzym, Hormon, Antikörper, Antigen, Zytokin,
  Gen, Zelltyp, Zelle, Gewebe, anatomischer Struktur, Organ, Proteinfamilie, Biomarker, Färbung, Färbetechnik, Farbstoff,
  Krankheitserreger; dazu Taxa mit deutscher Bezeichnung unterhalb von Bakterien, Pilzen, den vier Virus-Reichen, Faden- und
  Plattwürmern, Kinetoplastea, Diplomonadida, Trichomonadida, Plasmodium, Toxoplasma und Milben (deutsche Bezeichnung,
  Aliasse, wissenschaftlicher Name). Deutsche Bezeichnungen und Aliasse; **englische** Bezeichnungen und Aliasse und die Titel
  deutscher Wikipedia-Artikel, weil viele Marker in Wikidata keine deutsche Bezeichnung haben („Synaptophysin“, „Calretinin“,
  „brachyury“); „cyt…/cyst…“ zusätzlich als „zyt…/zyst…“.
- **`fachwoerter-wiktionary.ts`** (**CC BY-SA 4.0**, `npm run fachwoerter-wiktionary:erzeugen`, 9.403 Wörter, 60 kB): deutsche
  Stichwörter mit Fachgebiet Medizin, Anatomie, Biologie, Biochemie, Pharmakologie, Mikrobiologie, Pathologie und verwandten
  Angaben (Physiologie, Genetik, Zytologie, Histologie, Immunologie, Virologie, Hämatologie, Onkologie, Labor …) – als `{{K|…}}`,
  als kursive Angabe am Anfang einer Bedeutung oder belegt mit DocCheck oder Pschyrembel –, mit den Beugungsformen der
  Substantiv-Tabelle. Seiten mit Wortart Nachname, Vorname, Toponym oder Eigenname entfallen ganz. Braucht `bzip2` im Pfad.
- **Filter beider Listen** (`scripts/fachfilter.ts`): nur Einzel- und Bindestrichwörter in lateinischer Schrift ohne
  Großbuchstaben im Wortinneren (keine Gensymbole und Abkürzungen), ab 4 Buchstaben (englische Bezeichnungen, Wikipedia-Titel
  und Gene ab 6); ohne Vor- und Familiennamen (eigene Listen, Mehrdeutig-Listen, Namensbremse und alle Namensformen aus
  Wikidata, auch für jeden Teil eines Bindestrichworts), ohne Gemeinden und Orte, ohne häufige, allgemeine, Funktions- und
  englische Wörter und ohne Wörter, die schon im Fachwörterbuch stehen.

## Marker-Kürzel (seit 1.6.0)

`marker-kuerzel.ts`, eigene Zusammenstellung (CK7, CK5/6, Ki-67, TTF-1, CD20, PAX8, GATA3, HER2, PD-L1, MLH1, BRCA1/2 …),
im Hauptpaket (3 kB). `istMarkerKuerzel(wort)` aus `/bausteine` vergleicht ohne Groß-/Kleinschreibung, Leerzeichen und
Bindestriche; ein Kürzel ohne Ziffer oder Trennzeichen zählt erst ab 5 Buchstaben („ALK“, „PAX“, „HER“ nicht – zu leicht
Initialen oder Namen). Kürzel, die zugleich Namen sind (Giemsa, Grocott, Kongo, Calcitonin …), stehen nicht in der Liste.

## Englische Allgemeinwörter

- **Bearbeitung:** amerikanische und britische Einzelwörter ab 4 Buchstaben, klein geschrieben, sortiert, vorderkodiert;
  67.210 Wörter, 286 kB.
- **Herausgefiltert:** alles, was SCOWL als Eigennamen (bis Stufe 70) oder nur großgeschrieben (bis Stufe 50) führt, alle Vor-
  und Nachnamen, Gemeinden, Orte und Eponyme des Projekts und eine eigene Liste englischer
  Wörter, die auch deutsche Familiennamen sind (`DEUTSCHE_NAMEN` im Skript). Sieben Herkunftswörter („European“) sind ergänzt.
- **Verwendung:** Verdachtsstellen (nur ohne Namenskontext), Rückübersetzung und Erkennung,
  dort nur zusammen mit der Namensbremse (nächster Abschnitt).
- Wird eine Namensliste erweitert, die Datei neu erzeugen, danach auch `namensbremse.ts`.

## Namensbremse

- **Nur als Bremse:** Ein Wort aus dieser Liste gilt bei der Erkennung nie als „nur englisches Wort“ und wird weiter als Name
  ersetzt. **Nicht zur Erkennung von Namen verwenden** – die Liste enthält sehr viele gewöhnliche Wörter.
- **Umfang:** 7.225 Wörter, 31 kB. Aus Wikidata stammen 792.723 Namensformen. Nachgeschlagen werden nur Wörter, die in
  `englisch.ts` stehen; ausgeliefert wird deshalb nur die Schnittmenge. Das Ergebnis ist dasselbe wie mit der ganzen Liste.
- **Bearbeitung:** nur lateinische Schrift; Bezeichnungen in Deutsch, Englisch, Französisch, Spanisch, Niederländisch und
  sprachübergreifend sowie die Schreibweise der Ursprungssprache; mehrteilige Namen auch in Teilen; normalisiert (ä→ae …).
- **Nach jeder Änderung an `englisch.ts` neu erzeugen**, sonst fehlen neue Wörter in der Bremse.

**Handgepflegte Ergänzung:** `DIAGNOSE_BEGRIFFE` in `erhalt.ts` – häufige Diagnosen und
Befundwörter der Familienanamnese (Apoplex, Gicht, Krebs, Abstrich …). Nur im Kontext eines Verwandtschafts-
oder Rollenworts benutzt, damit „Herr Krebs“ weiterhin ein Name bleibt.

## Bewusst nicht aufgenommen: Abrechnungsziffern

Es gibt keine Liste gültiger GOÄ- oder EBM-Ziffern. Eine solche Liste würde fast jede kleine Zahl schützen, auch Patienten- und
Fallnummern. `src/stufe1/abrechnung.ts` entscheidet nur nach dem Zusammenhang. Der EBM-Katalog scheidet zusätzlich aus, weil
die Weitergabe der Stammdatei in einem öffentlichen Paket nicht geklärt ist.

## Eigene Zusammenstellungen

Diese Listen sind **eigene Zusammenstellungen** aus allgemeinem Wissen. Dazu gehören häufige Vor- und Familiennamen in Deutschland, größere Städte, Krankenkassen, medizinische Eponyme, Wirkstoffe, Laborparameter und übliche Abkürzungen sowie Hersteller- und Produktnamen von Medizinprodukten und Arzneimitteln. Urheberrechtlich geschützte Listen oder Datenbanken wurden nicht kopiert.

| Datei | Inhalt | Umfang (ca.) |
|---|---|--:|
| `vornamen.ts` | Vornamen verschiedener Herkunft; mehrdeutige Vornamen (z. B. Rose, Ernst, Frank) gesondert | 1.030 + 80 |
| `nachnamen.ts` | Familiennamen verschiedener Herkunft; mehrdeutige Nachnamen (z. B. Koch, Bauer, Engel) gesondert | 900 + 165 |
| `orte.ts` | deutsche Städte ab ca. 50.000 Einwohnern, Hauptstädte der Nachbarländer | 250 |
| `krankenkassen.ts` | gesetzliche und private Krankenversicherungen mit Kurzformen | 100 |
| `einrichtungen.ts` | Schlüsselwörter für Einrichtungen (Praxis, Klinikum, MVZ, Universitätsmedizin …) und Fachabteilungen | 230 |
| `berufe.ts` | Berufsbezeichnungen (nur im Kontext gewertet) | 210 |
| `erhalt.ts` | Eponyme, Eponym-Kontextwörter, Wirkstoffe, Laborparameter, Abkürzungen, med. Fachwörter | 1.040 |
| `eponyme-produkte.ts` | weitere Eponyme (Klassifikationen, Skalen, Zeichen, Syndrome, OP-Verfahren), Eponym-Kontextwörter, Hersteller von Medizinprodukten und Arzneimitteln, Implantat-/Geräte-/Präparatenamen | 480 + 100 + 380 |
| `allgemein.ts` | häufige deutsche Wörter als Sperrliste gegen falsche Namenstreffer | 530 |
| `englische-wendungen.ts` | ganze englische Wendungen, die nie ein Name sind („Patient Journey“, „Junior Product Manager“ …); von Hand gepflegt, sparsam ergänzen. | 6 |

Damit das Messergebnis nicht geschönt wird, enthalten die **eigenen** Namenslisten absichtlich keine seltenen
Namen, die nur im Testkorpus (im Anonymisierer) vorkommen. Die kleinen Orte des Korpus stehen dagegen im amtlichen
Gemeindeverzeichnis, wie jede andere deutsche Gemeinde. Die ORT-Trefferquote auf dem Korpus sagt deshalb wenig
über unbekannte Orte aus; Orte im Ausland und Ortsteile fehlen weiterhin.
