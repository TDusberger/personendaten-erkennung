// Adressen, PLZ, Orte, Einrichtungen, Station und Zimmer.
import { findeBildung } from './bildung.ts';
import { Bereiche } from './bereiche.ts';
import { findeTabellenfelder } from './tabelle.ts';
import {
  GEMEINDE_INDEX,
  MEHRDEUTIGE_ORTE,
  W,
  esc,
  istKeinName,
  normal,
  tokens,
  type Kandidat,
  type Schutz,
} from './werkzeuge.ts';

const SUFFIX = '(?:straße|strasse|str\\.?|weg|allee|platz|gasse|ring|damm|ufer|anlage|steig|pfad|chaussee|markt|berg|feld|hof|garten|park|graben|kai|stieg|twiete|promenade|zeile)';
const WORT_SUFFIX = '(?:Straße|Strasse|Str\\.|Weg|Allee|Platz|Gasse|Ring|Damm|Ufer|Anlage|Chaussee|Steig|Pfad|Markt|Landstraße|Promenade)';
const HAUSNR = '\\d{1,4}\\s?[a-zA-Z]?(?:\\s?[-/]\\s?\\d{1,4}[a-zA-Z]?)?';

/** Komposita mit Straßen-Endung, die keine Straßen sind. */
const KEINE_STRASSE = new Set(
  [
    'arbeitsplatz', 'parkplatz', 'stellplatz', 'sitzplatz', 'behandlungsplatz', 'therapieplatz', 'heimplatz', 'kitaplatz',
    'pflegeplatz', 'reha-platz', 'schlafplatz', 'liegeplatz', 'spielplatz', 'zugangsweg', 'ausweg', 'rückweg', 'heimweg',
    'schulweg', 'umweg', 'atemweg', 'atemwege', 'harnweg', 'gallenweg', 'signalweg', 'infektionsweg', 'arbeitsweg',
    'bauhof', 'friedhof', 'bahnhof', 'vorhof', 'innenhof', 'hinterhof', 'gesichtsfeld', 'blickfeld', 'umfeld', 'sehfeld',
    'operationsfeld', 'arbeitsfeld', 'testfeld', 'arbeitsmarkt', 'kornealring', 'schutzring', 'ehering', 'beckenring',
    'kleidungsstück', 'abschnitt', 'garten', 'park', 'platz', 'weg', 'ring', 'damm', 'markt', 'berg', 'feld', 'hof',
  ].map(normal),
);

function add(aus: Kandidat[], typ: Kandidat['typ'], start: number, ende: number, regel: string, grund: string, prio: number, wortbasiert = false, stufe?: string) {
  aus.push({ typ, start, ende, regel, begruendung: grund, prio, wortbasiert, ...(stufe ? { stufe } : {}) });
}

