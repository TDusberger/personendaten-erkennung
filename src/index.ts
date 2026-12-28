// Öffentliche Schnittstelle: Wörterbücher laden, Text → Funde.
//
//   await ladeWoerterbuecher();          // einmal; lädt die großen Wortlisten nach
//   const funde = erkenneStufe1(text);   // synchron
//   const sitzung = erstelleSitzung();   // langer Text in Stücken: sitzung.erkenne(stueck) je Stück
//
// Vor dem Laden bricht jede Erkennung mit einem Fehler ab.
export {
  ABRECHNUNGSZIFFER,
  eigeneBereiche,
  erkenneStufe1,
  erkenneStufe1Detail,
  erstelleSitzung,
  istErhaltText,
  ladeWoerterbuecher,
  schutzbereiche,
  WENDUNG,
  woerterbuecherGeladen,
  zusammenziehen,
  type Schutz,
  type Stufe1Ergebnis,
  type Stufe1Optionen,
  type Sitzung,
  type Zusammengezogen,
} from './stufe1/index.ts';
export { ERSETZ_TYPEN, SICHERHEITEN, type ErsetzTyp, type Fund, type Sicherheit } from './typen.ts';
export { SICHERHEIT_JE_REGEL } from './stufe1/sicherheit.ts';
