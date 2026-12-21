// Datumsangaben: Erkennen (Stufe 1), Zerlegen und Versetzen unter Beibehaltung des Formats.

const MONATE: [string, number][] = [
  ['januar', 1], ['jänner', 1], ['jan', 1], ['februar', 2], ['feb', 2], ['märz', 3], ['mär', 3], ['mrz', 3],
  ['maerz', 3], ['april', 4], ['apr', 4], ['mai', 5], ['juni', 6], ['jun', 6], ['juli', 7], ['jul', 7],
  ['august', 8], ['aug', 8], ['september', 9], ['sept', 9], ['sep', 9], ['oktober', 10], ['okt', 10],
  ['november', 11], ['nov', 11], ['dezember', 12], ['dez', 12],
];
const MONATSNAMEN = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const MONATSKURZ = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
const WOCHENTAGE = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
const WOCHENTAGKURZ = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
const JAHRESZEITEN: Record<string, number> = { frühjahr: 4, frühling: 4, sommer: 7, herbst: 10, winter: 1 };

export const MONAT_RE = '(?:Januar|Jänner|Jan|Februar|Feb|März|Maerz|Mär|Mrz|April|Apr|Mai|Juni|Jun|Juli|Jul|August|Aug|September|Sept|Sep|Oktober|Okt|November|Nov|Dezember|Dez)';
export const WOCHENTAG_RE = '(?:Montag|Dienstag|Mittwoch|Donnerstag|Freitag|Samstag|Sonntag|Mo|Di|Mi|Do|Fr|Sa|So)';
const JAHRESZEIT_RE = '(?:Frühjahr|Frühling|Sommer|Herbst|Winter)';

function monatNr(s: string): number | null {
  const n = s.toLowerCase().replace(/\.$/, '');
  for (const [name, nr] of MONATE) if (n === name) return nr;
  return null;
}

/** Zweistellige Jahre: bis (aktuelles Jahr + 1) → 20xx, sonst 19xx. */
export function vollesJahr(jj: number, heute = new Date()): number {
  const grenze = (heute.getFullYear() % 100) + 1;
  return jj <= grenze ? 2000 + jj : 1900 + jj;
}

function gueltig(j: number, m: number, t: number): boolean {
  if (m < 1 || m > 12 || t < 1 || t > 31) return false;
  const d = new Date(Date.UTC(j, m - 1, t));
  return d.getUTCMonth() === m - 1 && d.getUTCDate() === t;
}

const pad = (n: number, l: number) => String(n).padStart(l, '0');

/** Zerlegtes Datum mit Formatierer, der ein anderes Datum im selben Format ausgibt. */
export interface Datum {
  jahr: number | null; // null: Teildatum ohne Jahr
  monat: number | null; // null: nur Jahr
  tag: number | null; // null: Monat/Jahr, Jahreszeit oder Jahr
  /** Gibt ein (versetztes) Datum im Originalformat aus. */
  format: (d: Date) => string;
}

/**
 * Zerlegt eine Datumsangabe. bezugsJahr wird für Teildaten ohne Jahr ("03.04.") verwendet.
 * Gibt null zurück, wenn der Text kein gültiges Datum ist.
 */
