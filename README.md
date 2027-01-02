# personendaten-erkennung

Findet personenbezogene Angaben in deutschen Texten, vor allem in medizinischen: Namen, Geburtsdaten und andere Daten,
Adressen, Telefonnummern, Fall- und Versichertennummern, IBAN, Einrichtungen, Berufe und mehr. Die Erkennung arbeitet mit
Regeln, Prüfsummen und Wortlisten – im Browser oder in Node, ohne Netz und ohne Sprachmodell.

**Keine Garantie auf Vollständigkeit.** Regeln übersehen Angaben. Das Ergebnis ersetzt keine Prüfung durch einen Menschen
und macht einen Text nicht anonym.

## Einbinden

```
npm install github:TDusberger/personendaten-erkennung#v1.5.2
```

npm baut das Paket dabei selbst (`prepare`). Während der Entwicklung geht auch ein Nachbarordner:
`"personendaten-erkennung": "file:../personendaten-erkennung"` (nach Änderungen hier `npm run build`).

## Benutzen

```js
import { erkenneStufe1, ladeWoerterbuecher } from 'personendaten-erkennung';

await ladeWoerterbuecher(); // einmal: lädt rund 1,75 MB Wortlisten nach (gzip 0,7 MB)
const funde = erkenneStufe1('Herr Ludwig Brandstätter, geb. 14.03.1958'); // synchron
// [{ typ: 'PATIENT', start: 5, ende: 24, text: 'Ludwig Brandstätter', regel: …, begruendung: …, entitaet: …, sicherheit: 'wahrscheinlich' }, …]
```

- `start` und `ende` sind JavaScript-String-Indizes (UTF-16), `ende` exklusiv: `text.slice(f.start, f.ende) === f.text`.
- Das gilt auch bei gesperrter Schrift: Ein Fund auf „H e n r i k e“ reicht von „H“ bis „e“. Wer den zusammengezogenen Text
  selbst braucht, bekommt ihn mit `zusammenziehen(text)` → `{ text, zuOriginal(index), bereich(start, ende) }`.
- Gleiche `entitaet` = dieselbe Person oder Angabe.
- `schutzbereiche(text)` nennt Stellen, die keine Personendaten sind (Eponyme, Wirkstoffe, Abrechnungsziffern …), mit Grund.
- **Vor `ladeWoerterbuecher()` bricht jede Erkennung mit einem Fehler ab** – sie läuft nie still mit weniger Wörtern.
- Schlägt `ladeWoerterbuecher()` fehl (Netz), lädt der nächste Aufruf neu.
- **Fachlexikon nur auf Wunsch (seit 1.6.2):** `imFachlexikon()` und `W.fachlexikon` (aus `/bausteine`, nur für eigene
  Verdachtsstellen; die Erkennung nutzt sie nicht) brauchen vorher `await ladeFachlexikon()` – rund 490 kB (gzip rund
  210 kB), nicht mehr in `ladeWoerterbuecher()`. Ohne geladenes Lexikon liefert `imFachlexikon()` `false`, ohne Fehler.
  `fachlexikonGeladen()` sagt, ob es geladen ist.
- `{ eigeneEinrichtungen: ['Universitätsklinikum Musterstadt'] }` als zweiter Parameter lässt eigene Einrichtungen stehen.
- `{ kontext: 'allgemein' }` für Texte außerhalb der Medizin (siehe unten); Standard ist `'medizin'`.
- `sicherheit` an jedem Fund: `'sicher'`, `'wahrscheinlich'` oder `'unsicher'` (siehe unten).
- Lange Texte in Stücken: `erstelleSitzung()` (siehe unten).

### Sicherheitsstufe

Jeder Fund hat seit 1.4.0 das Feld `sicherheit`. Die Stufe hängt nur von der Regel ab (Feld `regel`), bei einigen Regeln
von einem festen Unterfall; sie ist keine Wahrscheinlichkeit, die aus dem Text berechnet wird. Die Tabelle steht im Code
in `src/stufe1/sicherheit.ts` (`SICHERHEIT_JE_REGEL`, auch exportiert).

