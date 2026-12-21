// Gesetzliche und private Krankenversicherungen (Namen und gängige Kurzformen).
// Eigene Zusammenstellung, Quelle und Lizenz: siehe LIZENZEN.md.

/** Mehrwortige und eindeutige Namen; Vergleich ohne Groß-/Kleinschreibung. */
export const KRANKENKASSEN = [
  'AOK Baden-Württemberg', 'AOK Bayern', 'AOK Bremen/Bremerhaven', 'AOK Hessen', 'AOK Niedersachsen',
  'AOK Nordost', 'AOK Nordwest', 'AOK PLUS', 'AOK Rheinland/Hamburg', 'AOK Rheinland-Pfalz/Saarland',
  'AOK Sachsen-Anhalt', 'AOK', 'Allgemeine Ortskrankenkasse',
  'Techniker Krankenkasse', 'Techniker', 'BARMER', 'Barmer GEK', 'DAK-Gesundheit', 'DAK',
  'KKH Kaufmännische Krankenkasse', 'Kaufmännische Krankenkasse', 'KKH', 'hkk', 'Handelskrankenkasse',
  'HEK', 'Hanseatische Krankenkasse', 'IKK classic', 'IKK gesund plus', 'IKK Südwest', 'IKK Brandenburg und Berlin',
  'IKK - Die Innovationskasse', 'IKK', 'Knappschaft', 'KNAPPSCHAFT', 'SVLFG', 'Landwirtschaftliche Krankenkasse',
  'SBK', 'Siemens-Betriebskrankenkasse', 'Mobil Krankenkasse', 'BKK Mobil Oil', 'mhplus', 'mhplus Krankenkasse',
  'Audi BKK', 'BKK firmus', 'Bosch BKK', 'BKK VBU', 'Pronova BKK', 'pronova BKK', 'VIACTIV', 'BIG direkt gesund',
  'Debeka BKK', 'BKK Linde', 'R+V BKK', 'Salus BKK', 'SECURVITA', 'Novitas BKK', 'TUI BKK', 'Mercedes-Benz BKK',
  'BMW BKK', 'BKK Pfalz', 'BKK Scheufelen', 'Heimat Krankenkasse', 'energie-BKK', 'BKK24', 'BKK',
  'Allianz Private Krankenversicherung', 'Allianz PKV', 'AXA Krankenversicherung', 'Debeka', 'DKV',
  'Deutsche Krankenversicherung', 'Signal Iduna', 'HUK-Coburg', 'Barmenia', 'Continentale', 'Gothaer', 'HanseMerkur',
  'Hallesche', 'Central Krankenversicherung', 'Württembergische Krankenversicherung', 'Inter Krankenversicherung',
  'Münchener Verein', 'Nürnberger Krankenversicherung', 'ottonova', 'Postbeamtenkrankenkasse', 'PBeaKK',
  'Beihilfe', 'Bundeswehr', 'Heilfürsorge',
];

/** Kurzformen, die nur mit Kontext (Kasse, versichert, KK …) als Krankenkasse zählen. */
export const KRANKENKASSEN_KURZ = ['TK', 'KKH', 'HEK', 'SBK', 'DAK', 'BKK', 'IKK', 'AOK', 'hkk', 'DKV'];
