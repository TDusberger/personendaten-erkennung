// Schutzbereiche: Textstellen, die nie durch wortbasierte Regeln ersetzt werden dürfen
// (Eponyme in Diagnosen, Wirkstoffe, Laborparameter, medizinische Abkürzungen).
import { EPONYM_KONTEXT } from '../woerterbuecher/erhalt.ts';
import { EPONYM_KONTEXT_ERWEITERT, HERSTELLER } from '../woerterbuecher/eponyme-produkte.ts';
import { liste } from '../woerterbuecher/hilfen.ts';
import { GEMEINDE_INDEX, W, esc, normal, siehtWieSachwortAus, tokens, type Schutz } from './werkzeuge.ts';

/** Verwandtschaftswörter der Familienanamnese. */
const VERWANDTE =
  '(?:Mutter|Vater|Eltern|Elternteil|Bruder|Brüder|Schwester|Schwestern|Geschwister|Halbbruder|Halbschwester|Zwilling|' +
  'Zwillingsbruder|Zwillingsschwester|Sohn|Söhne|Tochter|Töchter|Kind|Kinder|Onkel|Tante|Großmutter|Großvater|Großeltern|' +
  'Oma|Opa|Urgroßmutter|Urgroßvater|Cousin|Cousine|Neffe|Nichte|Enkel|Enkelin|Ehemann|Ehefrau|Partner|Partnerin)';

/** Fachgebiet als Wortende ("Wiederherstellungschirurgie", "Jugendmedizin", "Ohrenheilkunde"). */
const FACH_ENDE = /(?:chirurgie|medizin|heilkunde|logie|iatrie|pädie|therapie|anästhesie|diagnostik|hilfe|pflege|kunde|wissenschaften?)$/iu;
const istFach = (w: string) => W.fach.has(normal(w)) || FACH_ENDE.test(w);

const KONTEXT = [...new Set([...EPONYM_KONTEXT, ...EPONYM_KONTEXT_ERWEITERT])].map(esc).join('|');

/** Anrede oder Titel direkt davor: das folgende Wort ist ein Name, kein Eponym oder Produkt ("Dr. Baker", "Herrn Tinetti"). */
/** Schutzgründe, bei denen ein Name gemeint sein kann (Eponym, Hersteller, Produkt). */
const NAMENSARTIG = /^(?:Eponym|Klassifikation|Skala|Hersteller|Produkt|Gerät|Präparat|Medizinischer Begriff|Verfahren nach)/;
const NAMENSFELD_DAVOR =
  /(?<![\p{L}])(?:Name|Vorname|Nachname|Familienname|Patient(?:in)?|Pat\.|Versicherte[rn]?|Bewohner(?:in)?|Klient(?:in)?)(?:,[ \t]*Vorname)?[ \t]*(?::[ \t]*|\t+[ \t]*| {2,})$/u;
const ANREDE_DAVOR = /(?<![\p{L}])(?:Herrn?|Frau|Hr\.|Fr\.|Dr\.|Prof\.|PD|Sr\.|Schwester|Pfleger(?:in)?|Pfl\.|med\.|dent\.|cand\.)[ \t]+$/u;
/** Titel mit Initiale davor ("Dr. med. K. Parkinson", "Prof. Dr. W. Bechterew", seit 1.5.1): ein Eponym ist dort ein Name (Produkte bleiben geschützt) */
const TITEL_INITIALE_DAVOR = /(?<![\p{L}])(?:Dr|Prof|PD|med|dent)\.?[ \t]+\p{Lu}\.(?:[ \t]?-?\p{Lu}\.)?[ \t]*$/u;

/**
 * Fachwörter vor "nach <Name>": dann ist der Name ein Eponym ("Typ II nach Jäger und Breitner", "Fraktur Typ C2 nach
 * Frykman", "Hernie versorgt nach Shouldice", "Einteilung nach Neer"), höchstens 40 Zeichen davor im selben Satz.
 */
const NACH_KONTEXT = /(?<![\p{L}])(?:Typ|Typs|Grad|Grades|Stadium|Stadien|Klasse|Klassifikation|Klassifizierung|Einteilung|Graduierung|Score|Skala|Kriterien|Index|Fraktur|Läsion|Luxation|Ruptur|Instabilität|Operation|OP|Op\.|Resektion|Rekonstruktion|Plastik|Anastomose|Osteosynthese|Osteotomie|Arthrodese|Technik|Methode|Verfahren|Zugang|Naht|Lagerung|Test|Manöver|Schema|Befund|Morphologie|Muster|versorgt|operiert|klassifiziert|eingeteilt|graduiert|eingestuft|beurteilt|reponiert|stabilisiert)(?![\p{L}])[^\n.;!?]{0,40}$/u;

