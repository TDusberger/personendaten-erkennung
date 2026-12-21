// Beruf und Arbeitgeber – nur im Kontext ("arbeitet als", "ist …", "von Beruf", Klammer nach Namen).
import { W, istKeinName, istKlein, normal, tokens, type Kandidat } from './werkzeuge.ts';

function istBeruf(wort: string): boolean {
  const n = normal(wort).replace(/aerzt/g, 'arzt');
  const formen = [n, n.replace(/innen$/, ''), n.replace(/in$/, ''), n.replace(/in$/, 'e'), n.replace(/e$/, ''), n.replace(/r$/, '')];
  for (const f of formen) {
    if (f.length < 3) continue;
    if (W.berufe.has(f)) return true;
    // Kompositum: "Grundschullehrerin" → "lehrer"
    for (let i = 3; i <= f.length - 5; i++) if (W.berufe.has(f.slice(i)) || W.berufe.has(f.slice(i).replace(/^-/, ''))) return true;
  }
  return false;
}

const KONTEXT = /(?:\bals|von beruf|beruf\s*:?|gelernte[rn]?|ausgebildete[rn]?|ehemalige[rn]?|pensionierte[rn]?|selbstständige[rn]?|selbständige[rn]?|\bist(?:\s+eine?)?|\bsind|\bwar(?:\s+eine?)?|jährige[rn]?|azubi|auszubildende[rn]?|ausbildung\s+zu[mr]|studiert|beruflich|tätig\s+als|arbeitet\s+als)\s+$/iu;
const KLAMMER_NACH_NAME = /\p{L}[\p{L}'’-]+\s\($/u;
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
    if (!istBeruf(t.text)) continue;
    const davor = text.slice(Math.max(0, t.start - 40), t.start);
    const klammer = KLAMMER_NACH_NAME.test(davor);
    if (!KONTEXT.test(davor) && !klammer) continue;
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
    const s = m.index + m[0].length - m[1].length;
    aus.push({ typ: 'ARBEITGEBER', start: s, ende: s + m[1].trimEnd().length, regel: 'arbeitgeber-etikett', begruendung: 'Wert nach „Arbeitgeber:“', prio: 67, wortbasiert: true });
  }
  return aus;
}