function adressen(text: string, aus: Kandidat[]) {
  // A) Kompositum mit Endung: "Lindenhofstraße 7", "Friedrich-Ebert-Str. 112", "hauptstr 17"
  const a = new RegExp(`(?<![\\p{L}\\p{N}])([\\p{L}][\\p{L}.-]*?${SUFFIX})[ \\u00a0]?(${HAUSNR})(?![\\p{L}\\p{N}]|[.,]\\d)`, 'giu');
  for (const m of text.matchAll(a)) {
    const wort = m[1];
    if (KEINE_STRASSE.has(normal(wort.replace(/\.$/, '')))) continue;
    const praefix = wort.replace(new RegExp(`${SUFFIX}$`, 'iu'), '');
    if (praefix.replace(/[-.]/g, '').length < 3) continue;
    add(aus, 'ADRESSE', m.index, m.index + m[0].length, 'adresse-strasse', 'Straße und Hausnummer', 72);
  }
  // B) Zwei Wörter: "Rheingönheimer Weg 14", "Frankfurter Straße 5"
  const b = new RegExp(`(?<![\\p{L}])([\\p{Lu}][\\p{L}-]+)\\s${WORT_SUFFIX}\\s(${HAUSNR})(?![\\p{L}\\p{N}]|[.,]\\d)`, 'gu');
  for (const m of text.matchAll(b)) {
    if (istKeinName(m[1]) && !/er$/.test(m[1])) continue;
    add(aus, 'ADRESSE', m.index, m.index + m[0].length, 'adresse-zweiwortig', 'Straße und Hausnummer', 72);
  }
  // C) Mit Präposition: "Am Kiesteich 23", "Im Oberen Feld 12", "An der Mühle 3". Die Wörter trennt nur ein Leerzeichen,
  // kein Zeilenumbruch und kein Tabulator (seit 1.4.2: "Name⇥Alter⏎Henrike Seefeld⇥93" ist keine Straße "Alter …")
  const c = new RegExp(
    `(?<![\\p{L}])(?:Am|Im|An der|An den|Auf der|Auf dem|In der|In den|Zum|Zur|Unter den|Hinter der|Hinter dem|Vor dem|Alte|Alter|Neue|Neuer|Obere|Untere|Große|Kleine)[ \\u00a0]([\\p{Lu}][\\p{L}-]+)(?:[ \\u00a0]([\\p{Lu}][\\p{L}-]+))?[ \\u00a0](${HAUSNR})(?![\\p{L}\\p{N}]|[.,:]\\d)`,
    'gu',
  );
  for (const m of text.matchAll(c)) {
    const letztes = m[2] ?? m[1];
    if (W.medizin.has(normal(letztes)) || /^(Abend|Morgen|Mittag|Tag|Nacht|Verlauf|Rahmen|Labor|Bereich|Alter|Jahr|Jahre)$/i.test(letztes)) continue;
    // Gewöhnliches Wort ("Im Winkel 2", "Zum Hafen 1"): nur als Straße, wenn eine Straßen-Endung folgt ("Am Alten Markt 3")
    // oder die Adresse weitergeht (PLZ und Ort dahinter, in derselben oder der nächsten Zeile)
    const endung = new RegExp(`^${WORT_SUFFIX}$`, 'u').test(letztes);
    const plzDanach = /^[ \t]*(?:,[ \t]*|\r?\n[ \t]*)(?:D-?[ \t]?)?\d{5}[ \t]+\p{Lu}/u.test(text.slice(m.index + m[0].length, m.index + m[0].length + 20));
    if (istKeinName(letztes) && !endung && !plzDanach) continue;
    // Vorrang vor der Regel für zwei Wörter ("Alten Markt 3"): Präposition und Artikel gehören zur Straße
    add(aus, 'ADRESSE', m.index, m.index + m[0].length, 'adresse-praeposition', 'Straßenname mit Präposition und Hausnummer', 73);
  }
  // E) Straßenname mit Artikel und Datum oder Eigennamen: "Straße des 17. Juni 135", "Platz der Republik 1",
  //    "Straße des 18. Oktober, 04103 Leipzig" (Datum im Straßennamen zählt zur Adresse, nicht als Datum)
  const e = new RegExp(
    `(?<![\\p{L}])(?:Straße|Strasse|Platz|Allee|Ufer|Brücke|Weg|Ring|Damm|Chaussee|Promenade)[ \\t]+(?:des|der|vom|am|zum|zur)[ \\t]+(?:\\d{1,2}\\.[ \\t]?)?\\p{Lu}[\\p{L}-]+(?:[ \\t]\\p{Lu}[\\p{L}-]+)?(?:[ \\t]+(${HAUSNR})(?![\\p{L}\\p{N}]|[.,]\\d)|(?=[ \\t]*,?[ \\t]*(?:D-?[ \\t]?)?\\d{5}[ \\t]+\\p{Lu}))`,
    'gu',
  );
  for (const m of text.matchAll(e)) {
    add(aus, 'ADRESSE', m.index, m.index + m[0].length, 'adresse-artikel', 'Straßenname mit Artikel (auch mit Datum) vor Hausnummer bzw. PLZ', 82);
  }
  // F) Postfach: "Postfach 1234", "Postfach 12 34 56"
  for (const m of text.matchAll(/(?<![\p{L}])Postfach[ \t]*:?[ \t]*\d{1,6}(?:[ \t]\d{2,3}){0,3}(?![\p{N}])/gu)) {
    add(aus, 'ADRESSE', m.index, m.index + m[0].length, 'adresse-postfach', 'Postfach mit Nummer', 72);
  }
  // D) Mannheimer Quadrate "Q7, 24" – nur in Adressnähe (PLZ folgt oder Anschrift-Kontext)
  for (const m of text.matchAll(/(?<![\p{L}\p{N}])([A-U])\s?(\d{1,2}),\s?(\d{1,2}[a-z]?)(?![\p{N}])/gu)) {
    const danach = text.slice(m.index + m[0].length, m.index + m[0].length + 25);
    const davor = text.slice(Math.max(0, m.index - 25), m.index).toLowerCase();
    if (/\d{5}/.test(danach) || /(anschrift|adresse|wohnhaft|wohnt)/.test(davor)) {
      add(aus, 'ADRESSE', m.index, m.index + m[0].length, 'adresse-quadrat', 'Quadrat-Adresse (Mannheim)', 70);
    }
  }
}

