// Erweiterte Erhaltungslisten: medizinische Eponyme sowie Hersteller und Produkte der Medizintechnik
// und Pharmazie. Eigene Zusammenstellung aus allgemeinem Fachwissen (keine fremde Liste kopiert), siehe LIZENZEN.md.
// Treffer werden Schutzbereich: Stufe 1 ersetzt sie nicht, Meldungen der Stufe 2 darin werden nur Verdachtsstelle.
// Ein Wort, das zugleich in den Namenslisten steht, wird nur im Fachkontext geschützt (Muster in stufe1/schutz.ts);
// Titel oder Anrede davor ("Dr. Baker") machen es immer zum Namen.
import { liste } from './hilfen.ts';

/** Eponyme: Klassifikationen, Skalen, Scores, Zeichen, Tests, Syndrome, Operationen, Instrumente, Strukturen. */
export const EPONYME_ERWEITERT = liste(`
Aarskog Abernethy Achenbach Adie Adson Ahlbäck Aicardi Aitken Albright Alder Alport Altemeier Alvarado Amsel Amsler
Andersen Angelman Antley Apert Arnold-Chiari Chiari Aschoff Askin Asherman Austin Avellis Baastrup Babcock Bado Baker
Balint Bankart Bardet-Biedl Barlow Barré Bartter Batson Beckwith-Wiedemann Bekhterev Bernard-Soulier Bertolotti
Bielschowsky Bier Bigelow Bjork Blalock-Taussig Blount Boerhaave Böhler Bornholm Borrmann Bouveret Bowen Brachmann
Brandt-Daroff Broca Brodie Brooke Brugia Buerger Burch Burow Buschke Caffey Calvé Camper Canavan Caplan Carey Carman
Caroli Castleman Catterall Chandler Charnley Chassaignac Chediak-Higashi Chiari-Frommel Chilaiditi Chopart
Churg-Strauss Churg Strauss Clagett Cloquet Cobb Cockcroft-Gault Cockett Codman Cogan Colles Conradi Cooley Cornelia
Cotton Courvoisier Couinaud Crigler-Najjar Crouzon Cruveilhier Cullen Curling Cushing Dandy Darier Daubert DeBakey
Delbet Delorme Denis-Browne Denonvilliers Dercum Descemet DeQuervain Quervain Devic Dieulafoy Dix-Hallpike Hallpike
Dixon Donath-Landsteiner Dorfman Dressler Dubin-Johnson Durkan Eagle Eaton-Lambert Ebstein Eisenmenger Elsberg Erb
Erb-Duchenne Erdheim-Chester Esmarch Ewald Faber Fahr Fanconi Felty Fick Fitz-Hugh-Curtis Fitzpatrick Forestier
Fournier Fowler Frey Friedreich Fröhlich Frykman Galeazzi Gartland Gerdy Gerota Ghon Gilles Gillespie Girdlestone
Glanzmann Goodpasture Gorlin Gosselin Gottron Gradenigo Graefe Grawitz Grisel Grönblad Gruentzig Grüntzig Gustilo
Gustilo-Anderson Haglund Hamman-Rich Hand-Schüller-Christian Harrington Hartnup Hawkins Heberden Hegar Heerfordt
Henoch-Schönlein Henoch Schönlein Herbert Hermansky-Pudlak Hertel Hesselbach Hill-Sachs Hirschberg Hoehn Hoehn-Yahr
Yahr Hoffa Holmes-Adie Holt-Oram Homans Horton House-Brackmann Hurler Hutchinson Ilfeld Insall Jaccoud Jäger Breitner
Jefferson Jervell Jobe Judet Kanavel Kartagener Kasabach-Merritt Kashin-Beck Kast Kellgren Lawrence Kellgren-Lawrence
Kienböck Kimmelstiel-Wilson Kinsbourne Klatskin Klippel-Feil Klippel-Trénaunay Klumpke Köbner Köhler Krabbe
Kugelberg-Welander Küntscher Ladd Lambert-Eaton Landau-Kleffner Landouzy-Dejerine Lauge-Hansen Lauge Lefort LeFort
Le-Fort Legg-Calvé-Perthes Leigh Lenègre Lennox-Gastaut Leriche Lesch-Nyhan Letterer-Siwe Lisfranc Looser Lown
Lutembacher Mackenrodt Maffucci Maisonneuve Malgaigne Mallet Mallory-Weiss Marchiafava-Bignami Marjolin
Maroteaux-Lamy Masson Mayer-Rokitansky-Küster-Hauser Mayo McArdle McCune-Albright McMurray Meckel-Gruber Meigs
Melkersson-Rosenthal Mendelson Menetrier Ménétrier Meyerding Mikulicz Miller-Fisher Milroy Mirizzi Modic Monteggia
Morel-Lavallée Morquio Moschcowitz Moyamoya Muir-Torre Münchhausen Nelaton Niemann-Pick Nikolsky Noonan Norrie Nyhan
Ochsner Ogilvie Ollier Ombrédanne Ortolani Osler-Weber-Rendu Outerbridge Pancoast Panner Parinaud Parkes-Weber
Parsonage-Turner Pasteur Patau Pauwels Pellegrini-Stieda Pemberton Pendred Perthes-Jüngling Peutz-Jeghers Phemister
Pickwick Pierre-Robin Pipkin Plummer-Vinson Poland Pott Prader-Willi Prinzmetal Purtscher Quénu Ramsay-Hunt Rankin
Rathke Raynaud Recklinghausen Refsum Reifenstein Reye Riley-Day Rinne Rolando Roux-en-Y Rotor Rubinstein-Taybi
Russell-Silver Sandhoff Santorini Sarnat Schatzker Schatzki Schaumann Schellong Schirmer Schmorl Schnitzler Sézary
Sheehan Shy-Drager Silfverskiöld Simmonds Sinding-Larsen Sipple Smith-Lemli-Opitz Smith-Magenis Sneddon Spigelius
Spurling Steele-Richardson-Olszewski Stein-Leventhal Stener Stevens-Johnson Stewart-Treves Stickler Stokes-Adams
Sturge-Weber Syme Tarlov Tay-Sachs Thibierge-Weissenbach Thomsen Tietze Tolosa-Hunt Treacher-Collins Troisier
Trousseau Turcot Tzanck Uhthoff Unverricht-Lundborg Vater-Pacini Verner-Morrison Vogt-Koyanagi-Harada Waardenburg
Waterhouse-Friderichsen Watson-Jones Werdnig-Hoffmann Wernicke-Mann Westphal Wiberg Wiskott-Aldrich Wolff-Chaikoff
Yergason Zollinger-Ellison Zuckerkandl Tinetti Lequesne Constant-Murley Murley Mini-Mental Hamilton Ishihara
Hess-Lancaster Weber-Rinne Romberg Glasgow-Blatchford Child-Turcotte Ranson Balthazar Hinchey Clavien Karnofsky
Durie-Salmon Gleason Scarff-Bloom-Richardson Bloom-Richardson Nottingham Wilms Kümmell Scheuermann Insall-Salvati
Caton-Deschamps Blackburne-Peel Wiberg-Index Hilgenreiner Thompson Garden Russell-Taylor Weber Danis-Weber Herscovici
Essex-Lopresti Regan-Morrey Morrey Rockwood Tossy Neer Goutallier Thomazeau Tinel Hoffmann-Tinel Wartenberg
Finkelstein Phalen Allen Lasègue Bragard Kernig Brudzinski Laségue Trendelenburg Duchenne Lachman Thessaly Neer-Test
Hawkins-Kennedy O'Brien Whipple Belly-Press Hornblower Drop-Arm Linscheid Kocher Kirschner Kirschner-Draht Gigli
Hohmann Luer Luer-Lock Mayo-Hegar Metzenbaum Péan Pean Kocher-Klemme Allis Naegele Apgar Dubowitz Brunnstrom
`);

