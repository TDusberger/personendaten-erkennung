// Beruf und Arbeitgeber – nur im Kontext ("arbeitet als", "ist …", "von Beruf", Klammer nach Namen).
import { MENGE_DANACH, W, istKeinName, istKeinWert, istKlein, normal, tokens, type Kandidat } from './werkzeuge.ts';

export function istBeruf(wort: string): boolean {
  // Wikidata-Liste (seit 1.5.0): genaue Form, männlich oder weiblich ("Raumausstatterin", "Glasbläserin")
  if (W.berufeWikidata.has(normal(wort))) return true;
  const n = normal(wort).replace(/aerzt/g, 'arzt');
  // Weibliche Form mit Umlaut ("Köchin" → "Koch", "Bäuerin" → "Bauer") und "-frau" zu "-mann" ("Bürokauffrau"), seit 1.5.1
  const ohneUmlaut = (x: string) => (/aeu/.test(x) ? x.replace(/aeu(?!.*aeu)/, 'au') : x.replace(/(ae|oe|ue)(?!.*(?:ae|oe|ue))/, (u) => u[0]));
  const formen = [n, n.replace(/innen$/, ''), n.replace(/in$/, ''), n.replace(/in$/, 'e'), n.replace(/e$/, ''), n.replace(/r$/, ''),
    ...(/in$/.test(n) ? [ohneUmlaut(n.replace(/in$/, ''))] : []), ...(/frau$/.test(n) ? [n.replace(/frau$/, 'mann')] : []), ...(/euse$/.test(n) ? [n.replace(/euse$/, 'eur')] : []),
    ...(/te$/.test(n) ? [`${n}r`] : [])];
  for (const f of formen) {
    if (f.length < 3) continue;
    if (W.berufe.has(f)) return true;
    // Kompositum: "Grundschullehrerin" → "lehrer"
    for (let i = 3; i <= f.length - 5; i++) if (W.berufe.has(f.slice(i)) || W.berufe.has(f.slice(i).replace(/^-/, ''))) return true;
  }
  return false;
}

