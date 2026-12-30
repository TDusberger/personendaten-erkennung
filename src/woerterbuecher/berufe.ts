// Berufsbezeichnungen (männliche Form; weibliche Formen werden über "-in" erkannt).
// Eigene Zusammenstellung, Quelle und Lizenz: siehe LIZENZEN.md.
// Als BERUF gewertet werden sie nur im Kontext ("arbeitet als", "ist", "von Beruf", "Beruf:",
// Klammer nach einem Namen, "gelernter" …) – Arzt, Pfleger usw. kommen in Briefen sonst als Funktion vor.
import { liste } from './hilfen.ts';

export const BERUFE = liste(`
Arzt Zahnarzt Tierarzt Apotheker Krankenpfleger Pfleger Altenpfleger Gesundheits- Pflegefachmann Hebamme Entbindungspfleger
Physiotherapeut Ergotherapeut Logopäde Psychologe Psychotherapeut Heilpraktiker Rettungssanitäter Notfallsanitäter
Sanitäter Arzthelfer Sprechstundenhelfer Laborant Lehrer Grundschullehrer Gymnasiallehrer Erzieher Sozialarbeiter
Sozialpädagoge Pädagoge Professor Dozent Wissenschaftler Forscher Ingenieur Informatiker Programmierer Softwareentwickler
Entwickler Techniker Elektriker Elektroniker Mechaniker Mechatroniker Kfz-Mechaniker Kfz-Mechatroniker Schlosser
Schreiner Tischler Zimmermann Maurer Dachdecker Maler Lackierer Installateur Klempner Fliesenleger Gärtner Landwirt
Bauer Winzer Koch Bäcker Konditor Metzger Fleischer Kellner Hotelfachmann Friseur Kosmetiker Verkäufer Kassierer
Einzelhandelskaufmann Kaufmann Bankkaufmann Industriekaufmann Bürokaufmann Steuerberater Buchhalter Controller
Wirtschaftsprüfer Rechtsanwalt Anwalt Notar Richter Staatsanwalt Polizist Polizeibeamter Beamter Soldat Feuerwehrmann
Busfahrer Fahrer Taxifahrer Lkw-Fahrer Kraftfahrer Berufskraftfahrer Lokführer Pilot Flugbegleiter Stewardess
Lagerist Lagerarbeiter Fachlagerist Logistiker Staplerfahrer Paketbote Postbote Zusteller Kurier Hausmeister
Reinigungskraft Gebäudereiniger Putzfrau Pförtner Wachmann Sicherheitsmitarbeiter Journalist Redakteur Fotograf
Künstler Musiker Schauspieler Designer Grafiker Architekt Bauleiter Vorarbeiter Meister Handwerker Arbeiter
Fabrikarbeiter Schichtarbeiter Produktionshelfer Helfer Monteur Schweißer Dreher Zerspanungsmechaniker Industriemechaniker
Chemikant Chemiker Biologe Physiker Mathematiker Pfarrer Pastor Priester Diakon Theologe Filialleiter Geschäftsführer
Abteilungsleiter Teamleiter Manager Unternehmer Selbstständiger Selbständiger Inhaber Berater Vertriebsmitarbeiter
Außendienstmitarbeiter Sachbearbeiter Verwaltungsangestellter Angestellter Sekretär Assistent Bibliothekar
Student Studentin Schüler Auszubildender Azubi Rentner Pensionär Hausfrau Hausmann Arbeitsloser Frührentner
Landschaftsgärtner Florist Optiker Hörgeräteakustiker Zahntechniker Orthopädietechniker Augenoptiker Bestatter
Straßenbahnfahrer Kranführer Bergmann Steiger Seemann Fischer Förster Jäger Tierpfleger Hundetrainer Reitlehrer
Trainer Sportlehrer Fitnesstrainer Masseur Bademeister Kindergärtner Tagesmutter Integrationshelfer Heilerzieher
Betreuer Assistenzarzt Oberarzt Chefarzt Facharzt Hausarzt
Näher Schneider Briefträger Krankenschwester Hauswirtschafter Juwelier Drucker Setzer Buchbinder Schornsteinfeger Fräser
Werkzeugmacher Kürschner Gerber Brauer Küchenhilfe Servicekraft Weber Polsterer Sattler Schuhmacher Schuster Uhrmacher
Goldschmied Steinmetz Glaser Raumpfleger
`);