const ORT_PRAEFIX = new Set(['bad', 'sankt', 'st.', 'bergisch', 'schwäbisch', 'frankfurt', 'halle', 'mülheim', 'freiburg', 'neustadt', 'villingen', 'rheda', 'markt', 'neu']);

function plzOrt(text: string, aus: Kandidat[], orte: Set<string>, ziffern: Schutz[]) {
  // Unter einem Tabellenkopf hat die Spalte Vorrang: eine Zahl in der Spalte "Personalnummer" ist keine Postleitzahl,
  // das Wort in der Nachbarspalte kein Ort ("Personalnummer⇥Name⏎77123⇥Konrad Ulmenhof")
  const felder = findeTabellenfelder(text);
  const andereSpalte = new Bereiche(felder.filter((f) => !['PLZ', 'ORT', 'ADRESSE'].includes(f.typ)));
  // Auch der Ort: der Wert nach der Postleitzahl steht in einer eigenen Spalte anderer Art ("PLZ⇥Name⏎10115⇥Konrad
  // Ulmenhof"), seit 1.4.1
  const keinOrt = new Bereiche(felder.filter((f) => !f.vermutet && !['ORT', 'ADRESSE'].includes(f.typ)));
  const re = /(?<![\p{L}\p{N}.,/:-])(?:D\s?-?\s?)?(\d{5})(?!\d)[ \t]+([\p{L}][\p{L}.]*(?:-[\p{L}][\p{L}.]*)*)(?:[ \t]([\p{L}][\p{L}.]*(?:-[\p{L}]+)*))?(?:[ \t](?:an der|am|im|in der|ob der|vor der|a\.\s?d\.|a\.\s?M\.|\/)\s?[\p{L}][\p{L}.]*)?/gu;
  for (const m of text.matchAll(re)) {
    const ort1 = m[2].length > 4 ? m[2].replace(/\.$/, '') : m[2];
    const n1 = normal(ort1);
    if (/^(mg|ml|g|kg|ie|einheiten|stück|tabletten|euro|eur|patienten|fälle|mal|x|jahre|tage|zellen|kopien|ng|pg)$/i.test(ort1)) continue;
    if (W.funktion.has(n1) || (W.allgemein.has(n1) && !W.orte.has(n1))) continue;
    // Einheiten und Abkürzungen nach einer Zahl ("10000 IE.", "AB12345 lt."): kein Ort
    const bekannt = W.orte.has(n1) || W.gemeinden.has(n1) || W.gemeindenMehrdeutig.has(n1);
    if (!bekannt && (/^\p{Lu}{1,3}\.?$/u.test(m[2]) || /^\p{Ll}{1,3}\.$/u.test(m[2]))) continue;
    // Zweites Wort nur bei typischen Präfixen ("Bad Homburg", "Frankfurt Oder") übernehmen
    const ortAnfang = m.index + m[0].indexOf(ort1, m[0].indexOf(m[1]) + 5);
    let ende = m.index + m[0].length;
    if (!m[3] || !ORT_PRAEFIX.has(n1)) ende = ortAnfang + ort1.length;
    else if (text[ende - 1] === '.') ende--;
    const plzStart = m.index + m[0].indexOf(m[1]);
    if (andereSpalte.ueberlappt({ start: plzStart, ende: plzStart + 1 })) continue;
    // Abrechnungsziffer nach EBM ("03040 Zusatzpauschale"): weder Postleitzahl noch Ort
    if (ziffern.some((z) => z.start < plzStart + 5 && plzStart < z.ende)) continue;
    add(aus, 'PLZ', plzStart, plzStart + 5, 'plz', 'Fünfstellige Postleitzahl vor Ortsname', 74);
    const ortStart = m.index + m[0].indexOf(ort1, m[0].indexOf(m[1]) + 5);
    if (keinOrt.ueberlappt({ start: ortStart, ende: ortStart + 1 })) continue;
    add(aus, 'ORT', ortStart, ende, 'ort-nach-plz', 'Ortsname nach Postleitzahl', 74);
    orte.add(text.slice(ortStart, ende));
  }
  // "PLZ: 68159" ohne Ort
  for (const m of text.matchAll(/(?<![\p{L}])plz\s*:?\s*(\d{5})(?!\d)/giu)) {
    const s = m.index + m[0].length - 5;
    add(aus, 'PLZ', s, s + 5, 'plz-kontext', 'Postleitzahl nach „PLZ“', 74);
  }
}