/** Wörter hinter einem Namen, die ein Eponym ausweisen ("X-Zyste", "X-Score"); ergänzt EPONYM_KONTEXT in erhalt.ts. */
export const EPONYM_KONTEXT_ERWEITERT = liste(`
Zyste Kriterien Kriterium Manöver Handgriff Lappen Position Lagerung Schiene Nagel Platte Schraube Draht Klemme Schere
Spekulum Spatel Haken Tubus Blockade Hernie Membran Kanal Knoten Ödem Lähmung Parese Formel Regel Schema Algorithmus
Läsion Polyp Kolik Gangrän Fistel Abszess Ruptur Luxation Läsur Deformität Kyphose Skoliose Osteotomie Arthrodese Prothese
Inzision Schnitt Lagerungstest Versuch Quotient Regel Leiste Grube Tasche Knorpel Sehne Band Bänder Bursa Faszie Muskel
Ganglion Plexus Nerv Arterie Vene Sinus Kapsel Spalt Septum Klappe Ventil Shunt Pumpe Kanüle Nadel Bougie Retraktor Zange
Stadieneinteilung Skalen Scores Graduierung Gradeinteilung Typisierung Kriterienkatalog Fragebogen Assessment Mobilitätstest
Läsionen Zysten Frakturen Syndroms Syndrome Krankheiten Zeichens
`);

