// Schulen, Hochschulen, Akademien, Institute mit Eigennamen ("Philipps-Universität (Marburg)", "Elisabethschule",
// "Institut Rosenhain"). Ohne Eigennamen bleiben sie stehen ("Institut für Pathologie", "Rückenschule", "an der Universität").
import { liste, menge } from '../woerterbuecher/hilfen.ts';
import { W, bekanntesSachwort, istKuerzel, normal, siehtWieSachwortAus, tokens, type Kandidat } from './werkzeuge.ts';

const ART = '(?:Universität|(?:Fach|Berufs|Volks|Musik|Pädagogische |Technische )?[Hh]ochschule|(?:Pro|Wirtschafts|Sport|Berufs)?[Gg]ymnasium|(?:Fach|Berufs|Real|Gesamt|Grund|Haupt|Mittel|Ober|Sekundar|Gemeinschafts|Förder|Musik|Fahr|Sprach|Handels|Krankenpflege|Pflege|Berufsfach|Abend|Waldorf)?[Ss]chule|(?:Berufs|Abend|Studien)?[Kk]olleg|Akademie|Institut|Seminar)';
/** Art allein, ohne Namen; auch "Röntgeninstitut", "Forschungsinstitut" */
const GANZ = new RegExp(`^(?:${ART}|\\p{Lu}\\p{L}{3,}institut)$`, 'u');
const MIT_STRICH = new RegExp(`^(.+)-${ART}$`, 'u');
const IN_EINEM = /^(\p{L}{4,}?)(?:s|n|en)?(?:universität|hochschule|gymnasium|realschule|gesamtschule|grundschule|berufsschule|schule|kolleg|akademie|institut)$/u;

/** Titel vor dem Namen: "Institut Prof. Dr. med. Rosenhain" */
const TITEL = '(?:(?:Prof|Dr|Priv\\.-Doz|med|rer|nat|phil|dent|habil|h\\. ?c)\\. ?|PD |Dipl\\.-\\p{L}+\\.? )+';
const VOR_NAME = new RegExp(`^ (?:(?:zu|am|an der|im|St\\.|Sankt) |${TITEL}(?:\\p{Lu}\\. ?)*(?:(?:von|van|de|zu)(?: der| dem| den)? )?)+(?=\\p{Lu})`, 'u');
/** Was hinter dem Namen noch zur Einrichtung gehört: weitere Inhaber, Rechtsform, "MVZ", "Praxisgemeinschaft" */
const ZUSATZ = new RegExp(
  `^(?: ?(?:&|und|u\\.) ?(?:Kolleg(?:en|innen)|Partner(?:innen)?)| ?& ?(?!Herrn? |Frau )(?:${TITEL})?\\p{Lu}[\\p{L}-]+` +
    '| (?:g?GmbH|UG(?: \\(haftungsbeschränkt\\))?|AG|KG|OHG|GbR|SE|eG|e\\. ?V\\.|PartG(?: ?mbB)?|MVZ|Praxisgemeinschaft|Gemeinschaftspraxis|Berufsausübungsgemeinschaft)(?: ?& ?Co\\.?(?: KG)?)?)(?![\\p{L}])',
  'u',
);

/** Behörden des Bundes, die in Befunden als Quelle stehen: keine Angabe zur Person */
const BEHOERDEN = /^(?:Robert-Koch|Paul-Ehrlich|Friedrich-Loeffler)-Institut$/;
/** Namensgeber vieler Schulen, die nicht (oder nur als Fachwort) in den Namenslisten stehen */
const PATEN = menge(liste(`
Goethe Schiller Lessing Humboldt Einstein Kant Hölderlin Hegel Heine Mörike Uhland Herder Kepler Kopernikus Leibniz
Gauß Röntgen Planck Bunsen Liebig Siemens Diesel Daimler Benz Stauffenberg Scholl Stresemann Ebert Heuss Adenauer
Brandt Bonhoeffer Melanchthon Luther Pestalozzi Montessori Fröbel Dürer Cranach Bach Mozart Beethoven Schumann
Brahms Droste Fontane Storm Kästner Lindgren Gutenberg Barbarossa Karls Hildegard Albertus Marien Marie Ursulinen
Maristen Josefs Bonifatius Martinus Nikolaus Elisabethen Georgs Philipps Ruprecht Justus Julius Maximilians Wilhelms
`));

const gewoehnlich = (n: string) => W.haeufig.has(n) || W.allgemein.has(n) || W.englisch.has(n) || W.fachwoerter.has(n);
const inListe = (n: string) => W.vornamen.has(n) || W.nachnamen.has(n);
const istOrt = (n: string) => W.orte.has(n) || W.gemeinden.has(n) || W.gemeindenMehrdeutig.has(n);

/** Eigenname als eigenes Wort neben "Institut", "Universität" …: Name, Ort oder unbekanntes Wort */
function eigenname(w: string): boolean {
  const n = normal(w);
  if (!/^\p{Lu}/u.test(w) || w.length < 3) return false;
  if (PATEN.has(n) || W.orte.has(n)) return true;
  // Beugungsformen gewöhnlicher Wörter ("Schule Probleme")
  if ([/e$/, /en$/, /n$/, /s$/, /er$/].some((e) => e.test(n) && W.haeufig.has(n.replace(e, ''))) && !inListe(n)) return false;
  if (W.funktion.has(n) || W.fach.has(n) || W.medizin.has(n) || W.einrichtung.has(n) || W.haeufig.has(n)) return false;
  if (inListe(n) || istOrt(n)) return !W.allgemein.has(n) || W.nachnamen.has(n);
  return !istKuerzel(w) && !gewoehnlich(n) && !siehtWieSachwortAus(w) && !bekanntesSachwort(w);
}

