// Familienstand und Staatsangehörigkeit: nur als Feld in formularartigem Zusammenhang (Lebenslauf, Personalbogen,
// Stammdaten). In der Sozialanamnese und im Fließtext eines Arztbriefs bleiben sie stehen.
import { istEtikett } from './tabelle.ts';
import type { Kandidat } from './werkzeuge.ts';

const FELD = /^(?:Familienstand|Personenstand|Staatsangehörigkeit(?:en)?|Staatsbürgerschaft(?:en)?|Nationalität(?:en)?)$/iu;
/** Weitere Felder solcher Formulare, die kein Etikett eines ersetzten Werts sind */
const FORMULARFELD = /^(?:Geschlecht|Konfession|Religion|Kinder|Führerschein(?:klasse)?|Geburtsname|Geburtsdatum(?:\/-?| und -?)ort|geboren(?: am| in)?|Größe|Gewicht|Steuerklasse|Eintritt(?:sdatum)?|Titel|Anrede|Sprachen|Muttersprache)$/iu;
const ABSCHNITT_ANAMNESE = /^[ \t]*(?:\p{L}+[ -])?(?:Sozial|Familien|Berufs|Eigen|Fremd)?-?(?:anamnese|status)\b/iu;
/** Felder, mit denen ein neuer Stammdatenblock beginnt */
const STAMMDATEN = /^(?:(?:Vor|Nach|Familien)?name|Geb|Anschrift|Adresse|Straße|Wohnort|PLZ|Tel|Mobil|E-?Mail)/iu;
/** "Feld: Wert", "Feld<TAB>Wert", "Feld   Wert" */
const PAAR = /^([\p{L}][\p{L}./ -]{1,34}?)(?:[ \t]*:[ \t]*|\t[ \t]*| {2,})(\S.*)$/u;
const KEIN_WERT = /^(?:unbekannt|keine Angaben?|k\.\s?A\.?|entfällt|-+|–|\?+)$/iu;

export function findeAngaben(text: string): Kandidat[] {
  const aus: Kandidat[] = [];
  let pos = 0;
  /** alle Felder "Etikett → Wert", mit Zeilennummer */
  const felder: { nr: number; name: string; start: number; wert: string }[] = [];
  const koepfe: number[] = [];
  text.split('\n').forEach((roh, nr) => {
    const zeile = roh.replace(/\r$/, '');
    if (ABSCHNITT_ANAMNESE.test(zeile)) koepfe.push(nr);
    // Tabellen mit senkrechten Strichen und mehrere Felder je Zeile
    let p = 0;
    for (const teil of zeile.split('|')) {
      const links = teil.length - teil.trimStart().length;
      const m = PAAR.exec(teil.trim());
      if (m) felder.push({ nr, name: m[1].trim(), start: pos + p + links + m[0].length - m[2].length, wert: m[2] });
      else if (teil.trim() && zeile.includes('|')) {
        // "| Familienstand | ledig |"
        const nach = zeile.slice(p + teil.length + 1);
        const wert = nach.split('|')[0];
        if (wert.trim() && (FELD.test(teil.trim()) || istEtikett(teil.trim()) || FORMULARFELD.test(teil.trim())))
          felder.push({ nr, name: teil.trim(), start: pos + p + teil.length + 1 + (wert.length - wert.trimStart().length), wert: wert.trim() });
      }
      p += teil.length + 1;
    }
    pos += roh.length + 1;
  });
  for (const f of felder) {
    if (!FELD.test(f.name)) continue;
    // Wert bis zur nächsten Feldgrenze oder bis zum nächsten "Etikett:" in derselben Zeile
    let wert = f.wert.split(/\t| {2,}/)[0];
    const weiteres = /[\s,;]+\p{Lu}[\p{L}./-]*(?: \p{L}[\p{L}./-]*)?:(?:\s|$)/u.exec(wert);
    if (weiteres) wert = wert.slice(0, weiteres.index);
    wert = wert.replace(/[\s,;.]+$/, '');
    if (!wert || wert.length > 40 || !/\p{L}/u.test(wert) || KEIN_WERT.test(wert) || /[.!?] \p{L}/u.test(wert)) continue;
    // Überschrift "Sozialanamnese" (oder ähnlich) kurz davor: klinische Angabe
    if (koepfe.some((k) => k <= f.nr && f.nr - k <= 12 && !felder.some((x) => x.nr > k && x.nr < f.nr && STAMMDATEN.test(x.name)))) continue;
    const nachbarn = new Set(felder.filter((x) => x !== f && Math.abs(x.nr - f.nr) <= 8 && (istEtikett(x.name) || FORMULARFELD.test(x.name) || FELD.test(x.name))).map((x) => x.name.toLowerCase()));
    if (nachbarn.size < 2) continue;
    aus.push({ typ: 'PERSONENMERKMAL', start: f.start, ende: f.start + wert.length, regel: 'merkmal-formular', begruendung: `Angabe im Formularfeld „${f.name}“`, prio: 56 });
  }
  return aus;
}