/** Wortende eines Produkts in Bindestrich-Zusammensetzungen ("Ultrapro-Mesh", "Sapien-3-Klappe", "Corail-Prothese") */
const PRODUKT_ENDE = 'Mesh|Netz|Klappe|Klappenprothese|Prothese|Stent|Stentgraft|Implantat|Schrittmacher|Pumpe|Sensor|System|Ballon|Coil|Graft|Occluder|Linse|Nagel|Platte|Schaft|Pfanne|Inlay|Katheter|Port|Elektrode|Sonde|Verband|Pflaster|Gerät|Monitor';

/** Hersteller aus der Liste als Wortfolge ("Edwards Lifesciences", "B. Braun", "Smith & Nephew") */
const HERSTELLER_RE = new RegExp(
  `(?<![\\p{L}])(?:${[...HERSTELLER].sort((a, b) => b.length - a.length).map((h) => h.split('-').map(esc).join('(?:[ \\t]*&[ \\t]*|[ \\t]+|-)')).join('|')})(?![\\p{L}])`,
  'giu',
);

/** Arzneiform/Dosierung hinter einem Präparatenamen ("Valette 1-0-0", "Euthyrox 75 µg", "Novaminsulfon 500 mg") */
const DOSIERUNG = /^[ \t]+(?:\d+(?:[.,]\d+)?[ \t]?(?:mg|µg|ug|mcg|g|ml|IE|I\.E\.|E|mmol|Hub|Hübe|Trpf\.?|Tropfen|Tbl\.?|Tabl\.?|Kps\.?|Amp\.?|Btl\.?|Sprühstöße|%)(?![\p{L}])|\d(?:[.,]\d)?[ \t]?-[ \t]?\d(?:[.,]\d)?[ \t]?-[ \t]?\d(?:[.,]\d)?(?:[ \t]?-[ \t]?\d(?:[.,]\d)?)?(?![\p{N}]))/u;
const KLASSIFIKATION = liste(`Wagner Weber Forrest Garden Gleason Tossy Rockwood Neer Hinchey Breslow Clark Dukes Fontaine Child
Salter-Harris Lauren Bosniak Fazekas Hunt Fisher Killip Mallampati Ann-Arbor Spetzler Clavien-Dindo Ashworth Janda Barthel`);