/** Hersteller von Medizinprodukten, Geräten und Arzneimitteln (große Firmen; Groß-/Kleinschreibung egal). */
export const HERSTELLER = liste(`
Medtronic Abbott Biotronik Boston-Scientific Lifesciences Edwards-Lifesciences LivaNova Abiomed Ethicon Synthes
DePuy-Synthes Stryker Biomet Zimmer-Biomet Smith-Nephew Arthrex Aesculap B.-Braun Fresenius Fresenius-Kabi Baxter
Becton-Dickinson Terumo Covidien Teleflex Olympus Karl-Storz Siemens-Healthineers Healthineers Philips GE-Healthcare
Dräger Draeger Getinge Maquet Hamilton-Medical Löwenstein Weinmann ResMed Fisher-Paykel Mölnlycke Convatec ConvaTec
Coloplast Ottobock Össur Cochlear MED-EL Dexcom Ypsomed Insulet Accu-Chek Brainlab Implantcast Mathys Waldemar-Link
Microport MicroPort Biosensors Cordis Jotec Vascutek Penumbra Bayer Pfizer Novartis Sanofi Boehringer
Boehringer-Ingelheim MSD AstraZeneca GSK GlaxoSmithKline Eli-Lilly Novo-Nordisk Takeda AbbVie Amgen Biogen Gilead
Grünenthal Ipsen Servier Lundbeck Janssen-Cilag Berlin-Chemie Menarini Recordati Almirall Bionorica Pohl-Boskamp
Klosterfrau Ursapharm Bausch-Lomb Alcon Heidelberg-Engineering Zeiss-Meditec Nihon-Kohden
`);

/**
 * Häufige Produkt- und Gerätenamen (Implantate, Klappen, Netze, Nahtmaterial, Schrittmacher, Pumpen, Sensoren).
 * Nur eindeutige Markennamen; Wörter, die zugleich gewöhnliche Wörter oder häufige Familiennamen sind, fehlen.
 */
