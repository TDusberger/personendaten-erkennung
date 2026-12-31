// Adressen, PLZ, Orte, Einrichtungen, Station und Zimmer.
import { findeBildung } from './bildung.ts';
import { istBeruf, mitBerufsendung } from './beruf.ts';
import { Bereiche } from './bereiche.ts';
import { findeTabellenfelder } from './tabelle.ts';
import {
  GEMEINDE_INDEX,
  MEHRDEUTIGE_ORTE,
  W,
  bekanntesSachwort,
  esc,
  hatSachEndung,
  MENGE_DANACH,
  istKuerzel,
  istKeinName,
  istKleinschreibText,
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
    // Vereinsname mit Gründungsjahr ("FC Seefeld 08", "TSV Grünberg 1862") ist keine Adresse (seit 1.5.2)
    if (new RegExp(`(?<![\\p{L}])${VEREIN}[ \\t]$`, 'u').test(text.slice(Math.max(0, m.index - 8), m.index))) continue;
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

function plzOrt(text: string, aus: Kandidat[], orte: Set<string>, ziffern: Schutz[], kleinText?: boolean) {
  // Unter einem Tabellenkopf hat die Spalte Vorrang: eine Zahl in der Spalte "Personalnummer" ist keine Postleitzahl,
  // das Wort in der Nachbarspalte kein Ort ("Personalnummer⇥Name⏎77123⇥Konrad Ulmenhof")
  const felder = findeTabellenfelder(text);
  const andereSpalte = new Bereiche(felder.filter((f) => !['PLZ', 'ORT', 'ADRESSE'].includes(f.typ)));
  // Auch der Ort: der Wert nach der Postleitzahl steht in einer eigenen Spalte anderer Art ("PLZ⇥Name⏎10115⇥Konrad
  // Ulmenhof"), seit 1.4.1
  const keinOrt = new Bereiche(felder.filter((f) => !f.vermutet && !['ORT', 'ADRESSE'].includes(f.typ)));
  // „alles klein“ einmal je Text, vom Aufrufer oder erst wenn es gebraucht wird (seit 1.5.3; vorher je Postleitzahl über den ganzen Text)
  let klein = kleinText;
  const re = /(?<![\p{L}\p{N}.,/:-])(?:D\s?-?\s?)?(\d{5})(?!\d)[ \t]+([\p{L}][\p{L}.]*(?:-[\p{L}][\p{L}.]*)*)(?:[ \t]([\p{L}][\p{L}.]*(?:-[\p{L}]+)*))?(?:[ \t](?:an der|am|im|in der|ob der|vor der|a\.\s?d\.|a\.\s?M\.|\/)\s?[\p{L}][\p{L}.]*)?/gu;
  for (const m of text.matchAll(re)) {
    const ort1 = m[2].length > 4 ? m[2].replace(/\.$/, '') : m[2];
    const n1 = normal(ort1);
    if (/^(mg|ml|g|kg|ie|einheiten|stück|tabletten|euro|eur|patienten|fälle|mal|x|jahre|tage|zellen|kopien|ng|pg)$/i.test(ort1)) continue;
    if (W.funktion.has(n1) || (W.allgemein.has(n1) && !W.orte.has(n1))) continue;
    // Einheiten und Abkürzungen nach einer Zahl ("10000 IE.", "AB12345 lt."): kein Ort
    const bekannt = W.orte.has(n1) || W.gemeinden.has(n1) || W.gemeindenMehrdeutig.has(n1);
    // Einheit nach der Zahl ("Probe 20250 Gramm", seit 1.5.4): eine Menge, kein Ort
    if (!bekannt && MENGE_DANACH.test(text.slice(m.index + m[0].indexOf(m[1]) + 5, m.index + m[0].length))) continue;
    if (!bekannt && (/^\p{Lu}{1,3}\.?$/u.test(m[2]) || /^\p{Ll}{1,3}\.$/u.test(m[2]))) continue;
    // Kleingeschriebenes Wort, das kein bekannter Ort ist, nach einer Nummer ("Probe 77412 eingegangen", seit 1.5.2)
    if (!bekannt && /^\p{Ll}/u.test(m[2]) && !(klein ??= istKleinschreibText(text))) continue;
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

/** Typische Endung eines Ortsnamens ("Weinheim", "Ladenburg", "Schwetzingen") */
const ORTS_ENDUNG = /^\p{Lu}\p{Ll}+(?:-\p{Lu}\p{Ll}+)?(?:heim|hausen|dorf|burg|berg|stadt|feld|bach|born|furt|ingen|hofen|weiler|rode|leben|stedt|hagen|brück|walde|wald|kirchen|münster|beuren|bronn|statt|gmünd|felden|reuth|roth|zell|see|thal|tal|witz|itz|ow)$/u;

function orteSonst(text: string, aus: Kandidat[], orte: Set<string>) {
  // "Mannheim, den 2. September 2025" / "Hirschberg, 15.10.2025" am Zeilenanfang
  for (const m of text.matchAll(/^[ \t]*([\p{Lu}][\p{L}-]+(?:[ \t][\p{Lu}][\p{L}-]+)?),[ \t]*(?:den[ \t]+)?\d{1,2}\./gmu)) {
    if (istKeinName(m[1].split(/\s/)[0])) continue;
    // Vorname und Nachname vor dem Datum sind ein Etikett ("Margarete Birkenfeld, 03.04.1938"), kein Ort (seit 1.5.0)
    const w = m[1].split(/[ \t]/);
    if (w.length === 2 && W.vornamen.has(normal(w[0])) && !W.orte.has(normal(w[0])) && !W.gemeinden.has(normal(w[0]))) continue;
    // Nur ein Ort aus der Liste oder ein Wort, das wie ein Ortsname aussieht; Sachwörter ("Chat Teams, 14.03.25",
    // "Telefonnotiz Pforte, 14.03.2025") sind eine Überschrift, kein Ort (seit 1.5.2)
    const ortsartig = (x: string) => {
      const n = normal(x);
      if (W.orte.has(n) || W.gemeinden.has(n) || GEMEINDE_INDEX.has(n) || ORTS_ENDUNG.test(x)) return true;
      return !bekanntesSachwort(x) && !W.haeufig.has(n) && !W.allgemein.has(n) && !W.fachwoerter.has(n) && !W.fach.has(n) && !W.medizin.has(n);
    };
    if (!w.some(ortsartig)) continue;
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
  ortsteile(text, aus, orte);
  // Ort mit Unterscheidungszusatz in Klammern oder nach Schrägstrich ("Halle (Saale)", "Frankfurt (Oder)",
  // "Halle/Saale", "Mülheim a. d. Ruhr"): Stamm aus Städte- oder Gemeindeverzeichnis, Zusatz großgeschrieben.
  const zusatz = /(?<![\p{L}-])(\p{Lu}[\p{L}-]+)(?:[ \t]?\((\p{Lu}[\p{L}.]*(?:[ \t]\p{Lu}[\p{L}.]*)?)\)|\/(\p{Lu}\p{Ll}+\.?)|[ \t]a\.[ \t]?(?:d\.[ \t]?)?(\p{Lu}\p{Ll}+))/gu;
  for (const m of text.matchAll(zusatz)) {
    const n = normal(m[1]);
    if (!W.orte.has(n) && !GEMEINDE_INDEX.has(n)) continue;
    if (istKeinName(m[1]) && !W.orte.has(n)) continue;
    const z = (m[2] ?? m[3] ?? m[4]).replace(/\.$/, '').split(/\s/)[0];
    if (!ORT_ZUSATZ.test(z) && (istKeinName(z) || W.medizin.has(normal(z)))) continue;
    // Beruf oder Funktion in Klammern nach einem Namen ("Dr. Lena Seefeld (Oberärztin)") ist kein Ortszusatz (seit 1.5.2)
    if (m[2] !== undefined && !ORT_ZUSATZ.test(z) && (istBeruf(z) || mitBerufsendung(z) || /(?:arzt|ärztin|aerztin|leitung|leiterin|direktorin|schwester)$/i.test(z))) continue;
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

/** Bank vor IBAN/BIC/Konto oder Registergericht vor HRB/HRA: Firmendaten im Fuß, keine Einrichtung (seit 1.5.2) */
function firmendatum(erstesWort: string, danach: string): boolean {
  return /(?:bank|kasse|gericht)$/i.test(erstesWort) && /(?:^|[ \t·|,;:–-])(?:IBAN|BIC|BLZ|SWIFT|Kto\.?|Konto|HRB|HRA|GnR|VR|PR)(?![\p{L}])/u.test(danach);
}

/** "Rheintalklinikum", "Kreiskrankenhaus", "Herzzentrum": Einrichtungswort als Wortende. */
// Seit 1.5.0 auch Residenz, Verbund, Netz, Heime und Pflegeformen ("Seniorenresidenz", "Laborverbund", "Praxisnetz", "Tagespflege")
const EINRICHTUNGS_ENDUNG = /^\p{L}{3,}(?:klinikum|kliniken|klinik|praxis|krankenhaus|krankenhauses|zentrum|apotheke|spital|hospital|hospiz|ambulanz|stift|residenz|verbund|netz|netzwerk|(?:pflege|alten|senioren|wohn|kinder|jugend|behinderten)heim|(?:tages|kurzzeit|nacht|verhinderungs|intensiv)pflege)$/iu;
export function istEinrichtungsKompositum(w: string): boolean {
  return EINRICHTUNGS_ENDUNG.test(w) && !W.fach.has(normal(w));
}

/** Rechtsform oder Trägerwort im Wert ("e.V.", "gGmbH", "Stiftung", "Verband") */
const RECHTSFORM = /^(?:e\.?V\.?|gGmbH|GmbH|gAG|AG|eG|KG|\p{Lu}\p{L}*(?:stiftung|verband|verein|werk|werke|hilfe|dienst|dienste|gesellschaft|genossenschaft))$|^(?:Stiftung|Verband|Verein|Werk|Werke|Hilfe|Dienst|Dienste|Gesellschaft|Genossenschaft)$/iu;
/**
 * Prüft den Wert nach "Einrichtung:", "Träger:", "Pflegedienst:" … oder unter einem solchen Spaltenkopf (seit 1.5.2):
 * "sicher" nur mit Einrichtungswort und Eigennamen, "wahrscheinlich" mit nur einem von beiden (ein Einrichtungswort
 * allein oder nur mit Fachwörtern ist eine Gattung und kein Fund), sonst kein Fund. Kein Fund auch, wenn der Wert klein,
 * mit einem gewöhnlichen Wort oder mit Artikel + Sachwort beginnt ("neue Möbel", "siehe Anleitung"). Nach "Träger" muss
 * der Wert wie eine Organisation aussehen (Einrichtungswort oder Rechtsform), sonst ist es ein Bauteil ("Stahlträger").
 */
export function einrichtungsWert(wert: string, etikett: string): 'sicher' | 'wahrscheinlich' | 'unsicher' | null {
  const woerter = wert.split(/[\s/]+/).map((x) => x.replace(/^[„"(]+|[“",;:)]+$/g, '')).filter(Boolean);
  if (!woerter.length || !/^\p{Lu}/u.test(woerter[0])) return null;
  const n0 = normal(woerter[0]);
  const gattung = (x: string) => W.einrichtung.has(normal(x)) || istEinrichtungsKompositum(x);
  const artikel = /^(?:der|die|das|den|dem|des|ein|eine|einen|einem|einer)$/.test(n0);
  // Ein einzelnes großgeschriebenes Wort, das gewöhnlich ist oder aus gewöhnlichen Wörtern besteht ("Sonnenhang",
  // "Regenbogen", seit 1.5.4): als Name möglich, aber nicht bestätigt; kein Fund nur bei eindeutigen Sachwörtern
  const einzeln = () => (woerter.length === 1 && /^\p{Lu}\p{Ll}/u.test(woerter[0]) && !eindeutigesSachwort(woerter[0], etikett) ? 'unsicher' : null);
  if (artikel && woerter[1] && !gattung(woerter[1]) && !eigenname(woerter[1])) return null;
  if (!artikel && !gattung(woerter[0]) && !eigenname(woerter[0]) && (W.haeufig.has(n0) || W.allgemein.has(n0) || W.funktion.has(n0))) {
    // erstes Wort gewöhnlich: nur ein Name, wenn ein Einrichtungswort folgt ("Brücke Westerland" bleibt über den Eigennamen)
    if (!woerter.slice(1).some((x) => gattung(x) || eigenname(x))) return einzeln();
  }
  const einr = woerter.some(gattung) || woerter.some((x) => RECHTSFORM.test(x));
  const eigen = woerter.some((x) => !/\d/.test(x) && eigenname(x) && !gattung(x) && !RECHTSFORM.test(x) && (W.orte.has(normal(x)) || W.gemeinden.has(normal(x)) || W.nachnamen.has(normal(x)) || W.vornamen.has(normal(x)) || !bekanntesSachwort(x)));
  // weiteres großgeschriebenes Wort, das kein Fachwort ist ("Pflegeheim Sonne"): wie ein Name, aber nicht sicher
  const weiteres = woerter.some((x) => /^\p{Lu}\p{Ll}/u.test(x) && !gattung(x) && !RECHTSFORM.test(x) && !W.fach.has(normal(x)) && !W.medizin.has(normal(x)) && !W.funktion.has(normal(x)) && !artikelWort(x));
  if (/träger/i.test(etikett) && !einr) return einzeln();
  if (einr && eigen) return 'sicher';
  if (eigen || (einr && weiteres)) return 'wahrscheinlich';
  return einzeln();
}

/** Eindeutig ein Sachwort, nie Name einer Einrichtung ("Möbelwagen" nicht, "Behandlung", "Montag", "Stahlträger" nach "Träger:") */
function eindeutigesSachwort(x: string, etikett: string): boolean {
  const n = normal(x);
  return x.split('-').some((t) => hatSachEndung(t)) || ZEITWORT.test(n) || istKuerzel(x) ||
    W.medizin.has(n) || W.fach.has(n) || W.funktion.has(n) || W.wirkstoffe.has(n) || W.labor.has(n) || W.abk.has(n) ||
    W.diagnosen.has(n) || W.berufe.has(n) || W.einrichtung.has(n) || W.arzneimittel.has(n) || W.produkte.has(n) ||
    // das Etikett selbst im Wort ("Träger: Stahlträger", "Einrichtung: Wohnungseinrichtung")
    n.includes(normal(etikett).replace(/^(?:pflege|wohn|einrichtungs)/, ''));
}
const artikelWort = (x: string) => /^(?:der|die|das|den|dem|des|ein|eine)$/i.test(x);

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
      // Verbindungswörter: am, zum, zur, für, vom, von, der, des (seit 1.5.0: "Krankenhaus vom Roten Kreuz", "Klinikum der
      // Universität …"), an der, auf der – nur, wenn danach ein großgeschriebenes Wort folgt
      const zweiteilig = /^(an|auf)$/.test(tj) && t[j + 1]?.text === 'der';
      const verbindung = /^(am|zum|zur|für|vom|von|der|des)$/.test(tj);
      // Nach einem Personennamen ("Praxis Dr. Hagedorn zur Arthroskopie") endet der Name vor Verbindungswörtern
      if ((verbindung || zweiteilig) && mitTitel) break;
      if (verbindung || zweiteilig) {
        const nach = t[j + (zweiteilig ? 2 : 1)];
        if (!nach || text.slice(t[j + (zweiteilig ? 1 : 0)].ende, nach.start) !== ' ' || !/^\p{Lu}/u.test(nach.text)) break;
        // "zur Abklärung", "zum Ausschluss" sind kein Teil des Namens (seit 1.5.1); "Apotheke zur Linde" bleibt
        if (/^(zur|zum)$/.test(tj) && (hatSachEndung(nach.text) || W.medizin.has(normal(nach.text)))) break;
        // "Angebote der Woche", "Preise des Monats": Zeitangabe ist kein Teil des Namens (seit 1.5.2)
        if (/^(der|des)$/.test(tj) && (ZEITWORT.test(normal(nach.text)) || /^(?:woche|wochen|monat|monats|monate|jahr|jahres|jahre|tag|tages|tage|saison|stunde|quartal|quartals)$/.test(normal(nach.text)))) break;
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
      // Großgeschriebenes Verbindungswort im Namen macht einen Eigennamen ("Gasthaus Zur Linde", "Residenz Am Park", seit 1.5.0)
      if (/^(?:Am|Zum|Zur|Im|An|Auf|Vom)$/.test(tj) && t[j + 1] && text.slice(t[j].ende, t[j + 1].start) === ' ' && /^\p{Lu}\p{Ll}/u.test(t[j + 1].text)) eigen = true;
      if (!W.fach.has(normal(tj)) && !W.einrichtung.has(normal(tj)) && !istKeinName(tj)) eigen = true;
      if (/^(I|II|III|IV|V|VI)$/.test(tj)) { ende = t[j].ende; j++; continue; }
      ende = t[j].ende;
      if (/^St$/.test(tj) && text[ende] === '.') ende++;
      j++;
    }
    // Adjektiv davor: "Radiologische Gemeinschaftspraxis", "Bergsträßer Volksbank"
    let start = w.start;
    const vor = t[i - 1];
    // Ein Artikel gehört nie dazu ("Die Tagespflege …", seit 1.5.2)
    if (vor && text.slice(vor.ende, w.start) === ' ' && /^\p{Lu}\p{L}+(?:e|er|es|en)$/u.test(vor.text) && !W.einrichtung.has(normal(vor.text)) && !/^(?:der|die|das|den|dem|des|eine|einer|eines|einen|einem|diese[rmns]?|jene[rmns]?|unsere[rmns]?|ihre[rmns]?|seine[rmns]?|meine[rmns]?|keine[rmns]?|jede[rmns]?)$/i.test(vor.text)) {
      if (!W.fach.has(normal(vor.text)) && !istKeinName(vor.text)) eigen = true;
      start = vor.start;
    }
    // Vorsatz mit Ergänzungsstrich gehört dazu ("Kinder- und Jugendarztpraxis", "Haut-, Allergie- und Laserzentrum")
    const vorsatz = /(?<![\p{L}-])\p{Lu}\p{L}*-(?:,[ \t]\p{Lu}\p{L}*-)*[ \t](?:und|u\.|&)[ \t]$/u.exec(text.slice(Math.max(0, start - 80), start));
    if (vorsatz) start -= vorsatz[0].length;
    // Einrichtungswort mit genau einem Wort danach (seit 1.5.1 für Praxis, Zentrum, Apotheke, seit 1.5.2 für alle): ein
    // gewöhnliches Wort ist ein Name, wenn die Stelle es zeigt ("Zahnarztpraxis Eiche" allein in der Zeile, vor Adresse, PLZ
    // oder "·", nach "in der"/"von der"/"an die"); Sachwörter und Zeitangaben nie ("Zahnarztpraxis Notdienst",
    // "Hausarztpraxis Montag geschlossen", "Der Hotel Preis ist hoch", "Bäckerei Produkte im Angebot")
    if (j === i + 2 && !mitTitel && /^\p{Lu}\p{Ll}/u.test(t[i + 1].text)) {
      const x = t[i + 1].text;
      const n = normal(x);
      const name = (W.nachnamen.has(n) || W.vornamen.has(n) || W.orte.has(n) || W.gemeinden.has(n)) && !W.haeufig.has(n) && !W.allgemein.has(n);
      // Praxis, Zentrum, Apotheke: auch Wörter der Fachwortliste; andere Einrichtungswörter nur häufige und allgemeine Wörter
      // ("Klinikum Rheinaue", "Kindergarten Sonnenblume" bleiben Namen)
      const praxis = /(?:praxis|zentrum|apotheke)$/iu.test(w.text);
      const gewoehnlich = W.haeufig.has(n) || W.allgemein.has(n) || (praxis && W.fachwoerter.has(n));
      if (!name && !x.includes('-') && (gewoehnlich || hatSachEndung(x))) {
        const nie = hatSachEndung(x) || ZEITWORT.test(n) || W.funktion.has(n) || W.medizin.has(n) || W.fach.has(n) || W.einrichtung.has(n) || W.wirkstoffe.has(n) || W.labor.has(n) || W.abk.has(n);
        // Andere Einrichtungswörter: auch am Satz- oder Zeilenende ("aus der Tagespflege Regenbogen."); geht der Satz direkt
        // weiter, ist es ein Sachwort ("Der Hotel Preis ist hoch", "Bäckerei Produkte im Angebot")
        const amEnde = !praxis && /^[ \t]*(?:[.,;:!?)·|]|\r?\n|$)/.test(text.slice(t[i + 1].ende, t[i + 1].ende + 3));
        if (nie || !(praxisStelle(text, start, t[i + 1].ende) || amEnde)) continue;
        eigen = true;
        ende = t[i + 1].ende;
      }
    }
    // Ortsname direkt nach dem Schlüsselwort zählt als Eigenname ("Klinikum Mannheim")
    if (!eigen || ende === w.ende) continue;
    // Zusatz "& Kollegen", "& Partner", "und Partner", "& <Name>" gehört zum Namen
    const zusatz = /^[ \t]?(?:&[ \t]?(?:Kolleg(?:en|innen)|Partner(?:innen)?|Co\.?(?:[ \t]KG)?|\p{Lu}[\p{L}-]+)|und[ \t]+(?:Kolleg(?:en|innen)|Partner(?:innen)?))(?![\p{L}])/u.exec(text.slice(ende));
    if (zusatz) {
      ende += zusatz[0].length;
      while (j < t.length && t[j].start < ende) j++;
    }
    const span = text.slice(start, ende);
    // Firmendaten im Fuß (seit 1.5.2): Bank vor IBAN/BIC/Konto ("Sparkasse Freiburg · IBAN …") und Registergericht vor
    // HRB/HRA ("Amtsgericht Freiburg HRB 708114") sind Angaben des Absenders, keine Einrichtung mit Personenbezug
    if (firmendatum(w.text, text.slice(start + w.text.length, ende + 16))) { i = j - 1; continue; }
    add(aus, 'EINRICHTUNG', start, ende, 'einrichtung', `Name einer Einrichtung („${w.text}“ mit Eigenname)`, 65, true);
    i = j - 1;
    void span;
  }
  // Feld "Einrichtung:", "Träger:", "Betreuungsverein:" (seit 1.5.0); stärker als Rollenwörter im Wert ("Sozialdienst Lahntal")
  for (const m of text.matchAll(/(?<![\p{L}])(einrichtung|pflegeeinrichtung|wohneinrichtung|träger|einrichtungsträger|betreuungsverein|heim|wohnheim|pflegeheim|pflegedienst)[ \t]*:[ \t]*([^\n\t,;()|]{2,61})/giu)) {
    const wert = m[2].replace(/[ \t.]+$/, '');
    // Wert muss zum Typ passen (seit 1.5.2): sicher nur mit Einrichtungswort und Eigennamen
    const stufe = einrichtungsWert(wert, m[1]);
    if (!stufe) continue;
    const s = m.index + m[0].length - m[2].length;
    // Begründung nennt, ob der Name bestätigt ist (seit 1.5.4: Einrichtungswort und Eigenname)
    const grund = stufe === 'sicher' ? 'Wert nach „Einrichtung:“/„Träger:“' : 'Wert nach „Einrichtung:“/„Träger:“, Name nicht bestätigt';
    add(aus, 'EINRICHTUNG', s, s + wert.length, 'einrichtung-etikett', grund, 67, true, stufe === 'sicher' ? undefined : stufe === 'wahrscheinlich' ? 'einrichtung-etikett:teilweise' : 'einrichtung-etikett:unbestaetigt');
  }
  hausMitNamen(text, aus);
  fachMitOrt(text, aus);
  sportvereine(text, aus);
  // Unternehmen mit Rechtsform: "Schreinerei Brückner GmbH & Co. KG", "Wirth & Partner", "Kranich & Söhne GmbH"
  const firma = /(?<![\p{L}])((?:[\p{Lu}][\p{L}.-]*[ ]){0,4}?[\p{Lu}][\p{L}.-]*(?:[ ]&[ ]\p{Lu}[\p{L}-]+)?)[ ](GmbH(?:[ \t]&[ \t]Co\.?[ \t]KG)?|gGmbH|AG|KG|OHG|GbR|eG|e\.V\.|SE|UG(?:[ \t]\(haftungsbeschränkt\))?|&[ \t]Partner|&[ \t]Co\.?(?:[ \t]KG)?|und[ \t]Partner)(?![\p{L}])/gu;
  for (const m of text.matchAll(firma)) {
    const kontext = /(arbeitet|tätig|beschäftigt|angestellt|arbeitgeber|lohn|gehalt|bei der|bei dem|bei den|bei)\W/i.test(
      text.slice(Math.max(0, m.index - 60), m.index),
    );
    if (!kontext && firmendatum(m[1].split(' ')[0], text.slice(m.index + m[0].length, m.index + m[0].length + 16))) continue;
    add(aus, kontext ? 'ARBEITGEBER' : 'EINRICHTUNG', m.index, m.index + m[0].length, 'unternehmen-rechtsform', 'Unternehmensname mit Rechtsform', kontext ? 67 : 64, true);
  }
}

const ZEITWORT = /^(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|sonnabend|wochenende|feiertag|morgen|abend|mittag|vormittag|nachmittag|nacht|heute|gestern|vorgestern|uebermorgen|januar|februar|maerz|april|mai|juni|juli|august|september|oktober|november|dezember)$/;
/** Stelle, an der eine Praxis mit gewöhnlichem Wort als Namen steht: allein in der Zeile, vor Adresse/PLZ/"·", nach "in der"/"von der"/"an die" */
function praxisStelle(text: string, start: number, ende: number): boolean {
  const za = text.lastIndexOf('\n', start - 1) + 1;
  let ze = text.indexOf('\n', ende);
  if (ze < 0) ze = text.length;
  if (/^[ \t]*$/.test(text.slice(za, start)) && /^[ \t]*,?[ \t]*\r?$/.test(text.slice(ende, ze))) return true;
  if (/^[ \t]*(?:[·|]|,?[ \t]*(?:\d{5}(?!\d)|(?:(?:Am|An der|Auf der|Im|In der|Zum|Zur)[ \t]+)?\p{Lu}[\p{L}ß.-]*[ \t]+\d{1,4}[a-z]?(?![\p{L}\d])))/u.test(text.slice(ende, ende + 60))) return true;
  return /(?:^|[^\p{L}])(?:in[ \t]+der|von[ \t]+der|an[ \t]+die)[ \t]+$/iu.test(text.slice(Math.max(0, start - 20), start));
}

/**
 * Bekannter Ort mit Bindestrich und Ortsteil (seit 1.5.1): "Speyer-Nord", "Worms-Hochheim", auch wenn der Ortsteil in keiner
 * Liste steht. Nicht mit Fach-, Einrichtungs- oder gewöhnlichem Wort danach ("Mannheim-Klinikum", "Heidelberg-Studie"),
 * nicht bei Doppelnamen von Personen ("Frau Speyer-Hoffmann") und nicht bei Bundesländern.
 */
const RICHTUNG = /^(?:nord|süd|sued|ost|west|mitte|nordost|nordwest|südost|suedost|südwest|suedwest|altstadt|innenstadt|land)$/i;
function ortsteile(text: string, aus: Kandidat[], orte: Set<string>) {
  for (const m of text.matchAll(/(?<![\p{L}\p{N}-])(\p{Lu}\p{Ll}+)-(\p{Lu}\p{Ll}+)(?![\p{L}\p{N}-])/gu)) {
    const n1 = normal(m[1]);
    const n2 = normal(m[2]);
    if (!(W.orte.has(n1) || W.gemeinden.has(n1)) || istKeinName(m[1]) || W.haeufig.has(n1)) continue;
    if (/^(?:Baden-Württemberg|Rheinland-Pfalz|Schleswig-Holstein|Mecklenburg-Vorpommern|Nordrhein-Westfalen|Sachsen-Anhalt)$/.test(m[0])) continue;
    const richtung = RICHTUNG.test(m[2]);
    const ortsteil = W.orte.has(n2) || W.gemeinden.has(n2);
    const sachwort = istKeinName(m[2]) || W.haeufig.has(n2) || W.fachwoerter.has(n2) || W.diagnosen.has(n2) || hatSachEndung(m[2]);
    if (!richtung && !ortsteil && sachwort) continue;
    const davor = text.slice(Math.max(0, m.index - 30), m.index);
    // Doppelname einer Person: Anrede, Titel oder Vorname davor
    if (/(?:herrn?|frau|hr\.|fr\.|dr\.|prof\.|med\.)[ \t]*$/i.test(davor)) continue;
    const vw = /(\p{Lu}\p{Ll}+)[ \t]+$/u.exec(davor);
    if (vw && W.vornamen.has(normal(vw[1])) && !W.orte.has(normal(vw[1]))) continue;
    // Mehrdeutiger Ort oder Name als Ortsteil: nur mit Zusammenhang ("in", "aus", "nach", "wohnhaft")
    const kontext = /(?:^|[^\p{L}])(?:in|aus|nach|wohnhaft(?:[ \t]+in)?|wohnt[ \t]+in|lebt[ \t]+in|bei|von|wohnort:?)[ \t]+$/iu.test(davor);
    if ((MEHRDEUTIGE_ORTE.has(n1) || W.nachnamen.has(n2) || W.vornamen.has(n2)) && !richtung && !ortsteil && !kontext) continue;
    add(aus, 'ORT', m.index, m.index + m[0].length, 'ort-ortsteil', 'Ortsname mit Ortsteil („Ort-Ortsteil“)', 63, true);
    orte.add(m[0]);
  }
}

/** Großgeschriebener Eigenname, kein gewöhnliches, medizinisches oder Fachwort (Orte und Namen zählen als Eigenname) */
function eigenname(w: string): boolean {
  const n = normal(w);
  if (!/^\p{Lu}\p{Ll}/u.test(w)) return false;
  if (W.orte.has(n) || W.gemeinden.has(n) || W.nachnamen.has(n) || W.vornamen.has(n)) return true;
  return !(W.haeufig.has(n) || W.medizin.has(n) || W.fach.has(n) || W.einrichtung.has(n) || W.wirkstoffe.has(n) || W.fachwoerter.has(n));
}

/**
 * "Haus" mit Namen im Wohn- oder Pflegezusammenhang (seit 1.5.0): "ins Haus Morgenrot Waldstadt", "wohnt im Haus Sonnwend".
 * Nicht "im Haus der Tochter", "Haus- und Facharzt", "Haus 3"; der Name ist kein gewöhnliches Wort, außer der Zusammenhang
 * steht in derselben Zeile ("Umzug ins Haus Abendrot").
 */
function hausMitNamen(text: string, aus: Kandidat[]) {
  const re = /(?<![\p{L}-])(?:(?:im|ins|vom|zum|aus[ \t]dem|in[ \t]das|in[ \t]dem|ans)[ \t]+|^[ \t]*)Haus[ \t]((?:\p{Lu}[\p{Ll}ß]+(?:-\p{Lu}[\p{Ll}ß]+)*)(?:[ \t]\p{Lu}[\p{Ll}ß]+(?:-\p{Lu}[\p{Ll}ß]+)*){0,2})(?![\p{L}-])/gmu;
  const KONTEXT = /(?:wohn|lebt|leben|umzug|umgezogen|zieht|gezogen|einzug|heim|pflege|bewohner|senior|betreu|aufnahme|aufgenommen|verlegt|verlegung|entlass|unterbring|zurück)/iu;
  for (const m of text.matchAll(re)) {
    const woerter = m[1].split(/[ \t]/);
    // Erstes Wort: Eigenname oder (mit Zusammenhang) ein gewöhnliches Substantiv als Hausname ("Haus Morgenrot")
    const zeileStart = text.lastIndexOf('\n', m.index) + 1;
    const zeileEnde = text.indexOf('\n', m.index + m[0].length);
    const zeile = text.slice(zeileStart, zeileEnde < 0 ? text.length : zeileEnde);
    if (!KONTEXT.test(zeile)) continue;
    if (/^(?:Haus|Nummer|Nr|Arzt|Ärztin|Besuch|Termin|Tür|Eingang|Dach|Garten|Keller|Flur|Hof)$/u.test(woerter[0])) continue;
    const n0 = normal(woerter[0]);
    // Zeitangabe oder Sachwort ist kein Hausname ("ins Haus Montag früh", seit 1.5.2)
    if (ZEITWORT.test(n0) || hatSachEndung(woerter[0])) continue;
    if (W.medizin.has(n0) || W.fach.has(n0) || W.einrichtung.has(n0) || W.wirkstoffe.has(n0) || W.funktion.has(n0)) continue;
    // Weitere Wörter nur als Eigenname oder Ort ("Haus Morgenrot Waldstadt"); kein Satzteil ("Haus Lindenblüte Besuch")
    let anzahl = 1;
    while (anzahl < woerter.length && eigenname(woerter[anzahl])) anzahl++;
    const wert = woerter.slice(0, anzahl).join(' ');
    const start = m.index + m[0].length - m[1].length - 'Haus '.length;
    add(aus, 'EINRICHTUNG', start, start + 'Haus '.length + wert.length, 'einrichtung-haus', 'Haus mit Namen im Wohn- oder Pflegezusammenhang', 64, true);
  }
}

/**
 * Fachrichtung mit Lage und Ort als Praxisname (seit 1.5.0): "Radiologie am Markt Speyer", "Orthopädie im Zentrum Worms".
 * Ganz statt nur des Orts; nur mit Ort am Ende, nicht mit Stockwerk oder Einrichtung dazwischen ("Radiologie im 2. OG",
 * "Neurologie im Klinikum Mannheim" bleibt bei der Einrichtungsregel).
 */
function fachMitOrt(text: string, aus: Kandidat[]) {
  const re = /(?<![\p{L}-])(\p{Lu}[\p{Ll}]+)[ \t](?:am|im|an[ \t]der|zum|zur)[ \t](\p{Lu}[\p{Ll}ß]+)[ \t](\p{Lu}[\p{Ll}ß]+(?:-\p{Lu}[\p{Ll}ß]+)*)(?![\p{L}-])/gu;
  for (const m of text.matchAll(re)) {
    if (!W.fach.has(normal(m[1])) || !/(?:ie|in|ik|kunde|medizin|therapie|praxis)$/.test(normal(m[1]))) continue;
    const mitte = normal(m[2]);
    // "im Zentrum" ist hier die Lage ("Orthopädie im Zentrum Worms"), "im Klinikum" eine Einrichtung
    if ((mitte !== 'zentrum' && (W.einrichtung.has(mitte) || istEinrichtungsKompositum(m[2]))) || W.fach.has(mitte) || /^(?:standort|campus|bereich|haus|gebaeude|erdgeschoss|obergeschoss|untergeschoss|stock|anschluss|rahmen|verlauf|vergleich|wesentlichen|allgemeinen|einzelnen|moment|jahr|monat|januar|februar|maerz|april|mai|juni|juli|august|september|oktober|november|dezember|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)$/.test(mitte)) continue;
    const ort = m[3];
    if (!(W.orte.has(normal(ort)) || W.gemeinden.has(normal(ort)))) continue;
    add(aus, 'EINRICHTUNG', m.index, m.index + m[0].length, 'einrichtung-fach-ort', 'Praxisname aus Fachrichtung, Lage und Ort', 66, true);
  }
}

/** Sportverein (seit 1.5.0): "SV Grünwiesen", "TSV Unterau", "FC Bergheim 08", "VfL Ostfeld 1921", "1. FC Talheim" */
/** Kürzel eines Sportvereins ("TSV", "FC", "SpVgg") */
const VEREIN = '(?:SV|TSV|FC|VfL|VfB|VfR|SC|SG|SpVgg|TuS|TV|TSG|DJK|ESV|BSC|FSV|SSV|TSC|SpG|JSG|ASV|MTV|KSV|PSV|RSV)';

function sportvereine(text: string, aus: Kandidat[]) {
  const re = new RegExp(String.raw`(?<![\p{L}\p{N}.-])((?:1\.[ \t]?)?${VEREIN}[ \t](\p{Lu}[\p{Ll}ß]+(?:-\p{Lu}[\p{Ll}ß]+)*)(?:[ \t](?:\p{Lu}[\p{Ll}ß]+|\d{2}|(?:18|19|20)\d{2}))?)(?![\p{L}\p{N}-])`, 'gu');
  for (const m of text.matchAll(re)) {
    // Abkürzung danach ist kein Vereinsname ("SV Nr. 123", "TV Std.")
    if (!eigenname(m[2]) || m[2].length < 3 || text[m.index + m[1].indexOf(m[2]) + m[2].length] === '.') continue;
    let wert = m[1];
    const letztes = wert.split(/[ \t]/).pop()!;
    if (letztes !== m[2] && /^\p{Lu}/u.test(letztes) && !eigenname(letztes)) wert = wert.slice(0, wert.length - letztes.length - 1);
    add(aus, 'EINRICHTUNG', m.index, m.index + wert.length, 'einrichtung-verein', 'Sportverein mit Namen', 65, true);
  }
}

function stationZimmer(text: string, aus: Kandidat[]) {
  const station = /(?<![\p{L}])(?:station|stat\.)[ \t]*:?[ \t]*((?=[\p{L}\d-]*\d)[\p{L}\d][\p{L}\d-]*(?:[ \t](?:Ost|West|Nord|Süd|Innere|Chirurgie|Neurologie|Kardiologie|Geriatrie|Psychiatrie|Pädiatrie|[A-Z](?![\p{L}])))?(?:[ \t]\([\p{Ll}]+\))?)/giu;
  for (const m of text.matchAll(station)) {
    const s = m.index + m[0].length - m[1].length;
    add(aus, 'STATION', s, s + m[1].length, 'station', 'Stationsbezeichnung', 55);
  }
  // Seit 1.5.0: Kürzel mit Leerzeichen ("Station G 3 B", "Station K 4") und Stationsarten ("Intensivstation K 2",
  // "Wachstation W 1", "IMC 3", "Stroke Unit 2"); Großbuchstaben im Wert, Zahl allein nicht vor einer Einheit ("3 Tage")
  const art = /(?<![\p{L}])(?:(?:[Ss]tation|Stat\.)|(?:Intensiv|Wach|Überwachungs|Normal|Kinder|Privat|Isolier|Aufnahme|Palliativ|Dialyse|Frühgeborenen|Neugeborenen|Wöchnerinnen|Entbindungs|Geriatrie|Psychiatrie|IMC-|ICU-|ITS-)station|IMC|ICU|ITS|Stroke[ -]Unit)[ \t]*:?[ \t]*(\p{Lu}{1,2}[ \t]?\d{1,2}[a-z]?(?:[ \t]\p{Lu}(?![\p{L}\d]))?(?![\p{L}\d])|\d{1,2}[a-z]?(?![\p{L}\d]|[.,:]\d|[ \t]*(?:Tage?n?|Wochen?|Monate?n?|Stunden?|Std\.|h\b|Uhr|mal|x\b|Mal|Jahre?n?|%|Betten|Patient)))/gu;
  for (const m of text.matchAll(art)) {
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

/** `klein`: Ergebnis von istKleinschreibText(text), falls schon bekannt (sonst bei Bedarf berechnet) */
export function findeOrte(text: string, ziffern: Schutz[] = [], klein?: boolean): Kandidat[] {
  const aus: Kandidat[] = [];
  const orte = new Set<string>();
  adressen(text, aus);
  plzOrt(text, aus, orte, ziffern, klein);
  orteSonst(text, aus, orte);
  verfolgeOrte(text, aus, orte);
  einrichtungen(text, aus);
  aus.push(...findeBildung(text));
  stationZimmer(text, aus);
  ortZusatz(text, aus);
  return aus;
}

/**
 * Ort mit Zusatz ganz (seit 1.5.0): "Neustadt an der Aisch", "Bad Hochberg am Main", "Weiler ob der Tauber"; ein Ort, der nur
 * aus "Bad"/"Sankt"/"St." besteht, nimmt den Namen danach mit. Der Zusatz braucht einen großgeschriebenen Namen, der kein
 * gewöhnliches, medizinisches oder Fachwort ist ("am Morgen", "an der Klinik" bleiben).
 */
let zusatzWoerter: Set<string> | null = null;
/** Wörter, die in Gemeindenamen nach "am", "an der", "ob der" … stehen ("Main", "Donau", "Bodensee") */
function zusatzWort(n: string): boolean {
  if (!zusatzWoerter) {
    zusatzWoerter = new Set();
    for (const l of GEMEINDE_INDEX.values()) for (const { woerter } of l) for (let i = 1; i < woerter.length - 1; i++) if (/^(?:am|an|der|ob|im|in|bei|vor|unter)$/.test(woerter[i]) && !/^(?:am|an|der|ob|im|in|bei|vor|unter)$/.test(woerter[i + 1])) zusatzWoerter.add(woerter[i + 1]);
  }
  return zusatzWoerter.has(n);
}

function ortZusatz(text: string, aus: Kandidat[]) {
  const name = (w: string) => /^\p{Lu}/u.test(w) && w.split('-').every((t) => W.orte.has(normal(t)) || W.gemeinden.has(normal(t)) || zusatzWort(normal(t)) || !(W.haeufig.has(normal(t)) || W.medizin.has(normal(t)) || W.fach.has(normal(t)) || W.einrichtung.has(normal(t))));
  for (const k of aus) {
    if (k.typ !== 'ORT') continue;
    let ende = k.ende;
    if (/^(?:Bad|Sankt|St\.)$/.test(text.slice(k.start, ende))) {
      const n = /^[ \t](\p{Lu}[\p{L}]+(?:-\p{Lu}[\p{L}]+)*)(?![\p{L}])/u.exec(text.slice(ende));
      if (!n || !name(n[1])) continue;
      ende += n[0].length;
    }
    const z = /^[ \t](?:an[ \t]der|am|an|ob[ \t]der|im|in[ \t]der|vor[ \t]der|bei|unter[ \t]der)[ \t](\p{Lu}[\p{L}]+(?:-\p{Lu}[\p{L}]+)*)(?![\p{L}])/u.exec(text.slice(ende));
    if (z && name(z[1])) ende += z[0].length;
    k.ende = ende;
  }
}