const KONTEXT = /(?:\bals|von beruf|beruf\s*:?|gelernte[rn]?|ausgebildete[rn]?|ehemalige[rn]?|ehemals|ehem\.|früher|pensionierte[rn]?|selbstständige[rn]?|selbständige[rn]?|\bist(?:\s+eine?)?|\bsind|\bwar(?:\s+eine?)?|jährige[rn]?|azubi|auszubildende[rn]?|ausbildung\s+zu[mr]|studiert|beruflich|tätig\s+als|arbeitet\s+als)\s+$/iu;
const KLAMMER_NACH_NAME = /\p{L}[\p{L}'’-]+\s\($/u;
// Dienststellung im Haus ("Dr. Brenner (Chefarzt)", "(Stationsleitung)" unter einer Unterschrift): Funktion des Absenders,
// keine Berufsangabe in den Sozialdaten (seit 1.5.2)
const DIENSTSTELLUNG = /^(?:(?:chef|ober|assistenz|stations|funktions|sekundar|primar|leitende[rn]?|leit)(?:arzt|aerztin|aerzte)|(?:chef|ober|assistenz)(?:arzt|aerztin)|(?:stations|pflegedienst|bereichs|abteilungs|team|praxis|klinik|sektions)(?:leitung|leiter|leiterin)|(?:klinik|ärztliche[rn]?|aerztliche[rn]?|pflege)?direktor(?:in)?|professor(?:in)?|dozent(?:in)?|oberschwester|oberpfleger|praxisinhaber(?:in)?)$/;

/**
 * Auslöser, nach denen auch ein Wort außerhalb der Listen mit Berufsendung ein Beruf ist (seit 1.5.0): "Beruf: Gleisbauerin",
 * "arbeitet als Servicekraft", "zuletzt Hafenarbeiter", "Sozialanamnese: verheiratet, Bürokauffrau". Nicht nach "als", "ist",
 * "früher" allein ("als Folge", "früher Raucher").
 */
const STARK = /(?:beruf[ \t]*:|von[ \t]+beruf|(?:arbeitet|tätig|beschäftigt|angestellt)[ \t]+als|zuletzt(?:[ \t]+als)?|(?:in[ \t]+den[ \t]+)?beruf[ \t]+als|(?:wieder)?einstieg[ \t]+als|(?:umschulung|ausbildung|weiterbildung)[ \t]+(?:zu[mr]|als))(?:[ \t]+|[ \t]*\r?\n[ \t]*)$/iu;
/** Abschnitt Sozialanamnese, auch mit Zusatz ("Sozialanamnese / Lebenssituation:"); seit 1.5.1 auch mit dem Beruf am Anfang der nächsten Zeile */
const SOZIAL_KOPF = String.raw`(?:sozial(?:anamnese)?|soziales)(?:[ \t]*[\/&][ \t]*\p{L}+)?[ \t]*:`;
const SOZIAL = new RegExp(`${SOZIAL_KOPF}(?:[^\\n]*?(?:[,;]|\\bals))?[ \\t]*(?:(?:gelernte[rn]?|ehemalige[rn]?|ehem\\.|selbst(?:st)?ändige[rn]?)[ \\t]+)?$`, 'iu');
const SOZIAL_ZEILE = new RegExp(`${SOZIAL_KOPF}[ \\t]*\\r?\\n[ \\t]*(?:[-–•*][ \\t]*)?(?:(?:gelernte[rn]?|ehemalige[rn]?|ehem\\.)[ \\t]+)?$`, 'iu');
/** "früher Schneiderin", "ehemals Schreiner": nur Wörter aus den Berufslisten, keine Lebensweise ("früher Raucher") */
const FRUEHER = /(?:früher|ehemals|ehem\.|ehemalige[rn]?)[ \t]+$/iu;
/** Eindeutige Berufsbausteine am Ende einer Zusammensetzung (seit 1.5.2) */
const STARKE_ENDUNG = /^\p{L}{3,}(?:schmied|macher|bauer|fuehrer|arbeiter|haendler|leiter|wart|wirt|meister|helfer|gehilfe|geselle|angestellte|techniker|monteur|mechaniker|fahrer|verkaeufer|pfleger|kaufmann|kauffrau|fachkraft)(?:in|innen|r)?$/u;
const BERUF_ENDUNG = /(?:frau|mann|kraft|meister(?:in)?|helfer(?:in)?|schwester|pfleger(?:in)?|erin|er|schmied(?:in)?|wart(?:in)?|wirt(?:in)?|koch|köchin|koechin|gehilfe|gehilfin|geselle|gesellin|angestellte[r]?|beamte[r]?|beamtin|assistent(?:in)?|referent(?:in)?|therapeut(?:in)?|pädagog(?:e|in)|paedagog(?:e|in)|ist(?:in)?|eur(?:in)?|ant(?:in)?|loge|login)$/;
/**
 * Hilfsmittel in derselben Zeile ("Sozialanamnese: Rollator, Treppenlifter", seit 1.5.2): dort ist ein Wort, das nur über
 * die Endung als Beruf gelten würde, ein weiteres Hilfsmittel
 */
const HILFSMITTEL = /(?:rollator|rollstuhl|pflegebett|gehstock|gehhilfe|gehwagen|unterarmgehstütze|hörgerät|brille|toilettenstuhl|nachtstuhl|badewannenlift|treppenlift|duschstuhl|duschhocker|hausnotruf|hilfsmittel|inkontinenzmaterial|sauerstoffgerät|prothese|orthese|lifter)/iu;
/** Personenwörter als Satzgegenstand ("Der Patient ist …"): danach bleibt "ist" ein Berufsauslöser */
const PERSON_SUBJEKT = /^(?:patient|patientin|mann|frau|ehemann|ehefrau|tochter|sohn|mutter|vater|bruder|schwester|partner|partnerin|lebensgefährte|lebensgefährtin|bewohner|bewohnerin|klient|klientin|kind|enkel|enkelin|nachbar|nachbarin|herr|versicherte|versicherter|antragsteller|antragstellerin|betroffene|betroffener|person|kollege|kollegin)$/i;

/** Keine Berufe trotz Endung: Lebensweise, Krankheit als Person, Familie, Herkunft ("Raucher", "Diabetiker", "Ehemann", "Italiener") */
const KEIN_BERUF =
  /(?:lifter|halter|filter|roller|ständer|staender|sauger|regler|schalter|stecker|zähler|zaehler|wärmer|waermer|raucher|trinker|rentner|witwer?|vegetarier|veganer|iker|konsument|ehemann|ehefrau|jungfrau|lebensgefaehrt|mutter|vater|bruder|tochter|aner|ener|laender|patient|angehoerig|nachbar|partner|mitglied|teilnehmer|besucher|bewohner|traeger|spender|empfaenger)(?:in|innen)?$|^(?:schwester|halbschwester|stiefschwester|zwillingsschwester|mann|frau)$/;

export function mitBerufsendung(wort: string): boolean {
  if (!/^\p{Lu}\p{Ll}{3,}/u.test(wort) || wort.length < 6) return false;
  const n = normal(wort);
  if (!BERUF_ENDUNG.test(n) || KEIN_BERUF.test(n)) return false;
  // Gewöhnliche und medizinische Wörter ("Fieber", "Zucker", "Schulter") sind keine Berufe; eine eindeutige Berufsendung
  // in einer Zusammensetzung ("Hufschmied", "Orgelbauer", "Platzwart") gilt auch, wenn das Wort in der Fachwortliste steht
  if (W.haeufig.has(n) || W.medizin.has(n) || W.fach.has(n) || W.wirkstoffe.has(n) || W.labor.has(n)) return false;
  if (W.fachwoerter.has(n) && !STARKE_ENDUNG.test(n)) return false;
  // Herkunft ("Berliner", "Pfälzerin") und Namen
  const stamm = n.replace(/(?:erin|er)$/, '');
  if (W.orte.has(stamm) || W.gemeinden.has(stamm) || W.vornamen.has(n) || W.nachnamen.has(n)) return false;
  return true;
}
/**
 * Wetter-, Zustands- und Zeitwörter sind nie ein Arbeitgeber ("Fahrer bei Glatteis verunglückt", "bei Nacht", "bei
 * Dienstende", seit 1.5.2) – auch als Zusammensetzung
 */
const KEIN_ARBEITGEBER = /(?:eis|schnee|regen|nebel|wetter|sturm|glätte|glaette|hitze|kälte|kaelte|frost|nässe|naesse|wind|gewitter|dunkelheit|nacht|tag|morgen|abend|dienst|dienstende|dienstbeginn|schicht|feierabend|pause|urlaub|unfall|gelegenheit|bedarf|belastung|arbeit|tätigkeit|taetigkeit|beginn|ende)$|^(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|januar|februar|maerz|april|mai|juni|juli|august|september|oktober|november|dezember)$/;
const VERBINDUNG = /^[ \t]+(bei(?:[ \t]+(?:der|dem|den))?|am|im|an[ \t]+der|in[ \t]+der|in[ \t]+dem)[ \t]+/iu;

function arbeitgeberAb(text: string, pos: number, kleinText: boolean): [number, number] | null {
  const v = VERBINDUNG.exec(text.slice(pos));
  if (!v) return null;
  const start = pos + v[0].length;
  const t = tokens(text.slice(start, start + 90));
  let ende = start;
  let anzahl = 0;
  let eigen = false;
  for (let i = 0; i < t.length; i++) {
    const w = t[i].text;
    const luecke = text.slice(ende, start + t[i].start);
    if (i > 0 && !/^[ \t]*(?:&[ \t]*)?$|^-$|^\.[ \t]+$/.test(luecke)) break;
    if (/^(am|an|der)$/.test(w) && anzahl > 0) {
      // "praxis am rathausplatz", "Apotheke an der Brücke"
      const n = t[i + 1];
      if (n && (kleinText || /^\p{Lu}/u.test(n.text))) continue;
      break;
    }
    if (/^(GmbH|AG|KG|Co|eG|e|V|SE|UG|Partner)$/.test(w)) { ende = start + t[i].ende; continue; }
    if (istKlein(w) && !kleinText) break;
    if (W.funktion.has(normal(w))) break;
    if (KEIN_ARBEITGEBER.test(normal(w)) && !W.nachnamen.has(normal(w)) && !W.einrichtung.has(normal(w))) break;
    if (!istKeinName(w)) eigen = true;
    ende = start + t[i].ende;
    anzahl++;
    if (anzahl >= 5) break;
  }
  if (!anzahl || !eigen) return null;
  if (text[ende] === '.' && /^(Co|e\.V|V)$/.test(text.slice(ende - 2, ende))) ende++;
  return [start, ende];
}

export function findeBerufe(text: string, kleinText: boolean): Kandidat[] {
  const aus: Kandidat[] = [];
  const toks = tokens(text);
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i];
    const davor = text.slice(Math.max(0, t.start - 40), t.start);
    const zeile = text.slice(text.lastIndexOf('\n', t.start - 1) + 1, t.start).slice(-160);
    const stark = STARK.test(davor) || SOZIAL.test(zeile) || SOZIAL_ZEILE.test(text.slice(Math.max(0, t.start - 80), t.start));
    const liste = istBeruf(t.text);
    if (liste && !stark && FRUEHER.test(davor) && KEIN_BERUF.test(normal(t.text))) continue;
    if (!liste && !(stark && mitBerufsendung(t.text))) continue;
    // In einer Aufzählung von Hilfsmitteln ist ein Wort nur mit Berufsendung kein Beruf (seit 1.5.2)
    if (!liste && HILFSMITTEL.test(zeile + text.slice(t.ende, text.indexOf('\n', t.ende) < 0 ? text.length : text.indexOf('\n', t.ende)))) continue;
    // "ist/war/sind" nach einer Sache als Satzgegenstand ("Die Anzeige ist Reiter und Liste zugleich", seit 1.5.2): kein Beruf
    if (!stark) {
      const subjekt = /(?:^|[^\p{L}])(?:der|die|das|ein|eine|dieser|diese|dieses)[ \t]+(\p{Lu}[\p{L}-]*)[ \t]+(?:ist|war|sind|waren)(?:[ \t]+(?:eine?|ein))?[ \t]+$/iu.exec(davor);
      if (subjekt && !PERSON_SUBJEKT.test(subjekt[1]) && !W.vornamen.has(normal(subjekt[1])) && !W.nachnamen.has(normal(subjekt[1]))) continue;
    }
    const klammer = KLAMMER_NACH_NAME.test(davor);
    if (klammer && !stark && DIENSTSTELLUNG.test(normal(t.text))) continue;
    if (!stark && !KONTEXT.test(davor) && !klammer) {
      // Arbeitgeber nach einem Beruf ohne Auslöser (seit 1.5.0): "Lageristin bei Spedition Ostermann", "Verkäufer im Kaufhaus
      // Lindner". Der Beruf selbst gilt nur im Kontext als BERUF (wie bisher). Der Arbeitgeber braucht einen Eigennamen
      // ("Lehrer im Ruhestand", "Maurer bei der Firma" bleiben); nicht bei Heilberufen und Funktionen ("Oberarzt im Klinikum
      // Mannheim": Einrichtung)
      const n = normal(t.text);
      if (!liste || !/^\p{Lu}/u.test(t.text) || W.funktion.has(n) || /(?:arzt|aerztin|pfleg|schwester|therapeut|hebamme|sanitaeter|apotheker|psycholog|chirurg|helfer)/.test(n)) continue;
      const ag = arbeitgeberAb(text, t.ende, kleinText);
      if (!ag || !/^[ \t]+(?:bei|im)[ \t]/.test(text.slice(t.ende, ag[0]))) continue;
      if (!text.slice(ag[0], ag[1]).split(/[ \t]+/).some((w) => /^\p{Lu}\p{Ll}/u.test(w) && !istKeinName(w) && !W.haeufig.has(normal(w)) && !W.einrichtung.has(normal(w)))) continue;
      aus.push({ typ: 'ARBEITGEBER', start: ag[0], ende: ag[1], regel: 'arbeitgeber-nach-beruf', begruendung: 'Arbeitgeber/Einrichtung nach Berufsangabe', prio: 67, wortbasiert: true });
      continue;
    }
    // Funktionsbezeichnung vor einem Namen ("Oberarzt Dr. Wolff") ist kein Beruf im Sinne der Sozialdaten
    if (/^[ \t]+(?:Dr\.|Prof\.|Herr|Frau|\p{Lu}\p{Ll}+[ \t]\p{Lu}\p{Ll})/u.test(text.slice(t.ende, t.ende + 30))) continue;
    let start = t.start;
    let ende = t.ende;
    // "Azubi Kfz-Mechatroniker"
    if (/^(azubi|auszubildende[rn]?)$/i.test(t.text) && toks[i + 1] && /^[ \t]+$/.test(text.slice(t.ende, toks[i + 1].start)) && istBeruf(toks[i + 1].text)) {
      ende = toks[i + 1].ende;
      i++;
    }
    // "Studentin der Pharmazie", "Pfarrer i. R.", "Lehrer für Mathematik"
    const zusatz = /^(?:[ \t]+(?:der|des|für)[ \t]+[\p{Lu}][\p{L}-]+|[ \t]*i\.[ \t]?R\.|[ \t]+a\.[ \t]?D\.)/u.exec(text.slice(ende));
    if (zusatz) ende += zusatz[0].length;
    aus.push({ typ: 'BERUF', start, ende, regel: 'beruf-kontext', begruendung: `Berufsangabe („${text.slice(start, ende)}“) im Kontext`, prio: 52, wortbasiert: true });
    const ag = arbeitgeberAb(text, ende, kleinText);
    if (ag) aus.push({ typ: 'ARBEITGEBER', start: ag[0], ende: ag[1], regel: 'arbeitgeber-nach-beruf', begruendung: 'Arbeitgeber/Einrichtung nach Berufsangabe', prio: 67, wortbasiert: true });
  }
  // "arbeitet bei X", "beschäftigt bei X", "Arbeitgeber: X"
  for (const m of text.matchAll(/(?<![\p{L}])(?:arbeitet|beschäftigt|angestellt|tätig)(?=[ \t]+bei)/giu)) {
    const ag = arbeitgeberAb(text, m.index + m[0].length, kleinText);
    if (ag) aus.push({ typ: 'ARBEITGEBER', start: ag[0], ende: ag[1], regel: 'arbeitgeber-kontext', begruendung: 'Arbeitgeber nach „arbeitet/beschäftigt bei“', prio: 67, wortbasiert: true });
  }
  for (const m of text.matchAll(/(?<![\p{L}])(?:arbeitgeber|firma|betrieb)[ \t]*:[ \t]*([\p{Lu}][^\n,;]{2,60})/giu)) {
    const wert = m[1].trimEnd();
    // Wert muss zum Etikett passen (seit 1.5.4): großgeschrieben (das Flag i ließ auch "unbekannt" zu), kein Platzhalter
    // ("siehe Vertrag"), keine Menge ("20 Euro"). Ein einzelnes gewöhnliches Wort bleibt sicher: Firmennamen stehen oft
    // in den Wortlisten ("Bosch", "Siemens")
    if (!/^\p{Lu}/u.test(wert) || istKeinWert(wert) || (/^\d/.test(wert) && MENGE_DANACH.test(wert.replace(/^\d+(?:[.,]\d+)?/, '')))) continue;
    const s = m.index + m[0].length - m[1].length;
    aus.push({ typ: 'ARBEITGEBER', start: s, ende: s + wert.length, regel: 'arbeitgeber-etikett', begruendung: 'Wert nach „Arbeitgeber:“', prio: 67, wortbasiert: true });
  }
  return aus;
}
