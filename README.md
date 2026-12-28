# personendaten-erkennung

Findet personenbezogene Angaben in deutschen Texten, vor allem in medizinischen: Namen, Geburtsdaten und andere Daten,
Adressen, Telefonnummern, Fall- und Versichertennummern, IBAN, Einrichtungen, Berufe und mehr. Die Erkennung arbeitet mit
Regeln, Prüfsummen und Wortlisten – im Browser oder in Node, ohne Netz und ohne Sprachmodell.

**Keine Garantie auf Vollständigkeit.** Regeln übersehen Angaben. Das Ergebnis ersetzt keine Prüfung durch einen Menschen
und macht einen Text nicht anonym.

## Einbinden

```
npm install github:TDusberger/personendaten-erkennung#v1.3.1
```

npm baut das Paket dabei selbst (`prepare`). Während der Entwicklung geht auch ein Nachbarordner:
`"personendaten-erkennung": "file:../personendaten-erkennung"` (nach Änderungen hier `npm run build`).

## Benutzen

```js
import { erkenneStufe1, ladeWoerterbuecher } from 'personendaten-erkennung';

await ladeWoerterbuecher(); // einmal: lädt rund 1,7 MB Wortlisten nach (gzip 0,7 MB)
const funde = erkenneStufe1('Herr Ludwig Brandstätter, geb. 14.03.1958'); // synchron
// [{ typ: 'PATIENT', start: 5, ende: 24, text: 'Ludwig Brandstätter', regel: …, begruendung: …, entitaet: … }, …]
```

- `start` und `ende` sind JavaScript-String-Indizes (UTF-16), `ende` exklusiv: `text.slice(f.start, f.ende) === f.text`.
- Das gilt auch bei gesperrter Schrift: Ein Fund auf „H e n r i k e“ reicht von „H“ bis „e“. Wer den zusammengezogenen Text
  selbst braucht, bekommt ihn mit `zusammenziehen(text)` → `{ text, zuOriginal(index), bereich(start, ende) }`.
- Gleiche `entitaet` = dieselbe Person oder Angabe.
- `schutzbereiche(text)` nennt Stellen, die keine Personendaten sind (Eponyme, Wirkstoffe, Abrechnungsziffern …), mit Grund.
- **Vor `ladeWoerterbuecher()` bricht jede Erkennung mit einem Fehler ab** – sie läuft nie still mit weniger Wörtern.
- Schlägt `ladeWoerterbuecher()` fehl (Netz), lädt der nächste Aufruf neu.
- `{ eigeneEinrichtungen: ['Universitätsklinikum Musterstadt'] }` als zweiter Parameter lässt eigene Einrichtungen stehen.

| Einstieg | Inhalt |
|---|---|
| `personendaten-erkennung` | `ladeWoerterbuecher`, `erkenneStufe1`, `erkenneStufe1Detail`, `schutzbereiche`, `zusammenziehen`, `ERSETZ_TYPEN`, Typen `Fund`, `ErsetzTyp` … |
| `personendaten-erkennung/bausteine` | Wortlisten, Datums- und Prüfsummenfunktionen, einzelne Regeln; weniger stabil, Version fest einbinden |
| `personendaten-erkennung/ersatzdaten` | Gemeinden mit PLZ und Einwohnerzahl, Geschlecht von Vornamen (für erfundene Ersatzwerte; groß, mit `import()` laden) |
| `personendaten-erkennung/quellen` | Quellen und Lizenzen der Wortlisten zum Anzeigen |

## Änderungen

**1.3.1**

- Behoben: In einer Tabelle mit Tabulatoren beendete eine Zeile mit nur einer gefüllten Zelle („⇥4⇥“) oder ganz ohne
  („⇥⇥“) die Tabelle – alle Werte darunter blieben unerkannt. Solche Zeilen gehören jetzt zur Tabelle, solange sie nicht
  mehr Spalten haben als der Kopf; eine eingerückte Bemerkung darin ist kein Wert. Eine echte Leerzeile beendet die Tabelle
  weiterhin, ein Kopf danach gilt neu. Kommt die Zeile wie aus PDF oder Bild ohne Tabulatoren an („4C“), beendet ein
  einzelner kurzer Wert die Tabelle ebenfalls nicht (er wird keiner Spalte zugeordnet). Tabellen mit `;`, `|` und CSV
  waren nicht betroffen.

