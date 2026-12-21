// Schreibt LIZENZEN.md aus src/quellen.ts. Aufruf: npm run lizenzen:schreiben
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { QUELLEN, type Quelle } from '../src/quellen.ts';

const eintrag = (q: Quelle) =>
  [
    `### ${q.was}`,
    '',
    `- **Quelle:** ${q.quelle}`,
    `- **Stand:** ${q.stand}`,
    `- **Lizenz:** ${q.url ? `[${q.lizenz}](${q.url})` : q.lizenz}`,
    ...(q.lizenztext ? [`- **Lizenztext (mitliefern):** [${q.lizenztext}](lizenztexte/${q.lizenztext})`] : []),
    ...(q.bearbeitet ? [`- **Bearbeitet:** ${q.bearbeitet}`] : []),
    `- **Dateien:** ${q.dateien.map((d) => `\`src/woerterbuecher/${d}\``).join(', ')}`,
  ].join('\n');

export const lizenzenText = (): string => `# Lizenzen

<!-- Geschrieben von scripts/schreibe-lizenzen.ts aus src/quellen.ts – nicht von Hand ändern. -->

## Code

Der Programmcode steht unter der [MIT-Lizenz](LICENSE).

## Wortlisten

**Die MIT-Lizenz gilt nicht für die Wortlisten aus fremden Quellen.** Sie behalten die Lizenz ihrer Quelle, siehe unten;
jede erzeugte Datei nennt sie außerdem im Kopf. Wer das Paket weitergibt oder in eine Anwendung einbaut, muss diese
Angaben mitliefern (in Programmen: \`import { QUELLEN } from 'personendaten-erkennung/quellen'\`).

${QUELLEN.map(eintrag).join('\n\n')}

## Nicht enthalten

- Rohdaten der Quellen (Bezugsquellen: README.md)
- die Liste der zuzahlungsbefreiten Arzneimittel des GKV-Spitzenverbands und die ATC-Klassifikation des WIdO (aus nutzungsrechtlichen Gründen nicht verwendet)
`;

if (import.meta.main) {
  writeFileSync(join(import.meta.dirname, '..', 'LIZENZEN.md'), lizenzenText());
  console.log('LIZENZEN.md geschrieben');
}
