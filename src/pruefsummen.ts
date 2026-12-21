// Prüfsummen für IBAN, KVNR und Kreditkarten (Luhn).
// Wird vom Prüfskript für den Testkorpus genutzt; die spätere Regel-Stufe (Stufe 1)
// kann dieselben Funktionen verwenden.

/** Entfernt Leerzeichen und Bindestriche. */
export function kompakt(s: string): string {
  return s.replace(/[\s-]/g, '');
}

/** IBAN-Prüfung nach ISO 13616 (Modulo 97). */
export function istGueltigeIban(roh: string): boolean {
  const iban = kompakt(roh).toUpperCase();
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/.test(iban)) return false;
  if (iban.startsWith('DE') && iban.length !== 22) return false;
  const umgestellt = iban.slice(4) + iban.slice(0, 4);
  const ziffern = umgestellt.replace(/[A-Z]/g, (c) => String(c.charCodeAt(0) - 55));
  let rest = 0;
  for (const z of ziffern) rest = (rest * 10 + Number(z)) % 97;
  return rest === 1;
}

/** Berechnet die zwei Prüfziffern einer IBAN aus Land + BBAN. */
export function ibanPruefziffern(land: string, bban: string): string {
  const ziffern = (bban + land + '00').replace(/[A-Z]/g, (c) => String(c.charCodeAt(0) - 55));
  let rest = 0;
  for (const z of ziffern) rest = (rest * 10 + Number(z)) % 97;
  return String(98 - rest).padStart(2, '0');
}

/** Luhn-Prüfung (Kreditkarten). */
export function istGueltigNachLuhn(roh: string): boolean {
  const n = kompakt(roh);
  if (!/^\d{12,19}$/.test(n)) return false;
  let summe = 0;
  for (let i = 0; i < n.length; i++) {
    let d = Number(n[n.length - 1 - i]);
    if (i % 2 === 1) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    summe += d;
  }
  return summe % 10 === 0;
}

/** Berechnet die Luhn-Prüfziffer für eine Ziffernfolge ohne Prüfziffer. */
export function luhnPruefziffer(ohne: string): string {
  for (let p = 0; p <= 9; p++) if (istGueltigNachLuhn(ohne + p)) return String(p);
  throw new Error('unerreichbar');
}

/**
 * Krankenversichertennummer (unveränderbarer Teil, 10 Stellen):
 * Buchstabe + 8 Ziffern + Prüfziffer. Der Buchstabe wird zu einer zweistelligen Zahl
 * (A=01 … Z=26); auf die 10 Ziffern werden abwechselnd die Gewichte 1,2,1,2,… angewandt,
 * zweistellige Produkte durch ihre Quersumme ersetzt, alles summiert, Modulo 10.
 */
export function kvnrPruefziffer(buchstabe: string, acht: string): string {
  const b = buchstabe.toUpperCase().charCodeAt(0) - 64;
  const folge = String(b).padStart(2, '0') + acht;
  let summe = 0;
  for (let i = 0; i < folge.length; i++) {
    let p = Number(folge[i]) * (i % 2 === 0 ? 1 : 2);
    if (p > 9) p = Math.floor(p / 10) + (p % 10);
    summe += p;
  }
  return String(summe % 10);
}

export function istGueltigeKvnr(roh: string): boolean {
  const k = kompakt(roh).toUpperCase();
  if (!/^[A-Z]\d{9}$/.test(k)) return false;
  return kvnrPruefziffer(k[0], k.slice(1, 9)) === k[9];
}

/**
 * Rentenversicherungsnummer (12 Stellen): Bereichsnummer (2) + Geburtsdatum TTMMJJ (6)
 * + Anfangsbuchstabe des Geburtsnamens (1) + Seriennummer (2) + Prüfziffer (1).
 * Der Buchstabe wird durch seine zweistellige Position im Alphabet ersetzt; auf die so entstehenden
 * 12 Ziffern werden die Gewichte 2,1,2,5,7,1,2,1,2,1,2,1 angewandt, von jedem Produkt die Quersumme
 * gebildet, alles summiert, Modulo 10.
 */
export function rvnrPruefziffer(elf: string): string {
  const k = elf.toUpperCase();
  const ziffern = k.slice(0, 8) + String(k.charCodeAt(8) - 64).padStart(2, '0') + k.slice(9, 11);
  const gewichte = [2, 1, 2, 5, 7, 1, 2, 1, 2, 1, 2, 1];
  let summe = 0;
  for (let i = 0; i < 12; i++) {
    const p = Number(ziffern[i]) * gewichte[i];
    summe += Math.floor(p / 10) + (p % 10);
  }
  return String(summe % 10);
}

export function istGueltigeRvnr(roh: string): boolean {
  const k = kompakt(roh).toUpperCase();
  if (!/^\d{8}[A-Z]\d{3}$/.test(k)) return false;
  const tag = Number(k.slice(2, 4));
  const monat = Number(k.slice(4, 6));
  // Tag kann bei Vergabe-Kollisionen um 30–60 erhöht sein (z. B. unbekannter Geburtstag)
  if (monat < 1 || monat > 12 || tag < 1 || tag > 91) return false;
  return rvnrPruefziffer(k.slice(0, 11)) === k[11];
}

/** Steuerliche Identifikationsnummer (11 Ziffern, ISO 7064 Mod 11,10). */
export function steuerIdPruefziffer(zehn: string): string {
  let produkt = 10;
  for (const z of zehn) {
    let summe = (Number(z) + produkt) % 10;
    if (summe === 0) summe = 10;
    produkt = (summe * 2) % 11;
  }
  const p = 11 - produkt;
  return String(p === 10 ? 0 : p);
}

export function istGueltigeSteuerId(roh: string): boolean {
  const k = roh.replace(/[\s/]/g, '');
  if (!/^[1-9]\d{10}$/.test(k)) return false;
  // In den ersten 10 Ziffern kommt genau eine Ziffer doppelt oder dreifach vor.
  const haeufigkeit = new Map<string, number>();
  for (const z of k.slice(0, 10)) haeufigkeit.set(z, (haeufigkeit.get(z) ?? 0) + 1);
  const mehrfach = [...haeufigkeit.values()].filter((n) => n > 1);
  if (mehrfach.length !== 1 || mehrfach[0] > 3) return false;
  return steuerIdPruefziffer(k.slice(0, 10)) === k[10];
}

/** Prüfziffer nach ICAO 9303 (Gewichte 7-3-1), z. B. für Ausweis-Dokumentennummern. */
export function icaoPruefziffer(s: string): string {
  const gewichte = [7, 3, 1];
  let summe = 0;
  [...s.toUpperCase()].forEach((c, i) => {
    const wert = /\d/.test(c) ? Number(c) : c === '<' ? 0 : c.charCodeAt(0) - 55;
    summe += wert * gewichte[i % 3];
  });
  return String(summe % 10);
}
