// Personennamen: Erkennung über Kontext (Anrede, Titel, Rolle), Wörterbücher und Initialen;
// anschließend Verfolgung jedes gefundenen Namens im ganzen Dokument mit Varianten.
import type { ErsetzTyp, Sicherheit } from '../typen.ts';
import { sicherer, stufeVon } from './sicherheit.ts';
import {
  W,
  abstand,
  bekanntesSachwort,
  istGross,
  istKeinName,
  istKeinWert,
  keinNameAlsWert,
  istKlein,
  istKuerzel,
  normal,
  siehtWieSachwortAus,
  tokens,
  type Kandidat,
  type Token,
} from './werkzeuge.ts';
import { namenAusEmails } from './email-namen.ts';
import { findeWendungen, imNamenszusammenhang } from './wendungen.ts';
import { findeTabellenfelder, istEtikett, istKopfwort, istKuerzelEtikett } from './tabelle.ts';
import { Bereiche } from './bereiche.ts';

type PersonTyp = Extract<ErsetzTyp, 'PATIENT' | 'ANGEHOERIGER' | 'ARZT' | 'PFLEGE' | 'PERSONAL' | 'PERSON'>;

interface Ausloeser {
  typ: PersonTyp;
  /** 3 = Rolle/Beziehung/Etikett, 2 = Titel (Dr., Prof.), 1 = Anrede, 0 = nur Wörterbuch */
  staerke: number;
  /** Etikett mit Doppelpunkt ("Patient:", "Von:"): erlaubt "Nachname, Vorname", GROSSSCHRIFT, Kleinschreibung */
  etikett?: boolean;
  /** Nur gültig, wenn ein Doppelpunkt folgt */
  nurMitDoppelpunkt?: boolean;
  /**
   * Rolle außerhalb der Medizin ("Mieter", "Kunde", "Antragsteller"): ohne Doppelpunkt, Anrede oder Titel nur vor zwei
   * großgeschriebenen Wörtern oder einem Wort aus den Namenslisten ("Mieter Ottokar Wiesengrund", "Kundin Müller")
   */
  zweiWoerter?: boolean;
  /** Typ im Kontext "allgemein" (siehe typAllgemein), wenn bekannt */
  allgemein?: PersonTyp;
}

/**
 * Typ einer Person im Kontext "allgemein" (Miet-, Schul-, Kunden-, Rechtssachen): Anrede, Namensfelder und allgemeine
 * Rollen ergeben PERSON statt PATIENT; ARZT und PFLEGE nur bei eindeutigem Zusammenhang ("Dr. med.", "Ärztin",
 * "Pflege:", "Pflegekraft"); Verwandtschaftswörter bleiben ANGEHOERIGER.
 * wort: das Rollen-, Anrede- oder Etikettwort, das den Typ bestimmt hat; med: "Dr. med." (oder "dent.") in der Titelkette.
 */
export function typAllgemein(wort: string, a: { typ: PersonTyp; etikett?: boolean }, med = false): PersonTyp {
  const w = wort.trim().toLowerCase().replace(/[.:]+$/, '');
  switch (a.typ) {
    case 'PATIENT':
      return /^(?:patient(?:in|en)?|patient\/in|pat|patientenname)$/.test(w) ? 'PATIENT' : 'PERSON';
    case 'ARZT':
      if (/^(?:dr|prof|pd|priv\.-doz)$/.test(w)) return med ? 'ARZT' : 'PERSON';
      return /^(?:kollegen?|kollegin|gez|freigegeben|assistenz|1\. assistenz|zuweiser(?:in)?|einsender(?:in)?|unterschrift arzt|narkose)$/.test(w) ? 'PERSON' : 'ARZT';
    case 'PFLEGE':
      if (/^(?:schwester|sr)$/.test(w)) return 'PERSON';
      if (w === 'pflege') return a.etikett ? 'PFLEGE' : 'PERSON';
      return 'PFLEGE';
    default:
      return a.typ;
  }
}

const A = (typ: PersonTyp, staerke: number, extra: Partial<Ausloeser> = {}): Ausloeser => ({ typ, staerke, ...extra });

const AUSLOESER: [string, Ausloeser][] = [
  // Anreden
  ['herrn?', A('PATIENT', 1)], ['hr', A('PATIENT', 1)], ['frau', A('PATIENT', 1)], ['fr', A('PATIENT', 1)],
  ['fräulein', A('PATIENT', 1)], ['frl', A('PATIENT', 1)],
  // Titel
  ['dr', A('ARZT', 2)], ['prof', A('ARZT', 2)], ['pd', A('ARZT', 2)], ['priv\\.-doz', A('ARZT', 2)],
  ['dipl\\.-psych', A('PERSONAL', 3)], ['dipl\\.-med', A('ARZT', 2)],
  // Ärztliche Rollen
  ['kollegen?', A('ARZT', 3)], ['kollegin', A('ARZT', 3)], ['(?:ober|chef|stations|assistenz|fach|haus|dienst|not|kinder|zahn|konsil)?(?:arzt|ärztin)', A('ARZT', 3)],
  ['oa', A('ARZT', 3)], ['oä', A('ARZT', 3)], ['operateur(?:in)?', A('ARZT', 3)], ['assistenz', A('ARZT', 3)],
  ['anästhesie', A('ARZT', 3)], ['anästhesist(?:in)?', A('ARZT', 3)], ['zuweiser(?:in)?', A('ARZT', 3)],
  ['einsender(?:in)?', A('ARZT', 3)], ['konsiliarius', A('ARZT', 3)], ['gez', A('ARZT', 3)],
  ['freigegeben', A('ARZT', 3)], ['radiologe|radiologin|chirurg(?:in)?|internist(?:in)?|neurologe|neurologin', A('ARZT', 3)],
  // Pflege
  ['schwester', A('PFLEGE', 3)], ['sr', A('PFLEGE', 3)], ['pfleger(?:in)?', A('PFLEGE', 3)], ['pfl', A('PFLEGE', 3)],
  ['pflegekraft', A('PFLEGE', 3)], ['pflegefachkraft', A('PFLEGE', 3)], ['pflege', A('PFLEGE', 3)],
  ['krankenschwester', A('PFLEGE', 3)], ['krankenpfleger(?:in)?', A('PFLEGE', 3)], ['springer(?:in)?', A('PFLEGE', 3, { nurMitDoppelpunkt: true })],
  ['stationsleitung', A('PFLEGE', 3)], ['hebamme', A('PFLEGE', 3)], ['bezugspflege', A('PFLEGE', 3)],
  // Personalfelder in Pflege- und OP-Dokumenten
  ['anästhesiepflege|intensivpflege|funktionspflege|op-pflege|op-schwester|op-pfleger(?:in)?|pdl|pflegedienstleitung|wohnbereichsleitung|schichtleitung', A('PFLEGE', 3)],
  ['instrumentierende?|instrumentiert', A('PFLEGE', 3, { nurMitDoppelpunkt: true })],
  // Angehörige
  ['mutter', A('ANGEHOERIGER', 3)], ['vater', A('ANGEHOERIGER', 3)], ['eltern', A('ANGEHOERIGER', 3)],
  ['ehefrau', A('ANGEHOERIGER', 3)], ['ehemann(?:s)?', A('ANGEHOERIGER', 3)], ['ehegatt(?:e|in)', A('ANGEHOERIGER', 3)],
  ['gatt(?:e|in)', A('ANGEHOERIGER', 3)], ['sohn', A('ANGEHOERIGER', 3)], ['tochter', A('ANGEHOERIGER', 3)],
  ['bruder', A('ANGEHOERIGER', 3)], ['enkel(?:in)?', A('ANGEHOERIGER', 3)], ['oma|opa|großmutter|großvater', A('ANGEHOERIGER', 3)],
  ['tante|onkel|neffe|nichte|cousin|cousine', A('ANGEHOERIGER', 3)], ['partner(?:in)?', A('ANGEHOERIGER', 3)],
  ['lebensgefährt(?:e|in)', A('ANGEHOERIGER', 3)], ['schwieger(?:sohn|tochter|mutter|vater)', A('ANGEHOERIGER', 3)],
  ['schwager|schwägerin', A('ANGEHOERIGER', 3)], ['angehörige[rn]?', A('ANGEHOERIGER', 3)], ['bezugsperson', A('ANGEHOERIGER', 3)],
  ['mama|papa', A('ANGEHOERIGER', 3)], ['familie', A('PATIENT', 1)], ['kind(?:er)?', A('ANGEHOERIGER', 3)],
  // Weiteres Personal
  ['physiotherapie', A('PERSONAL', 3)], ['physiotherapeut(?:in)?', A('PERSONAL', 3)], ['ergotherapie', A('PERSONAL', 3)],
  ['ergotherapeut(?:in)?', A('PERSONAL', 3)], ['logopäd(?:e|in)', A('PERSONAL', 3)], ['psycholog(?:e|in)', A('PERSONAL', 3)],
  ['sozialdienst', A('PERSONAL', 3)], ['sozialarbeiter(?:in)?', A('PERSONAL', 3)], ['mtl|mta|mfa|mtra', A('PERSONAL', 3)],
  ['schreibkraft', A('PERSONAL', 3)], ['sekretariat', A('PERSONAL', 3)], ['bearbeiter(?:in)?', A('PERSONAL', 3)],
  ['tumordokumentation', A('PERSONAL', 3)], ['protokoll', A('PERSONAL', 3, { nurMitDoppelpunkt: true })],
  ['validiert', A('PERSONAL', 3)], ['erstellt(?:\\s(?:von|durch))?', A('PERSONAL', 3)], ['cand', A('PERSONAL', 3)],
  ['famulant(?:in)?|pj-ler(?:in)?|pj|praktikant(?:in)?|auszubildende[rn]?|azubi', A('PERSONAL', 3, { nurMitDoppelpunkt: true })], ['diktat|dikt', A('PERSONAL', 3)], ['seelsorger(?:in)?', A('PERSONAL', 3)],
  ['admin|db-admin|it-support', A('PERSONAL', 3)], ['dokumentation', A('PERSONAL', 3, { nurMitDoppelpunkt: true })],
  // Patient
  ['patient(?:in|en)?', A('PATIENT', 3)], ['patient/in', A('PATIENT', 3, { etikett: true })], ['pat', A('PATIENT', 3)],
  ['klient(?:in)?|klient/in', A('PATIENT', 3)], ['versicherte[rn]?', A('PATIENT', 3)], ['kontoinhaber(?:in)?', A('PATIENT', 3)],
  ['karteninhaber(?:in)?', A('PATIENT', 3)], ['betr|betrifft', A('PATIENT', 3)], ['bewohner(?:in)?', A('PATIENT', 3)],
  ['name', A('PATIENT', 3, { nurMitDoppelpunkt: true })], ['patientenname|vorname|nachname|familienname|geburtsname|mädchenname', A('PATIENT', 3, { nurMitDoppelpunkt: true })],
  ['einweiser(?:in)?|überweiser(?:in)?|behandler(?:in)?', A('ARZT', 3)], ['name, vorname(?: des versicherten)?', A('PATIENT', 3, { etikett: true })],
  // Sonstige Personen
  ['betreuer(?:in)?', A('PERSON', 3)], ['rechtsanwalt|rechtsanwältin|anwalt|anwältin', A('PERSON', 3)],
  ['erzieher(?:in)?', A('PERSON', 3)], ['ansprechpartner(?:in)?', A('PERSON', 3)], ['nachbar(?:in)?', A('PERSON', 3)],
  ['vermieter(?:in)?', A('PERSON', 3)], ['zeug(?:e|in)', A('PERSON', 3)], ['lehrer(?:in)?', A('PERSON', 3)],
  // Rollen außerhalb der Medizin (Miet-, Schul-, Kunden-, Rechtssachen)
  ['(?:unter)?mieter(?:in)?|eigentümer(?:in)?|hausverwalter(?:in)?|schüler(?:in)?|kunde|kundin|mitarbeiter(?:in)?|antragsteller(?:in)?|bewerber(?:in)?|mandant(?:in)?|beschuldigte[rn]?|angeklagte[rn]?|kläger(?:in)?|beklagte[rn]?|geschädigte[rn]?|schuldner(?:in)?|gläubiger(?:in)?|studierende[rn]?|student(?:in)?|vereinsmitglied',
    A('PERSON', 3, { zweiWoerter: true })],
  ['von|an|cc|bcc', A('PERSON', 3, { nurMitDoppelpunkt: true })], ['melder(?:in)?', A('PERSON', 3, { nurMitDoppelpunkt: true })],
  ['teilnehmende|teilnehmer(?:innen)?', A('PERSON', 3, { nurMitDoppelpunkt: true })],
  ['absender(?:in)?|empfänger(?:in)?|unterschrift|i\\.\\s?a|i\\.\\s?v', A('PERSON', 3)],
];

const AUSLOESER_RE = new RegExp(
  `(?<![\\p{L}\\p{N}])(${[...AUSLOESER].sort((x, y) => y[0].length - x[0].length).map(([w]) => `(?:${w})`).join('|')})(\\.)?(?![\\p{L}])`,
  'giu',
);

