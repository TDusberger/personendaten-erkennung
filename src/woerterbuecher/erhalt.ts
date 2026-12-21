// Erhaltungslisten gegen falsche Treffer: medizinische Begriffe, die wie Namen aussehen
// oder neben Namen stehen. Eigene Zusammenstellung, Quelle und Lizenz: siehe LIZENZEN.md.
import { liste } from './hilfen.ts';

/**
 * Eigennamen, die in der Medizin als Eponym vorkommen (Krankheiten, Zeichen, Tests,
 * Klassifikationen, anatomische Strukturen). In den Mustern "Morbus X", "X-Syndrom",
 * "X'sche(s)", "X-Zeichen", "nach X", "X-Klassifikation" usw. werden sie nie als Name gewertet.
 */
export const EPONYME = liste(`
Addison Alzheimer Asperger Barrett Basedow Bechterew Behçet Bell Binswanger Bouchard Bourneville Brown-Séquard Budd-Chiari
Burkitt Charcot Chagas Conn Creutzfeldt-Jakob Creutzfeldt Jakob Crohn Cushing Dandy-Walker DiGeorge Down Duchenne Dupuytren
Ehlers-Danlos Ewing Fabry Fallot Gaucher Gilbert Graves Guillain-Barré Hashimoto Hirschsprung Hodgkin Horner Huntington
Kahler Kaposi Kawasaki Klinefelter Korsakow Krukenberg Lyme Marfan Ménière Meniere Morton Osgood-Schlatter Paget
Parkinson Perthes Peyronie Pick Pompe Raynaud Reiter Rett Scheuermann Sjögren Still Sudeck Takayasu Tourette Turner
Waldenström Wegener Wernicke Whipple Willebrand Wilms Wilson Zenker Kayser-Fleischer Kayser Fleischer Calot Douglas
Bauhin Treitz Glisson Langerhans Purkinje Schwann Wharton Bartholin Cowper Eustachi Fallopio Henle Meckel Morgagni
Barthel Glasgow Apgar Karnofsky Gleason Ann-Arbor Ann Arbor Breslow Clark Dukes Child-Pugh Child Pugh Forrest Fontaine
Garden Weber Wagner Tossy Rockwood Salter-Harris Neer Hinchey Lauren Nottingham Bethesda Mallampati Killip Wells
Hamilton Montreal Manchester Ranson Balthazar Bosniak Clavien-Dindo Spetzler Hunt Hess Fisher Fazekas Ashworth Janda
Lasègue Lasegue Babinski Romberg Murphy McBurney Rovsing Blumberg Lachman Kernig Brudzinski Trendelenburg Thompson
Phalen Hoffmann-Tinel Tinel Finkelstein Allen Valsalva Kussmaul Cheyne-Stokes Cheyne Stokes Korotkoff Holter Doppler
Seldinger Whipple Billroth Roux Hartmann Nissen Lichtenstein Shouldice Bassini Kocher Pfannenstiel Lanz Lennert
Ilizarov Kirschner Steinmann Schanz Thomas Foley Swan-Ganz Sengstaken Minnesota Ringer Tyrode Hartmann Kaplan-Meier
Ziehl-Neelsen Ziehl Neelsen Gram Giemsa Papanicolaou Pap Coombs Widal Guthrie Schilling Quick Westergren Bence-Jones
Reed-Sternberg Russell Howell-Jolly Heinz Döhle Auer Pelger-Huët Charcot-Leyden Curschmann Mallory Councilman
Virchow Hippokrates Galen Laennec Korsakoff Wernicke-Korsakoff Gerstmann-Sträussler Lewy Pick Binswanger Meige
Brugada Wolff-Parkinson-White Lown-Ganong-Levine Mobitz Wenckebach Adams-Stokes Takotsubo Löffler Libman-Sacks
Austin Flint Graham Steell Osler Janeway Roth Quincke Musset Duroziez Traube Kerley Fleischner Hampton Westermark
`);

