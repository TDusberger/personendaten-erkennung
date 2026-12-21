// Erzeugt die englische Wortliste (src/woerterbuecher/englisch.ts) aus SCOWL 2020.12.07.
//
// Aufruf: npm run englisch:erzeugen
// Rohdaten (nicht im Repository): https://downloads.sourceforge.net/wordlist/scowl-2020.12.07.tar.gz, entpackt nach
// .cache/woerterbuecher/scowl/.
//
// Verwendet: allgemeine, amerikanische und britische Wörter der Stufen 10–55 (Häufigkeit; alle Teilquellen gemeinfrei
// bzw. frei mit Copyright-Vermerk, die Stufen ab 80 mit eigenen Auflagen bleiben draußen).
// Herausgefiltert – damit kein Name als Allgemeinwort gilt:
//  - alles, was SCOWL selbst als Eigennamen oder nur großgeschrieben führt (Eigennamen bis Stufe 70, Großgeschriebenes bis 50; u. a. US-Zensus: Baker, Miller),
//  - alle Vor- und Nachnamen, Gemeinden, Orte und Eponyme dieses Pakets,
//  - englische Wörter, die auch deutsche Familiennamen sind (DEUTSCHE_NAMEN).
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { normal } from '../src/woerterbuecher/hilfen.ts';
import { EPONYME } from '../src/woerterbuecher/erhalt.ts';
import { EPONYME_ERWEITERT } from '../src/woerterbuecher/eponyme-produkte.ts';
import { EPONYME_KATALOG } from '../src/woerterbuecher/fachwoerter-bfarm-1.ts';
import { GEMEINDEN, GEMEINDEN_MEHRDEUTIG } from '../src/woerterbuecher/gemeinden.ts';
import { MEHRDEUTIGE_NACHNAMEN, NACHNAMEN } from '../src/woerterbuecher/nachnamen.ts';
import { ORTE } from '../src/woerterbuecher/orte.ts';
import { MEHRDEUTIGE_VORNAMEN, VORNAMEN } from '../src/woerterbuecher/vornamen.ts';
import { VORNAMEN_BERLIN, VORNAMEN_BERLIN_MEHRDEUTIG } from '../src/woerterbuecher/vornamen-berlin.ts';
import { vorderkodiert } from './vorderkodiert.ts';

const wurzel = join(dirname(fileURLToPath(import.meta.url)), '..');
const roh = join(wurzel, '.cache', 'woerterbuecher', 'scowl', 'scowl-2020.12.07', 'final');
const lies = (muster: RegExp, bis: number) =>
  readdirSync(roh)
    .filter((d) => muster.test(d) && Number(d.split('.').pop()) <= bis)
    .flatMap((d) => readFileSync(join(roh, d), 'latin1').split(/\r?\n/));

/** englische Wörter, die auch deutsche Familiennamen sind und in keiner der Listen stehen (eigene Zusammenstellung) */
const DEUTSCHE_NAMEN = `loos loose bolt boll bolls brand brands dorn fell fink finks funk helm helms horn kohl mast mack mull pack penn pott rank rapp reck rind
  roth rump sack sacks sass senf spies stein stern strand tack wend winkler zander bender benders binder bitter brewer denker fender finger gabler glaser handler
  holder klinker lieder linger ringer ritter sander sanders schiller spinner springer steiner tanner tiller wander wanders weber wicker winder winner messer
  mutter hacker harder junker lister pelt post plate rose rust stark stiller strang held hopper hose kind kinder link linker lode mole pick picker pilz reiter
  roller ruder rubel ruck schuss spitz spar stab stall stamm stolen tang tank tasse trapp tuck volt wall walls wand wands wink dill dolt ebb elms erst fest flick
  flunk frisk fuss gall gaunt gauss gust hack halt hemmer herd hill hock hold hummer jolly keck keen kern killer kipper klick knack knell knoll kraut kroll lack
  lamp last leer lind loder luck lust mangold marks matt maul melt mink mohr muller musk must nick noll nord novel ode opal otter pate pater pfennig poll pool
  quast quell rake rang rasch rater raster reis rim ring rings rink rollers roost ross rotter runge saddler salter salve sauter schuster selber sellers semmel
  sender settler shell silver sinner sinter sitter slater soll sorter spangler spat specht speck stang steel stein stick stiles stock storch storm stout strap
  strauss streck strobel stroll strunk stub sumner swank swart thiele tilling tinker toll tolls trost truss tuber ulster vent vogue wacker wafer wagner waller
  walter warner weiss welt welter welters weld wenzel whack whist wiener wilder wilt winters witt witte wolf worst wust zimmer
  saber`.split(/\s+/);

const namen = new Set<string>(DEUTSCHE_NAMEN);
for (const l of [VORNAMEN, MEHRDEUTIGE_VORNAMEN, NACHNAMEN, MEHRDEUTIGE_NACHNAMEN, VORNAMEN_BERLIN, VORNAMEN_BERLIN_MEHRDEUTIG, ORTE, GEMEINDEN, GEMEINDEN_MEHRDEUTIG, EPONYME, EPONYME_ERWEITERT, EPONYME_KATALOG.split(' ')])
  for (const w of l) for (const t of [w, ...w.split(/[\s,/()-]+/)]) namen.add(normal(t));
for (const w of [...lies(/-proper-names\.\d+$/, 70), ...lies(/-upper\.\d+$/, 50)]) namen.add(normal(w.replace(/'s$/, '')));

/** nur großgeschrieben geführt, aber gewöhnlich in Titeln und Firmenbezeichnungen ("European Medicines Agency") */
const HERKUNFTSWOERTER = 'african american asian australian british canadian european'.split(' ');
const woerter = new Set<string>(HERKUNFTSWOERTER);
let ohne = 0;
for (const w of lies(/^(?:english|american|british|british_z)-words\.\d+$/, 55)) {
  if (!/^[a-z]{4,}$/.test(w)) continue;
  if (namen.has(w)) ohne++;
  else woerter.add(w);
}
const liste = [...woerter].sort();
const ziel = join(wurzel, 'src', 'woerterbuecher', 'englisch.ts');
writeFileSync(
  ziel,
  `// Erzeugt von scripts/erzeuge-englisch.ts – nicht von Hand ändern.
// Abgeleitet aus SCOWL (Spell Checker Oriented Word Lists) 2020.12.07, Stufen 10–55, ohne Eigennamen.
//
// The collective work is Copyright 2000-2018 by Kevin Atkinson as well as any of the copyrights mentioned in the
// SCOWL Copyright file (lizenztexte/SCOWL-Copyright.txt; http://wordlist.aspell.net/scowl-readme/).
//
// Permission to use, copy, modify, distribute and sell these word lists, the associated scripts, the output created
// from the scripts, and its documentation for any purpose is hereby granted without fee, provided that the above
// copyright notice appears in all copies and that both that copyright notice and this permission notice appear in
// supporting documentation. Kevin Atkinson makes no representations about the suitability of this array for any
// purpose. It is provided "as is" without express or implied warranty.
//
// Format: sortiert, vorderkodiert (erstes Zeichen = Länge des gemeinsamen Präfixes, 0–9a–z).
// ${liste.length} Wörter.

export const ENGLISCH_KODIERT: string = ${JSON.stringify(vorderkodiert(liste))};
`,
);
console.log(`englisch.ts: ${liste.length} Wörter (${Math.round(readFileSync(ziel).length / 1024)} kB), als Name oder Ort herausgefiltert: ${ohne}`);