| Stufe | Richtschnur | Regeln |
|---|---|---|
| `sicher` | Prüfziffer stimmt, Feld mit Etikett („Name:“, „Pat.-Nr.“) oder Spaltenkopf, E-Mail, Telefon im Muster | `name-kontext:etikett`, `name-tabelle`, `name-kuerzel`, `datum-numerisch`, `datum-iso`, `datum-monatsname`, `geburtsdatum-kontext`, `alter-90`, `iban-pruefsumme`, `kvnr-pruefsumme`, `rvnr-pruefsumme`, `steuer-id-pruefsumme`, `kreditkarte-luhn`, `kvnr-label`, `svnr-label`, `fallnummer-kontext`, `patientennummer-kontext`, `auftragsnummer-kontext`, `vorgangsnummer-kontext`, `personalnummer-kontext`, `arztnummer-kontext`, `ausweis-kontext`, `ik-kontext`, `kontonummer-kontext`, `bankleitzahl-kontext`, `aktenzeichen-etikett`, `nummer-verfolgt`, `email`, `telefon-kontext`, `telefon-national`, `telefon-international`, `benutzer-kontext`, `passwort-kontext`, `schluessel-kontext`, `rechner-kontext`, `profil-adresse`, `ipv4`, `ipv6`, `plz-kontext`, `krankenkasse-woerterbuch`, `station`, `zimmer`, `merkmal-formular`, `arbeitgeber-etikett`, `einrichtung-etikett`, `tabelle-wert` |
| `wahrscheinlich` | Wortliste und Zusammenhang: Vorname + Nachname, Anrede + Name, PLZ + Ort, Straße + Hausnummer; Prüfziffer falsch, aber Etikett | `name-kontext`, `name-woerterbuch`, `name-zwei-zeilen`, `name-gruss`, `name-initiale`, `name-initialen`, `name-handzeichen`, `name-dienstkuerzel`, `name-kuerzel-klammer`, `datum-monat-jahr`, `datum-ungefaehr`, `datum-monat-jahr-numerisch`, `datum-teil`, `datum-jahreszeit`, `datum-ablauf`, `datum-jahr-kontext`, `datum-jahr-ereignis`, `datum-jahr-vor-ereignis`, `datum-jahr-zeittafel`, `geburtsjahr`, `iban-kontext`, `kvnr-kontext`, `rvnr-kontext`, `steuer-id-kontext`, `ausweis-format`, `aktenzeichen-gericht`, `aktenzeichen-register`, `kfz-kennzeichen`, `nummer-nach-name`, `email-verschleiert`, `schluessel-format`, `rechner-format`, `profil-kennung`, `plz`, `ort-nach-plz`, `adresse-strasse`, `adresse-zweiwortig`, `adresse-praeposition`, `adresse-artikel`, `adresse-quadrat`, `adresse-postfach`, `ort-woerterbuch`, `ort-gemeinde`, `ort-datumszeile`, `ort-absenderzeile`, `ort-zusatz`, `ort-ortsteil`, `ort-verfolgt`, `krankenkasse-kontext`, `einrichtung`, `einrichtung-bildung`, `einrichtung-haus`, `einrichtung-fach-ort`, `einrichtung-verein`, `unternehmen-rechtsform`, `arbeitgeber-kontext`, `arbeitgeber-nach-beruf`, `beruf-kontext`, `einrichtung-etikett:teilweise`, `tabelle-wert:teilweise` |
| `unsicher` | Zusammenhang ohne Wortliste (unbekanntes Wort nach Rolle oder Vornamen), Vorname allein, mehrdeutige Gemeinden, allgemeine Nummern, Spalte nur vermutet | `name-kontext:unbekannt`, `name-tabelle:vermutet`, `name-kuerzel:vermutet`, `name-woerterbuch:unbekannt`, `name-woerterbuch:vorname`, `name-gruss:rolle`, `nummer-etikett`, `kennnummer-format`, `ort-gemeinde:mehrdeutig`, `ort-endung`, `station-auf`, `tabelle-wert:vermutet`, `einrichtung-etikett:unbestaetigt`, `tabelle-wert:unbestaetigt`, `name-kontext:unbestaetigt`, `name-tabelle:unbestaetigt`, `passwort-kontext:unbestaetigt` |
| wie die Person | Verfolgte Namen haben die Stufe der sichersten Erwähnung derselben Person | `name-verfolgt` |

- Unterfälle (`regel:unterfall`) ändern nur die Stufe, nicht das Feld `regel`: `name-kontext:etikett` (nach „Name:“,
  „Patient:“ oder in Tabellenform), `name-kontext` (nach Anrede, Titel oder Rolle mit einem Namensteil aus den Listen),
  `name-kontext:unbekannt` (nach Rolle, kein Namensteil in den Listen); `name-woerterbuch` (Nachname aus der Liste),
  `name-woerterbuch:unbekannt` (Nachname in keiner Liste), `name-woerterbuch:vorname` (Vorname allein);
  `ort-gemeinde:mehrdeutig` (Gemeinde, deren Name auch ein Wort ist); `…:vermutet` (Tabellenzeile ohne Tabulatoren, Spalte
  nur vermutet); `einrichtung-etikett:teilweise` und `tabelle-wert:teilweise` (seit 1.5.2: Wert nach „Einrichtung:“/
  „Träger:“ mit Eigenname oder Einrichtungswort, aber nicht beidem); `einrichtung-etikett:unbestaetigt` und
  `tabelle-wert:unbestaetigt` (seit 1.5.4: ein einzelnes gewöhnliches Wort, „Einrichtung: Sonnenhang“);
  `name-kontext:unbestaetigt` und `name-tabelle:unbestaetigt` (seit 1.5.4: nach einem Namensetikett oder in einer
  Namensspalte ein großgeschriebenes gewöhnliches Wort, das in keiner Namensliste steht, „Name: Brecht“). Die Begründung
  lautet bei diesen Unterfällen „… Name nicht bestätigt“. `passwort-kontext:unbestaetigt` (seit 1.6.1): ein
  großgeschriebenes Wort nach „Passwort ist/lautet“ („Das Passwort ist Nordlicht“).
- **Grundsatz seit 1.5.2, seit 1.5.4 für alle Etiketten:** `sicher` nur mit Etikett **und** einem Wert, der zum Etikett
  passt. Passt der Wert nicht (ein Satz, ein Platzhalter wie „unbekannt“ oder „siehe Vertrag“, eine Menge mit Einheit
  oder Frist wie „3 Seiten“, „8 bis 12 Uhr“, „bis Jahresende“), gibt es keinen Fund; ein einzelnes gewöhnliches Wort nach
  „Einrichtung:“ oder einem Namensetikett ist höchstens `unsicher` (seltene Nachnamen wie „Brecht“ gehen nie verloren).
  Ein gewöhnliches Wort wird nie im Dokument weiterverfolgt.
- Liegt ein Fund in einem Tabellenfeld passender Art (Etikett oder Spaltenkopf), ist er mindestens so sicher wie der
  Tabellenwert („Klara Birkenfeld“ unter „Name“: sicher, auch wenn die Namensregel allein unsicher wäre).

### Kontext „allgemein“