/** Wörter, die direkt vor oder nach einem Eponym stehen und es als medizinischen Begriff ausweisen. */
export const EPONYM_KONTEXT = liste(`
Morbus M. Syndrom Krankheit Erkrankung Zeichen Phänomen Test Score Skala Index Klassifikation Klassifizierung
Einteilung Stadium Stadien Grad Typ Fraktur Ring Kornealring Zelle Zellen Körperchen Linie Punkt Dreieck Raum Gang
Drüse Gesetz Reflex Operation OP Plastik Anastomose Naht Katheter Sonde Lösung Färbung Methode Verfahren Probe
Tumor Sarkom Lymphom Ulkus Divertikel Kontraktur Atrophie Arthritis Thyreoiditis Enzephalopathie Aneurysma Koma
`);

/** Häufige Wirkstoffe (Kleinschreibung beliebig). */
export const WIRKSTOFFE = liste(`
Acetylsalicylsäure ASS Aciclovir Adalimumab Adrenalin Allopurinol Alprazolam Amiodaron Amitriptylin Amlodipin
Amoxicillin Ampicillin Sulbactam Anastrozol Apixaban Aripiprazol Atenolol Atorvastatin Azathioprin Azithromycin
Baclofen Beclometason Bisoprolol Budesonid Bupropion Buprenorphin Candesartan Captopril Carbamazepin Carvedilol
Cefuroxim Ceftriaxon Cetirizin Ciclosporin Ciprofloxacin Citalopram Clarithromycin Clindamycin Clonazepam Clopidogrel
Clozapin Codein Colchicin Cotrimoxazol Dabigatran Dapagliflozin Denosumab Dexamethason Diazepam Diclofenac Digoxin
Digitoxin Dimenhydrinat Dimetinden Diltiazem Donepezil Doxazosin Doxycyclin Duloxetin Edoxaban Empagliflozin Enalapril
Enoxaparin Eplerenon Erythromycin Escitalopram Esomeprazol Etoricoxib Exenatid Ezetimib Fentanyl Fluconazol Fluoxetin
Fondaparinux Formoterol Furosemid Gabapentin Gentamicin Glibenclamid Glimepirid Haloperidol Heparin Hydrochlorothiazid
HCT Hydrocortison Hydromorphon Ibuprofen Indapamid Infliximab Insulin Glargin Lispro Aspart Detemir Degludec Ipratropium
Irbesartan Isosorbid Ivabradin Ketamin Lamotrigin Lansoprazol Lercanidipin Levetiracetam Levodopa Carbidopa Levothyroxin
L-Thyroxin Lidocain Liraglutid Lisinopril Lithium Loperamid Loratadin Lorazepam Losartan Macitentan Magnesium Melperon
Memantin Metamizol Metformin Methotrexat Methylphenidat Metoclopramid Metoprolol Midazolam Mirtazapin Montelukast
Morphin Moxonidin Naloxon Naproxen Nebivolol Nifedipin Nitrendipin Nitroglycerin Glyceroltrinitrat Norepinephrin
Noradrenalin Olanzapin Olmesartan Omeprazol Ondansetron Oxazepam Oxycodon Pantoprazol Paracetamol Paroxetin
Penicillin Penicillamin D-Penicillamin Phenprocoumon Marcumar Pioglitazon Piperacillin Tazobactam Pramipexol Pravastatin
Prednisolon Prednison Pregabalin Promethazin Propofol Propranolol Quetiapin Ramipril Ranitidin Rivaroxaban Risperidon
Rituximab Rosuvastatin Salbutamol Sertralin Sildenafil Simvastatin Sitagliptin Sotalol Spironolacton Sucralfat
Sumatriptan Tamoxifen Tamsulosin Tapentadol Telmisartan Terbutalin Theophyllin Tilidin Ticagrelor Tiotropium Torasemid
Tramadol Trazodon Valproat Valproinsäure Valsartan Vancomycin Venlafaxin Verapamil Vitamin Warfarin Xipamid Zolpidem
Zopiclon Pyridoxin Thiamin Folsäure Cholecalciferol Calcium Kalium Kaliumchlorid Eisen Eisensulfat Ferrum Natrium
Natriumchlorid NaCl Glukose Glucose Albumin Erythropoetin Filgrastim Semaglutid Dulaglutid Tirzepatid Prasugrel
Cefazolin Meropenem Imipenem Linezolid Metronidazol Nitrofurantoin Fosfomycin Rifampicin Isoniazid Ethambutol
Pyrazinamid Ivermectin Mebendazol Oseltamivir Remdesivir Nirmatrelvir Paxlovid Tocilizumab Pembrolizumab Nivolumab
Trastuzumab Bevacizumab Cisplatin Carboplatin Oxaliplatin Paclitaxel Docetaxel Gemcitabin Capecitabin Fluorouracil
Cyclophosphamid Doxorubicin Vincristin Etoposid Imatinib Lenalidomid Bortezomib Daratumumab Hydroxyurea Anagrelid
`);