const AUSLOESER_EINZELN = AUSLOESER.map(([w, a]) => [new RegExp(`^(?:${w})$`, 'iu'), a] as const);
const AUSLOESER_GEMERKT = new Map<string, Ausloeser | null>();
function bestimmeAusloeser(wort: string): Ausloeser | null {
  let a = AUSLOESER_GEMERKT.get(wort);
  if (a === undefined) {
    a = AUSLOESER_EINZELN.find(([re]) => re.test(wort))?.[1] ?? null;
    if (AUSLOESER_GEMERKT.size >= 50_000) AUSLOESER_GEMERKT.clear();
    AUSLOESER_GEMERKT.set(wort, a);
  }
  return a;
}

/** Rollen-, Anrede- oder Etikettwort ("Patient", "Tochter", "Name")? Steht neben Namen, ist selbst keiner. */
export function istRollenwort(wort: string): boolean {
  return bestimmeAusloeser(wort) !== null || istEtikett(wort);
}

const TITEL_RE = /^(?:cand\.\s?(?:med|pharm|psych|dent)\.|med\.\s?(?=\p{Lu})|Prof\.|Dr\.|PD|Priv\.-Doz\.|Dipl\.-[\p{L}]+\.?|med\.|dent\.|phil\.|rer\.\s?nat\.|nat\.|h\.\s?c\.|habil\.|univ\.|MUDr\.|Professor(?:in)?|Doktor|Dozent(?:in)?|dr\.?|prof\.?|Herrn?|Frau|Fr\.|Hr\.|Kollegin|Kollege|Schwester|Sr\.)(?=[\s,])/iu;
const PARTIKEL = new Set(['von', 'van', 'de', 'del', 'della', 'di', 'da', 'zu', 'ter', 'ten', 'al', 'el', 'bin', 'ibn', 'le', 'la', 'dos', 'das']);
/** Artikel nach einem Namenspartikel ("von der Heide", "van den Berg", "de la Cruz") – gehören zum Nachnamen */
const PARTIKEL_ARTIKEL = /^[ \t]+(der|den|dem|la|le|los|las|di|de|del)[ \t]+(?=\p{Lu})/u;
const istPartikel = (t: string) => PARTIKEL.has(t) || /^(der|den|dem|los|las)$/.test(t);
/** Wörter einer Typ-/Klassifikationsangabe ("Typ Herbert B2", "Stadium IIa") – nie Teil eines Namens */
const KLASSIFIKATION = /^(?:Typ|Typus|Stadium|Grad|Klasse|Kategorie|Klassifikation|Einteilung|Score|Gruppe)$/;
/** Text direkt vor einem Wort, der eine Klassifikation einleitet ("Typ ", "Klassifikation nach ") */
const KLASSIFIKATION_DAVOR = /(?:^|[\s(])(?:Typ|Typus|Stadium|Grad|Klasse|Kategorie|Klassifikation|Einteilung|Score)(?:[ \t]+nach)?[ \t]+$/;
/** Klassifikationscode direkt nach einem Wort: Buchstabe mit Ziffer ("B2", "C1a"), römische Zahl, "Typ …" */
const KLASSIFIKATION_DANACH = /^[ \t]+(?:\p{Lu}\d|[IVX]{1,4}[a-c]?\b(?!\.)|Typ\b|Stadium\b|Grad\b)/u;

/** Steht das Wort [start, ende) in einer Typ-/Klassifikationsangabe ("Typ Herbert B2", "nach Garden III")? */
export function inKlassifikation(text: string, start: number, ende: number): boolean {
  return KLASSIFIKATION_DAVOR.test(text.slice(Math.max(0, start - 40), start)) || KLASSIFIKATION_DANACH.test(text.slice(ende, ende + 12));
}
const ARTIKEL_DAVOR = /(?:^|[\s(])(?:der|die|das|dem|den|des|ein|eine|einem|einen|einer|im|am|zum|zur|vom|beim|ins|bis zum|diesem|jeden|letzten|nächsten|kommenden)\s+$/i;

/** Typische Endungen deutscher Hauptwörter und medizinischer Fachbegriffe (keine Familiennamen). */
const NOMEN_ENDUNG = /\p{L}{3,}(?:ung|ungen|ion|ionen|heit|keit|schaft|tät|ismus|anz|enz|ment|nis|itis|ose|ektomie|tomie|gramm|graphie|grafie|skopie|therapie|plastik|logie|pathie|ämie|urie|algie)$/u;

interface Erwaehnung {
  start: number;
  ende: number;
  /** Namensteile ohne Initialen, in Lesereihenfolge (bei "Nachname, Vorname" vertauscht) */
  vornamen: string[];
  nachname: string | null;
  ausloeser: Ausloeser;
  regel: string;
  grund: string;
  prio: number;
  /** Personenkürzel ("AB", "KMü"): gehört zu der Person mit passenden Initialen, ändert deren Rolle nicht */
  kuerzel?: boolean;
  /** Kürzel in Klammern direkt hinter diesem Namen ("Dr. Anna Beispiel (AB)"): dieselbe Entität */
  bezug?: Erwaehnung;
  /** nach einem Rollenwort, das auch englisch ist, ohne Doppelpunkt, Anrede oder Titel ("Patient Safety") */
  englischMoeglich?: boolean;
  /** Spaltenkopf bzw. Etikett der Tabellenzeile (nur innerhalb von ueberTabelle) */
  etikett?: string;
  /** Schlüssel in der Sicherheitstabelle, wenn er von der Regel abweicht */
  stufe?: string;
}

function wortTyp(w: string, kleinErlaubt: boolean, allgemeinErlaubt: boolean, grossErlaubt: boolean, nachVorname = false, nachInitiale = false): 'name' | 'initial' | null {
  if (/^\p{Lu}\.(?:-\p{Lu}\.)*$/u.test(w)) return 'initial';
  const n = normal(w);
  if (W.funktion.has(n)) return null;
  const imWB = W.vornamen.has(n) || W.nachnamen.has(n);
  // Abkürzung; ein längeres unbekanntes Wort in Großbuchstaben ("Frau MUSTERFRAU") ist keine
  if (/^\p{Lu}{2,}$/u.test(w) && !grossErlaubt && !imWB && (w.length < 5 || bekanntesSachwort(w) || (!allgemeinErlaubt && siehtWieSachwortAus(w)))) return null;
  if (istKlein(w)) return kleinErlaubt ? 'name' : null;
  if (!istGross(w)) return null;
  // Eponym oder Produktname als Nachname nur direkt nach einem Vornamen aus der Liste ("Anna Wernicke") oder nach
  // Anrede/Titel bzw. in einem Namensfeld ("Dr. Baker", allgemeinErlaubt) – sonst Fachbegriff ("Wernicke-Enzephalopathie")
  if ((W.eponyme.has(n) || W.produkte.has(n)) && !imWB && !nachVorname && !allgemeinErlaubt) return null;
  // Abkürzungen ("GERD") sind in Großbuchstaben geschrieben; "Gerd" aus der Namensliste bleibt ein Name
  const abkuerzung = W.abk.has(n) && !(imWB && !/^\p{Lu}+$/u.test(w));
  if (W.einrichtung.has(n)) return null;
  // Nach Anrede/Titel und Initiale ("Dr. med. K. Herz", "Frau B. Niere") ist das Wort der Nachname, auch wenn es ein
  // medizinisches Wort oder ein Wirkstoff ist (seit 1.5.0)
  if (nachInitiale) return 'name';
  if (W.wirkstoffe.has(n) || W.labor.has(n) || W.medizin.has(n) || W.fach.has(n) || abkuerzung) return null;
  if (!allgemeinErlaubt && W.allgemein.has(n) && !W.nachnamen.has(n)) return null;
  if (W.allgemein.has(n) && /^(Herr|Frau|Herrn|Patient|Patientin|Kollege|Kollegin|Station|Zimmer|Datum|Name|Vorname|Nachname|Tel|Telefon)$/i.test(w)) return null;
  return 'name';
}

/** Liest ab pos einen Namen (bis zu 4 Teile). */
function leseName(
  text: string,
  pos: number,
  a: Ausloeser,
  kleinModus: 'aus' | 'woerterbuch' | 'frei',
  allgemeinErlaubt: boolean,
  nurInitialeErlaubt = false,
  /**
   * Strenger Modus (Rollenwort ohne Anrede/Titel: "Mutter", "Pflege:", "Physiotherapie"): ein Wort ist nur Name,
   * wenn es in den Namenslisten steht oder nicht wie ein Substantiv/Fachwort aussieht. Direkt nach einem
   * Vornamen aus der Liste gilt das nicht ("Ehefrau Maria Brücke").
   */
  streng = false,
): { start: number; ende: number; teile: string[]; komma: boolean } | null {
  const teile: string[] = [];
  let start = -1;
  let ende = pos;
  let p = pos;
  let komma = false;
  /** Ende vor einem Namenspartikel: folgt kein Name, werden Partikel und Artikel wieder entfernt ("Weber von der Station") */
  let endeVorPartikel: number | undefined;
  const zeilenEnde = (() => {
    const i = text.indexOf('\n', pos);
    return i < 0 ? text.length : i;
  })();
  while (teile.length < 4 && p < zeilenEnde) {
    // Zwischen Namensteilen nur ein einfaches Leerzeichen: Tab, mehrere Leerzeichen und Zeilenumbruch sind Feldgrenzen
    const trenner = teile.length > 0 ? /^ (?![ \t])/.exec(text.slice(p)) : /^[ \t]+/.exec(text.slice(p));
    if (teile.length > 0) {
      if (!trenner && !(text[p] === ',' && a.etikett !== undefined)) break;
    }
    let q = p + (trenner ? trenner[0].length : 0);
    // "Nachname, Vorname" bei Etiketten oder wenn ein Vorname aus dem Wörterbuch folgt
    if (teile.length === 1 && text[p] === ',' && !komma) {
      const m = /^, ?(\p{L}[\p{L}\p{M}'’-]*)/u.exec(text.slice(p));
      if (!m) break;
      const vn = m[1];
      const nVn = normal(vn);
      const abk = text[p + m[0].length] === '.' || vn.length < 3 || bestimmeAusloeser(vn) !== null;
      const passt = !abk && (W.vornamen.has(nVn) || W.vornamen.has(normal(vn.split('-')[0])) || (a.etikett && istGross(vn) && !istKeinName(vn)));
      const danach = text.slice(p + m[0].length, p + m[0].length + 6);
      if (!passt || /^[ \t]*(?:\p{Lu}\p{Ll}|\d)/u.test(danach)) break;
      komma = true;
      q = p + m[0].length - vn.length;
    }
    const m = /^(\p{Lu}\.(?:-\p{Lu}\.)*|\p{Ll}\.(?![\p{L}])|\p{L}[\p{L}\p{M}]*(?:['’-]\p{L}[\p{L}\p{M}]*)*)/u.exec(text.slice(q));
    if (!m) break;
    const w = m[1];
    // Token mit Ziffern ("KH-0099812", "AB4471") ist eine Kennnummer, kein Name
    if (/^[\p{L}\p{N}]*\p{N}/u.test(/^[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*/u.exec(text.slice(q))?.[0] ?? '')) break;
    if (/^\p{Ll}\.$/u.test(w)) {
      // kleingeschriebene Initiale ("jana k.") nur im Kleinschreib-Modus nach einem Namensteil
      if (kleinModus === 'aus' || teile.length === 0) break;
      teile.push(w);
      ende = q + w.length;
      break;
    }
    if (bestimmeAusloeser(w) && !W.nachnamen.has(normal(w)) && !(PARTIKEL.has(w) && teile.length > 0)) break;
    // "Typ", "Stadium" … und ein Wort vor einem Klassifikationscode ("Herbert B2") gehören nicht zum Namen
    if (KLASSIFIKATION.test(w) || (/^\p{Lu}$/u.test(w) && /^\d/.test(text.slice(q + 1)))) break;
    // Wörter, die selbst ein Etikett sind ("Geburtsdatum", "Geb.", "Patienten-ID"), gehören nicht zum Namen
    if (istEtikett(w) || (text[q + w.length] === '.' && istEtikett(w + '.'))) break;
    if (PARTIKEL.has(w) && teile.length > 0) {
      const art = PARTIKEL_ARTIKEL.exec(text.slice(q + w.length));
      if (art) {
        endeVorPartikel ??= ende;
        teile.push(w, art[1]);
        ende = q + w.length + art[0].trimEnd().length;
        p = ende;
        continue;
      }
      const nach = /^[ \t]+(\p{Lu}[\p{L}\p{M}'’-]*)/u.exec(text.slice(q + w.length));
      if (nach) {
        endeVorPartikel ??= ende;
        teile.push(w);
        ende = q + w.length;
        p = ende;
        continue;
      }
      break;
    }
    if (streng && /^\p{L}/u.test(w) && !/^\p{Lu}\.(?:-\p{Lu}\.)*$/u.test(w)) {
      const vorher = teile[teile.length - 1];
      const nachVorname = vorher !== undefined && W.vornamen.has(normal(vorher));
      // nach einem Namenspartikel ("Maria de la Cruz") ist das Wort der Nachname
      if (!nachVorname && endeVorPartikel === undefined && siehtWieSachwortAus(w)) break;
    }
    const klein = kleinModus === 'frei' ? true : kleinModus === 'woerterbuch' ? (W.vornamen.has(normal(w)) || W.nachnamen.has(normal(w))) : false;
    if (istKlein(w) && kleinModus === 'woerterbuch' && !klein) break;
    // Im freien Kleinschreib-Modus (Etikett "pat:") keine allgemeinen Wörter
    if (istKlein(w) && kleinModus === 'frei' && istKeinName(w) && !W.nachnamen.has(normal(w)) && !W.vornamen.has(normal(w))) break;
    // Hauptwort direkt nach einem Namen ("Herrn Benningsen Antikoagulation") gehört nicht zum Namen
    const vorherVorname = teile.length > 0 && W.vornamen.has(normal(teile[teile.length - 1])) && text[q - 1] === ' ' && text[q + w.length] !== '-';
    // Direkt nach einem Vornamen aus der Liste ist ein unbekanntes Wort mit solcher Endung der Nachname
    // ("Sebastian Kleinhenz", "Anna Lorenz"), außer es ist ein bekanntes Sach- oder Fachwort
    const nachnameNachVorname = vorherVorname && !W.haeufig.has(normal(w)) && !W.fachwoerter.has(normal(w)) && !W.diagnosen.has(normal(w)) && !istKeinName(w);
    const nachInitiale = allgemeinErlaubt && teile.length > 0 && /^\p{Lu}\.(?:-\p{Lu}\.)*$/u.test(teile[teile.length - 1]) && /^\p{Lu}\p{Ll}/u.test(w);
    if (teile.length > 0 && NOMEN_ENDUNG.test(w) && !W.nachnamen.has(normal(w)) && !W.vornamen.has(normal(w)) && !nachnameNachVorname && !nachInitiale) break;
    const t = wortTyp(w, klein, allgemeinErlaubt, !!a.etikett || teile.length > 0, vorherVorname, nachInitiale);
    if (!t) break;
    // Zusammengesetzte Begriffe mit medizinischem Teil ("Wilson-Syndrom") sind keine Namen
    if (w.includes('-') && w.split('-').some((x) => W.medizin.has(normal(x)) || W.fach.has(normal(x)) || /^(syndrom|krankheit|zeichen|test|score|index|ring|typ)$/i.test(x))) break;
    if (start < 0) start = q;
    endeVorPartikel = undefined;
    // Initiale mit Punkt einschließen
    teile.push(w);
    ende = q + w.length;
    p = ende;
    if (t === 'initial') continue;
    // Nach einem Kleinbuchstaben-Namen ohne Etikett höchstens zwei Teile
    if (istKlein(w) && kleinModus === 'woerterbuch' && teile.length >= 2) break;
  }
  if (endeVorPartikel !== undefined) {
    while (teile.length && istPartikel(teile[teile.length - 1])) teile.pop();
    ende = endeVorPartikel;
  }
  // Nur Initialen ohne Anrede-Bezug verwerfen
  const echte = teile.filter((t) => !/^\p{Lu}\.(?:-\p{Lu}\.)*$/u.test(t) && !istPartikel(t));
  if (start < 0) return null;
  if (echte.length === 0 && !(teile.length === 1 && nurInitialeErlaubt)) return null;
  return { start, ende, teile, komma };
}

function zerlege(teile: string[], komma: boolean): { vornamen: string[]; nachname: string | null } {
  const echte = teile.filter((t) => !/^\p{Lu}\.(?:-\p{Lu}\.)*$/u.test(t) && !istPartikel(t));
  if (echte.length === 0) return { vornamen: [], nachname: teile[0] ?? null }; // "Herr K."
  if (komma) return { nachname: echte[0], vornamen: echte.slice(1) };
  if (echte.length === 1) {
    const n = normal(echte[0]);
    const nurVorname = (W.vornamen.has(n) || W.vornamen.has(normal(echte[0].split('-')[0]))) && !W.nachnamen.has(n);
    const vorInitiale = teile.length > 1 && /^\p{Lu}\.(?:-\p{Lu}\.)*$/u.test(teile[0]);
    if (nurVorname && !vorInitiale) return { vornamen: echte, nachname: null };
    return { vornamen: [], nachname: echte[0] };
  }
  return { vornamen: echte.slice(0, -1), nachname: echte[echte.length - 1] };
}

/** Rollenwörter, die auch in englischen Bezeichnungen vorne stehen ("Patient Safety", "Partner Network") */
const ENGLISCHE_ROLLE = /^(?:Patient|Partner|Admin)$/;
/** Angaben zur Person direkt dahinter: Geburtsdatum, Alter ("Patient Launch, geb. …", "Patient Launch (54 J.)") */
const PERSONENANGABE_DANACH = /^[ \t]*[,(]?[ \t]*(?:\n[ \t]*)?(?:geb|\*|Geburtsdatum|\d)/iu;
/** Unterschrift: bis 160 Zeichen nach einer Grußformel */
const GRUSS_DAVOR = /(?:grüßen?|hochachtungsvoll|gez\.)[^\n]*\n[\s\S]*$/iu;

/** Englisches Wort, das weder in den Namenslisten der App noch in der Namensbremse (Wikidata) steht */
function nurEnglisch(w: string): boolean {
  return w.split('-').every((x) => {
    const n = normal(x);
    return W.englisch.has(n) && !W.namensbremse.has(n) && !W.vornamen.has(n) && !W.vornamenMehrdeutig.has(n) && !W.nachnamen.has(n) && !W.nachnamenMehrdeutig.has(n);
  });
}

/**
 * Englische Bezeichnung statt Name ("Patient Safety", "Partner Management"). Eng begrenzt, im Zweifel Name:
 * nur nach einem Rollenwort ohne Doppelpunkt, alle Wörter nur englisch, kein Namenszusammenhang, und keines der Wörter
 * ist an anderer Stelle im Text als Name erkannt.
 */
function istEnglischeBezeichnung(text: string, e: Erwaehnung, alle: Erwaehnung[]): boolean {
  if (!e.englischMoeglich || !text.slice(e.start, e.ende).split(/\s+/).every(nurEnglisch)) return false;
  if (PERSONENANGABE_DANACH.test(text.slice(e.ende, e.ende + 30)) || GRUSS_DAVOR.test(text.slice(Math.max(0, e.start - 160), e.start))) return false;
  const teile = new Set([...e.vornamen, e.nachname ?? ''].map(normal));
  return !alle.some((x) => !x.englischMoeglich && [...x.vornamen, x.nachname ?? ''].some((w) => w && teile.has(normal(w))));
}

/**
 * Erwähnungen, die nur eine feste Wendung sind ("Patient Journey"). Dahinter dürfen nur rein englische Wörter
 * folgen ("Patient Journey Mapping"). Ist ein Wort davon an anderer Stelle als Name erkannt, bleibt es ein Name.
 */
function inWendungen(text: string, alle: Erwaehnung[]): Set<Erwaehnung> {
  const wendungen = findeWendungen(text);
  if (!wendungen.length) return new Set();
  const drin = alle.filter((e) =>
    wendungen.some((w) => {
      if (e.start < w.start || e.start >= w.ende) return false;
      return e.ende <= w.ende || (text.slice(w.ende, e.ende).trim().split(/\s+/).every(nurEnglisch) && !imNamenszusammenhang(text, w.start, e.ende));
    }),
  );
  const teile = (e: Erwaehnung) => [...e.vornamen, e.nachname ?? ''].filter(Boolean).map(normal);
  const sonst = new Set(alle.filter((e) => !drin.includes(e)).flatMap(teile));
  return new Set(drin.filter((e) => !teile(e).some((t) => sonst.has(t))));
}

function ueberAusloeser(text: string, klein: boolean): Erwaehnung[] {
  const aus: Erwaehnung[] = [];
  for (const m of text.matchAll(AUSLOESER_RE)) {
    const a0 = bestimmeAusloeser(m[1]);
    if (!a0) continue;
    // "i. V."/"i. A." nur mit großem V/A: "i.v. Kontrastmittel", "i.a." sind Applikationswege
    if (/^i\.\s?[av]$/i.test(m[1]) && !/^i\.\s?[AV]$/.test(m[1])) continue;
    // "Sr" ist "Schwester" nur mit Punkt oder vor einem großgeschriebenen Namen ("Sr. Anna", "Sr Anna"), nicht in
    // technischem Text ("sr:users", seit 1.5.4)
    if (/^sr$/i.test(m[1]) && m[2] !== '.' && !/^(?:[ \t]+|[ \t]*:[ \t]*)\p{Lu}/u.test(text.slice(m.index + m[0].length, m.index + m[0].length + 6))) continue;
    // Ausgeschriebenes Rollen-/Abteilungswort mit Punkt beendet den Satz ("Physiotherapie. Gangschule …"),
    // Abkürzungen mit Punkt ("Pfl.", "Pat.", "Dikt.", "Sr.") nicht
    if (m[2] === '.' && m[1].length >= 5 && /^\p{L}+$/u.test(m[1]) && a0.staerke === 3) continue;
    let p = m.index + m[0].length;
    const nach = text.slice(p, p + 3);
    // Etikett mit Doppelpunkt oder Tabellenform "Etikett<TAB>Wert" / "Etikett   Wert"
    const doppelpunkt = /^\s*:/.test(nach) || /^\/in\s*:/.test(text.slice(p, p + 6)) || /^(?:\t| {2,})[ \t]*\S/.test(text.slice(p, p + 60));
    if (a0.nurMitDoppelpunkt && !doppelpunkt) continue;
    // "Von:"/"An:" nur am Zeilenanfang
    if (/^(von|an|cc|bcc)$/i.test(m[1]) && text.lastIndexOf('\n', m.index - 1) + 1 !== m.index) continue;
    // "& Partner", "und Kollegen" ist Teil eines Firmen-/Praxisnamens, keine Person davor oder danach
    if (/^(partner(?:in)?|kolleg(?:e|in))$/i.test(m[1]) && /(?:&|\bund)[ \t]*$/.test(text.slice(Math.max(0, m.index - 5), m.index))) continue;
    // "Akademie für Pflege, Modul …": Fachgebiet, keine Rolle
    if (/^(?:pflege|anästhesie|physiotherapie|ergotherapie)$/i.test(m[1]) && /(?:^|\s)für[ \t]+$/.test(text.slice(Math.max(0, m.index - 6), m.index))) continue;
    // "Fr." gefolgt von Datum ist Freitag
    if (/^fr$/i.test(m[1]) && /^\.?\s*\d/.test(text.slice(m.index + 2, m.index + 6))) continue;
    // "Schwester" mit Possessiv davor ist eine Angehörige
    let a: Ausloeser = { ...a0, etikett: a0.etikett || doppelpunkt };
    /** Wort, das den Typ bestimmt (für den Kontext "allgemein") */
    let wort = m[1];
    if (/^schwester$/i.test(m[1]) && /(?:seine|ihre|deren|dessen|die)\s+$/i.test(text.slice(Math.max(0, m.index - 8), m.index))) {
      a = { ...a, typ: 'ANGEHOERIGER' };
    }
    const kleinAusloeser = istKlein(m[1]);
    // Kette weiterer Titel/Rollen überspringen: "Rechtsanwältin Dr. med.", "Herrn\nProf. Dr."
    let ketten = 0;
    let anrede = /^(herrn?|hr|frau|fr|fräulein|frl|dr|prof|pd|schwester|sr)$/i.test(m[1]);
    let newline = false;
    while (ketten < 6) {
      const s = text.slice(p);
      const ws = /^(?:[ \t]*\n[ \t]*|[ \t]{0,40}(?:\/in)?[ \t]*[:(,]?[ \t]{0,40})/.exec(s)!;
      if (ws[0].includes('\n')) {
        if (newline || !/^(herrn?|frau|an)$/i.test(m[1])) break;
        newline = true;
      }
      let t = TITEL_RE.exec(s.slice(ws[0].length));
      if (!t) {
        const rolle = /^(\p{L}[\p{L}-]*)(\.?)(?=[\s,:(])/u.exec(s.slice(ws[0].length));
        if (rolle && bestimmeAusloeser(rolle[1]) && !/^(von|an|cc|bcc|name|pat)$/i.test(rolle[1]) && !W.nachnamen.has(normal(rolle[1]))) t = rolle;
      }
      if (!t) {
        p += ws[0].length;
        break;
      }
      const at = bestimmeAusloeser(t[0].replace(/\.$/, ''));
      if (/^(herrn?|hr|frau|fr|dr|prof|pd|schwester|sr)\.?$/i.test(t[0])) anrede = true;
      if (at && at.staerke > a.staerke) { a = { ...at, etikett: a.etikett }; wort = t[0]; }
      else if (at && at.staerke === a.staerke && a.staerke < 3) { a = { ...at, etikett: a.etikett }; wort = t[0]; }
      p += ws[0].length + t[0].length;
      ketten++;
    }
    const kleinModus = a.etikett && (kleinAusloeser || klein) ? 'frei' : kleinAusloeser || klein ? 'woerterbuch' : 'aus';
    const allgemeinErlaubt = anrede || a.staerke <= 2;
    // "Schwester" als Anrede schützt nicht vor dem strengen Modus ("Schwester Hypothyreose" in der Familienanamnese)
    const echteAnrede = anrede && !(/^(schwester|sr)$/i.test(m[1]) && ketten === 0);
    const streng = a.staerke === 3 && !echteAnrede;
    const n = leseName(text, p, a, kleinModus, allgemeinErlaubt, /^(herrn?|hr|frau|fr|fräulein|frl)$/i.test(m[1]) && ketten === 0, streng);
    if (!n) continue;
    // Spaltenkopf neben dem Etikett in der Kopfzeile ("Name⇥Charge"): kein Name (seit 1.5.2)
    if (/\t/.test(text.slice(m.index + m[0].length, n.start)) && n.teile.length === 1 && istKopfwort(n.teile[0]) &&
      !W.vornamen.has(normal(n.teile[0])) && !W.nachnamen.has(normal(n.teile[0]))) continue;
    // Sachwort nach Komma hinter einer Rolle oder einem Verwandtschaftswort ("Oberarzt, Hernienzentrum", "Lebt mit Ehefrau,
    // Pflegegrad 3"): eine Aufzählung, kein Name (seit 1.5.2). Ohne Komma bleibt ein unbekanntes Wort ein möglicher Name.
    if (!a.etikett && !anrede && n.teile.length === 1 && /,/.test(text.slice(m.index + m[0].length, n.start))) {
      const t0 = n.teile[0];
      const n0 = normal(t0);
      if (!W.vornamen.has(n0) && !W.nachnamen.has(n0) && (bekanntesSachwort(t0) || W.fachwoerter.has(n0) || W.fach.has(n0) || W.medizin.has(n0) || W.haeufig.has(n0))) continue;
    }
    // Etikett mit unpassendem Wert (seit 1.5.4): kein Wert ("Name: Pflichtfeld", "Name: unbekannt") → kein Fund. Ein einzelnes
    // gewöhnliches Wort, das in keiner Namensliste steht, ist kleingeschrieben kein Name; großgeschrieben kann es ein seltener
    // Nachname sein ("Name: Brecht", "Patient: Hammer") und wird unsicher gemeldet (Nachtrag 1.5.4). Mit Anrede oder Titel
    // bleibt es ein Name wie bisher.
    let unbestaetigt = false;
    if (a.etikett && !anrede && n.teile.length === 1) {
      if (istKeinWert(n.teile[0])) continue;
      if (keinNameAlsWert(n.teile[0])) {
        if (!/^\p{Lu}/u.test(n.teile[0])) continue;
        unbestaetigt = true;
      }
    }
    // Rolle außerhalb der Medizin ohne Doppelpunkt, Anrede oder Titel: zwei großgeschriebene Wörter oder ein Name aus der Liste
    if (a0.zweiWoerter && !doppelpunkt && !anrede) {
      const echte = n.teile.filter((t) => !/^\p{Lu}\.(?:-\p{Lu}\.)*$/u.test(t) && !istPartikel(t));
      const ausListe = echte.length === 1 && (W.nachnamen.has(normal(echte[0])) || W.vornamen.has(normal(echte[0]))) && !istKeinName(echte[0]);
      if (!(echte.length >= 2 && echte.every((t) => istGross(t))) && !ausListe) continue;
    }
    const z = zerlege(n.teile, n.komma);
    a = { ...a, allgemein: typAllgemein(wort, a, /(?:^|[\s.])(?:med|dent)\./i.test(text.slice(m.index, p))) };
    // Sicherheit: Etikett sicher; Anrede/Titel oder ein Namensteil aus den Listen wahrscheinlich; sonst unsicher
    const ausListe = n.teile.some((t) => !/^\p{Lu}\.(?:-\p{Lu}\.)*$/u.test(t) && !istPartikel(t) && (W.vornamen.has(normal(t)) || W.nachnamen.has(normal(t))));
    aus.push({
      start: n.start,
      ende: n.ende,
      ...z,
      ausloeser: a,
      stufe: unbestaetigt ? 'name-kontext:unbestaetigt' : a.etikett ? 'name-kontext:etikett' : anrede || ausListe ? 'name-kontext' : 'name-kontext:unbekannt',
      regel: 'name-kontext',
      grund: `Name nach „${m[0].trim()}“${unbestaetigt ? ', Name nicht bestätigt' : ''}`,
      prio: 60,
      englischMoeglich: !a.etikett && !anrede && ketten === 0 && !m[2] && ENGLISCHE_ROLLE.test(m[1]),
    });
  }
  return aus;
}

/** Anfang einer Zeile oder eines Felds, auch nach einer Nummer ("4711882 Brandstätter Ludwig") */
const FELD_DAVOR = /(?:^|[\n\t|;:]| {2})[ \t]*(?:\d{4,}[ \t,;/]+)?$/;
/** Ende einer Zeile oder eines Felds */
const FELD_DANACH = /^(?:[ \t]*(?:$|\r?\n|[,;|/(])|\t| {2})/;
/** Angaben eines Etiketts oder Armbands direkt nach dem Namen: Geburtsdatum, Geschlecht, Nummer */
const ETIKETT_DANACH = /^[ \t]*(?:[,;/|(][ \t]*)?(?:geb(?:\.|oren)?(?!\p{L})|\*|[mwd](?![\p{L}\p{N}])|männlich|weiblich|\d{4,}|\d{1,2}\.[ ]?\d{1,2}\.|(?:Pat|Fall|Nr|Stat|Zi)(?!\p{L})|ID(?!\p{L}))/iu;

/** Steht [start, ende) wie auf einem Etikett: allein im Feld ("feld") oder mit Geburtsdatum/Nummer dahinter ("etikett")? */
function feldlage(text: string, start: number, ende: number): 'etikett' | 'feld' | null {
  if (!FELD_DAVOR.test(text.slice(Math.max(0, start - 24), start))) return null;
  const danach = text.slice(ende, ende + 24);
  return ETIKETT_DANACH.test(danach) ? 'etikett' : FELD_DANACH.test(danach) ? 'feld' : null;
}

/** Wort, das außer als Name nicht gebräuchlich ist */
function ungewoehnlich(n: string): boolean {
  return ![W.haeufig, W.allgemein, W.funktion, W.englisch, W.fachwoerter, W.medizin, W.abk, W.labor, W.arzneimittel, W.produkte, W.orte, W.gemeinden, W.gemeindenMehrdeutig].some((l) => l.has(n));
}

/**
 * Nachname vor einem Vornamen ("Brandstätter Ludwig 4711882", "Brandstätter, Ludwig"): das großgeschriebene Wort direkt
 * davor, wenn es kein bekanntes Sachwort ist. Auf einem Etikett (Zeilenanfang, Geburtsdatum oder Nummer dahinter)
 * zählen auch Namen, die zugleich gewöhnliche Wörter oder Orte sind; im Fließtext nicht.
 */
function nachnameDavor(text: string, toks: Token[], i: number, ende: number): { start: number; name: Token } | null {
  const v = toks[i - 1];
  if (!v || !istGross(v.text) || v.text.length < 2 || /[\p{N}_.@]/u.test(text[v.start - 1] ?? '')) return null;
  const luecke = text.slice(v.ende, toks[i].start);
  const komma = /^, ?$/.test(luecke);
  if (luecke !== ' ' && !komma) return null;
  const n = normal(v.text);
  const teile = v.text.split('-');
  const liste = W.nachnamen.has(n) || (teile.some((x) => W.nachnamen.has(normal(x))) && !teile.some((x) => bekanntesSachwort(x)));
  if (!liste && (bestimmeAusloeser(v.text) || istEtikett(v.text) || istKuerzel(v.text))) return null;
  if (KLASSIFIKATION.test(v.text) || /^(?:Herrn?|Frau|Familie|Pat|Dr|Prof)$/i.test(v.text)) return null;
  // Namenspartikel davor gehören dazu ("von der Heide Ludwig")
  let start = v.start;
  for (let k = i - 2; k >= 0 && istPartikel(toks[k].text) && text.slice(toks[k].ende, start) === ' '; k--) start = toks[k].start;
  const lage = feldlage(text, start, ende) ?? feldlage(text, v.start, ende);
  const vorname = normal(toks[i].text);
  const nurMitListe = W.vornamenMehrdeutig.has(vorname);
  const vornameKlar = !nurMitListe || (vorname.length >= 4 && ungewoehnlich(vorname));
  if (!vornameKlar && !(lage === 'etikett' || (lage === 'feld' && liste))) return null;
  if (komma && !lage && !NACH_VORNAME.test(text.slice(ende, ende + 5))) return null;
  const treffer = { start, name: v };
  if (lage === 'etikett' && liste) return treffer;
  if (bekanntesSachwort(v.text)) return null;
  if (lage === 'etikett') return treffer;
  if (W.orte.has(n) || W.gemeinden.has(n) || W.gemeindenMehrdeutig.has(n)) return liste && lage ? treffer : null;
  if (liste) {
    const wort = W.nachnamenMehrdeutig.has(n) || W.allgemein.has(n) || W.haeufig.has(n);
    return wort && !lage ? null : treffer;
  }
  if (siehtWieSachwortAus(v.text) || (W.englisch.has(n) && !W.namensbremse.has(n))) return null;
  return ARTIKEL_DAVOR.test(text.slice(Math.max(0, start - 14), start)) ? null : treffer;
}
/**
 * Nachname nach einem Vornamen, der zugleich Ortsname ist ("Klara Birkenfeld", "Henrike Seefeld"): gilt als Teil des Namens
 * - direkt nach einem eindeutigen Vornamen, wenn der Ort nur im Gemeindeverzeichnis steht (keine bekannte Stadt);
 * - in der Unterschrift nach einer Grußformel und in einer Zeile oder einem Feld, in dem nur der Name steht, auch bei
 *   Städten ("Mit freundlichen Grüßen\nAnna Berlin") und mehrdeutigen Vornamen.
 * Nicht nach "St."/"Sankt"/"Bad" und nicht nach einer Ortspräposition ("in Klara …" kommt nicht vor, "St. Georg Leipzig").
 */
function nachnameIstOrt(text: string, start: number, ende: number, nachname: string, vornameKlar: boolean): boolean {
  const n = normal(nachname);
  const stadt = W.orte.has(n);
  if (!stadt && !W.gemeinden.has(n) && !W.gemeindenMehrdeutig.has(n)) return false;
  if (/(?:St\.|Sankt|Bad|in|aus|nach|bei|von|zu)[ \t]+$/u.test(text.slice(Math.max(0, start - 8), start))) return false;
  // Nach Anrede oder Titel liest die Kontextregel den ganzen Namen ohnehin
  if (/(?:Herrn?|Frau|Hr\.|Fr\.|Dr\.|Prof\.|med\.|PD)[ \t]+$/u.test(text.slice(Math.max(0, start - 8), start))) return false;
  const zeileVor = text.slice(text.lastIndexOf('\n', start - 1) + 1, start);
  const zeileNach = text.slice(ende, (text.indexOf('\n', ende) + 1 || text.length + 1) - 1);
  const allein = (/^[ \t]*$/.test(zeileVor) || /(?:\t| {2})$/.test(zeileVor)) && (/^[ \t,]*\r?$/.test(zeileNach) || /^(?:\t| {2})/.test(zeileNach));
  const unterschrift = GRUSS_DAVOR.test(text.slice(Math.max(0, start - 160), start));
  // Auf einem Etikett oder Armband (Name am Feldanfang, Nummer oder Geburtsdatum dahinter) wie allein (seit 1.5.0)
  if (allein || unterschrift || feldlage(text, start, ende) === 'etikett') return true;
  return vornameKlar && !stadt;
}

/** Nach "Nachname, Vorname" im Fließtext: Satzzeichen, Klammer, Zeilen- oder Feldende */
const NACH_VORNAME = /^(?:[ \t]*(?:[,*(\n]|geb|$)|\t| {2})/;

function ueberWoerterbuch(text: string, toks: Token[], kleinText: boolean): Erwaehnung[] {
  const aus: Erwaehnung[] = [];
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i];
    const n = normal(t.text);
    const teile = t.text.split('-');
    const istVorname =
      (W.vornamen.has(n) || (teile.length > 1 && teile.every((x) => W.vornamen.has(normal(x))))) &&
      !W.vornamenMehrdeutig.has(n);
    const mehrdeutig = W.vornamenMehrdeutig.has(n);
    if (!istVorname && !mehrdeutig) continue;
    // Vorname in Großbuchstaben: nur zusammen mit einem Nachnamen, und nicht als gewöhnliches Wort ("MARK", "WILL")
    const nurGross = /^\p{Lu}[\p{Lu}-]+$/u.test(t.text);
    if (nurGross && (W.abk.has(n) || W.haeufig.has(n) || istKeinName(t.text) || (mehrdeutig && W.englisch.has(n)))) continue;
    if (/[\p{N}_]/u.test(text[t.start - 1] ?? '') || /[\p{N}_]/u.test(text[t.ende] ?? '')) continue;
    const klein = istKlein(t.text);
    if (klein && (istKeinName(t.text) || t.text.length < 3)) continue;
    // Typ-/Klassifikationsangabe mit Eigennamen ("Typ Herbert B2", "Klassifikation nach Herbert", "Herbert Typ C1")
    if (inKlassifikation(text, t.start, t.ende)) continue;
    // Folgende Namensteile
    const namen: Token[] = [t];
    let j = i + 1;
    while (j < toks.length && namen.length < 4) {
      const luecke = text.slice(toks[j - 1].ende, toks[j].start);
      if (luecke !== ' ') break;
      const w = toks[j].text;
      const nw = normal(w);
      if (klein !== istKlein(w)) break;
      // Buchstabe mit Ziffer ("B2") oder Klassifikationswort ist kein Nachname
      if (/\p{N}/u.test(text[toks[j].ende] ?? '') || KLASSIFIKATION.test(w)) break;
      const okNach = W.nachnamen.has(nw) || (!klein && istGross(w) && !istKeinName(w) && !W.eponyme.has(nw));
      if (!okNach) break;
      // Zwischen Großbuchstaben nur, was kein bekanntes Sachwort und keine Abkürzung ist; allein im Feld wie sonst auch
      if (nurGross && !W.nachnamen.has(nw) && !W.vornamen.has(nw) && (!/^\p{Lu}[\p{Lu}'’-]+$/u.test(w) || (!feldlage(text, t.start, toks[j].ende) && (istKuerzel(w) || siehtWieSachwortAus(w) || bekanntesSachwort(w) || W.orte.has(nw) || W.gemeinden.has(nw))))) break;
      if (w.includes('-') && w.split('-').some((x) => W.medizin.has(normal(x)) || /^(syndrom|krankheit|zeichen|test|typ|str|straße|strasse|weg|platz|allee)$/i.test(x))) break;
      namen.push(toks[j]);
      j++;
      if (!W.vornamen.has(nw)) break; // Nachname erreicht
    }
    // "Nachname, Vorname" rückwärts: "Yilmaz, Ayşe"
    let start = t.start;
    let komma = false;
    let davor: Token | null = null;
    const letzter = namen[namen.length - 1];
    // Folgt kein Nachname (oder nur weitere Vornamen), kann er davor stehen
    if (!klein && i > 0 && (namen.length === 1 || namen.every((x) => W.vornamen.has(normal(x.text))))) {
      const nd = nachnameDavor(text, toks, i, letzter.ende);
      if (nd && (namen.length === 1 || !W.nachnamen.has(normal(letzter.text)) || feldlage(text, nd.start, letzter.ende) === 'etikett')) {
        start = nd.start;
        davor = nd.name;
        komma = true;
      }
    }
    if (namen.length === 1 && i > 0 && !komma && !nurGross) {
      const v = toks[i - 1];
      const luecke = text.slice(v.ende, t.start);
      if (luecke === ', ' && istGross(v.text) && !istKeinName(v.text) && !W.orte.has(normal(v.text)) && NACH_VORNAME.test(text.slice(t.ende, t.ende + 5))) {
        start = v.start;
        komma = true;
      }
    }
    if ((mehrdeutig || nurGross) && namen.length === 1 && !komma) {
      // Auf einem Etikett neben einem Sachwort, das der Nachname sein kann ("BEHNKE LUDWIG 4711882"): wenigstens der Vorname
      const v = toks[i - 1];
      const etikett = v && text.slice(v.ende, t.start) === ' ' && istGross(v.text) && n.length >= 4 && ungewoehnlich(n) && feldlage(text, v.start, t.ende) === 'etikett';
      if (!etikett) continue;
    }
    // Kleingeschriebener Vorname allein nur in durchgehend klein geschriebenen Texten
    if (klein && namen.length === 1 && !(kleinText && t.text.length >= 3 && !mehrdeutig)) continue;
    const ende = namen[namen.length - 1].ende;
    const woerter = komma ? [(davor ?? toks[i - 1]).text, ...namen.map((x) => x.text)] : namen.map((x) => x.text);
    const z = zerlege(woerter, komma);
    const ortsname = !komma && namen.length > 1 && nachnameIstOrt(text, start, ende, namen[namen.length - 1].text, istVorname);
    aus.push({
      start,
      ende,
      ...z,
      ausloeser: A('PERSON', 0),
      regel: 'name-woerterbuch',
      // Nachname aus der Liste: wahrscheinlich; unbekannter Nachname oder Vorname allein: unsicher
      stufe: namen.length === 1 && !komma ? 'name-woerterbuch:vorname' : (z.nachname && W.nachnamen.has(normal(z.nachname))) ? 'name-woerterbuch' : 'name-woerterbuch:unbekannt',
      grund: ortsname ? 'Vorname aus Wörterbuch mit Nachnamen, der zugleich ein Ortsname ist' : komma ? 'Vorname aus Wörterbuch mit Nachname davor' : namen.length > 1 ? 'Vorname aus Wörterbuch mit folgendem Nachnamen' : 'Vorname aus Wörterbuch',
      // Nachname, der zugleich Ort ist ("Klara Birkenfeld"): der ganze Name ist eine Person, nicht Vorname und Ort
      prio: ortsname ? 64 : 45,
    });
    i = j - 1;
  }
  return aus;
}

/**
 * Name über zwei Zeilen am Dokumentanfang (Lebenslauf: Vorname in Zeile 1, Nachname in Zeile 2). Nur wenn ein Teil in einer
 * Namensliste steht oder der ganze Name an anderer Stelle vorkommt; Überschriften und Orte zählen nicht.
 */
function ueberZweiZeilen(text: string): Erwaehnung[] {
  const zeilen: { text: string; start: number }[] = [];
  let pos = 0;
  for (const z of text.split('\n')) {
    const t = z.trim();
    if (t) zeilen.push({ text: t, start: pos + z.indexOf(t) });
    pos += z.length + 1;
    if (zeilen.length >= 6) break;
  }
  const wort = /^\p{Lu}[\p{L}\p{M}]+(?:['’-]\p{L}[\p{L}\p{M}]*)*$/u;
  const moeglich = (w: string) => {
    const n = normal(w);
    if (W.nachnamen.has(n) || W.vornamen.has(n)) return !istKeinName(w) || W.nachnamen.has(n);
    return w.length >= 3 && !istKuerzel(w) && !bekanntesSachwort(w) && !siehtWieSachwortAus(w) && !bestimmeAusloeser(w) && !istEtikett(w) && !W.orte.has(n) && !W.gemeinden.has(n);
  };
  const gewoehnlich = (n: string) => W.haeufig.has(n) || W.allgemein.has(n);
  const emails = namenAusEmails(text);
  for (let i = 0; i + 1 < zeilen.length; i++) {
    const [a, b] = [zeilen[i], zeilen[i + 1]];
    const vn = a.text.split(' ');
    if (vn.length > 2 || !vn.every((x) => wort.test(x) && moeglich(x)) || !wort.test(b.text) || !moeglich(b.text)) continue;
    if (/\n[^\n]*\n[^\n]*\n/.test(text.slice(a.start + a.text.length, b.start))) continue; // höchstens eine Leerzeile dazwischen
    const nv = vn.map(normal), nn = normal(b.text);
    const inListe = (nv.some((x) => W.vornamen.has(x) && !gewoehnlich(x)) || (W.nachnamen.has(nn) && !gewoehnlich(nn)));
    const flach = normal(text.slice(b.start + b.text.length)).replace(/[ \t]+/g, ' ');
    const anderswo =
      new RegExp(`(?<![\\p{L}])(?:${nv[0]}[^\\n]{0,20} ${nn}|${nn},? ${nv[0]})(?![\\p{L}])`, 'u').test(flach) ||
      emails.some((e) => e.nachname && normal(e.nachname) === nn && e.vornamen.some((x) => nv.includes(normal(x))));
    if (!inListe && !anderswo) continue;
    const gemeinsam = { vornamen: vn, nachname: b.text, ausloeser: A('PERSON', 0), regel: 'name-zwei-zeilen', grund: 'Name über zwei Zeilen am Dokumentanfang', prio: 46 };
    return [{ ...gemeinsam, start: a.start, ende: a.start + a.text.length }, { ...gemeinsam, start: b.start, ende: b.start + b.text.length }];
  }
  return [];
}

/** Gruß- oder Dankformel am Zeilenanfang ("Viele Grüße", "Beste Grüße", "Danke", "Vielen Dank", "LG") */
const GRUSS_AM_ANFANG = /[ \t]*(?:(?:(?:viele|liebe|beste|herzliche|freundliche|schöne|sonnige|kollegiale)[ \t]+)?(?:grüße|grüsse|gruß|gruss)|mit freundlichen grüßen|danke(?:schön| schön| sehr)?|vielen dank|lg|vg|bg|mfg)[ \t]*[,!.]?[ \t]*/iuy;
/** Rolle oder Dienststelle direkt nach dem Namen ("…, Pflege", "… (Station 3)", "… – Wohnbereich 2", "…, Tel. 2231") */
const ROLLE_DANACH = /^[ \t]*(?:[,(–-]|\r?\n)[ \t]*(?:pflege\p{L}*|station|stationsleitung|wohnbereich|wb|arzt|ärztin|oberarzt|oberärztin|assistenzarzt|assistenzärztin|schwester|pfleger(?:in)?|tel\.?|telefon|praxis\p{L}*|sekretariat|empfang|anmeldung|nachtdienst|frühdienst|spätdienst|sozialdienst|physiotherapie|ergotherapie|hausarzt|hausärztin)(?![\p{L}])/iu;

/**
 * Name nach einer Gruß- oder Dankformel am Zeilenanfang oder nach einem Satzende in derselben Zeile ("… nötig ist. Vielen
 * Dank Ilinca Morar, Wohnbereich 2", seit 1.5.1), in derselben oder der nächsten Zeile: zwei großgeschriebene
 * Wörter ("Beste Grüße Ilinca Morar", "Danke, Daria Popescu"). Name, wenn eines davon ein Vorname aus der Liste ist;
 * sonst nur, wenn eine Rolle folgt ("…, Pflege") – dann unsicher (seit 1.5.0).
 */
function ueberGruss(text: string): Erwaehnung[] {
  const aus: Erwaehnung[] = [];
  const wort = /^\p{Lu}\p{Ll}[\p{L}\p{M}]*(?:['’-]\p{Lu}[\p{L}\p{M}]*)*$/u;
  const gewoehnlich = (n: string) => W.haeufig.has(n) || W.allgemein.has(n) || W.funktion.has(n);
  const moeglich = (w: string) => {
    const n = normal(w);
    if (!wort.test(w) || bestimmeAusloeser(w) || istEtikett(w) || W.einrichtung.has(n) || W.fach.has(n) || W.medizin.has(n)) return false;
    if (W.vornamen.has(n) || W.nachnamen.has(n)) return !gewoehnlich(n) || W.nachnamen.has(n);
    return w.length >= 3 && !gewoehnlich(n) && !istKuerzel(w) && !bekanntesSachwort(w) && !siehtWieSachwortAus(w) && !W.orte.has(n) && !W.gemeinden.has(n);
  };
  let pos = 0;
  for (const zeile of text.split('\n')) {
    const start = pos;
    pos += zeile.length + 1;
    // Formel am Zeilenanfang oder nach einem Satzende (".", "!", "?") in derselben Zeile
    const anfaenge = [0, ...[...zeile.matchAll(/[.!?][ \t]+(?=\p{Lu})/gu)].map((s) => s.index + s[0].length)];
    for (const a of anfaenge) {
      GRUSS_AM_ANFANG.lastIndex = a;
      const g = GRUSS_AM_ANFANG.exec(zeile);
      if (!g) continue;
      // Name in derselben Zeile hinter der Formel oder allein in der nächsten Zeile
      let p = start + a + g[0].length;
      if (p >= start + zeile.replace(/\r$/, '').length) {
        const naechste = /^[ \t]*/.exec(text.slice(pos))!;
        p = pos + naechste[0].length;
      }
      const m = /^(\S+) (\S+?)(?=[ \t]*(?:$|\r?\n|[,(–-]|\.[ \t]*(?:$|\r?\n)))/u.exec(text.slice(p, p + 80));
      if (!m || !moeglich(m[1])) continue;
      const vorname = [m[1], m[2]].some((w) => W.vornamen.has(normal(w)) && !gewoehnlich(normal(w)));
      // Nachname nach der Formel (seit 1.5.2): nach einem Listenvornamen auch ein Ortsname ("Vielen Dank, Henrike Seefeld"),
      // und eine Zusammensetzung, die nicht wie ein Sachwort aussieht ("Danke, Ottokar Wiesengrund, Wohnbereich 2")
      const n2 = normal(m[2]);
      const nachname = moeglich(m[2]) || (wort.test(m[2]) && m[2].length >= 3 && !gewoehnlich(n2) && !istKuerzel(m[2]) && !siehtWieSachwortAus(m[2]) &&
        !bestimmeAusloeser(m[2]) && !istEtikett(m[2]) && !W.einrichtung.has(n2) && !W.fach.has(n2) && !W.medizin.has(n2) && !W.fachwoerter.has(n2) &&
        (W.vornamen.has(normal(m[1])) || !(W.orte.has(n2) || W.gemeinden.has(n2))));
      if (!nachname) continue;
      const rolle = ROLLE_DANACH.test(text.slice(p + m[0].length, p + m[0].length + 40));
      if (!vorname && !rolle) continue;
      aus.push({
        start: p, ende: p + m[0].length, vornamen: [m[1]], nachname: m[2], ausloeser: A('PERSON', 0), regel: 'name-gruss',
        stufe: vorname ? undefined : 'name-gruss:rolle', grund: vorname ? 'Name nach Gruß- oder Dankformel' : 'Name nach Gruß- oder Dankformel mit Rolle danach',
        // Mit Vorname aus der Liste vor der Wörterbuchregel (45), die einen unbekannten Nachnamen nur "unsicher" meldet (seit 1.5.1)
        // Nachname zugleich Ortsname nach Listenvorname: vor der Ortsregel, wie bei "Klara Birkenfeld" (seit 1.5.2)
        prio: vorname && (W.orte.has(n2) || W.gemeinden.has(n2)) && W.vornamen.has(normal(m[1])) ? 64 : vorname ? 46 : 44,
      });
    }
  }
  return aus;
}

/** Namen aus E-Mail-Adressen: nur zum Verfolgen im übrigen Text, die Adresse selbst ist ein eigener Fund */
const NUR_VERFOLGEN = 'name-email';
function ueberEmails(text: string): Erwaehnung[] {
  return namenAusEmails(text).map((e) => ({ ...e, ausloeser: A('PERSON', 0), regel: NUR_VERFOLGEN, grund: 'Name in einer E-Mail-Adresse', prio: 0 }));
}

/** Personenwerte aus Tabellenzeilen ("Patientin<TAB>Lena Krämer", Spalte "Operateur"): als Erwähnung, damit Verfolgung und gleicher Platzhalter greifen. */
/** Typ einer Namensspalte im Kontext "allgemein": "Patient" bleibt PATIENT, "Name" wird PERSON, "Assistenz" PERSON */
export function typAllgemeinSpalte(etikett: string, typ: PersonTyp): PersonTyp {
  const w = etikett.trim().toLowerCase().replace(/[.:]+$/, '');
  if (typ === 'PATIENT') return /^(?:patient(?:in)?|patient\/in|patientenname)$/.test(w) ? 'PATIENT' : 'PERSON';
  if (typ === 'ARZT') return typAllgemein(w, { typ, etikett: true }, false);
  return typ;
}

function ueberTabelle(text: string): Erwaehnung[] {
  const aus: Erwaehnung[] = [];
  for (const f of findeTabellenfelder(text)) {
    if (!['PATIENT', 'ANGEHOERIGER', 'ARZT', 'PFLEGE', 'PERSONAL', 'PERSON'].includes(f.typ)) continue;
    const a = A(f.typ as PersonTyp, 3, { etikett: true, allgemein: typAllgemeinSpalte(f.etikett, f.typ as PersonTyp) });
    const vermutet = f.vermutet ? ':vermutet' : f.unbestaetigt ? ':unbestaetigt' : '';
    // Titel am Anfang überspringen
    let p = f.start;
    for (;;) {
      const t = TITEL_RE.exec(text.slice(p, f.ende) + ' ');
      if (!t) break;
      p += t[0].length;
      p += /^[ \t]*/.exec(text.slice(p))![0].length;
    }
    // Spalte mit Personenkürzeln ("Hz", "Kürzel", "Visum"): ein Kürzel aus 2–4 Buchstaben ist eine Person
    const roh = text.slice(p, f.ende).trim();
    if (istKuerzelEtikett(f.etikett) && /^\p{Lu}[\p{Lu}\p{Ll}]{1,3}$/u.test(roh) && /^\p{Lu}\p{Lu}/u.test(roh)) {
      aus.push({ start: p, ende: p + roh.length, vornamen: [], nachname: roh, ausloeser: a, regel: 'name-kuerzel', stufe: 'name-kuerzel' + vermutet, grund: `Personenkürzel in der Spalte „${f.etikett}“`, prio: 62, kuerzel: true });
      continue;
    }
    const n = leseName(text.slice(0, f.ende), p, a, 'aus', true);
    if (!n) continue;
    aus.push({ start: n.start, ende: n.ende, ...zerlege(n.teile, n.komma), ausloeser: a, regel: 'name-tabelle', stufe: 'name-tabelle' + vermutet, grund: f.vermutet ? `Name in einer Tabellenzeile ohne Spaltenzuordnung, vermutlich „${f.etikett}“` : `Name in einer Tabellenzeile nach „${f.etikett}“${f.unbestaetigt ? ', Name nicht bestätigt' : ''}`, prio: 62, etikett: f.etikett });
  }
  // Nachname und Vorname in getrennten Spalten derselben Zeile ("Birkenfeld;Klara") sind eine Person
  const zeile = (e: Erwaehnung) => text.lastIndexOf('\n', e.start - 1);
  for (const v of aus.filter((e) => /^vorname$/i.test(e.etikett ?? ''))) {
    const nn = aus.find((e) => e !== v && /^(?:nach|familien|geburts)?name$/i.test(e.etikett ?? '') && zeile(e) === zeile(v) && e.nachname && !e.vornamen.length);
    if (!nn) continue;
    const vornamen = [...v.vornamen, ...(v.nachname ? [v.nachname] : [])];
    v.vornamen = vornamen;
    v.nachname = nn.nachname;
    nn.vornamen = vornamen;
  }
  for (const e of aus) delete e.etikett;
  return aus;
}

function ueberInitialen(text: string): Erwaehnung[] {
  const aus: Erwaehnung[] = [];
  for (const m of text.matchAll(/(?<![\p{L}.-])(\p{Lu}(?:\.-\p{Lu})*)\.[ \t]?(\p{Lu}[\p{L}\p{M}'’-]+)(?![\p{L}])/gu)) {
    const w = m[2];
    const n = normal(w);
    if (W.eponyme.has(n) || W.abk.has(n) || W.medizin.has(n) || W.wirkstoffe.has(n) || W.labor.has(n) || W.fach.has(n)) continue;
    if (W.funktion.has(n) || (W.allgemein.has(n) && !W.nachnamen.has(n))) continue;
    aus.push({
      start: m.index,
      ende: m.index + m[0].length,
      vornamen: [],
      nachname: w,
      ausloeser: A('PERSON', 0),
      regel: 'name-initiale',
      grund: 'Initiale mit Nachname („K. Muster“)',
      prio: 50,
    });
  }
  return aus;
}

/**
 * Nur Initialen (mindestens zwei, je mit Punkt) als Patient nach "Patient(in)", "Pat.", "Proband(in)", "Fall 1:",
 * "Fallbeispiel 2:" oder nach Anrede ("1. Patientin G.H. (71)", "Fall 2: Frau L.B.", "Pat. H.-J. P.", seit 1.5.0).
 * Ohne Punkte ("GH") nicht: nicht von Abkürzungen ("CT", "MRT") zu unterscheiden.
 */
function ueberPatientenInitialen(text: string): Erwaehnung[] {
  const aus: Erwaehnung[] = [];
  const re = /(?<![\p{L}])(Patient(?:in)?|Pat\.|Proband(?:in)?|(?:Fall|Fallbeispiel|Kasuistik)[ \t]+\d+[ \t]*:|Frau|Herrn?|Hr\.|Fr\.)[ \t]*:?[ \t]*(?:(?:Frau|Herrn?|Hr\.|Fr\.)[ \t]+)?((?:\p{Lu}\.(?:[ \t]?-[ \t]?\p{Lu}\.)?[ \t]?){2,4})(?=[\s,;:()]|$)/gu;
  for (const m of text.matchAll(re)) {
    const ini = m[2].trimEnd();
    const start = m.index + m[0].length - m[2].length;
    const patient = /^(?:Pat|Fall|Kasuistik|Proband)/.test(m[1]);
    // "N. N." nach einem Etikett ist der Platzhalter für einen unbekannten Namen ("Patient: N. N.", seit 1.6.1)
    if (/^N\.[ \t]?N\.$/.test(ini) && /:/.test(m[0].slice(0, m[0].length - m[2].length))) continue;
    aus.push({
      start, ende: start + ini.length, vornamen: [], nachname: ini, ausloeser: A('PATIENT', 3, { allgemein: /^Pat/.test(m[1]) ? 'PATIENT' : 'PERSON' }),
      regel: 'name-initialen', grund: patient ? `Initialen nach „${m[1]}“` : 'Initialen nach Anrede', prio: 62,
    });
  }
  return aus;
}

/**
 * Handzeichen und Kürzel hinter einem Etikett ("Hdz. MK", "Handzeichen: RTB", "Kürzel: KS", "Visum AB"): 2–3 Großbuchstaben.
 * Pflege-Kontext in der Zeile oder kurz davor → PFLEGE, sonst PERSONAL (bzw. die Person mit passenden Initialen).
 */
function ueberHandzeichen(text: string): Erwaehnung[] {
  const aus: Erwaehnung[] = [];
  for (const m of text.matchAll(/(?<![\p{L}])(Hdz\.?|HZ|Hz\.|Handzeichen|Kürzel|Kurzzeichen|Visum|Paraphe)[ \t]*:?[ \t]*(\p{Lu}{2,3})(?![\p{L}\p{N}])/gu)) {
    const k = m[2];
    // Abkürzungen ("Kürzel: ICD", "Hz. EKG") sind keine Personen
    if (W.abk.has(normal(k)) || W.labor.has(normal(k))) continue;
    const s = m.index + m[0].length - k.length;
    const umfeld = text.slice(Math.max(0, m.index - 200), m.index);
    const pflege = /pfleg|schicht|frühdienst|spätdienst|nachtdienst|lagerung|vitalzeichen|wundversorgung|mobilisation|körperpflege|durchführungsnachweis/i.test(umfeld);
    aus.push({
      start: s, ende: s + k.length, vornamen: [], nachname: k, ausloeser: A(pflege ? 'PFLEGE' : 'PERSONAL', 3),
      regel: 'name-handzeichen', grund: `Handzeichen nach „${m[1]}“`, prio: 62, kuerzel: true,
    });
  }
  return aus;
}

function ueberDienstkuerzel(text: string): Erwaehnung[] {
  const aus: Erwaehnung[] = [];
  for (const m of text.matchAll(/(?:früh|spät|nacht|tag|früh-|spät-)(?:dienst|schicht)[ \t]*\(([\p{Lu}][\p{L}]{1,3})\)/giu)) {
    const s = m.index + m[0].length - m[1].length - 1;
    aus.push({
      start: s, ende: s + m[1].length, vornamen: [], nachname: m[1], ausloeser: A('PFLEGE', 3),
      regel: 'name-dienstkuerzel', grund: 'Handzeichen/Kürzel nach Dienstangabe', prio: 60,
    });
  }
  return aus;
}

// ------------------------------------------------------------------ Entitäten

interface Entitaet {
  id: number;
  nachname: string | null;
  vornamen: Set<string>;
  typ: PersonTyp;
  staerke: number;
  /** Personenkürzel dieser Person ("AB"), werden im ganzen Dokument verfolgt */
  kuerzel: Set<string>;
  /**
   * Typ im Kontext "allgemein": von der stärksten Erwähnung mit eindeutiger Rolle ("Dr. med.", "Ärztin", "Tochter");
   * ohne eine solche PERSON (bzw. PERSONAL)
   */
  typAllg: PersonTyp;
  /** Stärke der Erwähnung, die typAllg bestimmt hat (-1: keine eindeutige) */
  staerkeAllg: number;
  /** Sicherste Stufe unter den Erwähnungen (für verfolgte Namen) */
  sicherheit: Sicherheit;
}

/** Eine Person aus früheren Stücken einer Sitzung (siehe erstelleSitzung) */
export interface BekanntePerson {
  nachname: string | null;
  vornamen: string[];
  typ: PersonTyp;
  typAllg: PersonTyp;
  staerkeAllg: number;
  staerke: number;
  kuerzel: string[];
  sicherheit: Sicherheit;
}

/** Gedächtnis einer Sitzung für Namen: Person i hat den Entitätsschlüssel "person:<i+1>" */
export interface NamenGedaechtnis {
  personen: BekanntePerson[];
}

const allgVon = (a: Ausloeser): PersonTyp => a.allgemein ?? typAllgemein('', a);
/** Typ im Kontext "allgemein" einer Person um eine Erwähnung ergänzen (eindeutige Rollen gehen vor) */
function ergaenzeAllg(x: { typAllg: PersonTyp; staerkeAllg: number }, typ: PersonTyp, staerke: number): void {
  const eindeutig = typ !== 'PERSON';
  if (eindeutig && (x.staerkeAllg < 0 || staerke > x.staerkeAllg)) { x.typAllg = typ; x.staerkeAllg = staerke; }
}

/** Passt ein Kürzel zu den Initialen einer Person? "AB"/"AMB" (Initialen), "ABE"/"KMü" (Vorname + Anfang des Nachnamens). */
export function passtKuerzel(x: { vornamen: Iterable<string>; nachname: string | null }, k: string): boolean {
  const vn = [...x.vornamen];
  if (!x.nachname || !vn.length) return false;
  const nn = x.nachname.split('-')[0];
  const initialen = [...vn, nn].map((w) => w[0]).join('').toUpperCase();
  const kurz = (vn[0][0] + nn[0]).toUpperCase();
  if (/^\p{Lu}+$/u.test(k)) return k === initialen || k === kurz || k === (vn[0][0] + nn.slice(0, k.length - 1)).toUpperCase();
  return k.toLowerCase() === (vn[0][0] + nn.slice(0, k.length - 1)).toLowerCase();
}

/** Kürzel in Klammern direkt hinter einem Namen: "Dr. Anna Beispiel (AB)". */
function ueberKlammerKuerzel(text: string, erw: Erwaehnung[]): Erwaehnung[] {
  const aus: Erwaehnung[] = [];
  for (const e of erw) {
    if (e.kuerzel) continue;
    const m = /^[ \t]?\((\p{Lu}[\p{Lu}\p{Ll}]{1,3})\)/u.exec(text.slice(e.ende, e.ende + 8));
    if (!m || !passtKuerzel(e, m[1])) continue;
    const s0 = e.ende + m[0].indexOf(m[1]);
    aus.push({ start: s0, ende: s0 + m[1].length, vornamen: [], nachname: m[1], ausloeser: e.ausloeser, regel: 'name-kuerzel-klammer', grund: 'Kürzel in Klammern hinter dem Namen', prio: 60, kuerzel: true, bezug: e });
  }
  return aus;
}

export function gleicherName(a: string, b: string): boolean {
  const na = normal(a), nb = normal(b);
  if (na === nb) return true;
  return na.length >= 5 && nb.length >= 5 && na[0] === nb[0] && abstand(na, nb, 1) <= 1;
}

function baueEntitaeten(erw: Erwaehnung[], bekannt: readonly BekanntePerson[] = []): { zuordnung: Map<Erwaehnung, Entitaet>; liste: Entitaet[] } {
  // Personen aus früheren Stücken stehen vorn, mit ihren bisherigen Schlüsseln
  const liste: Entitaet[] = bekannt.map((p, i) => ({ id: i + 1, nachname: p.nachname, vornamen: new Set(p.vornamen), typ: p.typ, typAllg: p.typAllg, staerkeAllg: p.staerkeAllg, staerke: p.staerke, kuerzel: new Set(p.kuerzel), sicherheit: p.sicherheit }));
  const zuordnung = new Map<Erwaehnung, Entitaet>();
  const sortiert = [...erw].sort((a, b) => Number(a.regel === NUR_VERFOLGEN) - Number(b.regel === NUR_VERFOLGEN) || (b.vornamen.length && b.nachname ? 1 : 0) - (a.vornamen.length && a.nachname ? 1 : 0) || a.start - b.start);
  // Personen nach den Löschformen ihrer Nach- und Vornamen: gleicherName() verlangt Gleichheit oder höchstens ein
  // Zeichen Abstand, beide teilen eine Löschform – so wird nicht jede Erwähnung mit allen Personen verglichen
  // (Reihenfolge wie in der Liste)
  const nachIdx = new Map<string, Entitaet[]>(), vorIdx = new Map<string, Entitaet[]>();
  const merke = (idx: Map<string, Entitaet[]>, n: string, x: Entitaet) => {
    for (const f of new Set(loeschformen(normal(n)))) {
      const l = idx.get(f);
      if (!l) idx.set(f, [x]);
      else if (!l.includes(x)) l.push(x);
    }
  };
  const aus = (idx: Map<string, Entitaet[]>, namen: Iterable<string>) =>
    [...new Set([...namen].flatMap((n) => loeschformen(normal(n)).flatMap((f) => idx.get(f) ?? [])))].sort((a, b) => a.id - b.id);
  for (const x of liste) {
    if (x.nachname) merke(nachIdx, x.nachname, x);
    for (const v of x.vornamen) merke(vorIdx, v, x);
  }
  for (const e of sortiert) {
    if (e.kuerzel) continue; // Kürzel werden nach allen Namen zugeordnet (s. u.)
    let ziel: Entitaet | undefined;
    if (e.nachname) {
      const kandidaten = aus(nachIdx, [e.nachname]).filter((x) => x.nachname && gleicherName(x.nachname, e.nachname!));
      if (e.vornamen.length) {
        ziel = kandidaten.find((x) => x.vornamen.size === 0 || e.vornamen.some((v) => [...x.vornamen].some((w) => gleicherName(v, w))));
      } else {
        ziel = kandidaten.find((x) => x.typ === 'PATIENT') ?? kandidaten[0];
      }
      // Handzeichen aus Initialen ("SK" für Svenja Kraus): genau eine passende Person
      if (!ziel && !e.vornamen.length && /^\p{Lu}{2,3}$/u.test(e.nachname)) {
        const passend = liste.filter((x) => x.nachname && x.vornamen.size && [...x.vornamen][0][0].toUpperCase() + x.nachname[0].toUpperCase() === e.nachname!.slice(0, 2));
        if (passend.length === 1) ziel = passend[0];
      }
      // Kürzel/Nachname könnte auch ein bekannter Vorname sein ("Walter")
      if (!ziel && !e.vornamen.length) ziel = aus(vorIdx, [e.nachname]).find((x) => [...x.vornamen].some((v) => gleicherName(v, e.nachname!)));
    } else if (e.vornamen.length) {
      ziel = aus(vorIdx, e.vornamen).find((x) => e.vornamen.some((v) => [...x.vornamen].some((w) => gleicherName(v, w))));
      if (!ziel) ziel = aus(nachIdx, e.vornamen).find((x) => x.nachname && e.vornamen.some((v) => gleicherName(v, x.nachname!)));
    }
    if (!ziel) {
      ziel = { id: liste.length + 1, nachname: e.nachname, vornamen: new Set(e.vornamen), typ: e.ausloeser.typ, typAllg: allgVon(e.ausloeser), staerkeAllg: allgVon(e.ausloeser) === 'PERSON' ? -1 : e.ausloeser.staerke, staerke: e.ausloeser.staerke, kuerzel: new Set(), sicherheit: 'unsicher' };
      liste.push(ziel);
      if (ziel.nachname) merke(nachIdx, ziel.nachname, ziel);
      for (const v of ziel.vornamen) merke(vorIdx, v, ziel);
    } else {
      e.vornamen.forEach((v) => { ziel!.vornamen.add(v); merke(vorIdx, v, ziel!); });
      ergaenzeAllg(ziel, allgVon(e.ausloeser), e.ausloeser.staerke);
      if (!ziel.nachname && e.nachname) { ziel.nachname = e.nachname; merke(nachIdx, e.nachname, ziel); }
      if (e.ausloeser.staerke > ziel.staerke) {
        ziel.typ = e.ausloeser.typ;
        ziel.staerke = e.ausloeser.staerke;
      }
    }
    zuordnung.set(e, ziel);
  }
  // Absicherung: Enthält ein Name einen anderen bereits erkannten Namen (mind. zwei Wörter) vollständig,
  // ist es dieselbe Person ("Lena Müller" in "Lena Müller Geburtsdatum").
  const woerter = new Map(liste.map((x) => [x, [...x.vornamen, ...(x.nachname ? [x.nachname] : [])].map(normal)]));
  const jeWort = new Map<string, Entitaet[]>();
  for (const x of liste) for (const w of new Set(woerter.get(x))) { const l = jeWort.get(w); if (l) l.push(x); else jeWort.set(w, [x]); }
  for (const a of liste) {
    const wa = woerter.get(a)!;
    if (wa.length < 2) continue;
    for (const b of jeWort.get(wa[0]) ?? []) {
      if (a === b) continue;
      const wb = woerter.get(b)!;
      if (wb.length < wa.length || !wa.every((w) => wb.includes(w))) continue;
      // Es bleibt der enthaltene (kürzere) Name – überschüssige Wörter werden nicht verfolgt; die Rolle der stärkeren Erwähnung gilt.
      if (b.staerke > a.staerke) { a.typ = b.typ; a.staerke = b.staerke; }
      ergaenzeAllg(a, b.typAllg, b.staerkeAllg);
      for (const [e, z] of zuordnung) if (z === b) zuordnung.set(e, a);
    }
  }
  // Personenkürzel: zur Person mit passenden Initialen (nur wenn eindeutig), sonst eigene Entität PERSONAL.
  // Die Rolle der Person bleibt (ein Kürzel in der Spalte "Hz" macht aus der Ärztin keine Hilfskraft).
  const personen = () => [...new Set([...liste.slice(0, bekannt.length), ...zuordnung.values()])];
  const eigene = new Map<string, Entitaet>();
  for (const e of sortiert.filter((x) => x.kuerzel)) {
    const k = e.nachname!;
    let ziel = e.bezug ? zuordnung.get(e.bezug) : undefined;
    if (!ziel) {
      const passend = personen().filter((x) => x.kuerzel.has(k) || passtKuerzel(x, k));
      if (passend.length === 1) ziel = passend[0];
    }
    if (!ziel) {
      ziel = eigene.get(k);
      if (!ziel) {
        const hz = e.regel === 'name-handzeichen';
        ziel = { id: liste.length + 1, nachname: null, vornamen: new Set(), typ: hz ? e.ausloeser.typ : 'PERSONAL', typAllg: hz ? allgVon(e.ausloeser) : 'PERSONAL', staerkeAllg: 0, staerke: 0, kuerzel: new Set(), sicherheit: 'unsicher' };
        liste.push(ziel);
        eigene.set(k, ziel);
      }
    }
    ziel.kuerzel.add(k);
    zuordnung.set(e, ziel);
  }
  // Sicherste Erwähnung je Person (Namen nur aus E-Mail-Adressen: wahrscheinlich)
  for (const [e, z] of zuordnung) z.sicherheit = sicherer(z.sicherheit, e.regel === NUR_VERFOLGEN ? 'wahrscheinlich' : stufeVon(e.stufe ?? e.regel));
  return { zuordnung, liste };
}

// ------------------------------------------------------------------ Verfolgung

/** Die Zeichenkette selbst und alle Formen mit einem gelöschten Zeichen: Wörter mit Abstand ≤ 1 teilen eine davon. */
function loeschformen(s: string): string[] {
  const aus = [s];
  for (let i = 0; i < s.length; i++) aus.push(s.slice(0, i) + s.slice(i + 1));
  return aus;
}

/**
 * Verzeichnis der Wörter eines Textes: normalisierte Form je Wort einmal berechnet, Wörter nach genauer Schreibweise,
 * normalisierter Form und Löschformen auffindbar – damit die Verfolgung nicht für jede Person jedes Wort des Textes
 * durchgeht (sonst wächst die Laufzeit mit dem Quadrat der Textlänge).
 */
class Wortverzeichnis {
  readonly n: string[];
  private readonly genau = new Map<string, number[]>();
  private readonly norm = new Map<string, number[]>();
  /** Löschform → normalisierte Formen im Text (erst bei Bedarf aufgebaut) */
  private loesch: Map<string, string[]> | undefined;
  constructor(toks: Token[]) {
    this.n = toks.map((t) => normal(t.text));
    const dazu = (m: Map<string, number[]>, k: string, i: number) => { const l = m.get(k); if (l) l.push(i); else m.set(k, [i]); };
    toks.forEach((t, i) => {
      dazu(this.genau, t.text, i);
      dazu(this.norm, this.n[i], i);
    });
  }
  /** Wörter mit genau dieser Schreibweise (aufsteigend) */
  gleich(text: string): readonly number[] {
    return this.genau.get(text) ?? [];
  }
  /** Alle Wörter, die zur normalisierten Form nv passen können: gleich, Genitiv, ein Zeichen Abstand (aufsteigend) */
  kandidaten(nv: string): number[] {
    const formen = new Set([nv, nv + 's', nv + "'s", nv + '’s']);
    if (nv.length >= 5) {
      if (!this.loesch) {
        this.loesch = new Map();
        for (const f of this.norm.keys()) {
          if (f.length < 3) continue;
          for (const l of new Set(loeschformen(f))) { const x = this.loesch.get(l); if (x) x.push(f); else this.loesch.set(l, [f]); }
        }
      }
      for (const l of loeschformen(nv)) for (const f of this.loesch.get(l) ?? []) formen.add(f);
    }
    return [...formen].flatMap((f) => this.norm.get(f) ?? []).sort((a, b) => a - b);
  }
}

type Verfolgt = { e: Entitaet; start: number; ende: number; grund: string };
type Stelle = { start: number; ende: number; grund: string };

/**
 * Bekannte Personen im ganzen Text wiederfinden.
 *
 * nurErste: Liefert dieselbe Stelle mit demselben Typ nur für die erste Person (in der Reihenfolge der Liste). Die
 * Erkennung nimmt bei gleicher Stelle, Regel und Priorität ohnehin die erste; die übrigen kämen nie zum Zug. Ohne diese
 * Kürzung wüchse die Zahl der Kandidaten mit Personen × Vorkommen (viele Personen mit demselben Vornamen).
 */
function verfolge(text: string, toks: Token[], entitaeten: Entitaet[], nurErste = false): Verfolgt[] {
  const aus: Verfolgt[] = [];
  const vz = new Wortverzeichnis(toks);
  const gesehen = new Set<string>();
  /** nurErste: Listen (zwischengespeicherte Varianten), die schon mit diesem Typ gemeldet sind – alle Stellen darin wären doppelt */
  const gemeldet = new Map<Stelle[], Set<ErsetzTyp>>();
  const melde = (e: Entitaet, x: Stelle) => {
    if (nurErste) {
      const k = `${x.start}|${x.ende}|${e.typ}`;
      if (gesehen.has(k)) return;
      gesehen.add(k);
    }
    aus.push({ e, start: x.start, ende: x.ende, grund: x.grund });
  };
  // Treffer einer Namensvariante: hängen nur von der Variante ab (außer bei Sachwort-Namen, s. u.) – einmal berechnet
  const jeVariante = new Map<string, Stelle[]>();
  /** Stellen jeder Person in der Reihenfolge, in der sie gefunden wurden */
  const jePerson = new Map<Entitaet, Stelle[][]>();
  for (const e of entitaeten) {
    const eigene: Stelle[][] = [];
    jePerson.set(e, eigene);
    // Kürzel: genau gleiche Schreibweise, nicht wenn es zugleich eine medizinische Abkürzung ist
    for (const k of e.kuerzel) {
      if (W.abk.has(normal(k)) || W.labor.has(normal(k)) || W.medizin.has(normal(k))) continue;
      eigene.push(vz.gleich(k).map((i) => ({ start: toks[i].start, ende: toks[i].ende, grund: `Kürzel „${k}“` })));
    }
    const varianten = new Set<string>();
    if (e.nachname && e.nachname.length >= 3 && !/^\p{Lu}\.(?:-\p{Lu}\.)*$/u.test(e.nachname)) {
      varianten.add(e.nachname);
      if (e.nachname.includes('-')) e.nachname.split('-').filter((x) => x.length >= 3).forEach((x) => varianten.add(x));
    }
    for (const v of e.vornamen) if (v.length >= 3) varianten.add(v);
    for (const v of varianten) {
      // Etikettwort ("Fall", "Station", "Name") außerhalb der Namenslisten nie verfolgen: "Fall 1:" ist kein Name (seit 1.5.2)
      if (istEtikett(v) && !W.vornamen.has(normal(v)) && !W.nachnamen.has(normal(v))) continue;
      // Name, der zugleich ein gewöhnliches Wort oder Fachwort ist und in keiner Namensliste steht ("Dr. Probe"):
      // nur mit Anrede/Titel, Initiale oder angrenzendem anderen Namensteil verfolgen – hängt von der Person ab
      const sachwort = siehtWieSachwortAus(v);
      let stellen = sachwort ? undefined : jeVariante.get(v);
      if (!stellen) {
        stellen = stellenVon(text, toks, vz, v, sachwort ? [...varianten].filter((x) => normal(x) !== normal(v)).map(normal) : null);
        if (!sachwort) jeVariante.set(v, stellen);
      }
      eigene.push(stellen);
    }
    for (const l of eigene) {
      if (nurErste) {
        const typen = gemeldet.get(l) ?? new Set<ErsetzTyp>();
        if (typen.has(e.typ)) continue;
        typen.add(e.typ);
        gemeldet.set(l, typen);
      }
      for (const x of l) melde(e, x);
    }
  }
  // Vor- und Nachname derselben Person nebeneinander sind eine Stelle ("Merlind Osterkamp", "Osterkamp, Merlind")
  // Ein Paar enthält immer eine Stelle des Nachnamens; es genügen die Stellen in deren Nähe (sonst wüchse der Aufwand mit
  // Personen × Vorkommen eines häufigen Vornamens). Das Ergebnis ist dasselbe wie mit allen Stellen der Person, solange
  // kein Wort länger als NAEHE Zeichen ist.
  const NAEHE = 400;
  const nachText = new Map<Stelle[], Map<string, Stelle[]>>();
  const jeText = (l: Stelle[]) => {
    let m = nachText.get(l);
    if (!m) {
      m = new Map();
      for (const x of l) { const k = normal(text.slice(x.start, x.ende)); const y = m.get(k); if (y) y.push(x); else m.set(k, [x]); }
      nachText.set(l, m);
    }
    return m;
  };
  /** Erste Stelle einer nach start sortierten Liste mit start >= s */
  const ab = (l: Stelle[], s: number) => { let lo = 0, hi = l.length; while (lo < hi) { const m = (lo + hi) >> 1; if (l[m].start < s) lo = m + 1; else hi = m; } return lo; };
  for (const e of entitaeten) {
    if (!e.nachname) continue;
    const nn = normal(e.nachname);
    const listen = jePerson.get(e)!;
    const fenster: [number, number][] = [];
    for (const l of listen) for (const x of jeText(l).get(nn) ?? []) fenster.push([x.start - NAEHE, x.ende + NAEHE]);
    if (!fenster.length) continue;
    fenster.sort((a, b) => a[0] - b[0]);
    const vereint: [number, number][] = [];
    for (const f of fenster) { const z = vereint[vereint.length - 1]; if (z && f[0] <= z[1]) z[1] = Math.max(z[1], f[1]); else vereint.push([f[0], f[1]]); }
    const nah: Stelle[] = [];
    for (const l of listen) {
      for (const [von, bis] of vereint) for (let i = ab(l, von); i < l.length && l[i].start <= bis; i++) nah.push(l[i]);
    }
    const eigene = nah.sort((a, b) => a.start - b.start);
    const teil = (x: { start: number; ende: number }) => (normal(text.slice(x.start, x.ende)) === nn ? 'n' : 'v');
    for (let i = 1; i < eigene.length; i++) {
      const [a, b] = [eigene[i - 1], eigene[i]];
      if (/^,? $/.test(text.slice(a.ende, b.start)) && teil(a) !== teil(b)) melde(e, { start: a.start, ende: b.ende, grund: `gleicher Name: „${text.slice(a.start, b.ende)}“` });
    }
  }
  return aus;
}

/** Stellen einer Namensvariante v im Text; andere: die übrigen Namensteile der Person, nur bei Sachwort-Namen nötig */
function stellenVon(text: string, toks: Token[], vz: Wortverzeichnis, v: string, andere: string[] | null): Stelle[] {
  const aus: Stelle[] = [];
  const nv = normal(v);
  const mehrdeutig = W.nachnamenMehrdeutig.has(nv) || W.allgemein.has(nv) || W.vornamenMehrdeutig.has(nv) || W.haeufig.has(nv);
  for (const i of vz.kandidaten(nv)) {
    const t = toks[i];
    const nt = vz.n[i];
    let treffer = '';
    if (nt === nv) treffer = 'gleicher Name';
    else if ((nt === nv + 's' || nt === nv + "'s" || nt === nv + '’s') && istGross(t.text)) treffer = 'Genitiv';
    else if (nv.length >= 5 && t.text.length >= 4 && nt[0] === nv[0] && abstand(nt, nv, 1) <= 1) {
      if (istKeinName(t.text)) continue;
      const imWB = W.nachnamen.has(nt) || W.vornamen.has(nt);
      const mitAnrede = /(?:herrn?|hr|frau|fr|dr|prof|pat|schwester|sr)\.?\s+$/i.test(text.slice(Math.max(0, t.start - 10), t.start));
      if (!imWB && !mitAnrede) continue;
      treffer = 'Schreibvariante (Tippfehler)';
    }
    if (!treffer) continue;
    if (istKlein(t.text) && (W.funktion.has(nt) || W.allgemein.has(nt))) continue;
    if (mehrdeutig && ARTIKEL_DAVOR.test(text.slice(Math.max(0, t.start - 14), t.start))) continue;
    if (mehrdeutig && istKlein(t.text)) continue;
    if (andere) {
      const davor = text.slice(Math.max(0, t.start - 40), t.start);
      const mitTitel = /(?:herrn?|hr|frau|fr|dr|prof|pd|schwester|sr|med)\.?[ \t]+$/i.test(davor) || /(?<![\p{L}])\p{Lu}\.[ \t]?$/u.test(davor);
      const vorWort = /(\p{L}+)[ \t]$/u.exec(davor)?.[1];
      const nachWort = /^[ \t](\p{L}+)/u.exec(text.slice(t.ende, t.ende + 40))?.[1];
      const nachbar = [vorWort, nachWort].some((x) => x !== undefined && andere.includes(normal(x)));
      if (!mitTitel && !nachbar) continue;
    }
    // Initiale direkt davor einschließen
    let start = t.start;
    const vor = /(?<![\p{L}.])\p{Lu}\.[ \t]?$/u.exec(text.slice(Math.max(0, t.start - 4), t.start));
    if (vor) start = t.start - vor[0].length;
    aus.push({ start, ende: t.ende, grund: `${treffer}: „${v}“` });
  }
  return aus;
}

/** Bekannte Personen in einem anderen Text verfolgen (gemeinsame Zuordnung einer Unterhaltung) */
export function verfolgeNamen(text: string, personen: { schluessel: string; typ: ErsetzTyp; nachname: string | null; vornamen: string[] }[]): { schluessel: string; typ: ErsetzTyp; start: number; ende: number }[] {
  const liste = personen.map((p, i): Entitaet => ({ id: i, nachname: p.nachname, vornamen: new Set(p.vornamen), typ: p.typ as Entitaet['typ'], typAllg: p.typ as Entitaet['typ'], staerkeAllg: 0, staerke: 0, kuerzel: new Set(), sicherheit: 'unsicher' }));
  return verfolge(text, tokens(text), liste).map((t) => ({ schluessel: personen[t.e.id].schluessel, typ: t.e.typ, start: t.start, ende: t.ende }));
}

// ------------------------------------------------------------------ Einstieg

export function findeNamen(text: string, kleinschreibText: boolean, gedaechtnis?: NamenGedaechtnis): Kandidat[] {
  const toks = tokens(text);
  const alle = [
    ...ueberAusloeser(text, kleinschreibText),
    ...ueberWoerterbuch(text, toks, kleinschreibText),
    ...ueberInitialen(text),
    ...ueberPatientenInitialen(text),
    ...ueberDienstkuerzel(text),
    ...ueberHandzeichen(text),
    ...ueberTabelle(text),
    ...ueberZweiZeilen(text),
    ...ueberGruss(text),
    ...ueberEmails(text),
  ];
  const wendungen = inWendungen(text, alle);
  const erw = alle.filter((e) => !wendungen.has(e) && !istEnglischeBezeichnung(text, e, alle));
  erw.push(...ueberKlammerKuerzel(text, erw));
  const bekannt = gedaechtnis?.personen ?? [];
  const { zuordnung, liste } = baueEntitaeten(erw, bekannt);
  // In einer Sitzung werden auch die Personen aus früheren Stücken verfolgt
  const entitaeten = [...new Set([...liste.slice(0, bekannt.length), ...zuordnung.values()])];
  if (gedaechtnis) {
    gedaechtnis.personen = liste.map((x) => ({ nachname: x.nachname, vornamen: [...x.vornamen], typ: x.typ, typAllg: x.typAllg, staerkeAllg: x.staerkeAllg, staerke: x.staerke, kuerzel: [...x.kuerzel], sicherheit: x.sicherheit }));
  }
  const aus: Kandidat[] = [];
  for (const [e, ent] of zuordnung) {
    if (e.regel === NUR_VERFOLGEN) continue;
    aus.push({
      typ: ent.typ, typAllgemein: ent.typAllg, stufe: e.stufe, start: e.start, ende: e.ende, regel: e.regel, begruendung: e.grund, prio: e.prio,
      // Kürzel aus einer Kürzel-Spalte oder in Klammern hinter dem Namen: Kontext eindeutig, auch wenn das Kürzel
      // zugleich eine Abkürzung ist ("LH")
      entitaet: `person:${ent.id}`, wortbasiert: !e.kuerzel,
    });
  }
  // Etikett, Armband: Nummer direkt nach dem Namen am Zeilen- oder Feldanfang ("Brandstätter Ludwig 4711882"),
  // auch mit dem Geburtsdatum dazwischen. Unter einem Tabellenkopf hat die Spalte Vorrang (seit 1.4.1): eine Nummer in
  // der Spalte "Fallnummer" ist keine Patientennummer ("Name⇥Fallnummer⏎Henrike Seefeld⇥4711555")
  const andereSpalte = new Bereiche(findeTabellenfelder(text).filter((f) => !f.vermutet && f.typ !== 'PATIENTENNUMMER'));
  for (const e of zuordnung.keys()) {
    if (e.regel === NUR_VERFOLGEN || e.kuerzel || !e.nachname || !FELD_DAVOR.test(text.slice(Math.max(0, e.start - 24), e.start))) continue;
    const m = /^[ \t]*[,;/|]?[ \t]*(?:(?:\*|geb\.)?[ \t]*\d{1,2}\.\d{1,2}\.\d{2,4}[ \t]*(?:[mwd]\b)?[ \t]*[,;/|]?[ \t]*)?(\d{6,12})(?=[ \t]*(?:$|\r?\n|[,;/|]|\*|geb|[mwd](?![\p{L}\p{N}])))/u.exec(text.slice(e.ende, e.ende + 56));
    if (!m) continue;
    const ende = e.ende + m[0].length;
    if (andereSpalte.ueberlappt({ start: ende - m[1].length, ende })) continue;
    aus.push({ typ: 'PATIENTENNUMMER', start: ende - m[1].length, ende, regel: 'nummer-nach-name', begruendung: 'Nummer nach dem Namen (Etikett, Armband)', prio: 30 });
  }
  for (const v of verfolge(text, toks, entitaeten, true)) {
    aus.push({
      typ: v.e.typ, typAllgemein: v.e.typAllg, sicherheit: v.e.sicherheit, start: v.start, ende: v.ende, regel: 'name-verfolgt', begruendung: `Im Dokument bereits als Name erkannt (${v.grund})`,
      prio: 40, entitaet: `person:${v.e.id}`, wortbasiert: true,
    });
  }
  return aus;
}
