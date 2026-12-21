// ERZEUGT von scripts/erzeuge-woerterbuecher.ts – nicht von Hand ändern.
// Quelle: Statistisches Bundesamt (Destatis), Gemeindeverzeichnis GV-ISys, Gemeinden in Deutschland
// nach Fläche, Bevölkerung und Postleitzahl, Gebietsstand 31.12.2024.
// Lizenz: Datenlizenz Deutschland – Namensnennung – Version 2.0 (https://www.govdata.de/dl-de/by-2-0).
// Bearbeitung: Zusätze („, Stadt“, Klammern) entfernt, Kurzformen („Frankfurt“ aus „Frankfurt am Main“) ergänzt,
// Städte aus orte.ts ausgelassen, mehrdeutige Namen (gewöhnliches Wort, Name, Fachbegriff, ≤ 4 Buchstaben) getrennt.
// 10959 Gemeinden → 9815 eindeutige und 465 mehrdeutige Namensformen.
import { zeilen } from './hilfen.ts';

/** Gemeindenamen, die praktisch nur als Ort vorkommen: auch ohne Kontext ein Ort. */
export const GEMEINDEN = zeilen(`
Aarbergen
Aasbüttel
Abenberg
Abenberger Wald
Abensberg
Abentheuer
Absberg
Abstatt
Abtsbessingen
Abtsgmünd
Abtsteinach
Abtswind
Abtweiler
Achberg
Achern
Achslach
Achstetten
Achtelsbach
Achterwehr
Achtrup
Adelberg
Adelebsen
Adelheidsdorf
Adelmannsfelden
Adelschlag
Adelsdorf
Adelsheim
Adelshofen
Adelsried
Adelzhausen
Adenau
Adenbach
Adenbüttel
Adendorf
Adlkofen
Admannshagen-Bargeshagen
Adorf/Vogtl.
Aebtissinwisch
Aerzen
Affalterbach
Affing
Affinghausen
Affler
Agathenburg
Agethorst
Aglasterhausen
Ahaus
Ahausen
Ahlbeck
Ahlden
Ahlefeld-Bistensee
Ahlerstedt
Ahlsdorf
Ahlstädt
Ahnatal
Ahneby
Ahnsbeck
Ahnsen
Aholfing
Aholming
Ahorn
Ahorntal
Ahrbrück
Ahrensbök
Ahrensburg
Ahrensfelde
Ahrenshagen-Daskow
Ahrenshöft
Ahrenshoop
Ahrenviöl
Ahrenviölfeld
Aicha vorm Wald
Aichach
Aichelberg
Aichen
Aichhalden
Aichstetten
Aichtal
Aichwald
Aidenbach
Aidhausen
Aidlingen
Aiglsbach
Ailertchen
Aindling
Ainring
Aislingen
Aiterhofen
Aitern
Aitrach
Aitrang
Aland
Albaching
Albbruck
Albersdorf
Albershausen
Albersweiler
Albertshofen
Albessen
Albig
Albisheim
Albsfelde
Albstadt
Aldenhoven
Aldersbach
Aldingen
Alerheim
Alesheim
Aletshausen
Alfdorf
Alfeld
Alfhausen
Alflen
Alfstedt
Alfter
Algermissen
Alheim
Alken
Alkersleben
Alkersum
Allenbach
Allendorf
Allenfeld
Allensbach
Allersberg
Allershausen
Alleshausen
Alling
Allmannshofen
Allmannsweiler
Allmendingen
Allmersbach
Allmersbach im Tal
Allstedt
Almdorf
Almersbach
Alpenrod
Alperstedt
Alpirsbach
Alsbach
Alsbach-Hähnlein
Alsdorf
Alsenz
Alsfeld
Alsheim
Alsleben
Alt Bennebek
Alt Bukow
Alt Duvenstedt
Alt Krenzlin
Alt Meteln
Alt Schwerin
Alt Sührkow
Alt Tellin
Alt Tucheband
Alt Zachun
Alt Zauche-Wußwerk/Stara Niwa-Wózwjerch
Alt-Mölln
Altbach
Altdöbern
Altdorf
Altdorf b.Nürnberg
Altefähr
Alteglofsheim
Altena
Altenahr
Altenbamberg
Altenbeken
Altenberg
Altenberga
Altenberge
Altenbeuthen
Altenbuch
Altenburg
Altendiez
Altendorf
Altenglan
Altenhagen
Altenhausen
Altenhof
Altenholz
Altenkirchen
Altenkrempe
Altenkunstadt
Altenmarkt a.d.Alz
Altenmedingen
Altenmoor
Altenmünster
Altenpleen
Altenriet
Altenstadt
Altenstadt a.d.Waldnaab
Altensteig
Altenthann
Altentreptow
Alterkülz
Altertheim
Altfraunhofen
Althegnenberg
Altheim
Althengstett
Althornbach
Althütte
Althüttendorf
Altkalen
Altlandsberg
Altlay
Altleiningen
Altlußheim
Altmannstein
Altmärkische Höhe
Altmärkische Wische
Altmittweida
Altomünster
Altötting
Altrich
Altrip
Altscheid
Altshausen
Altstrimmig
Altusried
Altwarp
Altweidelbach
Altwigshagen
Alveslohe
Alzenau
Alzey
Am Ettersberg
Am Großen Bruch
Am Großen Rhode
Am Mellensee
Am Ohmberg
Am Salzhaff
Amberg
Amelinghausen
Amerang
Amerdingen
Ammeldingen
Ammeldingen an der Our
Ammeldingen bei Neuerburg
Ammerbuch
Ammerndorf
Ammersbek
Ammersee
Ammerthal
Amöneburg
Amorbach
Ampfing
Amstetten
Amt Creuzburg
Amt Neuhaus
Amt Wachsenburg
Amtsberg
Amtzell
An der Poststraße
An der Schmücke
Andechs
Anderlingen
Andernach
Andervenne
Andisleben
Angelbachtal
Angelburg
Angermünde
Angern
Anhausen
Ankershagen
Anklam
Ankum
Annaberg-Buchholz
Annaburg
Annathaler Wald
Annweiler
Annweiler am Trifels
Anröchte
Anschau
Antdorf
Antrifttal
Antweiler
Anzing
Anzinger Forst
Apelern
Apenburg-Winterfeld
Apensen
Apfeldorf
Apfeltrach
Apolda
Appen
Appenheim
Appenweier
Arbach
Arberg
Aremberg
Arendsee
Arenrath
Arenshausen
Aresing
Argenbühl
Argenschwang
Argenthal
Arholzen
Arkebek
Arlewatt
Armsheim
Armstedt
Armstorf
Arnbruck
Arneburg
Arnis
Arnschwang
Arnsdorf
Arnshöfen
Arnstadt
Arnstein
Arnstorf
Arpsdorf
Arrach
Artern
Artlenburg
Arzbach
Arzberg
Arzfeld
Asbach
Asbach-Bäumenheim
Asbach-Sickenberg
Ascha
Aschau a.Inn
Aschau i.Chiemgau
Aschbach
Ascheberg
Ascheffel
Aschersleben
Aschheim
Asendorf
Aspach
Asperg
Aspisheim
Assamstadt
Asselfingen
Aßlar
Aßling
Astert
Attendorn
Attenhausen
Attenhofen
Attenkirchen
Attenweiler
Atting
Atzelgift
Au am Rhein
Au i.d.Hallertau
Aubstadt
Auderath
Aue-Bad Schlema
Auengrund
Auenwald
Auerbach i.d.OPf.
Auerbach/Vogtl.
Auetal
Aufhausen
Aufseß
Auggen
Augustdorf
Augustusburg
Auhagen
Auhausen
Aukrug
Aulendorf
Auma-Weidatal
Aumühle
Aura a.d.Saale
Aura i.Sinngrund
Aurach
Aurachtal
Aurich
Ausacker
Außernzell
Auufer
Auw an der Kyll
Auw bei Prüm
Auwald
Aventoft
Averlak
Axstedt
Aying
Aystetten
Baabe
Baar-Ebenhausen
Babenhausen
Babensham
Bach a.d.Donau
Bacharach
Bachenberg
Bachhagel
Bächingen a.d.Brenz
Backnang
Bad Abbach
Bad Aibling
Bad Alexandersbad
Bad Arolsen
Bad Bayersoien
Bad Bellingen
Bad Belzig
Bad Bentheim
Bad Bergzabern
Bad Berka
Bad Berleburg
Bad Berneck i.Fichtelgebirge
Bad Bertrich
Bad Bevensen
Bad Bibra
Bad Birnbach
Bad Blankenburg
Bad Bocklet
Bad Bodenteich
Bad Boll
Bad Brambach
Bad Bramstedt
Bad Breisig
Bad Brückenau
Bad Buchau
Bad Camberg
Bad Ditzenbach
Bad Doberan
Bad Driburg
Bad Düben
Bad Dürkheim
Bad Dürrenberg
Bad Dürrheim
Bad Eilsen
Bad Elster
Bad Ems
Bad Emstal
Bad Endbach
Bad Endorf
Bad Essen
Bad Fallingbostel
Bad Feilnbach
Bad Frankenhausen/Kyffhäuser
Bad Freienwalde
Bad Friedrichshall
Bad Füssing
Bad Gandersheim
Bad Gottleuba-Berggießhübel
Bad Griesbach i.Rottal
Bad Grönenbach
Bad Grund
Bad Harzburg
Bad Heilbrunn
Bad Herrenalb
Bad Hersfeld
Bad Hindelang
Bad Homburg v. d. Höhe
Bad Honnef
Bad Hönningen
Bad Iburg
Bad Karlshafen
Bad Kissingen
Bad Kleinen
Bad Klosterlausnitz
Bad Kohlgrub
Bad König
Bad Königshofen i.Grabfeld
Bad Köstritz
Bad Kötzting
Bad Kreuznach
Bad Krozingen
Bad Laasphe
Bad Laer
Bad Langensalza
Bad Lauchstädt
Bad Lausick
Bad Lauterberg
Bad Lauterberg im Harz
Bad Liebenstein
Bad Liebenwerda
Bad Liebenzell
Bad Lippspringe
Bad Lobenstein
Bad Marienberg
Bad Mergentheim
Bad Münder
Bad Münder am Deister
Bad Münstereifel
Bad Muskau / Mužakow
Bad Nauheim
Bad Nenndorf
Bad Neualbenreuth
Bad Neuenahr-Ahrweiler
Bad Neustadt a.d.Saale
Bad Oeynhausen
Bad Oldesloe
Bad Orb
Bad Peterstal-Griesbach
Bad Pyrmont
Bad Rappenau
Bad Reichenhall
Bad Rippoldsau-Schapbach
Bad Rodach
Bad Rothenfelde
Bad Saarow
Bad Sachsa
Bad Säckingen
Bad Salzdetfurth
Bad Salzschlirf
Bad Salzuflen
Bad Salzungen
Bad Sassendorf
Bad Saulgau
Bad Schandau
Bad Schmiedeberg
Bad Schönborn
Bad Schussenried
Bad Schwalbach
Bad Schwartau
Bad Segeberg
Bad Sobernheim
Bad Soden
Bad Soden am Taunus
Bad Soden-Salmünster
Bad Sooden-Allendorf
Bad Staffelstein
Bad Steben
Bad Sulza
Bad Sülze
Bad Tabarz
Bad Teinach-Zavelstein
Bad Tennstedt
Bad Tölz
Bad Überkingen
Bad Urach
Bad Vilbel
Bad Waldsee
Bad Wiessee
Bad Wildbad
Bad Wildungen
Bad Wilsnack
Bad Wimpfen
Bad Windsheim
Bad Wörishofen
Bad Wünnenberg
Bad Wurzach
Bad Zwesten
Bad Zwischenahn
Badbergen
Baddeckenstedt
Badem
Badendorf
Badenhard
Badenheim
Badenweiler
Baesweiler
Bahlingen
Bahlingen am Kaiserstuhl
Bahrdorf
Bahrenborstel
Bahrenfleth
Bahrenhof
Bahretal
Baienfurt
Baierbach
Baierbrunn
Baiern
Baiersbronn
Baiersdorf
Baindt
Baisweil
Bakum
Bälau
Balderschwang
Baldringen
Balduinstein
Balesfeld
Balge
Balgheim
Balgstädt
Balingen
Balje
Ballendorf
Ballenstedt
Ballhausen
Ballrechten-Dottingen
Ballstedt
Balow
Baltmannsweiler
Baltrum
Balve
Balzhausen
Balzheim
Bammental
Bandelin
Bandenitz
Bannberscheid
Bannewitz
Banzkow
Barbelroth
Barbing
Barby
Barchfeld-Immelborn
Bardowick
Bärenbach
Barenburg
Barendorf
Bärenstein
Bärenthal
Bargenstedt
Bargfeld-Stegen
Bargischow
Bargstall
Bargstedt
Bargteheide
Bargum
Barkelsby
Barkenholm
Barkhagen
Barleben
Barlt
Barmissen
Barmstedt
Bärnau
Barnekow
Barnin
Barnitz
Barnstädt
Barnstedt
Barnstorf
Barnstorf-Warle
Barntrup
Barsbek
Barsbüttel
Barsinghausen
Barßel
Bartenshagen-Parkentin
Bartholomä
Bartow
Barum
Baruth/Mark
Barver
Barwedel
Barweiler
Bärweiler
Basberg
Basdahl
Bassenheim
Bassum
Bastheim
Basthorst
Bastorf
Battenberg
Battweiler
Baudenbach
Bauler
Baumgarten
Baumholder
Baunach
Baunatal
Bausendorf
Baustert
Bautzen / Budyšin
Bawinkel
Bayerbach
Bayerbach b.Ergoldsbach
Bayerfeld-Steckweiler
Bayerisch Eisenstein
Bayerisch Gmain
Bayrischzell
Bebensee
Bebra
Becheln
Bechenheim
Becherbach
Becherbach bei Kirn
Bechhofen
Bechstedt
Bechtheim
Bechtolsheim
Bechtsrieth
Beckdorf
Beckedorf
Beckeln
Beckingen
Beckum
Bedburg
Bedburg-Hau
Bedesbach
Beedenbostel
Beelen
Beelitz
Beendorf
Beeskow
Beesten
Beetzendorf
Beetzsee
Beetzseeheide
Beggerow
Behlendorf
Behren-Lübchin
Behrendorf
Behrenhoff
Behrensdorf
Behringersdorfer Forst
Beidenfleth
Beiersdorf
Beiersdorf-Freudenberg
Beierstedt
Beilingen
Beilngries
Beilrode
Beilstein
Beimerstetten
Beindersheim
Beinerstadt
Beinhausen
Bekdorf
Bekmünde
Bekond
Belau
Beldorf
Belgern-Schildau
Belgershain
Belgweiler
Bellenberg
Bellingen
Bellstedt
Belrieth
Belsch
Beltheim
Belum
Bempflingen
Bendestorf
Bendfeld
Bendorf
Benediktbeuern
Bengerstorf
Benitz
Benndorf
Bennewitz
Bennhausen
Benningen
Benningen am Neckar
Bensdorf
Bensheim
Bentwisch
Bentzin
Benzweiler
Beratzhausen
Berching
Berchtesgaden
Bereborn
Berenbach
Berg b.Neumarkt i.d.OPf.
Berg im Gau
Berga
Berga-Wünschendorf
Bergatreute
Bergen an der Dumme
Bergen auf Rügen
Bergenhausen
Bergenhusen
Bergewöhrden
Bergfeld
Berghaupten
Berghausen
Bergholz
Berghülen
Bergisch Gladbach
Bergkamen
Bergkirchen
Berglangenbach
Berglen
Berglern
Berglicht
Bergneustadt
Bergrheinfeld
Bergtheim
Bergweiler
Beringstedt
Berka v. d. Hainich
Berkatal
Berkenbrück
Berkenthin
Berkheim
Berkoth
Berlingen
Berlingerode
Bermatingen
Bermel
Bermersheim
Bermersheim vor der Höhe
Bernau
Bernau a.Chiemsee
Bernau bei Berlin
Bernau im Schwarzwald
Bernbeuren
Berndorf
Berndroth
Berne
Berngau
Bernhardswald
Bernitt
Bernkastel-Kues
Bernried
Bernried am Starnberger See
Bernsdorf
Bernstadt
Bernstadt a. d. Eigen
Bernstorf
Berod
Berod bei Hachenburg
Berod bei Wallmerod
Berscheid
Berschweiler
Berschweiler bei Baumholder
Berschweiler bei Kirn
Bersenbrück
Bersteland
Bertsdorf-Hörnitz
Berumbur
Berzhahn
Berzhausen
Beschendorf
Besdorf
Beselich
Besenthal
Beseritz
Besigheim
Bessenbach
Bestensee
Bestwig
Bethenhausen
Betteldorf
Bettendorf
Bettenfeld
Bettingen
Betzdorf
Betzendorf
Betzenstein
Betzenweiler
Betzigau
Beulich
Beuren
Beuron
Beutelsbach
Bevern
Beverstedt
Beverungen
Bexbach
Biberach an der Riß
Biberbach
Bibertal
Biblis
Bibow
Bibra
Biburg
Bichl
Bickenbach
Bickendorf
Bidingen
Biebelnheim
Biebelried
Biebelsheim
Bieberehren
Biebergemünd
Biebern
Biebertal
Biebesheim
Biebesheim am Rhein
Biebrich
Biedenkopf
Biederbach
Biederitz
Biedershausen
Biedesheim
Biendorf
Bienenbüttel
Bienstädt
Biersdorf
Biersdorf am See
Biesdorf
Biesenthal
Biessenhofen
Bietigheim
Bietigheim-Bissingen
Bilkheim
Billerbeck
Billigheim
Billigheim-Ingenheim
Bilsen
Bilshausen
Bimöhlen
Binau
Bindlach
Bingen
Bingen am Rhein
Binningen
Binsfeld
Binswangen
Binzen
Bippen
Birenbach
Birgel
Birgland
Birkach
Birken-Honigsessen
Birkenau
Birkenbeul
Birkenfeld
Birkenheide
Birkenhördt
Birkenwerder
Birkheim
Birkweiler
Birlenbach
Birnbach
Birnbaum
Birresborn
Birstein
Birtlingen
Bischberg
Bischbrunn
Bischheim
Bischoffen
Bischofrod
Bischofroda
Bischofsgrün
Bischofsgrüner Forst
Bischofsheim
Bischofsheim i.d.Rhön
Bischofsmais
Bischofswerda
Bischofswiesen
Bischweier
Bisingen
Bismark
Bispingen
Bissee
Bissendorf
Bissersheim
Bissingen
Bissingen an der Teck
Bisterschied
Bitburg
Bitterfeld-Wolfen
Bitzen
Blaibach
Blaichach
Blankenbach
Blankenberg
Blankenburg
Blankenfelde-Mahlow
Blankenhagen
Blankenhain
Blankenheim
Blankenhof
Blankenrath
Blankensee
Blaubach
Blaubeuren
Blaufelden
Blaustein
Bleckede
Bleckhausen
Bleialf
Bleicherode
Blekendorf
Blesewitz
Bleyen-Genschmar
Bliedersdorf
Bliesdorf
Blieskastel
Bliestorf
Blievenstorf
Blindheim
Blomberg
Blomesche Wildnis
Blowatz
Blumenholz
Blumenthal
Blunk
Bobeck
Bobenheim
Bobenheim am Berg
Bobenheim-Roxheim
Bobenthal
Böbing
Bobingen
Böbingen
Böbingen an der Rems
Bobitz
Böblingen
Böbrach
Bobritzsch-Hilbersdorf
Bobzin
Böchingen
Bocka
Bockau
Bockenau
Bockenem
Bockenheim
Bockenheim an der Weinstraße
Bockhorst
Bodelshausen
Bodelwitz
Bodenbach
Bodenfelde
Bodenheim
Bodenkirchen
Bodenmais
Bodenrode-Westhausen
Bodensee
Bodenwerder
Bodenwöhr
Bodman-Ludwigshafen
Bodnegg
Bodolz
Boffzen
Bogel
Böhen
Böhl-Iggelheim
Böhlen
Böhme
Böhmenkirch
Böhmfeld
Bohmstedt
Bohmte
Böhnhusen
Boiensdorf
Boitze
Boitzenburger Land
Boizenburg/ Elbe
Bokel
Bokelrehm
Bokensdorf
Bokholt-Hanredder
Bokhorst
Böklund
Boksee
Bolanden
Boldekow
Böllen
Bollenbach
Böllenborn
Bollendorf
Bollewick
Bollingstedt
Bollschweil
Bölsberg
Bolsterlang
Boltenhagen
Bondelum
Bondorf
Bönebüttel
Bonefeld
Bönen
Bonerath
Bongard
Bonndorf
Bonndorf im Schwarzwald
Bönnigheim
Bönningstedt
Bonstetten
Boock
Boostedt
Bopfingen
Boppard
Borchen
Börde-Hakel
Bördeaue
Bördeland
Bordelum
Bordesholm
Boren
Börfink
Borgdorf-Seedorf
Borgentreich
Börger
Börgerende-Rethwisch
Borgholzhausen
Borgstedt
Borgsum
Borgwedel
Borken
Borkheide
Borkow
Borkum
Borkwalde
Borler
Born a. Darß
Borna
Borne
Bornhagen
Bornheim
Bornholt
Bornhöved
Bornich
Börnichen/Erzgeb.
Börnsen
Bornstedt
Borod
Borrentin
Börrstadt
Börsborn
Borsdorf
Borsfleth
Börslingen
Börßum
Borstel
Borstel-Hohenraden
Borstorf
Börtlingen
Borxleben
Bosau
Bosbüll
Bösdorf
Bösel
Bosenbach
Bösenbrunn
Bösingen
Bösleben-Wüllersleben
Bötersen
Bothel
Bothkamp
Bottenbach
Böttingen
Bötzingen
Bovenau
Bovenden
Boxberg
Boxberg/O.L. / Hamor
Böxlund
Braak
Brachbach
Brachtendorf
Brachttal
Brackel
Brackenheim
Braderup
Brahlstorf
Brahmenau
Brake
Brakel
Brammer
Bramsche
Bramstedtlund
Brand-Erbisdorf
Brande-Hörnerkirchen
Brandenburg an der Havel
Brandis
Brandscheid
Brannenburg
Braubach
Brauneberg
Braunfels
Braunichswalde
Braunlage
Bräunlingen
Braunsbach
Braunsbedra
Braunshorn
Braunweiler
Brauweiler
Breckerfeld
Breddenberg
Breddin
Breddorf
Bredenbek
Bredenfelde
Bredstedt
Breege
Breese
Breesen
Brehme
Breidenbach
Breiholz
Breisach
Breisach am Rhein
Breitbrunn
Breitbrunn a.Chiemsee
Breitenau
Breitenbach
Breitenbach a. Herzberg
Breitenberg
Breitenbrunn
Breitenbrunn/Erzgeb.
Breitenburg
Breitenfelde
Breitengüßbach
Breitengüßbacher Forst
Breitenheim
Breitenthal
Breitenworbis
Breitingen
Breitnau
Breitscheid
Breitscheidt
Breitungen/Werra
Brekendorf
Breklum
Bremberg
Bremervörde
Bremm
Bremsnitz
Brenk
Brennberg
Brensbach
Brenz
Bresegard
Bresegard bei Eldena
Bresegard bei Picher
Bretten
Bretthausen
Bretzenheim
Bretzfeld
Breuberg
Breuna
Breunigweiler
Brevörde
Breydin
Brickeln
Briedel
Brieden
Briedern
Brieselang
Briesen
Briesen/Brjazyna
Brieskow-Finkenheerd
Brietlingen
Brietzig
Brigachtal
Briggow
Brilon
Brimingen
Brinjahe
Brinkum
Britz
Bröbberow
Brockel
Bröckel
Brockscheid
Brockum
Brodenbach
Brodersby
Brodersby-Goltoft
Brodersdorf
Broderstorf
Brohl
Brohl-Lützing
Brokdorf
Brokstedt
Brombachtal
Brome
Bronkow
Bröthen
Brotterode-Trusetal
Bruchertseifen
Bruchhausen
Bruchhausen-Vilsen
Bruchköbel
Bruchmühlbach-Miesau
Bruchstedt
Bruchweiler
Bruchweiler-Bärenbach
Bruck
Brück
Bruck i.d.OPf.
Bruckberg
Brücken-Hackpfüffel
Bruckmühl
Brücktal
Brüel
Brügge
Brüggen
Brühl
Brunn
Brünn/Thür.
Brunnthal
Brunow
Brunsbek
Brunsbüttel
Brunsleberfeld
Brunsmark
Brunstorf
Brünzow
Bruschied
Brüsewitz
Brüssow
Bruttig-Fankel
Bubach
Bubenheim
Bubenreuth
Bubesheim
Buborn
Bubsheim
Buch a.Buchrain
Buch a.Erlbach
Buch a.Wald
Bucha
Buchbach
Buchbrunn
Buchdorf
Büchel
Büchen
Buchenbach
Büchenbach
Buchenberg
Büchenbeuren
Buchet
Buchfart
Buchheim
Buchhofen
Buchholz in der Nordheide
Buchhorst
Büchlberg
Buchloe
Buckautal
Bückeburg
Buckenhof
Buckenhofer Forst
Buckow
Büdelsdorf
Budenbach
Budenheim
Büdesheim
Büdingen
Büdlich
Bugewitz
Buggenhagen
Buggingen
Buhla
Buhlenberg
Bühlertal
Bühlertann
Bühlerzell
Bühnsdorf
Bühren
Bülkau
Bullay
Bullenkuhlen
Bülow
Bülstedt
Bülstringen
Bünde
Bundenbach
Bundenthal
Bundorf
Bundorfer Forst
Bünsdorf
Bunsoh
Burbach
Bürdenbach
Büren
Burg /Bórkowy
Burg Stargard
Burgau
Burgberg i.Allgäu
Burgbernheim
Burgbrohl
Burgdorf
Burgebrach
Bürgel
Bürgerwald
Burggen
Burghaslach
Burghaun
Burghausen
Burgheim
Burgjoß
Burgkirchen a.d.Alz
Burgkunstadt
Burglahr
Burglauer
Burglengenfeld
Burgoberbach
Burgpreppach
Burgrieden
Burgsalach
Burgschwalbach
Burgsinn
Burgsponheim
Burgstädt
Bürgstadt
Burgstall
Burgstetten
Burgthann
Burgwald
Burgwalde
Burgwallbacher Forst
Burgwedel
Burgwindheim
Burkardroth
Burkau / Porchow
Burkhardtsdorf
Burladingen
Burow
Burrweiler
Burscheid
Bürstadt
Burtenbach
Burtscheid
Burweg
Buschvitz
Busdorf
Buseck
Busenberg
Busenhausen
Busenwurth
Büsingen
Büsingen am Hochrhein
Büsum
Büsumer Deichhausen
Butjadingen
Bütow
Büttel
Büttelborn
Buttenheim
Buttenwiesen
Bütthard
Buttlar
Buttstädt
Büttstedt
Butzbach
Butzow
Bützow
Buxheim
Buxtehude
Byhleguhre-Byhlen/Beła Góra-Bělin
Caaschwitz
Cadenberge
Cadolzburg
Calau/Kalawa
Calbe
Calberlah
Calden
Callbach
Callenberg
Callenberger Forst-West
Calvörde
Cambs
Cammin
Cappeln
Carinerland
Carlow
Carlsberg
Carmzow-Wallmow
Carpin
Casekow
Castell
Cavertitz
Chamerau
Charlottenberg
Chieming
Chiemsee
Chorin
Christes
Christiansholm
Christinenthal
Clausen
Claußnitz
Clausthal-Zellerfeld
Cleebronn
Clenze
Clingen
Cloppenburg
Coburg
Cochem
Coesfeld
Cölbe
Colbitz
Colditz
Collenberg
Colmberg
Colnrade
Cölpin
Contwig
Coppenbrügge
Cornberg
Coswig
Cottbus/Chóśebuz
Crailsheim
Cramberg
Cramme
Cramonshagen
Creglingen
Cremlingen
Creußen
Crimla
Crimmitschau
Crinitz
Crinitzberg
Crivitz
Cronenberg
Crossen
Crossen an der Elster
Crostwitz / Chrósćicy
Crottendorf
Cumlosen
Cunewalde
Cursdorf
Cuxhaven
Daaden
Dabel
Dabergotz
Daberkow
Dachsbach
Dachsberg
Dachsenhausen
Dachwig
Dackenheim
Dackscheid
Dagebüll
Dägeling
Dahlem
Dahlen
Dahlenburg
Dahlheim
Dahlum
Dahme
Dahme/Mark
Dahmen
Dahmetal
Dahmker
Dahnen
Dähre
Daisendorf
Daiting
Dalberg
Dalberg-Wendelstorf
Daldorf
Daleiden
Dalheim
Dalkendorf
Dalldorf
Dallgow-Döberitz
Dambach
Dambeck
Damendorf
Damflos
Damlos
Dammbach
Dammfleth
Damnatz
Damscheid
Damsdorf
Damshagen
Dänischenhagen
Dankerath
Dannau
Danndorf
Dannenberg
Dannenfels
Dannewerk
Dannstadt-Schauernheim
Dargelin
Dargen
Dargun
Darscheid
Darstein
Dasburg
Dasing
Dassel
Dassendorf
Dassow
Dätgen
Dattenberg
Datzeroth
Datzetal
Daubach
Dauchingen
Dausenau
Dautmergen
Dautphetal
Dauwelshausen
Daxweiler
Dechenwald
Dechow
Deckenpfronn
Dedelstorf
Dedenbach
Deensen
Deesbach
Deesen
Deggendorf
Deggenhausertal
Deggingen
Deidesheim
Deilingen
Deimberg
Deining
Deiningen
Deinste
Deinstedt
Deisenhausen
Deißlingen
Deizisau
Delbrück
Delingsdorf
Delitzsch
Dellfeld
Delligsen
Dellstedt
Delve
Demen
Demerath
Demitz-Thumitz
Demmin
Denkendorf
Denkingen
Denklingen
Denkte
Dennheritz
Dennweiler-Frohnbach
Densborn
Dentlein a.Forst
Denzlingen
Derental
Dermbach
Dernau
Dernbach
Dersau
Derschen
Dersekow
Dersenow
Dersum
Desloch
Dessau-Roßlau
Dessighofen
Detern
Dettelbach
Dettenhausen
Dettenheim
Dettighofen
Dettingen
Dettingen an der Erms
Dettingen an der Iller
Dettingen unter Teck
Dettmannsdorf
Dettum
Detzem
Deudesfeld
Deuerling
Deuselbach
Deutsch Evern
Deutschneudorf
Dexheim
Deyelsdorf
Dhronecken
Dichtelbach
Dickel
Dickendorf
Dickenschied
Dickesbach
Didderse
Diebach
Dieblich
Dieburg
Diedorf
Diefenbach
Diekholzen
Diekhusen-Fahrstedt
Dielheim
Dielkirchen
Dielmissen
Diemelsee
Diemelstadt
Dienethal
Dienheim
Diensdorf-Radlow
Dienstweiler
Diepenau
Diepholz
Diera-Zehren
Dierbach
Dierdorf
Dierfeld
Dierhagen
Dierscheid
Diesdorf
Diespeck
Dießen
Dießen am Ammersee
Dietenheim
Dietenhofen
Dieterode
Dietersburg
Dietersheim
Dieterskirchen
Dietfurt a.d.Altmühl
Diethardt
Dietingen
Dietmannsried
Dietramszell
Dietrichingen
Dietzenbach
Dietzenrode/Vatterode
Dietzhölztal
Dillenburg
Dillendorf
Dillingen a.d.Donau
Dillingen/ Saar
Dillstädt
Dimbach
Dingdorf
Dingelstädt
Dingolfing
Dingolshausen
Dingsleben
Dinkelsbühl
Dinkelscherben
Dinklage
Dintesheim
Dipperz
Dippoldiswalde
Dirlewang
Dirmstein
Dischingen
Dissen
Dissen am Teutoburger Wald
Dissen-Striesow/Dešno-Strjažow
Ditfurt
Ditscheid
Dittelbrunn
Dittelsheim-Heßloch
Dittenheim
Dittersdorf
Dittweiler
Ditzingen
Divitz-Spoldershagen
Dobbertin
Dobbin-Linstow
Dobel
Döbeln
Doberlug-Kirchhain
Döbern/Derbno
Doberschau-Gaußig / Dobruša-Huska
Doberschütz
Dobersdorf
Dobin
Dobin am See
Dobitschen
Döbritschen
Döbritz
Dockendorf
Dockweiler
Dodenburg
Dogern
Döhlau
Dohm-Lammersdorf
Dohma
Dohna
Dohren
Dolgen
Dolgen am See
Dolgesheim
Dollern
Dollerup
Dollnstein
Döllstädt
Dombühl
Dömitz
Dommershausen
Dommitzsch
Domsühl
Donaueschingen
Donaustauf
Donauwörth
Donnersdorf
Donsieders
Donzdorf
Dörentrup
Dorf Mecklenburg
Dorfchemnitz
Dorfen
Dorfhain
Dörfles-Esbach
Dorfprozelten
Dormettingen
Dormitz
Dormitzer Forst
Dorn-Dürkheim
Dörnberg
Dornburg
Dornburg-Camburg
Dornhan
Dornheim
Dornholzhausen
Dörnick
Dornstadt
Dornstadt-Linkersbaindt
Dornstetten
Dornum
Dörpen
Dörphof
Dörpling
Dörpstedt
Dörrebach
Dörrenbach
Dörrmoschel
Dörscheid
Dörsdorf
Dorsel
Dorsheim
Dorstadt
Dörth
Dörverden
Dörzbach
Döschnitz
Dossenheim
Dötlingen
Dotternhausen
Döttesfeld
Drachhausen/Hochoza
Drachselsried
Drackenstein
Drage
Dragun
Drahnsdorf
Drakenburg
Dransfeld
Dranske
Drebach
Drebber
Drebkau/Drjowk
Drechow
Drees
Dreetz
Dreggers
Drehnow/Drjenow
Dreieich
Dreifelden
Dreiheide
Dreikirchen
Dreis
Dreis-Brück
Dreisbach
Dreisen
Dreistelzer Forst
Dreitzsch
Drelsdorf
Drensteinfurt
Drentwede
Dreschvitz
Drestedt
Driedorf
Drochtersen
Drognitz
Drolshagen
Droyßig
Düchelsdorf
Ducherow
Duchroth
Dudeldorf
Düdenbüttel
Dudenhofen
Duderstadt
Duggendorf
Duingen
Dülmen
Dummerstorf
Dümpelfeld
Dünfus
Düngenheim
Dunningen
Dünsen
Dunsum
Dunum
Dunzweiler
Duppach
Durach
Durbach
Dürbheim
Durchhausen
Durlangen
Dürmentingen
Durmersheim
Dürnau
Dürnbucher Forst
Dürrhennersdorf
Dürrholz
Dürrlauingen
Dürrröhrsdorf-Dittersbach
Dürrwangen
Dußlingen
Duvensee
Ebeleben
Ebelsbach
Ebensfeld
Ebenweiler
Eberbach
Eberdingen
Eberfing
Ebergötzen
Eberhardzell
Ebermannsdorf
Ebermannstadt
Ebern
Ebernhahn
Ebersbach
Ebersbach an der Fils
Ebersbach-Musbach
Ebersbach-Neugersdorf
Ebersberg
Ebersberger Forst
Ebersburg
Ebersdorf
Ebersdorf b.Coburg
Ebershausen
Ebershauser-Nattenhauser Wald
Eberstadt
Eberstedt
Eberswalde
Ebertshausen
Ebertsheim
Ebhausen
Ebnath
Ebrach
Ebracher Forst
Ebringen
Ebsdorfergrund
Ebstorf
Echem
Eching
Eching am Ammersee
Echternacherbrück
Echtershausen
Echzell
Eckartsberga
Eckelsheim
Eckenroth
Eckental
Eckernförde
Eckersdorf
Eckersweiler
Eckfeld
Ecklak
Ecklingerode
Eckstedt
Eddelak
Edelsfeld
Edemissen
Edenkoben
Ederheim
Edermünde
Edersleben
Edertal
Edesheim
Edewecht
Ediger-Eller
Edingen-Neckarhausen
Edling
Effelder
Effeltrich
Efringen-Kirchen
Egeln
Egelsbach
Egenhausen
Egenhofen
Egesheim
Egestorf
Egg a.d.Günz
Eggebek
Eggenfelden
Eggenstein-Leopoldshafen
Eggenthal
Eggermühlen
Eggesin
Eggingen
Egglham
Egglkofen
Eggolsheim
Eggstätt
Eggstedt
Eging a.See
Eglfing
Eglhartinger Forst
Egling
Egling a.d.Paar
Egloffstein
Egmating
Egweil
Ehekirchen
Ehingen
Ehingen a.Ries
Ehlenz
Ehlscheid
Ehndorf
Ehningen
Ehra-Lessien
Ehrenberg
Ehrenburg
Ehrenfriedersdorf
Ehrenkirchen
Ehringshausen
Ehweiler
Eibelstadt
Eibenstock
Eichelhardt
Eichenau
Eichenbach
Eichenberg
Eichenbühl
Eichendorf
Eichenzell
Eichigt
Eichstätt
Eichstedt
Eichstegen
Eichstetten
Eichstetten am Kaiserstuhl
Eichwald
Eichwalde
Eickeloh
Eicklingen
Eigeltingen
Eilenburg
Eilscheid
Eilsleben
Eimeldingen
Eimen
Eimke
Eimsheim
Einbeck
Eineborn
Einhaus
Einhausen
Einöllen
Einselthum
Eiselfing
Eisenach
Eisenbach
Eisenberg
Eisendorf
Eisenheim
Eisenhüttenstadt
Eisenschmitt
Eisfeld
Eisighofen
Eisingen
Eisleben
Eislingen/Fils
Eitelborn
Eitensheim
Eiterfeld
Eitorf
Eitting
Eixen
Elbe-Parey
Elben
Elbingen
Elbingerode
Elbtal
Elchesheim-Illingen
Elchingen
Elchweiler
Eldena
Eldetal
Eldingen
Elfershausen
Elgersburg
Elisabeth-Sophien-Koog
Elkenroth
Elleben
Ellefeld
Ellenberg
Ellenhausen
Ellenz-Poltersdorf
Ellerau
Ellerbek
Ellerdorf
Ellerhoop
Ellern
Ellerstadt
Ellgau
Ellhofen
Ellhöft
Ellingen
Ellingshausen
Ellingstedt
Ellrich
Ellscheid
Ellwangen
Ellweiler
Ellzee
Elmenhorst
Elmenhorst/Lichtenhagen
Elmshorn
Elmstein
Elpersbüttel
Elsdorf
Elsdorf-Westermühlen
Elsendorf
Elsenfeld
Elsfleth
Elskop
Elsnig
Elsoff
Elsteraue
Elsterberg
Elsterheide / Halštrowska Hola
Elstertrebnitz
Elsterwerda
Elstra / Halštrow
Elterlein
Eltmann
Eltville
Eltville am Rhein
Elxleben
Elzach
Elztal
Elzweiler
Embsen
Embühren
Emden
Emeringen
Emerkingen
Emersacker
Emkendorf
Emleben
Emlichheim
Emmelbaum
Emmelsbüll-Horsbüll
Emmelshausen
Emmendingen
Emmendorf
Emmerich
Emmerich am Rhein
Emmering
Emmerthal
Emmerting
Emmerzhausen
Emmingen-Liptingen
Empfertshausen
Emsbüren
Emsdetten
Emskirchen
Emstek
Emtinghausen
Emtmannsberg
Endingen
Endingen am Kaiserstuhl
Endlichhofen
Endschütz
Engden
Enge-Sande
Engelbrechtsche Wildnis
Engelsberg
Engelsbrand
Engelschoff
Engelskirchen
Engelstadt
Engelthal
Engelthaler Forst
Engstingen
Eningen
Eningen unter Achalm
Enkenbach-Alsenborn
Enkirch
Ennepetal
Ennigerloh
Ensch
Ensdorf
Ensheim
Enspel
Enzen
Enzklösterle
Epenwöhrden
Epfenbach
Epfendorf
Eppelborn
Eppelheim
Eppelsheim
Eppenberg
Eppenbrunn
Eppendorf
Eppenrod
Eppenschlag
Eppertshausen
Eppingen
Eppishausen
Eppstein
Erbach
Erbendorf
Erbenhausen
Erbes-Büdesheim
Erdesbach
Erding
Erdmannhausen
Erdweg
Eresing
Erfde
Erftstadt
Erfweiler
Ergersheim
Ergeshausen
Ergolding
Ergoldsbach
Erharting
Ering
Eriskirch
Erkelenz
Erkenbrechtsweiler
Erkerode
Erkheim
Erkner
Erkrath
Erlabrunn
Erlau
Erlbach
Erlenbach
Erlenbach a.Main
Erlenbach b.Marktheidenfeld
Erlenbach bei Dahn
Erlenbach bei Kandel
Erlenmoos
Erlensee
Erlenstegener Forst
Erligheim
Ermershausen
Erndtebrück
Ernsgaden
Ernzen
Erolzheim
Erpel
Erpolzheim
Ersfeld
Ertingen
Erwitte
Erxleben
Erzenhausen
Erzhausen
Eschach
Eschau
Eschbach
Eschborn
Eschbronn
Esche
Escheburg
Eschede
Eschelbronn
Eschenbach
Eschenbach i.d.OPf.
Eschenbergen
Eschenburg
Eschenlohe
Eschershausen
Eschfeld
Eschlkam
Eschwege
Esens
Esgrus
Eslarn
Eslohe
Espelkamp
Espenau
Eßbach
Essel
Esselbach
Esselborn
Essenbach
Essenheim
Essing
Essingen
Esslingen am Neckar
Eßweiler
Estenfeld
Esterholz
Esterwegen
Esthal
Estorf
Etgert
Etschberg
Ettal
Ettaler Forst
Etteldorf
Ettenheim
Ettenstatt
Ettersburg
Ettinghausen
Ettlingen
Ettringen
Etzbach
Etzelwang
Etzenricht
Etzleben
Euerbach
Euerdorf
Eulenberg
Eulenbis
Eulgem
Eurasburg
Euscheid
Eußenheim
Eußerthal
Eutin
Eutingen
Eutingen im Gäu
Eversmeer
Everswinkel
Evessen
Ewighausen
Extertal
Eydelstedt
Eyendorf
Eystrup
Fachbach
Fahrdorf
Fahrenbach
Fahrenkrug
Fahrenwalde
Fahrenzhausen
Falkenberg
Falkenberg/Elster
Falkenfels
Falkenhagen
Falkensee
Falkenstein
Falkenstein/Harz
Falkenstein/Vogtl.
Fambach
Farchant
Fargau-Pratjau
Farnstädt
Farschweiler
Farven
Faßberg
Faulbach
Faulenrost
Fedderingen
Fehl-Ritzhausen
Fehmarn
Fehrbellin
Feichten a.d.Alz
Feilbingert
Feilitzsch
Feilsdorf
Feldafing
Feldatal
Feldberg
Feldberger Seenlandschaft
Felde
Feldhorst
Feldkirchen
Feldkirchen-Westerham
Felixsee/Feliksowy Jazor
Fellbach
Fellen
Fellheim
Felsberg
Fensdorf
Fensterbach
Ferdinandshof
Ferna
Fernwald
Ferschweiler
Feuchter Forst
Feuchtwangen
Feuerscheid
Feusdorf
Fichtelberg
Fichtenau
Fichtenberg
Fichtenhöhe
Fichtwald
Fiefbergen
Fiersbach
Filderstadt
Filsen
Filsum
Fincken
Finkenbach-Gersweiler
Finkenthal
Finne
Finneland
Finnentrop
Finning
Finningen
Finsing
Finsterwalde
Fintel
Firrel
Fischach
Fischbach
Fischbach bei Dahn
Fischbach-Oberraden
Fischbachau
Fischbachtal
Fischen i.Allgäu
Fischerbach
Fischingen
Fitzbek
Fitzen
Flachslanden
Flacht
Fladungen
Flammersfeld
Flechtingen
Fleckeby
Flein
Fleischwangen
Flemlingen
Fleringen
Flieden
Fließem
Flieth-Stegelitz
Flintbek
Flintsbach a.Inn
Floh-Seligenthal
Flöha
Flomborn
Flonheim
Flörsbachtal
Flörsheim
Flörsheim am Main
Flörsheim-Dalsheim
Florstadt
Flossenbürg
Flöthe
Fluorn-Winzeln
Flußbach
Fluterschen
Fockbek
Föckelberg
Fockendorf
Föhrden-Barl
Föhren
Fohren-Linden
Forbach
Forchheim
Forchtenberg
Forheim
Föritztal
Forst
Forst /Baršć
Forst an der Weinstraße
Forst Aura
Forst Detter-Süd
Forst Hain i.Spessart
Forst Kleinschwarzenlohe
Forst Lohrerstraße
Forst Neustädtlein a.Forst
Forst Schmalwasser-Nord
Forst Schmalwasser-Süd
Forst Schwarzenbach a.Wald
Forst Tennenlohe
Forstenrieder Park
Forstern
Forsthof
Forstinning
Forstmehren
Forstmühler Forst
Forstwald
Framersheim
Frammersbach
Frammersbacher Forst
Frankelbach
Frankenau
Frankenberg
Frankenberg/Sa.
Frankenblick
Frankendorf
Frankeneck
Frankenfeld
Frankenhardt
Frankenheim/Rhön
Frankenwinheim
Frankfurt am Main
Fränkisch-Crumbach
Frankweiler
Franzburg
Franzenheim
Frasdorf
Frauenau
Frauenberg
Frauenberger u. Duschlberger Wald
Frauendorf
Frauenforst
Frauenneuharting
Frauenprießnitz
Frauenstein
Fraunberg
Fraureuth
Freckenfeld
Fredeburg
Freden
Fredenbeck
Fredersdorf-Vogelsdorf
Fredesdorf
Frei-Laubersheim
Freiamt
Freiberg
Freiberg am Neckar
Freiburg im Breisgau
Freienbessingen
Freienhagen
Freienorla
Freiensteinau
Freienwill
Freigericht
Freihung
Freilassing
Freilingen
Freimersheim
Freinsheim
Freirachdorf
Freisbach
Freisen
Freistatt
Freital
Frellstedt
Fremdingen
Frensdorf
Freren
Fresenburg
Fresendelf
Frestedt
Frettenheim
Fretterode
Freudenberg
Freudenburg
Freudenstadt
Freudental
Freyburg
Freystadt
Freyung
Frickenhausen
Frickenhausen a.Main
Frickingen
Fridingen
Fridingen an der Donau
Fridolfing
Friedberg
Friedeburg
Friedelshausen
Friedelsheim
Friedenfels
Friedenweiler
Friedewald
Friedland
Friedrich-Wilhelm-Lübke-Koog
Friedrichroda
Friedrichsdorf
Friedrichsgabekoog
Friedrichsgraben
Friedrichsholm
Friedrichskoog
Friedrichsruhe
Friedrichstadt
Friedrichsthal
Friedrichswalde
Frielendorf
Friemar
Friesack
Friesenhagen
Friesenheim
Friesenried
Friesoythe
Friolzheim
Frittlingen
Fritzlar
Frohburg
Fröhnd
Frohnhofen
Fröndenberg/Ruhr
Fronhausen
Fronhofen
Fronreute
Frontenhausen
Frücht
Fuchshofen
Fuchsmühl
Fuchsstadt
Fuchstal
Fuhlendorf
Fuhlenhagen
Fuldabrück
Fuldatal
Fünfseen
Fünfstetten
Fürfeld
Fürstenau
Fürstenberg
Fürstenberg/Havel
Fürsteneck
Fürstenfeldbruck
Fürstenstein
Fürstenwalde/Spree
Fürstenzell
Fürstl. Löwenstein'scher Park
Furth
Furth im Wald
Fürthen
Furtwangen
Furtwangen im Schwarzwald
Fußgönheim
Gablenz / Jabłońc
Gablingen
Gabsheim
Gachenbach
Gackenbach
Gadebusch
Gädheim
Gägelow
Gaggenau
Gaiberg
Gaienhofen
Gaildorf
Gailingen
Gailingen am Hochrhein
Gaimersheim
Gaißach
Galenbeck
Galenberg
Gallin
Gallin-Kuppentin
Gallmersgarten
Galmsbüll
Gamlen
Gammelby
Gammelin
Gammelsdorf
Gammelshausen
Gammertingen
Ganderkesee
Gandesbergen
Gangelt
Gangkofen
Gangloffsömmern
Ganzlin
Gappenach
Garching a.d.Alz
Garching b.München
Gardelegen
Garding
Garlstorf
Garmisch-Partenkirchen
Garrel
Gars a.Inn
Garstedt
Gartow
Gärtringen
Gartz
Garz/Rügen
Garzau-Garzin
Gattendorf
Gau-Algesheim
Gau-Bickelheim
Gau-Bischofsheim
Gau-Heppenheim
Gau-Odernheim
Gau-Weinheim
Gauern
Gauersheim
Gäufelden
Gaugrehweiler
Gaukönigshofen
Gaushorn
Gauting
Gebenbach
Gebesee
Gebhardshain
Gebroth
Gebsattel
Gechingen
Gedern
Geeste
Geesthacht
Geestland
Gefell
Gefrees
Gehlert
Gehlsbach
Gehlweiler
Gehofen
Gehrde
Gehrden
Gehrweiler
Geichlingen
Geiersberg
Geiersnest-Ost
Geiersnest-West
Geiersthal
Geilenkirchen
Geilnau
Geisa
Geisberger Forst
Geiselbach
Geiselberg
Geiselhöring
Geiselwind
Geisenfeld
Geisenhain
Geisenhausen
Geisenheim
Geisfeld
Geisig
Geisingen
Geisleden
Geislingen
Geislingen an der Steige
Geismar
Geithain
Gelbensande
Gelchsheim
Geldersheim
Gelenau/Erzgeb.
Gelenberg
Gellnhausen
Gelnhausen
Geltendorf
Gelting
Geltorf
Gemeinsames deutsch-luxemburgisches Hoheitsgebiet
Gemmerich
Gemmingen
Gemmrigheim
Gemünd
Gemünden
Gemünden a.Main
Genderkingen
Gengenbach
Gensingen
Genthin
Gentingen
Georgenberg
Georgensgmünd
Georgenthal
Georgsdorf
Georgsmarienhütte
Gerabronn
Gerach
Geratal
Geratskirchen
Gerbach
Gerbershausen
Gerbrunn
Gerbstedt
Gerdau
Gerdshagen
Geretsried
Gerhardsbrunn
Gerhardshofen
Geringswalde
Gerlaser Forst
Gerlingen
Germaringen
Germering
Germersheim
Gernrode
Gernsbach
Gernsheim
Geroda
Geroldsgrün
Geroldsgrüner Forst
Geroldshausen
Gerolfingen
Gerolsbach
Gerolsheim
Gerolstein
Gerolzhofen
Gersdorf
Gersfeld
Gersheim
Gersten
Gerstenberg
Gerstengrund
Gerstetten
Gersthofen
Gerstungen
Gerswalde
Gertewitz
Gerzen
Geschaidt
Geschendorf
Gescher
Gesees
Geseke
Geslau
Gessertshausen
Gestratz
Getelo
Gettorf
Gevelsberg
Gevenich
Gevensleben
Geyer
Giebel
Giebelstadt
Gieboldehausen
Giekau
Gieleroth
Gielert
Gielow
Giengen
Giengen an der Brenz
Gierschnach
Giershausen
Giersleben
Gierstädt
Giesdorf
Giesen
Giesenhausen
Giesensdorf
Gifhorn
Gilching
Gillenbeuren
Gillenfeld
Gilserberg
Gilten
Gilzem
Gimbsheim
Gimbweiler
Gindorf
Gingen an der Fils
Ginsheim-Gustavsburg
Ginsweiler
Gipperath
Girkenroth
Girod
Gladenbach
Glan-Münchweiler
Glanbrücken
Glandorf
Glasau
Glasewitz
Glashütte
Glashütten
Glashüttener Forst
Glasin
Glasow
Glattbach
Glaubitz
Glauburg
Glauchau
Glees
Gleina
Gleiritsch
Gleißenberg
Gleisweiler
Gleiszellen-Gleishorbach
Glewitz
Glienicke/Nordbahn
Glinde
Glonn
Glött
Glottertal
Glowe
Glücksburg
Glückstadt
Glüsing
Gmund a.Tegernsee
Gnarrenburg
Gneus
Gneven
Gnevkow
Gnewitz
Gnoien
Gnotzheim
Gnutz
Gochsheim
Göcklingen
Göda / Hodźij
Goddert
Godendorf
Gödenroth
Gödenstorf
Göggingen
Göhlen
Göhrde
Göhren
Göhren-Lebbin
Gohrisch
Gokels
Golchen
Goldbach
Goldbeck
Goldebek
Goldelund
Göldenitz
Goldenstedt
Goldisthal
Goldkronach
Gölenkamp
Gollenberg
Göllheim
Gollhofen
Göllnitz
Golmbach
Golmsdorf
Golßen
Golzow
Gomadingen
Gomaringen
Gommern
Gommersheim
Gonbach
Gondelsheim
Gondenbrett
Gondershausen
Gondorf
Gönnebek
Gönnersdorf
Gönnheim
Goosefeld
Göpfersdorf
Gorden-Staupitz
Görgeshausen
Görisried
Göritz
Görkwitz
Gorleben
Gorlosen
Görmin
Gornau/Erzgeb.
Gornhausen
Gornsdorf
Görsbach
Görwihl
Gorxheimertal
Görzke
Göschitz
Goseck
Gösen
Gosen-Neu Zittau
Gösenroth
Gosheim
Goslar
Gössenheim
Gossersweiler-Stein
Gössitz
Gößnitz
Gößweinstein
Gotha
Gottenheim
Gottesgabe
Gotteszell
Gottfrieding
Gotthun
Gottmadingen
Graach
Graach an der Mosel
Graal-Müritz
Grabau
Graben-Neudorf
Grabenstätt
Grabenstetten
Grabfeld
Grabow
Grabowhöfe
Gräfelfing
Grafenau
Grafenberg
Gräfenberg
Gräfendhron
Gräfendorf
Grafengehaig
Gräfenhainichen
Grafenhausen
Grafenrheinfeld
Gräfenthal
Grafenwiesen
Grafenwöhr
Grafhorst
Grafing b.München
Grafling
Grafrath
Grainau
Grainet
Graineter Wald
Graitschen b. Bürgel
Grambek
Grambin
Grambow
Grammendorf
Grammentin
Grammetal
Grammow
Gramschatzer Wald
Gramzow
Gransdorf
Gransebieth
Gransee
Granzin
Grapzow
Grasberg
Grasbrunn
Grasellenbach
Grasleben
Grassau
Grattersdorf
Grauel
Grävenwiesbach
Grebenau
Grebenhain
Grebenstein
Grebin
Grebs-Niendorf
Greding
Grefrath
Greifenberg
Greifenstein
Greiling
Greimerath
Greimersburg
Greiz
Gremersdorf
Gremersdorf-Buchholz
Gremsdorf
Grenderich
Grenzach-Wyhlen
Gresse
Grethem
Grettstadt
Greußen
Greußenheim
Greven
Grevenkop
Grevenkrug
Grevesmühlen
Gribbohm
Gribow
Griebelschied
Grieben
Griefstedt
Gries
Griesheim
Griesingen
Griesstätt
Grimburg
Grimma
Grimmelshausen
Grimmen
Grinau
Grischow
Grobengereuth
Gröbenzell
Gröde
Gröden
Grödersby
Gröditz
Groitzsch
Grolsheim
Grömbach
Grömitz
Gronau
Gröningen
Grönwohld
Groß Berßen
Groß Buchwald
Groß Disnack
Groß Düben / Dźěwin
Groß Godems
Groß Grönau
Groß Ippener
Groß Kiesow
Groß Kordshagen
Groß Köris
Groß Krams
Groß Kreutz
Groß Kummerfeld
Groß Laasch
Groß Lindow
Groß Luckow
Groß Meckelsen
Groß Miltzow
Groß Mohrdorf
Groß Molzahn
Groß Nemerow
Groß Niendorf
Groß Nordende
Groß Oesingen
Groß Offenseth-Aspern
Groß Pampau
Groß Pankow
Groß Plasten
Groß Polzin
Groß Quenstedt
Groß Rheide
Groß Rönnau
Groß Sarau
Groß Schacksdorf-Simmersdorf
Groß Schenkenberg
Groß Schwiesow
Groß Stieten
Groß Teetzleben
Groß Twülpstedt
Groß Vollstedt
Groß Wittensee
Groß Wokern
Groß Wüstenfelde
Groß-Bieberau
Groß-Gerau
Groß-Rohrheim
Groß-Umstadt
Groß-Zimmern
Großaitingen
Großalmerode
Großbardorf
Großbarkau
Großbartloff
Großbeeren
Großbettlingen
Großbockedra
Großbottwar
Großbreitenbach
Großbundenbach
Großderschau
Großdubrau / Wulka Dubrawa
Großefehn
Großeibstadt
Grosselfingen
Großenaspe
Großenbrode
Großenhain
Großenkneten
Großenlüder
Großenrade
Großensee
Großenseebach
Großenstein
Großenwiehe
Großenwörden
Großerlach
Großeutersdorf
Großfahner
Großfischlingen
Großhabersdorf
Großhansdorf
Großharrie
Großharthau
Großhartmannsdorf
Großheide
Großheirath
Großheringen
Großheubach
Großholbach
Großkampenberg
Großkarlbach
Großkarolinenfeld
Großkmehlen
Großkrotzenburg
Großlangenfeld
Großlangheim
Großlittgen
Großlöbichau
Großlohra
Großmaischeid
Großmehring
Großmölsen
Großnaundorf
Großneuhausen
Großniedesheim
Großolbersdorf
Großostheim
Großpösna
Großpostwitz/O.L. / Budestecy
Großpürschütz
Großräschen/Rań
Großrinderfeld
Großröhrsdorf
Großrosseln
Großrückerswalde
Großrudestedt
Großschirma
Großschönau
Großschwabhausen
Großschweidnitz
Großseifen
Großsolt
Großsteinhausen
Großthiemig
Großvargula
Großwallstadt
Großweil
Großweitzschen
Großwoltersdorf
Grothusenkoog
Groven
Grub a.Forst
Gruibingen
Grumbach
Grünbach
Grünberg
Gründau
Grundhof
Grundsheim
Grünebach
Grünenbach
Grünendeich
Grünenplan
Grünewald
Grünhain-Beierfeld
Grünhainichen
Grünheide
Grünkraut
Grünow
Grunow-Dammendorf
Grünsfeld
Grünstadt
Grünwald
Grünwalder Forst
Gschwend
Gstadt a.Chiemsee
Guben
Guckheim
Gückingen
Gudendorf
Gudensberg
Guderhandviertel
Gudow
Guggenhausen
Güglingen
Guhrow/Góry
Guldental
Gülitz-Reetz
Güllesheim
Gültz
Gülzow
Gülzow-Prüzen
Gumbsheim
Gummersbach
Gumperda
Gumtow
Gundelfingen
Gundelfingen a.d.Donau
Gundelsheim
Gunderath
Gundersheim
Gundersweiler
Gundheim
Gundremmingen
Gunningen
Günstedt
Guntersblum
Güntersleben
Günthersbühler Forst
Günzach
Günzburg
Gunzenhausen
Gusborn
Gusenburg
Gusow-Platkow
Güsten
Güster
Gusterath
Gustow
Güstrow
Gutach
Gutach im Breisgau
Guteborn
Gutenacker
Gütenbach
Gutenberg
Gutenborn
Guteneck
Gutenstetten
Gutenzell-Hürbel
Gutow
Gutsbezirk Kaufunger Wald
Gutsbezirk Münsingen
Gutsbezirk Reinhardswald
Gutsbezirk Spessart
Guttenberg
Guttenberger Wald
Gutweiler
Gützkow
Guxhagen
Gyhum
Haag a.d.Amper
Haag i.OB
Haale
Haarbach
Habach
Habichtswald
Habscheid
Hachenburg
Hackenheim
Hacklberg
Hadamar
Hademstorf
Hadenfeld
Hafenlohr
Häg-Ehrsberg
Hagelstadt
Hagen am Teutoburger Wald
Hagen im Bremischen
Hagenbach
Hagenbüchach
Hagenburg
Hagenow
Hagermarsch
Hagnau
Hagnau am Bodensee
Hahn am See
Hahn bei Marienberg
Hahnbach
Hahnenbach
Hahnheim
Hähnichen
Hahnstätten
Hahnweiler
Haibach
Haidmühle
Haiger
Haigerloch
Haimendorfer Forst
Haimhausen
Haiming
Haina
Hainau
Hainburg
Hainewalde
Hainfeld
Hainichen
Hainsfarth
Hainspitz
Haiterbach
Halbemond
Halberstadt
Halblech
Halbs
Haldensleben
Haldenwang
Halenbeck-Rohlsdorf
Halfing
Hallbergmoos
Hallenberg
Hallerndorf
Hallgarten
Hallig Hooge
Hallschlag
Hallstadt
Halsbach
Halsbrücke
Halsdorf
Halsenbach
Halstenbek
Haltern
Haltern am See
Halver
Halvesbostel
Hambach
Hamberge
Hambergen
Hambrücken
Hambuch
Hambühren
Hamdorf
Hämelhausen
Hamersen
Hamfelde
Hamm am Rhein
Hammah
Hammer a.d. Uecker
Hammersbach
Hammerstedt
Hammerstein
Hamminkeln
Hammoor
Hamwarde
Hamweddel
Handeloh
Handewitt
Handorf
Handrup
Hanerau-Hademarschen
Hangen-Weisheim
Hanhofen
Hankensbüttel
Hann. Münden
Hanroth
Hanshagen
Hanstedt
Happurg
Harbach
Harbke
Harburg
Hardebek
Hardegsen
Hardert
Hardheim
Hardt
Hardthausen
Hardthausen am Kocher
Haren
Hargarten
Hargesheim
Harmsdorf
Harmstorf
Harpstedt
Harrislee
Harschbach
Harscheid
Harsdorf
Harsefeld
Harsewinkel
Harsleben / Harschlewe
Harspelt
Harsum
Hartenfels
Hartenholm
Hartenstein
Harth-Pöllnitz
Hartha
Harthausen
Hartheim
Hartheim am Rhein
Härtlingen
Hartmannsdorf
Hartmannsdorf b. Kirchberg
Hartmannsdorf-Reichenau
Harxheim
Harzgerode
Harztor
Hasbergen
Hasborn
Haschbach
Haschbach am Remigiusberg
Hasel
Haselau
Haselbach
Haselbachtal
Haseldorf
Haselund
Haselünne
Hasenkrug
Hasenmoor
Haserich
Haslach
Haslach im Kinzigtal
Hasloch
Hasloh
Haßbergen
Hassel
Hasselbach
Hasselberg
Hasselroth
Hassendorf
Haßfurt
Haßleben
Haßloch
Haßmersheim
Haßmoor
Hattenhofen
Hattersheim
Hattersheim am Main
Hattert
Hattgenstein
Hattingen
Hattorf
Hattorf am Harz
Hattstedt
Hattstedtermarsch
Hatzenbühl
Hatzenport
Hatzfeld
Hauenstein
Haundorf
Hauneck
Haunetal
Haunsheim
Haunstetter Forst
Hauptsmoor
Hauptstuhl
Haurain
Hauroth
Hausach
Hausbay
Hausen am Bussen
Hausen am Tann
Hausen b.Würzburg
Hausen im Wiesental
Hausen ob Verena
Hausham
Häuslingen
Haussömmern
Hausten
Hausweiler
Hauzenberg
Havekost
Havelaue
Havelberg
Havelsee
Haverlah
Havetoft
Havixbeck
Hawangen
Hayingen
Haynrode
Hebertsfelden
Hebertshausen
Hechingen
Hechthausen
Heckelberg-Brunow
Heckenbach
Heckenmünster
Heckhuscheid
Hecklingen
Heddert
Heddesbach
Heddesheim
Hedeper
Hedersleben
Hedwigenkoog
Heede
Heemsen
Heeslingen
Heeßen
Hefersweiler
Hehlen
Heideblick
Heideck
Heidekamp
Heideland
Heidenau
Heidenberg
Heidenburg
Heidenheim
Heidenheim an der Brenz
Heidenrod
Heidersdorf
Heidesee
Heidgraben
Heidmoor
Heidmühlen
Heidweiler
Heigenbrücken
Heikendorf
Heilbach
Heilbad Heiligenstadt
Heilberscheid
Heilenbach
Heiligenberg
Heiligengrabe
Heiligenhafen
Heiligenhaus
Heiligenmoschel
Heiligenroth
Heiligenstadt i.OFr.
Heiligenstedten
Heiligenstedtenerkamp
Heiligkreuzsteinach
Heilsbronn
Heilshoop
Heimbach
Heimborn
Heimbuchenthal
Heimenkirch
Heimertingen
Heimsheim
Heimweiler
Heinade
Heinbockel
Heinersbrück/Móst
Heinersreuth
Heinersreuther Forst
Heiningen
Heinkenborstel
Heinrichsthal
Heinrichsthaler Forst
Heinrichswalde
Heinsberg
Heinsdorfergrund
Heinsen
Heinzenbach
Heinzenberg
Heinzenhausen
Heisdorf
Heist
Heistenbach
Heitersheim
Helbedündorf
Helbra
Heldburg
Heldenstein
Helferskirchen
Helgoland
Hellenhahn-Schellenberg
Hellenthal
Hellertshausen
Hellschen-Heringsand-Unterschaar
Hellwege
Helmbrechts
Helmenzen
Helmeroth
Helmstadt
Helmstadt-Bargen
Helmstedt
Helmstorf
Helpsen
Helsa
Helse
Heltersberg
Helvesiek
Hemau
Hemdingen
Hemer
Hemhofen
Hemme
Hemmelzen
Hemmersheim
Hemmingen
Hemmingstedt
Hemmoor
Hemsbach
Hemsbünde
Hemslingen
Hemsloh
Henau
Hendungen
Henfenfeld
Henfstädt
Hengersberg
Hennef
Hennigsdorf
Hennstedt
Hennweiler
Henschtal
Henstedt-Ulzburg
Hentern
Hepberg
Heppenheim
Hepstedt
Herbertingen
Herbolzheim
Herborn
Herbrechtingen
Herbsleben
Herbstadt
Herbstein
Herbstmühle
Herchweiler
Herdecke
Herdorf
Herdwangen-Schönach
Heretsried
Herforst
Hergatz
Hergenfeld
Hergenroth
Hergensweiler
Hergersweiler
Hergisdorf
Heringen
Heringen/Helme
Heringsdorf
Herleshausen
Hermaringen
Hermersberg
Hermeskeil
Hermsdorf
Hermsdorf/Erzgeb.
Heroldsbach
Heroldsberg
Heroldstatt
Herren-Sulzbach
Herrenberg
Herresbach
Herrieden
Herrischried
Herrngiersdorf
Herrnhut
Herrnwald
Herrsching a.Ammersee
Herrstein
Hersbruck
Herschbach
Herschberg
Herschbroich
Herscheid
Herschweiler-Pettersheim
Hersdorf
Herxheim
Herxheim am Berg
Herxheim bei Landau/ Pfalz
Herxheimweyher
Herzberg
Herzberg am Harz
Herzebrock-Clarholz
Herzfeld
Herzhorn
Herzlake
Herzogenaurach
Herzogenrath
Hesel
Hespe
Heßdorf
Heßheim
Hessigheim
Hessisch Lichtenau
Hessisch Oldendorf
Hesweiler
Hetlingen
Hetschburg
Hettenhausen
Hettenleidelheim
Hettenrodt
Hettenshausen
Hettingen
Hettstadt
Hettstedt
Hetzerath
Hetzles
Heubach
Heuchelheim
Heuchelheim a. d. Lahn
Heuchelheim bei Frankenthal
Heuchelheim-Klingen
Heuchlingen
Heuerßen
Heukewalde
Heupelzen
Heusenstamm
Heustreu
Heusweiler
Heuthen
Heuweiler
Heuzert
Heyen
Heyersdorf
Hiddenhausen
Hilbersdorf
Hilchenbach
Hildburghausen
Hilders
Hildrizhausen
Hilgenroth
Hilgermissen
Hilgert
Hilgertshausen-Tandern
Hilkenbrook
Hille
Hillerse
Hillesheim
Hillgroven
Hillscheid
Hilpoltstein
Hilscheid
Hilst
Hiltenfingen
Hilter
Hilter am Teutoburger Wald
Hiltpoltstein
Hilzingen
Himbergen
Himmelkron
Himmelpforten
Himmelstadt
Himmighofen
Hingstheide
Hinrichshagen
Hinte
Hinterschmiding
Hintersee
Hintertiefenbach
Hinterweidenthal
Hinterweiler
Hinterzarten
Hinzenburg
Hinzert-Pölert
Hinzweiler
Hipstedt
Hirrlingen
Hirschaid
Hirschau
Hirschbach
Hirschberg
Hirschberg an der Bergstraße
Hirschfeld
Hirschhorn
Hirschhorn/ Pfalz
Hirschstein
Hirschthal
Hirz-Maulsbach
Hirzenhain
Hittbergen
Hitzacker
Hitzhofen
Hitzhusen
Höchberg
Hochborn
Hochdonn
Hochdorf
Hochdorf-Assenheim
Höchenschwand
Hochheim
Höchheim
Hochheim am Main
Hochkirch / Bukecy
Hochscheid
Hochspeyer
Höchst i. Odw.
Hochstadt
Höchstadt a.d.Aisch
Höchstädt a.d.Donau
Hochstadt a.Main
Höchstädt i.Fichtelgebirge
Hochstätten
Höchstberg
Höchstenbach
Hochstetten-Dhaun
Hockenheim
Hockweiler
Hodenhagen
Hodorf
Hofbieber
Höfen
Höfen an der Enz
Hoffeld
Hofgeismar
Hofheim
Hofheim am Taunus
Hofheim i.UFr.
Hofkirchen
Hofstetten
Högel
Högersdorf
Högsdorf
Höhbeck
Hohberg
Hohe Börde
Höheinöd
Höheischweiler
Hohen Demzin
Hohen Neuendorf
Hohen Pritz
Hohen Sprenz
Hohen Viecheln
Hohen Wangelin
Hohen-Sülzen
Hohenahr
Hohenaltheim
Hohenaspe
Hohenau
Hohenberg a.d.Eger
Hohenberg-Krusemark
Hohenbocka
Hohenbollentin
Hohenbrunn
Hohenbucko
Hohenburg
Hohendubrau / Wysoka Dubrawa
Hohenfelde
Hohenfelden
Hohenfels
Hohenfels-Essingen
Hohenfinow
Hohenfurch
Hohengandern
Hohenhameln
Hohenhorn
Hohenkammer
Hohenkirchen
Höhenkirchen-Siegertsbrunn
Höhenland
Hohenleimbach
Hohenleipisch
Hohenleuben
Hohenlinden
Hohenlockstedt
Hohenmocker
Hohenmölsen
Hohenöllen
Hohenpeißenberg
Hohenpolding
Hohenroda
Hohenroth
Hohenselchow-Groß Pinnow
Hohenstadt
Hohenstein
Hohenstein-Ernstthal
Hohentengen
Hohentengen am Hochrhein
Hohenthann
Hohenwart
Hohenwarte
Hohenwarth
Hohenwestedt
Hohenzieritz
Höhfröschen
Hohndorf
Höhndorf
Hohne
Hohnhorst
Hohnstein
Hohnstorf
Höhr-Grenzhausen
Hohwacht
Hoisdorf
Holdorf
Holenberg
Holldorf
Hollenbach
Hollenbek
Hollenstedt
Hollern-Twielenfleth
Hollfeld
Hollingstedt
Hollnich
Hollnseth
Hollstadt
Holste
Holstenniendorf
Holsthum
Holtgast
Holthusen
Holtland
Holtsee
Holzappel
Holzbach
Holzbunge
Holzdorf
Holzen
Holzerath
Holzgerlingen
Holzgünz
Holzhausen
Holzhausen an der Haide
Holzheim
Holzheim a.Forst
Holzkirch
Holzkirchen
Holzmaden
Holzminden
Holzsußra
Holzwickede
Homberg
Hömberg
Hommerdingen
Honerath
Honigsee
Hönningen
Hontheim
Hoogstede
Hoort
Hopferau
Höpfingen
Hoppegarten
Hoppenrade
Hoppstädten
Hoppstädten-Weiersbach
Hopsten
Horath
Horb am Neckar
Horbach
Horben
Horbruch
Hörden
Hörden am Harz
Hördt
Horgau
Horgenzell
Hörgertshausen
Horhausen
Höringen
Horka
Horn-Bad Meinberg
Hornbach
Hornbek
Hornberg
Horneburg
Hornsömmern
Hornstorf
Hörnum
Horperath
Horrweiler
Horschbach
Hörscheid
Hörschhausen
Hörsel
Hörselberg-Hainich
Horstedt
Hörstel
Hörsten
Horstmar
Hörup
Hösbach
Hosenfeld
Höslwang
Hoßkirch
Hosten
Hötensleben
Hottenbach
Höttingen
Hövede
Hövelhof
Hövels
Höxter
Hoyerhagen
Hoyerswerda / Wojerecy
Hübingen
Hüblingen
Hückelhoven
Hückeswagen
Hüffelsheim
Hüffenhardt
Hüffler
Hüfingen
Hügelsheim
Huglfing
Hugoldsdorf
Huisheim
Hülben
Hüllhorst
Hülseburg
Hülsede
Hümmel
Hummelfeld
Hummelshain
Hummeltal
Hümmerich
Humptrup
Hundelshausen
Hunderdorf
Hundhaupten
Hunding
Hundsangen
Hundsbach
Hundsdorf
Hünfeld
Hünfelden
Hungen
Hungenroth
Hünstetten
Hünxe
Hunzel
Hupperath
Hurlach
Hürtgenwald
Hürup
Husby
Hüsby
Husum
Hütschenhausen
Hüttblek
Hüttenberg
Hütterscheid
Hutthurm
Hüttingen
Hüttingen an der Kyll
Hüttingen bei Lahr
Hüttisheim
Hüttlingen
Hüven
Ibach
Ichenhausen
Icking
Idar-Oberstein
Idelberg
Idenheim
Idesheim
Idstedt
Idstein
Iffeldorf
Iffezheim
Igensdorf
Igersheim
Iggensbach
Iggingen
Igling
Ihlienworth
Ihlow
Ihringen
Ihrlerstein
Ilberstedt
Ilbesheim
Ilbesheim bei Landau in der Pfalz
Illerich
Illerkirchberg
Illerrieden
Illertissen
Illesheim
Illingen
Illmensee
Illschwang
Ilmenau
Ilmmünster
Ilmtal-Weinstraße
Ilsede
Ilsenburg
Ilsfeld
Ilshofen
Ilvesheim
Immendingen
Immenhausen
Immenreuth
Immenstaad
Immenstaad am Bodensee
Immenstadt i.Allgäu
Immenstedt
Immerath
Immert
Immesheim
Impflingen
Imsbach
Imsweiler
Inchenhofen
Inden
Ingelbach
Ingelfingen
Ingelheim
Ingelheim am Rhein
Ingendorf
Ingenried
Ingersheim
Ingersleben
Ingoldingen
Innernzell
Inning a.Ammersee
Inning a.Holz
Insel Hiddensee
Insel Lütje Hörn
Insel Poel
Insheim
Insingen
Insul
Inzell
Inzigkofen
Inzlingen
Iphofen
Ippenschied
Ippesheim
Ipsheim
Irchenrieth
Irlbach
Irmenach
Irmtraut
Irndorf
Irrel
Irrhausen
Irsch
Irschenberg
Irsee
Irtenberger Wald
Isenburg
Isenbüttel
Isernhagen
Isert
Ismaning
Isny im Allgäu
Ispringen
Isselbach
Isselburg
Issigau
Issum
Isterberg
Itterbeck
Ittlingen
Itzehoe
Itzgrund
Itzstedt
Ivenack
Jabel
Jachenau
Jacobsdorf
Jagel
Jagsthausen
Jagstzell
Jahnatal
Jahnsdorf/Erzgeb.
Jahrsdorf
Jakobsdorf
Jakobsweiler
Jameln
Jamlitz
Jämlitz-Klein Düben
Jandelsbrunn
Janneby
Jänschwalde/Janšojce
Jardelund
Jarmen
Jatznick
Jeckenbach
Jelmstorf
Jembke
Jemgum
Jenalöbnitz
Jengen
Jerichow
Jerrishoe
Jersbek
Jerxheim
Jesberg
Jesendorf
Jesenwang
Jesewitz
Jessen
Jesteburg
Jestetten
Jettenbach
Jettingen
Jettingen-Scheppach
Jetzendorf
Jevenstedt
Jever
Joachimsthal
Jockgrim
Johannesberg
Johanngeorgenstadt
Johanniskirchen
Jöhstadt
Joldelund
Jonaswalde
Jonsdorf
Jördenstorf
Jossgrund
Jübar
Jübek
Jüchen
Jugenheim
Jugenheim in Rheinhessen
Jühnde
Juist
Julbach
Jülich
Juliusburg
Jungingen
Jünkerath
Jürgenshagen
Jürgenstorf
Jüterbog
Kaaks
Kaarst
Kabelhorst
Kabelsketal
Käbschütztal
Kaden
Kadenbach
Kahl a.Main
Kahla
Kaifenheim
Kaisborstel
Kaiser-Wilhelm-Koog
Kaiserhammer Forst-Ost
Kaiserpfalz
Kaisersbach
Kaisersesch
Kaisheim
Kakenstorf
Kalbach
Kalbe
Kälberberg
Kalbsrieth
Kalchreuth
Kalchreuther Forst
Kalefeld
Kalenborn
Kalenborn-Scheuern
Kalkar
Kalkhorst
Kalkofen
Kalletal
Kallmünz
Kallstadt
Kaltenborn
Kaltenengers
Kaltenholzhausen
Kaltenkirchen
Kaltennordheim
Kaltental
Kalübbe
Kamenz / Kamjenc
Kamern
Kammeltal
Kammerforst
Kammerstein
Kamminke
Kammlach
Kamp-Bornhofen
Kamp-Lintfort
Kampen
Kämpfelbach
Kandel
Kandern
Kankelau
Kanzach
Kanzem
Kapellen-Drusweiler
Kapellendorf
Kaperich
Kappel
Kappel-Grafenhausen
Kappeln
Kappelrodeck
Kapsweyer
Karbach
Karben
Karby
Karenz
Kargow
Karlsbad
Karlsburg
Karlsdorf
Karlsdorf-Neuthard
Karlsfeld
Karlshagen
Karlshausen
Karlshuld
Karlskron
Karlstadt
Karlstein a.Main
Karlum
Karnin
Karolinenkoog
Karrenzin
Karsbach
Karsdorf
Karstädt
Karwitz
Kasbach-Ohlenberg
Kaschenbach
Kasdorf
Kasel
Kasel-Golzig
Kasendorf
Käshofen
Kasseburg
Kasseedorf
Kassow
Kastel-Staadt
Kastellaun
Kastl
Kastorf
Katharinenheerd
Katlenburg-Lindau
Kattendorf
Katzenbach
Katzenelnbogen
Katzhütte
Katzow
Katzweiler
Katzwinkel
Kauern
Kaufering
Kaufungen
Kaulsdorf
Kausen
Kayhude
Kefenrod
Kehlbach
Kehmstedt
Kehrig
Keidelheim
Keila
Kelberg
Kelbra
Kelheim
Kelkheim
Kell am See
Kella
Kellenbach
Kellenhusen
Kellinghusen
Kellmünz a.d.Iller
Kelsterbach
Keltern
Kemberg
Kemmenau
Kemmern
Kemnath
Kemnitz
Kempen
Kempenich
Kempfeld
Kempter Wald
Kentzlin
Kenz-Küstrow
Kenzingen
Keppeshausen
Kerken
Kernen
Kernen im Remstal
Kerschenbach
Kerzenheim
Kescheid
Kesfeld
Kesseling
Kesten
Kestert
Ketsch
Kettenhausen
Kettenheim
Kettenkamp
Kettershausen
Kettig
Ketzin/Havel
Kevelaer
Kickeshausen
Kiebitzreihe
Kiedrich
Kiefersfelden
Kienberg
Kierspe
Kieselbronn
Kieve
Kiliansroda
Kindelbrück
Kindenheim
Kinderbeuern
Kinding
Kindsbach
Kinheim
Kinsau
Kinzenburg
Kipfenberg
Kippenheim
Kirburg
Kirch Jesar
Kirchanschöring
Kirchardt
Kirchbarkau
Kirchberg
Kirchberg an der Iller
Kirchberg an der Jagst
Kirchberg an der Murr
Kirchberg i.Wald
Kirchbrak
Kirchdorf
Kirchdorf a.d.Amper
Kirchdorf a.Inn
Kirchdorf an der Iller
Kirchdorf i.Wald
Kirchehrenbach
Kircheib
Kirchendemenreuth
Kirchenlamitz
Kirchenpingarten
Kirchensittenbach
Kirchentellinsfurt
Kirchenthumbach
Kirchgandern
Kirchgellersen
Kirchhain
Kirchham
Kirchhaslach
Kirchheilingen
Kirchheim
Kirchheim am Neckar
Kirchheim am Ries
Kirchheim an der Weinstraße
Kirchheim b.München
Kirchheim i.Schw.
Kirchheim unter Teck
Kirchheimbolanden
Kirchhundem
Kirchlauter
Kirchlengern
Kirchlinteln
Kirchnüchel
Kirchroth
Kirchsahr
Kirchseelte
Kirchseeon
Kirchtimke
Kirchwald
Kirchwalsede
Kirchweidach
Kirchweiler
Kirchworbis
Kirchzarten
Kirchzell
Kirkel
Kirrweiler
Kirsbach
Kirschkau
Kirschroth
Kirschweiler
Kirtorf
Kisdorf
Kisselbach
Kissenbrück
Kissing
Kißlegg
Kittendorf
Kittlitz
Kitzingen
Kitzscher
Klamp
Klanxbüll
Klappholz
Klausdorf
Klausen
Klein Barkau
Klein Belitz
Klein Bennebek
Klein Berßen
Klein Bünzow
Klein Gladebrügge
Klein Meckelsen
Klein Nordende
Klein Offenseth-Sparrieshoop
Klein Pampau
Klein Rheide
Klein Rogahn
Klein Rönnau
Klein Trebbow
Klein Upahl
Klein Wesenberg
Klein Wittensee
Klein Zecher
Klein-Winternheim
Kleinaitingen
Kleinblittersdorf
Kleinbockedra
Kleinbundenbach
Kleinebersdorf
Kleines Wiesental
Kleineutersdorf
Kleinfischlingen
Kleinfurra
Kleinheubach
Kleinich
Kleinkahl
Kleinkarlbach
Kleinlangenfeld
Kleinlangheim
Kleinmachnow
Kleinmaischeid
Kleinmölsen
Kleinneuhausen
Kleinniedesheim
Kleinostheim
Kleinrinderfeld
Kleinschwabhausen
Kleinsendelbach
Kleinsteinhausen
Kleinwallstadt
Klempau
Kleßen-Görne
Kletkamp
Klettbach
Klettgau
Kletzin
Kleve
Kliding
Klietz
Klingelbach
Klingenberg
Klingenberg a.Main
Klingenmünster
Klingenthal
Klinkrade
Klipphausen
Klixbüll
Klocksin
Kloster Lehnin
Kloster Tempzin
Kloster Veßra
Klosterkumbd
Klosterlechfeld
Klostermansfeld
Klotten
Klötze
Kludenbach
Kluis
Kluse
Klüsserath
Klütz
Kneese
Kneitlingen
Knetzgau
Knittelsheim
Knittlingen
Knopp-Labach
Knöringen
Knorrendorf
Knüllwald
Koberg
Kobern-Gondorf
Koblentz
Kobrow
Kochel a.See
Kodersdorf
Köditz
Ködnitz
Köfering
Kogel
Kohlberg
Kolbermoor
Kolbingen
Kölbingen
Koldenbüttel
Kolitzheim
Kolkerheide
Kolkwitz/Gołkojce
Kölleda
Kollig
Kollmar
Kollmoor
Kölln-Reisiek
Kollnburg
Köllnholz
Kollow
Kollweiler
Kolverath
Köngen
Köngernheim
Königheim
Königs Wusterhausen
Königsau
Königsbach-Stein
Königsberg i.Bay.
Königsbronn
Königsbrück
Königsbrunn
Königsdorf
Königsee
Königseggwald
Königsfeld
Königsfeld im Schwarzwald
Königshain
Königshain-Wiederau
Königsheim
Königshügel
Königslutter
Königslutter am Elm
Königsmoor
Königsmoos
Königstein
Königstein im Taunus
Königstein/Sächs. Schw.
Königswalde
Königswartha / Rakecy
Königswinter
Konken
Könnern
Konnersreuth
Konradsreuth
Konzell
Koppenwinder Forst
Korbach
Körborn
Korbußen
Kordel
Kördorf
Körle
Korlingen
Korntal-Münchingen
Kornwestheim
Körperich
Korschenbroich
Korswandt
Korweiler
Kösching
Kosel
Koserow
Kospoda
Kößlarn
Köthel
Köthen
Kottenborn
Kottenheim
Kötterichen
Kottgeisering
Kottmar
Kottweiler-Schwanden
Kotzenbüll
Köwerich
Koxhausen
Kraam
Krackow
Kradenbach
Kraftisried
Kraftsdorf
Kraftshofer Forst
Krähenberg
Kraiburg a.Inn
Kraichtal
Krailling
Krakow
Krakow am See
Kramerhof
Kranenburg
Kranichfeld
Kranzberg
Kratzeburg
Kratzenburg
Krauchenwies
Krauschwitz i.d. O.L. / Krušwica
Krausnick-Groß Wasserburg
Krauthausen
Krautheim
Krautscheid
Krayenberggemeinde
Kreba-Neudorf / Chrjebja-Nowa Wjes
Krebeck
Kreien
Kreimbach-Kaulbach
Kreischa
Krembz
Kremitzaue
Kremmen
Kremmin
Krempdorf
Krempe
Kremperheide
Krempermoor
Krems II
Kreßberg
Kressbronn
Kressbronn am Bodensee
Kretz
Kretzschau
Kreuth
Kreuther Forst
Kreuzau
Kreuztal
Kreuzwertheim
Krickenbach
Kriebitzsch
Kriebstein
Kriegsfeld
Krien
Kriesow
Kriftel
Kritzmow
Kritzow
Krogaspe
Krokau
Krölpa
Krombach
Kronach
Kronau
Kronberg
Kronberg im Taunus
Kronburg
Kröning
Kronprinzenkoog
Kronsgaard
Kronshagen
Kronsmoor
Kronweiler
Kröpelin
Kropp
Kroppach
Kröppelshagen-Fahrendorf
Kroppen
Kröppen
Kroppenstedt
Kröslin
Krostitz
Krottelbach
Kruchten
Kruckow
Kruft
Krugsdorf
Krukow
Krumbach
Krummbek
Krümmel
Krummenau
Krummendeich
Krummendiek
Krummennaab
Krummesse
Krummhörn
Krummin
Krummwisch
Krumstedt
Krunkel
Krusenfelde
Krusenhagen
Krüzen
Kublank
Kubschütz / Kubšicy
Kuchelmiß
Kuckssee
Kuddewörde
Kuden
Kudensee
Kuhardt
Kühbach
Kuhfelde
Kuhlen-Wendorf
Kühlenthal
Kühlungsborn
Kühndorf
Kuhnhöfen
Kühren
Kühsen
Kuhstorf
Kükels
Küllstedt
Kulmain
Kulmbach
Kulpin
Külsheim
Kümbdchen
Kumhausen
Kummerfeld
Kümmernitztal
Kummerow
Kümmersbruck
Kundert
Kunreuth
Künzell
Künzelsau
Künzing
Kupferberg
Kupferzell
Kuppenheim
Kürnach
Kürnbach
Kürten
Kurtscheid
Kusel
Küssaberg
Küstengewässer einschl. Anteil
Küstengewässer einschl. Anteil am Festlandsockel
Kusterdingen
Küstriner Vorland
Kutenholz
Kutzenhausen
Kutzleben
Kyffhäuserland
Kyllburg
Kyllburgweiler
Kyritz
Laaber
Laage
Laasdorf
Laatzen
Labenz
Laberweinting
Laboe
Lachendorf
Ladbergen
Ladelund
Ladenburg
Lägerdorf
Lähden
Lahnau
Lahnstein
Lahntal
Lahr/Schwarzwald
Laichingen
Lalendorf
Lalling
Lambertsberg
Lambrecht
Lambrechtshagen
Lambsborn
Lambsheim
Lamerdingen
Lammershagen
Lampaden
Lampertheim
Lampertswalde
Lamspringe
Lamstedt
Lancken-Granitz
Landau a.d.Isar
Landau in der Pfalz
Landensberg
Landesbergen
Landkern
Landolfshausen
Landrecht
Landsberg
Landsberg am Lech
Landsberied
Landscheid
Landscheide
Landstuhl
Langballig
Langdorf
Langeln
Langelsheim
Langen Brütz
Langenaltheim
Langenargen
Langenau
Langenbach
Langenbach bei Kirburg
Langenbacher Forst
Langenberg
Langenbernsdorf
Langenbrettach
Langenburg
Langendorf
Langenenslingen
Langeneß
Langenhahn
Langenhorn
Langenlehsten
Langenleuba-Niederhain
Langenlonsheim
Langenmosen
Langenneufnach
Langenorla
Langenpreising
Langenprozeltener Forst
Langenscheid
Langenselbold
Langensendelbach
Langenthal
Langenweißbach
Langenwetzendorf
Langenwolschendorf
Langenzenn
Langeoog
Langerringen
Langerwehe
Langewahl
Langfurth
Langgöns
Langlingen
Langquaid
Langscheid
Langstedt
Langsur
Langwedel
Langweid a.Lech
Langwieden
Lanitz-Hassel-Tal
Lankau
Lappersdorf
Lasbek
Lascheid
Lasel
Lassan
Lastrup
Latendorf
Lathen
Laubach
Lauben
Laubenheim
Laucha
Laucha an der Unstrut
Lauchhammer
Lauchheim
Lauchringen
Lauda-Königshofen
Laudenbach
Laudert
Lauenau
Lauenbrück
Lauenburg/ Elbe
Lauenförde
Lauenhagen
Lauf a.d.Pegnitz
Laufach
Laufamholzer Forst
Laufeld
Laufenburg
Laufersweiler
Lauffen
Lauffen am Neckar
Laugna
Lauingen
Laumersheim
Lauperath
Laupheim
Laurenburg
Lauscha
Lauschied
Lausnitz b. Neustadt
Lausnitz b. Neustadt an der Orla
Laußig
Laußnitz
Lauta
Lautenbach
Lauter-Bernsbach
Lauterach
Lauterbach
Lauterecken
Lauterhofen
Lautersheim
Lauterstein
Lautert
Lautertal
Lautrach
Lautzenbrücken
Lautzenhausen
Lawalde
Lawitz
Lebach
Lebrade
Lebus
Lebusa
Lechbruck
Lechbruck am See
Lederhose
Leegebruch
Leese
Leezdorf
Leezen
Legau
Legde/Quitzöbel
Legden
Lehesten
Lehmen
Lehmkuhlen
Lehmrade
Lehnstedt
Lehrberg
Lehrensteinsfeld
Leibertingen
Leiblfing
Leichlingen
Leidenborn
Leidersbach
Leienkaul
Leiferde
Leimbach
Leimen
Leimersheim
Leinach
Leinburg
Leinefelde-Worbis
Leinfelden-Echterdingen
Leingarten
Leiningen
Leinsweiler
Leinzell
Leipheim
Leisel
Leisnig
Leitzweiler
Leiwen
Leizen
Lelkendorf
Lemberg
Lembruch
Lemförde
Lemgo
Lemgow
Lemnitz
Lemwerder
Lengdorf
Lengede
Lengenbostel
Lengenfeld
Lengenwang
Lengerich
Lengfeld
Lenggries
Lenne
Lennestadt
Lenningen
Lensahn
Lentföhrden
Lenting
Lenzen
Lenzerwische
Lenzkirch
Leonberg
Leopoldshagen
Leopoldshöhe
Leopoldsreuter Wald
Letschin
Lettweiler
Leubsdorf
Leuchtenberg
Leuna
Leupoldsgrün
Leutenbach
Leutenberg
Leuterod
Leutersdorf
Leutershausen
Leutesdorf
Leutkirch
Leutkirch im Allgäu
Levenhagen
Lewitzrand
Lexgaard
Lichtenau
Lichtenberg
Lichtenberg/Erzgeb.
Lichtenborn
Lichtenfels
Lichtenstein/Sa.
Lichtentanne
Lichtenwald
Lichterfeld-Schacksdorf
Liebenau
Liebenburg
Liebenscheid
Liebenwalde
Lieberose
Liebschützberg
Liebshausen
Liebstadt
Liederbach
Liederbach am Taunus
Lienen
Liepe
Liepgarten
Lierfeld
Lierschied
Liesenich
Lieser
Ließem
Lieth
Lietzen
Lietzow
Lilienthal
Limbach
Limbach-Oberfrohna
Limburg
Limburg a. d. Lahn
Limburgerhof
Limeshain
Linau
Linda b. Weida
Lindach
Lindau
Lindenau
Lindenberg
Lindenberg i.Allgäu
Lindendorf
Lindenfels
Lindenkreuz
Lindenschied
Lindetal
Lindewerra
Lindewitt
Lindholz
Lindhorst
Lindig
Lindlar
Lindow
Lindwedel
Lingenfeld
Lingerhahn
Linkenbach
Linkenheim-Hochstetten
Linnich
Linsburg
Linsengericht
Linthe
Linz am Rhein
Lippersdorf-Erdmannsdorf
Lippetal
Lipporn
Lipprechterode
Lirstal
Lisberg
Lissendorf
List auf Sylt
Litzendorf
Löbau
Lobbach
Löberschütz
Löbichau
Löbnitz
Löchgau
Lochum
Löcknitz
Lockstedt
Loddin
Lödla
Loffenau
Löffingen
Lohbarbek
Lohberg
Lohe-Föhrden
Lohe-Rickelshof
Lohfelden
Lohheide
Lohkirchen
Löhma
Lohmar
Lohme
Lohmen
Löhnberg
Lohne
Lohnsfeld
Lohnweiler
Lohr a.Main
Lohra
Lohrheim
Lohsa / Łaz
Loiching
Loissin
Loitsche-Heinrichsberg
Loitz
Loitzendorf
Lollar
Löllbach
Lollschied
Lommatzsch
Longen
Longkamp
Longuich
Löningen
Lonnerstadt
Lonnig
Lonsee
Lonsheim
Looft
Loose
Löptin
Lorch
Lorsch
Lorscheid
Lorup
Lörzweiler
Losheim
Losheim am See
Lösnich
Lossatal
Loßburg
Lößnitz
Lottorf
Lottstetten
Lötzbeuren
Löwenberger Land
Löwenstedt
Löwenstein
Loxstedt
Lübbecke
Lübben / Lubin
Lübbenau/Spreewald / Lubnjow/Błota
Lübberstedt
Lübberstorf
Lübbow
Lübesse
Lüblow
Lubmin
Lübow
Lübstorf
Lübtheen
Lüchow
Lucka
Luckaitztal
Luckau
Luckenbach
Lückenburg
Luckenwalde
Luckow
Lüder
Lüdersburg
Lüdersdorf
Lüdersfeld
Lüdershagen
Lüdinghausen
Ludwigsau
Ludwigschorgast
Ludwigsfelde
Ludwigshafen am Rhein
Ludwigshöhe
Ludwigslust
Ludwigsstadt
Ludwigswinkel
Lüerdissen
Lugau/Erzgeb.
Lügde
Luhden
Luhe-Wildenau
Luhnstedt
Luisenthal
Lülsfeld
Lunden
Lünebach
Lünne
Lunow-Stolzenhagen
Lunzenau
Lupburg
Lürschau
Lüssow
Lustadt
Lütau
Lütetsburg
Lütjenburg
Lütjenholm
Lütjensee
Lütjenwestedt
Lütow
Lutterbek
Lüttow-Valluhn
Lützelbach
Lützen
Lutzerath
Lutzhorn
Lutzingen
Lützkampen
Lützow
Luxem
Lychen
Lykershausen
Maasen
Maasholm
Machern
Mackenbach
Mackenrodt
Magdala
Magstadt
Mahlberg
Mahlstetten
Mähren
Mähring
Maierhöfen
Maihingen
Maikammer
Mainaschaff
Mainbernheim
Mainburg
Mainhardt
Mainhausen
Mainleus
Mainstockheim
Maintal
Maisach
Maisborn
Maitenbeth
Maitzborn
Malberg
Malbergweich
Malborn
Malchin
Malching
Malchow
Malente
Malgersdorf
Malk Göhren
Mallersdorf-Pfaffenberg
Malliß
Malsburg-Marzell
Malsch
Malschwitz / Malešecy
Malsfeld
Malterdingen
Mammelzen
Mammendorf
Mamming
Manching
Mandelbachtal
Mandern
Manderscheid
Manhagen
Mannebach
Mannweiler-Cölln
Mansfeld
Manteler Forst
Manubach
Marbach
Marbach am Neckar
Margetshöchheim
Mariaposching
Marienberg
Marienfels
Marienfließ
Marienhafe
Marienhausen
Marienheide
Marienmünster
Marienrachdorf
Mariental
Marienwerder
Maring-Noviand
Marisfeld
Markdorf
Markersdorf
Markgröningen
Märkisch Buchholz
Märkisch Linden
Märkisch Luch
Märkische Heide/Markojska Góla
Märkische Höhe
Markkleeberg
Marklkofen
Marklohe
Markneukirchen
Markranstädt
Markt Berolzheim
Markt Bibart
Markt Einersheim
Markt Erlbach
Markt Indersdorf
Markt Nordheim
Markt Rettenbach
Markt Schwaben
Markt Taschendorf
Marktbergel
Marktbreit
Marktgraitz
Marktheidenfeld
Marktl
Marktleugast
Marktleuthen
Marktoberdorf
Marktoffingen
Marktredwitz
Marktrodach
Marktschellenberg
Marktschorgast
Marktsteft
Marktzeuln
Markvippach
Marloffstein
Marne
Marnerdeich
Marnheim
Maroldsweisach
Marolterode
Maroth
Marpingen
Marquartstein
Marsberg
Marschacht
Martensrade
Martfeld
Marth
Martinlamitzer Forst-Nord
Martinlamitzer Forst-Süd
Martinroda
Martinsheim
Martinshöhe
Martinstein
Marxen
Marxheim
Marxzell
Marzhausen
Marzling
Masburg
Maselheim
Maßbach
Massen-Niederlausitz
Massenbachhausen
Masserberg
Massing
Maßweiler
Mastershausen
Masthorn
Matzenbach
Matzerath
Mauchenheim
Mauden
Mauel
Mauerstetten
Maulbronn
Maulburg
Mauschbach
Mauth
Mauther Forst
Maxdorf
Maxhütte-Haidhof
Maxsain
Mayen
Mayschoß
Mechelroda
Mechernich
Mechow
Mechtersen
Meckenbach
Meckenbeuren
Meckenheim
Meckesheim
Medard
Meddersheim
Meddewade
Medebach
Medelby
Medlingen
Medow
Meeder
Meerane
Meerbeck
Meerfeld
Meersburg
Meesiger
Meezen
Megesheim
Meggerdorf
Mehlbach
Mehlbek
Mehlingen
Mehlmeisel
Mehmels
Mehna
Mehren
Mehring
Mehrstetten
Meierhöfer Seite
Meiersberg
Meinborn
Meinersen
Meinerzhagen
Meineweh
Meinheim
Meiningen
Meisburg
Meisenheim
Meißen
Meißenheim
Meitingen
Melbeck
Melchow
Meldorf
Melle
Mellenthin
Mellingen
Mellinghausen
Mellrichstadt
Mellrichstadter Forst
Melsbach
Melsdorf
Melsungen
Memmelsdorf
Memmingerberg
Mendig
Mengerschied
Mengerskirchen
Mengkofen
Menningen
Menslage
Menzendorf
Meppen
Merching
Merchweiler
Merdingen
Merenberg
Mering
Merkelbach
Merkendorf
Merklingen
Merlscheid
Mermuth
Merschbach
Merseburg
Mertendorf
Mertesdorf
Mertesheim
Mertingen
Mertloch
Merxhausen
Merxheim
Merzalben
Merzdorf
Merzen
Merzenich
Merzhausen
Merzig
Merzkirchen
Merzweiler
Meschede
Mescherin
Mesekenhagen
Mesenich
Mespelbrunn
Messel
Messenkamp
Messerich
Messingen
Meßkirch
Meßstetten
Mestlin
Metelen
Metelsdorf
Metten
Mettendorf
Mettenheim
Metterich
Mettingen
Mettlach
Mettmann
Mettweiler
Metzenhausen
Metzingen
Meudt
Meura
Meusebach
Meuselwitz
Meuspath
Meyenburg
Michelau i.OFr.
Michelau i.Steigerwald
Michelbach
Michelbach an der Bilz
Michelbuch
Michelfeld
Michelsneukirchen
Michelstadt
Michendorf
Mickhausen
Midlum
Miehlen
Mielkendorf
Miellen
Miesbach
Miesitz
Mietingen
Milda
Mildenau
Mildstedt
Millienhagen-Oebelitz
Milmersdorf
Milow
Milower Land
Miltach
Miltenberg
Mindelheim
Mindelstetten
Minderlittgen
Minfeld
Minheim
Mintraching
Mirow
Misselberg
Missen-Wilhams
Mistelbach
Mistelgau
Mistorf
Mittelangeln
Mittelbiberach
Mittelbrunn
Mitteleschenbach
Mittelfischbach
Mittelherwigsdorf
Mittelhof
Mittelneufnach
Mittelnkirchen
Mittelpöllnitz
Mittelreidenbach
Mittelsinn
Mittelsömmern
Mittelstenahe
Mittelstetten
Mittelstrimmig
Mittenaar
Mittenwald
Mittenwalde
Mitterfels
Mitterskirchen
Mitterteich
Mittweida
Mitwitz
Mixdorf
Möckern
Möckmühl
Mockrehna
Modautal
Mödingen
Mogendorf
Mögglingen
Möglingen
Mohlsdorf-Teichwolframsdorf
Möhnesee
Möhnsen
Möhrendorf
Mohrkirch
Moisburg
Molauer Land
Molbergen
Molfsee
Möllenbeck
Möllenhagen
Mölln
Molsberg
Molschleben
Mölschow
Mölsheim
Moltzow
Molzhain
Mömbris
Mömlingen
Mommenheim
Mönchberg
Mönchgut
Mönchhagen
Mönchpfiffel-Nikolausrieth
Mönchsdeggingen
Mönchsroth
Mönchweiler
Monheim
Monheim am Rhein
Mönkeberg
Mönkebude
Mönkhagen
Mönkloh
Monreal
Monschau
Monsheim
Mönsheim
Monstab
Montabaur
Möntenich
Monzelfeld
Monzernheim
Monzingen
Moordiek
Moorenweis
Moorhusen
Moormerland
Moorrege
Moorweg
Moosach
Moosbach
Moosburg
Moosburg a.d.Isar
Moosinning
Moosthenning
Moraas
Morbach
Mörel
Mörfelden-Walldorf
Moringen
Moritzburg
Moritzheim
Mörlen
Mörlenbach
Mörnsheim
Morsbach
Mörsbach
Mörschbach
Morscheid
Morschen
Morschheim
Mörschied
Mörsdorf
Mörsfeld
Morshausen
Mörstadt
Mosbach
Mosbruch
Moschheim
Moselkern
Möser
Mossautal
Moßbach
Mössingen
Mottener Forst-Süd
Möttingen
Mötzing
Mötzingen
Mözen
Mucheln
Mücheln
Muchow
Mücka / Mikow
Mückeln
Mudau
Mudenbach
Mudersbach
Mudershausen
Mügeln
Muggensturm
Müglitztal
Mühbrook
Mühl Rosin
Mühlacker
Mühlau
Mühlberg/Elbe
Mühldorf a.Inn
Mühldorfer Hart
Mühlen Eichsen
Mühlenbach
Mühlenbarbek
Mühlenbecker Land
Mühlenberge
Mühlenfließ
Mühlenrade
Mühlental
Mühlhausen
Mühlhausen im Täle
Mühlhausen-Ehingen
Mühlhausen/Thüringen
Mühlheim
Mühlheim am Main
Mühlheim an der Donau
Mühlingen
Mühlpfad
Mühltal
Muhr a.See
Mülbach
Mulda/Sa.
Muldenhammer
Muldestausee
Mulfingen
Mülheim an der Mosel
Mülheim an der Ruhr
Mülheim-Kärlich
Müllenbach
Müllheim
Müllheim im Markgräflerland
Müllrose
Mülsen
Münchberg
Müncheberg
Münchehofe
Münchenbernsdorf
Münchhausen
Münchsmünster
Münchsteinach
Münchwald
Münchweiler
Münchweiler am Klingbach
Münchweiler an der Alsenz
Münchweiler an der Rodalb
Mundelsheim
Munderkingen
Mündersbach
Munkbrarup
Münnerstadt
Munningen
Münsing
Münsingen
Münster-Sarmsheim
Münsterappel
Münsterdorf
Münsterhausen
Münstermaifeld
Münstertal/Schwarzwald
Münzenberg
Murchin
Mürlenbach
Murnau a.Staffelsee
Murrhardt
Müsch
Müschenbach
Mustin
Musweiler
Mutlangen
Mutterschied
Mutterstadt
Mützenich
Muxerath
Nabburg
Nachrodt-Wiblingwerde
Nachtsheim
Nackenheim
Nadrensee
Nagold
Nahrendorf
Naila
Nalbach
Namborn
Nandlstadt
Nannhausen
Nanzdietschweiler
Nasingen
Nassenfels
Nastätten
Natendorf
Nattenheim
Nattheim
Nauen
Nauendorf
Nauheim
Naumburg
Naundorf
Naunheim
Naunhof
Nauort
Naurath
Nauroth
Nausnitz
Nazza
Nebelschütz / Njebjelčicy
Nebra
Neckarbischofsheim
Neckargemünd
Neckargerach
Neckarsteinach
Neckarsulm
Neckartailfingen
Neckartenzlingen
Neckarwestheim
Neckarzimmern
Neddemin
Neenstetten
Neetze
Neetzka
Neetzow-Liepen
Negenborn
Negenharrie
Negernbötel
Nehms
Nehmten
Nehren
Neichen
Neidenbach
Neidenfels
Neidenstein
Neidlingen
Neiße-Malxetal/Dolina Nysa-Małksa
Neißeaue
Neißemünde
Neitersen
Nellingen
Nemsdorf-Göhrendorf
Nenndorf
Nennhausen
Nennslingen
Nentershausen
Nerdlen
Nerenstetten
Neresheim
Neritz
Neroth
Nersingen
Nerzweiler
Neschwitz / Njeswačidło
Nesse-Apfelstädt
Nesselwang
Nessetal
Netphen
Nettelsee
Nettersheim
Nettetal
Netzbach
Netzschkau
Neu Boltenhagen
Neu Darchau
Neu Duvenstedt
Neu Gülze
Neu Kaliß
Neu Kosenow
Neu Poserin
Neu Wulmstorf
Neu Zauche/Nowa Niwa
Neu-Anspach
Neu-Bamberg
Neu-Eichenberg
Neu-Isenburg
Neu-Seeland/Nowa Jazorina
Neubauer Forst-Nord
Neubauer Forst-Süd
Neuberend
Neuberg
Neubeuern
Neubiberg
Neubörger
Neubrunn
Neubukow
Neubulach
Neuburg
Neuburg a.d.Donau
Neuburg a.d.Kammel
Neuburg a.Inn
Neuburg am Rhein
Neuching
Neudenau
Neudorf-Bornstein
Neudrossenfeld
Neuenbrook
Neuenburg
Neuenbürg
Neuenburg am Rhein
Neuendeich
Neuendettelsau
Neuendorf
Neuendorf b. Elmshorn
Neuendorf-Sachsenbande
Neuengönna
Neuengörs
Neuenhagen
Neuenhagen bei Berlin
Neuenhaus
Neuenkirchen
Neuenkirchen-Vörden
Neuenmarkt
Neuenrade
Neuensalz
Neuensorger Forst
Neuenstadt
Neuenstadt am Kocher
Neuenstein
Neuental
Neuerburg
Neuerkirch
Neufahrn b.Freising
Neufahrn i.NB
Neufeld
Neufelderkoog
Neuffen
Neufra
Neufraunhofen
Neuhardenberg
Neuharlingersiel
Neuhaus
Neuhaus a.d.Pegnitz
Neuhaus a.Inn
Neuhaus am Rennweg
Neuhäusel
Neuhausen
Neuhausen auf den Fildern
Neuhausen ob Eck
Neuhausen/Erzgeb.
Neuhausen/Spree / Kopańce/Sprjewja
Neuheilenbach
Neuhemsbach
Neuhof
Neuhof a.d.Zenn
Neuhofen
Neuhütten
Neukalen
Neukamperfehn
Neukieritzsch
Neukirch
Neukirch/Lausitz
Neukirchen
Neukirchen b.Hl.Blut
Neukirchen b.Sulzbach-Rosenberg
Neukirchen vorm Wald
Neukirchen-Balbini
Neukirchen-Vluyn
Neukirchen/Erzgeb.
Neukirchen/Pleiße
Neukloster
Neulehe
Neuleiningen
Neuler
Neulewin
Neulingen
Neulußheim
Neumagen-Dhron
Neumark
Neumarkt i.d.OPf.
Neumarkt-Sankt Veit
Neunburg vorm Wald
Neundorf
Neunhofer Forst
Neunkhausen
Neunkirchen
Neunkirchen a.Brand
Neunkirchen a.Sand
Neunkirchen am Potzberg
Neunkirchen-Seelscheid
Neuötting
Neupetershain/Nowe Wiki
Neupotz
Neureichenau
Neuried
Neuruppin
Neusalza-Spremberg
Neusäß
Neuschönau
Neuschoo
Neusitz
Neusorg
Neustadt a.d.Aisch
Neustadt a.d.Donau
Neustadt a.d.Waldnaab
Neustadt a.Main
Neustadt am Kulm
Neustadt am Rübenberge
Neustadt an der Orla
Neustadt an der Weinstraße
Neustadt b.Coburg
Neustadt in Holstein
Neustadt in Sachsen
Neustadt-Glewe
Neustadt/ Westerwald
Neustadt/Vogtl.
Neustetten
Neustrelitz
Neutraubling
Neutrebbin
Neuweiler
Neuwirtshauser Forst
Neuwittenbek
Neuzelle
Neverin
Neversdorf
Newel
Nickenich
Nidda
Niddatal
Nidderau
Nideggen
Nieblum
Niebüll
Nieby
Nieden
Niedenstein
Nieder Kostenz
Nieder-Hilbersheim
Nieder-Olm
Nieder-Wiesen
Niederahr
Niederaichbach
Niederalben
Niederalteich
Niederau
Niederaula
Niederbachheim
Niederbergkirchen
Niederbösa
Niederbreitbach
Niederbrombach
Niederburg
Niederdorf
Niederdorfelden
Niederdreisbach
Niederdürenbach
Niedere Börde
Niederelbert
Niederer Fläming
Niedererbach
Niedereschach
Niederfell
Niederfinow
Niederfischbach
Niederfrohna
Niederfüllbach
Niedergebra
Niedergeckler
Niedergörsdorf
Niederhambach
Niederhausen
Niederhausen an der Appel
Niederheimbach
Niederhofen
Niederhorbach
Niederhosenbach
Niederirsen
Niederkassel
Niederkirchen
Niederkirchen bei Deidesheim
Niederkrüchten
Niederkumbd
Niederlangen
Niederlauch
Niederlauer
Niedermohr
Niedermoschel
Niedermurach
Niedernberg
Niederneisen
Niedernhall
Niedernhausen
Niedernwöhren
Niederöfflingen
Niederorschel
Niederotterbach
Niederpierscheid
Niederraden
Niederrieden
Niederroßbach
Niedersayn
Niederscheidweiler
Niederschlettenbach
Niederschönenfeld
Niedersohren
Niederstadtfeld
Niederstaufenbach
Niederstedem
Niedersteinebach
Niederstetten
Niederstotzingen
Niedert
Niedertaufkirchen
Niedertiefenbach
Niedertrebra
Niederviehbach
Niederwallmenach
Niederwambach
Niederweiler
Niederweis
Niederwerrn
Niederwerth
Niederwiesa
Niederwinkling
Niederwörresbach
Niederwürschnitz
Niederzier
Niederzissen
Niefern-Öschelbronn
Nieheim
Niehl
Niemegk
Niemetal
Nienborstel
Nienburg
Nienbüttel
Niendorf
Niendorf bei Berkenthin
Niendorf/ Stecknitz
Nienhagen
Nienstädt
Nienwohld
Niepars
Niersbach
Nierstein
Niesgrau
Niesky
Nieste
Niestetal
Nievern
Nimritz
Nimshuscheid
Nimsreuland
Nindorf
Nister
Nister-Möhrendorf
Nisterau
Nisterberg
Nistertal
Nittel
Nittenau
Nittendorf
Nobitz
Nochern
Nohen
Nohfelden
Nomborn
Nonnenhorn
Nonnenkloster
Nonnweiler
Norath
Norddeich
Norddorf auf Amrum
Nordendorf
Nordenham
Norderbrarup
Norderfriedrichskoog
Norderheistedt
Nordermeldorf
Norderney
Norderwöhrden
Nordhackstedt
Nordhalben
Nordharz
Nordhastedt
Nordhausen
Nordheim
Nordheim a.Main
Nordheim v.d.Rhön
Nordhofen
Nordkirchen
Nordleda
Nördlingen
Nordrach
Nordseeinsel Memmert
Nordsehl
Nordstemmen
Nordstrand
Nordwalde
Nordwestuckermark
Norheim
Norken
Norstedt
Nörten-Hardenberg
Nörtershausen
Northeim
Nortmoor
Nortorf
Nortrup
Nörvenich
Nossen
Nossendorf
Nossentiner Hütte
Nostorf
Nothweiler
Nottensdorf
Nottertal-Heilinger Höhen
Nottfeld
Nottleben
Nottuln
Notzingen
Nübbel
Nübel
Nüdlingen
Nufringen
Nümbrecht
Nünchritz
Nünschweiler
Nürburg
Nürtingen
Nusbaum
Nusplingen
Nußbach
Nußbaum
Nußdorf
Nußdorf a.Inn
Nusse
Nußloch
Nustrow
Nüsttal
Nuthe-Urstromtal
Nuthetal
Nutteln
Ober Kostenz
Ober-Flörsheim
Ober-Hilbersheim
Ober-Mörlen
Ober-Olm
Ober-Ramstadt
Oberahr
Oberalben
Oberammergau
Oberarnbach
Oberasbach
Oberau
Oberaudorf
Oberaula
Oberaurach
Oberbachheim
Oberbarnim
Oberbergkirchen
Oberbettingen
Oberbillig
Oberbodnitz
Oberboihingen
Oberbösa
Oberbrombach
Oberdachstetten
Oberderdingen
Oberdiebach
Oberding
Oberdischingen
Oberdolling
Oberdreis
Oberdürenbach
Obere Warnow
Oberehe-Stroheich
Oberelbert
Oberelsbach
Oberelz
Obererbach
Oberfell
Oberfischbach
Obergeckler
Obergriesbach
Obergröningen
Obergünzburg
Obergurig / Hornja Hórka
Oberhaching
Oberhaid
Oberhambach
Oberharmersbach
Oberharz
Oberharz am Brocken
Oberhausen an der Appel
Oberhausen an der Nahe
Oberhausen bei Kirn
Oberhausen-Rheinhausen
Oberheimbach
Oberheldrungen
Oberhof
Oberhonnefeld-Gierend
Oberhosenbach
Oberickelsheim
Oberirsen
Oberkail
Oberkirch
Oberkirn
Oberkochen
Oberkotzau
Oberkrämer
Oberlahr
Oberlangen
Oberlascheid
Oberlauch
Oberleichtersbach
Oberlungwitz
Obermaiselstein
Obermarchtal
Obermaßfeld-Grimmenthal
Obermeitingen
Obermichelbach
Obermoschel
Obernbreit
Obernburg a.Main
Oberndorf
Oberndorf a.Lech
Oberndorf am Neckar
Oberneisen
Oberneukirchen
Obernfeld
Obernheim
Obernheim-Kirchenarnbach
Obernhof
Obernholz
Obernkirchen
Obernzell
Obernzenn
Oberöfflingen
Oberoppurg
Oberostendorf
Oberotterbach
Oberottmarshausen
Oberpframmern
Oberpierscheid
Oberpleichfeld
Oberpöring
Oberraden
Oberreichenbach
Oberreidenbach
Oberreute
Oberried
Oberrieden
Oberriexingen
Oberrod
Oberroggenburger Wald
Oberroßbach
Oberrot
Oberroth
Oberscheidweiler
Oberscheinfeld
Oberschleißheim
Oberschlettenbach
Oberschneiding
Oberschöna
Oberschönegg
Oberschwarzach
Oberschweinbach
Obersimten
Obersinn
Obersöchering
Obersontheim
Oberstadion
Oberstadt
Oberstadtfeld
Oberstaufen
Oberstaufenbach
Oberstdorf
Oberstedem
Obersteinebach
Oberstenfeld
Oberstreit
Oberstreu
Obersulm
Obersülzen
Obersüßbach
Obertaufkirchen
Oberteuringen
Oberthal
Oberthulba
Obertiefenbach
Obertraubling
Obertrebra
Obertrubach
Obertshausen
Oberuckersee
Oberursel
Oberviechtach
Oberwallmenach
Oberwambach
Oberweid
Oberweiler
Oberweiler im Tal
Oberweiler-Tiefenbach
Oberweis
Oberwesel
Oberwiera
Oberwies
Oberwiesen
Oberwiesenthal
Oberwolfach
Oberwörresbach
Oberzent
Oberzissen
Obhausen
Obing
Obrigheim
Ochsenfurt
Ochsenhausen
Ochtendung
Ochtersum
Ochtrup
Ockenfels
Ockenheim
Ockfen
Ockholm
Odderade
Odelzhausen
Odenbach
Odenthal
Oderaue
Oderberg
Odernheim
Odernheim am Glan
Oderwitz
Odisheim
Oebisfelde-Weferlingen
Oechsen
Oederan
Oederquart
Oedheim
Oelde
Oelixdorf
Oelsberg
Oelsnitz/Erzgeb.
Oelsnitz/Vogtl.
Oer-Erkenschwick
Oerel
Oering
Oerlenbach
Oerlinghausen
Oersberg
Oersdorf
Oeschebüttel
Oesterdeichstrich
Oesterwurth
Oestrich-Winkel
Oettern
Oettersdorf
Oettingen i.Bay.
Oetzen
Oevenum
Oeversee
Offenau
Offenbach am Main
Offenbach an der Queich
Offenbach-Hundheim
Offenberg
Offenbüttel
Offenhausen
Offenheim
Offingen
Offstein
Ofterdingen
Ofterschwang
Oftersheim
Oggelshausen
Ohlenhard
Ohlsbach
Ohlstadt
Ohlweiler
Ohmbach
Ohmden
Öhningen
Ohorn
Ohrdruf
Ohrenbach
Öhringen
Ohrum
Olbernhau
Olbersdorf
Ölbronn-Dürrn
Olching
Oldenborstel
Oldenburg in Holstein
Oldenbüttel
Oldendorf
Oldenhütten
Oldenswort
Oldersbek
Olderup
Oldsum
Olfen
Ollendorf
Öllingen
Ollmuth
Olmscheid
Olsberg
Olsbrücken
Olsdorf
Ölsen
Olzheim
Omerz u. Roter Berg
Onsdorf
Opfenbach
Öpfingen
Oppach
Oppenau
Oppenheim
Oppenweiler
Oppershausen
Oppertshausen
Oppurg
Oranienbaum-Wörlitz
Oranienburg
Orbis
Orenhofen
Orfgen
Orlamünde
Orlenbach
Ormont
Ornbau
Orsfeld
Orsingen-Nenzingen
Ortenberg
Ortenburg
Ortrand
Osann-Monzel
Osburg
Oschatz
Oschersleben
Osdorf
Osing
Osloß
Oßling / Wóslink
Ostbevern
Osteel
Ostelsheim
Ostenfeld
Oster-Ohrstedt
Osterberg
Osterbruch
Osterburg
Osterburken
Osterby
Ostercappeln
Ostereistedt
Osterfeld
Osterheide
Osterhever
Osterhofen
Osterholz-Scharmbeck
Osterhorn
Osternienburger Land
Osterode
Osterode am Harz
Osterrade
Osterrönfeld
Osterspai
Osterstedt
Osterwald
Osterwieck
Osterzell
Ostfildern
Osthausen-Wülfershausen
Ostheim v.d.Rhön
Osthofen
Ostrach
Ostramondra
Ostrhauderfehn
Östringen
Ostritz
Ostrohe
Oststeinbek
Ötigheim
Ötisheim
Ottenbach
Ottenbüttel
Ottendorf
Ottendorf-Okrilla
Ottenhofen
Ottenhöfen
Ottenhöfen im Schwarzwald
Ottensoos
Ottenstein
Otterbach
Otterberg
Otterfing
Otterndorf
Ottersberg
Ottersheim
Ottersheim bei Landau
Otterstadt
Ottersweier
Otterwisch
Otting
Ottobeuren
Ottobrunn
Ottrau
Ottweiler
Otzberg
Otzing
Ötzingen
Otzweiler
Ovelgönne
Overath
Owingen
Owschlag
Oy-Mittelberg
Oybin
Oyten
Padenstedt
Pahlen
Painten
Paitzdorf
Palling
Palzem
Pampow
Panker
Panketal
Panschwitz-Kuckau / Pančicy-Kukow
Pantelitz
Panten
Pantenburg
Panzweiler
Papenburg
Papendorf
Papenhagen
Pappenheim
Parchim
Parchtitz
Parkstein
Parkstetten
Parsau
Parsberg
Parsteinsee
Partenheim
Partenstein
Partensteiner Forst
Parthenstein
Paschel
Pasewalk
Paska
Passade
Passee
Passow
Pastetten
Patersberg
Patersdorf
Pätow-Steegen
Pattensen
Patzig
Paulinenaue
Paunzhausen
Pausa-Mühltroff
Päwesin
Pechbrunn
Peenehagen
Peenemünde
Peffingen
Pegau
Pegestorf
Pegnitz
Peine
Peissen
Peißenberg
Peiting
Peitz/Picnjo
Pellingen
Pellworm
Pemfling
Penig
Penkun
Pennigsehl
Pentling
Penzberg
Penzin
Penzing
Penzlin
Perach
Perasdorf
Perkam
Perlacher Forst
Perleberg
Perlesreut
Perlin
Perscheid
Pessin
Petersaurach
Petersberg
Petersdorf
Petershagen
Petershagen/Eggersdorf
Petershausen
Peterslahr
Peterswald-Löffelscheid
Pettendorf
Petting
Pettstadt
Peuschen
Pfaffen-Schwabenheim
Pfaffenhausen
Pfaffenhofen
Pfaffenhofen a.d.Glonn
Pfaffenhofen a.d.Ilm
Pfaffenhofen a.d.Roth
Pfaffenweiler
Pfaffing
Pfaffschwende
Pfakofen
Pfalzfeld
Pfalzgrafenweiler
Pfarrkirchen
Pfarrweisach
Pfatter
Pfedelbach
Pfeffelbach
Pfeffenhausen
Pferdingsleben
Pfinztal
Pfofeld
Pförring
Pforzen
Pfreimd
Pfronstetten
Pfronten
Pfullendorf
Pfullingen
Pfungstadt
Philippsburg
Philippsheim
Philippsreut
Philippsreuter Wald
Philippsthal
Picher
Pickließem
Piding
Pielenhofen
Piesport
Pillig
Pilsach
Pilsting
Pingelshagen
Pinneberg
Pinnow
Pintesfeld
Pinzberg
Pirna
Pirow
Pittenbach
Pittenhart
Plaaz
Plaidt
Planebruch
Planegg
Planetal
Plankenfels
Plankstadt
Plascheid
Plate
Plattenburg
Plattling
Plau am See
Plaue
Plech
Pleckensteiner Wald
Pleckhausen
Pleidelsheim
Plein
Pleinfeld
Pleiskirchen
Pleisweiler-Oberhofen
Pleitersheim
Pleizenhausen
Plessa
Plettenberg
Pleystein
Pliening
Pliezhausen
Plochingen
Plößberg
Plothen
Plötzkau
Plöwen
Plüderhausen
Plütscheid
Pluwig
Pockau-Lengefeld
Pocking
Pöcking
Podelzig
Pogeez
Poggensee
Pohle
Pohlheim
Pohnsdorf
Poing
Pokrent
Polch
Pölchow
Pölich
Pölitz
Polle
Pollenfeld
Pollhagen
Polling
Polsingen
Pölzig
Polzow
Pommelsbrunn
Pommerby
Pommern
Pommersfelden
Pomster
Ponitz
Poppenbüll
Poppendorf
Poppenhausen
Poppenricht
Pörmitz
Pörnbach
Porta Westfalica
Pöschendorf
Poseritz
Pösing
Pößneck
Postau
Postbauer-Heng
Posterstein
Postfeld
Postlow
Postmünster
Pottenstein
Pöttmes
Pottum
Poxdorf
Poyenberg
Prackenbach
Pragsdorf
Prasdorf
Prath
Prebberede
Prebitz
Preetz
Preischeid
Premnitz
Prenzlau
Prerow
Pressath
Presseck
Pressig
Pretzfeld
Preußisch Oldendorf
Prezelle
Priborn
Prichsenstadt
Prien a.Chiemsee
Priepert
Priesendorf
Priestewitz
Prinzenmoor
Prinzhöfte
Pripsleben
Prisdorf
Prislich
Prittriching
Pritzier
Pritzwalk
Probsteierhagen
Probstzella
Prohn
Pronsfeld
Pronstorf
Prosselsheim
Prötzel
Pruchten
Prüll
Prümzurlay
Prutting
Püchersreuth
Puchheim
Pudagla
Puderbach
Pullach i.Isartal
Pullenreuth
Pulsnitz
Pünderich
Pupplinger Au
Pürgen
Puschendorf
Puschwitz / Bóšicy
Putbus
Putgarten
Putlitz
Püttlingen
Putzbrunn
Pyrbaum
Quakenbrück
Quarnbek
Quarnstedt
Quaschwitz
Quedlinburg
Queidersbach
Quendorf
Querenhorst
Querfurt
Quernheim
Quickborn
Quiddelbach
Quierschied
Quirnbach
Quirnbach/ Pfalz
Quirnheim
Quitzdorf
Quitzdorf am See / Kwetanecy pri jezoru
Raa-Besenbek
Rabel
Raben Steinfeld
Rabenau
Rabenholz
Rabenkirchen-Faulück
Rabenstein/Fläming
Räbke
Räckelwitz / Worklecy
Racksen
Rackwitz
Radbruch
Raddestorf
Rade b. Hohenwestedt
Rade b. Rendsburg
Radeberg
Radebeul
Radeburg
Radevormwald
Radibor / Radwor
Radolfzell
Radolfzell am Bodensee
Raesfeld
Ragow-Merz
Raguhn-Jeßnitz
Rahden
Rainau
Raisting
Raitenbuch
Ralbitz-Rosenthal / Ralbicy-Róžant
Ralingen
Ralswiek
Ramberg
Rambin
Ramerberg
Ramhusen
Rammelsbach
Rammenau
Rammingen
Ramsau b.Berchtesgaden
Ramsen
Ramstedt
Ramstein-Miesenbach
Ramsthal
Randersacker
Randowtal
Rangendingen
Rangsdorf
Ranis
Rankwitz
Rannungen
Ransbach-Baumbach
Ranschbach
Ranstadt
Ransweiler
Rantrum
Rantzau
Rappin
Raschau-Markersbach
Rascheid
Rasdorf
Rastdorf
Rastede
Rastenberg
Rastorf
Rastow
Ratekau
Rathen
Rathenow
Rathjensdorf
Rathmannsdorf
Rathskirchen
Rathsweiler
Ratshausen
Rattelsdorf
Rattenberg
Rattenkirchen
Rattiszell
Ratzeburg
Ratzert
Rätzlingen
Raubach
Raubling
Rauda
Rauenberg
Rauhenebrach
Raumbach
Raunheim
Rauschenberg
Rauschwitz
Rausdorf
Ravengiersburg
Ravenstein
Raversbeuren
Rayerschied
Rechberghausen
Rechenberg-Bienenmühle
Rechlin
Rechtenbach
Rechtenstein
Rechtmehring
Rechtsupweg
Recke
Reckendorf
Reckenroth
Reckershausen
Reddelich
Redefin
Rednitzhembach
Redwitz a.d.Rodach
Reesdorf
Reeßum
Regenstauf
Regesbostel
Regis-Breitingen
Regnitzlosau
Rehau
Rehbach
Rehborn
Rehburg-Loccum
Rehden
Reher
Rehfelde
Rehhorst
Rehling
Rehlingen
Rehlingen-Siersburg
Rehm-Flehde-Bargen
Rehna
Rehweiler
Reichartshausen
Reichelsheim
Reichenau
Reichenbach
Reichenbach am Heuberg
Reichenbach an der Fils
Reichenbach im Vogtland
Reichenbach-Steegen
Reichenbach/O.L.
Reichenberg
Reichenow-Möglin
Reichenschwand
Reichenwalde
Reichersbeuern
Reichertshausen
Reichertsheim
Reichertshofen
Reichling
Reichshof
Reichstädt
Reichsthal
Reichweiler
Reidenhausen
Reifenberg
Reiferscheid
Reiff
Reiffelbach
Reifferscheid
Reilingen
Reimerath
Reimershagen
Reimlingen
Reinbek
Reinfeld
Reinhardshagen
Reinhardtsdorf-Schöna
Reinheim
Reinholterode
Reinsberg
Reinsbüttel
Reinsdorf
Reinsfeld
Reinstädt
Reinstorf
Reipeldingen
Reipoltskirchen
Reisbach
Reischach
Reiskirchen
Reit im Winkl
Reitwein
Reitzenhain
Reken
Rellingen
Relsberg
Remagen
Remchingen
Remlingen
Remlingen-Semmenstedt
Remmels
Remptendorf
Remse
Remseck
Remseck am Neckar
Remshalden
Renchen
Rendsburg
Rendswühren
Rengsdorf
Renkenberge
Rennau
Rennerod
Rennertshofen
Renningen
Renquishausen
Renthendorf
Rentweinsdorf
Reppenstedt
Rerik
Rethem
Rethwisch
Retschow
Rettenbach
Rettenbach a.Auerberg
Rettenberg
Retterath
Rettersen
Rettershain
Rettert
Retzow
Retzstadt
Reudelsterz
Reurieth
Reußenköge
Reute
Reuth
Reuth b.Erbendorf
Rhade
Rhauderfehn
Rhaunen
Rheda-Wiedenbrück
Rhede
Rheinau
Rheinbach
Rheinberg
Rheinböllen
Rheinbreitbach
Rheinbrohl
Rheinfelden
Rheinhausen
Rheinmünster
Rheinsberg
Rheinstetten
Rheinzabern
Rhens
Rheurdt
Rhinow
Rhodt
Rhodt unter Rietburg
Rhönblick
Rhumspringe
Ribbesbüttel
Ribnitz-Damgarten
Richtenberg
Rickenbach
Rickert
Rickling
Riedbach
Riede
Riedelberg
Rieden
Rieden am Forggensee
Riedenberg
Riedenburg
Riedenheim
Riederich
Riedering
Riedhausen
Riedlingen
Riedstadt
Riegel am Kaiserstuhl
Riegelsberg
Riegenroth
Riegsee
Riekofen
Rielasingen-Worblingen
Rieneck
Rieps
Riepsdorf
Riesa
Riesbürg
Rieschweiler-Mühlbach
Rieseby
Rieste
Riesweiler
Rietberg
Rietheim-Weilheim
Riethnordhausen
Rietschen / Rěčicy
Rietz-Neuendorf
Rietzneuendorf-Staakow
Rimbach
Rimpar
Rimsberg
Rimsting
Rinchnach
Ringelai
Ringgau
Ringleben
Ringsberg
Ringsheim
Rinnthal
Rinteln
Rinzenberg
Rippershausen
Risum-Lindholm
Ritschenhausen
Ritterhude
Rittersdorf
Rittersheim
Ritzerau
Ritzerow
Rivenich
Riveris
Röbel/Müritz
Rochau
Rochlitz
Rockenberg
Rockenhausen
Rockeskyll
Röckingen
Rockstedt
Röckwitz
Rodalben
Rodder
Rödelhausen
Rödelmaier
Rödelsee
Roden
Rodenäs
Rodenbach
Rodenbach bei Puderbach
Rodenbek
Rodenberg
Rödental
Röderaue
Röderland
Rödermark
Rödern
Rodershausen
Rödersheim-Gronau
Rodewald
Rodewisch
Rodgau
Roding
Rödinghausen
Roduchelstorf
Roetgen
Röfingen
Rogätz
Roggenburg
Roggendorf
Roggenstorf
Roggentin
Rögling
Rögnitz
Rohlstorf
Rohr i.NB
Rohrbach
Rohrberg
Rohrbrunner Forst
Rohrdorf
Rohrenfels
Röhrmoos
Röhrnbach
Rohrsen
Roigheim
Roklum
Röllbach
Rollshausen
Rollwitz
Römerberg
Römershager Forst-Nord
Römershager Forst-Ost
Römerstein
Römhild
Rommersheim
Rommerskirchen
Römnitz
Romrod
Römstedt
Rondeshagen
Ronneburg
Ronnenberg
Ronsberg
Ronshausen
Rorodt
Rosbach v. d. Höhe
Roschbach
Rosche
Roscheid
Rosdorf
Roseburg
Rosenau
Rosenbach
Rosenbach/Vogtl.
Rosendahl
Rosendorf
Rosenfeld
Rosenkopf
Rosenow
Rosenthal am Rennsteig
Rosenthal-Bielatal
Rositz
Roskow
Röslau
Rösrath
Rossau
Roßbach
Roßbacher Forst
Roßdorf
Roßhaupten
Rossin
Roßleben-Wiehe
Rossow
Roßtal
Roßwein
Rot am See
Rot an der Rot
Rotenburg
Rotenburg a. d. Fulda
Rotenhain
Rötgesbüttel
Roth an der Our
Roth bei Prüm
Rötha
Rothemühl
Rothenbach
Röthenbach
Röthenbach a.d.Pegnitz
Rothenbuch
Rothenbucher Forst
Rothenburg
Rothenburg ob der Tauber
Rothenburg/O.L.
Rothenfels
Rothenklempenow
Rothenstein
Röthlein
Rothselberg
Rötsweiler-Nockenthal
Rott a.Inn
Rottach-Egern
Rottenacker
Röttenbach
Rottenbuch
Rottenburg
Rottenburg a.d.Laaber
Rottenburg am Neckar
Rottendorf
Rotter Forst-Nord
Rotter Forst-Süd
Rotthalmünster
Röttingen
Rottweil
Rövershagen
Roxheim
Rubenow
Rubkow
Rückeroth
Rückersdorf
Rückersdorfer Forst
Rückholz
Rückweiler
Rudelzhausen
Rüdenau
Rüdenhausen
Ruderatshofen
Rudersberg
Rüdersdorf
Rüdersdorf bei Berlin
Rüdershausen
Ruderting
Rüdesheim
Rüdesheim am Rhein
Rüdnitz
Rudolstadt
Rugendorf
Rügge
Rügland
Rühen
Ruhla
Ruhland
Ruhmannsfelden
Ruhner Berge
Ruhpolding
Rühstädt
Ruhstorf a.d.Rott
Ruhwinkel
Rukieten
Rullstorf
Rülzheim
Rumbach
Rümmelsheim
Rümmingen
Rumohr
Rümpel
Runding
Runkel
Ruppach-Goldhausen
Ruppertsberg
Ruppertsecken
Ruppertshofen
Ruppertshüttener Forst
Ruppertsweiler
Ruppichteroth
Ruschberg
Rüscheid
Rüsselsheim am Main
Rüssingen
Rustenfelde
Rutesheim
Rüthen
Rüthnick
Ruthweiler
Rüting
Rutsweiler
Rutsweiler am Glan
Rutsweiler an der Lauter
Ruttersdorf-Lotschen
Saal a.d.Donau
Saal a.d.Saale
Saalburg-Ebersdorf
Saaldorf-Surheim
Saalfeld/Saale
Saalstadt
Saara
Saarburg
Saarlouis
Saarwellingen
Sachsen b.Ansbach
Sachsenhagen
Sachsenheim
Sachsenkam
Sachsenwald
Saerbeck
Saffig
Sagard
Sahms
Sailauf
Sailaufer Forst
Salach
Salching
Saldenburg
Salgen
Sallgast
Salmtal
Salzatal
Salzbergen
Salzhausen
Salzhemmendorf
Salzkotten
Salzwedel
Salzweg
Samerberg
Samern
Samtens
Sand a.Main
Sandau
Sandbostel
Sande
Sandersdorf-Brehna
Sandesneben
Sandhausen
Sangerhausen
Sanitz
Sankt Alban
Sankt Aldegund
Sankt Annen
Sankt Englmar
Sankt Goar
Sankt Goarshausen
Sankt Katharinen
Sankt Margarethen
Sankt Michaelisdonn
Sankt Oswald-Riedlhütte
Sankt Peter-Ording
Sargenroth
Sarlhusen
Sarmersbach
Sarmstorf
Sarnow
Sarow
Sarstedt
Sarzbüttel
Sasbach
Sasbach am Kaiserstuhl
Sasbachwalden
Sassen-Trantow
Sassenberg
Sassenburg
Sassnitz
Saterland
Satow
Satteldorf
Sauensiek
Sauerlach
Sauerthal
Sauldorf
Saulgrub
Saulheim
Saustrup
Sauzin
Saxler
Sayda
Schaafheim
Schaalby
Schacht-Audorf
Schachtebich
Schackendorf
Schafflund
Schafstedt
Schäftlarn
Schalkau
Schalkenbach
Schalkenmehren
Schalkham
Schalkholz
Schalksmühle
Schallbach
Schallodenbach
Schallstadt
Schankweiler
Schapen
Schaprode
Scharbeutz
Scharfbillig
Scharnebeck
Schashagen
Schauenburg
Schauenstein
Schauerberg
Schaufling
Schauren
Schechen
Schechingen
Scheden
Scheer
Scheeßel
Schefflenz
Scheggerott
Scheibenberg
Scheibenhardt
Scheid
Scheidegg
Scheiditz
Scheidt
Scheinfeld
Scheitenkorb
Schelklingen
Schellenberger Forst
Schellerten
Schellhorn
Schellweiler
Schemmerhofen
Schenefeld
Schenkelberg
Schenkenberg
Schenkendöbern/Derbno
Schenkenzell
Schenklengsfeld
Schermbeck
Schernfeld
Scherstetten
Scheßlitz
Scheuerfeld
Scheuring
Scheyern
Schieder-Schwalenberg
Schieren
Schierensee
Schierling
Schiersfeld
Schiesheim
Schiffdorf
Schifferstadt
Schiffweiler
Schilda
Schildetal
Schillingen
Schillingsfürst
Schillsdorf
Schiltach
Schiltberg
Schimberg
Schindhard
Schinkel
Schiphorst
Schipkau
Schirgiswalde-Kirschau
Schirmitz
Schirnding
Schkeuditz
Schkölen
Schkopau
Schladen-Werla
Schladt
Schlagsdorf
Schlaitdorf
Schlammersdorf
Schlangenbad
Schlat
Schlaubetal
Schleching
Schlechtsart
Schlehdorf
Schleid
Schleiden
Schleife / Slepo
Schleifreisen
Schleiz
Schlemmin
Schlepzig/Słopišća
Schlesen
Schleswig
Schlettau
Schleusegrund
Schleusingen
Schlichtenberger Wald
Schlichting
Schlieben
Schliengen
Schlier
Schlierbach
Schlierschied
Schliersee
Schlöben
Schloen-Dratow
Schloß Holte-Stukenbrock
Schloßböckelheim
Schloßvippach
Schlotfeld
Schluchsee
Schlüchtern
Schlüsselfeld
Schmalenberg
Schmalensee
Schmalfeld
Schmalkalden
Schmallenberg
Schmalstede
Schmatzin
Schmedeswurth
Schmeheim
Schmellerforst
Schmelz
Schmidgaden
Schmidmühlen
Schmidthachenbach
Schmiechen
Schmiedehausen
Schmieritz
Schmilau
Schmißberg
Schmitshausen
Schmitten
Schmitten im Taunus
Schmittweiler
Schmogrow-Fehrow/Smogorjow-Prjawoz
Schmölln
Schmölln-Putzkau
Schmorda
Schnabelwaid
Schnackenburg
Schnaitsee
Schnaittach
Schnaittenbach
Schnakenbek
Schnarup-Thumby
Schnaudertal
Schneckenhausen
Schneckenlohe
Schneeberg
Schnega
Schneizlreuth
Schnelldorf
Schneppenbach
Schneverdingen
Schnorbach
Schnürpflingen
Schoden
Schöffengrund
Schöfweg
Scholen
Schollbrunn
Schollene
Schöllkrippen
Schöllkrippener Forst
Schöllnach
Schömberg
Schömerich
Schonach
Schonach im Schwarzwald
Schönaich
Schönau
Schönau a.d.Brend
Schönau a.Königssee
Schönau im Schwarzwald
Schönau-Berzdorf
Schönau-Berzdorf a. d. Eigen
Schönbach
Schönbeck
Schönbek
Schönberg
Schönborn
Schönbrunn
Schönbrunn i.Steigerwald
Schönbrunner Wald
Schönburg
Schondorf
Schöndorf
Schondorf am Ammersee
Schondra
Schönebeck
Schöneberg
Schöneck
Schöneck/Vogtl.
Schönecken
Schönefeld
Schöneiche
Schöneiche bei Berlin
Schönenberg
Schönenberg-Kübelberg
Schönermark
Schönewalde
Schönewörde
Schönfeld
Schongau
Schöngeising
Schöngleina
Schönhausen
Schönheide
Schönhorst
Schöningen
Schönkirchen
Schönsee
Schonstett
Schöntal
Schönthal
Schonungen
Schönwald
Schönwald im Schwarzwald
Schönwalde
Schönwalde am Bungsberg
Schönwalde-Glien
Schönwölkau
Schopfheim
Schopfloch
Schopp
Schöppenstedt
Schöppingen
Schöps
Schöpstal
Schorfheide
Schorndorf
Schornsheim
Schorssow
Schortens
Schossin
Schraden
Schramberg
Schraplau
Schrecksbach
Schretstaken
Schriesheim
Schrobenhausen
Schrozberg
Schrum
Schuby
Schulendorf
Schülldorf
Schüller
Schülp
Schülp b. Nortorf
Schülp b. Rendsburg
Schulzendorf
Schürdt
Schürensöhlen
Schuttertal
Schutterwald
Schüttorf
Schutzbach
Schwaan
Schwaara
Schwabbruck
Schwabenheim
Schwabenheim an der Selz
Schwabhausen
Schwäbisch Gmünd
Schwäbisch Hall
Schwabmünchen
Schwabsoien
Schwabstedt
Schwaförden
Schwaig b.Nürnberg
Schwaigen
Schwaigern
Schwaikheim
Schwalbach
Schwalbach am Taunus
Schwall
Schwallungen
Schwalmstadt
Schwalmtal
Schwanau
Schwandorf
Schwanebeck
Schwanewede
Schwanfeld
Schwangau
Schwanheide
Schwanheim
Schwanstetten
Schwarme
Schwarmstedt
Schwartbuck
Schwarza
Schwarzach
Schwarzach a.Main
Schwarzach b.Nabburg
Schwarzatal
Schwarzbach
Schwarzburg
Schwarzenbach
Schwarzenbach a.d.Saale
Schwarzenbach a.Wald
Schwarzenbek
Schwarzenberg/Erzgeb.
Schwarzenborn
Schwarzenbruck
Schwarzenfeld
Schwarzerden
Schwarzheide
Schwarzhofen
Schwasdorf
Schwebheim
Schwedelbach
Schwedeneck
Schwedt/Oder
Schwegenheim
Schweich
Schweickershausen
Schweigen-Rechtenbach
Schweighausen
Schweighofen
Schweindorf
Schweinschied
Schweisweiler
Schweitenkirchen
Schweix
Schwelm
Schwendi
Schwenningen
Schwentinental
Schwepnitz
Schweppenhausen
Schwerbach
Schweringen
Schwerinsdorf
Schwerstedt
Schwerte
Schwesing
Schwetzingen
Schwieberdingen
Schwielochsee/Gójacki Jazor
Schwielowsee
Schwienau
Schwifting
Schwindegg
Schwirzheim
Schwissel
Schwobfeld
Schwollen
Schwörstadt
Schwülper
Sebnitz
Seckach
Seddiner See
Seebach
Seeblick
Seeburg
Seedorf
Seefeld
Seegebiet Mansfelder Land
Seehausen
Seehausen a.Staffelsee
Seeheim-Jugenheim
Seehof
Seekirch
Seeland
Seelbach
Seelbach bei Hamm
Seelingstädt
Seelitz
Seelow
Seelze
Seeon-Seebruck
Seesbach
Seesen
Seeshaupt
Seester
Seestermühe
Seeth
Seeth-Ekholt
Seevetal
Seewald
Seffern
Sefferweich
Seggebruch
Segnitz
Sehestedt
Sehlde
Sehlem
Sehlen
Sehmatal
Sehnde
Seibersbach
Seifen
Seiffen/Erzgeb.
Seifhennersdorf
Seinsfeld
Seinsheim
Seisla
Seitenroda
Seitingen-Oberflacht
Seiwerath
Selbach
Selbitz
Selchenbach
Selent
Selfkant
Seligenstadt
Selke-Aue
Sellerich
Sellin
Selmsdorf
Selpin
Selsingen
Selters
Selzen
Sembach
Semberg
Semlow
Sendenhorst
Senftenberg/Zły Komorow
Sengenthal
Sengerich
Senheim
Sennfeld
Senscheid
Sensweiler
Serba
Serrig
Sersheim
Sessenbach
Sessenhausen
Seßlach
Setzingen
Seubersdorf i.d.OPf.
Seukendorf
Seulingen
Sevenig
Sevenig bei Neuerburg
Sexau
Seybothenreuth
Sibbesse
Sickerode
Sickte
Siebeldingen
Siebenbach
Siebenbäumen
Siebeneichen
Siedenbollentin
Siedenbrünzow
Siedenburg
Siefersheim
Siegbach
Siegburg
Siegelsbach
Siegenburg
Siegsdorf
Siehdichum
Sielenbach
Siemz-Niendorf
Sienhachenbach
Sierksdorf
Sierksrade
Sierscheid
Siershahn
Siesbach
Sietow
Sieversdorf-Hohenofen
Sievershütten
Sieverstedt
Siggelkow
Sigmaringen
Sigmaringendorf
Sigmarszell
Silberstedt
Silbitz
Silzen
Simbach
Simbach a.Inn
Simmelsdorf
Simmerath
Simmern
Simmern/ Hunsrück
Simmersfeld
Simmershofen
Simmertal
Simmozheim
Simonsberg
Simonswald
Sindelsdorf
Singhofen
Sinntal
Sinsheim
Sinspelt
Sinzheim
Sinzig
Sinzing
Sippersfeld
Sipplingen
Sirksfelde
Sittensen
Sitters
Sitzendorf
Söchtenau
Soderstorf
Soest
Sögel
Sohland
Sohland a. d. Spree
Söhlde
Sohren
Söhrewald
Sohrschied
Sölden
Solkwitz
Sollerup
Solling
Söllingen
Sollstedt
Sollwitt
Solms
Solnhofen
Soltau
Soltendieck
Sommerach
Sommerau
Sömmerda
Sommerhausen
Sommerkahl
Sommerland
Sommerloch
Sommersdorf
Sonderhofen
Sondershausen
Sondheim v.d.Rhön
Sonneberg
Sonneborn
Sönnebüll
Sonnefeld
Sonnenberg
Sonnenberg-Winnenberg
Sonnenbühl
Sonnenstein
Sonnewalde
Sonnschied
Sonsbeck
Sontheim
Sontheim an der Brenz
Sonthofen
Sontra
Sophienhamm
Sören
Sörgenloch
Sörth
Sörup
Sosberg
Sottrum
Soyen
Spabrücken
Spahnharrenstätte
Spaichingen
Spall
Spangdahlem
Spangenberg
Spantekow
Spardorf
Sparneck
Spatzenhausen
Spechbach
Speichersdorf
Speinshart
Speinsharter Forst
Spelle
Spenge
Spesenroth
Spessart
Spiegelau
Spiegelberg
Spiekeroog
Spiesen-Elversberg
Spiesheim
Spirkelbach
Splietsdorf
Sponheim
Sponholz
Spornitz
Spraitbach
Sprakebüll
Sprakensehl
Spreenhagen
Spreetal / Sprjewiny Doł
Spreewaldheide/Błośańska Góla
Spremberg/Grodk
Sprendlingen
Sprockhövel
Sprötau
St. Blasien
St. Egidien
St. Georgen
St. Georgen im Schwarzwald
St. Ingbert
St. Leon-Rot
St. Märgen
St. Wendel
St.Bernhard
St.Gangloff
Stäbelow
Stade
Stadecken-Elsheim
Stadelhofen
Stadland
Stadlern
Stadt Wehlen
Stadtallendorf
Stadtbergen
Stadthagen
Stadtilm
Stadtkyll
Stadtlauringen
Stadtlohn
Stadtoldendorf
Stadtprozelten
Stadtroda
Stadtsteinach
Stadum
Staffhorst
Stafstedt
Stahlberg
Stahlhofen
Stahlhofen am Wiesensee
Stahnsdorf
Staig
Stakendorf
Stallwang
Stammbach
Stammham
Stamsried
Standenbühl
Stangheck
Stapelfeld
Starkenberg
Starkenburg
Starnberg
Starnberger See
Starzach
Staßfurt
Stauchitz
Staudach-Egerndach
Staudernheim
Staudt
Staufen
Staufen im Breisgau
Staufenberg
Staven
Stavenhagen
Stavern
Stebach
Stechlin
Stechow-Ferchesar
Stedesand
Stedesdorf
Steenfeld
Steffeln
Steffenberg
Steffenshagen
Stegaurach
Stegen
Steigra
Steimbke
Steimel
Stein-Bockenheim
Stein-Neukirch
Stein-Wingert
Steina
Steinach
Steinacher Forst r.d.Saale
Steinachsrangen
Steinalben
Steinau
Steinau an der Straße
Steinbach a.Wald
Steinbach am Donnersberg
Steinbach am Glan
Steinbach-Hallenberg
Steinberg am See
Steinbergkirche
Steinborn
Steinburg
Steindorf
Steinebach
Steinebach an der Wied
Steinebach/ Sieg
Steineberg
Steinefrenz
Steinenbronn
Steineroth
Steinfeld
Steinfurt
Steingaden
Steinhagen
Steinhausen
Steinhausen an der Rottum
Steinheim
Steinheim am Albuch
Steinheim an der Murr
Steinhöfel
Steinhöring
Steinhorst
Steinigtwolmsdorf
Steiningen
Steinkirchen
Steinmauern
Steinsberg
Steinsfeld
Steinweiler
Steinwenden
Steinwiesen
Steißlingen
Stelle-Wittenwurth
Stelzenberg
Stemshorn
Stemwede
Stendal
Stepenitztal
Stephanskirchen
Stephansposching
Sterley
Sternberg
Sternenfels
Sterup
Stetten
Stetten am kalten Markt
Stettfeld
Steyerberg
Stiefenhofen
Stimpfach
Stinstedt
Stipsdorf
Stipshausen
Stockach
Stockelsdorf
Stockem
Stockhausen-Illfurth
Stockheim
Stöckse
Stocksee
Stockstadt
Stockstadt a.Main
Stockstadt am Rhein
Stockum-Püschen
Stödtlen
Stoetze
Stoffenrieder Forst
Stolk
Stollberg/Erzgeb.
Stollbergerforst
Stolpe
Stolpe an der Peene
Stolpe auf Usedom
Stolpen
Stoltebüll
Stoltenberg
Stolzenau
Storbeck-Frankendorf
Stördorf
Störkathen
Storkow
Störnstein
Stößen
Stötten a.Auerberg
Stöttwang
Straelen
Strahlungen
Stralendorf
Strande
Strasburg
Straßberg
Straßenhaus
Straßkirchen
Straßlach-Dingharting
Straubenhardt
Straufhain
Straupitz /Tšupc
Strausberg
Straußfurt
Strehla
Streithausen
Strickscheid
Striegistal
Strohkirchen
Strohn
Strotzbüsch
Strübbel
Struckum
Strukdorf
Strullendorf
Struppen
Strüth
Struvenhütten
Struxdorf
Stubben
Stubbendorf
Stubenberg
Stüdenitz-Schönermark
Stuer
Stühlingen
Stuhr
Stulln
Stürzelbach
Stutensee
Stützengrün
Stuvenborn
Südbrookmerland
Südeichsfeld
Süderau
Süderbrarup
Suderburg
Süderdeich
Süderdorf
Süderende
Süderfahrenstedt
Südergellersen
Süderhackstedt
Süderhastedt
Süderheistedt
Süderhöft
Süderholz
Süderlügum
Südermarsch
Südharz
Südheide
Südliches Anhalt
Südlohn
Südmüritz
Sudwalde
Sugenheim
Suhlendorf
Sukow
Sukow-Levitzow
Sülfeld
Sulingen
Sülstorf
Sulz am Neckar
Sulza
Sulzbach
Sulzbach a.Main
Sulzbach an der Murr
Sulzbach-Laufen
Sulzbach-Rosenberg
Sulzbach/ Saar
Sulzbachtal
Sulzberg
Sulzburg
Sulzdorf a.d.Lederhecke
Sulzemoos
Sülzetal
Sulzfeld
Sulzfeld a.Main
Sulzfelder Forst
Sulzheim
Sulzthal
Sünching
Sundern
Sundhagen
Sundhausen
Süpplingen
Süpplingenburg
Surberg
Surwold
Süsel
Sustrum
Suthfeld
Swisttal
Sydower Fließ
Syrgenstein
Taarstedt
Taben-Rodt
Tacherting
Taching a.See
Tackesdorf
Täferrot
Tagmersheim
Talheim
Talkau
Talling
Tambach-Dietharz/Thür. Wald
Tangerhütte
Tangermünde
Tangstedt
Tanna
Tannenberg
Tännesberg
Tannhausen
Tannheim
Tantow
Tapfheim
Tappenbeck
Tappendorf
Tarbek
Tarmstedt
Tarnow
Tasdorf
Tastungen
Tating
Tauberbischofsheim
Tauberrettersheim
Taucha
Tauer/Turjej
Taufkirchen
Taunusstein
Taura
Tautenburg
Tautendorf
Tautenhain
Tawern
Techelsdorf
Techentin
Tecklenburg
Tegau
Tegernheim
Tegernsee
Teichland/Gatojce
Teichwitz
Teisendorf
Teising
Teisnach
Teistungen
Teldau
Telgte
Tellig
Tellingstedt
Teltow
Temmels
Temmen-Ringenwalde
Temnitzquell
Temnitztal
Templin
Tengen
Teningen
Tensbüttel-Röst
Tensfeld
Teschenmoschel
Tespe
Tessin
Tessin b. Boizenburg
Testorf-Steinfort
Tetenbüll
Tetenhusen
Teterow
Tettau
Tettenweis
Tettnang
Teublitz
Teuchern
Teugn
Teunz
Teupitz
Teuschnitz
Teutschenthal
Thaden
Thaining
Thale
Thaleischweiler-Fröschen
Thalfang
Thalhausen
Thalheim/Erzgeb.
Thallichtenberg
Thallwitz
Thalmassing
Thalmässing
Thandorf
Thannhausen
Thanstein
Tharandt
Thedinghausen
Theilenhofen
Theilheim
Theisbergstegen
Theisseil
Thelkow
Themar
Thermalbad Wiesenbad
Theuma
Thiendorf
Thierhaupten
Thierschneck
Thiersheim
Thierstein
Tholey
Thomasburg
Thomm
Thonhausen
Thörlingen
Thörnich
Thuine
Thulendorf
Thumby
Thundorf i.UFr.
Thüngen
Thüngersheim
Thürkow
Thurmansbang
Thurnau
Thyrnau
Tiddische
Tiefenbach
Tiefenbronn
Tiefenthal
Tielen
Tielenhemme
Timmaspe
Timmendorfer Strand
Tinningstedt
Tirpersdorf
Tirschenreuth
Tissa
Tiste
Titisee-Neustadt
Titting
Tittling
Tittmoning
Toddin
Todenbüttel
Todendorf
Todenroth
Todesfelde
Todtenweis
Todtmoos
Todtnau
Töging a.Inn
Tömmelsdorf
Tönisvorst
Tonna
Tonndorf
Tönning
Töpen
Topfstedt
Toppenstedt
Torgau
Torgelow
Torgelow am See
Tornesch
Tostedt
Tosterglope
Tottleben
Traben-Trarbach
Trabitz
Traisen
Traitsching
Tramm
Trappenkamp
Trappstadt
Trassem
Trassenheide
Traunreut
Traunstein
Trausnitz
Trautskirchen
Travenbrück
Travenhorst
Traventhal
Trebbin
Trebel
Treben
Trebendorf / Trjebin
Trebgast
Trebra
Trebsen/Mulde
Trebur
Trechtingshausen
Treffelstein
Treffurt
Treia
Treis-Karden
Tremsbüttel
Trendelburg
Trennewurth
Treplin
Treuchtlingen
Treuenbrietzen
Triberg
Triberg im Schwarzwald
Tribsees
Triebel/Vogtl.
Triefenstein
Trierscheid
Trierweiler
Triftern
Triglitz
Trimbs
Trimport
Trinwillershagen
Trippstadt
Triptis
Trittau
Trittenheim
Tröbitz
Tröbnitz
Tröchtelborn
Trochtelfingen
Trockenborn-Wolfersdorf
Trogen
Trollenhagen
Tröndel
Trossin
Trossingen
Tröstau
Tröstauer Forst-Ost
Tröstauer Forst-West
Trostberg
Trulben
Trunkelsberg
Tschernitz/Cersk
Tschirn
Tuchenbach
Tülau
Tümlauer Koog
Tunau
Tuningen
Tuntenhausen
Türkenfeld
Türkheim
Turnow-Preilack/Turnow-Pśiłuk
Tussenhausen
Tüßling
Tutow
Tüttendorf
Tüttleben
Tuttlingen
Tutzing
Tützpatz
Twedt
Twistetal
Twistringen
Tyrlaching
Übach-Palenberg
Übereisenbach
Überherrn
Überlingen
Ubstadt-Weiher
Uchte
Üchtelhausen
Uckerfelde
Ückeritz
Uckerland
Udenheim
Üdersdorf
Udestedt
Udler
Uebigau-Wahrenbrück
Ueckermünde
Uedem
Uehlfeld
Uehrde
Uelitz
Uelsby
Uelsen
Uelversheim
Uelvesbüll
Uelzen
Uersfeld
Uetersen
Uettingen
Uetze
Uffenheim
Uffing a.Staffelsee
Uhingen
Uhldingen-Mühlhofen
Uhler
Ühlingen-Birkendorf
Uhlstädt-Kirchhasel
Ulmen
Ulmet
Ulrichstein
Ulsnis
Umkirch
Ummanz
Ummendorf
Ummern
Ummerstadt
Umpferstedt
Undeloh
Undenheim
Ungerhausen
Ungerhauser Wald
Unkel
Unkenbach
Unlingen
Unnau
Unsleben
Unstrut-Hainich
Unstruttal
Unterammergau
Unterbodnitz
Unterbreizbach
Unterdießen
Unterdietfurt
Unteregg
Untereisesheim
Unterensingen
Unterer Wald
Unterföhring
Untergriesbach
Untergruppenbach
Unterhaching
Unterjeckenbach
Unterkirnach
Unterleinleiter
Untermarchtal
Untermaßfeld
Untermeitingen
Untermerzbach
Untermünkheim
Unterneukirchen
Unterpleichfeld
Unterreichenbach
Unterreit
Unterroggenburger Wald
Unterroth
Unterschleißheim
Unterschneidheim
Unterschwaningen
Untershausen
Untersiemau
Unterspreewald
Unterstadion
Untersteinach
Unterthingau
Unterwachingen
Unterwaldhausen
Unterweißbach
Unterwellenborn
Unterwössen
Untrasried
Unzenberg
Upahl
Upgant-Schott
Uphusum
Uplengen
Uppershausen
Urbach
Urbar
Urleben
Urmersbach
Urmitz
Ursberg
Urschmitt
Ursensollen
Urspringen
Ürzig
Usedom
Userin
Usingen
Uslar
Ustersbach
Utarp
Utecht
Utendorf
Utersum
Utscheid
Uttenreuth
Uttenweiler
Üttfeld
Utting
Utting am Ammersee
Utzedel
Utzenfeld
Utzenhain
Utzerath
Üxheim
Vaale
Vaalermoor
Vacha
Vachdorf
Vachendorf
Vahlberg
Vahlbruch
Vahlde
Vaihingen
Vaihingen an der Enz
Vallendar
Valwig
Varel
Varrel
Vastorf
Vaterstetten
Vechelde
Vechta
Veelböken
Veilsdorf
Veitsbronn
Veitshöchheim
Veitsrodt
Velburg
Velden
Veldensteinerforst
Veldenz
Velen
Velgast
Vellahn
Vellberg
Vellmar
Velpke
Velten
Veltheim
Vendersheim
Venningen
Ventschow
Verchen
Verden
Veringenstadt
Versmold
Vestenbergsgreuth
Vetschau/Spreewald / Wětošow/Błota
Vettelschoß
Vettweiß
Viechtach
Vielank
Vielbach
Vielitzsee
Vierden
Viereck
Viereth-Trunstadt
Vierherrenborn
Vierhöfen
Vierkirchen
Vierlinden
Viernheim
Vilgertshofen
Villenbach
Villingendorf
Villmar
Vilsbiburg
Vilseck
Vilsheim
Vilshofen
Vilshofen an der Donau
Vinningen
Virneburg
Visbek
Visselhövede
Vlotho
Voerde
Vogelsang
Vogelsang-Warsin
Vogelsberg
Vögelsen
Vogtareuth
Vogtei
Vogtsburg
Vogtsburg im Kaiserstuhl
Vohburg a.d.Donau
Vohenstrauß
Vöhrenbach
Vöhringen
Voigtsdahlum
Voigtsdorf
Volkach
Volkenschwand
Volkerode
Völkersweiler
Volkertshausen
Volkerzen
Volkesfeld
Völklingen
Volkmannsdorf
Volkmarsen
Vollburg
Vollersode
Vollersroda
Vollerwiek
Vollmersbach
Vollmershain
Vollmersweiler
Vollrathsruhe
Vollstedt
Völpke
Völschow
Volsemenhusen
Voltlage
Volxheim
Vorbach
Vorbeck
Vorderweidenthal
Vordorf
Vordorfer Forst
Vorra
Vörstetten
Vorwerk
Vreden
Vrees
Waabs
Waake
Waakirchen
Wabern
Wachau
Wachenheim
Wachenheim an der Weinstraße
Wachenroth
Wachstedt
Wachtberg
Wachtendonk
Wächtersbach
Wacken
Wackerow
Wackersberg
Wackersdorf
Waddeweitz
Wadern
Wadersloh
Wadgassen
Waffenbrunn
Wagenfeld
Wagenhausen
Wagenhoff
Wagersrott
Waghäusel
Waging a.See
Waginger See
Wahlbach
Wahlenau
Wahlhausen
Wahlheim
Wahlrod
Wahlstedt
Wahlstorf
Wahnwegen
Wahrenholz
Waibstadt
Waidacher Forst
Waidhaus
Waidhofen
Waigandshain
Waigolshausen
Waischenfeld
Wakendorf I
Wakendorf II
Walchum
Wald-Michelbach
Waldachtal
Waldalgesheim
Waldaschaff
Waldaschaffer Forst
Waldböckelheim
Waldbreitbach
Waldbröl
Waldbronn
Waldbrunn
Waldburg
Waldbüttelbrunn
Walddorfhäslach
Waldeck
Waldems
Waldenbuch
Waldenburg
Walderbach
Waldershof
Waldesch
Waldfensterer Forst
Waldfeucht
Waldfischbach-Burgalben
Waldgrehweiler
Waldhambach
Waldhäuserwald
Waldheim
Waldhof-Falkenstein
Waldhufen
Waldkappel
Waldkirch
Waldkirchen
Waldkraiburg
Waldlaubersheim
Waldleiningen
Waldmohr
Waldmühlen
Waldmünchen
Waldrach
Waldrohrbach
Waldsassen
Waldsee
Waldshut-Tiengen
Waldsieversdorf
Waldsolms
Waldstetten
Waldthurn
Waldweiler
Walhausen
Walheim
Walkendorf
Walkenried
Walkertshofen
Walksfelde
Walldorf
Walldürn
Wallen
Wallenborn
Wallendorf
Wallenfels
Wallenhorst
Wallerfangen
Wallerfing
Wallersdorf
Wallersheim
Wallerstein
Wallertheim
Wallgau
Wallhalben
Wallhausen
Wallmenroth
Wallmerod
Wallsbüll
Wallscheid
Wallstawe
Walluf
Walow
Walpernhain
Walpertskirchen
Walschleben
Walsdorf
Walshausen
Walsheim
Walsleben
Walsrode
Waltenhausen
Waltenhofen
Walterschen
Waltersdorf
Waltershausen
Walting
Waltrop
Walzbachtal
Wanderup
Wandlitz
Wanfried
Wangelau
Wangelnstedt
Wangels
Wangen im Allgäu
Wangerland
Wangerooge
Wankendorf
Wannweil
Wanzleben-Börde
Wapelfeld
Warberg
Warburg
Wardenburg
Warder
Wardow
Warendorf
Warin
Warlitz
Warmensteinach
Warmensteinacher Forst-Nord
Warmsen
Warmsroth
Warnau
Warngau
Warnkenhagen
Warnow
Warpe
Warrenzin
Warringholz
Warsow
Warstein
Wartenberg
Wartenberg-Rohrbach
Warthausen
Wartmannsroth
Warwerort
Wasbek
Wasbüttel
Wäschenbeuren
Wasenbach
Wassenach
Wassenberg
Wasserburg
Wasserburg a.Inn
Wasserliesch
Wasserlosen
Wasserthaleben
Wassertrüdingen
Wasungen
Wathlingen
Wattenbek
Wattendorf
Wattenheim
Watzerath
Wawern
Waxweiler
Wechingen
Wechselburg
Weddelbrook
Weddingstedt
Wedel
Wedemark
Wedendorfersee
Weede
Weener
Weesby
Weeze
Wefensleben
Wegberg
Wegeleben
Wegscheid
Wehingen
Wehnde
Wehrbleck
Wehretal
Wehrheim
Wehringen
Weibersbrunn
Weichering
Weichs
Weida
Weiden i.d.OPf.
Weidenbach
Weidenberg
Weidenhahn
Weidenstetten
Weidenthal
Weidhausen b.Coburg
Weiding
Weidingen
Weigendorf
Weigenheim
Weigler
Weihenzell
Weiherhammer
Weihmichl
Weikersheim
Weil am Rhein
Weil der Stadt
Weil im Schönbuch
Weilar
Weilbach
Weilburg
Weilen unter den Rinnen
Weiler bei Bingen
Weiler bei Monzingen
Weiler-Simmerberg
Weilerbach
Weilersbach
Weilerswist
Weilheim
Weilheim an der Teck
Weilheim i.OB
Weilmünster
Weilrod
Weiltingen
Weinähr
Weinbach
Weinböhla
Weingarten
Weinheim
Weinolsheim
Weinsberg
Weinsheim
Weinstadt
Weira
Weischlitz
Weisel
Weisenbach
Weisendorf
Weisenheim
Weisenheim am Berg
Weisenheim am Sand
Weiskirchen
Weismain
Weissach
Weissach im Tal
Weißbach
Weißdorf
Weißenberg / Wóspork
Weißenborn
Weißenborn/Erzgeb.
Weißenbrunn
Weißenburg i.Bay.
Weißendorf
Weißenfels
Weißenhorn
Weißenohe
Weißensberg
Weißensee
Weißenstadt
Weißenstadter Forst-Nord
Weißenstadter Forst-Süd
Weißenthurm
Weißkeißel / Wuskidź
Weißwasser/O.L.
Weisweil
Weitefeld
Weitendorf
Weitenhagen
Weitersbach
Weitersborn
Weitersburg
Weiterstadt
Weitersweiler
Weitnau
Weitramsdorf
Welcherath
Welchweiler
Welden
Welgesheim
Welkenbach
Wellendingen
Wellheim
Welling
Welmbüttel
Welschbillig
Welschenbach
Welschneudorf
Welterod
Weltersburg
Welver
Welzheim
Welzow/Wjelcej
Wembach
Wemding
Wendeburg
Wendelsheim
Wendelstein
Wendisch Baggendorf
Wendisch Evern
Wendisch Rietz
Wendlingen
Wendlingen am Neckar
Wendorf
Wendtorf
Wennbüttel
Wennigsen
Wenningstedt-Braderup
Wensin
Wentorf
Wentorf bei Hamburg
Wenzen
Wenzenbach
Wenzendorf
Wenzlow
Werbach
Werben/Wjerbno
Werda
Werdau
Werder
Werdohl
Werdum
Werkhausen
Werlte
Wermelskirchen
Wermsdorf
Wernau
Wernberg-Köblitz
Wernburg
Werne
Werneck
Wernersberg
Werneuchen
Wernigerode
Werningshausen
Weroth
Werpeloh
Werra-Suhl-Tal
Wershofen
Wertach
Wertheim
Werther
Wertingen
Weselberg
Wesenberg
Wesendorf
Wesertal
Wesselburen
Wesselburener Deichhausen
Wesselburenerkoog
Wesseling
Wesseln
Weßling
Wessobrunn
Westendorf
Westensee
Wester-Ohrstedt
Westerau
Westerborstel
Westerburg
Westerdeichstrich
Westergellersen
Westerheim
Westerhever
Westerholt
Westerholz
Westerhorn
Westerkappeln
Westermoor
Westerngrund
Westernohe
Westerrade
Westerrönfeld
Westerstede
Westerstetten
Westertimke
Westerwalsede
Westgreußen
Westhausen
Westheide
Westheim
Westhofen
Westoverledingen
Westre
Wethau
Wetschen
Wettenberg
Wetterzeube
Wettin-Löbejün
Wettlingen
Wettringen
Wettrup
Wettstetten
Wetzlar
Wewelsfleth
Weyarn
Weyer
Weyerbusch
Weyhausen
Weyhe
Weyher
Weyher in der Pfalz
Wichmar
Wickede
Wickenrodt
Widdern
Wiebelsheim
Wieck
Wieck a. Darß
Wiedemar
Wieden
Wiedenborstel
Wiedensahl
Wiedergeltingen
Wiefelstede
Wiegendorf
Wiehl
Wielen
Wielenbach
Wiemersdorf
Wiemerstedt
Wiendorf
Wienhausen
Wiernsheim
Wierschem
Wiersdorf
Wiershop
Wiesau
Wiesbach
Wiesbaum
Wiesemscheid
Wiesenau
Wiesenaue
Wiesenbach
Wiesenbronn
Wiesenburg/Mark
Wiesener Forst
Wiesenfeld
Wiesenfelden
Wiesengrund/Łukojce
Wiesensteig
Wiesent
Wiesenthal
Wiesenthau
Wiesentheid
Wiesenttal
Wieseth
Wiesloch
Wiesmoor
Wiesthal
Wiesweiler
Wietmarschen
Wietze
Wietzen
Wietzendorf
Wiggensbach
Wilburgstetten
Wildau
Wildberg
Wildeck
Wildenberg
Wildenfels
Wildeshausen
Wildflecken
Wildpoldsried
Wildsteig
Wilgartswiesen
Wilhelmsburg
Wilhelmsdorf
Wilhelmsfeld
Wilhelmsthal
Wilhermsdorf
Wilkau-Haßlau
Willanzheim
Willebadessen
Willenscharen
Willich
Willingen
Willingshausen
Willmars
Willmenrod
Willmering
Willroth
Willstätt
Willwerscheid
Wilnsdorf
Wilsdruff
Wilsecker
Wilstedt
Wilster
Wilsum
Wilthen
Wiltingen
Wilzenberg-Hußweiler
Wimbach
Wimmelburg
Wimsheim
Wincheringen
Windach
Windberg
Windbergen
Windeby
Windeck
Windelsbach
Winden im Elztal
Windesheim
Windhagen
Windischeschenbach
Windischleuba
Windorf
Windsbach
Wingerode
Wingst
Winhöring
Winkelbach
Winkelhaid
Winkelhofer Forst
Winkelsett
Winklarn
Winnemark
Winnen
Winnenden
Winnerath
Winnert
Winnigstedt
Winningen
Winnweiler
Winringen
Winseldorf
Winsen
Winterbach
Winterberg
Winterborn
Winterburg
Winterhausen
Winterlingen
Winterrieden
Winterscheid
Wintersheim
Winterspelt
Winterwerb
Wintrich
Winzerwald
Wipfeld
Wipperfürth
Wippingen
Wirdum
Wirfus
Wirges
Wirsberg
Wirscheid
Wirschweiler
Wischhafen
Wismar
Wißmannsdorf
Wistedt
Witsum
Wittbek
Wittdün auf Amrum
Wittelshofen
Wittenbeck
Wittenberg
Wittenberge
Wittenbergen
Wittenborn
Wittenburg
Wittendörp
Wittenförden
Wittenhagen
Witterda
Wittgert
Wittibreut
Wittichenau / Kulow
Wittighausen
Wittingen
Wittislingen
Wittlich
Wittlingen
Wittmar
Wittmoldt
Wittmund
Wittnau
Wittorf
Wittstock/Dosse
Witzeeze
Witzenhausen
Witzhave
Witzin
Witzleben
Witzmannsberg
Witzwort
Wöbbelin
Wobbenbüll
Woggersin
Wohlde
Wohltorf
Wohnste
Wohratal
Wöhrden
Wokuhl-Dabelow
Wolde
Woldegk
Woldert
Wolfach
Wolfegg
Wölferlingen
Wolferlohe
Wolfersdorf
Wölfersheim
Wolferstadt
Wolfertschwenden
Wolfhagen
Wolframs-Eschenbach
Wolfratshausen
Wolfratshauser Forst
Wolfschlugen
Wolfsegg
Wolfsheim
Wolfstein
Wolgast
Wolkenstein
Wollbach
Wollbrandshausen
Wollershausen
Wollin
Wollmerath
Wöllstadt
Wöllstein
Wolmersdorf
Wölmersen
Wolmirsleben
Wolmirstedt
Wolnzach
Wolpertshausen
Wolpertswende
Wölpinghausen
Wolsdorf
Wolsfeld
Woltersdorf
Womrath
Wonfurt
Wonneberg
Wonsees
Wonsheim
Woppenroth
Woringen
Wörnersberg
Wörnitz
Worpswede
Wörrstadt
Wörth
Wörth a.d.Donau
Wörth a.d.Isar
Wörth a.Main
Wörth am Rhein
Wörthsee
Wrangelsburg
Wrestedt
Wriedel
Wriezen
Wrist
Wrixum
Wrohm
Wülfershausen a.d.Saale
Wülfrath
Wulfsen
Wulfsmoor
Wulften
Wulften am Harz
Wulkenzin
Wülknitz
Wundersleben
Wunsiedel
Wunstorf
Wurmannsquick
Wurmberg
Wurmlingen
Wurmsham
Würrich
Würselen
Wurster Nordseeküste
Wurzbach
Wurzen
Würzweiler
Wüschheim
Wust-Fischbeck
Wüstenrot
Wusterhausen/Dosse
Wusterhusen
Wustermark
Wusterwitz
Wustrow
Wustvieler Forst
Wutach
Wutha-Farnroda
Wutöschingen
Wyhl am Kaiserstuhl
Wyk auf Föhr
Xanten
Zaberfeld
Zachenberg
Zahna-Elster
Zaisenhausen
Zangberg
Zapel
Zapfendorf
Zarnewanz
Zarpen
Zarrendorf
Zarrentin
Zarrentin am Schaalsee
Zechin
Zedlitz
Zehdenick
Zehna
Zehnhausen
Zehnhausen bei Rennerod
Zehnhausen bei Wallmerod
Zehrental
Zeil a.Main
Zeilarn
Zeiskam
Zeithain
Zeitlarn
Zeitlofs
Zeitz
Zell a.Main
Zell am Harmersbach
Zell im Fichtelgebirge
Zell im Wiesental
Zell unter Aichelberg
Zella-Mehlis
Zellertal
Zellingen
Zeltingen-Rachtig
Zemitz
Zemmer
Zempin
Zendscheid
Zenting
Zepelin
Zerbst/Anhalt
Zernien
Zernitz-Lohm
Zerrenthin
Zerzabelshofer Forst
Zeschdorf
Zetel
Zettemin
Zettingen
Zettlitz
Zeulenroda-Triebes
Zeuthen
Zeven
Zichow
Zickhusen
Ziegendorf
Ziegenhain
Ziegenrück
Zielitz
Ziemetshausen
Zierenberg
Zierow
Ziertheim
Zierzow
Ziesar
Ziesendorf
Ziethen
Zilshausen
Ziltendorf
Zimmern ob Rottweil
Zimmern unter der Burg
Zimmernsupra
Zimmerschied
Zingst
Zinnowitz
Zirchow
Zirkow
Zirndorf
Zirzow
Zislow
Zittau
Zölkow
Zolling
Zöllnitz
Zörbig
Zorneding
Zornheim
Zöschingen
Zossen
Zotzenheim
Zschepplin
Zschopau
Zschorlau
Zückshuter Forst
Zülow
Zülpich
Zurow
Zusamaltheim
Züsch
Zusmarshausen
Züsow
Züssow
Zuzenhausen
Zweifelscheid
Zweiflingen
Zwenkau
Zwiefalten
Zwiesel
Zwingenberg
Zwönitz
`);