/** Laborparameter und Messgrößen. */
export const LABORPARAMETER = liste(`
Leukozyten Leukos Erythrozyten Erys Hämoglobin Hb Hämatokrit Hk Hkt Thrombozyten Thrombos MCV MCH MCHC RDW
Neutrophile Lymphozyten Monozyten Eosinophile Basophile Retikulozyten CRP PCT Procalcitonin BSG Kreatinin eGFR GFR
Harnstoff Harnsäure Natrium Kalium Calcium Chlorid Magnesium Phosphat GOT GPT AST ALT Gamma-GT GGT AP LDH CK CK-MB
Troponin hs-Troponin NT-proBNP BNP Bilirubin Albumin Gesamteiweiß Lipase Amylase Glukose Glucose BZ Blutzucker HbA1c
Cholesterin LDL HDL Triglyzeride Triglyceride TSH fT3 fT4 Ferritin Transferrin Eisen Vitamin Folsäure Quick INR PTT
aPTT Fibrinogen D-Dimere D-Dimer Laktat Lactat pH pO2 pCO2 HCO3 BE SpO2 SaO2 Coeruloplasmin Kupfer Zink IgG IgA IgM
IgE PSA CEA CA AFP Ammoniak Myoglobin Haptoglobin Kortisol Cortisol Prolaktin Testosteron Östradiol LH FSH HCG
Urin Urinstatus Sediment Proteinurie Albuminurie Ketone Nitrit Leukozyturie Hämaturie Liquor Zellzahl Promille
`);

/** Gängige medizinische und administrative Abkürzungen, die nie Namen sind. */
export const ABKUERZUNGEN = liste(`
Pat Pt Dx DD Tx Rx Hx Z.n. V.a. Vd. ED EZ AZ KZ RR HF AF SpO2 GCS NRS VAS NYHA CCS ASA BMI EKG Echo TTE TEE MRT CT
cCT cMRT CCT PET Rö Sono Röntgen ENG NLG EEG EMG EVP LP ZVK PVK DK PEG OP Op Narkose ITN LMA ICU IMC ZNA RTW NEF
NAW KTW AHB Reha DRV GKV PKV KV KVNR ICD OPS GOÄ EBM DRG LANR BSNR IK MFA MTA MTL MTRA OA OÄ CA CÄ FA FÄ AA AÄ
PJ PJler Stat. stat. amb. ambulant stationär i.v. i.m. s.c. p.o. s.l. b.B. bB tgl. tägl. mg g kg µg ml l dl mmol
µmol U IE ng pg nl pl mmHg Gy cm mm min h J. Jahre Std. re. li. bds. bds re li o.B. oB unauff. path. KHK AVK pAVK
COPD OSAS CKD DM HTN aHT VHF AA LSB RSB AV-Block STEMI NSTEMI ACS LAE TVT TIA ICB SAB SDH PNP MS ALS RA SLE CED
HWS BWS LWS ISG LWK BWK HWK TEP HTEP KTEP OSG USG ACL VKB HKB RIVA RCX RCA LAD LCA LVEF EF DES BMS PCI PTCA ACVB
GERD ÖGD ERCP MRCP Koloskopie Gastroskopie HbA1c TSH CRP PCT GFR INR PTT NaCl Ringer G5 G10 Hep Clexane
KIS PACS RIS LIS EPA TI VPN IT EDV PC WLAN LAN API HTTP HTTPS URL SQL DB NPE ERROR WARN INFO DEBUG GET POST
`);

