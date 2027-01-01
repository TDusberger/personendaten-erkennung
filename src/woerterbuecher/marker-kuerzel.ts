// Kürzel gängiger Marker aus Pathologie, Immunhistochemie, Molekularpathologie und Labor (seit 1.6.0).
// Eigene Zusammenstellung aus allgemeinem Fachwissen (keine Datenbank übernommen). Nur für die Verdachtsstellen: Diese
// Kürzel gelten dort nicht als Kennnummer, Handzeichen oder Stations-/Zimmerkürzel. Die Erkennung (Stufe 1) nutzt sie nicht.
// Schreibweise wie im Befund; verglichen wird ohne Groß-/Kleinschreibung, Bindestrich und Leerzeichen („Ki 67“ = „Ki-67“).
// Nur Kürzel, keine Wörter: Färbungen und Eiweiße mit Personen- oder Wortnamen („Giemsa“, „Calretinin“) stehen in den
// Fachwortlisten und unterliegen dort dem Vorrang der Namen. Reine Buchstabenkürzel bis 3 Zeichen („ER“, „ALK“) wirken
// nur, wo sie nicht wie Initialen oder ein Handzeichen gelesen werden können (siehe istMarkerKuerzel).

export const MARKER_KUERZEL: readonly string[] = [
  // Zytokeratine und epitheliale Marker
  'CK', 'CK5', 'CK5/6', 'CK7', 'CK8', 'CK8/18', 'CK14', 'CK17', 'CK18', 'CK19', 'CK20', 'AE1/AE3', 'CAM5.2', 'MNF116',
  'EMA', 'BerEP4', 'Ber-EP4', 'MOC31', 'MOC-31', 'Claudin18.2',
  // Proliferation und Zellzyklus
  'Ki-67', 'Ki67', 'MIB-1', 'MIB1', 'p16', 'p53', 'p40', 'p63', 'p57', 'p120', 'PHH3',
  // Transkriptionsfaktoren und Organmarker
  'TTF-1', 'TTF1', 'NKX2.1', 'PAX2', 'PAX5', 'PAX8', 'GATA3', 'GATA-3', 'CDX2', 'CDX-2', 'SATB2', 'SOX10',
  'SOX2', 'SOX11', 'SOX9', 'WT1', 'WT-1', 'ER', 'PR', 'AR', 'PSA', 'PSAP', 'NKX3.1', 'HepPar-1', 'HepPar1',
  'AFP', 'CEA', 'CA19-9', 'CA125', 'CA15-3', 'CA72-4', 'HE4', 'NSE', 'SCC', 'CYFRA21-1', 'TG',
  'INSM1', 'CgA', 'SST2', 'SSTR2', 'MUM1', 'BCL2', 'BCL6', 'BCL-2', 'BCL-6', 'MYC', 'c-MYC', 'TdT', 'MPO', 'CD1a',
  'OCT3/4', 'SALL4', 'PLAP', 'D2-40', 'ERG', 'FLI1', 'FLI-1', 'STAT6', 'MDM2', 'CDK4', 'DOG1', 'DOG-1',
  'SDHB', 'INI1', 'BAP1', 'MTAP', 'ATRX', 'IDH1', 'IDH2', 'H3K27M', 'H3K27me3', 'GFAP', 'S100', 'S-100',
  'S100P', 'HMB45', 'HMB-45', 'MART-1', 'PRAME', 'SMA', 'MSA', 'HHF35',
  'MyoD1', 'TLE1', 'NUT', 'CAIX', 'CA-IX', 'RCC', 'AMACR', 'P504S', '34betaE12', 'HMWCK', 'CK-HMW', 'CK-LMW',
  // CD-Marker
  'CD2', 'CD3', 'CD4', 'CD5', 'CD7', 'CD8', 'CD10', 'CD11c', 'CD13', 'CD14', 'CD15', 'CD16', 'CD19', 'CD20', 'CD21',
  'CD23', 'CD25', 'CD30', 'CD31', 'CD33', 'CD34', 'CD38', 'CD43', 'CD45', 'CD56', 'CD57', 'CD61', 'CD68', 'CD79a',
  'CD99', 'CD103', 'CD117', 'CD123', 'CD138', 'CD163', 'CD200', 'CD235a',
  // Therapie- und Molekularmarker
  'HER2', 'HER-2', 'HER2/neu', 'ERBB2', 'PD-L1', 'PDL1', 'PD-1', 'PD1', 'TPS', 'CPS', 'IC', 'TMB', 'MSI', 'MSS', 'MSI-H',
  'dMMR', 'pMMR', 'MMR', 'MLH1', 'MSH2', 'MSH6', 'PMS2', 'BRCA', 'BRCA1', 'BRCA2', 'BRCA1/2', 'ALK', 'ROS1', 'RET', 'MET',
  'NTRK', 'NTRK1', 'NTRK2', 'NTRK3', 'pan-TRK', 'EGFR', 'KRAS', 'NRAS', 'HRAS', 'BRAF', 'BRAF-V600E', 'V600E', 'PIK3CA',
  'PTEN', 'TP53', 'APC', 'CTNNB1', 'KIT', 'PDGFRA', 'FGFR', 'FGFR2', 'FGFR3', 'NRG1', 'ESR1', 'POLE', 'HRD', 'FISH',
  'CISH', 'SISH', 'NGS', 'PCR', 'RT-PCR', 'qPCR', 'IHC', 'ISH', 'EBER', 'HPV', 'EBV', 'CMV', 'HHV8', 'HHV-8',
  // Färbungen und Labor
  'HE', 'H&E', 'PAS', 'PAS-D', 'EvG', 'EVG', 'ZN', 'CRP', 'PCT', 'BSG', 'LDH', 'GOT', 'GPT',
  'GGT', 'AP', 'CK-MB', 'BNP', 'NT-proBNP', 'TSH', 'fT3', 'fT4', 'HbA1c', 'INR', 'aPTT', 'PTT', 'IgA', 'IgE',
  'IgG', 'IgG4', 'IgM', 'ANA', 'ANCA', 'c-ANCA', 'p-ANCA', 'dsDNA', 'RF', 'CCP', 'Anti-CCP', 'HLA-B27', 'HLA-DR',
];