function orteSonst(text: string, aus: Kandidat[], orte: Set<string>) {
  // "Mannheim, den 2. September 2025" / "Hirschberg, 15.10.2025" am Zeilenanfang
  for (const m of text.matchAll(/^[ \t]*([\p{Lu}][\p{L}-]+(?:[ \t][\p{Lu}][\p{L}-]+)?),[ \t]*(?:den[ \t]+)?\d{1,2}\./gmu)) {
    if (istKeinName(m[1].split(/\s/)[0])) continue;
    const s = m.index + m[0].indexOf(m[1]);
    add(aus, 'ORT', s, s + m[1].length, 'ort-datumszeile', 'Ort in der Datumszeile („Ort, den …“)', 73);
    orte.add(m[1]);
  }
  // Wörterbuch: deutsche Städte; mehrdeutige nur nach "in/aus/nach/wohnhaft"
  for (const t of tokens(text)) {
    const n = normal(t.text);
    if (!W.orte.has(n) || !/^\p{Lu}/u.test(t.text)) continue;
    const davor = text.slice(Math.max(0, t.start - 14), t.start).toLowerCase();
    const kontext = /(?:in|aus|nach|wohnhaft in|wohnt in|bei|von|klinikum|uniklinik|universitätsklinikum)\s$/.test(davor);
    if (MEHRDEUTIGE_ORTE.has(n) && !kontext) continue;
    add(aus, 'ORT', t.start, t.ende, 'ort-woerterbuch', 'Ortsname (Wörterbuch deutscher Städte)', 60, true);
    orte.add(t.text);
  }
  gemeinden(text, aus, orte);
  // Ort mit Unterscheidungszusatz in Klammern oder nach Schrägstrich ("Halle (Saale)", "Frankfurt (Oder)",
  // "Halle/Saale", "Mülheim a. d. Ruhr"): Stamm aus Städte- oder Gemeindeverzeichnis, Zusatz großgeschrieben.
  const zusatz = /(?<![\p{L}-])(\p{Lu}[\p{L}-]+)(?:[ \t]?\((\p{Lu}[\p{L}.]*(?:[ \t]\p{Lu}[\p{L}.]*)?)\)|\/(\p{Lu}\p{Ll}+\.?)|[ \t]a\.[ \t]?(?:d\.[ \t]?)?(\p{Lu}\p{Ll}+))/gu;
  for (const m of text.matchAll(zusatz)) {
    const n = normal(m[1]);
    if (!W.orte.has(n) && !GEMEINDE_INDEX.has(n)) continue;
    if (istKeinName(m[1]) && !W.orte.has(n)) continue;
    const z = (m[2] ?? m[3] ?? m[4]).replace(/\.$/, '').split(/\s/)[0];
    if (!ORT_ZUSATZ.test(z) && (istKeinName(z) || W.medizin.has(normal(z)))) continue;
    if (/(?:herrn?|frau|dr\.|prof\.)\s*$/i.test(text.slice(Math.max(0, m.index - 8), m.index))) continue;
    add(aus, 'ORT', m.index, m.index + m[0].length, 'ort-zusatz', 'Ortsname mit Unterscheidungszusatz (Fluss/Region)', 63, true);
    orte.add(m[0]);
  }
  // Typische Ortsnamen-Endungen nach Präposition: "in Weinheim", "aus Schriesheim", "nach Ladenburg"
  const endung = /(?<![\p{L}])(?:in|aus|nach|wohnhaft in|wohnt in|lebt in|Wohnort:)[ \t]+(\p{Lu}\p{Ll}+(?:-\p{Lu}\p{Ll}+)?(?:heim|hausen|dorf|burg|berg|stadt|feld|bach|born|furt|ingen|ungen|hofen|weiler|rode|leben|stedt|hagen|brück|walde|wald|kirchen|münster|beuren|bronn|statt|gmünd|felden|reuth|roth|zell|see|thal|tal|witz|itz|ow))(?![\p{L}])/gu;
  for (const m of text.matchAll(endung)) {
    const w = m[1];
    const nw = normal(w);
    if (istKeinName(w) || W.einrichtung.has(nw) || W.nachnamen.has(nw) || W.vornamen.has(nw) || W.medizin.has(nw) || /(pflege|senioren|alten|wohn|kinder|heim|eltern)(heim|haus)$/.test(nw)) continue;
    const s = m.index + m[0].length - w.length;
    add(aus, 'ORT', s, s + w.length, 'ort-endung', 'Ortsname (typische Endung) nach Präposition', 61, true);
    orte.add(w);
  }
  // ", Ort" am Ende einer Zeile nach einer Absender-/Zuweiser-Angabe
  for (const m of text.matchAll(/^(?:einsender|zuweiser|absender|überweiser|hausarzt|hausärztin|praxis)\b[^\n]*,[ \t]*([\p{Lu}][\p{L}-]+)[ \t]*$/gimu)) {
    const w = m[1];
    if (istKeinName(w)) continue;
    const s = m.index + m[0].lastIndexOf(w);
    add(aus, 'ORT', s, s + w.length, 'ort-absenderzeile', 'Ortsangabe am Ende der Absenderzeile', 62, true);
    orte.add(w);
  }
}

