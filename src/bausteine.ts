// Bausteine der Erkennung für Anwendungen, die darauf aufsetzen (Ersatzwerte, Verdachtsstellen, Datumsverschiebung).
// Weniger stabil als die Hauptschnittstelle: kann sich mit jeder Version ändern, deshalb die Version fest einbinden.

// Wörter und Wortlisten. Die nachgeladenen Listen in W brechen vor ladeWoerterbuecher() mit einem Fehler ab.
export { abstand, bekanntesSachwort, esc, imFachlexikon, istKuerzel, istMarkerKuerzel, MEHRDEUTIGE_ORTE, normal, siehtWieSachwortAus, tokens, W, type Token } from './stufe1/werkzeuge.ts';
export { BERUFE } from './woerterbuecher/berufe.ts';
export { DEUTSCH as NACHNAMEN_DEUTSCH } from './woerterbuecher/nachnamen.ts';
export {
  ARABISCH_PERSISCH,
  DEUTSCH_MAENNLICH,
  DEUTSCH_WEIBLICH,
  OSTASIEN_AFRIKA,
  SLAWISCH_OSTEUROPA,
  SUEDEUROPA_WEST,
  TUERKISCH,
} from './woerterbuecher/vornamen.ts';

// Einzelne Regeln
export { findeDaten } from './stufe1/daten.ts';
export { GERICHT_ORT, GERICHT_WORT } from './stufe1/muster.ts';
export { bildungsName } from './stufe1/bildung.ts';
export { nameAusLokalteil, namenAusEmails, type EmailName } from './stufe1/email-namen.ts';
export { gleicherName, inKlassifikation, istRollenwort, passtKuerzel, verfolgeNamen } from './stufe1/namen.ts';

// Datumsangaben und Prüfsummen
export { alsZeitpunkt, MONAT_RE, teilDatum, versetze, vollesDatum, vollesJahr, WOCHENTAG_RE, zerlegeDatum, type Datum } from './datum.ts';
export { istGueltigeIban, istGueltigeKvnr, istGueltigeRvnr, istGueltigeSteuerId, istGueltigNachLuhn } from './pruefsummen.ts';