`erkenneStufe1(text, { kontext: 'allgemein' })` für Miet-, Schul-, Kunden- und Rechtssachen: Personen mit Anrede, aus
Namensspalten und nach allgemeinen Rollen („Mieter“, „Kundin“, „Versicherte“, „Name:“) sind `PERSON` statt `PATIENT`.
`ARZT`, `PFLEGE` und `PATIENT` nur bei eindeutigem Zusammenhang („Dr. med.“, „Ärztin“, „Pflege:“, „Pflegekraft“,
„Patientin“), Verwandte bleiben `ANGEHOERIGER`; „Dr.“ allein, „Schwester“ und „Kollege“ ergeben `PERSON`. Hat eine Person
eine eindeutige Erwähnung, gilt deren Rolle. Stationen nur mit Etikett („Station 4“, nicht „auf der 3a“). Sonst dieselben
Stellen; Schutzbereiche (Fachwörter, Eponyme, Abrechnungsziffern …) gelten in beiden Kontexten.

### Lange Texte in Stücken

```js
import { erstelleSitzung } from 'personendaten-erkennung';

const sitzung = erstelleSitzung({ kontext: 'medizin' }); // dieselben Optionen wie erkenneStufe1
for (const stueck of stuecke) {
  const funde = sitzung.erkenne(stueck); // Positionen in diesem Stück
}
```

Personen und Nummern, die in einem Stück erkannt wurden, gelten in den folgenden Stücken – wie in einem einzigen Aufruf;
eine Person behält über alle Stücke dieselbe `entitaet`. Grenzen: Was erst in einem späteren Stück erkannt wird, findet
die Sitzung in früheren Stücken nicht nachträglich; ein Typ, den erst eine spätere Erwähnung festlegt („Dr. med.“ nach
„Frau“), gilt erst ab dort. Am besten an Absatzgrenzen teilen: Ein Schnitt mitten in einer Zeile, einem Namen oder
zwischen Tabellenkopf und Zeilen trennt, was zusammengehört.

| Einstieg | Inhalt |
|---|---|
| `personendaten-erkennung` | `ladeWoerterbuecher`, `ladeFachlexikon`, `erkenneStufe1`, `erkenneStufe1Detail`, `schutzbereiche`, `zusammenziehen`, `ERSETZ_TYPEN`, Typen `Fund`, `ErsetzTyp` … |
| `personendaten-erkennung/bausteine` | Wortlisten, Datums- und Prüfsummenfunktionen, einzelne Regeln; weniger stabil, Version fest einbinden |
| `personendaten-erkennung/ersatzdaten` | Gemeinden mit PLZ und Einwohnerzahl, Geschlecht von Vornamen (für erfundene Ersatzwerte; groß, mit `import()` laden) |
| `personendaten-erkennung/quellen` | Quellen und Lizenzen der Wortlisten zum Anzeigen |

## Änderungen

**1.6.3** (Anonymitäts-Check Nr. 35: weitere Namensspalten; Gleichheitsbeweis gegen 1.6.2: Korpus, gelesene Texte aller
Einlesewege und Lasttexte ohne geänderte Stelle, ohne geänderten Typ, ohne neuen und ohne verlorenen Fund)

- **Weitere Namensspalten** wie „Name“, in Tab-, `;`-, `|`- und CSV-Tabellen und als Etikett mit Doppelpunkt:
  „Bewohner(in)“, „Klient(in)“, „Betreute(r)“ (`PATIENT`, im Kontext „allgemein“ `PERSON`), „Mitarbeiter(in)“
  (`PERSONAL`), „Kunde/Kundin“, „Teilnehmer(in)“, „Mieter(in)“, „Schüler(in)“, „Person“ (`PERSON`). Bisher wurde unter
  diesen Überschriften nur ein Name mit bekanntem Vornamen gefunden, und das unsicher; „Ottokar Wiesengrund“ fehlte.
  „Versicherte(r)“ war schon Namensspalte und bleibt `PATIENT`. Als Etikett waren die meisten Wörter schon Rollen; neu
  sind dort „Betreute(r)“, „Teilnehmerin“ und „Person“. Im Korpus ändert sich nur die Regel eines Funds
  („Klient/in: Frau …“ jetzt `name-tabelle` statt `name-kontext`, Stelle und Typ gleich).

**1.6.2** (Wunsch aus dem Anonymitäts-Check: Fachwortlisten nur laden, wer sie braucht; Gleichheitsbeweis gegen 1.6.1:
Korpus, gelesene Texte aller Einlesewege und Lasttexte ohne geänderte Stelle)

- **Neu `ladeFachlexikon()`** (auch in `/bausteine`, dazu `fachlexikonGeladen()`): lädt die Fachwortlisten aus Wikidata
  und Wiktionary (`W.fachlexikon`). **`ladeWoerterbuecher()` lädt sie nicht mehr** und wird dadurch rund 490 kB kleiner
  (gzip rund 210 kB). `imFachlexikon()` liefert vor dem Laden `false`, ohne Fehler. Wer Verdachtsstellen mit
  `imFachlexikon()` baut, muss `ladeFachlexikon()` zusätzlich abwarten, sonst würden Fachwörter wieder als mögliche
  Namen gelten.

**1.6.1** (Rückmeldung Nr. 33 und 34: allgemeine Regeln gegen unpassende Werte nach Etiketten; Gleichheitsbeweis gegen
1.6.0: Korpus, gelesene Texte aller Einlesewege und Lasttexte ohne geänderte Stelle)

- **Zahl mit gezähltem Hauptwort** (Nr. 33), für alle Nummern- und Ortsetiketten gemeinsam: Folgt einer kurzen Zahl (bis
  4 Ziffern) ein bekanntes Hauptwort in der Mehrzahl oder ein Maßwort (Blatt, Bogen, Paar, Satz, Dutzend), ist die Zahl
  keine Kennung, und auf dem Wort liegt kein Ort: „Station 7 Haltestellen entfernt“, „Fax: 2 Blatt“, „Kasse: 3 Kunden“.
  Nicht bei Etiketten, Rollen und Anreden, Einrichtungs- und Fachgebietswörtern, Orten, Namen, Lageangaben und wenn
  danach eine weitere Kennung folgt („Station 7 Zimmer 3“, „Zimmer 214 Herr …“, „Station 4 Kardiologie“, „Haus 3“).
  Lange Nummern (ab 5 Ziffern) vor einem Sachwort bleiben Kennungen („Einsendung 20251231 Blutbild“). Einheiten mit
  Vorsilbe zählen wie die Einheit („Probe 20250 Milliliter“, „Probe 250 Mikroliter“).
