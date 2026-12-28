// Laufzeit der Erkennung für dicht mit Personendaten gefüllte, erfundene Texte (50–400 KB): npm run laufzeit
// Ziel (seit 1.4.0): annähernd linear – Zeit je KB bei 400 KB höchstens das 1,5-Fache der Zeit je KB bei 50 KB.
// Je Größe zählt der schnellste von drei Läufen.
import { erkenneStufe1, ladeWoerterbuecher } from '../src/index.ts';

const VN = ['Ottokar', 'Mathilde', 'Konrad', 'Klara', 'Petra', 'Jonas', 'Ilse', 'Henrike', 'Friedhelm', 'Sabine', 'Günther', 'Annelie', 'Werner', 'Gisela', 'Rüdiger', 'Hannelore', 'Bernd', 'Ursula', 'Detlef', 'Marianne'];
const SV = ['Wiesen', 'Hasen', 'Ulmen', 'Birken', 'Linsen', 'Raben', 'Kranich', 'Oster', 'Brams', 'Eichen', 'Falken', 'Gold', 'Hollen', 'Kessel', 'Lerchen', 'Mosel', 'Nessel', 'Pappel', 'Quellen', 'Rosen'];
const SN = ['grund', 'bein', 'hof', 'feld', 'kamp', 'horst', 'meier', 'berger', 'mann', 'thal', 'brink', 'stedt', 'beck', 'dorf', 'wald', 'stein', 'bach', 'au', 'heim', 'loh'];
const ORT = ['10115 Berlin', '80331 München', '50667 Köln', '20095 Hamburg', '04109 Leipzig'];
const d2 = (n: number) => String(n).padStart(2, '0');
const name = (i: number) => [VN[i % 20], SV[Math.floor(i / 20) % 20] + SN[Math.floor(i / 400) % 20]];

const TEXTE: Record<string, (kb: number) => string> = {
  // Fließtext: jede Zeile mit Person, Geburtsdatum, Adresse, Telefon, Fallnummer, E-Mail; Namen wiederholen sich
  dicht: (kb) => {
    let s = '';
    for (let i = 0; s.length < kb * 1024; i++) {
      const [v, n] = name(i % 144);
      s += `Herr ${v} ${n}, geb. ${d2(1 + (i % 28))}.${d2(1 + (i % 12))}.19${40 + (i % 60)}, Lindenallee ${1 + (i % 90)}, ${ORT[i % 5]}, Tel. 030 ${23125000 + i}, Fallnummer ${4711000 + i}.\n` +
        `${v} ${n} wurde am ${d2(1 + (i % 28))}.03.2024 aufgenommen. E-Mail: ${v.toLowerCase()}.${n.toLowerCase()}${i}@example.org\n`;
    }
    return s;
  },
  // viele verschiedene Personen
  vielfalt: (kb) => {
    let s = '';
    for (let i = 0; s.length < kb * 1024; i++) {
      const [v, n] = name(i);
      s += `Herr ${v} ${n}, geb. 0${1 + (i % 9)}.1${i % 3}.19${40 + (i % 60)}, Tel. 030 ${23125000 + i}, Fallnummer ${4711000 + i}. ${v} ${n} wohnt in ${ORT[i % 5]}.\n`;
    }
    return s;
  },
  // Tabelle mit Tabulatoren
  tabelle: (kb) => {
    let s = 'Name\tStation\tZimmer\tFallnummer\tGeburtsdatum\n';
    for (let i = 0; s.length < kb * 1024; i++) s += `${name(i).join(' ')}\t${1 + (i % 9)}\t${10 + (i % 30)}\t${4711000 + i}\t0${1 + (i % 9)}.0${1 + (i % 9)}.19${40 + (i % 60)}\n`;
    return s;
  },
};

await ladeWoerterbuecher();
erkenneStufe1(TEXTE.dicht(5)); // aufwärmen
for (const [art, erzeuge] of Object.entries(TEXTE)) {
  const je: number[] = [];
  for (const kb of [50, 100, 200, 400]) {
    const t = erzeuge(kb);
    let ms = Infinity;
    for (let r = 0; r < 3; r++) { const t0 = performance.now(); erkenneStufe1(t); ms = Math.min(ms, performance.now() - t0); }
    je.push(ms / kb);
    console.log(`${art.padEnd(8)} ${String(kb).padStart(3)} KB: ${(ms / 1000).toFixed(2)} s, ${(ms / kb).toFixed(1)} ms/KB`);
  }
  console.log(`${art.padEnd(8)} Faktor 400 KB / 50 KB je KB: ${(je[3] / je[0]).toFixed(2)}\n`);
}
