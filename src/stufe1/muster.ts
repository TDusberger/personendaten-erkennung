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
import { W, esc, istWortzeichen, normal, type Kandidat } from './werkzeuge.ts';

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
}

const TEL_LABEL =
  /(?:tel(?:efon)?\.?(?:-?nr\.?)?|fon|phone|fax|telefax|mobil(?:nr\.?|nummer)?|handy(?:nr\.?)?|rufnummer|durchwahl|dw\.?|kontakt|erreichbar(?: unter)?|nummer|rückruf(?: unter)?|notruf)(?![\p{L}])/giu;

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
    const t = /^([^\d\n+]{0,45}?)([+(]?\d[\d ()/.–-]{1,24}\d|-\d{2,6}\b)/u.exec(rest);
    if (!t) continue;
    let wert = t[2].replace(/[ ./–-]+$/, '');
    const start = ab + t[1].length;
    // Nicht über ein Datum oder eine Uhrzeit laufen
    if (/^\d{1,2}\.\d{1,2}\./.test(wert) || /^\d{1,2}:\d{2}/.test(wert)) continue;
    const z = ziffern(wert);
    const durchwahl = /^-\d/.test(wert);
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

function zugangsdaten(text: string, aus: Ausgabe) {
  // Passwörter
  const pw = new RegExp(
    `(?<![\\p{L}])(passwort|kennwort|password|passwd|pwd|pw|pass|passphrase|initialpasswort|einmalpasswort|pin|zugangscode)(\\s*[:=]\\s*|${FUELLWORTE})([^\\s,;]{4,64})`,
    'giu',
  );
  for (const m of text.matchAll(pw)) {
    let wert = m[3].replace(/[.,;)]+$/, '');
    const mitZeichen = /[:=]/.test(m[2]);
    if (!mitZeichen && !/[\d\W_]/u.test(wert)) continue; // "Passwort ändern" usw.
    if (W.funktion.has(normal(wert)) || W.allgemein.has(normal(wert))) continue;
    if (wert.length < 4) continue;
    const start = m.index + m[1].length + m[2].length;
    aus.push(k('PASSWORT', start, start + wert.length, 'passwort-kontext', `Wert nach „${m[1]}“`, 100));
  }
  // Benutzernamen
  const user = /(?<![\p{L}])(benutzername|benutzerkennung|benutzer|username|user|login|kennung|account|anmeldename)(\s*[:=]\s*|\s+)([\w.@-]{3,40})/giu;
  for (const m of text.matchAll(user)) {
    const mitZeichen = /[:=]/.test(m[2]);
    const wert = m[3].replace(/[.-]+$/, '');
    if (!mitZeichen && /^(login|kennung|account)$/i.test(m[1])) continue;
    if (!mitZeichen && !/^[a-z0-9._-]+$/.test(wert)) continue; // ohne Doppelpunkt nur typische Kennungen
    if (W.funktion.has(normal(wert)) || W.allgemein.has(normal(wert))) continue;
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
    label: 'auftrags?-?nr\\.?|auftragsnummer|auftrag|anforderungs-?nr\\.?|labor-?nr\\.?|proben-?nr\\.?|eingangs-?nr\\.?|order-?nr\\.?|rechnungs-?nr\\.?|rechnungsnummer|rechnung(?:\\s+nr\\.?)?|re-?nr\\.?|mandatsref(?:erenz)?\\.?|kunden-?nr\\.?|kundennummer|vertrags-?nr\\.?|befund-?nr\\.?|einsende-?nr\\.?' },
  { typ: 'VORGANGSNUMMER', regel: 'vorgangsnummer-kontext', minZiffern: 3,
    label: 'ticket(?:-?nr\\.?)?\\s*#?|vorgangs?-?nr\\.?|vorgangsnummer|vorgang|genehmigungs-?nr\\.?|genehmigungsnummer|autorisierungs-?nr\\.?|antrags-?nr\\.?|antragsnummer|aktenzeichen|az\\.?|referenz(?:nummer)?|ref\\.?-?nr\\.?|schadens?-?nr\\.?|schadennummer|bescheid-?nr\\.?|kostenzusage-?nr\\.?|#' },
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
];

// Wert: Ziffern/Buchstaben mit - / . und Gruppen aus Ziffern mit Leerzeichen ("2025 0093 812")
const STANDARD_WERT = '[A-Z0-9][A-Z0-9./_-]*(?: \\d{2,5})*';
const LUECKE = '(?:\\s*[:#=]\\s*|\\s+)(?:(?:der|des|von|vom|pat\\.|patientin|patient|nr\\.?|per)\\s+){0,3}(?:\\(\\s*nr\\s*)?';