**1.3.0**

- **Neuer Typ `KONTONUMMER`** (alte Kontonummer und Bankleitzahl, nur mit „Konto“, „Kto.“, „BLZ“ oder „Bankleitzahl“ davor).
  Wer alle Typen aufzählt (`Record<ErsetzTyp, …>`), muss ihn ergänzen.
- **Rechnungs-, Kunden-, Vertrags-, Bestell-, Matrikel- und Mitgliedsnummer sind jetzt `VORGANGSNUMMER`** (bisher teils
  `AUFTRAGSNUMMER`). `AUFTRAGSNUMMER` bleibt für Auftrags-, Labor-, Proben- und Einsendenummern und Mandatsreferenzen.
  Allgemein gilt: `<Wort>nummer`, `<Wort>-Nr.` oder `<Wort>nr.` mit mindestens drei Ziffern ist eine `VORGANGSNUMMER`
  (Regel `nummer-etikett`). Ausgenommen sind Telefon-, Fax-, Zimmer-, Artikel-, Chargen-, Serien- und Versionsnummern,
  Abrechnungsziffern und Abkürzungen aus Großbuchstaben („GOÄ-Nr.“, „EBM-Nr.“, auch verlesen).
- Tabellen mit Tab, `;`, `|` und CSV mit Kopfzeile: Spaltenköpfe sind keine Personen, Werte bekommen den Typ ihrer
  Spalte, leere Zellen verschieben die Zuordnung nicht. Ein Wert in der Spalte „Name“ oder „Nachname“ ist eine Person, auch
  wenn er wie ein Ort heißt; Vorname- und Nachname-Spalte einer Zeile sind dieselbe Person.
- Nachname, der zugleich Ort ist („Petra Bramsche“): nach einem Vornamen, allein in der Zeile und in der Unterschrift eine
  Person, als ein Fund.
- Rollen außerhalb der Medizin vor zwei großgeschriebenen Wörtern sind Personen („Mieter Jonas Feldhaus“,
  „Antragstellerin Rita Moll“), z. B. Mieter, Eigentümer, Kunde, Mitarbeiter, Bewerber, Mandant, Kläger, Schuldner, Student.
- Verschleierte E-Mail-Adressen („name(at)example.de“, „name [at] example [dot] org“; Regel `email-verschleiert`).
- Profil-Adressen (LinkedIn, Xing, Instagram, GitHub …) und `@kennung` mit Plattformname in der Nähe: `BENUTZERNAME`
  (Regeln `profil-adresse`, `profil-kennung`). Ohne Plattformname kein Fund.
- Adressen: „Straße des 17. Juni 135“ (Regel `adresse-artikel`), Postfach (`adresse-postfach`); Präposition und Artikel
  gehören zur Straße („Am Alten Markt 3“).
- Behoben: Versionsnummern („Version 3.1.0.12“) galten als IP-Adresse; „Bestellung 2024-0815“ und „Artikelnummer
  4711-0815“ als `PATIENTENNUMMER`; „Kranich & Söhne GmbH“ wurde nicht als Firma erkannt.

**1.2.0**

- **Neuer Typ `PERSONENMERKMAL`** (Familienstand, Staatsangehörigkeit): nur als Feld in Lebenslauf, Personalbogen oder
  Stammdaten; in Anamnese und Fließtext bleiben die Angaben stehen. Wer alle Typen aufzählt (`Record<ErsetzTyp, …>`), muss
  ihn ergänzen.
- Ein großgeschriebenes Wort direkt neben einem Vornamen gehört zur Person („Brandstätter Ludwig 4711882“), auch in
  Großbuchstaben. Bekannte Sachwörter bleiben stehen; `bekanntesSachwort` aus `/bausteine` hilft beim Markieren.
- Nummer mit 6 bis 12 Ziffern nach einem Namen auf einem Etikett, auch hinter dem Geburtsdatum: `PATIENTENNUMMER`.
- Namen aus E-Mail-Adressen („henrike.musterfrau@…“) gelten im ganzen Text; „info@“ und „praxis.mueller@“ nicht.
- Gesperrte Schrift („H e n r i k e“) und Namen über zwei Zeilen am Dokumentanfang. Neuer Export `zusammenziehen`.
- Schulen, Hochschulen und Institute mit Eigennamen als `EINRICHTUNG`; „Institut für Pathologie“ und „Rückenschule“ bleiben.
  Zusätze wie „& Partner GmbH“, „MVZ“ oder „Praxisgemeinschaft“ gehören zum Namen.