/** Gängige Unterscheidungszusätze, die zugleich Allgemeinwörter sind ("Frankfurt (Oder)", "Offenbach am Main"). */
const ORT_ZUSATZ = /^(?:oder|main|elbe|rhein|weser|donau|saale|havel|spree|ruhr|mosel|lahn|neckar|inn|isar|ems|fulda|werra|saar|sieg|lech|mulde|neiße|westf|oldb|holst|opf|pfalz|harz|eifel|breisgau|vogtland)$/i;

/** Kontext vor einem Ortsnamen: "in", "aus", "wohnhaft in", "Wohnort:" … */
const ORT_KONTEXT = /(?:^|[^\p{L}])(?:in|aus|nach|wohnhaft in|wohnt in|lebt in|geboren in|verzogen nach|zugezogen aus|wohnort|geburtsort|ort|herkunft)[ \t]*:?[ \t]*$/iu;

/**
 * Amtliches Gemeindeverzeichnis: eindeutige Namen auch ohne Kontext, mehrdeutige ("Weil", "Linden")
 * nur direkt nach "in/aus/nach/wohnhaft in/Wohnort:". Mehrteilige Namen nur mit einfachen Leerzeichen.
 */
function gemeinden(text: string, aus: Kandidat[], orte: Set<string>) {
  const t = tokens(text);
  for (let i = 0; i < t.length; i++) {
    if (!/^\p{Lu}/u.test(t[i].text)) continue;
    const liste = GEMEINDE_INDEX.get(normal(t[i].text));
    if (!liste) continue;
    for (const g of liste) {
      let ok = true;
      for (let k = 1; k < g.woerter.length; k++) {
        const tk = t[i + k];
        if (!tk || normal(tk.text) !== g.woerter[k] || !/^\.? $/.test(text.slice(t[i + k - 1].ende, tk.start))) { ok = false; break; }
      }
      if (!ok) continue;
      const ende = t[i + g.woerter.length - 1].ende;
      if (/^[-\p{L}]/u.test(text.slice(ende, ende + 1))) continue;
      const kontext = ORT_KONTEXT.test(text.slice(Math.max(0, t[i].start - 20), t[i].start));
      if (g.mehrdeutig && !kontext) continue;
      // Einwortige eindeutige Namen: nicht, wenn sie zugleich Fach-/Allgemeinwort sind (Sicherheitsnetz)
      if (g.woerter.length === 1 && !kontext && istKeinName(t[i].text)) continue;
      add(aus, 'ORT', t[i].start, ende, 'ort-gemeinde', g.mehrdeutig ? 'Gemeindename (amtliches Verzeichnis) mit Ortskontext' : 'Gemeindename (amtliches Gemeindeverzeichnis)', g.woerter.length > 1 ? 62 : kontext ? 61 : 57, true, g.mehrdeutig ? 'ort-gemeinde:mehrdeutig' : undefined);
      if (!g.mehrdeutig) orte.add(text.slice(t[i].start, ende));
      i += g.woerter.length - 1;
      break;
    }
  }
}