function kontextNummern(text: string, aus: Ausgabe, gefundeneWerte: Map<string, ErsetzTyp>) {
  for (const r of NUMMERN_REGELN) {
    const re = new RegExp(`(?<![\\p{L}\\p{N}])(${r.label})${r.label === '#' ? '' : LUECKE}(${r.wert ?? STANDARD_WERT})`, 'giu');
    for (const m of text.matchAll(re)) {
      let wert = m[2].replace(/[./_-]+$/, '');
      if (ziffern(wert) < r.minZiffern) continue;
      if (/^\d{1,2}\.\d{1,2}\.(\d{2,4})?$/.test(wert)) continue; // Datum
      if (/^(?:0?[1-9]|1[0-2])[./-](?:19|20)\d{2}$/.test(wert)) continue; // Monat/Jahr ist ein Datum
      if (r.typ === 'AUSWEISNUMMER' && (!/\d/.test(wert) || !/[A-Z]/.test(wert))) continue;
      if (r.typ === 'VORGANGSNUMMER' && r.label === '#' && ziffern(wert) < 4) continue;
      // Endet mit Gruppe, die eher Text ist? (z. B. "2025 0093 812" ok)
      wert = wert.trim();
      const start = m.index + m[0].length - m[2].length;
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

/** Alle gefundenen Kennnummern im ganzen Dokument verfolgen (z. B. in URLs, Verwendungszwecken). */
function verfolgeWerte(text: string, aus: Ausgabe, werte: Map<string, ErsetzTyp>) {
  for (const [wert, typ] of werte) {
    const re = new RegExp(`(?<![\\p{L}\\p{N}])${esc(wert)}(?![\\p{L}\\p{N}])`, 'gu');
    for (const m of text.matchAll(re)) {
      aus.push(k(typ, m.index, m.index + wert.length, 'nummer-verfolgt', `Gleiche Nummer wie an anderer Stelle (${typ})`, 91));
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
    const typ: ErsetzTyp = /fall|aufnahme|case/.test(v)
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

function krankenkassen(text: string, aus: Ausgabe) {
  const namen = [...KRANKENKASSEN].sort((a, b) => b.length - a.length);
  const kurz = new Set(KRANKENKASSEN_KURZ.map((s) => s.toLowerCase()));
  for (const name of namen) {
    const istKurz = kurz.has(name.toLowerCase()) || name.length <= 4;
    const re = new RegExp(`(?<![\\p{L}\\p{N}-])${esc(name)}(?![\\p{L}\\p{N}])`, istKurz ? 'gu' : 'giu');
    for (const m of text.matchAll(re)) {
      if (istKurz) {
        const kontext = /(kasse|kk\b|versichert|krankenkasse|kostenträger|vers\.|krankenversicherung)/.test(davor(text, m.index, 40));
        const folgtBKK = /^[\s-]+\p{Lu}/u.test(text.slice(m.index + m[0].length, m.index + m[0].length + 3));
        if (!kontext && !(name === 'AOK' && folgtBKK)) continue;
      }
      aus.push(k('KRANKENKASSE', m.index, m.index + m[0].length, 'krankenkasse-woerterbuch', 'Name einer Krankenversicherung', 70));
    }
  }
  // "versichert bei (der) X", "Kasse: X"
  const ktx = /(?<![\p{L}])(?:versichert bei(?: der)?|kasse:|krankenkasse:|kk:|kostenträger:)\s*([\p{Lu}][\p{L}+&.-]*(?:\s[\p{Lu}][\p{L}+&.-]*){0,3})/giu;
  for (const m of text.matchAll(ktx)) {
    const start = m.index + m[0].length - m[1].length;
    aus.push(k('KRANKENKASSE', start, start + m[1].length, 'krankenkasse-kontext', 'Kostenträger nach Versicherungs-Kontext', 66));
  }
}

// ---------------------------------------------------------------- Einstieg

export function findeMuster(text: string): Kandidat[] {
  const aus: Kandidat[] = [];
  iban(text, aus);
  kvnr(text, aus);
  kreditkarte(text, aus);
  rvnr(text, aus);
  steuerId(text, aus);
  email(text, aus);
  telefon(text, aus);
  zugangsdaten(text, aus);
  ipAdressen(text, aus);
  rechnernamen(text, aus);
  kennzeichen(text, aus);
  const werte = new Map<string, ErsetzTyp>();
  kontextNummern(text, aus, werte);
  aktenzeichen(text, aus);
  // Werte aus Benutzernamen/Passwörtern ebenfalls verfolgen
  for (const c of aus) {
    if ((c.typ === 'BENUTZERNAME' || c.typ === 'PASSWORT') && c.ende - c.start >= 4) {
      werte.set(text.slice(c.start, c.ende), c.typ);
    }
  }
  verfolgeWerte(text, aus, werte);
  krankenkassen(text, aus);
  kennnummernOhneEtikett(text, aus);
  return aus;
}