export const PRODUKTE = liste(`
Perimount Magna Sapien CoreValve Evolut Acurate Portico Navitor Trifecta Hancock Inspiris Resilia Mitraclip MitraClip
TriClip Pascal Watchman Amulet Impella Ecmo HeartMate HeartWare Micra Azure Evera LINQ Edora Enitra Etrinsa Amvia
Ilivia Inlexa Accolade Resonate Dynagen Inogen Ultrapro Prolene Vicryl Monocryl PDS Ethibond Mersilene Prolift Vypro
Optilene Parietex Proceed Physiomesh Progrip ProGrip Dynamesh DynaMesh TiMesh Bard-Mesh Ventralex Symbotex Dexon
Maxon Biosyn Polysorb Surgipro Premilene Safil Monosyn Dafilon Seralon Serafit Assufil Vicryl-Rapid Corail Pinnacle
Allofit Fitmore Alloclassic CLS Taperloc Zweymüller Plasmafit Triathlon NexGen LCS Oxford-Knie GMK PFNA Gamma-Nagel
TFNA Expert-Nagel LCP Philos Targon Dynesys CD-Horizon Libre FreeStyle-Libre Omnipod t:slim Accu-Chek Eversense
Optiflow Airvo Bard-Port Mepilex Allevyn Aquacel Biatain Tegaderm Opsite Cutimed Sorbact Hydrotac Hydrocoll Suprasorb
Urgotül Atrauman Adaptic Prontosan Octenisept Octenilin Lavanid Betaisodona Braunol Ialugen Bepanthen Askina Comfeel
Versiva Kerramax Zetuvit Valette Belara Yasmin Yasminelle Qlaira Microgynon Leios Lamuna Chariva Cerazette Jaydess
Kyleena Mirena Nexplanon NuvaRing Evra Euthyrox L-Thyrox Thyronajod Jodthyrox Novalgin Novaminsulfon Pantozol Nexium
Antra Marcumar Falithrom Eliquis Xarelto Pradaxa Lixiana Clexane Fragmin Mono-Embolex Innohep Arixtra Brilique Efient
Plavix Iscover Lipitor Sortis Zocor Crestor Inegy Praluent Repatha Entresto Jardiance Forxiga Ozempic Trulicity
Victoza Mounjaro Wegovy Saxenda Lantus Toujeo Tresiba Levemir Humalog NovoRapid Fiasp Apidra Actrapid Protaphane
Insuman Huminsulin Abasaglar Semglee Lyumjev Janumet Januvia Galvus Eucreas Glucophage Siofor Amaryl Euglucon
Seroquel Zyprexa Risperdal Abilify Xeplion Haldol Tavor Lorazepam-Neuraxpharm Diazepam-Ratiopharm Zopiclon Stilnox
Mirtazapin-Hexal Remergil Cipralex Zoloft Trevilor Cymbalta Valdoxan Lyrica Neurontin Keppra Lamictal Ergenyl Orfiril
Tegretal Timox Vimpat Briviact Fycompa Rivotril Frisium Madopar Nacom Stalevo Sifrol Requip Neupro Azilect Xadago
Aricept Exelon Reminyl Axura Ebixa Concerta Ritalin Medikinet Elvanse Strattera Tilidin-Comp Valoron Tramal Palexia
Oxygesic Targin MST Jurnista Durogesic Transtec Norspan Temgesic Subutex Suboxone Ibuflam Voltaren Arcoxia Celebrex
Dolormin Aspirin Thomapyrin Paracetamol-Ratiopharm Ben-u-ron Perfalgan Dafalgan Decortin Prednisolut Solu-Decortin
Fortecortin Urbason Medrate Pulmicort Symbicort Seretide Viani Relvar Trelegy Spiriva Spiolto Ultibro Anoro Onbrez
Atrovent Berodual Berotec Sultanol Ventolin Singulair Nucala Dupixent Xolair Humira Remicade Enbrel Simponi Cimzia
Stelara Cosentyx Taltz Skyrizi Tremfya Rinvoq Olumiant Xeljanz Jyseleca Entyvio MabThera Herceptin Avastin Erbitux
Keytruda Opdivo Yervoy Tecentriq Imfinzi Bavencio Kadcyla Perjeta Phesgo Enhertu Revlimid Velcade Darzalex Imbruvica
Calquence Venclyxto Gleevec Glivec Tasigna Sprycel Ibrance Kisqali Verzenios Tagrisso Xtandi Zytiga Erleada Nubeqa
Lynparza Zejula Prolia Xgeva Aclasta Fosamax Bonviva Forsteo Evenity Neulasta Aranesp Neorecormon Binocrit Eprex
Retacrit Mircera Ferinject Monofer Venofer Ferrlecit Ferro-Sanol Tardyferon
`);