/** Gefundene Orte im ganzen Dokument verfolgen. */
function verfolgeOrte(text: string, aus: Kandidat[], orte: Set<string>) {
  for (const ort of orte) {
    if (ort.length < 3) continue;
    const re = new RegExp(`(?<![\\p{L}\\p{N}-])${esc(ort)}(?![\\p{L}\\p{N}])`, 'giu');
    for (const m of text.matchAll(re)) {
      add(aus, 'ORT', m.index, m.index + m[0].length, 'ort-verfolgt', `Gleicher Ort wie an anderer Stelle („${ort}“)`, 58, true);
    }
  }
}

/** "Rheintalklinikum", "Kreiskrankenhaus", "Herzzentrum": Einrichtungswort als Wortende. */
const EINRICHTUNGS_ENDUNG = /^\p{L}{3,}(?:klinikum|kliniken|klinik|praxis|krankenhaus|krankenhauses|zentrum|apotheke|spital|hospital|hospiz|ambulanz|stift)$/iu;
export function istEinrichtungsKompositum(w: string): boolean {
  return EINRICHTUNGS_ENDUNG.test(w) && !W.fach.has(normal(w));
}

function einrichtungen(text: string, aus: Kandidat[]) {
  const t = tokens(text);
  for (let i = 0; i < t.length; i++) {
    const w = t[i];
    if (!(W.einrichtung.has(normal(w.text)) || istEinrichtungsKompositum(w.text)) || !/^\p{Lu}/u.test(w.text)) continue;
    // Eigenname danach: weitere großgeschriebene Wörter, "am/an der/im/St./für" als Verbindung, Rechtsform
    let ende = w.ende;
    let j = i + 1;
    let eigen = false;
    let mitTitel = false;
    while (j < t.length) {
      const luecke = text.slice(t[j - 1].ende + (/^(St|Dr|Prof|med)$/.test(t[j - 1].text) && text[t[j - 1].ende] === '.' ? 1 : 0), t[j].start);
      if (luecke !== ' ' && luecke !== '-') break; // Feldgrenze (Tab, mehrere Leerzeichen, Zeilenumbruch) beendet den Namen
      const tj = t[j].text;
      // Verbindungswörter: am, zum, zur, für, an der, auf der – nur, wenn danach ein großgeschriebenes Wort folgt
      const zweiteilig = /^(an|auf)$/.test(tj) && t[j + 1]?.text === 'der';
      // Nach einem Personennamen ("Praxis Dr. Hagedorn zur Arthroskopie") endet der Name vor Verbindungswörtern
      if ((/^(am|zum|zur|für)$/.test(tj) || zweiteilig) && mitTitel) break;
      if (/^(am|zum|zur|für)$/.test(tj) || zweiteilig) {
        const nach = t[j + (zweiteilig ? 2 : 1)];
        if (!nach || text.slice(t[j + (zweiteilig ? 1 : 0)].ende, nach.start) !== ' ' || !/^\p{Lu}/u.test(nach.text)) break;
        j += zweiteilig ? 2 : 1;
        continue;
      }
      if (/^(eG|e\.V|gGmbH|GmbH|AG|KG|SE)$/.test(tj)) {
        ende = t[j].ende + (text[t[j].ende] === '.' ? 1 : 0);
        j++;
        continue;
      }
      // Titel im Namen ("Praxisklinik Dr. Hagedorn", "Labor Prof. Dr. Brecht"): gehört dazu, wenn ein Name folgt
      if (/^(Dr|Prof|PD|med|rer|phil|dent)$/.test(tj)) {
        const punkt = text[t[j].ende] === '.' ? 1 : 0;
        const nach = t[j + 1];
        if ((tj !== 'PD' && !punkt) || !nach || !/^[ \t]?$/.test(text.slice(t[j].ende + punkt, nach.start)) || !/^(?:\p{Lu}|(?:med|rer|phil|dent)$)/u.test(nach.text)) break;
        ende = t[j].ende + punkt;
        mitTitel = true;
        j++;
        continue;
      }
      if (!/^\p{Lu}/u.test(tj) || /^(Herr|Frau|Herrn)$/.test(tj)) break;
      if (!W.fach.has(normal(tj)) && !W.einrichtung.has(normal(tj)) && !istKeinName(tj)) eigen = true;
      if (/^(I|II|III|IV|V|VI)$/.test(tj)) { ende = t[j].ende; j++; continue; }
      ende = t[j].ende;
      if (/^St$/.test(tj) && text[ende] === '.') ende++;
      j++;
    }
    // Adjektiv davor: "Radiologische Gemeinschaftspraxis", "Bergsträßer Volksbank"
    let start = w.start;
    const vor = t[i - 1];
    if (vor && text.slice(vor.ende, w.start) === ' ' && /^\p{Lu}\p{L}+(?:e|er|es|en)$/u.test(vor.text) && !W.einrichtung.has(normal(vor.text))) {
      if (!W.fach.has(normal(vor.text)) && !istKeinName(vor.text)) eigen = true;
      start = vor.start;
    }
    // Vorsatz mit Ergänzungsstrich gehört dazu ("Kinder- und Jugendarztpraxis", "Haut-, Allergie- und Laserzentrum")
    const vorsatz = /(?<![\p{L}-])\p{Lu}\p{L}*-(?:,[ \t]\p{Lu}\p{L}*-)*[ \t](?:und|u\.|&)[ \t]$/u.exec(text.slice(Math.max(0, start - 80), start));
    if (vorsatz) start -= vorsatz[0].length;
    // Ortsname direkt nach dem Schlüsselwort zählt als Eigenname ("Klinikum Mannheim")
    if (!eigen || ende === w.ende) continue;
    // Zusatz "& Kollegen", "& Partner", "und Partner", "& <Name>" gehört zum Namen
    const zusatz = /^[ \t]?(?:&[ \t]?(?:Kolleg(?:en|innen)|Partner(?:innen)?|Co\.?(?:[ \t]KG)?|\p{Lu}[\p{L}-]+)|und[ \t]+(?:Kolleg(?:en|innen)|Partner(?:innen)?))(?![\p{L}])/u.exec(text.slice(ende));
    if (zusatz) {
      ende += zusatz[0].length;
      while (j < t.length && t[j].start < ende) j++;
    }
    const span = text.slice(start, ende);
    add(aus, 'EINRICHTUNG', start, ende, 'einrichtung', `Name einer Einrichtung („${w.text}“ mit Eigenname)`, 65, true);
    i = j - 1;
    void span;
  }
  // Unternehmen mit Rechtsform: "Schreinerei Brückner GmbH & Co. KG", "Wirth & Partner", "Kranich & Söhne GmbH"
  const firma = /(?<![\p{L}])((?:[\p{Lu}][\p{L}.-]*[ ]){0,4}?[\p{Lu}][\p{L}.-]*(?:[ ]&[ ]\p{Lu}[\p{L}-]+)?)[ ](GmbH(?:[ \t]&[ \t]Co\.?[ \t]KG)?|gGmbH|AG|KG|OHG|GbR|eG|e\.V\.|SE|UG(?:[ \t]\(haftungsbeschränkt\))?|&[ \t]Partner|&[ \t]Co\.?(?:[ \t]KG)?|und[ \t]Partner)(?![\p{L}])/gu;
  for (const m of text.matchAll(firma)) {
    const kontext = /(arbeitet|tätig|beschäftigt|angestellt|arbeitgeber|lohn|gehalt|bei der|bei dem|bei den|bei)\W/i.test(
      text.slice(Math.max(0, m.index - 60), m.index),
    );
    add(aus, kontext ? 'ARBEITGEBER' : 'EINRICHTUNG', m.index, m.index + m[0].length, 'unternehmen-rechtsform', 'Unternehmensname mit Rechtsform', kontext ? 67 : 64, true);
  }
}

