// Minimaler xlsx-Leser ohne Abhängigkeiten (nur für die Erzeugung der Wörterbücher beim Build).
// Liest ZIP-Zentralverzeichnis, entpackt mit zlib und gibt die Zellen eines Blatts als Zeilen zurück.
import { inflateRawSync } from 'node:zlib';

function entpacke(zip: Buffer): Map<string, Buffer> {
  const dateien = new Map<string, Buffer>();
  // Ende des Zentralverzeichnisses suchen
  let eocd = zip.length - 22;
  while (eocd >= 0 && zip.readUInt32LE(eocd) !== 0x06054b50) eocd--;
  if (eocd < 0) throw new Error('Keine ZIP-Datei');
  const anzahl = zip.readUInt16LE(eocd + 10);
  let p = zip.readUInt32LE(eocd + 16);
  for (let i = 0; i < anzahl; i++) {
    if (zip.readUInt32LE(p) !== 0x02014b50) throw new Error('ZIP-Verzeichnis beschädigt');
    const methode = zip.readUInt16LE(p + 10);
    const groesse = zip.readUInt32LE(p + 20);
    const nameLaenge = zip.readUInt16LE(p + 28);
    const extraLaenge = zip.readUInt16LE(p + 30);
    const kommentarLaenge = zip.readUInt16LE(p + 32);
    const lokal = zip.readUInt32LE(p + 42);
    const name = zip.toString('utf8', p + 46, p + 46 + nameLaenge);
    const lokalName = zip.readUInt16LE(lokal + 26);
    const lokalExtra = zip.readUInt16LE(lokal + 28);
    const daten = zip.subarray(lokal + 30 + lokalName + lokalExtra, lokal + 30 + lokalName + lokalExtra + groesse);
    dateien.set(name, methode === 8 ? inflateRawSync(daten) : Buffer.from(daten));
    p += 46 + nameLaenge + extraLaenge + kommentarLaenge;
  }
  return dateien;
}

const ENT: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
const xmlText = (s: string) =>
  s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (_, e: string) =>
    e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)) : (ENT[e] ?? `&${e};`),
  );

/** Zeilen eines Blatts als Objekte Spaltenbuchstabe → Text. */
export function leseXlsx(zip: Buffer, blattName?: string): Record<string, string>[] {
  const d = entpacke(zip);
  const shared: string[] = [];
  const sst = d.get('xl/sharedStrings.xml')?.toString('utf8') ?? '';
  for (const si of sst.matchAll(/<si>([\s\S]*?)<\/si>/g)) {
    shared.push(xmlText([...si[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((t) => t[1]).join('')));
  }
  // Blatt über workbook.xml + Beziehungen finden
  const wb = d.get('xl/workbook.xml')!.toString('utf8');
  const rels = d.get('xl/_rels/workbook.xml.rels')!.toString('utf8');
  const blaetter = [...wb.matchAll(/<sheet [^>]*name="([^"]+)"[^>]*r:id="([^"]+)"/g)];
  const blatt = blattName ? blaetter.find((b) => b[1] === blattName) : blaetter[blaetter.length - 1];
  if (!blatt) throw new Error(`Blatt nicht gefunden: ${blattName}`);
  const ziel = new RegExp(`Id="${blatt[2]}"[^>]*Target="([^"]+)"|Target="([^"]+)"[^>]*Id="${blatt[2]}"`).exec(rels)!;
  const pfad = 'xl/' + (ziel[1] ?? ziel[2]).replace(/^\/?xl\//, '');
  const xml = d.get(pfad)!.toString('utf8');
  const zeilen: Record<string, string>[] = [];
  for (const row of xml.matchAll(/<row[^>]*>([\s\S]*?)<\/row>/g)) {
    const z: Record<string, string> = {};
    for (const c of row[1].matchAll(/<c r="([A-Z]+)\d+"([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const inhalt = c[3] ?? '';
      const v = /<v>([\s\S]*?)<\/v>/.exec(inhalt)?.[1];
      const inline = /<is>([\s\S]*?)<\/is>/.exec(inhalt)?.[1];
      if (/t="s"/.test(c[2]) && v !== undefined) z[c[1]] = shared[Number(v)];
      else if (inline) z[c[1]] = xmlText(inline.replace(/<[^>]+>/g, ''));
      else if (v !== undefined) z[c[1]] = xmlText(v);
    }
    zeilen.push(z);
  }
  return zeilen;
}