export function findeSchutz(text: string): Schutz[] {
  const aus: Schutz[] = [];
  const add = (start: number, ende: number, grund: string) => aus.push({ start, ende, grund });

  // "Morbus Wilson", "M. Parkinson"
  for (const m of text.matchAll(/(?<![\p{L}])(Morbus|M\.)\s+(\p{Lu}[\p{L}'’-]+)(?:[\s-]\p{Lu}[\p{L}'’-]+)?/gu)) {
    const n = normal(m[2].split('-')[0]);
    if (m[1] === 'M.' && !W.eponyme.has(n) && (W.vornamen.has(n) || W.nachnamen.has(n) || !W.eponyme.has(n))) continue;
    add(m.index, m.index + m[0].length, 'Eponym (Morbus …)');
  }
  // "Wilson-Syndrom", "Kayser-Fleischer-Ring", "Barthel-Index", "Alzheimer-Typ"
  for (const m of text.matchAll(new RegExp(`(?<![\\p{L}])\\p{L}[\\p{L}'’]*(?:-\\p{L}[\\p{L}'’]*)*-(?:${KONTEXT}|Kornealring)(?![\\p{L}])`, 'giu'))) add(m.index, m.index + m[0].length, 'Eponym mit Fachbegriff');
  // "Calot'sches Dreieck", "Hashimoto'sche"
  for (const m of text.matchAll(/(?<![\p{L}])\p{Lu}\p{L}+['’]?sche[nmrs]?(?![\p{L}])/gu)) {
    const e = normal(m[0].replace(/['’]?sche[nmrs]?$/, ''));
    if (/['’]/.test(m[0]) || W.eponyme.has(e) || W.eponymeKatalog.has(e)) add(m.index, m.index + m[0].length, 'Eponym (…sche)');
  }
  // Eponym + Fachbegriff als getrennte Wörter: "Parkinson Syndrom", "Glasgow Coma Scale", "Ann Arbor Stadium"
  for (const m of text.matchAll(new RegExp(`(?<![\\p{L}])(\\p{Lu}[\\p{L}-]+)\\s(?:${KONTEXT}|Coma|Scale|Klassifikation)(?![\\p{L}])`, 'gu'))) {
    if (W.eponyme.has(normal(m[1])) || W.eponymeKatalog.has(normal(m[1]))) add(m.index, m.index + m[0].length, 'Eponym mit Fachbegriff');
  }
  // Klassifikationen mit Grad: "Wagner 3", "Weber B", "Forrest IIa", "Gleason 7"
  const klass = KLASSIFIKATION.map(esc).join('|');
  for (const m of text.matchAll(new RegExp(`(?<![\\p{L}])(?:${klass})[\\s-]+(?:Grad|Stadium|Typ)?\\s?(?:[0-9]{1,2}|[IV]{1,4}[a-c]?|[A-D][1-3]?)(?![\\p{L}\\p{N}])`, 'giu'))) add(m.index, m.index + m[0].length, 'Klassifikation');
  // "nach Billroth", "OP nach Whipple"
  for (const m of text.matchAll(/(?<![\p{L}])nach\s(\p{Lu}[\p{L}-]+)/gu)) {
    if (W.eponyme.has(normal(m[1])) || W.eponymeKatalog.has(normal(m[1]))) add(m.index + 5, m.index + m[0].length, 'Verfahren nach …');
  }
  // Familienanamnese: Diagnose oder Befund direkt nach einem Verwandtschaftswort ist nie ein Name
  // ("Mutter Mammakarzinom", "Vater: KHK", "Onkel väterlicherseits Kolonkarzinom", "Großmutter Demenz")
  const fa = new RegExp(
    `(?<![\\p{L}])${VERWANDTE}(?:[ \\t]*:)?[ \\t]+(?:(?:väterlicher|mütterlicher)seits[ \\t]*,?[ \\t]+)?(?:(?:mit|an|bei|hatte|hat|leidet an|verstorben an|gest\\. an)[ \\t]+)?(\\p{L}[\\p{L}\\p{M}-]*)`,
    'gu',
  );
  for (const m of text.matchAll(fa)) {
    const w = m[1];
    // "Kranich & Söhne GmbH": Teil eines Firmennamens, keine Familienanamnese
    if (/&[ \t]*$/.test(text.slice(Math.max(0, m.index - 3), m.index)) || /^(?:GmbH|AG|KG|OHG|GbR|eG|SE|UG|Co)$/.test(w)) continue;
    if (W.diagnosen.has(normal(w)) || siehtWieSachwortAus(w)) {
      const s0 = m.index + m[0].length - w.length;
      add(s0, s0 + w.length, 'Diagnose/Befund nach Verwandtschaftswort');
    }
  }
  // Fachgebiete mit Ergänzungsstrich: "Unfall- und Wiederherstellungschirurgie", "Hals-, Nasen- und Ohrenheilkunde"
  for (const m of text.matchAll(/(?<![\p{L}])(?:\p{L}[\p{L}\p{M}]*-(?:,[ \t]|[ \t](?:und|oder|sowie|bzw\.)[ \t]))+(\p{L}[\p{L}\p{M}-]*)/gu)) {
    if (istFach(m[1])) add(m.index, m.index + m[0].length, 'Fachgebiet (mit Ergänzungsstrich)');
  }
  // Studienkennungen bleiben erhalten (kein Personenbezug): NCT01234567, EudraCT 2019-001234-56, EU CT 2023-501234-12-00, DRKS00012345
  for (const m of text.matchAll(/(?<![\p{L}\p{N}-])(?:NCT\d{8}|DRKS\d{8}|(?:19|20)\d{2}-\d{6}-\d{2}(?:-\d{2})?)(?![\p{L}\p{N}]|-\d)/gu)) {
    add(m.index, m.index + m[0].length, 'Studienkennung');
  }
  // Relative Zeitangaben mit Ordinalzahl sind kein Datum: "am 12. postoperativen Tag", "im 2. Lebensjahr", "24. SSW",
  // "ab dem 3. Behandlungstag", "2. Zyklus". Nur kleingeschriebenes Eigenschaftswort dazwischen ("12. März" bleibt Datum).
  for (const m of text.matchAll(
    /(?<![\p{L}\p{N}.])\d{1,3}\.[ \t]?(?:\p{Ll}[\p{L}-]*\.?[ \t])?(?:Tag(?:es|e|en)?|Woche|Monat|Lebens(?:tag|woche|monat|jahr(?:es|zehnt)?)|Behandlungs(?:tag|woche)|Schwangerschaftswoche|Gestationswoche|SSW|Zyklus|Kurs|Sitzung)(?![\p{L}])/gu,
  )) add(m.index, m.index + m[0].length, 'Relative Zeitangabe');
  // Jahreszeit nach Präposition/Artikel ohne Jahreszahl ("bis zum Sommer", "im Frühjahr", "letzten Winter") – kein Datum, kein Name
  for (const m of text.matchAll(
    /(?<![\p{L}])(?:im|zum|vom|bis|seit dem|ab dem|über den|den|dem|diesen|diesem|dieses|letzten|letztem|nächsten|nächstem|kommenden|vergangenen|Anfang|Mitte|Ende)[ \t]+(?:(?:späten|frühen|kommenden|letzten)[ \t]+)?((?:Früh|Spät|Hoch)?sommer|(?:Spät)?herbst|Winter|Frühjahr|Frühling)(?![\p{L}])(?![ \t]*\d)/giu,
  )) {
    const s0 = m.index + m[0].length - m[1].length;
    add(s0, s0 + m[1].length, 'Jahreszeit');
  }
  // Bezeichnungen von Filialen, Sälen, Gebäudeteilen mit Namen ("Graf Zeppelin-Filiale", "Robert-Koch-Saal") – kein Personenbezug
  for (const m of text.matchAll(
    /(?<![\p{L}])(?:\p{Lu}\p{L}*\.?[ \t])?\p{Lu}[\p{L}'’]*(?:-\p{L}[\p{L}'’]*)*-(?:Filiale|Geschäftsstelle|Saal|Hörsaal|Trakt|Flügel|Pavillon|Gebäude)(?![\p{L}])/gu,
  )) add(m.index, m.index + m[0].length, 'Bezeichnung eines Gebäudeteils/einer Filiale');
  // Säle und Räume mit Nummer ("Saal 3", "Saal: 3", "Raum 2.104", "OP-Saal 2") – Ort einer Veranstaltung, kein Patientenzimmer
  for (const m of text.matchAll(
    /(?<![\p{L}])(?:\p{L}+-)?(?:Saal|Hörsaal|Kreißsaal|Sitzungssaal|Raum|Besprechungsraum|Seminarraum|Konferenzraum|Schulungsraum|Untersuchungsraum|Behandlungsraum)[ \t]*:?[ \t]*\d+(?:\.\d+)*[A-Za-z]?(?![\p{L}\p{N}])/gu,
  )) add(m.index, m.index + m[0].length, 'Saal/Raum');
  // Bankleitzeichen und Kassenstatus sind keine Personenkennungen: BIC, Gläubiger-ID, Versichertenstatus
  for (const m of text.matchAll(/(?<![\p{L}])(?:BIC|SWIFT)(?:-Code)?[ \t]*:?[ \t]*([A-Z]{6}[A-Z0-9]{2}(?:[A-Z0-9]{3})?)(?![\p{L}\p{N}])/gu)) {
    const s0 = m.index + m[0].length - m[1].length;
    add(s0, s0 + m[1].length, 'BIC');
  }
  for (const m of text.matchAll(/(?<![\p{L}\p{N}])[A-Z]{2}\d{2}ZZZ\d{8,11}(?![\p{N}])/gu)) add(m.index, m.index + m[0].length, 'Gläubiger-ID');
  for (const m of text.matchAll(/(?<![\p{L}])(?:Versicherten)?[Ss]tatus[ \t]*:?[ \t]*(\d{1,7})(?![\p{N}])/gu)) {
    const s0 = m.index + m[0].length - m[1].length;
    add(s0, s0 + m[1].length, 'Versichertenstatus');
  }
  // Einzelwörter: Eponyme (außerhalb der Namenswörterbücher), Wirkstoffe, Laborparameter, Abkürzungen
  const toks = tokens(text);
  toks.forEach((t, i) => {
    const n = normal(t.text);
    const istNameImWB = W.vornamen.has(n) || W.nachnamen.has(n);
    // Eponym direkt nach einem Vornamen aus der Liste ist ein Nachname ("Anna Wernicke"), außer als Kompositum ("…-Syndrom")
    const v = toks[i - 1];
    const nachVorname = !!v && text.slice(v.ende, t.start) === ' ' && W.vornamen.has(normal(v.text)) && /^\p{Lu}/u.test(v.text) && text[t.ende] !== '-';
    // Namensform oder Namensfeld schlägt Eponym/Produkt: "Hesselbach, Gerda", "Name, Vorname<TAB>Tinetti", "Patientin: Baker"
    const alsName = nachVorname || imNamensfeld(text, t.start, t.ende);
    // Eponym, das zugleich Orts-/Gemeindename ist ("Hirschberg"), allein nicht schützen – nur im Kompositum/Fachkontext
    const istOrt = W.orte.has(n) || GEMEINDE_INDEX.has(n);
    if ((W.eponyme.has(n) && !istNameImWB && !alsName && !istOrt) || W.wirkstoffe.has(n) || W.labor.has(n)) add(t.start, t.ende, 'Medizinischer Begriff');
    else if (W.produkte.has(n) && !istNameImWB && !alsName) add(t.start, t.ende, 'Produkt');
  });

  // ---- Eponyme im Fachkontext, Skalenkürzel, Hersteller und Produkte
  // "Typ II nach Jäger und Breitner", "Fraktur nach Garden", "Einteilung nach Neer"
  for (const m of text.matchAll(/(?<![\p{L}])nach[ \t]+(\p{Lu}[\p{L}'’]*(?:-\p{L}[\p{L}'’]*)*)(?:[ \t]*(?:,|und|u\.|&|\/)[ \t]*(\p{Lu}[\p{L}'’]*(?:-\p{L}[\p{L}'’]*)*))?/gu)) {
    if (/^(?:Dr|Prof|Herrn?|Frau|Hr|Fr|PD)$/.test(m[1])) continue;
    if (!NACH_KONTEXT.test(text.slice(Math.max(0, m.index - 60), m.index))) continue;
    const s0 = m.index + m[0].indexOf(m[1]);
    add(s0, m.index + m[0].length, 'Eponym (Fachbegriff … nach …)');
  }
  // Klassifikation mit Grad für alle Eponyme außerhalb der Namenslisten ("Frykman 7", "Hoehn-Yahr 2")
  for (const m of text.matchAll(/(?<![\p{L}])(\p{Lu}[\p{L}'’]*(?:-\p{Lu}[\p{L}'’]*)*)[ \t-]+(?:Grad|Stadium|Typ|Klasse)?[ \t]?(?:[0-9]{1,2}[a-c]?|[IV]{1,4}[a-c]?|[A-D][1-3]?)(?![\p{L}\p{N}])/gu)) {
    const teile = m[1].split('-').map(normal);
    if (!teile.every((t) => W.eponyme.has(t)) || teile.some((t) => W.vornamen.has(t) || W.nachnamen.has(t))) continue;
    add(m.index, m.index + m[0].length, 'Klassifikation');
  }
  // Skalenkürzel mit Eponym ("mRankin", "cFazekas")
  for (const m of text.matchAll(/(?<![\p{L}])\p{Ll}{1,2}(\p{Lu}\p{Ll}{2,}(?:-\p{Lu}\p{Ll}+)?)(?![\p{L}])/gu)) {
    if (m[1].split('-').every((t) => W.eponyme.has(normal(t)))) add(m.index, m.index + m[0].length, 'Skala mit Eponym');
  }
  // Hersteller ("Edwards Lifesciences", "Fa. Medtronic")
  for (const m of text.matchAll(HERSTELLER_RE)) add(m.index, m.index + m[0].length, 'Hersteller');
  // Produkt in Bindestrich-Zusammensetzung ("Ultrapro-Mesh", "Sapien-3-Klappe", "Corail-Prothese")
  for (const m of text.matchAll(new RegExp(`(?<![\\p{L}\\p{N}])[\\p{L}\\p{N}]+(?:-[\\p{L}\\p{N}]+)*-(?:${PRODUKT_ENDE})(?![\\p{L}])`, 'gu'))) {
    add(m.index, m.index + m[0].length, 'Produkt (Zusammensetzung)');
  }
  // Produkt mit Größe ("Perimount Magna Ease Gr. 23", "Corail Größe 12")
  for (const m of text.matchAll(/(?<![\p{L}])(\p{Lu}[\p{L}\p{N}-]*(?:[ \t]+[\p{Lu}\p{N}][\p{L}\p{N}-]*){0,3})[ \t]+(?:Gr\.|Größe)[ \t]*\d/gu)) {
    add(m.index, m.index + m[1].length, 'Produkt (mit Größe)');
  }
  // "Modell <Name>", "Gerät: <…>", "Typ: <…>" bei Geräten
  for (const m of text.matchAll(/(?<![\p{L}])Modell[ \t]*:?[ \t]*(\p{Lu}[\p{L}\p{N}-]*(?:[ \t]+[\p{Lu}\p{N}][\p{L}\p{N}-]*){0,3})/gu)) {
    const s0 = m.index + m[0].length - m[1].length;
    add(s0, s0 + m[1].length, 'Gerätemodell');
  }
  for (const m of text.matchAll(/(?<![\p{L}])(?:Gerät|Geräte|Implantat|Produkt|Hersteller)[ \t]*:[ \t]*([^\n\t,;()]{1,40}?)(?=[ \t]*(?:[\n\t,;()]|$|\.[ \t\n]))/gu)) {
    const s0 = m.index + m[0].length - m[1].length;
    if (/\p{L}/u.test(m[1])) add(s0, s0 + m[1].length, 'Gerät/Produkt');
  }
  // Präparat mit Dosierung ("Valette 1-0-0", "Euthyrox 75 µg")
  for (const t of tokens(text)) {
    if (!/^\p{Lu}/u.test(t.text) || t.text.length < 3) continue;
    if (!DOSIERUNG.test(text.slice(t.ende, t.ende + 24))) continue;
    add(t.start, t.ende, 'Präparat (mit Dosierung)');
  }

  // Anrede oder Titel direkt davor: Name, kein Eponym/Produkt ("Dr. Baker", "Herrn Tinetti")
  // Anrede/Titel davor: Eponym- und Produktschutz entfällt ("Dr. Baker"); Diagnosen nach "Schwester" bleiben geschützt
  return aus.filter(
    (b) => !(NAMENSARTIG.test(b.grund) && (ANREDE_DAVOR.test(text.slice(Math.max(0, b.start - 24), b.start)) || (TITEL_INITIALE_DAVOR.test(text.slice(Math.max(0, b.start - 30), b.start)) && W.eponyme.has(normal(text.slice(b.start, b.ende)))) || imNamensfeld(text, b.start, b.ende))),
  );
}

/**
 * Namensform oder Namensfeld: "Hesselbach, Gerda" (Vorname aus der Liste nach dem Komma),
 * "Name, Vorname<TAB>Tinetti", "Patientin: Baker" – dort ist ein Eponym, Hersteller oder Produkt ein Name.
 */
function imNamensfeld(text: string, start: number, ende: number): boolean {
  const kommaVorname = /^,[ \t]*(\p{Lu}\p{Ll}+)/u.exec(text.slice(ende, ende + 30));
  if (kommaVorname && W.vornamen.has(normal(kommaVorname[1]))) return true;
  return NAMENSFELD_DAVOR.test(text.slice(Math.max(0, start - 40), start));
}

/**
 * Besteht der Text nur aus Erhaltungsbegriffen (Diagnosen, medizinische Wörter, Wirkstoffe, Laborparameter,
 * Abkürzungen, Eponyme, Fachabteilungen, Studienkennungen)? Für Vorschläge der Stufe 2: solche Texte werden
 * nicht ersetzt, sondern nur als Hinweis angezeigt.
 */
export function istErhaltText(t: string): boolean {
  if (/^(?:NCT\d{8}|DRKS\d{8}|(?:19|20)\d{2}-\d{6}-\d{2}(?:-\d{2})?)$/.test(t.trim())) return true;
  const woerter = [...t.matchAll(/\p{L}[\p{L}\p{N}]*/gu)].map((m) => m[0]);
  if (!woerter.length) return false;
  let fach = 0;
  for (const w of woerter) {
    const n = normal(w);
    const medizinisch =
      W.medizin.has(n) || W.wirkstoffe.has(n) || W.labor.has(n) || W.abk.has(n) || W.eponyme.has(n) || W.diagnosen.has(n) || W.fach.has(n) || istFach(w);
    if (medizinisch) fach++;
    else if (!W.funktion.has(n) && !W.einrichtung.has(n) && !/^(?:klinik|abteilung|zentrum|institut|sektion|bereich|station|morbus)$/i.test(w)) return false;
  }
  return fach > 0;
}
