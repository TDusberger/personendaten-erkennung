// Häufige deutsche Wörter (Funktionswörter, häufige Nomen/Adjektive/Verben in Befundtexten).
// Dienen als Sperrliste: ein solches Wort wird nie allein aufgrund eines Wörterbuchs oder einer
// Ähnlichkeit (Tippfehler-Toleranz) als Name gewertet. Eigene Zusammenstellung.
import { liste } from './hilfen.ts';

export const FUNKTIONSWOERTER = liste(`
der die das den dem des ein eine einer eines einem einen kein keine keiner keinen keinem und oder aber sondern denn
doch jedoch sowie bzw als wie wenn weil dass ob da daher deshalb damit sodass zu zum zur im in ins am an ans auf aus
bei beim bis durch für gegen gegenüber hinter mit nach neben ohne seit über um unter vom von vor während wegen zwischen
ab außer innerhalb außerhalb laut trotz statt per pro je er sie es wir ihr ich du man sich ihm ihn ihnen uns euch mir
mich dir dich sein seine seiner seinen seinem ihre ihrer ihren ihrem unser unsere dies diese dieser dieses diesen diesem
jene jener welche welcher welches alle alles allem allen jeder jede jedes nicht nur noch schon auch sehr mehr weniger
etwa ca circa bereits erneut weiterhin zudem außerdem dabei hierbei hier dort heute gestern morgen jetzt dann danach
zuvor bisher sonst so ja nein nie immer oft selten teils ist sind war waren wird werden wurde wurden hat haben hatte
hatten kann können konnte konnten soll sollen sollte muss müssen musste darf dürfen bitte gern gerne vielen dank
`);

export const ALLGEMEINE_WOERTER = liste(`
lange langsam schnell kurz klein groß gross gut schlecht neu alt jung hoch tief weit nah frei voll leer warm kalt
links rechts oben unten vorne hinten mitte mittig beidseits normal regelrecht unauffällig auffällig deutlich leicht
schwer mäßig gering stark weich hart rot blau grün weiß weiss schwarz braun gelb grau frank ernst klar sauer süß
will wollen mark rose heide engel linde wolf vogel fuchs hahn bauer koch richter kaiser könig keller stein horn busch
winter sommer herbst frühling frühjahr jahr jahre monat monate woche wochen tag tage nacht nächte stunde stunden
morgens mittags abends nachts früh spät frueh spaet
Herr Frau Herrn Fräulein Kind Kinder Mann Männer Sohn Tochter Mutter Vater Eltern Bruder Schwester Ehemann Ehefrau
Patient Patientin Patienten Arzt Ärztin Ärzte Kollege Kollegin Kollegen Team Station Zimmer Bett Haus Wohnung Heim
Praxis Klinik Klinikum Krankenhaus Labor Termin Brief Bericht Datum Uhr Zeit Seite Blatt Nummer Name Vorname Nachname
Adresse Anschrift Telefon Tel Mobil Handy Fax Mail E-Mail Nr Nummer Kontakt Familie Straße Ort Stadt Land Kreis Ortsteil Gemeinde
Montag Dienstag Mittwoch Donnerstag Freitag Samstag Sonntag Januar Februar März April Mai Juni Juli August September
Oktober November Dezember
Gruß Grüße Grüßen Hallo Liebe Lieber Sehr geehrte geehrter Damen Herren Mit freundlichen kollegialen Viele Beste
Alter Größe Gewicht Puls Blutdruck Temperatur Atmung Bewusstsein Haut Kopf Hals Brust Bauch Rücken Arm Arme Bein Beine
Hand Hände Fuß Füße Knie Hüfte Schulter Wirbelsäule Herz Lunge Leber Niere Nieren Milz Magen Darm Blase Gehirn Auge
Augen Ohr Ohren Nase Mund Zahn Zähne Zunge Gallenblase Leberbett Bergebeutel Nabel
Dienst Frühdienst Spätdienst Nachtdienst Übergabe Pflege Körperpflege Mobilisation Lagerung Essen Trinken Toilette
Rollator Rollstuhl Gehstützen Stuhl Tisch Flur Sturz Besuch Anruf Rückruf Info Information Gespräch Aufklärung
Antrag Rechnung Konto Betrag Summe Gesamt Gesamtbetrag Leistung Faktor Karte Zahlung Überweisung Lastschrift
Gutschrift Saldo Kontostand Miete Lohn Gehalt Zuschuss Eigenanteil Abrechnung Verwendungszweck
Problem Fehler Lösung Ticket Priorität Kommentar Hinweis Achtung Wichtig Bemerkung Anmerkung Nachtrag Notiz
Zugang Zugänge Portal Benutzer Kennwort Passwort Schlüssel Token Login Konfiguration Einstellungen Schnittstelle
Schnittstellen Umstellung Arbeitsplätze Fragen Betreff Von An Cc Datum Gesendet
`);