- **Passwort** (Nr. 33, 34): Satzzeichen am Ende zählen nicht als Sonderzeichen („Passwort erforderlich!“, „Passwort
  vergessen?“ ergeben nichts). Neu: nach „ist“, „lautet“, „war“ ein einzelnes großgeschriebenes Wort, das den Satz nicht
  fortsetzt, als `passwort-kontext:unbestaetigt` (unsicher): „Das Passwort ist Nordlicht“.
- **Platzhalter** nach allen Etiketten: „N. N.“, „NN“, „derzeit ohne/keine/nicht“ (dazu wie bisher „ohne“, „keine
  Angabe“, „k. A.“); „Patient: N. N.“ ist auch keine Initialen-Angabe mehr.

**1.6.0** (Fachwörter aus Pathologie und Labor für die Verdachtsstellen; Gleichheitsbeweis gegen 1.5.4: Korpus, gelesene
Texte aller Einlesewege und Lasttexte ohne geänderte Stelle – die Erkennung liest die neuen Listen nicht)

- **Neue nachgeladene Wortlisten** in der eigenen Menge `W.fachlexikon`: Eiweiße, Gene, Zellen, Gewebe, Anatomie, Marker,
  Färbungen und Erreger aus **Wikidata** (CC0, 53.590 Wörter) und medizinisch-biologische Stichwörter mit Beugungsformen aus
  dem deutschen **Wiktionary** (**CC BY-SA 4.0**, 9.403 Wörter, eigene Datei). Ohne Vor-, Familien- und Ortsnamen. Zusammen
  rund 480 kB (gzip rund 210 kB), Dekodieren rund 35 ms; die Erstladung wächst dadurch nicht. Einzelheiten:
  [docs/WORTLISTEN.md](docs/WORTLISTEN.md).
- **Marker-Kürzel** (eigene Zusammenstellung, `marker-kuerzel.ts`): CK7, CK5/6, Ki-67, TTF-1, CD20, PD-L1, BRCA1/2 …
- **Neue Exporte in `/bausteine`:** `imFachlexikon(wort)` (ganzes Wort, auch gebeugt) und `istMarkerKuerzel(wort)`.
- Neue Skripte `fachwoerter-wikidata:erzeugen` und `fachwoerter-wiktionary:erzeugen` (der Name `fachwoerter:erzeugen` ist
  für die BfArM/EMA/OpenThesaurus-Listen vergeben). Die Wikidata-Skripte weichen auf den Abfragedienst von Wikidata aus, wenn
  QLever wegen seines Stundenbudgets ablehnt.

**1.5.4** (Rückmeldung Nr. 29–32: „sicher“ nur mit passendem Wert, jetzt für alle Etiketten; Gleichheitsbeweis gegen
1.5.3: Korpus, gelesene Texte aller Einlesewege und Lasttexte ohne geänderte Stelle)

- **Einrichtung mit einem gewöhnlichen Wort** (Nr. 29, Rückschritt aus 1.5.2): „Einrichtung: Sonnenhang“, „Träger:
  Regenbogen“ und die Spalte „Einrichtung“ ergeben wieder EINRICHTUNG, jetzt `unsicher`
  (`einrichtung-etikett:unbestaetigt`, `tabelle-wert:unbestaetigt`). Kein Fund nur bei eindeutigen Sachwörtern
  (Sach-Endung, Fach-, Medizin-, Funktions-, Berufs- und Zeitwörter, das Etikett im Wort wie „Stahlträger“) und bei
  Sätzen. Die Begründung nennt bei `…:teilweise` und `…:unbestaetigt` „Name nicht bestätigt“.
- **Passwort** (Nr. 30): „Pass“, „Passwort“, „Kennwort“ … nur als ganzes Wort („Passwörter“, „passwort.md“,
  „kennwort.txt“ nicht). Ohne „:“ oder „=“ nur Werte mit Ziffer oder Sonderzeichen (vorher zählten Umlaute als
  Sonderzeichen: „Passwort ändern“). Nach „:“ kein gewöhnliches Wort, das ein Satz fortsetzt („Passwort: mindestens acht
  Zeichen“).
- **Ein gewöhnliches Wort wird nie weiterverfolgt**, egal welcher Typ (Werteverfolgung; Namen mit Sachwort-Form wurden
  schon bisher nur mit Anrede oder Titel verfolgt).
- **Etiketten mit unpassendem Wert** (Nr. 31): Platzhalter („unbekannt“, „siehe …“, „Pflichtfeld“, „bitte eintragen“,
  „folgt“ u. a.) nach allen Etiketten, kleingeschriebene gewöhnliche Wörter nach Namensetiketten und in Namensspalten
  („Name: tisch“), Sachwort-Zusammensetzungen nach „Beruf:“ („Schichtarbeit“), Kleingeschriebenes
  nach „Arbeitgeber:“, „Kasse:“, „Benutzer:“ (das Flag `i` ließ es durch) → kein Fund.
- **Seltene Nachnamen, die auch Wörter sind:** Ein großgeschriebenes gewöhnliches Wort aus keiner Namensliste nach einem
  Namensetikett (Name, Nachname, Patient, Angehörige …) oder in einer Namensspalte wird immer gemeldet, `unsicher`
  („Name: Brecht“, „Nachname⇥Vorname⏎Brecht⇥Anna“, auch „Patient: Tisch“). Namen aus den Listen bleiben `sicher`.