export function zerlegeDatum(roh: string, bezugsJahr = new Date().getFullYear()): Datum | null {
  const s = roh.trim();
  let m: RegExpExecArray | null;

  // Wochentag davor: "Mo., 17. März 2025", "Mittwoch, 08.10.2025", "Fr 03.04."
  m = new RegExp(`^(${WOCHENTAG_RE})(\\.?)(,?)\\s+(.+)$`).exec(s);
  if (m) {
    const rest = zerlegeDatum(m[4], bezugsJahr);
    if (!rest || rest.tag === null) return null;
    const lang = m[1].length > 2;
    const punkt = m[2];
    const komma = m[3];
    return {
      ...rest,
      format: (d) => `${(lang ? WOCHENTAGE : WOCHENTAGKURZ)[d.getUTCDay()]}${punkt}${komma} ${rest.format(d)}`,
    };
  }

  // TT.MM.JJJJ, T.M.JJ, TT-MM-JJJJ, TT/MM/JJJJ
  m = /^(\d{1,2})([.\-/])(\s?)(\d{1,2})\2(\s?)(\d{4}|\d{2})$/.exec(s);
  if (m) {
    const t = +m[1], mo = +m[4];
    const j = m[6].length === 2 ? vollesJahr(+m[6]) : +m[6];
    if (!gueltig(j, mo, t)) return null;
    const [lt, lm, lj, sep, s1, s2] = [m[1].length, m[4].length, m[6].length, m[2], m[3], m[5]];
    return {
      jahr: j, monat: mo, tag: t,
      format: (d) =>
        `${pad(d.getUTCDate(), lt)}${sep}${s1}${pad(d.getUTCMonth() + 1, lm)}${sep}${s2}${lj === 2 ? pad(d.getUTCFullYear() % 100, 2) : d.getUTCFullYear()}`,
    };
  }

  // JJJJ-MM-TT
  m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (m) {
    const j = +m[1], mo = +m[2], t = +m[3];
    if (!gueltig(j, mo, t)) return null;
    return { jahr: j, monat: mo, tag: t, format: (d) => d.toISOString().slice(0, 10) };
  }

  // T. Monat [JJJJ]
  m = new RegExp(`^(\\d{1,2})\\.\\s?(${MONAT_RE})(\\.?)(?:\\s(\\d{4}))?$`).exec(s);
  if (m) {
    const t = +m[1], mo = monatNr(m[2])!;
    const j = m[4] ? +m[4] : bezugsJahr;
    if (!gueltig(j, mo, t)) return null;
    const kurz = m[2].length <= 4 && m[2] !== 'Juni' && m[2] !== 'Juli' && m[2] !== 'März';
    const punkt = m[3];
    const mitJahr = !!m[4];
    return {
      jahr: mitJahr ? j : null, monat: mo, tag: t,
      format: (d) =>
        `${d.getUTCDate()}. ${(kurz ? MONATSKURZ : MONATSNAMEN)[d.getUTCMonth()]}${punkt}${mitJahr ? ' ' + d.getUTCFullYear() : ''}`,
    };
  }

  // Ungefähre Angabe: "Anfang März", "Mitte Okt. 2025", "Ende Mai" (Anfang = 5., Mitte = 15., Ende = 25.)
  m = new RegExp(`^(Anfang|Mitte|Ende)\\s+(${MONAT_RE})(\\.?)(?:\\s(\\d{4}))?$`).exec(s);
  if (m) {
    const mo = monatNr(m[2])!;
    const t = m[1] === 'Anfang' ? 5 : m[1] === 'Mitte' ? 15 : 25;
    const kurz = m[2].length <= 4 && !['Juni', 'Juli', 'März'].includes(m[2]);
    const punkt = m[3];
    const mitJahr = !!m[4];
    return {
      jahr: mitJahr ? +m[4] : null, monat: mo, tag: t,
      format: (d) => {
        const tag = d.getUTCDate();
        const teil = tag <= 10 ? 'Anfang' : tag <= 20 ? 'Mitte' : 'Ende';
        return `${teil} ${(kurz ? MONATSKURZ : MONATSNAMEN)[d.getUTCMonth()]}${punkt}${mitJahr ? ' ' + d.getUTCFullYear() : ''}`;
      },
    };
  }

  // Monat JJJJ
  m = new RegExp(`^(${MONAT_RE})(\\.?)\\s(\\d{4})$`).exec(s);
  if (m) {
    const mo = monatNr(m[1])!;
    const kurz = m[1].length <= 4 && !['Juni', 'Juli', 'März'].includes(m[1]);
    const punkt = m[2];
    return {
      jahr: +m[3], monat: mo, tag: null,
      format: (d) => `${(kurz ? MONATSKURZ : MONATSNAMEN)[d.getUTCMonth()]}${punkt} ${d.getUTCFullYear()}`,
    };
  }

  // Jahreszeit JJJJ
  m = new RegExp(`^(${JAHRESZEIT_RE})\\s(\\d{4})$`).exec(s);
  if (m) {
    const name = m[1];
    return {
      jahr: +m[2], monat: JAHRESZEITEN[name.toLowerCase()], tag: null,
      format: (d) => {
        const mo = d.getUTCMonth() + 1;
        const zeit = mo <= 2 || mo === 12 ? 'Winter' : mo <= 5 ? (name === 'Frühling' ? 'Frühling' : 'Frühjahr') : mo <= 8 ? 'Sommer' : 'Herbst';
        const jahr = mo === 12 ? d.getUTCFullYear() + 1 : d.getUTCFullYear();
        return `${zeit} ${zeit === 'Winter' ? jahr : d.getUTCFullYear()}`;
      },
    };
  }

  // TT.MM. (Teildatum)
  m = /^(\d{1,2})\.(\d{1,2})\.$/.exec(s);
  if (m) {
    const t = +m[1], mo = +m[2];
    if (!gueltig(bezugsJahr, mo, t)) return null;
    const [lt, lm] = [m[1].length, m[2].length];
    return {
      jahr: null, monat: mo, tag: t,
      format: (d) => `${pad(d.getUTCDate(), lt)}.${pad(d.getUTCMonth() + 1, lm)}.`,
    };
  }

  // MM/JJJJ, MM/JJ, MM.JJJJ, MM-JJJJ (Trenner bleibt erhalten)
  m = /^(\d{1,2})(?:(\/)(\d{4}|\d{2})|([.-])(\d{4}))$/.exec(s);
  if (m) {
    const mo = +m[1];
    if (mo < 1 || mo > 12) return null;
    const trenner = m[2] ?? m[4];
    const jahrText = m[3] ?? m[5];
    const j = jahrText.length === 2 ? vollesJahr(+jahrText) : +jahrText;
    const [lm, lj] = [m[1].length, jahrText.length];
    return {
      jahr: j, monat: mo, tag: null,
      format: (d) => `${pad(d.getUTCMonth() + 1, lm)}${trenner}${lj === 2 ? pad(d.getUTCFullYear() % 100, 2) : d.getUTCFullYear()}`,
    };
  }

  // JJJJ
  m = /^(19\d{2}|20\d{2})$/.exec(s);
  if (m) return { jahr: +m[1], monat: null, tag: null, format: (d) => String(d.getUTCFullYear()) };

  return null;
}