/** Diagnose-/Befundwörter, die mit Großbuchstaben beginnen und neben Namen stehen können. */
export const MEDIZINISCHE_WOERTER = liste(`
Diagnose Diagnosen Befund Befunde Anamnese Therapie Medikation Labor Verlauf Procedere Epikrise Beurteilung Empfehlung
Indikation Eingriff Histologie Zytologie Sonographie Sonografie Untersuchung Aufnahme Entlassung Verlegung Übernahme
Konsil Visite Kontrolle Wiedervorstellung Nachsorge Vorstellung Behandlung Operation Narkose Infusion Injektion
Schmerzen Fieber Husten Dyspnoe Übelkeit Erbrechen Schwindel Synkope Sturz Tremor Rigor Parese Ödem Ödeme Exanthem
Hypertonie Hypotonie Tachykardie Bradykardie Vorhofflimmern Infarkt Herzinsuffizienz Diabetes Asthma Pneumonie
Sepsis Infekt Fraktur Kontusion Distorsion Luxation Ruptur Stenose Thrombose Embolie Blutung Anämie Demenz Delir
Depression Psychose Angst Sucht Abhängigkeit Karzinom Tumor Metastase Metastasen Lymphom Leukämie Sarkom Adenom
Zyste Polyp Ulkus Gastritis Kolitis Hepatitis Zirrhose Pankreatitis Cholezystitis Cholezystolithiasis Appendizitis
Divertikulitis Ileus Hernie Nephrolithiasis Pyelonephritis Zystitis Prostata Niereninsuffizienz Dialyse
`);

/**
 * Häufige Diagnosen und Befundbegriffe, wie sie in Familien- und Sozialanamnesen direkt nach einem
 * Verwandtschafts- oder Rollenwort stehen ("Mutter Apoplex", "Vater Gicht"). Nur für diese Kontexte:
 * einige sind zugleich Familiennamen ("Krebs") und bleiben nach "Herr"/"Dr." weiterhin Namen.
 */
export const DIAGNOSE_BEGRIFFE = liste(`
Apoplex Insult Schlaganfall Hirninfarkt Hirnblutung Herzinfarkt Myokardinfarkt Herztod Herzfehler Herzschwäche
Krebs Karzinom Tumor Malignom Sarkom Melanom Lymphom Leukämie Metastasen Brustkrebs Darmkrebs Lungenkrebs
Gicht Rheuma Arthrose Arthritis Osteoporose Migräne Epilepsie Krampfleiden Glaukom Katarakt Makuladegeneration
Adipositas Übergewicht Tuberkulose Schizophrenie Psychose Depression Depressionen Suizid Sucht Alkoholismus
Alkoholabusus Nikotinabusus Drogenabusus Psoriasis Neurodermitis Allergien Allergie Asthma Zöliakie Mukoviszidose
Hämophilie Thrombose Thrombosen Embolie Lungenembolie Aneurysma Bluthochdruck Hypertonus Diabetes Zucker
Demenz Alzheimer Parkinson Polyneuropathie Sklerose Autismus Struma Hypothyreose Hyperthyreose Leberzirrhose
Zirrhose Hepatitis Kolitis Colitis Crohn Sarkoidose Lupus Nierenversagen Dialyse Niereninsuffizienz
Herzinsuffizienz Vorhofflimmern Herzrhythmusstörungen Stoffwechselstörung Fettstoffwechselstörung
Hypercholesterinämie Gerinnungsstörung Anämie Blutarmut Polypen Fehlgeburt Frühgeburt Trisomie gesund verstorben
Abstrich Probe Biopsie Punktat Blutkultur Urinkultur Stuhlprobe Blutprobe Gewebeprobe Blutentnahme
`);