- **Zahl mit Einheit, Bereich oder Frist** (Nr. 32): für alle Nummernarten (Zimmer, Station, Konto, Probe, Einsendung,
  Fall-, Vorgangs-, Personalnummer, Telefon) und Tabellenwerte kein Fund. Neu als Einheit: Gramm, Liter,
  Quadratmeter/qm, Betten, Plätze, Nächte u. a.; Bereiche („8 bis 12 Uhr“, „3–5 Tage“); Fristen mit „Ende“/„Anfang“
  („bis Jahresende“, „zum Monatsende“). Nach einer Einheit auch kein Ort („Probe 20250 Gramm“).
- **„Sr“** ist „Schwester“ nur mit Punkt oder vor einem großgeschriebenen Namen („sr:users“ nicht).

**1.5.3** (nur Laufzeit; Gleichheitsbeweis gegen 1.5.2: Korpus, gelesene Texte aller Einlesewege und Lasttexte ohne
geänderte Stelle)

- **Krankenkassen:** Die Suchmuster werden einmal gebaut und wiederverwendet statt bei jedem Aufruf; ein Vorfilter
  überspringt Kassen, deren Name im Text gar nicht vorkommt. Werden die Wortlisten neu geladen, entstehen auch die Muster
  neu. Eine kurze Frage braucht dadurch beim ersten Aufruf rund 30 ms weniger.
- **Postleitzahl und Ort:** „Alles klein geschrieben?“ wird einmal je Text bestimmt statt je Postleitzahl über den ganzen
  Text (bei 700 KB mit vielen Postleitzahlen rund 0,9 s weniger).
- **Titel vor Personen** („Dr.“, „Prof.“) und **Namen aus E-Mail-Adressen** („hmusterfrau@“): kein Lauf über alle Funde
  bzw. alle Wörter des Textes mehr je Treffer.
- **E-Mail-Adressen für Namen:** gesucht wird an jedem „@“ statt an jedem Wortanfang (gleiche Treffer).
- Zusammen: 700 KB Korpustext 3,35 s → 2,14 s, kurze Frage beim ersten Aufruf 139 → 111 ms, danach 0,36 → 0,21 ms.

**1.5.2** (falsche Treffer aus Blindtests und Prüfsets; Gleichheitsbeweis gegen 1.5.1: Korpus, gelesene Texte aller
Einlesewege und Lasttexte ohne geänderte Stelle)

- **Etikett mit Satz als Wert:** Nach „Einrichtung:“ und „Träger:“ ist der Wert nur mit Einrichtungswort (oder
  Rechtsform) **und** Eigenname sicher, mit einem von beiden wahrscheinlich (`einrichtung-etikett:teilweise`), sonst kein
  Fund („Einrichtung: neue Möbel für das Büro“, „Einrichtung: siehe Anleitung“). „Träger“ nur mit einer Organisation als
  Wert („Träger: Stahlträger HEB 200“ bleibt). Gleiches für Tabellenfelder der Spalte „Einrichtung“
  (`tabelle-wert:teilweise`); unter „Beruf“ ist ein großgeschriebenes Sach- oder Fachwort kein Beruf.
- **Zahl nach Durchwahl-, Proben- oder DVR-Etikett:** kein Fund, wenn eine Einheit, ein Zähl- oder Sachwort folgt
  („App. 12 Tabletten“, „Probe 12345 Stück“, „DVR 123 Kanäle“). „App.“/„Apparat“ nur mit Telefonzusammenhang davor oder
  mit der Zahl am Satz- oder Zeilenende, nie nach einem Artikel („Die Apparat 3000 Serie“). DVR mit mindestens 7 Ziffern.
- **Einrichtungswort mit einem Wort danach** gilt für alle Einrichtungswörter (1.5.1 nur Praxis, Zentrum, Apotheke):
  gewöhnliche Wörter und Zeitwörter mitten im Satz sind kein Name („Der Hotel Preis“, „Bäckerei Produkte“, „ins Haus
  Montag“); am Satz- oder Zeilenende, vor Adresse oder „·“ und nach „in der/aus der“ bleibt der Name. Ein Artikel gehört
  nie zur Stelle; „der Woche“, „des Monats“ gehören nicht zum Namen.
- **Arbeitgeber:** Wetter-, Zustands- und Zeitwörter nach „bei“ sind nie ein Arbeitgeber („Fahrer bei Glatteis“).
  „Techniker“ allein ist keine Krankenkasse.
- **Berufe:** Sachen mit Berufsendung nicht („Treppenlifter“, „Halter“, „Filter“; „Reiter“ als Satzgegenstand einer
  Sache). Neue Endungen -schmied, -macher, -bauer, -führer, -arbeiter, -händler, -leiter, -wart, -wirt, -meister u. a.;
  Zeilenumbruch nach dem Auslöser erlaubt („zuletzt⏎Lagerarbeiterin“).
- **Grußformel:** Komma nach der Formel; nach einem Vornamen aus der Liste darf der Nachname ein Ortsname sein
  („Vielen Dank, Henrike Seefeld“ → PERSON, nicht ORT); mit Rolle danach auch ein unbekanntes zusammengesetztes Wort
  („Danke, Ottokar Wiesengrund, Wohnbereich 2“, unsicher).
- **Doppelinitial:** „H.-J. Krause“, „A.-K. Lindqvist“ ganz als Name.
- **Titel und Dienststellung:** „Professor(in)“, „Doktor“, „Dozent(in)“ sind Titel, kein Name („Herrn Professor Dr. …“).
  Dienststellung in Klammern nach einem Namen („(Chefarzt)“, „(Oberärztin)“, „(Stationsleitung)“) ist kein Beruf und
  kein Ortszusatz. Sachwort nach Komma hinter Rolle oder Verwandtschaftswort ist kein Name („Oberarzt, Hernienzentrum“,
  „Ehefrau, Pflegegrad 3“). Etikettwörter („Fall“) werden nie als Name verfolgt; Spaltenköpfe wie „Charge“, „Hersteller“,
  „PZN“ neben „Name“ sind keine Person.
