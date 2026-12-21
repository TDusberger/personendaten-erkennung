// Schlüsselwörter für Einrichtungen und Fachabteilungen. Eigene Zusammenstellung.
import { liste } from './hilfen.ts';

/** Wörter, die eine Einrichtung bezeichnen. Ein Eigenname davor oder danach macht daraus eine EINRICHTUNG. */
export const EINRICHTUNGS_WOERTER = liste(`
Klinikum Kliniken Klinik Universitätsmedizin Unimedizin Krankenhaus Krankenhäuser Universitätsklinikum Uniklinik Universitätsklinik Spital Hospital
Hospiz Praxis Gemeinschaftspraxis Praxisgemeinschaft Hausarztpraxis Arztpraxis Zahnarztpraxis Privatpraxis Facharztpraxis
Kinderarztpraxis Jugendarztpraxis Berufsausübungsgemeinschaft MVZ Versorgungszentrum Labor Labordiagnostik Laborpraxis
Apotheke Seniorenstift Seniorenzentrum Seniorenheim Altenheim Altenpflegeheim Pflegeheim Pflegezentrum Pflegedienst
Sozialstation Wohnheim Stift Diakoniestation Reha-Klinik Rehaklinik Rehazentrum Kurklinik Tagesklinik Ambulanz
Zentrum Gesundheitszentrum Ärztehaus Kindergarten Kita Kindertagesstätte Schule Grundschule Gymnasium Realschule
Gesamtschule Hochschule Universität Gesundheitsamt Jugendamt Sozialamt Landratsamt Bürgeramt Jobcenter Arbeitsagentur
Agentur Versorgungsamt Rentenversicherung DRV Berufsgenossenschaft Unfallkasse Sparkasse Volksbank Raiffeisenbank
Bank Kreissparkasse Stadtsparkasse Diakonie Caritas Sanitätshaus Physiotherapiepraxis Ergotherapiepraxis
Logopädiepraxis Psychotherapiepraxis Dialysezentrum Blutspendedienst Rettungsdienst Wache Polizeirevier Polizeipräsidium
Amtsgericht Landgericht Betreuungsgericht Notariat Kanzlei
`);

/** Wörter, die eine Fachabteilung oder Fachrichtung bezeichnen; diese bleiben erhalten. */
export const FACH_WOERTER = liste(`
Allgemeinmedizin Anästhesie Anästhesiologie Angiologie Augenheilkunde Chirurgie Allgemeinchirurgie Unfallchirurgie
Viszeralchirurgie Gefäßchirurgie Herzchirurgie Thoraxchirurgie Neurochirurgie Kinderchirurgie Dermatologie
Endokrinologie Gastroenterologie Geriatrie Gynäkologie Geburtshilfe Hämatologie Onkologie HNO Hals-Nasen-Ohren-Heilkunde
Infektiologie Innere Medizin Kardiologie Nephrologie Neurologie Neuroradiologie Nuklearmedizin Orthopädie Pädiatrie
Kinder- Jugendmedizin Jugendpsychiatrie Palliativmedizin Pathologie Pneumologie Psychiatrie Psychosomatik Psychotherapie
Radiologie Rheumatologie Strahlentherapie Radioonkologie Urologie Zahnheilkunde Kieferchirurgie Notfallmedizin
Intensivmedizin Frührehabilitation Rehabilitation Schmerztherapie Labormedizin Laboratoriumsmedizin Mikrobiologie
Transfusionsmedizin Diabetologie Sportmedizin Arbeitsmedizin Physikalische Allgemeinpsychiatrie Gerontopsychiatrie
Suchtmedizin Neonatologie Perinatalzentrum Medizinische Medizinischen Chirurgische Chirurgischen Neurologische
Neurologischen Psychiatrische Psychiatrischen Radiologische Radiologischen Kardiologische Pädiatrische Geriatrische
Internistische Orthopädische Urologische Dermatologische Gynäkologische Onkologische Hämatologische Nephrologische
Gastroenterologische Pneumologische Psychosomatische Klinik Klinikum Abteilung Station Ambulanz Sprechstunde
Notaufnahme Zentrale ZNA Intensivstation Psychische Psychischen Gesundheit Seelische Herz Gefäß Gefäße Lunge Niere
Haut Augen Frauen Kinder Jugendliche Erwachsene Allgemeine Innere Spezielle für und der des II III IV I V VI
Fachabteilung Institut Lehrstuhl
`);
