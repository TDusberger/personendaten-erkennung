// Öffentliche Schnittstelle: Wörterbücher laden, Text → Funde.
//
//   await ladeWoerterbuecher();          // einmal; lädt die großen Wortlisten nach
//   const funde = erkenneStufe1(text);   // synchron
//
// Vor dem Laden bricht jede Erkennung mit einem Fehler ab.
export {
  ABRECHNUNGSZIFFER,
  eigeneBereiche,
  erkenneStufe1,
  erkenneStufe1Detail,
  istErhaltText,
  ladeWoerterbuecher,
  schutzbereiche,
  WENDUNG,
  woerterbuecherGeladen,
  zusammenziehen,
  type Schutz,
  type Stufe1Ergebnis,
  type Stufe1Optionen,
  type Zusammengezogen,
} from './stufe1/index.ts';
export { ERSETZ_TYPEN, type ErsetzTyp, type Fund } from './typen.ts';