- **Firmendaten:** Bank vor IBAN/BIC/Konto und Registergericht vor HRB/HRA sind keine Einrichtung („Sparkasse Freiburg ·
  IBAN …“, „Amtsgericht Freiburg HRB 708114“). Vereinsname mit Gründungsjahr ist keine Adresse („FC Seefeld 08“).
- **„Ort, Datum“** (`ort-datumszeile`) nur mit einem Ort aus den Listen, einer Ortsendung oder einem Wort, das kein
  Sachwort ist („Chat Teams, 14.03.25“, „Telefonnotiz Pforte, 14.03.2025“ bleiben).

**1.5.1** (Nachbesserungen zu den Blindtests; Gleichheitsbeweis gegen 1.5.0: Korpus und Lasttexte ohne geänderte Stelle,
nur bei einem Namen nach einer Grußformel heißt die Regel jetzt `name-gruss` statt `name-woerterbuch`)

- **Berufe:** Nach „Sozialanamnese:“ (auch „Sozialanamnese / Lebenssituation:“, „Soziales:“) zählt auch das erste Wort der
  nächsten Zeile. Neue Auslöser mit Berufsendung: „in den Beruf als“, „(Wieder-)Einstieg als“, „Umschulung/Ausbildung/
  Weiterbildung zur/zum“. Nach „früher“, „ehemals“, „ehem.“, „ehemalige(r)“ ein Wort aus den Berufslisten ohne
  Endungsregel („früher Raucher“, „früher Rentner“ bleiben). Weibliche Formen mit Umlaut („Köchin“, „Bäuerin“), „-frau“ zu
  „-mann“ („Bürokauffrau“), „-euse“ zu „-eur“; handgepflegte Liste um Näher, Schneider, Krankenschwester, Kauffrau-Formen
  und weitere Handwerksberufe ergänzt.
- **Grußformel** auch nach einem Satzende in derselben Zeile („… nötig ist. Vielen Dank Ilinca Morar, Wohnbereich 2“).
  Mit Vorname aus der Liste geht `name-gruss` (wahrscheinlich) jetzt vor der Wörterbuchregel, die einen unbekannten
  Nachnamen nur unsicher meldete.
- **Praxis, Zentrum, Apotheke mit einem Wort danach:** ein gewöhnliches Wort („Zahnarztpraxis Eiche“, „Gemeinschaftspraxis
  Mitte“) ist ein Name, wenn die Wörter allein in der Zeile stehen, eine Adresse, PLZ oder „·“ folgt oder „in der“, „von
  der“, „an die“ davor steht – sonst nicht mehr („die Hausarztpraxis Bescheid geben“). Sachwörter und Zeitangaben nie
  („Zahnarztpraxis Notdienst“, „Hausarztpraxis Montag“). „zur Abklärung“, „zum Ausschluss“ gehören nicht zum Namen.
- **Titel vor Eponym:** „Dr. med. K. Parkinson“, „Prof. Dr. med. W. Bechterew“ sind ARZT; „Morbus Parkinson“,
  „Parkinson-Syndrom“, „Alzheimer-Demenz“ bleiben. Produkte bleiben auch nach Titel + Initiale geschützt.
- **Krankenkasse:** Wert nach „Kasse:“ endet am Komma, Strichpunkt oder Satzende; Mitgliedschaftswörter und gewöhnliche
  Wörter am Ende gehören nicht dazu („BKK, Mitglied seit 2010“ → „BKK“). Kurzname + Eigenname auch vor einem Satzende
  („BKK Talgrund.“).
- **Jahreszahlen** (Entscheidung des Nutzers): Jahr vor einem Eingriff oder Ereignis („(2017, Hemikolektomie)“, „2012 –
  Cholezystektomie“, `datum-jahr-vor-ereignis`) und nach einem Eingriff mit bis zu vier Wörtern dazwischen („Knie-TEP
  links, auswärts 2019“) sind `DATUM`. Nicht nach Leitlinie, Version, Norm, Katalog, Baujahr, ICD/OPS und nicht neben
  Laborwerten und Wirkstoffen; „S3-Leitlinie von 2022“ ist kein Datum mehr.
- **Ortsteil mit Bindestrich:** bekannter Ort + „-“ + Ortsteil („Speyer-Nord“, „Worms-Hochheim“, `ort-ortsteil`); nicht
  mit Fach-, Einrichtungs- oder gewöhnlichem Wort („Mannheim-Klinikum“, „Heidelberg-Studie“), nicht bei Doppelnamen nach
  Anrede oder Vorname und nicht bei Bundesländern.
