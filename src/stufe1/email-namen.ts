// Personennamen aus E-Mail-Adressen ("henrike.musterfrau@", "h-musterfrau@", "hmusterfrau@"). Die Adresse selbst ist ein
// eigener Fund (EMAIL); hier geht es nur darum, den Namen auch an den übrigen Stellen des Textes zu kennen.
import { W, istGross, istKeinName, normal, tokens, type Token } from './werkzeuge.ts';

export interface EmailName {
  vornamen: string[];
  nachname: string | null;
}

const ADRESSE = /(?<![\p{L}\p{N}._%+-])([\p{L}\p{N}][\p{L}\p{N}._%+-]*)@(?=[\p{L}\p{N}])/uy;
/** Ein Zeichen des Teils vor dem @ */
const LOKAL = /^[\p{L}\p{N}._%+-]$/u;

/**
 * Treffer von ADRESSE (wie mit Flag g über den ganzen Text), aber nur an den @ gesucht (seit 1.5.3; vorher an jedem
 * Wortanfang). Ein Treffer endet an einem @ und beginnt am Anfang der Zeichenfolge davor, sonst nirgends.
 */
function* adressen(text: string): Generator<RegExpExecArray> {
  for (let at = text.indexOf('@'); at >= 0; at = text.indexOf('@', at + 1)) {
    let j = at;
    while (j > 0) {
      const zwei = j > 1 && /[\udc00-\udfff]/.test(text[j - 1]) && /[\ud800-\udbff]/.test(text[j - 2]);
      const z = zwei ? text.slice(j - 2, j) : text[j - 1];
      if (!LOKAL.test(z)) break;
      j -= z.length;
    }
    if (j === at) continue;
    ADRESSE.lastIndex = j;
    const m = ADRESSE.exec(text);
    if (m) yield m;
  }
}
/** Postfächer von Stellen statt Personen ("info@", "praxis.mueller@", "kontakt.station3@") */
const FUNKTION =
  /^(?:info|infos|kontakt|contact|mail|email|e|post|poststelle|postfach|office|buero|praxis|praxen|klinik|klinikum|krankenhaus|hospital|zentrum|mvz|labor|apotheke|ambulanz|station|stationen|sekretariat|sekr|empfang|anmeldung|aufnahme|termin|termine|terminvergabe|verwaltung|service|support|hilfe|help|helpdesk|admin|administrator|webmaster|hostmaster|postmaster|noreply|no|reply|newsletter|presse|marketing|vertrieb|sales|einkauf|buchhaltung|rechnung|rechnungen|abrechnung|billing|personal|hr|jobs|job|karriere|bewerbung|bewerbungen|datenschutz|dsb|team|it|edv|zentrale|pflege|pflegedienst|sozialdienst|leitung|geschaeftsfuehrung|direktion|vorstand|schule|universitaet|uni|institut|akademie|studium|dekanat|hotel|shop|bestellung|kunden|kundenservice|kundendienst|beratung|notfall|notaufnahme|befund|befunde|arzt|aerzte|dr|prof|herr|frau|familie|fam|gast|user|test|demo|abteilung|abt|dienst|gruppe|verein|firma|privat|web|online)$/;

const inListe = (n: string) => W.vornamen.has(n) || W.nachnamen.has(n);
const gewoehnlich = (n: string) => W.haeufig.has(n) || W.allgemein.has(n) || W.fachwoerter.has(n) || W.englisch.has(n);
/** Eindeutig ein Name: steht in einer Namensliste und ist nicht zugleich ein gewöhnliches Wort */
const eindeutig = (n: string) => n.length >= 3 && n.split('-').every((x) => inListe(x) && !gewoehnlich(x));
const gross = (s: string) => s.replace(/(?<!\p{L})\p{Ll}/gu, (x) => x.toUpperCase());

/** Name aus dem Teil vor dem @; text: Umgebung, in der ein Nachname für "hmusterfrau@" stehen muss */
export function nameAusLokalteil(lokal: string, text = ''): EmailName | null {
  return ausLokalteil(lokal, () => tokens(text));
}

/** woerter: Wörter der Umgebung, erst bei Bedarf berechnet (seit 1.5.3 einmal je Text statt je Adresse) */
function ausLokalteil(lokal: string, woerter: () => Token[]): EmailName | null {
  const roh = lokal.replace(/\+.*$/, '');
  const trenner = /[._]/.test(roh) ? /[._]+/ : /-+/;
  const teile = roh.split(trenner).map((x) => x.replace(/\d+$/, '')).filter(Boolean);
  const n = teile.map(normal);
  if (n.some((x) => FUNKTION.test(x) || /[^\p{L}-]/u.test(x))) return null;
  if (n.some((x) => x.length > 1 && !inListe(x) && x.split('-').some((y) => W.funktion.has(y) || W.einrichtung.has(y) || W.fach.has(y)))) return null;

  if (teile.length === 1) {
    // "hmusterfrau@": nur wenn der Nachname im Text steht, in der Liste ist und kein gewöhnliches Wort ist
    const rest = n[0].slice(1);
    if (rest.length < 4 || inListe(n[0]) || !W.nachnamen.has(rest) || gewoehnlich(rest)) return null;
    const da = woerter().find((t) => normal(t.text) === rest && istGross(t.text));
    return da ? { vornamen: [], nachname: da.text } : null;
  }
  if (teile.length > 3) return null;

  const lang = n.map((x, i) => i).filter((i) => n[i].length > 1);
  if (!lang.length) return null;
  // Ein Teil zählt, wenn er in einer Namensliste steht oder ein anderer Teil eindeutig ein Name ist
  const zaehlt = lang.filter((i) => n[i].split('-').some(inListe) || (n[i].length >= 3 && !istKeinName(teile[i]) && lang.some((k) => k !== i && eindeutig(n[k]))));
  if (zaehlt.length < lang.length && !zaehlt.some((i) => eindeutig(n[i]))) return null;
  if (lang.length === 1) {
    // "h.musterfrau@", "musterfrau.h@"
    const i = lang[0];
    return zaehlt.includes(i) && n[i].length >= 3 ? { vornamen: [], nachname: gross(teile[i]) } : null;
  }
  const v = (i: number) => n[i].split('-').some((x) => W.vornamen.has(x));
  const letzter = lang[lang.length - 1];
  // "musterfrau.henrike@": Nachname vorn, wenn nur der letzte Teil ein Vorname ist
  const nn = v(letzter) && !W.nachnamen.has(n[letzter]) && !v(lang[0]) ? lang[0] : letzter;
  const nachname = zaehlt.includes(nn) ? gross(teile[nn]) : null;
  const vornamen = zaehlt.filter((i) => i !== nn && n[i].length >= 3).map((i) => gross(teile[i]));
  return nachname || vornamen.length ? { vornamen, nachname } : null;
}

/** Alle Personennamen aus den E-Mail-Adressen eines Textes */
export function namenAusEmails(text: string): (EmailName & { start: number; ende: number })[] {
  const aus: (EmailName & { start: number; ende: number })[] = [];
  let t: Token[] | undefined;
  const woerter = () => (t ??= tokens(text));
  for (const m of adressen(text)) {
    const n = ausLokalteil(m[1], woerter);
    if (n) aus.push({ ...n, start: m.index, ende: m.index + m[1].length });
  }
  return aus;
}
