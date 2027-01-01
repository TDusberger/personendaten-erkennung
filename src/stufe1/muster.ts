// Muster für Kennnummern, Kontaktdaten, Zugangsdaten und technische Kennungen.
import type { ErsetzTyp } from '../typen.ts';
import {
  istGueltigeIban,
  istGueltigeKvnr,
  istGueltigeRvnr,
  istGueltigeSteuerId,
  istGueltigNachLuhn,
  kompakt,
} from '../pruefsummen.ts';
import { KRANKENKASSEN, KRANKENKASSEN_KURZ } from '../woerterbuecher/krankenkassen.ts';
import { MENGE_DANACH, W, esc, istKeinWert, istWortzeichen, normal, type Kandidat } from './werkzeuge.ts';
import { findeTabellenfelder, istEtikett } from './tabelle.ts';
import { Raster } from './bereiche.ts';

type Ausgabe = Kandidat[];

function k(
  typ: ErsetzTyp,
  start: number,
  ende: number,
  regel: string,
  begruendung: string,
  prio: number,
): Kandidat {
  return { typ, start, ende, regel, begruendung, prio };
}

/** Kontextfenster vor einer Position (gleiche Zeile oder Vorzeile), klein geschrieben. */
function davor(text: string, pos: number, laenge = 40): string {
  return text.slice(Math.max(0, pos - laenge), pos).toLowerCase();
}

// ---------------------------------------------------------------- Prüfsummen

function iban(text: string, aus: Ausgabe) {
  // Ohne Etikett: Großbuchstaben, Gruppen mit Leerzeichen, geschütztem Leerzeichen oder Bindestrich.
  // Nach "IBAN": auch klein geschrieben und mit Leerzeichen zwischen Land und Prüfziffer ("DE 89 3704 …").
  const ohne = /(?<![\p{L}\p{N}])([A-Z]{2}\d{2}(?:[ \u00A0-]?[A-Z0-9]){11,30})(?![\p{L}\p{N}])/gu;
  const mit = /(?<![\p{L}])iban[ \t]*[:.]?[ \t]*([A-Za-z]{2}[ \u00A0]?\d{2}(?:[ \u00A0-]?[A-Za-z0-9]){11,30})(?![\p{L}\p{N}])/giu;
  const treffer = [...text.matchAll(ohne)].map((x) => ({ index: x.index, wert: x[1] }));
  for (const x of text.matchAll(mit)) {
    const index = x.index + x[0].length - x[1].length;
    if (!treffer.some((t) => t.index === index)) treffer.push({ index, wert: x[1] });
  }
  for (const m of treffer) {
    // Kürzen, bis eine gültige IBAN entsteht (Leerzeichen-Gruppen am Ende können Folgetext sein)
    let wert = m.wert;
    while (wert.length >= 15) {
      if (istGueltigeIban(wert.toUpperCase().replace(/[\u00A0-]/g, ' '))) {
        aus.push(k('IBAN', m.index, m.index + wert.length, 'iban-pruefsumme', 'IBAN mit gültiger Prüfsumme (Mod 97)', 100));
        break;
      }
      const kontext = /iban/.test(davor(text, m.index, 15));
      const k0 = kompakt(wert).replace(/\u00A0/g, '').toUpperCase();
      if (kontext && k0.length >= 15 && k0.length <= 34 && /^[A-Z]{2}\d{2}\d/.test(k0)) {
        aus.push(k('IBAN', m.index, m.index + wert.length, 'iban-kontext', 'IBAN-Format nach „IBAN“ (Prüfsumme ungültig – Tippfehler?)', 95));
        break;
      }
      wert = wert.replace(/[ \u00A0-]?[A-Za-z0-9]$/, '');
    }
  }
}

function kvnr(text: string, aus: Ausgabe) {
  const re = /(?<![\p{L}\p{N}])([A-Za-z])[ ]?(\d{3})[ ]?(\d{3})[ ]?(\d{3})(?![\p{L}\p{N}])/gu;
  for (const m of text.matchAll(re)) {
    const wert = m[0];
    const kontext = /(kvnr|versicher|vers\.|kk\b|kasse|kv-nr)/.test(davor(text, m.index, 40));
    if (istGueltigeKvnr(wert)) {
      aus.push(k('KVNR', m.index, m.index + wert.length, 'kvnr-pruefsumme', 'Krankenversichertennummer mit gültiger Prüfziffer', 100));
    } else if (kontext) {
      aus.push(k('KVNR', m.index, m.index + wert.length, 'kvnr-kontext', 'KVNR-Format nach Versicherungs-Kontext', 92));
    }
  }
}

function kreditkarte(text: string, aus: Ausgabe) {
  const re = /(?<![\p{N}+])(\d{4}[ -]?\d{4}[ -]?\d{4}[ -]?\d{1,7}|\d{4}[ -]?\d{6}[ -]?\d{5})(?![\p{N}])/gu;
  for (const m of text.matchAll(re)) {
    const nr = kompakt(m[1]);
    if (nr.length < 13 || nr.length > 19 || !istGueltigNachLuhn(nr)) continue;
    const iin = /^(4|5[1-5]|2[2-7]|3[47]|6011|65|35|62)/.test(nr);
    const kontext = /(karte|card|visa|master|amex|kredit)/.test(davor(text, m.index, 50));
    if ((iin && (nr.length === 15 || nr.length === 16)) || kontext) {
      aus.push(k('KREDITKARTE', m.index, m.index + m[1].length, 'kreditkarte-luhn', 'Kartennummer mit gültiger Luhn-Prüfziffer', 100));
    }
  }
}

function rvnr(text: string, aus: Ausgabe) {
  const re = /(?<![\p{L}\p{N}])(\d{2})[ ]?(\d{6})[ ]?([A-Za-z])[ ]?(\d{3})(?![\p{L}\p{N}])/gu;
  for (const m of text.matchAll(re)) {
    const kontext = /(rv|renten|sozialversicherung|sv-nr|versicherungsn)/.test(davor(text, m.index, 40));
    if (istGueltigeRvnr(m[0])) {
      aus.push(k('RVNR', m.index, m.index + m[0].length, 'rvnr-pruefsumme', 'Rentenversicherungsnummer mit gültiger Prüfziffer (enthält Geburtsdatum)', 100));
    } else if (kontext) {
      aus.push(k('RVNR', m.index, m.index + m[0].length, 'rvnr-kontext', 'RVNR-Format nach Rentenversicherungs-Kontext', 92));
    }
  }
}

function steuerId(text: string, aus: Ausgabe) {
  const re = /(?<![\p{L}\p{N}])([1-9]\d[ ]?\d{3}[ ]?\d{3}[ ]?\d{3})(?![\p{L}\p{N}])/gu;
  for (const m of text.matchAll(re)) {
    const kontext = /(steuer|idnr|identifikationsn|tin\b|st-id|stid)/.test(davor(text, m.index, 50));
    if (kontext && istGueltigeSteuerId(m[1])) {
      aus.push(k('STEUER_ID', m.index, m.index + m[1].length, 'steuer-id-pruefsumme', 'Steuerliche Identifikationsnummer mit gültiger Prüfziffer', 100));
    } else if (kontext && /(steuer-?id|idnr)\W{0,4}$/.test(davor(text, m.index, 20))) {
      aus.push(k('STEUER_ID', m.index, m.index + m[1].length, 'steuer-id-kontext', 'Elfstellige Nummer nach „Steuer-ID“', 92));
    }
  }
}

// ---------------------------------------------------------------- Kontakt