- **Passwort und Benutzername mit Klammereinschub** („Kennwort (vom Support bestätigt): Winter2027#“): ganzer Wert; die
  Passwortregel geht vor der Namensverfolgung.

**1.5.0** (Lücken aus Blindtests; allgemeine Regeln, Gleichheitsbeweis gegen 1.4.2 auf Korpus und Lasttexten ohne Änderung)

- **Einrichtungen:** neue Einrichtungswörter und -endungen (Residenz, Wohnstift, Wohngruppe, Tages-/Kurzzeitpflege, Heime,
  Verbund, Netz, Lebenshilfe, Sozialwerk, Betreuungsverein, Spedition, Kaufhaus, Autohaus, Gasthaus/-hof, Hotel,
  Handwerksbetriebe); Verbindungswörter „vom“, „von“, „der“, „des“ im Namen („Krankenhaus vom Roten Kreuz St. Agnes“);
  großgeschriebenes „Am/Zum/Zur“ im Namen ist Eigenname („Gasthaus Zur Linde“, „Residenz Am Park“). Neue Regeln:
  `einrichtung-etikett` (Wert nach „Einrichtung:“, „Träger:“, „Betreuungsverein:“, „Pflegedienst:“; auch als
  Spaltenkopf), `einrichtung-haus` („ins Haus Morgenrot“ nur im Wohn- oder Pflegezusammenhang derselben Zeile; nicht
  „im Haus der Tochter“), `einrichtung-fach-ort` (Fachrichtung + am/im + Name + Ort: „Radiologie am Markt Speyer“ ganz;
  nicht mit Stockwerk, Monat, Wochentag oder Einrichtung dazwischen), `einrichtung-verein` (SV, TSV, FC, VfL … + Name,
  optional Jahr). Arbeitgeber nach einem Beruf aus der Liste auch ohne „als“ („Lageristin bei Spedition Ostermann“),
  nur mit Eigenname und nicht nach Heilberufen und Funktionen; der Beruf selbst bleibt kontextgebunden.
- **Personen:** Titel + Initiale + Nachname ist auch vor einem medizinischen Wort ein Arzt („Dr. med. K. Herz“).
  `name-gruss`: zwei Wörter nach einer Dank- oder Grußformel am Zeilenanfang – mit Vorname aus der Liste wahrscheinlich,
  sonst nur mit Rolle danach („, Wohnbereich 2“, „(Nachtdienst)“) und dann unsicher. `name-initialen`: mindestens zwei
  Initialen mit Punkt nach „Patient(in)“, „Pat.“, „Proband(in)“, „Fall 2:“, „Fallbeispiel 3:“ oder Anrede („Patientin
  G.H.“, „Fall 1: K.M.“, „Herr F.T.“); ohne Punkte nicht (Abkürzungen). Neue Kürzelspalten: Impfarzt/-ärztin,
  Unterschrift, abgezeichnet/gegengezeichnet/geprüft/kontrolliert/erstellt/freigegeben von, Paraphe, Arzt-/Pflegekürzel.
  Auf einem Etikett oder Armband gilt ein Nachname, der auch Ort ist, als Name (wie allein).
- **Nummern:** Werte mit Leerzeichen und `-`/`/` danach ganz („LB 2207-118“, „HX 4471/26“); neue Etiketten Probennummer,
  Labornummer, Befund-, Eingangs-, Anforderungs-, Einsendenummer, Barcode, Proben-ID; „Probe“ und „Einsendung“ ohne
  „Nr.“ ab fünf Ziffern. Durchwahl allein (2–6 Ziffern direkt nach „App.“, „Apparat“, „Durchwahl“, „DW“,
  „Nebenstelle“) ist `TELEFON`. Österreichische SVNR (4 + 6 Ziffern) nach „SVNR“, „SV-Nr.“, „VSNR“,
  „Sozialversicherungsnummer“ ist `KVNR` (`svnr-label`); „DVR“ ist eine Vorgangsnummer.
- **Stationen** mit Leerzeichen und Stationsarten: „Station G 3 B“, „Intensivstation K 2“, „Wachstation W 1“, „IMC 3“,
  „Stroke Unit 2“; eine Zahl allein nicht vor „Tage“, „Uhr“ … („auf der 7“ bleibt).
- **Berufe:** neue Liste aus Wikidata (CC0, rund 7 000 Formen, nachgeladen). Nach „Beruf:“, „arbeitet/tätig als“,
  „zuletzt“ und in „Sozialanamnese:“ (Aufzählung) zählt auch ein Wort mit Berufsendung (-frau, -mann, -kraft, -meister,
  -helfer, -schwester, -pfleger, -erin, -er), das kein gewöhnliches, medizinisches oder Herkunftswort ist („Raucher“,
  „Diabetiker“, „Witwer“, „Italiener“, „Fieber“ bleiben).
- **Ganze Stellen statt Teile:** Ort mit Zusatz („Neustadt an der Aisch“, „Bad Hochberg am Main“; der Zusatz ist ein
  Name aus den Gemeindenamen oder kein gewöhnliches Wort), „Bad“/„Sankt“ mit dem Namen danach, Kasse mit Region
  („BKK Talaue“, „IKK Nordwest-Mitte“, nicht „AOK Bescheinigung“).
- **Zeit:** „Mitte Januar“, „Ende Okt. 2025“ sind `DATUM` (`datum-ungefaehr`, wird wie bisher verschoben); „Mitte des
  Monats“ bleibt (relativ).

**1.4.2** (Lücken in Tabellen geschlossen; Text ohne Tabelle unverändert)

- **CSV mit zwei Spalten** (`"Name","Fallnummer"⏎"Henrike Seefeld","4711555"`) ist eine Tabelle, wenn alle Zellen der
  Kopfzeile in Anführungszeichen stehen oder sie nur aus bekannten Spaltenköpfen besteht, und die nächste Zeile ebenfalls
  zwei Spalten hat. Vorher fehlte die Nummer ganz. Anführungszeichen gehören nicht zur Stelle. Text mit Komma
  („Müller, Hans“, „Berlin, 12.03.2025“, Aufzählungen, Literaturangaben) bleibt Text. Mit `;`, `|` und Tabulator
  galten zwei Spalten schon vorher.
- **Spaltenkopf „Alter“** (auch „Alter (J.)“, „Alter in Jahren“, „Lebensalter“) hat den Typ `ALTER`: Werte ab 90 werden
  gemeldet (nur die Zahl), darunter nicht – wie im Fließtext. „Alter“ wird nicht mehr als Straße gelesen, wenn ein
  Zeilenumbruch oder Tabulator folgt (Straßen mit Präposition: Wörter nur durch Leerzeichen getrennt).
- **Kopfzeilen mit unbekannten Überschriften:** Eine Zeile mit einem Etikett mit Personenbezug und sonst nur kurzen
  Wörtern (ohne Ziffern, höchstens zwei Wörter, kein Name, keine Anrede) gilt als Kopf, wenn die nächste Zeile wie eine
  Zeile darunter aussieht (mindestens zwei Felder, höchstens so viele wie der Kopf, nicht mit einem Etikett beginnend).
  Unbekannte Spalten haben keinen Typ; das Kopfwort ist nie eine Person.
- Steht ein Etikett allein in einer Zeile („Kostenträger:“), ist ein Tabellenkopf darunter („Name;IK;Kasse;Status“) nicht
  sein Wert und keine Kasse; die Tabelle wird erkannt.
- **Neue Spaltenköpfe:** `IK`, `IK-Nr.`, `Institutionskennzeichen`, `Kassen-IK` (Typ `KRANKENKASSE`); ohne Typ: Jahr,
  Monat, Quartal, Woche, Wochentag, Kategorie, Bezeichnung, Beschreibung, Vermerk, Gewicht, Größe, BMI, Blutgruppe,
  Allergie(n), Fachabteilung, Fachbereich, Klinik, Aufnahmegrund, Einweisungsgrund, Verweildauer, Liegedauer,
  Entlass(ungs)art, Pflegegrad, Kostenstelle, ICD, OPS, DRG, Summe, Gesamt, Preis, Kosten, Therapie, Erledigt,
  Versicherungs-/Versichertenstatus.

**1.4.1** (nur Typ und Sicherheit von Werten in Tabellen; außerhalb von Tabellen unverändert)

- Unter einem Tabellenkopf (Tabulator, `;`, `|`, CSV ab drei Spalten) bestimmt die Spalte den Typ eines Werts. Regeln,
  die den Typ nur aus der Nachbarschaft ableiten, treten dahinter zurück:
  - „Nummer nach dem Namen“: `Name⇥Fallnummer⏎Henrike Seefeld⇥4711555` ergibt `FALLNUMMER` (sicher) statt
    `PATIENTENNUMMER` (wahrscheinlich), auch mit leeren Zellen oder dem Geburtsdatum dazwischen. Auf einem Etikett ohne
    Tabelle („Henrike Seefeld 4711555“) bleibt es `PATIENTENNUMMER`.
  - „Ort nach Postleitzahl“: `PLZ⇥Name⏎10115⇥Konrad Ulmenhof` ergibt PLZ und eine Person statt Ort und Nachname.
  - Etikett im Spaltenkopf: `PLZ⇥Fallnummer⏎10115⇥4711555` – der Kopf „Fallnummer“ ist kein Etikett für die erste Zelle
    der nächsten Zeile; „10115“ ist `PLZ` statt `FALLNUMMER`.
- Ein Etikett in der Zelle selbst bleibt stärker als der Spaltenkopf (`PID 4711555` in der Spalte „Fallnummer“ ergibt
  `PATIENTENNUMMER`) und gehört in Nummernspalten nicht mehr zur Stelle: Ersetzt wird „4711555“, nicht „PID“ oder
  „Fall-Nr. 4711555“.

**1.4.0** (keine Brüche: wer wie bisher aufruft, bekommt dieselben Funde – Typ, Stelle, Regel, Begründung, Entität)

- **Neues Feld `sicherheit`** an jedem Fund (`'sicher' | 'wahrscheinlich' | 'unsicher'`, Typ `Sicherheit`), festgelegt je
  Regel; Tabelle `SICHERHEIT_JE_REGEL` und `SICHERHEITEN` exportiert. Im Typ `Fund` optional, Stufe 1 setzt es immer.
- **Neue Option `kontext: 'medizin' | 'allgemein'`** (Standard `'medizin'`, unverändert).
- **Neue Schnittstelle `erstelleSitzung(optionen)`** mit `sitzung.erkenne(text)` / `sitzung.erkenneDetail(text)` für
  lange Texte in Stücken.
- **Laufzeit annähernd linear:** 400 KB dicht gefüllter Fließtext in rund 0,4 s statt 49 s, 400 KB Korpustext in
  1,2 s statt 15 s; die Zeit je KB wächst von 50 KB bis 400 KB höchstens um das 1,3-Fache (`npm run laufzeit`;
  Überschneidungen und Namensverfolgung ohne Vergleich „jede mit jeder“).
- Tabelle aus PDF oder Bild, Zeile mit nur einem Wert ohne Tabulatoren („4711999“): Der Wert wird gemeldet – mit dem Typ
  der Spalte, zu der er als einzige passt, sonst als allgemeine Nummer (`VORGANGSNUMMER`), Sicherheit `unsicher`; ein Name
  darin wird wie in den übrigen Zeilen `PATIENT`.
- Unter einem Tabellenkopf geht die Spalte vor der Postleitzahl: `Personalnummer⇥Name⏎77123⇥Konrad Ulmenhof` ergibt
  `PERSONALNUMMER` und eine Person statt PLZ, Ort und Nachname.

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
| `npm run berufe:erzeugen` | Berufe und Tätigkeiten aus Wikidata | lädt das Skript selbst; `-- --neu` lädt neu |
| `npm run fachwoerter-wikidata:erzeugen` | Eiweiße, Gene, Zellen, Gewebe, Anatomie, Marker, Färbungen, Erreger aus Wikidata | lädt das Skript selbst (`-- --neu` lädt neu, `-- --nur-vorhanden` nur mit den schon geladenen Abfragen); braucht die Rohdaten der Namensbremse |
| `npm run fachwoerter-wiktionary:erzeugen` | `wiktionary/dewiktionary-latest-pages-articles.xml.bz2` | [dumps.wikimedia.org/dewiktionary/latest](https://dumps.wikimedia.org/dewiktionary/latest/); braucht `bzip2` |

Reihenfolge: woerterbuecher → fachwoerter → englisch → namensbremse → arzneimittel → berufe → fachwoerter-wikidata → fachwoerter-wiktionary, jeweils auch, wenn sich eine vorher erzeugte oder eine
handgepflegte Namensliste ändert. Danach Quelle und Stand in `src/quellen.ts` nachführen und `npm run lizenzen:schreiben`.