/** Gemeindenamen, die zugleich gewöhnliche Wörter oder Namen sind ("Weil", "Linden", "Kreuz"): nur mit Kontext. */
export const GEMEINDEN_MEHRDEUTIG = zeilen(`
Aach
Achim
Acht
Aham
Aken
Alf
Alpen
Anger
Apen
Appel
Arft
Aub
Auel
Auen
Auerbach
Aull
Ausleben
Auw
Ayl
Baar
Bäk
Bann
Bark
Barth
Basedow
Belg
Bell
Bellheim
Belm
Bengel
Benz
Berg
Berge
Bergen
Bernburg
Bescheid
Besitz
Binnen
Binz
Birx
Bitz
Blender
Blumberg
Bockhorn
Boden
Böel
Bogen
Boms
Boos
Börm
Born
Bous
Brand
Brechen
Brecht
Breit
Brest
Brey
Bruch
Brücken
Brunnen
Buch
Buchen
Buchholz
Bücken
Bühl
Bunde
Burg
Burgen
Burk
Caan
Calw
Cham
Dahn
Damme
Damp
Datteln
Daun
Deutsch-luxemburgisches Hoheitsgebiet
Diez
Dill
Dingen
Dohr
Drei Gleichen
Dümmer
Eck
Ehr
Eich
Eichen
Eime
Einig
Elbe
Elz
Elze
Empfingen
Engen
Enger
Ense
Erden
Ernst
Esch
Fahren
Faid
Fell
Felm
Feucht
Filz
Fisch
Floß
Frankenstein
Frechen
Füssen
Garz
Geldern
Gering
Gingen
Gingst
Glatten
Gleichen
Goch
Göhl
Goldberg
Göttin
Graben
Gräben
Grafschaft
Grande
Groß Boden
Groß Kelle
Groß Roge
Grove
Grub
Grube
Güby
Haag
Haan
Haar
Haby
Hage
Hahn
Halbe
Hammelburg
Hammer
Harz
Haste
Hatten
Hausen
Häusern
Hecken
Heek
Heere
Heide
Heiden
Herl
Herold
Hirten
Höchst
Hof
Hohe Wart
Hohn
Höhn
Holle
Holler
Holm
Holt
Horb
Horn
Horst
Hoya
Hude
Hüde
Huje
Hütten
Huy
Iden
Igel
Isen
Isny
Iven
Jade
Jork
Jörl
Jucken
Kail
Kall
Kalt
Kamen
Karl
Kaub
Kehl
Kell
Kenn
Kerben
Kirchen
Kirf
Kirn
Kist
Klein Vielen
Klink
Köhn
Kommen
Konz
Kopp
Korb
Körner
Kötz
Kotzen
Krempel
Kröv
Krün
Kuchen
Kuhs
Külz
Küps
Küsten
Laar
Lachen
Laer
Lage
Lahn
Lahr
Lam
Langen
Langweiler
Lanz
Lanze
Lärz
Lauf
Laufen
Lauter
Leck
Leer
Lehe
Lehre
Lehrte
Leun
Lich
Lichtenstein
Lieg
Lind
Lindberg
Linden
Lindern
Löf
Löhne
Loit
Loop
Lotte
Lübs
Lübz
Lug
Lütz
Macken
Mandel
Mantel
March
Mark
Markt Wald
Marlow
Mauer
Mauern
Meckel
Meine
Meinhard
Meißner
Melz
Mengen
Meyn
Moos
Motten
Moxa
Much
Mücke
Müden
Münk
Munster
Murg
Murr
Müssen
Nack
Nagel
Nahe
Nassau
Nebel
Neef
Ney
Nitz
Nöda
Noer
Nohn
Norden
Nützen
Ohne
Olpe
Osten
Otter
Owen
Pähl
Pelm
Perl
Pirk
Platten
Plau
Pleß
Plön
Pohl
Pöhl
Pracht
Preist
Prem
Prüm
Puls
Rade
Rain
Ramin
Rauen
Rech
Rees
Regen
Rehe
Reich
Reil
Reit
Reut
Ried
Riegel
Ringe
Riol
Roes
Röhl
Rohr
Rosa
Rosenberg
Rosengarten
Rosenthal
Rot
Roth
Rott
Rötz
Rüber
Rühn
Rust
Saal
Salem
Salm
Salz
Sandberg
Sankt Augustin
Sankt Johann
Sankt Julian
Sankt Martin
Sankt Oswald
Sankt Sebastian
Sankt Thomas
Sankt Wolfgang
Sassen
Scheuern
Schlangen
Schleich
Schlitz
Schmitt
Schotten
Schuld
Schutz
Schwarz
Schwarzen
Seck
Seeg
Seelen
Selb
Selk
Selm
Senden
Seth
Siek
Sien
Silz
Sinn
Sonnen
Soos
Spalt
Spay
Speicher
Springe
St. Johann
St. Peter
Stapel
Stein
Steinbach
Steinberg
Steinen
Steinreich
Stelle
Stemmen
Stromberg
Suhl
Sülm
Sulz
Süßen
Syke
Sylt
Tamm
Tann
Tarp
Tauche
Theres
Thum
Thür
Titz
Tolk
Train
Trent
Treuen
Twist
Übersee
Uder
Ueß
Usch
Valley
Verl
Viöl
Vogt
Vöhl
Waal
Wain
Wald
Waldorf
Wang
Wangen
Wanna
Waren
Warlow
Wees
Wehr
Weibern
Weiden
Weilen
Weiler
Weisen
Welle
Wellen
Welt
Wenden
Weng
Werben
Werl
Weste
Wetter
Wied
Wiek
Wiesen
Winden
Winkel
Winzer
Wirft
Wisch
Wissen
Wolken
Wört
Worth
Wyhl
Zandt
Zell
Zerf
Zimmern
`);