function email(text: string, aus: Ausgabe) {
  const re = /(?<![\w.+-])[\w.+-]+@[\w-]+(?:\.[\w-]+)*\.[A-Za-z]{2,}(?![\w-])/g;
  for (const m of text.matchAll(re)) {
    aus.push(k('EMAIL', m.index, m.index + m[0].length, 'email', 'E-Mail-Adresse', 100));
  }
  // Verschleiert: "name(at)example.org", "name [at] example [dot] org", "name at example dot org", "name (ät) …"
  const at = String.raw`(?:[ \t]*[(\[{][ \t]*(?:at|ät|@)[ \t]*[)\]}][ \t]*|[ \t]+(?:at|AT)[ \t]+)`;
  const dot = String.raw`(?:[ \t]*[(\[{][ \t]*(?:dot|punkt|\.)[ \t]*[)\]}][ \t]*|[ \t]+(?:dot|DOT|punkt|Punkt)[ \t]+|\.)`;
  const versteckt = new RegExp(String.raw`(?<![\w.+-])[\w+-]+(?:\.[\w+-]+)*${at}[A-Za-z0-9-]+(?:${dot}[A-Za-z0-9-]+)*${dot}[A-Za-z]{2,6}(?![\w-])`, 'g');
  for (const m of text.matchAll(versteckt)) {
    // "at" ohne Klammern ("NullPointerException at VitalMapper.map"): nur mit gängiger Endung und kleingeschriebener Domain
    if (!/[(\[{]/.test(m[0]) && !/[ \t](?:at|AT)[ \t]+[a-z0-9-]+(?:(?:\.|[ \t]+(?:dot|DOT|punkt|Punkt)[ \t]+)[a-z0-9-]+)*(?:\.|[ \t]+(?:dot|DOT|punkt|Punkt)[ \t]+)(?:de|com|org|net|eu|at|ch|info|io|biz|nl|fr|it|es|uk|us|online|email|mail|me)$/.test(m[0])) continue;
    aus.push(k('EMAIL', m.index, m.index + m[0].length, 'email-verschleiert', 'E-Mail-Adresse mit (at)/(dot)', 99));
  }
}

// ---------------------------------------------------------------- Profile in sozialen Netzen

/** Plattformen, deren Adressen auf eine Person zeigen: Pfad bis zur Kennung (ohne Kennung). */
const PROFIL_PFAD = String.raw`(?:linkedin\.com/(?:in|pub)|xing\.com/(?:profile|profil)|instagram\.com|facebook\.com|fb\.com|(?:x|twitter)\.com|github\.com|gitlab\.com|tiktok\.com/@?|youtube\.com/(?:@|c/|user/|channel/)|threads\.net/@?|bsky\.app/profile|t\.me|snapchat\.com/add|pinterest\.\w+|reddit\.com/u(?:ser)?)`;
/** Plattformname in der Nähe einer @-Kennung */
const PLATTFORM = /(?:instagram|insta|twitter|tiktok|mastodon|threads|telegram|github|gitlab|linkedin|facebook|youtube|bluesky|snapchat|pinterest|reddit|twitch|discord|signal|(?:^|[\s(])(?:auf|bei|via|unter)[ \t]+x(?![\p{L}]))/iu;

function profile(text: string, aus: Ausgabe) {
  const url = new RegExp(String.raw`(?<![\w.-])(?:https?://)?(?:www\.|m\.|de\.)?${PROFIL_PFAD}/([A-Za-z0-9_.%-]{2,60})`, 'giu');
  for (const m of text.matchAll(url)) {
    const kennung = m[1].replace(/[.-]+$/, '');
    // Seiten ohne Personenbezug ("instagram.com/p/…" ist ein Beitrag, "/explore", "/login")
    if (/^(?:p|reel|reels|explore|login|signup|share|sharer|groups|events|pages|hashtag|search|watch|about|help|settings|features|topics|orgs|marketplace|policies|legal)$/i.test(kennung)) continue;
    const s = m.index + m[0].length - m[1].length;
    aus.push(k('BENUTZERNAME', s, s + kennung.length, 'profil-adresse', 'Kennung in der Adresse eines Profils (soziales Netz)', 97));
  }
  // @kennung nur mit Plattformname in der Nähe; nicht Teil einer E-Mail-Adresse, nicht "@ 5 mg"
  for (const m of text.matchAll(/(?<![\w.@+-])@([A-Za-z0-9_](?:[A-Za-z0-9_.]{0,28}[A-Za-z0-9_])?)(?![\w@-]|\.[A-Za-z]{2,}\b)/g)) {
    const umfeld = text.slice(Math.max(0, m.index - 60), m.index) + ' ' + text.slice(m.index + m[0].length, m.index + m[0].length + 40);
    if (!PLATTFORM.test(umfeld.split(/\n\s*\n/).join(' '))) continue;
    if (/^\d+$/.test(m[1])) continue;
    aus.push(k('BENUTZERNAME', m.index + 1, m.index + m[0].length, 'profil-kennung', 'Kennung mit „@“ und Plattformname in der Nähe', 96));
  }
}

const TEL_LABEL =
  /(?:tel(?:efon)?\.?(?:-?nr\.?)?|fon|phone|fax|telefax|mobil(?:nr\.?|nummer)?|handy(?:nr\.?)?|rufnummer|durchwahl|durchw\.|dw\.?|app\.|apparat|nebenstelle|kontakt|erreichbar(?: unter)?|nummer|rückruf(?: unter)?|notruf)(?![\p{L}])/giu;


function ziffern(s: string): number {
  return (s.match(/\d/g) ?? []).length;
}

function telefon(text: string, aus: Ausgabe) {
  // 1) Mit Kennzeichnung: "Tel. …", "Durchwahl -4418", "kontakt mutter: … 0 62 02 / 92 77 14"
  for (const m of text.matchAll(TEL_LABEL)) {
    if (istWortzeichen(text[m.index - 1])) continue;
    const ab = m.index + m[0].length;
    const rest = text.slice(ab, ab + 70);
    // Lücke ohne Ziffern und ohne Zeilenumbruch, dann Rufnummer
    const t = /^([^\d\n+]{0,45}?)([+(]?\d[\d ()/.–-]{1,24}\d|-\d{2,6}\b|\d{2}(?!\d))/u.exec(rest);
    if (!t) continue;
    let wert = t[2].replace(/[ ./–-]+$/, '');
    const start = ab + t[1].length;
    // Nicht über ein Datum oder eine Uhrzeit laufen
    if (/^\d{1,2}\.\d{1,2}\./.test(wert) || /^\d{1,2}:\d{2}/.test(wert)) continue;
    const z = ziffern(wert);
    // Durchwahl allein ("App. 2231", "DW 2231", "Apparat -2231", seit 1.5.0): 2–6 Ziffern direkt nach dem Etikett
    const danach = rest.slice(t[1].length + t[2].length);
    let kurz = /^(?:durchw|dw|app|nebenstelle)/i.test(m[0]) && /^[ \t]*[:.]?[ \t]*$/.test(t[1]) && /^-?\d{2,6}$/.test(wert)
      && !MENGE_DANACH.test(danach) && !/^[.,:]\d/.test(danach);
    // "App."/"Apparat" (auch Applikation, Gerät; seit 1.5.2): nur mit Telefonzusammenhang davor ("Tel.", "erreichbar",
    // "unter", "Durchwahl", Klammer nach einem Namen) oder mit der Zahl am Satz- oder Zeilenende; "die Apparat 3000" nie
    if (kurz && /^app/i.test(m[0])) {
      const vor = text.slice(Math.max(0, m.index - 40), m.index);
      const artikel = /(?:^|[^\p{L}])(?:der|die|das|den|dem|des|ein|eine|einen|einem|einer)[ \t]+$/iu.test(vor);
      const telefonVor = /(?:tel(?:efon)?\.?|fon|erreichbar|unter|durchwahl|rufnummer|\p{Lu}\p{Ll}+[ \t]*\()[^\n]{0,25}$/iu.test(vor);
      const amEnde = /^[ \t]*(?:[.;,)][ \t]*)?(?:\r?\n|$)|^[ \t]*\)|^[ \t]*[.!?](?:[ \t]|$)/.test(danach);
      // Telefonwort direkt danach ("bitte App. 4417 anrufen", "App. 4417 erreichbar")
      const telefonNach = /^[ \t]+(?:anrufen|anruf|anrufbar|erreichbar|zurückrufen|rückruf|melden|wählen)(?![\p{L}])/iu.test(danach);
      if (artikel || (!telefonVor && !amEnde && !telefonNach)) kurz = false;
    }
    const durchwahl = /^-\d/.test(wert) || kurz;
    if (!durchwahl && (z < 5 || z > 16)) continue;
    // Abschließende Klammer ohne öffnende entfernen
    if (wert.endsWith(')') && !wert.includes('(')) wert = wert.slice(0, -1);
    aus.push(k('TELEFON', start, start + wert.length, 'telefon-kontext', `Rufnummer nach „${m[0]}“`, 90));
  }
  // 2) International: +49 / 0049
  const intl = /(?<![\w+])(?:\+|00)(?:49|43|41|33|39|48|90|31|32)[\s-]?(?:\(0\)\s?)?\d{1,5}(?:[\s/-]?\d{1,8}){1,4}(?!\d)/g;
  for (const m of text.matchAll(intl)) {
    if (ziffern(m[0]) < 8) continue;
    aus.push(k('TELEFON', m.index, m.index + m[0].length, 'telefon-international', 'Rufnummer im internationalen Format', 90));
  }
  // 3) National mit Trennzeichen: 0621 4410-2210, 06201/873345, 0176 55418832, 06201 50 48 30
  const nat = /(?<![\w.,/:+-])0\d{2,5}(?:\s?\/\s?|\s|-)\d{2,8}(?:[\s-]\d{1,6}){0,3}(?![\w,]|\.\d)/g;
  for (const m of text.matchAll(nat)) {
    const z = ziffern(m[0]);
    if (z < 7 || z > 14) continue;
    aus.push(k('TELEFON', m.index, m.index + m[0].length, 'telefon-national', 'Rufnummer im deutschen Format (Vorwahl + Nummer)', 88));
  }
}

// ---------------------------------------------------------------- Zugangsdaten

const FUELLWORTE = '(?:\\s|>|:|=)*(?:(?:war|ist|lautet|lautete|wäre|neu|alt|lautet:)(?:\\s|>)+){0,2}';
/** Klammereinschub zwischen Etikett und Wert ("Kennwort (vom Support bestätigt): …", seit 1.5.1) */
const EINSCHUB = '(?:[ \\t]*\\([^()\\n]{1,60}\\))?';

function zugangsdaten(text: string, aus: Ausgabe) {
  // Passwörter
  const pw = new RegExp(
    `(?<![\\p{L}])(passwort|kennwort|password|passwd|pwd|pw|pass|passphrase|initialpasswort|einmalpasswort|pin|zugangscode)(?![\\p{L}])(${EINSCHUB}(?:\\s*[:=]\\s*|${FUELLWORTE}))(?!\\()([^\\s,;]{4,64})`,
    'giu',
  );
  for (const m of text.matchAll(pw)) {
    let wert = m[3].replace(/[.,;)]+$/, '');
    const mitZeichen = /[:=]/.test(m[2].replace(/\([^)]*\)/, ''));
    // Ohne Doppelpunkt oder "=" nur mit Ziffer oder Sonderzeichen: "Passwort ändern", "Passwort lässt sich …" (seit 1.5.4
    // auch mit Umlaut; vorher zählte "ä" als Sonderzeichen). Satzzeichen am Ende zählen nicht ("Passwort erforderlich!",
    // "Passwort vergessen?", seit 1.6.1)
    const zeichen = /[^\p{L}]/u.test(wert.replace(/[!?.…]+$/u, ''));
    // Nach "ist"/"lautet" ein einzelnes großgeschriebenes Wort, das den Satz nicht fortsetzt ("Das Passwort ist Nordlicht",
    // seit 1.6.1): unsicher – es kann auch ein gewöhnliches Wort sein
    const nachVerb = !mitZeichen && /(?:^|[\s>])(?:ist|lautet|lautete|war)[\s>]+$/iu.test(m[2]);
    const einWort = nachVerb && !zeichen && /^\p{Lu}\p{Ll}/u.test(wert) && !/^[ \t]+\p{L}/u.test(text.slice(m.index + m[0].length - m[3].length + wert.length));
    if (!mitZeichen && !zeichen && !einWort) continue;
    // Ohne Zeichen muss ein Leerraum folgen: "kennwort.txt" ist ein Dateiname (seit 1.5.4)
    if (!mitZeichen && !/\s/.test(m[2])) continue;
    // Auch nach Doppelpunkt kein Passwort: ein Wort, das ein Satz fortsetzt ("Passwort: mindestens acht Zeichen", seit 1.5.4)
    if (gewoehnlichesWort(wert) && /^[ \t]+\p{L}/u.test(text.slice(m.index + m[0].length - m[3].length + wert.length))) continue;
    if (W.funktion.has(normal(wert)) || W.allgemein.has(normal(wert))) continue;
    if (wert.length < 4) continue;
    const start = m.index + m[1].length + m[2].length;
    if (einWort) wert = wert.replace(/[!?.…]+$/u, '');
    const fund = k('PASSWORT', start, start + wert.length, 'passwort-kontext', `Wert nach „${m[1]}“`, 100);
    aus.push(einWort ? { ...fund, stufe: 'passwort-kontext:unbestaetigt', begruendung: `Ein Wort nach „${m[1]} ${m[2].trim()}“ – vielleicht ein Passwort` } : fund);
  }
  // Benutzernamen
  const user = /(?<![\p{L}])(benutzername|benutzerkennung|benutzer|username|user|login|kennung|account|anmeldename)((?:[ \t]*\([^()\n]{1,60}\))?(?:\s*[:=]\s*|\s+))(?!\()([\w.@-]{3,40})/giu;
  for (const m of text.matchAll(user)) {
    const mitZeichen = /[:=]/.test(m[2].replace(/\([^)]*\)/, ''));
    const wert = m[3].replace(/[.-]+$/, '');
    if (!mitZeichen && /^(login|kennung|account)$/i.test(m[1])) continue;
    if (!mitZeichen && !/^[a-z0-9._-]+$/.test(wert)) continue; // ohne Doppelpunkt nur typische Kennungen
    if (W.funktion.has(normal(wert)) || W.allgemein.has(normal(wert))) continue;
    // Kein Wert und gewöhnliche Wörter sind keine Kennung ("Benutzer: unbekannt", "Benutzername: siehe Vertrag", seit 1.5.4)
    if (istKeinWert(wert) || gewoehnlichesWort(wert)) continue;
    if (/^\d{1,2}\.\d/.test(wert)) continue;
    const start = m.index + m[1].length + m[2].length;
    aus.push(k('BENUTZERNAME', start, start + wert.length, 'benutzer-kontext', `Kennung nach „${m[1]}“`, 99));
  }
  // Schlüssel / Token mit Kennzeichnung
  const key =
    /(?<![\p{L}])(api[- ]?key|api[- ]?schlüssel|schlüssel|secret|client[- ]?secret|token|bearer|session(?:[- ]?id)?|sid|access[- ]?token|refresh[- ]?token)(\s*[:=]\s*|\s+)([A-Za-z0-9._~+/=-]{12,})/giu;
  for (const m of text.matchAll(key)) {
    const wert = m[3].replace(/[.]+$/, '');
    if (!/\d/.test(wert) || !/[A-Za-z]/.test(wert)) continue;
    const start = m.index + m[1].length + m[2].length;
    aus.push(k('SCHLUESSEL', start, start + wert.length, 'schluessel-kontext', `Wert nach „${m[1]}“`, 100));
  }
  // Typische Schlüsselformate ohne Kennzeichnung
  const formate: [RegExp, string][] = [
    [/\beyJ[\w-]{5,}\.[\w-]{5,}\.[\w-]{5,}/g, 'JSON Web Token'],
    [/\b(?:sk|pk|rk)[-_](?:live|test)[-_][\w-]{10,}/g, 'API-Schlüssel (sk/pk-Format)'],
    [/\bsk-[\w-]{20,}/g, 'API-Schlüssel (sk-Format)'],
    [/\bgh[pousr]_\w{30,}/g, 'GitHub-Token'],
    [/\bgithub_pat_\w{20,}/g, 'GitHub-Token'],
    [/\bxox[abpr]-[\w-]{10,}/g, 'Slack-Token'],
    [/\bAKIA[0-9A-Z]{16}\b/g, 'AWS-Zugangsschlüssel'],
    [/\bAIza[\w-]{30,}/g, 'Google-API-Schlüssel'],
    [/\b[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}\b/g, 'UUID (Sitzungs-/Gerätekennung)'],
    [/(?<![\w/+=-])(?=[A-Za-z0-9+/_=-]*\d)(?=[A-Za-z0-9+/_=-]*[A-Za-z])[A-Za-z0-9+/_=-]{32,}(?![\w/+=-])/g, 'Lange Zeichenfolge mit hoher Entropie'],
  ];
  for (const [re, name] of formate) {
    for (const m of text.matchAll(re)) {
      // URL-/Dateipfade ("/api/v2/patienten/…") sind keine Schlüssel; enthaltene Nummern erkennen die Nummernregeln
      if (name.startsWith('Lange') && (m[0].match(/(?:^|\/)[a-z][a-z_-]{2,}(?=\/|$)/g)?.length ?? 0) >= 2) continue;
      aus.push(k('SCHLUESSEL', m.index, m.index + m[0].length, 'schluessel-format', name, 98));
    }
  }
}

// ---------------------------------------------------------------- Technik

function ipAdressen(text: string, aus: Ausgabe) {
  const okt = '(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)';
  const v4 = new RegExp(`(?<![\\d.])${okt}\\.${okt}\\.${okt}\\.${okt}(?![\\d]|\\.\\d)`, 'g');
  for (const m of text.matchAll(v4)) {
    // Versionsnummer statt Adresse ("Version 1.2.3.4", "v1.2.3.4", "Build 10.0.19045.1", "Firmware 2.1.0.3")
    if (/(?:version|vers\.|ver\.|build|release|firmware|software|update|patch|revision|rev\.?|stand|update auf|v)[ \t:]*$/i.test(text.slice(Math.max(0, m.index - 20), m.index))) continue;
    aus.push(k('IP_ADRESSE', m.index, m.index + m[0].length, 'ipv4', 'IPv4-Adresse', 100));
  }
  const v6 = /(?<![\w:])(?:[0-9a-fA-F]{1,4}:){2,7}(?::|[0-9a-fA-F]{1,4})(?:[0-9a-fA-F:]*)(?![\w:])/g;
  for (const m of text.matchAll(v6)) {
    if ((m[0].match(/:/g) ?? []).length < 3 || /^\d{1,2}:\d{2}/.test(m[0])) continue;
    aus.push(k('IP_ADRESSE', m.index, m.index + m[0].length, 'ipv6', 'IPv6-Adresse', 100));
  }
}

function rechnernamen(text: string, aus: Ausgabe) {
  const label = /(?<![\p{L}])(ws|host|hostname|rechner|rechnername|computer|computername|pc|arbeitsplatz|client|workstation|gerät|terminal)\s*[=:]\s*([A-Za-z0-9][\w.-]{2,30})/giu;
  for (const m of text.matchAll(label)) {
    const wert = m[2].replace(/[.-]+$/, '');
    if (!/\d/.test(wert) && !/-/.test(wert)) continue;
    // Medizinprodukt statt Rechner ("Gerät: Accu-Chek Guide"): bei "Gerät" nur mit Ziffer, nie ein bekannter Produktname
    if (/^gerät$/i.test(m[1]) && !/\d/.test(wert)) continue;
    if (wert.split(/[-_.]/).some((x) => W.produkte.has(normal(x))) || W.produkte.has(normal(wert))) continue;
    const start = m.index + m[0].length - m[2].length;
    aus.push(k('RECHNERNAME', start, start + wert.length, 'rechner-kontext', `Rechnername nach „${m[1]}“`, 95));
  }
  const muster = /\b[A-Z0-9]{1,8}(?:-[A-Z0-9]{1,8})*-(?:PC|WS|NB|LT|CL|TS|VM|SRV|DT|TERM|WKS)[-_]?\d{1,4}\b|\b(?:PC|WS|NB|SRV|VM)-[A-Z0-9]{2,}-?\d{2,}\b/g;
  for (const m of text.matchAll(muster)) {
    aus.push(k('RECHNERNAME', m.index, m.index + m[0].length, 'rechner-format', 'Typischer Rechnername (…-PC04, WS-…)', 94));
  }
}

function kennzeichen(text: string, aus: Ausgabe) {
  const re = /(?<![\p{L}\p{N}-])([A-ZÄÖÜ]{1,3})-([A-Z]{1,2}) ?(\d{1,4})([EH])?(?![\p{L}\p{N}-])/gu;
  for (const m of text.matchAll(re)) {
    const kontext = /(kennzeichen|kfz|pkw|lkw|fahrzeug|auto|wagen|motorrad|roller|amtl)/.test(davor(text, m.index, 50));
    const medizinisch = W.abk.has(normal(m[1])) || W.abk.has(normal(m[2])) || W.labor.has(normal(m[1]));
    if (!kontext && medizinisch) continue;
    aus.push(k('KENNZEICHEN', m.index, m.index + m[0].length, 'kfz-kennzeichen', 'Kfz-Kennzeichen (Ort-Buchstaben Ziffern)', 90));
  }
}

// ---------------------------------------------------------------- Nummern über Kontextwörter

interface NummernRegel {
  typ: ErsetzTyp;
  label: string; // Regex-Quelle (ohne Gruppen)
  regel: string;
  minZiffern: number;
  wert?: string;
}

const NUMMERN_REGELN: NummernRegel[] = [
  { typ: 'FALLNUMMER', regel: 'fallnummer-kontext', minZiffern: 5,
    label: 'fall(?:-?nr\\.?|nummer|-id|-nummer)?|fn|aufnahme-?nr\\.?|aufnahmenummer|case(?:-?id)?|fall-?zahl' },
  { typ: 'PATIENTENNUMMER', regel: 'patientennummer-kontext', minZiffern: 4,
    label: 'pid|pat\\.?-?id|patienten-?id|patienten-?nr\\.?|patientennummer|pat\\.?-?nr\\.?|mrn|piz|patienten-?nummer' },
  { typ: 'AUFTRAGSNUMMER', regel: 'auftragsnummer-kontext', minZiffern: 3,
    label: 'auftrags?-?nr\\.?|auftragsnummer|auftrag|anforderungs-?nr\\.?|anforderungsnummer|labor-?nr\\.?|labornummer|proben?-?nr\\.?|probennummer|eingangs-?nr\\.?|eingangsnummer|order-?nr\\.?|mandatsref(?:erenz)?\\.?|befund-?nr\\.?|befundnummer|einsende-?nr\\.?|einsendenummer|einsendungs-?nr\\.?|barcode(?:-?nr\\.?|nummer)?|proben-?id|proben-?barcode' },
  // Ohne "Nr." ("Probe ZT-26/08813", "Einsendung E/2611/447", seit 1.5.0): erst ab 5 Ziffern ("Probe 100 ml" bleibt)
  { typ: 'AUFTRAGSNUMMER', regel: 'auftragsnummer-kontext', minZiffern: 5, label: 'probe|einsendung' },
  { typ: 'VORGANGSNUMMER', regel: 'vorgangsnummer-kontext', minZiffern: 3,
    label: 'rechnungs-?nr\\.?|rechnungsnummer|rechnung(?:\\s+nr\\.?)?|re-?nr\\.?|kunden-?nr\\.?|kundennummer|vertrags-?nr\\.?|vertragsnummer|bestell-?nr\\.?|bestellnummer|bestellung|matrikel-?nr\\.?|matrikelnummer|mitglieds-?nr\\.?|mitgliedsnummer|ticket(?:-?nr\\.?)?\\s*#?|vorgangs?-?nr\\.?|vorgangsnummer|vorgang|genehmigungs-?nr\\.?|genehmigungsnummer|autorisierungs-?nr\\.?|antrags-?nr\\.?|antragsnummer|aktenzeichen|az\\.?|referenz(?:nummer)?|ref\\.?-?nr\\.?|schadens?-?nr\\.?|schadennummer|bescheid-?nr\\.?|kostenzusage-?nr\\.?|#' },
  // Österreichisches Datenverarbeitungsregister: 7 Ziffern ("DVR 0012345"; "DVR 123 Kanäle" bleibt, seit 1.5.2)
  { typ: 'VORGANGSNUMMER', regel: 'vorgangsnummer-kontext', minZiffern: 7, label: 'dvr(?:-?nr\\.?)?' },
  { typ: 'PERSONALNUMMER', regel: 'personalnummer-kontext', minZiffern: 3,
    label: 'personal-?nr\\.?|personalnummer|pers\\.?-?nr\\.?|mitarbeiter-?nr\\.?|mitarbeiternummer|dienstnummer|ma-?nr\\.?' },
  { typ: 'ARZTNUMMER', regel: 'arztnummer-kontext', minZiffern: 7,
    label: 'lanr|bsnr|arzt-?nr\\.?|arztnummer|betriebsstätten-?nr\\.?|betriebsstättennummer' },
  { typ: 'KRANKENKASSE', regel: 'ik-kontext', minZiffern: 9,
    label: 'ik(?:-?nr\\.?)?|institutionskennzeichen|kostenträgerkennung|kassen-?ik|kassennummer' },
  { typ: 'AUSWEISNUMMER', regel: 'ausweis-kontext', minZiffern: 2,
    label: 'personalausweis(?:-?nr\\.?|nummer)?|ausweis(?:-?nr\\.?|nummer)?|reisepass(?:-?nr\\.?|nummer)?|pass-?nr\\.?|passnummer|dokumentennummer|perso(?:-?nr\\.?)?',
    wert: '[A-Z0-9]{8,10}' },
  { typ: 'KVNR', regel: 'kvnr-label', minZiffern: 9,
    label: 'kvnr|versicherten-?nr\\.?|versichertennummer|vers\\.?-?nr\\.?|krankenversichertennummer|kv-?nr\\.?',
    wert: '[A-Za-z]\\s?\\d{3}\\s?\\d{3}\\s?\\d{3}' },
  // Österreichische Sozialversicherungsnummer (seit 1.5.0): 3 Ziffern, Prüfziffer, Geburtsdatum TTMMJJ ("SVNR 3318 120574");
  // nach dem Etikett ohne Prüfung von Datum und Prüfziffer (verschrieben bleibt sie eine Personenkennung)
  { typ: 'KVNR', regel: 'svnr-label', minZiffern: 10,
    label: 'svnr|sv-?nr\\.?|sv-?nummer|vsnr|sozialversicherungs-?nr\\.?|sozialversicherungsnummer',
    wert: '\\d{4}[ ]?\\d{6}(?!\\d)' },
];

// Wert: Ziffern/Buchstaben mit - / . und Gruppen aus Ziffern mit Leerzeichen ("2025 0093 812")
// Seit 1.5.0 auch Gruppen mit - oder / nach dem Leerzeichen ("LB 2207-118", "HX 4471/26"), nicht mit Punkt (Datum)
const STANDARD_WERT = '[A-Z0-9][A-Z0-9./_-]*(?: \\d{2,5}(?:[/-]\\d+)*)*';
const LUECKE = '(?:\\s*[:#=]\\s*|\\s+)(?:(?:der|des|von|vom|pat\\.|patientin|patient|nr\\.?|per)\\s+){0,3}(?:\\(\\s*nr\\s*)?';

function kontextNummern(text: string, aus: Ausgabe, gefundeneWerte: Map<string, ErsetzTyp>) {
  // Unter einem Tabellenkopf hat die Spalte Vorrang (seit 1.4.1): das Etikett muss in derselben Zelle stehen wie der
  // Wert ("PID 4711555"). Ein Spaltenkopf darüber ist kein Etikett für die erste Zelle der nächsten Zeile
  // ("PLZ⇥Fallnummer⏎10115⇥4711555": 10115 ist keine Fallnummer)
  const felder = new Raster(findeTabellenfelder(text).filter((f) => !f.vermutet));
  const fremdeSpalte = (s: number, typ: ErsetzTyp, etikett: number) => felder.ueberlappend({ start: s, ende: s + 1 }).some((f) => f.typ !== typ && etikett < f.start);
  for (const r of NUMMERN_REGELN) {
    const re = new RegExp(`(?<![\\p{L}\\p{N}])(${r.label})${r.label === '#' ? '' : LUECKE}(${r.wert ?? STANDARD_WERT})`, 'giu');
    for (const m of text.matchAll(re)) {
      let wert = m[2].replace(/[./_-]+$/, '');
      if (ziffern(wert) < r.minZiffern) continue;
      // Menge statt Nummer: Einheit oder Zählwort direkt nach der Zahl ("Probe 12345 Stück", seit 1.5.2)
      if (/^\d+$/.test(wert.trim()) && MENGE_DANACH.test(text.slice(m.index + m[0].length - m[2].length + wert.trim().length, m.index + m[0].length - m[2].length + wert.trim().length + 20))) continue;
      if (/^\d{1,2}\.\d{1,2}\.(\d{2,4})?$/.test(wert)) continue; // Datum
      if (/^(?:0?[1-9]|1[0-2])[./-](?:19|20)\d{2}$/.test(wert)) continue; // Monat/Jahr ist ein Datum
      if (r.typ === 'AUSWEISNUMMER' && (!/\d/.test(wert) || !/[A-Z]/.test(wert))) continue;
      if (r.typ === 'VORGANGSNUMMER' && r.label === '#' && ziffern(wert) < 4) continue;
      // Etikett ohne "Nr."/"Nummer" ("Bestellung 2024", "Vorgang 2023"): eine Jahreszahl allein ist keine Nummer
      if (!/n(?:umme)?r/i.test(m[1]) && /^(?:19|20)\d{2}$/.test(wert)) continue;
      // Endet mit Gruppe, die eher Text ist? (z. B. "2025 0093 812" ok)
      wert = wert.trim();
      const start = m.index + m[0].length - m[2].length;
      if (fremdeSpalte(start, r.typ, m.index)) continue;
      aus.push(k(r.typ, start, start + wert.length, r.regel, `Nummer nach „${m[1].trim()}“`, 92));
      if (wert.length >= 5) gefundeneWerte.set(wert, r.typ);
    }
  }
  // Ausweisnummern ohne direkte Kennzeichnung, aber mit Ausweis-Kontext in der Nähe
  const ausweis = /(?<![\p{L}\p{N}])([CFGHJKLMNPRTVWXYZ][CFGHJKLMNPRTVWXYZ0-9]{8})(\d)?(?![\p{L}\p{N}])/gu;
  for (const m of text.matchAll(ausweis)) {
    if (!/\d.*\d/.test(m[1]) || !/(ausweis|perso|reisepass|pass\b|identität)/.test(davor(text, m.index, 60))) continue;
    aus.push(k('AUSWEISNUMMER', m.index, m.index + m[0].length, 'ausweis-format', 'Ausweisnummer-Format im Ausweis-Kontext', 91));
  }
}

/**
 * Erster Teil eines "<Wort>nummer"/"<Wort>-Nr.", der keine Personenkennung einleitet: Rufnummern (eigener Typ),
 * Abrechnungsziffern, Arzneimittel- und Produktkennungen, Chargen, Versionen, Haus-/Zimmer-/Seitenzahlen.
 */
export const KEINE_KENNUNG = /^(?:telefon|tel|telefax|fax|ruf|rückruf|mobil|mobilfunk|festnetz|handy|notruf|notfall|kontakt|durchwahl|hotline|service|haus|zimmer|bett|raum|seiten?|kapitel|abschnitt|absatz|zeilen?|folge|lauf|reihen|gebühren|gop|goä|goa|ebm|ops|icd|ziffer|leistungs|abrechnungs|pharmazentral|pzn|artikel|art|chargen|charge|ch|los|lot|serien|serie|sn|modell|typ|teile|material|version|versions|build|release|bestell(?:ungs)?-?position|positions|pos|kontroll|prüf|index|register|ust|umsatzsteuer|bank|blz|konto|kto|iban|kunden?karte|karten|post|postfach|plz|hausruf|nebenstelle|zentrale|ik|institutions|fall|patienten|pat|auftrags|personal|arzt|versicherten|vers|kv|aufnahme|labor|proben|vorgangs|antrags|rechnungs|kunden|vertrags|matrikel|mitglieds|ausweis|pass|personalausweis|betriebsstätten|lan|bsn|dienst|mitarbeiter|referenz|ref|ticket|bestell)(?:s|n|en|es)?$/i;

/**
 * Allgemeine Regel für Nummern mit Etikett ("Matrikelnummer 3141592", "Mitgliedsnummer: 99812", "Versicherungsschein-Nr.
 * VS-2024/118"): "<Wort>nummer", "<Wort>-Nr." oder "<Wort>nr." mit folgender Ziffernfolge → VORGANGSNUMMER. Bekannte
 * Etiketten haben eigene Regeln und Vorrang; Rufnummern, Abrechnungsziffern und Versionsnummern zählen nicht.
 */
/**
 * Wortteil vor „-nummer“/„-Nr.“, der keine allgemeine Kennnummer einleitet: Ruf-, Haus-, Artikel-, Abrechnungsnummern …
 * und Abkürzungen in Großbuchstaben („GOÄ-Nr.“, „EBM-Nr.“, auch verlesen) – bekannte Abkürzungen haben eigene Regeln.
 */
export function keineAllgemeineKennung(wort: string): boolean {
  return KEINE_KENNUNG.test(wort) || /^\p{Lu}{2,4}$/u.test(wort);
}

function allgemeineNummern(text: string, aus: Ausgabe) {
  const re = new RegExp(`(?<![\\p{L}\\p{N}])(\\p{L}[\\p{L}]{2,}?)(-?nummer|-?nr\\.?)${LUECKE}(${STANDARD_WERT})`, 'giu');
  for (const m of text.matchAll(re)) {
    if (keineAllgemeineKennung(m[1])) continue;
    const wert = m[3].replace(/[./_-]+$/, '').trim();
    if (ziffern(wert) < 3) continue;
    if (/^\d{1,2}\.\d{1,2}\.(\d{2,4})?$/.test(wert) || /^(?:0?[1-9]|1[0-2])[./-](?:19|20)\d{2}$/.test(wert)) continue; // Datum
    if (/^\d+(?:\.\d+){1,3}$/.test(wert) && !/^\d{3,}$/.test(wert.split('.')[0])) continue; // "2.1.3": Gliederung/Version
    const start = m.index + m[0].length - m[3].length;
    aus.push(k('VORGANGSNUMMER', start, start + wert.length, 'nummer-etikett', `Nummer nach „${m[1]}${m[2]}“`, 86));
  }
}

/** Alte Kontonummer und Bankleitzahl: "Konto 532013000", "Kto.-Nr. 1234567", "BLZ 370 400 44", "Bankleitzahl: 37040044". */
function kontonummern(text: string, aus: Ausgabe) {
  const konto = new RegExp(`(?<![\\p{L}])(konto(?:-?nr\\.?|nummer)?|kto\\.?(?:-?nr\\.?)?)${LUECKE}(\\d(?:[ ]?\\d){4,11})(?![\\p{L}\\p{N}]|[.,]\\d)`, 'giu');
  for (const m of text.matchAll(konto)) {
    const s = m.index + m[0].length - m[2].length;
    aus.push(k('KONTONUMMER', s, s + m[2].length, 'kontonummer-kontext', `Kontonummer nach „${m[1]}“`, 93));
  }
  const blz = new RegExp(`(?<![\\p{L}])(blz|bankleitzahl)${LUECKE}(\\d{3}[ ]?\\d{3}[ ]?\\d{2})(?![\\p{L}\\p{N}]|[.,]\\d)`, 'giu');
  for (const m of text.matchAll(blz)) {
    const s = m.index + m[0].length - m[2].length;
    aus.push(k('KONTONUMMER', s, s + m[2].length, 'bankleitzahl-kontext', `Bankleitzahl nach „${m[1]}“`, 93));
  }
}

/** Gericht oder Behörde vor einem Aktenzeichen ("AG Mannheim", "Sozialgericht Speyer", "StA Heidelberg"). */
export const GERICHT_WORT = '(?:AG|LG|OLG|SG|LSG|VG|OVG|ArbG|LAG|FG|BGH|BSG|BVerwG|StA|GStA|(?:Amts|Land|Oberlandes|Sozial|Landessozial|Verwaltungs|Oberverwaltungs|Arbeits|Landesarbeits|Finanz|Familien|Betreuungs|Vormundschafts)gerichts?|Staatsanwaltschaft)';
/** Ort des Gerichts: bis zu vier Wörter ("Ludwigshafen am Rhein", "Frankfurt (Oder)"), nicht "Az". */
export const GERICHT_ORT = '(?:[ \\t]+(?:(?!(?:Az|AZ|Gz|GZ)\\b)\\p{Lu}[\\p{L}-]+|a\\.[ \\t]?(?:d\\.[ \\t]?)?\\p{Lu}\\p{Ll}+|am|an|im|in|der|\\(\\p{Lu}\\p{Ll}+\\))){0,4}';
const GERICHT = GERICHT_WORT + GERICHT_ORT;
/** Aktenzeichen: Abteilung/Kammer, Registerzeichen (Buchstaben oder römische Zahl), laufende Nummer/Jahr ("3 XVII 245/23", "12 C 4711/24", "123 Js 4567/24"). */
const AZ_KERN = '(?:\\p{Lu}{1,2}[ \\t]+\\d{1,3}[ \\t]+\\p{Lu}{1,3}[ \\t]+\\d{1,6}[ \\t]?\\/[ \\t]?\\d{2,4}|\\d{1,4}[ \\t]+(?:[IVXL]{1,6}|\\p{Lu}[\\p{L}]{0,3}(?:[ \\t]+[IVX]{1,4})?)[ \\t]+\\d{1,6}[ \\t]?\\/[ \\t]?\\d{2,4})(?:[ \\t]?\\([\\p{L}.]{1,8}\\))?';

/** Aktenzeichen von Gerichten und Behörden → VORGANGSNUMMER: nach Gericht (samt Gericht und Ort) oder nach "Az./Aktenzeichen/Geschäftszeichen". */
function aktenzeichen(text: string, aus: Ausgabe) {
  const mitGericht = new RegExp(`(?<![\\p{L}\\p{N}])${GERICHT}[ \\t,]+(?:Az\\.?[ \\t:]*)?${AZ_KERN}`, 'gu');
  for (const m of text.matchAll(mitGericht)) {
    aus.push(k('VORGANGSNUMMER', m.index, m.index + m[0].length, 'aktenzeichen-gericht', 'Aktenzeichen mit Gericht/Behörde', 96));
  }
  // Gerichtsregister mit römischer Zahl ("4 XVII 88/25", Betreuungs-/Unterbringungssachen) bei Gerichtsbezug in der Nähe
  const roemisch = /(?<![\p{L}\p{N}\/])\d{1,4}[ \t]+(?:XVII|XIV|XV|XVI|VI|IV|V|F|UR|AR)[ \t]+\d{1,6}[ \t]?\/[ \t]?\d{2,4}(?:[ \t]?\([\p{L}.]{1,8}\))?(?![\p{N}])/gu;
  for (const m of text.matchAll(roemisch)) {
    if (!/(gericht|betreuung|unterbringung|beschluss|az\.|aktenzeichen|vormund)/i.test(text.slice(Math.max(0, m.index - 160), m.index))) continue;
    aus.push(k('VORGANGSNUMMER', m.index, m.index + m[0].length, 'aktenzeichen-register', 'Aktenzeichen (Gerichtsregister) bei Gerichtsbezug', 94));
  }
  const mitEtikett = new RegExp(`(?<![\\p{L}\\p{N}])(?:Az|AZ|Gz|GZ|Aktenzeichen|Geschäftszeichen|Geschäfts-Nr|Gesch\\.-Nr)\\.?[ \\t]*:?[ \\t]*(${AZ_KERN}|[\\p{L}\\p{N}][\\p{L}\\p{N}./-]*(?:[ \\t]\\d+(?:\\/\\d{2,4})?)?)`, 'giu');
  for (const m of text.matchAll(mitEtikett)) {
    const wert = m[1].replace(/[./-]+$/, '');
    if (ziffern(wert) < 3) continue;
    const s0 = m.index + m[0].length - m[1].length;
    aus.push(k('VORGANGSNUMMER', s0, s0 + wert.length, 'aktenzeichen-etikett', `Aktenzeichen nach „${m[0].slice(0, m[0].length - m[1].length).trim()}“`, 95));
  }
}

/** Gewöhnliches Wort (nur Buchstaben, in den Wortlisten, in keiner Namensliste): weder Passwort ohne Zeichen noch verfolgbar */
function gewoehnlichesWort(w: string): boolean {
  if (!/^\p{L}+$/u.test(w)) return false;
  const n = normal(w);
  if (W.vornamen.has(n) || W.nachnamen.has(n)) return false;
  return W.haeufig.has(n) || W.allgemein.has(n) || W.fachwoerter.has(n) || W.englisch.has(n) || W.funktion.has(n) || W.medizin.has(n);
}

/** Alle gefundenen Kennnummern im ganzen Dokument verfolgen (z. B. in URLs, Verwendungszwecken). */
function verfolgeWerte(text: string, aus: Ausgabe, werte: Map<string, ErsetzTyp>) {
  // Werte, die mit einem Buchstaben oder einer Ziffer beginnen, können nur an einem Wortanfang stehen: Wortanfänge
  // einmal nach ihrem ersten Wort ablegen, statt den ganzen Text für jeden Wert neu zu durchsuchen
  const ANFANG = /^[\p{L}\p{N}]+/u;
  // Das erste Wort eines Werts ist im Text ein ganzes Wort ("AB-12" beginnt mit dem Wort "AB"). Je erstem Wort werden
  // dessen Stellen einmal durchgegangen und alle Werte mit diesem Anfang auf einmal geprüft.
  const gruppen = new Map<string, Set<string>>();
  for (const wert of werte.keys()) {
    const erstes = ANFANG.exec(wert)?.[0];
    if (erstes) gruppen.set(erstes, (gruppen.get(erstes) ?? new Set()).add(wert));
  }
  const stellen = new Map<string, number[]>();
  if (gruppen.size) {
    const anfaenge = new Map<string, number[]>();
    for (const m of text.matchAll(/(?<![\p{L}\p{N}])[\p{L}\p{N}]+/gu)) if (gruppen.has(m[0])) { const l = anfaenge.get(m[0]); if (l) l.push(m.index); else anfaenge.set(m[0], [m.index]); }
    const wortzeichen = /^[\p{L}\p{N}]/u;
    for (const [erstes, gruppe] of gruppen) {
      const laengen = [...new Set([...gruppe].map((w) => w.length))];
      for (const i of anfaenge.get(erstes) ?? []) {
        for (const l of laengen) {
          const s = text.slice(i, i + l);
          if (!gruppe.has(s) || wortzeichen.test(text.slice(i + l, i + l + 2))) continue;
          const liste = stellen.get(s);
          // Treffer eines Werts überschneiden sich nicht (wie bei matchAll)
          if (!liste) stellen.set(s, [i]);
          else if (i >= liste[liste.length - 1] + l) liste.push(i);
        }
      }
    }
  }
  for (const [wert, typ] of werte) {
    // Ein gewöhnliches Wort wird nie im Dokument weiterverfolgt, egal welcher Typ (seit 1.5.4)
    if (gewoehnlichesWort(wert)) continue;
    let treffer: number[];
    if (ANFANG.test(wert)) {
      treffer = stellen.get(wert) ?? [];
    } else {
      const re = new RegExp(`(?<![\\p{L}\\p{N}])${esc(wert)}(?![\\p{L}\\p{N}])`, 'gu');
      treffer = [...text.matchAll(re)].map((m) => m.index);
    }
    for (const i of treffer) {
      aus.push(k(typ, i, i + wert.length, 'nummer-verfolgt', `Gleiche Nummer wie an anderer Stelle (${typ})`, 91));
    }
  }
}

// ---------------------------------------------------------------- Kennnummern ohne Etikett

/** Einheiten direkt an einer Zahl ("50000IE", "12500mg"): Dosierung bzw. Messwert, keine Kennnummer. */
const EINHEIT_AM_WERT = /^\d+(?:[.,]\d+)?(?:mg|g|kg|µg|mcg|ug|ng|pg|ml|l|dl|ie|iu|u|e|mmol|µmol|umol|nmol|mosm|mm|cm|m|km|kcal|kj|hz|khz|mhz|gy|mgy|msv|bq|mbq|j|min|h|s|ms)$/i;

/**
 * Kennnummer ohne eigenes Etikett ("Ident: PID-77-004512 / Fall 2024-118833 / M123456789", "Pat.: KH-0099812"):
 * ein Token aus Buchstaben, Ziffern und Bindestrichen mit mindestens 5 Ziffern und mindestens einem Buchstaben
 * oder Bindestrich. Typ nach Kontext davor, sonst PATIENTENNUMMER. Nicht: Daten, Jahresspannen, Telefonnummern-
 * Teile, Dosierungen mit Einheit, ICD-/OPS-Codes, Begriffe der Erhaltungslisten, PLZ mit Länderkennung.
 * Niedrige Priorität: Jede genauere Regel (Datum, Telefon, IBAN, Kontextnummer …) gewinnt.
 */
function kennnummernOhneEtikett(text: string, aus: Ausgabe) {
  const re = /(?<![\p{L}\p{N}@._/:+-])([\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)+|(?=[\p{L}\p{N}]*\p{L})(?=[\p{L}\p{N}]*\d)[\p{L}\p{N}]+)(?![\p{L}\p{N}@_]|[.,/:]\p{N}|-[\p{L}\p{N}])/gu;
  for (const m of text.matchAll(re)) {
    const w = m[1];
    if (ziffern(w) < 5) continue;
    if (/^(?:19|20)\d{2}-\d{1,2}-\d{1,2}$/.test(w) || /^\d{1,2}-\d{1,2}-\d{2,4}$/.test(w)) continue; // Datum
    if (/^(?:19|20)\d{2}-(?:19|20)?\d{2}$/.test(w)) continue; // Jahresspanne "2019-2021"
    if (/^(?:0?[1-9]|1[0-2])-(?:19|20)\d{2}$/.test(w)) continue; // Monat-Jahr
    if (/^[A-Z]{1,2}-\d{5}$/.test(w)) continue; // PLZ mit Länderkennung ("D-68167")
    if (/^\d-\d{2,3}[\p{L}\d]*$/u.test(w)) continue; // OPS-Code ohne Nachkommastellen
    if (/^[A-TV-Z]\d{2}[A-Z0-9]?$/.test(w)) continue; // ICD-Kode
    if (/^rs\d+$/i.test(w)) continue; // Genvariante
    if (EINHEIT_AM_WERT.test(w)) continue;
    // Bleiben erhalten (keine Personenkennung): Gläubiger-ID, BIC, USt-IdNr.
    if (/^[A-Z]{2}\d{2}ZZZ/.test(w) || /(gläubiger|bic|swift|ust|umsatzsteuer)[^/;|,\t\n]*$/.test(davor(text, m.index, 30))) continue;
    // Teil einer längeren Ziffernfolge (Telefon "06201 48213-0", Gruppen "2025 0093 812")
    if (/\d[ /]$/.test(text.slice(Math.max(0, m.index - 2), m.index)) || /^[ /]\d/.test(text.slice(m.index + w.length, m.index + w.length + 2))) continue;
    const n = normal(w);
    if (W.labor.has(n) || W.abk.has(n) || W.wirkstoffe.has(n) || W.medizin.has(n) || W.eponyme.has(n)) continue;
    if (w.split('-').some((x) => /^\p{L}+$/u.test(x) && x.length >= 4 && (W.medizin.has(normal(x)) || W.labor.has(normal(x)) || W.fach.has(normal(x))))) continue;
    // Kontext: nur das eigene Segment davor (Sammelzeilen "… / Fall 2024-118833 / M123456789")
    const v = davor(text, m.index, 25).split(/[/;|,\t\n]/).pop() ?? '';
    // Artikel-, Chargen-, Serien-, Versions- und Arzneimittelnummern sind keine Personenkennung
    if (/(?:artikel|art\.|chargen?|ch\.-?b\.|serien|seriennr|s\/n|pzn|pharmazentral|version|modell|lot|los)[\p{L}.-]*[ \t]*[:.#]?[ \t]*$/u.test(v)) continue;
    const typ: ErsetzTyp = /bestell|kunden|vertrag|rechnung|mitglied|matrikel/.test(v)
      ? 'VORGANGSNUMMER'
      : /fall|aufnahme|case/.test(v)
      ? 'FALLNUMMER'
      : /auftrag|labor|probe|einsend|order|anforderung/.test(v)
        ? 'AUFTRAGSNUMMER'
        : /vorgang|ticket|antrag|aktenz|az\.|genehmigung|referenz/.test(v)
          ? 'VORGANGSNUMMER'
          : /personal|mitarbeiter|dienstn/.test(v)
            ? 'PERSONALNUMMER'
            : 'PATIENTENNUMMER';
    aus.push({ ...k(typ, m.index, m.index + w.length, 'kennnummer-format', 'Kennnummer (Buchstaben/Bindestrich und mindestens 5 Ziffern)', 35), wortbasiert: true });
  }
}


// ---------------------------------------------------------------- Krankenkassen

interface KassenMuster {
  name: string;
  /** Kürzel oder gewöhnliches Wort: nur mit Versicherungszusammenhang, Groß-/Kleinschreibung genau */
  istKurz: boolean;
  re: RegExp;
  /** für den Vorfilter: kleingeschrieben (bei istKurz wie geschrieben) */
  suche: string;
}
/** Die Muster hängen von den Wortlisten ab (häufige Wörter); gebaut beim ersten Aufruf, neu nach erneutem Laden */
let kassenMuster: { haeufig: Set<string>; groesse: number; liste: KassenMuster[] } | null = null;

function kassen(): KassenMuster[] {
  const haeufig = W.haeufig;
  if (kassenMuster?.haeufig === haeufig && kassenMuster.groesse === haeufig.size) return kassenMuster.liste;
  const kurz = new Set(KRANKENKASSEN_KURZ.map((s) => s.toLowerCase()));
  const liste = [...KRANKENKASSEN].sort((a, b) => b.length - a.length).map((name): KassenMuster => {
    // Ein Name, der zugleich Beruf oder gewöhnliches Wort ist ("Techniker bei Siemens"), braucht wie ein Kürzel den
    // Versicherungszusammenhang (seit 1.5.2)
    const istKurz = kurz.has(name.toLowerCase()) || name.length <= 4 || (!/\s/.test(name) && (W.berufe.has(normal(name)) || haeufig.has(normal(name))));
    const re = new RegExp(`(?<![\\p{L}\\p{N}-])${esc(name)}(?![\\p{L}\\p{N}])`, istKurz ? 'gu' : 'giu');
    return { name, istKurz, re, suche: istKurz ? name : klein(name) };
  });
  kassenMuster = { haeufig, groesse: haeufig.size, liste };
  return liste;
}

/** Für den Vorfilter ohne Groß-/Kleinschreibung: kann einen Treffer mit Schalter „iu“ nie ausschließen („ſ“ faltet zu „s“) */
const klein = (s: string) => s.toLowerCase().replace(/ſ/g, 's');

function krankenkassen(text: string, aus: Ausgabe) {
  // Muster einmal gebaut (seit 1.5.3; vorher je Aufruf für jede Kasse ein neuer regulärer Ausdruck), dazu ein Vorfilter:
  // Ein Name, der nicht im Text steht, wird nicht gesucht. Reihenfolge und Ergebnis wie zuvor.
  let textKlein: string | undefined;
  for (const { name, istKurz, re, suche } of kassen()) {
    if (!(istKurz ? text : (textKlein ??= klein(text))).includes(suche)) continue;
    for (const m of text.matchAll(re)) {
      if (istKurz) {
        const kontext = /(kasse|kk\b|versichert|krankenkasse|kostenträger|vers\.|krankenversicherung)/.test(davor(text, m.index, 40));
        const folgtBKK = /^[\s-]+\p{Lu}/u.test(text.slice(m.index + m[0].length, m.index + m[0].length + 3));
        if (!kontext && !(name === 'AOK' && folgtBKK)) continue;
      }
      let ende = m.index + m[0].length;
      // Kurzname mit Region oder Eigenname ("BKK Talaue", "IKK Nordwest-Mitte", seit 1.5.0); kein gewöhnliches Wort danach
      if (istKurz && /^[A-Z]{2,4}$/.test(m[0])) {
        // Auch vor einem Satzende ("Krankenkasse: BKK Talgrund.", seit 1.5.1); kein Abkürzungspunkt ("AOK Nds.")
        let r = /^[ \t-](\p{Lu}[\p{Ll}ß]{2,}(?:-\p{Lu}[\p{Ll}ß]+)*)(?![\p{L}\p{N}]|\.(?![ \t]*(?:\n|$|\p{Lu}|\p{N})))/u.exec(text.slice(ende));
        if (r && text[ende + r[0].length] === '.' && r[1].length < 4) r = null;
        if (r && r[1].split('-').every((t) => /^(?:nord|süd|ost|west|mitte|nordwest|nordost|südwest|südost)$/i.test(t) || W.orte.has(normal(t)) || W.gemeinden.has(normal(t)) || !(W.haeufig.has(normal(t)) || W.medizin.has(normal(t)) || W.fach.has(normal(t)) || istEtikett(t) || /(?:ung|heit|keit|schaft|nis|tät|ion|ment|bogen|karte|schein|antrag|formular|nummer)$/.test(t)))) ende += r[0].length;
      }
      aus.push(k('KRANKENKASSE', m.index, ende, 'krankenkasse-woerterbuch', 'Name einer Krankenversicherung', 70));
    }
  }
  // "versichert bei (der) X", "Kasse: X"
  const ktx = /(?<![\p{L}])(?:versichert bei(?: der)?|kasse:|krankenkasse:|kk:|kostenträger:)\s*([\p{Lu}][\p{L}+&.-]*(?:\s[\p{Lu}][\p{L}+&.-]*){0,3})/giu;
  for (const m of text.matchAll(ktx)) {
    const start = m.index + m[0].length - m[1].length;
    // Ein Spaltenkopf in der nächsten Zeile ist keine Kasse ("Kostenträger:⏎Name;IK;Kasse", seit 1.4.2)
    if (istEtikett(m[1].split(/\s/)[0])) continue;
    // Kein Wert und kleingeschriebene gewöhnliche Wörter sind keine Kasse ("Kasse: unbekannt", "Kasse: privat", seit 1.5.4;
    // das Flag i ließ sie zu). Kleingeschriebene Kassennamen bleiben ("versichert bei der aok")
    if (istKeinWert(m[1]) || (/^\p{Ll}/u.test(m[1]) && gewoehnlichesWort(m[1].split(/\s/)[0]))) continue;
    aus.push(k('KRANKENKASSE', start, start + m[1].length, 'krankenkasse-kontext', 'Kostenträger nach Versicherungs-Kontext', 66));
  }
}

// ---------------------------------------------------------------- Einstieg

/** Gedächtnis einer Sitzung für Nummern: Werte mit Etikett aus früheren Stücken werden auch hier verfolgt */
export interface WerteGedaechtnis {
  werte: Map<string, ErsetzTyp>;
}

export function findeMuster(text: string, gedaechtnis?: WerteGedaechtnis): Kandidat[] {
  const aus: Kandidat[] = [];
  iban(text, aus);
  kvnr(text, aus);
  kreditkarte(text, aus);
  rvnr(text, aus);
  steuerId(text, aus);
  email(text, aus);
  profile(text, aus);
  telefon(text, aus);
  zugangsdaten(text, aus);
  ipAdressen(text, aus);
  rechnernamen(text, aus);
  kennzeichen(text, aus);
  const werte = new Map<string, ErsetzTyp>(gedaechtnis?.werte ?? []);
  kontextNummern(text, aus, werte);
  allgemeineNummern(text, aus);
  kontonummern(text, aus);
  aktenzeichen(text, aus);
  // Werte aus Benutzernamen/Passwörtern ebenfalls verfolgen
  for (const c of aus) {
    if ((c.typ === 'BENUTZERNAME' || c.typ === 'PASSWORT') && c.ende - c.start >= 4) {
      werte.set(text.slice(c.start, c.ende), c.typ);
    }
  }
  verfolgeWerte(text, aus, werte);
  if (gedaechtnis) gedaechtnis.werte = werte;
  krankenkassen(text, aus);
  kennnummernOhneEtikett(text, aus);
  return aus;
}