function stationZimmer(text: string, aus: Kandidat[]) {
  const station = /(?<![\p{L}])(?:station|stat\.)[ \t]*:?[ \t]*((?=[\p{L}\d-]*\d)[\p{L}\d][\p{L}\d-]*(?:[ \t](?:Ost|West|Nord|Süd|Innere|Chirurgie|Neurologie|Kardiologie|Geriatrie|Psychiatrie|Pädiatrie|[A-Z](?![\p{L}])))?(?:[ \t]\([\p{Ll}]+\))?)/giu;
  for (const m of text.matchAll(station)) {
    const s = m.index + m[0].length - m[1].length;
    add(aus, 'STATION', s, s + m[1].length, 'station', 'Stationsbezeichnung', 55);
  }
  // "auf der 3a", "auf U-chirurgie 2"
  const auf = /(?<![\p{L}])auf[ \t]+(?:(?:der|die)[ \t]+(\d{1,2}[a-zA-Z](?![\p{L}]))|([A-Za-z]{1,3}-[\p{L}]+[ \t]\d{1,2}(?![\d.,])))/gu;
  for (const m of text.matchAll(auf)) {
    const w = m[1] ?? m[2];
    const s = m.index + m[0].length - w.length;
    add(aus, 'STATION', s, s + w.length, 'station-auf', 'Stationskürzel nach „auf (der)“', 54);
  }
  const zimmer = /(?<![\p{L}])(?:zimmer(?:-?nr\.?)?|zi\.?|bett)[ \t]*:?[ \t]*(\d{1,4}(?:[-/.]\d{1,3}|[a-z])?)(?!\d|[.,]\d)/giu;
  for (const m of text.matchAll(zimmer)) {
    const s = m.index + m[0].length - m[1].length;
    add(aus, 'ZIMMER', s, s + m[1].length, 'zimmer', 'Zimmer-/Bettnummer', 55);
  }
}

export function findeOrte(text: string, ziffern: Schutz[] = []): Kandidat[] {
  const aus: Kandidat[] = [];
  const orte = new Set<string>();
  adressen(text, aus);
  plzOrt(text, aus, orte, ziffern);
  orteSonst(text, aus, orte);
  verfolgeOrte(text, aus, orte);
  einrichtungen(text, aus);
  aus.push(...findeBildung(text));
  stationZimmer(text, aus);
  return aus;
}
