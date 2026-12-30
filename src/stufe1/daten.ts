// Datumsangaben, Geburtsdaten und Altersangaben ≥ 90.
import { MONAT_RE, WOCHENTAG_RE, zerlegeDatum } from '../datum.ts';
import { W, normal, type Kandidat } from './werkzeuge.ts';

const GEB_KONTEXT = /(?:geb\.?|geboren|geb\.?-?datum|geburtsdatum|geburtstag|geb\.\s*am|dob|date of birth|\*)\s*(?:am)?\s*:?\s*$/i;

function istGeburtsdatum(text: string, start: number): boolean {
  return GEB_KONTEXT.test(text.slice(Math.max(0, start - 22), start));
}

export function findeDaten(text: string): Kandidat[] {
  const aus: Kandidat[] = [];
  const bezugsJahr = new Date().getFullYear();

  const muster: [RegExp, string, string][] = [
    // TT.MM.JJJJ, T.M.JJ (auch mit Leerzeichen nach dem Punkt), TT-MM-JJJJ, TT/MM/JJJJ
    [/(?<![\d.,/])\d{1,2}([.\-/])\s?\d{1,2}\1\s?(?:\d{4}|\d{2})(?![\d]|[.,]\d)/g, 'datum-numerisch', 'Datum (Tag.Monat.Jahr)'],
    // JJJJ-MM-TT (auch vor "T08:12")
    [/(?<![\d-])\d{4}-\d{2}-\d{2}(?![\d])/g, 'datum-iso', 'Datum (ISO-Format)'],
    // T. Monat [JJJJ]
    [new RegExp(`(?<![\\d])\\d{1,2}\\.\\s?${MONAT_RE}\\.?(?:\\s\\d{4})?(?![\\p{L}\\d])`, 'gu'), 'datum-monatsname', 'Datum mit Monatsname'],
    // Monat JJJJ
    // Ungefähre Angabe "Mitte Januar", "Ende Okt. 2025" (seit 1.5.0; zerlegeDatum kann sie schon verschieben)
    [new RegExp(`(?<![\\p{L}])(?:Anfang|Mitte|Ende)\\s+${MONAT_RE}\\.?(?:\\s(?:19|20)\\d{2})?(?![\\p{L}\\d])`, 'gu'), 'datum-ungefaehr', 'Ungefähre Angabe mit Monat'],
    [new RegExp(`(?<![\\d.]\\s?)(?<![\\p{L}])${MONAT_RE}\\.?\\s(?:19|20)\\d{2}(?![\\d])`, 'gu'), 'datum-monat-jahr', 'Monat und Jahr'],
    // Jahreszeit JJJJ
    [/(?<![\p{L}])(?:Frühjahr|Frühling|Sommer|Herbst|Winter)\s(?:19|20)\d{2}(?!\d)/gu, 'datum-jahreszeit', 'Jahreszeit und Jahr'],
    // TT.MM. (Teildatum ohne Jahr); auch direkt vor dem nächsten Datum ("01.04. 02.04.": Buchungs- und Wertstellungstag)
    [/(?<![\d.,/])\d{1,2}\.\d{1,2}\.(?![\d]|\s?\d{2,4}(?!\d|\.\d{1,2}\.))/g, 'datum-teil', 'Datum ohne Jahr (Tag.Monat.)'],
    // MM/JJJJ
    // MM/JJJJ, MM.JJJJ, MM-JJJJ: Monat/Jahr ohne Tag gilt immer als Datum
    [/(?<![\d./-])(?:0?[1-9]|1[0-2])([./-])(?:19|20)\d{2}(?![\p{L}\d/]|[.-]\d)/gu, 'datum-monat-jahr-numerisch', 'Monat/Jahr'],
  ];

  for (const [re, regel, grund] of muster) {
    for (const m of text.matchAll(re)) {
      let start = m.index;
      const wert = m[0];
      if (!zerlegeDatum(wert, bezugsJahr)) continue;
      // Wochentag direkt davor gehört zur Stelle
      const vorher = text.slice(Math.max(0, start - 14), start);
      const wt = new RegExp(`(?<![\\p{L}])${WOCHENTAG_RE}\\.?,?\\s$`, 'u').exec(vorher);
      if (wt && regel !== 'datum-monat-jahr' && regel !== 'datum-jahreszeit') {
        // "Fr." kann auch "Frau" sein – nur wenn direkt ein Datum folgt (ist hier der Fall)
        start -= wt[0].length;
      }
      const geb = istGeburtsdatum(text, start);
      aus.push({
        typ: geb ? 'GEBURTSDATUM' : 'DATUM',
        start,
        ende: m.index + wert.length,
        regel: geb ? 'geburtsdatum-kontext' : regel,
        begruendung: geb ? 'Datum nach „geb.“/„*“ (Geburtsdatum)' : grund,
        prio: 80,
      });
    }
  }

  // MM/JJ nur mit Kontext (Ablaufdatum): "gültig bis 09/28"
  for (const m of text.matchAll(/(?<![\d./])(0[1-9]|1[0-2])\/(\d{2})(?![\d/])/g)) {
    if (!/(gültig|bis|ablauf|exp|valid)\W{0,8}$/i.test(text.slice(Math.max(0, m.index - 20), m.index))) continue;
    aus.push({ typ: 'DATUM', start: m.index, ende: m.index + m[0].length, regel: 'datum-ablauf', begruendung: 'Monat/Jahr (Ablaufdatum)', prio: 80 });
  }

  // Alleinstehende Jahre mit Bezug: "seit 2014", "im Jahr 2019", "ED 2021"
  const jahr = /(?<![\p{L}])(seit|im jahre?|jahr|ab|bis|von|vor|anfang|mitte|ende|ed|ez|erstdiagnose|erstmals|zuletzt|z\.\s?n\.|im)\s+((?:19|20)\d{2})(?![\d.,]\d|\d|\s?(?:mg|ml|g|kg|µg|ie|u|j)\b)/giu;
  for (const m of text.matchAll(jahr)) {
    const start = m.index + m[0].length - m[2].length;
    aus.push({ typ: 'DATUM', start, ende: start + 4, regel: 'datum-jahr-kontext', begruendung: `Jahreszahl nach „${m[1]}“`, prio: 79 });
  }

  // Jahre am Zeilenanfang einer Zeittafel ("1999 – 2006<TAB>Studium", "2008<TAB>Promotion", "2009 – heute")
  for (const m of text.matchAll(/^[ \t]*((?:19|20)\d{2})(?:([ \t]*[–—-][ \t]*)(?:((?:19|20)\d{2})|heute)(?![\p{L}\p{N}]|[.,/-]\d)|(?=\t| {2,}))/gmu)) {
    const start = m.index + m[0].indexOf(m[1]);
    const add = (s: number) => aus.push({ typ: 'DATUM', start: s, ende: s + 4, regel: 'datum-jahr-zeittafel', begruendung: 'Jahr am Zeilenanfang (Zeittafel)', prio: 78 });
    add(start);
    if (m[3]) add(start + 4 + m[2].length);
  }

  // Jahreszahl direkt nach einem Diagnose- oder Ereigniswort ("Herzinfarkt 2017", "Hüft-TEP 2020", "Operation 2015")
  // oder in "Z. n. … <Jahr>". Nicht in Leitlinien- und Score-Namen ("ESC 2021", "WHO 2016", "S3-Leitlinie 2019").
  const JAHR_DANACH = /^(?![\d.,]\d|\d|\s?(?:mg|ml|g|kg|µg|ie|u|j)\b)/iu;
  const LEITLINIE = /^(?:esc|who|aha|acc|erc|kdigo|gold|nice|awmf|dgk|esh|eular|acr|ada|ddg|nvl|icd|tnm|uicc|figo|esmo|nccn|asco|ats|ers|gina|s[123]k?|leitlinien?|s[123]-leitlinien?|version|klassifikation|kriterien|score|stand|auflage|empfehlung(?:en)?|guidelines?|konsensus|update|revision)$/iu;
  const ereignisWort = (w: string) => {
    const n = normal(w);
    if (LEITLINIE.test(w)) return false;
    return (
      W.diagnosen.has(n) || W.medizin.has(n) ||
      /^(?:op|ex|tep|pci|ptca|acvb|cabg|tavi)$/iu.test(w) ||
      /^[\p{L}-]{3,}(?:ektomie|tomie|stomie|plastik|implantation|resektion|operation|transplantation|fraktur|infarkt|insult|apoplex|embolie|thrombose|karzinom|tumor|blutung|ruptur|itis|ose|om|ämie|pathie|-?tep|-op|bypass|stent|ablation|amputation|diagnose|rezidiv|unfall|sturz|geburt|sectio|entbindung|reanimation)$/iu.test(w)
    );
  };
  for (const m of text.matchAll(/(?<![\p{L}\p{N}.])((?:19|20)\d{2})(?![\p{N}])/gu)) {
    const start = m.index;
    if (!JAHR_DANACH.test(text.slice(start + 4, start + 8))) continue;
    const vor = /([\p{L}][\p{L}\p{N}-]*)[ \t]+$/u.exec(text.slice(Math.max(0, start - 40), start))?.[1];
    const zn = /(?:^|[^\p{L}])z\.\s?n\.[^\n;]{0,60}$/iu.exec(text.slice(Math.max(0, start - 70), start));
    if (vor && LEITLINIE.test(vor)) continue;
    if (/(?:esc|who|aha|kdigo|gold|awmf)[ \t-]*$/i.test(text.slice(Math.max(0, start - 8), start))) continue;
    // Nur die erste Jahreszahl nach "Z. n." in diesem Abschnitt
    const znOk = zn && !/(?:19|20)\d{2}/.test(zn[0].replace(/^.*?z\.\s?n\./is, ''));
    if (!(vor && ereignisWort(vor)) && !znOk) continue;
    aus.push({ typ: 'DATUM', start, ende: start + 4, regel: 'datum-jahr-ereignis', begruendung: vor && ereignisWort(vor) ? `Jahreszahl nach „${vor}“` : 'Jahreszahl in „Z. n. …“', prio: 78 });
  }
  // Geburtsjahr: "*61", "* 1961", "Jg. 1961", "Jahrgang 1961"
  for (const m of text.matchAll(/(?:\*\s?|(?<![\p{L}])(?:jg\.?|jahrgang)\s?)((?:19|20)?\d{2})(?![\d.]|\.\d)/giu)) {
    const start = m.index + m[0].length - m[1].length;
    aus.push({ typ: 'GEBURTSDATUM', start, ende: start + m[1].length, regel: 'geburtsjahr', begruendung: 'Geburtsjahr nach „*“/„Jahrgang“', prio: 81 });
  }

  // Altersangaben ≥ 90: "91 J.", "93 Jahre", "93-jährige", "Alter: 95"
  const alter = /(?<![\d.,])(9\d|1[0-2]\d)(?=\s?(?:J\.|Jahre?n?(?![\p{L}])|-?jährig|J(?![\p{L}])|a(?![\p{L}])|LJ))/gu;
  for (const m of text.matchAll(alter)) {
    aus.push({ typ: 'ALTER', start: m.index, ende: m.index + m[1].length, regel: 'alter-90', begruendung: 'Altersangabe ab 90 Jahren', prio: 80 });
  }
  for (const m of text.matchAll(/(?<![\p{L}])(?:alter|im alter von)\s*:?\s*(9\d|1[0-2]\d)(?!\d)/giu)) {
    const start = m.index + m[0].length - m[1].length;
    aus.push({ typ: 'ALTER', start, ende: start + m[1].length, regel: 'alter-90', begruendung: 'Altersangabe ab 90 Jahren', prio: 80 });
  }

  return aus;
}