/** Datum als UTC-Zeitpunkt; fehlende Teile werden mittig ergänzt (Tag 15, Monat Juli). */
export function alsZeitpunkt(d: Datum, bezugsJahr: number): Date {
  return new Date(Date.UTC(d.jahr ?? bezugsJahr, (d.monat ?? 7) - 1, d.tag ?? (d.monat ? 15 : 1)));
}

/** Vollständiges Datum (Tag, Monat, Jahr) als JJJJ-MM-TT, in jeder Schreibweise gleich; sonst null (auch "Anfang März 2025") */
export function vollesDatum(roh: string): string | null {
  const d = /^(?:Anfang|Mitte|Ende)\s/.test(roh.trim()) ? null : zerlegeDatum(roh);
  return d?.tag && d.jahr ? alsZeitpunkt(d, d.jahr).toISOString().slice(0, 10) : null;
}

/**
 * Bedeutung einer unvollständigen Datumsangabe, unabhängig von der Schreibweise ("06/2016" = "Juni 2016"). Nur solche
 * Angaben können nach dem Verschieben zusammenfallen; für vollständige Daten und Nicht-Daten null.
 */
export function teilDatum(roh: string): { art: 'Monat' | 'Jahr' | 'Datum'; wert: string } | null {
  const s = roh.trim();
  if (/^\d{2}$/.test(s)) return { art: 'Jahr', wert: String(vollesJahr(+s)) };
  if (vollesDatum(s)) return null;
  // Schaltjahr als Bezug, damit "29.02." gültig ist
  const d = zerlegeDatum(s, 2000);
  if (!d) return null;
  if (!d.monat) return { art: 'Jahr', wert: String(d.jahr) };
  const wort = /^(Anfang|Mitte|Ende|Frühjahr|Frühling|Sommer|Herbst|Winter)\s/.exec(s)?.[1].replace('Frühling', 'Frühjahr');
  if (wort) return { art: 'Datum', wert: `${wort} ${d.monat}/${d.jahr ?? ''}` };
  return d.tag ? { art: 'Datum', wert: `${d.tag}.${d.monat}.` } : { art: 'Monat', wert: `${d.monat}/${d.jahr}` };
}

/** Versetzt ein Datum um tage und gibt es im Originalformat zurück (null, wenn nicht zerlegbar). */
export function versetze(roh: string, tage: number, bezugsJahr: number): string | null {
  const d = zerlegeDatum(roh, bezugsJahr);
  if (!d) return null;
  const z = alsZeitpunkt(d, bezugsJahr);
  z.setUTCDate(z.getUTCDate() + tage);
  return d.format(z);
}