/** Name und Art in einem Wort: "Goethe-Gymnasium" → "Goethe" + "-Gymnasium", "Elisabethschule" → "Elisabeth" + "schule" */
export function bildungsName(w: string): { name: string; art: string } | null {
  if (!/^\p{Lu}/u.test(w) || BEHOERDEN.test(w)) return null;
  const strich = MIT_STRICH.exec(w);
  // "MRT-Institut", "Online-Akademie" haben keinen Eigennamen
  if (strich) return strich[1].split('-').some(eigenname) ? { name: strich[1], art: w.slice(strich[1].length) } : null;
  if (GANZ.test(w) || W.haeufig.has(normal(w))) return null;
  // Zusammengeschrieben muss der erste Teil selbst ein Name sein, nicht bloß unbekannt
  const m = IN_EINEM.exec(w);
  const n = m && normal(m[1]);
  return n && (PATEN.has(n) || (inListe(n) && !gewoehnlich(n) && !W.nachnamenMehrdeutig.has(n) && !W.berufe.has(n) && !W.medizin.has(n))) ? { name: m[1], art: w.slice(m[1].length) } : null;
}

export function findeBildung(text: string): Kandidat[] {
  const aus: Kandidat[] = [];
  const t = tokens(text);
  for (let i = 0; i < t.length; i++) {
    const w = t[i];
    if (!/^\p{Lu}/u.test(w.text) || BEHOERDEN.test(w.text)) continue;
    let eigen = bildungsName(w.text) !== null;
    if (!eigen && !GANZ.test(w.text) && !MIT_STRICH.test(w.text)) continue;
    let start = w.start;
    let ende = w.ende;
    let j = i + 1;
    const naechstes = (luecke = ' ') => (t[j] && text.slice(ende, t[j].start) === luecke ? t[j] : undefined);
    // "Hochschule für Technik Rosenhain", "Akademie für Pflege …": Fachgebiet überspringen, danach braucht es einen Eigennamen.
    // "Institut für Pathologie" bleibt immer stehen.
    if (/^für$/.test(naechstes()?.text ?? '') && !/[Ii]nstitut$/.test(w.text)) {
      let k = j + 1;
      while (t[k] && k < j + 7 && /^[ ,]{1,2}$/.test(text.slice(t[k - 1].ende, t[k].start)) && (/^(?:und|der|die|das|den|dem|in)$/.test(t[k].text) || (/^\p{Lu}/u.test(t[k].text) && !eigenname(t[k].text)) || /^\p{Ll}+e[nrs]?$/u.test(t[k].text))) k++;
      if (t[k] && text.slice(t[k - 1].ende, t[k].start) === ' ' && eigenname(t[k].text)) {
        ende = t[k].ende;
        j = k + 1;
        eigen = true;
      }
    } else if (!/^für$/.test(naechstes()?.text ?? '')) {
      // Verbindung und Titel vor dem Namen: "Universität zu Köln", "Institut Dr. Rosenhain"
      const verbindung = VOR_NAME.exec(text.slice(ende));
      if (verbindung) {
        const k = t.findIndex((x) => x.start === w.ende + verbindung[0].length);
        // Nach einem Titel folgt immer ein Name, auch wenn er ein gewöhnliches Wort ist ("Institut Dr. Koch")
        if (k > 0 && (eigenname(t[k].text) || (/(?:Dr|Prof|med|PD|Dipl)/.test(verbindung[0]) && t[k].text.length > 1))) {
          ende = t[k].ende;
          j = k + 1;
          eigen = true;
        }
      }
      for (let k = 0; k < 3; k++) {
        const x = naechstes();
        // Nachname hinter einem Vornamen auch als gewöhnliches Wort ("Institut Dr. Anna Koch")
        if (!x || !(eigenname(x.text) || (/^\p{Lu}/u.test(x.text) && W.vornamen.has(normal(t[j - 1].text)) && W.nachnamen.has(normal(x.text))))) break;
        ende = x.ende;
        j++;
        eigen = true;
      }
    }
    // Ort in Klammern: "Philipps-Universität (Marburg)"
    const klammer = /^ ?\((\p{Lu}[\p{L}-]+(?: [\p{L}-]+){0,2})\)/u.exec(text.slice(ende));
    if (klammer && eigenname(klammer[1].split(' ')[0])) {
      ende += klammer[0].length;
      eigen = true;
    }
    if (!eigen) continue;
    for (let z = ZUSATZ.exec(text.slice(ende)); z; z = ZUSATZ.exec(text.slice(ende))) ende += z[0].length;
    const art = /(?<!\p{L})(?:Technische|Freie|Katholische|Evangelische|Pädagogische|Medizinische|\p{Lu}\p{L}+ische[snrm]?) $/u.exec(text.slice(Math.max(0, start - 32), start));
    if (art) start -= art[0].length;
    // Namen vor dem Wort gehören dazu: "Eberhard Karls Universität", "Justus Liebig-Universität"
    for (let k = i - 1; k >= 0 && k >= i - 3 && text.slice(t[k].ende, start) === ' ' && (PATEN.has(normal(t[k].text)) || (inListe(normal(t[k].text)) && !W.allgemein.has(normal(t[k].text)))) && /^\p{Lu}/u.test(t[k].text); k--) start = t[k].start;
    aus.push({ typ: 'EINRICHTUNG', start, ende, regel: 'einrichtung-bildung', begruendung: 'Schule, Hochschule oder Institut mit Eigenname', prio: 66 });
    while (i + 1 < t.length && t[i + 1].start < ende) i++;
  }
  return aus;
}
