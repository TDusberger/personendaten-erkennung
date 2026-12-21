// Orte – deutsche Groß- und Mittelstädte (ab ca. 50.000 Einwohner) sowie Hauptstädte der
// Nachbarländer. Eigene Zusammenstellung, Quelle und Lizenz: siehe LIZENZEN.md.
// Kleinere Orte werden über PLZ + Ort und über den Kontext ("wohnhaft in", "X, den …") erkannt.
import { liste } from './hilfen.ts';

export const ORTE = liste(`
Berlin Hamburg München Köln Frankfurt Stuttgart Düsseldorf Leipzig Dortmund Essen Bremen Dresden Hannover Nürnberg
Duisburg Bochum Wuppertal Bielefeld Bonn Münster Mannheim Karlsruhe Augsburg Wiesbaden Mönchengladbach Gelsenkirchen
Aachen Braunschweig Kiel Chemnitz Halle Magdeburg Freiburg Krefeld Mainz Lübeck Erfurt Oberhausen Rostock Kassel
Hagen Potsdam Saarbrücken Hamm Ludwigshafen Oldenburg Mülheim Osnabrück Leverkusen Darmstadt Heidelberg Solingen
Herne Regensburg Neuss Paderborn Ingolstadt Offenbach Fürth Würzburg Ulm Heilbronn Pforzheim Wolfsburg Göttingen
Bottrop Reutlingen Koblenz Bremerhaven Recklinghausen Erlangen Bergisch Gladbach Remscheid Jena Trier Moers Salzgitter
Siegen Hildesheim Gütersloh Kaiserslautern Cottbus Witten Hanau Schwerin Gera Esslingen Ludwigsburg Iserlohn Düren
Zwickau Flensburg Tübingen Ratingen Lünen Villingen-Schwenningen Konstanz Marl Worms Velbert Minden Dessau Neumünster
Norderstedt Delmenhorst Bamberg Viersen Marburg Rheine Wilhelmshaven Gladbeck Lüneburg Troisdorf Dorsten Bayreuth
Detmold Arnsberg Castrop-Rauxel Landshut Brandenburg Lüdenscheid Bocholt Aschaffenburg Celle Kempten Fulda Aalen
Lippstadt Dinslaken Herford Rüsselsheim Kerpen Weimar Neuwied Sindelfingen Plauen Dormagen Neubrandenburg Grevenbroich
Rosenheim Herten Bergheim Friedrichshafen Schwäbisch Gmünd Garbsen Wesel Hürth Offenburg Stralsund Greifswald Unna
Langenfeld Euskirchen Göppingen Frankfurt/Oder Hameln Sankt Augustin Stolberg Eschweiler Hilden Meerbusch Görlitz
Pulheim Waiblingen Baden-Baden Langenhagen Nordhorn Bad Homburg Lingen Ahlen Bad Salzuflen Menden Wolfenbüttel
Schweinfurt Ibbenbüren Gießen Speyer Frankenthal Neustadt Landau Pirmasens Zweibrücken Bruchsal Rastatt Lörrach
Weil Singen Ravensburg Biberach Freising Dachau Passau Straubing Memmingen Kaufbeuren Neu-Ulm Schwabach Ansbach
Wien Graz Linz Salzburg Innsbruck Zürich Basel Bern Genf Lausanne Luzern Straßburg Strasbourg Luxemburg Amsterdam
Rotterdam Brüssel Paris Lyon Prag Warschau Krakau Breslau Danzig Posen Budapest Bukarest Belgrad Zagreb Sarajevo
Istanbul Ankara Izmir Moskau Kiew Minsk Rom Mailand Neapel Madrid Barcelona Lissabon Athen Thessaloniki London
`);
