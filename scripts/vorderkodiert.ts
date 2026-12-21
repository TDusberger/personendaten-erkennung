/** Vorderkodierung: je Wort Länge des gemeinsamen Präfixes mit dem Vorgänger (0–9, a–z) + Rest. */
export function vorderkodiert(liste: string[]): string {
  const ziffer = '0123456789abcdefghijklmnopqrstuvwxyz';
  const teile: string[] = [];
  let vor = '';
  for (const w of liste) {
    let p = 0;
    while (p < w.length && p < vor.length && p < 35 && w[p] === vor[p]) p++;
    teile.push(ziffer[p] + w.slice(p));
    vor = w;
  }
  return teile.join(' ');
}