- Geburtsort, Geburtsname und Geburtsland als Feld.
- `ladeWoerterbuecher()` lässt sich nach einem Ladefehler erneut aufrufen.
- Behoben: Ort und Jahreszahl in zwei Zeilen („Heidelberg“, „2008“) galten als Adresse; Abrechnungsziffern unter einem
  verlesenen Spaltenkopf („°GOP“) wurden ersetzt.

**1.1.0**

- Abrechnungsziffern (GOÄ, GOZ, BEMA, EBM) bleiben stehen. Erkannt werden sie am Zusammenhang: Spaltenkopf, Gebührenordnung
  im Satz oder Form der Rechnungszeile. Vorher wurde „2006“ manchmal als Jahr und „03040“ als Postleitzahl ersetzt.
  Rechnungs-, Patienten-, Fall- und Versichertennummern werden weiter ersetzt.
- `schutzbereiche` liefert diese Stellen mit dem Grund `ABRECHNUNGSZIFFER` (neuer Export).
- Neue Wortliste: Arzneimittel- und Wirkstoffnamen aus Wikidata (CC0).

**1.0.0** – erste Fassung.

## Lizenz

Code: [MIT](LICENSE). **Die Wortlisten haben eigene Lizenzen**, siehe [LIZENZEN.md](LIZENZEN.md). Wer das Paket in eine
Anwendung einbaut, muss diese Angaben anzeigen und die Dateien aus `lizenztexte/` mitliefern.

## Entwickeln

```
npm install          # baut dist/
npm test             # Tests (Node ab 22.18, führt TypeScript direkt aus)
npm run typecheck
npm run build
```

Nur erfundene Personen und Angaben in Tests und Beispielen.

## Wortlisten neu erzeugen

Nur nötig, wenn eine Quelle aktualisiert wird. Die abgeleiteten Listen liegen fertig in `src/woerterbuecher/`; die Rohdaten
gehören nach `.cache/woerterbuecher/` und **nie ins Repository**. Einzelheiten zur Bearbeitung: [docs/WORTLISTEN.md](docs/WORTLISTEN.md).

| Befehl | Rohdaten | Woher |
|---|---|---|
| `npm run woerterbuecher:erzeugen` | Gemeindeverzeichnis, Berliner Vornamen, FrequencyWords | lädt das Skript selbst |
| `npm run fachwoerter:erzeugen` | `roh/icd10gm2026alpha_edvtxt_….txt`, `roh/ops2027alpha_edvtxt_….txt`, `roh/alphaidse2027_edvtxt_….txt` | [bfarm.de](https://www.bfarm.de) → Kodiersysteme → Downloads (alphabetische Verzeichnisse, EDV-Fassung TXT; den Downloadbedingungen muss man selbst zustimmen), entpacken |
| | `roh/openthesaurus.txt` | [openthesaurus.de](https://www.openthesaurus.de/about/download) → Textversion, entpacken |
| | `medicines-output-medicines-report_en.xlsx` | [ema.europa.eu](https://www.ema.europa.eu/en/medicines/download-medicine-data) → Medicines |
| `npm run englisch:erzeugen` | `scowl/scowl-2020.12.07/` | [SourceForge](https://downloads.sourceforge.net/wordlist/scowl-2020.12.07.tar.gz), entpacken |
| `npm run namensbremse:erzeugen` | Vor- und Familiennamen aus Wikidata | lädt das Skript selbst; `-- --neu` lädt neu |
| `npm run arzneimittel:erzeugen` | Arzneimittel und Wirkstoffe aus Wikidata | lädt das Skript selbst; `-- --neu` lädt neu; braucht die Rohdaten der Namensbremse |

Reihenfolge: woerterbuecher → fachwoerter → englisch → namensbremse → arzneimittel, jeweils auch, wenn sich eine vorher erzeugte oder eine
handgepflegte Namensliste ändert. Danach Quelle und Stand in `src/quellen.ts` nachführen und `npm run lizenzen:schreiben`.
