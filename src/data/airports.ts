export interface Airport {
  /** Código IATA de 3 letras en mayúsculas */
  iata: string;
  /** Ciudad o región principal en español */
  city: string;
  /** Nombre corto del aeropuerto */
  airport: string;
  /** País en español */
  country: string;
  /** Nombres alternativos, idiomas locales o regiones (ej. "Oviedo", "Beijing", "Cologne") */
  aliases?: string[];
  /** Aeropuerto principal del país (usado para priorizar y botón "Añadir principales") */
  major?: boolean;
}

/**
 * Catálogo estático de 670 aeropuertos comerciales principales del mundo.
 * Cobertura exhaustiva de España, Europa, Latinoamérica/Centroamérica,
 * Norteamérica y hubs principales de Asia, Oriente Medio, África y Oceanía.
 */
export const AIRPORTS: readonly Airport[] = [
  // =========================================================================
  // ESPAÑA (red comercial completa Aena + islas y regionales)
  // =========================================================================
  { iata: "MAD", city: "Madrid", airport: "Adolfo Suárez Madrid-Barajas", country: "España", aliases: ["Barajas"], major: true },
  { iata: "BCN", city: "Barcelona", airport: "Josep Tarradellas Barcelona-El Prat", country: "España", aliases: ["El Prat", "Cataluña"], major: true },
  { iata: "PMI", city: "Palma de Mallorca", airport: "Palma de Mallorca", country: "España", aliases: ["Mallorca", "Baleares", "Son Sant Joan"], major: true },
  { iata: "AGP", city: "Málaga", airport: "Málaga-Costa del Sol", country: "España", aliases: ["Costa del Sol", "Andalucía"], major: true },
  { iata: "ALC", city: "Alicante", airport: "Alicante-Elche Miguel Hernández", country: "España", aliases: ["Elche", "Costa Blanca", "Comunidad Valenciana"], major: true },
  { iata: "SVQ", city: "Sevilla", airport: "Sevilla-San Pablo", country: "España", aliases: ["Andalucía"], major: true },
  { iata: "VLC", city: "Valencia", airport: "Valencia-Manises", country: "España", aliases: ["Manises"], major: true },
  { iata: "LPA", city: "Gran Canaria", airport: "Gran Canaria", country: "España", aliases: ["Las Palmas", "Canarias"], major: true },
  { iata: "TFS", city: "Tenerife Sur", airport: "Tenerife Sur-Reina Sofía", country: "España", aliases: ["Tenerife", "Canarias"], major: true },
  { iata: "TFN", city: "Tenerife Norte", airport: "Tenerife Norte-Ciudad de La Laguna", country: "España", aliases: ["Tenerife", "Los Rodeos", "Santa Cruz de Tenerife", "Canarias"] },
  { iata: "BIO", city: "Bilbao", airport: "Bilbao-Loiu", country: "España", aliases: ["País Vasco", "Euskadi", "Vizcaya"], major: true },
  { iata: "OVD", city: "Asturias", airport: "Asturias", country: "España", aliases: ["Oviedo", "Gijón", "Avilés", "Castrillón", "Ranón", "Principado de Asturias"] },
  { iata: "SCQ", city: "Santiago de Compostela", airport: "Santiago-Rosalía de Castro", country: "España", aliases: ["Galicia", "Lavacolla"] },
  { iata: "IBZ", city: "Ibiza", airport: "Ibiza", country: "España", aliases: ["Eivissa", "Baleares"] },
  { iata: "ACE", city: "Lanzarote", airport: "César Manrique-Lanzarote", country: "España", aliases: ["Arrecife", "Canarias"] },
  { iata: "FUE", city: "Fuerteventura", airport: "Fuerteventura", country: "España", aliases: ["Puerto del Rosario", "Canarias"] },
  { iata: "MAH", city: "Menorca", airport: "Menorca", country: "España", aliases: ["Mahón", "Maó", "Baleares"] },
  { iata: "SDR", city: "Santander", airport: "Seve Ballesteros-Santander", country: "España", aliases: ["Cantabria", "Parayas"] },
  { iata: "VGO", city: "Vigo", airport: "Vigo-Peinador", country: "España", aliases: ["Galicia", "Pontevedra"] },
  { iata: "LCG", city: "A Coruña", airport: "A Coruña-Alvedro", country: "España", aliases: ["La Coruña", "Galicia"] },
  { iata: "GRO", city: "Gerona", airport: "Girona-Costa Brava", country: "España", aliases: ["Girona", "Costa Brava", "Cataluña"] },
  { iata: "REU", city: "Reus", airport: "Reus", country: "España", aliases: ["Tarragona", "Costa Dorada", "Cataluña"] },
  { iata: "ZAZ", city: "Zaragoza", airport: "Zaragoza", country: "España", aliases: ["Aragón"] },
  { iata: "GRX", city: "Granada", airport: "Federico García Lorca Granada-Jaén", country: "España", aliases: ["Jaén", "Andalucía"] },
  { iata: "XRY", city: "Jerez de la Frontera", airport: "Jerez", country: "España", aliases: ["Cádiz", "Andalucía"] },
  { iata: "LEI", city: "Almería", airport: "Almería", country: "España", aliases: ["Andalucía"] },
  { iata: "RMU", city: "Murcia", airport: "Región de Murcia Internacional", country: "España", aliases: ["Corvera", "Cartagena"] },
  { iata: "SPC", city: "La Palma", airport: "La Palma", country: "España", aliases: ["Santa Cruz de La Palma", "Canarias"] },
  { iata: "VDE", city: "El Hierro", airport: "El Hierro", country: "España", aliases: ["Valverde", "Canarias"] },
  { iata: "GMZ", city: "La Gomera", airport: "La Gomera", country: "España", aliases: ["Canarias"] },
  { iata: "EAS", city: "San Sebastián", airport: "San Sebastián-Hondarribia", country: "España", aliases: ["Donostia", "Guipúzcoa", "País Vasco"] },
  { iata: "VIT", city: "Vitoria", airport: "Vitoria-Foronda", country: "España", aliases: ["Gasteiz", "Álava", "País Vasco"] },
  { iata: "PNA", city: "Pamplona", airport: "Pamplona-Noáin", country: "España", aliases: ["Navarra"] },
  { iata: "VLL", city: "Valladolid", airport: "Valladolid-Villanubla", country: "España", aliases: ["Castilla y León"] },
  { iata: "LEN", city: "León", airport: "León", country: "España", aliases: ["Castilla y León"] },
  { iata: "SLM", city: "Salamanca", airport: "Salamanca-Matacán", country: "España", aliases: ["Castilla y León"] },
  { iata: "RGS", city: "Burgos", airport: "Burgos-Villafría", country: "España", aliases: ["Castilla y León"] },
  { iata: "RJL", city: "Logroño", airport: "Logroño-Agoncillo", country: "España", aliases: ["La Rioja"] },
  { iata: "BJZ", city: "Badajoz", airport: "Badajoz-Talavera la Real", country: "España", aliases: ["Extremadura"] },
  { iata: "MLN", city: "Melilla", airport: "Melilla", country: "España" },
  { iata: "CDT", city: "Castellón", airport: "Castellón-Costa Azahar", country: "España", aliases: ["Comunidad Valenciana"] },
  { iata: "ILD", city: "Lérida", airport: "Lleida-Alguaire", country: "España", aliases: ["Lleida", "Cataluña"] },
  { iata: "ODB", city: "Córdoba", airport: "Córdoba", country: "España", aliases: ["Andalucía"] },

  // =========================================================================
  // PORTUGAL
  // =========================================================================
  { iata: "LIS", city: "Lisboa", airport: "Humberto Delgado", country: "Portugal", aliases: ["Lisbon", "Portela"], major: true },
  { iata: "OPO", city: "Oporto", airport: "Francisco Sá Carneiro", country: "Portugal", aliases: ["Porto"], major: true },
  { iata: "FAO", city: "Faro", airport: "Faro-Algarve", country: "Portugal", aliases: ["Algarve"], major: true },
  { iata: "FNC", city: "Funchal", airport: "Madeira-Cristiano Ronaldo", country: "Portugal", aliases: ["Madeira"], major: true },
  { iata: "PDL", city: "Ponta Delgada", airport: "João Paulo II", country: "Portugal", aliases: ["Azores", "São Miguel"], major: true },
  { iata: "TER", city: "Terceira", airport: "Lajes", country: "Portugal", aliases: ["Azores", "Angra do Heroísmo"] },
  { iata: "HOR", city: "Horta", airport: "Horta", country: "Portugal", aliases: ["Azores", "Faial"] },
  { iata: "PIX", city: "Isla del Pico", airport: "Pico", country: "Portugal", aliases: ["Azores"] },
  { iata: "PXO", city: "Porto Santo", airport: "Porto Santo", country: "Portugal", aliases: ["Madeira"] },

  // =========================================================================
  // ALEMANIA
  // =========================================================================
  { iata: "FRA", city: "Fráncfort", airport: "Fráncfort del Meno", country: "Alemania", aliases: ["Frankfurt", "Germany", "Deutschland"], major: true },
  { iata: "MUC", city: "Múnich", airport: "Múnich-Franz Josef Strauss", country: "Alemania", aliases: ["Munich", "München", "Baviera"], major: true },
  { iata: "BER", city: "Berlín", airport: "Berlín-Brandeburgo", country: "Alemania", aliases: ["Berlin", "Brandenburg"], major: true },
  { iata: "DUS", city: "Düsseldorf", airport: "Düsseldorf", country: "Alemania", aliases: ["Dusseldorf", "Ruhr"], major: true },
  { iata: "HAM", city: "Hamburgo", airport: "Hamburgo", country: "Alemania", aliases: ["Hamburg"], major: true },
  { iata: "CGN", city: "Colonia / Bonn", airport: "Colonia/Bonn Konrad Adenauer", country: "Alemania", aliases: ["Colonia", "Cologne", "Köln", "Koeln", "Bonn"], major: true },
  { iata: "STR", city: "Stuttgart", airport: "Stuttgart", country: "Alemania" },
  { iata: "HAJ", city: "Hannover", airport: "Hannover", country: "Alemania", aliases: ["Hanover"] },
  { iata: "NUE", city: "Núremberg", airport: "Núremberg", country: "Alemania", aliases: ["Nuremberg", "Nürnberg"] },
  { iata: "LEJ", city: "Leipzig", airport: "Leipzig/Halle", country: "Alemania", aliases: ["Halle"] },
  { iata: "BRE", city: "Bremen", airport: "Bremen", country: "Alemania" },
  { iata: "DTM", city: "Dortmund", airport: "Dortmund", country: "Alemania" },
  { iata: "FMM", city: "Memmingen", airport: "Memmingen-Allgäu", country: "Alemania", aliases: ["Múnich Oeste", "Allgau"] },
  { iata: "HHN", city: "Fráncfort-Hahn", airport: "Fráncfort-Hahn", country: "Alemania", aliases: ["Frankfurt Hahn", "Hahn"] },
  { iata: "NRN", city: "Weeze", airport: "Weeze (Düsseldorf)", country: "Alemania", aliases: ["Düsseldorf Weeze", "Niederrhein"] },
  { iata: "FKB", city: "Karlsruhe / Baden-Baden", airport: "Karlsruhe/Baden-Baden", country: "Alemania", aliases: ["Baden-Baden", "Selva Negra"] },
  { iata: "DRS", city: "Dresde", airport: "Dresde", country: "Alemania", aliases: ["Dresden"] },
  { iata: "PAD", city: "Paderborn", airport: "Paderborn/Lippstadt", country: "Alemania" },
  { iata: "FMO", city: "Münster / Osnabrück", airport: "Münster/Osnabrück", country: "Alemania", aliases: ["Munster", "Osnabruck"] },
  { iata: "SCN", city: "Saarbrücken", airport: "Saarbrücken", country: "Alemania", aliases: ["Saarbrucken"] },
  { iata: "FDH", city: "Friedrichshafen", airport: "Friedrichshafen-Lago de Constanza", country: "Alemania", aliases: ["Bodensee"] },
  { iata: "ERF", city: "Érfurt", airport: "Erfurt-Weimar", country: "Alemania", aliases: ["Erfurt", "Weimar"] },
  { iata: "RLG", city: "Rostock", airport: "Rostock-Laage", country: "Alemania" },
  { iata: "LBC", city: "Lübeck", airport: "Lübeck", country: "Alemania", aliases: ["Lubeck"] },
  { iata: "GWT", city: "Sylt", airport: "Sylt-Westerland", country: "Alemania" },

  // =========================================================================
  // ITALIA
  // =========================================================================
  { iata: "FCO", city: "Roma", airport: "Leonardo da Vinci-Fiumicino", country: "Italia", aliases: ["Rome", "Fiumicino", "Italy"], major: true },
  { iata: "CIA", city: "Roma Ciampino", airport: "Roma-Ciampino", country: "Italia", aliases: ["Roma", "Rome", "Ciampino"] },
  { iata: "MXP", city: "Milán Malpensa", airport: "Milán-Malpensa", country: "Italia", aliases: ["Milán", "Milan", "Milano", "Malpensa"], major: true },
  { iata: "LIN", city: "Milán Linate", airport: "Milán-Linate", country: "Italia", aliases: ["Milán", "Milan", "Milano", "Linate"] },
  { iata: "BGY", city: "Milán Bérgamo", airport: "Il Caravaggio-Orio al Serio", country: "Italia", aliases: ["Bérgamo", "Bergamo", "Milán", "Orio al Serio"], major: true },
  { iata: "VCE", city: "Venecia", airport: "Venecia-Marco Polo", country: "Italia", aliases: ["Venice", "Venezia", "Marco Polo"], major: true },
  { iata: "TSF", city: "Venecia Treviso", airport: "Treviso-Sant'Angelo", country: "Italia", aliases: ["Treviso", "Venecia"] },
  { iata: "NAP", city: "Nápoles", airport: "Nápoles-Capodichino", country: "Italia", aliases: ["Naples", "Napoli", "Costa Amalfitana"], major: true },
  { iata: "BLQ", city: "Bolonia", airport: "Bolonia-Guglielmo Marconi", country: "Italia", aliases: ["Bologna"], major: true },
  { iata: "CTA", city: "Catania", airport: "Catania-Fontanarossa", country: "Italia", aliases: ["Sicilia", "Etna"] },
  { iata: "PMO", city: "Palermo", airport: "Palermo-Falcone Borsellino", country: "Italia", aliases: ["Sicilia"] },
  { iata: "PSA", city: "Pisa", airport: "Pisa-Galileo Galilei", country: "Italia", aliases: ["Toscana", "Florencia"] },
  { iata: "FLR", city: "Florencia", airport: "Florencia-Peretola", country: "Italia", aliases: ["Florence", "Firenze", "Toscana"] },
  { iata: "TRN", city: "Turín", airport: "Turín-Caselle", country: "Italia", aliases: ["Turin", "Torino"] },
  { iata: "BRI", city: "Bari", airport: "Bari-Karol Wojtyla", country: "Italia", aliases: ["Apulia", "Puglia"] },
  { iata: "VRN", city: "Verona", airport: "Verona-Villafranca", country: "Italia", aliases: ["Lago de Garda"] },
  { iata: "CAG", city: "Cagliari", airport: "Cagliari-Elmas", country: "Italia", aliases: ["Cerdeña", "Sardinia"] },
  { iata: "OLB", city: "Olbia", airport: "Olbia-Costa Smeralda", country: "Italia", aliases: ["Cerdeña", "Costa Esmeralda"] },
  { iata: "AHO", city: "Alguer", airport: "Alghero-Fertilia", country: "Italia", aliases: ["Alghero", "Cerdeña"] },
  { iata: "GOA", city: "Génova", airport: "Génova-Cristoforo Colombo", country: "Italia", aliases: ["Genoa", "Genova"] },
  { iata: "BDS", city: "Bríndisi", airport: "Brindisi-Salento", country: "Italia", aliases: ["Brindisi", "Puglia", "Salento"] },
  { iata: "SUF", city: "Lamezia Terme", airport: "Lamezia Terme", country: "Italia", aliases: ["Calabria"] },
  { iata: "TRS", city: "Trieste", airport: "Trieste-Friuli Venezia Giulia", country: "Italia" },
  { iata: "TPS", city: "Trapani", airport: "Trapani-Birgi", country: "Italia", aliases: ["Sicilia"] },
  { iata: "PSR", city: "Pescara", airport: "Abruzzo-Pescara", country: "Italia", aliases: ["Abruzos"] },
  { iata: "AOI", city: "Ancona", airport: "Ancona-Falconara", country: "Italia" },
  { iata: "PEG", city: "Perugia", airport: "Perugia-San Francesco d'Assisi", country: "Italia", aliases: ["Umbría", "Asís"] },
  { iata: "REG", city: "Regio de Calabria", airport: "Reggio Calabria", country: "Italia", aliases: ["Calabria"] },
  { iata: "RMI", city: "Rímini", airport: "Rímini-Federico Fellini", country: "Italia", aliases: ["Rimini", "San Marino"] },
  { iata: "CIY", city: "Comiso", airport: "Comiso", country: "Italia", aliases: ["Sicilia", "Ragusa"] },
  { iata: "ROM", city: "Roma", airport: "Todos los aeropuertos", country: "Italia", aliases: ["Rome"] },
  { iata: "MIL", city: "Milán", airport: "Todos los aeropuertos", country: "Italia", aliases: ["Milan", "Milano"] },

  // =========================================================================
  // REINO UNIDO
  // =========================================================================
  { iata: "LHR", city: "Londres Heathrow", airport: "Londres-Heathrow", country: "Reino Unido", aliases: ["Londres", "London", "Heathrow", "UK", "Inglaterra", "Gran Bretaña"], major: true },
  { iata: "LGW", city: "Londres Gatwick", airport: "Londres-Gatwick", country: "Reino Unido", aliases: ["Londres", "London", "Gatwick", "Inglaterra"], major: true },
  { iata: "STN", city: "Londres Stansted", airport: "Londres-Stansted", country: "Reino Unido", aliases: ["Londres", "London", "Stansted", "Inglaterra"], major: true },
  { iata: "LTN", city: "Londres Luton", airport: "Londres-Luton", country: "Reino Unido", aliases: ["Londres", "London", "Luton", "Inglaterra"] },
  { iata: "LCY", city: "Londres City", airport: "Londres-City", country: "Reino Unido", aliases: ["Londres", "London", "Inglaterra"] },
  { iata: "SEN", city: "Londres Southend", airport: "Londres-Southend", country: "Reino Unido", aliases: ["Londres", "Southend"] },
  { iata: "MAN", city: "Mánchester", airport: "Mánchester", country: "Reino Unido", aliases: ["Manchester", "Inglaterra"], major: true },
  { iata: "EDI", city: "Edimburgo", airport: "Edimburgo", country: "Reino Unido", aliases: ["Edinburgh", "Escocia", "Scotland"], major: true },
  { iata: "BHX", city: "Birmingham", airport: "Birmingham", country: "Reino Unido", aliases: ["Inglaterra"], major: true },
  { iata: "BRS", city: "Brístol", airport: "Bristol", country: "Reino Unido", aliases: ["Bristol", "Inglaterra"] },
  { iata: "GLA", city: "Glasgow", airport: "Glasgow Internacional", country: "Reino Unido", aliases: ["Escocia", "Scotland"] },
  { iata: "PIK", city: "Glasgow Prestwick", airport: "Glasgow-Prestwick", country: "Reino Unido", aliases: ["Prestwick", "Escocia"] },
  { iata: "BFS", city: "Belfast Internacional", airport: "Belfast Internacional", country: "Reino Unido", aliases: ["Belfast", "Irlanda del Norte"] },
  { iata: "BHD", city: "Belfast City", airport: "George Best Belfast City", country: "Reino Unido", aliases: ["Belfast", "Irlanda del Norte"] },
  { iata: "NCL", city: "Newcastle", airport: "Newcastle", country: "Reino Unido", aliases: ["Inglaterra"] },
  { iata: "LPL", city: "Liverpool", airport: "Liverpool-John Lennon", country: "Reino Unido", aliases: ["Inglaterra"] },
  { iata: "EMA", city: "East Midlands", airport: "East Midlands", country: "Reino Unido", aliases: ["Nottingham", "Derby", "Leicester"] },
  { iata: "LBA", city: "Leeds / Bradford", airport: "Leeds Bradford", country: "Reino Unido", aliases: ["Leeds", "Bradford", "Yorkshire"] },
  { iata: "ABZ", city: "Aberdeen", airport: "Aberdeen", country: "Reino Unido", aliases: ["Escocia"] },
  { iata: "CWL", city: "Cardiff", airport: "Cardiff", country: "Reino Unido", aliases: ["Gales", "Wales"] },
  { iata: "BOH", city: "Bournemouth", airport: "Bournemouth", country: "Reino Unido" },
  { iata: "SOU", city: "Southampton", airport: "Southampton", country: "Reino Unido" },
  { iata: "EXT", city: "Exeter", airport: "Exeter", country: "Reino Unido" },
  { iata: "INV", city: "Inverness", airport: "Inverness", country: "Reino Unido", aliases: ["Highlands", "Escocia"] },
  { iata: "NQY", city: "Newquay", airport: "Cornwall Airport Newquay", country: "Reino Unido", aliases: ["Cornualles", "Cornwall"] },
  { iata: "NWI", city: "Norwich", airport: "Norwich", country: "Reino Unido" },
  { iata: "JER", city: "Jersey", airport: "Jersey", country: "Reino Unido", aliases: ["Islas del Canal"] },
  { iata: "GCI", city: "Guernsey", airport: "Guernsey", country: "Reino Unido", aliases: ["Islas del Canal"] },
  { iata: "IOM", city: "Isla de Man", airport: "Ronaldsway", country: "Reino Unido", aliases: ["Isle of Man"] },
  { iata: "LON", city: "Londres", airport: "Todos los aeropuertos", country: "Reino Unido", aliases: ["London", "Inglaterra"] },

  // =========================================================================
  // FRANCIA
  // =========================================================================
  { iata: "CDG", city: "París Charles de Gaulle", airport: "París-Charles de Gaulle", country: "Francia", aliases: ["París", "Paris", "Roissy", "France"], major: true },
  { iata: "ORY", city: "París Orly", airport: "París-Orly", country: "Francia", aliases: ["París", "Paris", "Orly"], major: true },
  { iata: "BVA", city: "París Beauvais", airport: "París-Beauvais Tillé", country: "Francia", aliases: ["París", "Paris", "Beauvais"] },
  { iata: "NCE", city: "Niza", airport: "Niza-Costa Azul", country: "Francia", aliases: ["Nice", "Côte d'Azur", "Mónaco"], major: true },
  { iata: "LYS", city: "Lyon", airport: "Lyon-Saint Exupéry", country: "Francia", major: true },
  { iata: "MRS", city: "Marsella", airport: "Marsella-Provenza", country: "Francia", aliases: ["Marseille", "Provenza"], major: true },
  { iata: "TLS", city: "Toulouse", airport: "Toulouse-Blagnac", country: "Francia", aliases: ["Tolosa"], major: true },
  { iata: "BOD", city: "Burdeos", airport: "Burdeos-Mérignac", country: "Francia", aliases: ["Bordeaux"] },
  { iata: "NTE", city: "Nantes", airport: "Nantes Atlantique", country: "Francia" },
  { iata: "LIL", city: "Lille", airport: "Lille-Lesquin", country: "Francia" },
  { iata: "SXB", city: "Estrasburgo", airport: "Estrasburgo", country: "Francia", aliases: ["Strasbourg", "Alsacia"] },
  { iata: "MPL", city: "Montpellier", airport: "Montpellier-Méditerranée", country: "Francia" },
  { iata: "BIQ", city: "Biarritz", airport: "Biarritz-País Vasco", country: "Francia", aliases: ["Bayona"] },
  { iata: "BIA", city: "Bastia", airport: "Bastia-Poretta", country: "Francia", aliases: ["Córcega", "Corsica"] },
  { iata: "AJA", city: "Ajaccio", airport: "Ajaccio-Napoleón Bonaparte", country: "Francia", aliases: ["Córcega", "Corsica"] },
  { iata: "FSC", city: "Figari", airport: "Figari-Córcega Sur", country: "Francia", aliases: ["Córcega", "Porto-Vecchio"] },
  { iata: "RNS", city: "Rennes", airport: "Rennes-Bretaña", country: "Francia", aliases: ["Bretaña"] },
  { iata: "BES", city: "Brest", airport: "Brest-Bretaña", country: "Francia" },
  { iata: "CCF", city: "Carcasona", airport: "Carcassonne", country: "Francia", aliases: ["Carcassonne"] },
  { iata: "PGF", city: "Perpiñán", airport: "Perpignan-Rivesaltes", country: "Francia", aliases: ["Perpignan"] },
  { iata: "LDE", city: "Lourdes", airport: "Tarbes-Lourdes-Pirineos", country: "Francia", aliases: ["Tarbes", "Pirineos"] },
  { iata: "TLN", city: "Tolón", airport: "Toulon-Hyères", country: "Francia", aliases: ["Toulon", "Hyères"] },
  { iata: "FNI", city: "Nimes", airport: "Nîmes-Alès-Camargue", country: "Francia", aliases: ["Nîmes"] },
  { iata: "BZR", city: "Béziers", airport: "Béziers Cap d'Agde", country: "Francia", aliases: ["Beziers"] },
  { iata: "LRH", city: "La Rochelle", airport: "La Rochelle-Île de Ré", country: "Francia" },
  { iata: "GNB", city: "Grenoble", airport: "Grenoble-Alpes-Isère", country: "Francia", aliases: ["Alpes"] },
  { iata: "TUF", city: "Tours", airport: "Tours-Valle del Loira", country: "Francia", aliases: ["Loira"] },
  { iata: "LIG", city: "Limoges", airport: "Limoges-Bellegarde", country: "Francia" },
  { iata: "EGC", city: "Bergerac", airport: "Bergerac-Dordoña", country: "Francia", aliases: ["Dordoña"] },
  { iata: "PAR", city: "París", airport: "Todos los aeropuertos", country: "Francia", aliases: ["Paris"] },

  // =========================================================================
  // RESTO DE EUROPA OCCIDENTAL Y CENTRAL
  // =========================================================================
  // Irlanda
  { iata: "DUB", city: "Dublín", airport: "Dublín", country: "Irlanda", aliases: ["Dublin", "Ireland"], major: true },
  { iata: "ORK", city: "Cork", airport: "Cork", country: "Irlanda", major: true },
  { iata: "SNN", city: "Shannon", airport: "Shannon", country: "Irlanda", aliases: ["Limerick", "Galway"] },
  { iata: "NOC", city: "Knock", airport: "Irlanda Oeste-Knock", country: "Irlanda" },
  { iata: "KIR", city: "Kerry", airport: "Kerry-Farranfore", country: "Irlanda", aliases: ["Killarney"] },

  // Países Bajos
  { iata: "AMS", city: "Ámsterdam", airport: "Ámsterdam-Schiphol", country: "Países Bajos", aliases: ["Amsterdam", "Schiphol", "Holanda", "Netherlands"], major: true },
  { iata: "EIN", city: "Eindhoven", airport: "Eindhoven", country: "Países Bajos", aliases: ["Holanda"], major: true },
  { iata: "RTM", city: "Róterdam", airport: "Róterdam-La Haya", country: "Países Bajos", aliases: ["Rotterdam", "La Haya", "The Hague", "Holanda"] },
  { iata: "MST", city: "Maastricht", airport: "Maastricht Aachen", country: "Países Bajos", aliases: ["Holanda"] },

  // Bélgica y Luxemburgo
  { iata: "BRU", city: "Bruselas", airport: "Bruselas-Zaventem", country: "Bélgica", aliases: ["Brussels", "Bruxelles", "Zaventem", "Belgium"], major: true },
  { iata: "CRL", city: "Bruselas Charleroi", airport: "Bruselas Sur-Charleroi", country: "Bélgica", aliases: ["Charleroi", "Bruselas", "Brussels"], major: true },
  { iata: "ANR", city: "Amberes", airport: "Amberes", country: "Bélgica", aliases: ["Antwerp", "Antwerpen"] },
  { iata: "OST", city: "Ostende / Brujas", airport: "Ostende-Brujas", country: "Bélgica", aliases: ["Brujas", "Bruges"] },
  { iata: "LUX", city: "Luxemburgo", airport: "Luxemburgo-Findel", country: "Luxemburgo", aliases: ["Luxembourg"], major: true },

  // Suiza
  { iata: "ZRH", city: "Zúrich", airport: "Zúrich-Kloten", country: "Suiza", aliases: ["Zurich", "Zürich", "Switzerland"], major: true },
  { iata: "GVA", city: "Ginebra", airport: "Ginebra-Cointrin", country: "Suiza", aliases: ["Geneva", "Genève"], major: true },
  { iata: "BSL", city: "Basilea / Mulhouse", airport: "EuroAirport Basilea-Mulhouse-Friburgo", country: "Suiza", aliases: ["Basel", "Mulhouse", "Friburgo", "Francia", "Alemania"], major: true },
  { iata: "BRN", city: "Berna", airport: "Berna-Belp", country: "Suiza", aliases: ["Bern"] },

  // Austria
  { iata: "VIE", city: "Viena", airport: "Viena-Schwechat", country: "Austria", aliases: ["Vienna", "Wien"], major: true },
  { iata: "SZG", city: "Salzburgo", airport: "Salzburgo-W. A. Mozart", country: "Austria", aliases: ["Salzburg"], major: true },
  { iata: "INN", city: "Innsbruck", airport: "Innsbruck-Tirol", country: "Austria", aliases: ["Tirol", "Alpes"] },
  { iata: "GRZ", city: "Graz", airport: "Graz", country: "Austria" },
  { iata: "LNZ", city: "Linz", airport: "Linz", country: "Austria" },
  { iata: "KLU", city: "Klagenfurt", airport: "Klagenfurt", country: "Austria" },

  // Polonia
  { iata: "WAW", city: "Varsovia Chopin", airport: "Varsovia-Chopin", country: "Polonia", aliases: ["Varsovia", "Warsaw", "Warszawa", "Poland"], major: true },
  { iata: "WMI", city: "Varsovia Modlin", airport: "Varsovia-Modlin", country: "Polonia", aliases: ["Varsovia", "Modlin"] },
  { iata: "KRK", city: "Cracovia", airport: "Cracovia-Juan Pablo II", country: "Polonia", aliases: ["Krakow", "Kraków"], major: true },
  { iata: "GDN", city: "Gdansk", airport: "Gdansk-Lech Walesa", country: "Polonia", aliases: ["Gdańsk", "Danzig"], major: true },
  { iata: "WRO", city: "Breslavia", airport: "Breslavia-Copérnico", country: "Polonia", aliases: ["Wroclaw", "Wrocław"], major: true },
  { iata: "KTW", city: "Katowice", airport: "Katowice-Pyrzowice", country: "Polonia" },
  { iata: "POZ", city: "Poznan", airport: "Poznań-Ławica", country: "Polonia", aliases: ["Poznań"] },
  { iata: "RZE", city: "Rzeszów", airport: "Rzeszów-Jasionka", country: "Polonia" },
  { iata: "SZZ", city: "Szczecin", airport: "Szczecin-Goleniów", country: "Polonia" },
  { iata: "LCJ", city: "Lodz", airport: "Łódź", country: "Polonia", aliases: ["Łódź"] },
  { iata: "BZG", city: "Bydgoszcz", airport: "Bydgoszcz", country: "Polonia" },
  { iata: "LUZ", city: "Lublin", airport: "Lublin", country: "Polonia" },

  // República Checa, Eslovaquia, Hungría
  { iata: "PRG", city: "Praga", airport: "Václav Havel Praga", country: "República Checa", aliases: ["Prague", "Praha", "Chequia", "Czech Republic"], major: true },
  { iata: "BRQ", city: "Brno", airport: "Brno-Tuřany", country: "República Checa", aliases: ["Chequia"] },
  { iata: "BTS", city: "Bratislava", airport: "Bratislava-M. R. Štefánik", country: "Eslovaquia", aliases: ["Slovakia"], major: true },
  { iata: "KSC", city: "Košice", airport: "Košice", country: "Eslovaquia", aliases: ["Kosice"] },
  { iata: "BUD", city: "Budapest", airport: "Budapest-Ferenc Liszt", country: "Hungría", aliases: ["Hungary"], major: true },
  { iata: "DEB", city: "Debrecen", airport: "Debrecen", country: "Hungría" },

  // Rumanía y Bulgaria
  { iata: "OTP", city: "Bucarest", airport: "Bucarest-Henri Coandă Otopeni", country: "Rumanía", aliases: ["Bucharest", "Bucuresti", "Otopeni", "Romania"], major: true },
  { iata: "CLJ", city: "Cluj-Napoca", airport: "Cluj-Napoca", country: "Rumanía", aliases: ["Transilvania"], major: true },
  { iata: "TSR", city: "Timișoara", airport: "Timișoara-Traian Vuia", country: "Rumanía", aliases: ["Timisoara"] },
  { iata: "IAS", city: "Iași", airport: "Iași", country: "Rumanía", aliases: ["Iasi"] },
  { iata: "SBZ", city: "Sibiu", airport: "Sibiu", country: "Rumanía", aliases: ["Transilvania"] },
  { iata: "CRA", city: "Craiova", airport: "Craiova", country: "Rumanía" },
  { iata: "SOF", city: "Sofía", airport: "Sofía", country: "Bulgaria", aliases: ["Sofia"], major: true },
  { iata: "VAR", city: "Varna", airport: "Varna", country: "Bulgaria", major: true },
  { iata: "BOJ", city: "Burgas", airport: "Burgas", country: "Bulgaria" },
  { iata: "PDV", city: "Plovdiv", airport: "Plovdiv", country: "Bulgaria" },

  // Grecia, Chipre y Malta
  { iata: "ATH", city: "Atenas", airport: "Atenas-Eleftherios Venizelos", country: "Grecia", aliases: ["Athens", "Greece"], major: true },
  { iata: "SKG", city: "Salónica", airport: "Salónica-Macedonia", country: "Grecia", aliases: ["Thessaloniki", "Tesalónica"], major: true },
  { iata: "HER", city: "Heraclión", airport: "Heraclión-Nikos Kazantzakis", country: "Grecia", aliases: ["Creta", "Crete", "Heraklion"], major: true },
  { iata: "RHO", city: "Rodas", airport: "Rodas-Diágoras", country: "Grecia", aliases: ["Rhodes"], major: true },
  { iata: "CFU", city: "Corfú", airport: "Corfú-Ioannis Kapodistrias", country: "Grecia", aliases: ["Corfu", "Kerkyra"], major: true },
  { iata: "JTR", city: "Santorini", airport: "Santorini-Thira", country: "Grecia", aliases: ["Thira", "Cícladas"] },
  { iata: "JMK", city: "Miconos", airport: "Mykonos", country: "Grecia", aliases: ["Mykonos", "Cícladas"] },
  { iata: "CHQ", city: "La Canea", airport: "Chania-Ioannis Daskalogiannis", country: "Grecia", aliases: ["Chania", "Creta"] },
  { iata: "KGS", city: "Cos", airport: "Kos-Hipócrates", country: "Grecia", aliases: ["Kos"] },
  { iata: "ZTH", city: "Zante", airport: "Zakynthos", country: "Grecia", aliases: ["Zakynthos"] },
  { iata: "EFL", city: "Cefalonia", airport: "Kefalonia", country: "Grecia", aliases: ["Kefalonia"] },
  { iata: "PVK", city: "Préveza / Léucade", airport: "Aktion", country: "Grecia", aliases: ["Lefkada", "Preveza"] },
  { iata: "LCA", city: "Lárnaca", airport: "Lárnaca", country: "Chipre", aliases: ["Larnaca", "Cyprus", "Nicosia"], major: true },
  { iata: "PFO", city: "Pafos", airport: "Pafos", country: "Chipre", aliases: ["Paphos", "Cyprus"] },
  { iata: "MLA", city: "Malta", airport: "Malta Internacional-Luqa", country: "Malta", aliases: ["La Valeta", "Valletta", "Luqa"], major: true },

  // Balcanes (Croacia, Eslovenia, Serbia, Bosnia, Montenegro, Albania, etc.)
  { iata: "ZAG", city: "Zagreb", airport: "Zagreb-Franjo Tuđman", country: "Croacia", aliases: ["Croatia"], major: true },
  { iata: "SPU", city: "Split", airport: "Split", country: "Croacia", aliases: ["Dalmacia"], major: true },
  { iata: "DBV", city: "Dubrovnik", airport: "Dubrovnik-Ruđer Bošković", country: "Croacia", aliases: ["Dalmacia"], major: true },
  { iata: "ZAD", city: "Zadar", airport: "Zadar", country: "Croacia" },
  { iata: "PUY", city: "Pula", airport: "Pula", country: "Croacia", aliases: ["Istria"] },
  { iata: "RJK", city: "Rijeka", airport: "Rijeka", country: "Croacia" },
  { iata: "LJU", city: "Liubliana", airport: "Liubliana-Jože Pučnik", country: "Eslovenia", aliases: ["Ljubljana", "Slovenia"], major: true },
  { iata: "BEG", city: "Belgrado", airport: "Belgrado-Nikola Tesla", country: "Serbia", aliases: ["Belgrade"], major: true },
  { iata: "SJJ", city: "Sarajevo", airport: "Sarajevo", country: "Bosnia y Herzegovina", aliases: ["Bosnia"], major: true },
  { iata: "TGD", city: "Podgorica", airport: "Podgorica", country: "Montenegro", major: true },
  { iata: "TIV", city: "Tivat", airport: "Tivat", country: "Montenegro", aliases: ["Kotor", "Budva"] },
  { iata: "TIA", city: "Tirana", airport: "Tirana-Madre Teresa", country: "Albania", major: true },
  { iata: "SKP", city: "Skopie", airport: "Skopie Internacional", country: "Macedonia del Norte", aliases: ["Skopje", "Macedonia"], major: true },
  { iata: "PRN", city: "Pristina", airport: "Pristina-Adem Jashari", country: "Kosovo", major: true },

  // Países Nórdicos y Bálticos
  { iata: "CPH", city: "Copenhague", airport: "Copenhague-Kastrup", country: "Dinamarca", aliases: ["Copenhagen", "København", "Denmark"], major: true },
  { iata: "BLL", city: "Billund", airport: "Billund", country: "Dinamarca", aliases: ["Legoland"], major: true },
  { iata: "AAL", city: "Aalborg", airport: "Aalborg", country: "Dinamarca" },
  { iata: "AAR", city: "Aarhus", airport: "Aarhus", country: "Dinamarca" },
  { iata: "ARN", city: "Estocolmo Arlanda", airport: "Estocolmo-Arlanda", country: "Suecia", aliases: ["Estocolmo", "Stockholm", "Arlanda", "Sweden"], major: true },
  { iata: "NYO", city: "Estocolmo Skavsta", airport: "Estocolmo-Skavsta", country: "Suecia", aliases: ["Estocolmo", "Skavsta"] },
  { iata: "BMA", city: "Estocolmo Bromma", airport: "Estocolmo-Bromma", country: "Suecia", aliases: ["Estocolmo"] },
  { iata: "GOT", city: "Gotemburgo", airport: "Gotemburgo-Landvetter", country: "Suecia", aliases: ["Gothenburg", "Göteborg"], major: true },
  { iata: "MMX", city: "Malmö", airport: "Malmö", country: "Suecia", aliases: ["Malmo"] },
  { iata: "STO", city: "Estocolmo", airport: "Todos los aeropuertos", country: "Suecia", aliases: ["Stockholm"] },
  { iata: "OSL", city: "Oslo", airport: "Oslo-Gardermoen", country: "Noruega", aliases: ["Norway", "Gardermoen"], major: true },
  { iata: "TRF", city: "Oslo Torp", airport: "Sandefjord-Torp", country: "Noruega", aliases: ["Oslo", "Torp"] },
  { iata: "BGO", city: "Bergen", airport: "Bergen-Flesland", country: "Noruega", aliases: ["Fiordos"], major: true },
  { iata: "TOS", city: "Tromsø", airport: "Tromsø-Langnes", country: "Noruega", aliases: ["Tromso", "Auroras", "Ártico"], major: true },
  { iata: "TRD", city: "Trondheim", airport: "Trondheim-Værnes", country: "Noruega" },
  { iata: "SVG", city: "Stavanger", airport: "Stavanger-Sola", country: "Noruega" },
  { iata: "BOO", city: "Bodø", airport: "Bodø", country: "Noruega", aliases: ["Bodo", "Lofoten"] },
  { iata: "EVE", city: "Harstad / Narvik", airport: "Evenes", country: "Noruega", aliases: ["Lofoten", "Narvik"] },
  { iata: "HEL", city: "Helsinki", airport: "Helsinki-Vantaa", country: "Finlandia", aliases: ["Finland", "Vantaa"], major: true },
  { iata: "RVN", city: "Rovaniemi", airport: "Rovaniemi", country: "Finlandia", aliases: ["Laponia", "Papá Noel", "Lapland"], major: true },
  { iata: "OUL", city: "Oulu", airport: "Oulu", country: "Finlandia" },
  { iata: "TMP", city: "Tampere", airport: "Tampere-Pirkkala", country: "Finlandia" },
  { iata: "TKU", city: "Turku", airport: "Turku", country: "Finlandia" },
  { iata: "KTT", city: "Kittilä", airport: "Kittilä", country: "Finlandia", aliases: ["Levi", "Laponia"] },
  { iata: "KEF", city: "Reikiavik", airport: "Keflavík Internacional", country: "Islandia", aliases: ["Reykjavik", "Keflavik", "Iceland"], major: true },
  { iata: "TLL", city: "Tallin", airport: "Tallin-Lennart Meri", country: "Estonia", aliases: ["Tallinn"], major: true },
  { iata: "RIX", city: "Riga", airport: "Riga Internacional", country: "Letonia", aliases: ["Latvia"], major: true },
  { iata: "VNO", city: "Vilna", airport: "Vilna Internacional", country: "Lituania", aliases: ["Vilnius", "Lithuania"], major: true },
  { iata: "KUN", city: "Kaunas", airport: "Kaunas", country: "Lituania" },

  // Turquía, Cáucaso y Europa del Este
  { iata: "IST", city: "Estambul", airport: "Aeropuerto de Estambul", country: "Turquía", aliases: ["Istanbul", "Turkey", "Türkiye"], major: true },
  { iata: "SAW", city: "Estambul Sabiha Gökçen", airport: "Sabiha Gökçen", country: "Turquía", aliases: ["Estambul", "Istanbul"], major: true },
  { iata: "AYT", city: "Antalya", airport: "Antalya", country: "Turquía", major: true },
  { iata: "ADB", city: "Esmirna", airport: "İzmir-Adnan Menderes", country: "Turquía", aliases: ["Izmir"] },
  { iata: "ESB", city: "Ankara", airport: "Ankara-Esenboğa", country: "Turquía" },
  { iata: "DLM", city: "Dalaman", airport: "Dalaman", country: "Turquía" },
  { iata: "BJV", city: "Bodrum", airport: "Milas-Bodrum", country: "Turquía" },
  { iata: "ASR", city: "Kayseri", airport: "Kayseri-Erkilet", country: "Turquía", aliases: ["Capadocia", "Cappadocia"] },
  { iata: "NAV", city: "Nevşehir", airport: "Nevşehir-Capadocia", country: "Turquía", aliases: ["Capadocia", "Cappadocia"] },
  { iata: "TBS", city: "Tiflis", airport: "Tiflis-Shota Rustaveli", country: "Georgia", aliases: ["Tbilisi"], major: true },
  { iata: "KUT", city: "Kutaisi", airport: "Kutaisi", country: "Georgia" },
  { iata: "EVN", city: "Ereván", airport: "Zvartnots", country: "Armenia", aliases: ["Yerevan"], major: true },
  { iata: "GYD", city: "Bakú", airport: "Heydar Aliyev", country: "Azerbaiyán", aliases: ["Baku", "Azerbaijan"], major: true },
  { iata: "RMO", city: "Chisináu", airport: "Chisináu Internacional", country: "Moldavia", aliases: ["Chisinau", "Moldova", "KIV"], major: true },

  // =========================================================================
  // CENTROAMÉRICA Y CARIBE
  // =========================================================================
  // El Salvador
  { iata: "SAL", city: "San Salvador", airport: "San Óscar Arnulfo Romero (Comalapa)", country: "El Salvador", aliases: ["Comalapa", "El Salvador", "SLV"], major: true },

  // Costa Rica
  { iata: "SJO", city: "San José", airport: "Juan Santamaría", country: "Costa Rica", aliases: ["Alajuela", "San Jose"], major: true },
  { iata: "LIR", city: "Liberia", airport: "Daniel Oduber Quirós (Guanacaste)", country: "Costa Rica", aliases: ["Guanacaste", "Tamarindo"], major: true },

  // Guatemala
  { iata: "GUA", city: "Ciudad de Guatemala", airport: "La Aurora", country: "Guatemala", aliases: ["Guatemala", "Antigua Guatemala"], major: true },
  { iata: "FRS", city: "Flores / Tikal", airport: "Mundo Maya", country: "Guatemala", aliases: ["Tikal", "Petén"] },

  // Honduras
  { iata: "XPL", city: "Tegucigalpa / Comayagua", airport: "Palmerola Internacional", country: "Honduras", aliases: ["Tegucigalpa", "Palmerola", "Comayagua"], major: true },
  { iata: "SAP", city: "San Pedro Sula", airport: "Ramón Villeda Morales", country: "Honduras", major: true },
  { iata: "RTB", city: "Roatán", airport: "Juan Manuel Gálvez", country: "Honduras", aliases: ["Roatan", "Islas de la Bahía"] },
  { iata: "TGU", city: "Tegucigalpa Toncontín", airport: "Toncontín", country: "Honduras", aliases: ["Tegucigalpa"] },

  // Nicaragua, Panamá, Belice
  { iata: "MGA", city: "Managua", airport: "Augusto C. Sandino", country: "Nicaragua", major: true },
  { iata: "PTY", city: "Ciudad de Panamá", airport: "Tocumen Internacional", country: "Panamá", aliases: ["Panama", "Tocumen"], major: true },
  { iata: "DAV", city: "David", airport: "Enrique Malek", country: "Panamá", aliases: ["Boquete", "Chiriquí"] },
  { iata: "BZE", city: "Ciudad de Belice", airport: "Philip S. W. Goldson", country: "Belice", aliases: ["Belize"], major: true },

  // Caribe
  { iata: "PUJ", city: "Punta Cana", airport: "Punta Cana Internacional", country: "República Dominicana", aliases: ["Bávaro", "Dominicana"], major: true },
  { iata: "SDQ", city: "Santo Domingo", airport: "Las Américas", country: "República Dominicana", aliases: ["Dominicana"], major: true },
  { iata: "STI", city: "Santiago de los Caballeros", airport: "Cibao Internacional", country: "República Dominicana" },
  { iata: "POP", city: "Puerto Plata", airport: "Gregorio Luperón", country: "República Dominicana" },
  { iata: "LRM", city: "La Romana", airport: "Casa de Campo-La Romana", country: "República Dominicana" },
  { iata: "HAV", city: "La Habana", airport: "José Martí", country: "Cuba", aliases: ["Havana"], major: true },
  { iata: "VRA", city: "Varadero", airport: "Juan Gualberto Gómez", country: "Cuba", major: true },
  { iata: "SCU", city: "Santiago de Cuba", airport: "Antonio Maceo", country: "Cuba" },
  { iata: "HOG", city: "Holguín", airport: "Frank País", country: "Cuba" },
  { iata: "SNU", city: "Santa Clara", airport: "Abel Santamaría", country: "Cuba", aliases: ["Cayo Santa María"] },
  { iata: "SJU", city: "San Juan", airport: "Luis Muñoz Marín", country: "Puerto Rico", major: true },
  { iata: "MBJ", city: "Montego Bay", airport: "Sangster Internacional", country: "Jamaica", major: true },
  { iata: "KIN", city: "Kingston", airport: "Norman Manley", country: "Jamaica" },
  { iata: "NAS", city: "Nasáu", airport: "Lynden Pindling", country: "Bahamas", aliases: ["Nassau"], major: true },
  { iata: "AUA", city: "Aruba", airport: "Reina Beatrix", country: "Aruba", aliases: ["Oranjestad"], major: true },
  { iata: "CUR", city: "Curazao", airport: "Hato Internacional", country: "Curazao", aliases: ["Curaçao", "Willemstad"], major: true },
  { iata: "BON", city: "Bonaire", airport: "Flamingo Internacional", country: "Bonaire" },
  { iata: "SXM", city: "San Martín", airport: "Princesa Juliana", country: "San Martín", aliases: ["Sint Maarten", "Saint Martin"], major: true },
  { iata: "BGI", city: "Bridgetown", airport: "Grantley Adams", country: "Barbados", aliases: ["Barbados"], major: true },
  { iata: "POS", city: "Puerto España", airport: "Piarco Internacional", country: "Trinidad y Tobago", aliases: ["Port of Spain"], major: true },
  { iata: "PTP", city: "Pointe-à-Pitre", airport: "Guadalupe-Maryse Condé", country: "Guadalupe", aliases: ["Guadeloupe"] },
  { iata: "FDF", city: "Fort-de-France", airport: "Martinica-Aimé Césaire", country: "Martinica", aliases: ["Martinique"] },
  { iata: "GCM", city: "Gran Caimán", airport: "Owen Roberts", country: "Islas Caimán", aliases: ["Cayman Islands"] },
  { iata: "PLS", city: "Providenciales", airport: "Providenciales", country: "Islas Turcas y Caicos", aliases: ["Turks and Caicos"] },
  { iata: "UVF", city: "Santa Lucía", airport: "Hewanorra", country: "Santa Lucía", aliases: ["Saint Lucia"] },

  // =========================================================================
  // MÉXICO
  // =========================================================================
  { iata: "MEX", city: "Ciudad de México", airport: "Benito Juárez (AICM)", country: "México", aliases: ["CDMX", "DF", "Mexico City"], major: true },
  { iata: "NLU", city: "Ciudad de México AIFA", airport: "Felipe Ángeles (AIFA)", country: "México", aliases: ["CDMX", "Santa Lucía", "AIFA"] },
  { iata: "CUN", city: "Cancún", airport: "Cancún Internacional", country: "México", aliases: ["Riviera Maya", "Playa del Carmen", "Quintana Roo"], major: true },
  { iata: "GDL", city: "Guadalajara", airport: "Miguel Hidalgo y Costilla", country: "México", aliases: ["Jalisco"], major: true },
  { iata: "MTY", city: "Monterrey", airport: "Mariano Escobedo", country: "México", aliases: ["Nuevo León"], major: true },
  { iata: "TIJ", city: "Tijuana", airport: "Abelardo L. Rodríguez", country: "México", aliases: ["Baja California"], major: true },
  { iata: "SJD", city: "Los Cabos", airport: "San José del Cabo", country: "México", aliases: ["Cabo San Lucas", "Baja California Sur"], major: true },
  { iata: "PVR", city: "Puerto Vallarta", airport: "Gustavo Díaz Ordaz", country: "México", aliases: ["Riviera Nayarit"] },
  { iata: "TQO", city: "Tulum", airport: "Felipe Carrillo Puerto", country: "México", aliases: ["Riviera Maya", "Quintana Roo"] },
  { iata: "MID", city: "Mérida", airport: "Manuel Crescencio Rejón", country: "México", aliases: ["Yucatán"] },
  { iata: "OAX", city: "Oaxaca", airport: "Xoxocotlán", country: "México" },
  { iata: "BJX", city: "León / Guanajuato", airport: "Del Bajío", country: "México", aliases: ["Bajío", "Guanajuato", "San Miguel de Allende"] },
  { iata: "QRO", city: "Querétaro", airport: "Querétaro Intercontinental", country: "México" },
  { iata: "VER", city: "Veracruz", airport: "Heriberto Jara", country: "México" },
  { iata: "PBC", city: "Puebla", airport: "Hermanos Serdán", country: "México" },
  { iata: "CZM", city: "Cozumel", airport: "Cozumel Internacional", country: "México" },
  { iata: "HUX", city: "Huatulco", airport: "Bahías de Huatulco", country: "México" },
  { iata: "MZT", city: "Mazatlán", airport: "Rafael Buelna", country: "México" },
  { iata: "ACA", city: "Acapulco", airport: "Juan N. Álvarez", country: "México" },
  { iata: "ZIH", city: "Ixtapa / Zihuatanejo", airport: "Ixtapa-Zihuatanejo", country: "México" },
  { iata: "HMO", city: "Hermosillo", airport: "Ignacio Pesqueira", country: "México" },
  { iata: "CUU", city: "Chihuahua", airport: "Roberto Fierro", country: "México" },
  { iata: "CJS", city: "Ciudad Juárez", airport: "Abraham González", country: "México" },
  { iata: "TGZ", city: "Tuxtla Gutiérrez", airport: "Ángel Albino Corzo", country: "México", aliases: ["Chiapas", "San Cristóbal de las Casas"] },
  { iata: "VSA", city: "Villahermosa", airport: "Carlos Rovirosa", country: "México", aliases: ["Tabasco"] },
  { iata: "CUL", city: "Culiacán", airport: "Bachigualato", country: "México" },
  { iata: "LAP", city: "La Paz", airport: "Manuel Márquez de León", country: "México", aliases: ["Baja California Sur"] },
  { iata: "MLM", city: "Morelia", airport: "Francisco J. Múgica", country: "México" },
  { iata: "AGU", city: "Aguascalientes", airport: "Jesús Terán Peredo", country: "México" },
  { iata: "SLP", city: "San Luis Potosí", airport: "Ponciano Arriaga", country: "México" },

  // =========================================================================
  // SUDAMÉRICA
  // =========================================================================
  // Colombia
  { iata: "BOG", city: "Bogotá", airport: "El Dorado", country: "Colombia", aliases: ["Bogota"], major: true },
  { iata: "MDE", city: "Medellín", airport: "José María Córdova (Rionegro)", country: "Colombia", aliases: ["Medellin", "Rionegro"], major: true },
  { iata: "CTG", city: "Cartagena de Indias", airport: "Rafael Núñez", country: "Colombia", aliases: ["Cartagena"], major: true },
  { iata: "CLO", city: "Cali", airport: "Alfonso Bonilla Aragón", country: "Colombia", major: true },
  { iata: "BAQ", city: "Barranquilla", airport: "Ernesto Cortissoz", country: "Colombia", major: true },
  { iata: "SMR", city: "Santa Marta", airport: "Simón Bolívar", country: "Colombia", aliases: ["Tayrona"] },
  { iata: "ADZ", city: "San Andrés", airport: "Gustavo Rojas Pinilla", country: "Colombia" },
  { iata: "PEI", city: "Pereira", airport: "Matecaña", country: "Colombia", aliases: ["Eje Cafetero"] },
  { iata: "BGA", city: "Bucaramanga", airport: "Palonegro", country: "Colombia" },
  { iata: "AXM", city: "Armenia", airport: "El Edén", country: "Colombia", aliases: ["Eje Cafetero", "Salento"] },
  { iata: "CUC", city: "Cúcuta", airport: "Camilo Daza", country: "Colombia" },
  { iata: "LET", city: "Leticia", airport: "Alfredo Vásquez Cobo", country: "Colombia", aliases: ["Amazonas"] },

  // Perú
  { iata: "LIM", city: "Lima", airport: "Jorge Chávez", country: "Perú", aliases: ["Peru"], major: true },
  { iata: "CUZ", city: "Cusco", airport: "Alejandro Velasco Astete", country: "Perú", aliases: ["Cuzco", "Machu Picchu"], major: true },
  { iata: "AQP", city: "Arequipa", airport: "Rodríguez Ballón", country: "Perú", major: true },
  { iata: "IQT", city: "Iquitos", airport: "Coronel FAP Francisco Secada", country: "Perú", aliases: ["Amazonas"] },
  { iata: "PIU", city: "Piura", airport: "Capitán FAP Guillermo Concha", country: "Perú" },
  { iata: "TRU", city: "Trujillo", airport: "Carlos Martínez de Pinillos", country: "Perú" },
  { iata: "JUL", city: "Juliaca / Puno", airport: "Inca Manco Cápac", country: "Perú", aliases: ["Titicaca", "Puno"] },

  // Ecuador
  { iata: "UIO", city: "Quito", airport: "Mariscal Sucre", country: "Ecuador", major: true },
  { iata: "GYE", city: "Guayaquil", airport: "José Joaquín de Olmedo", country: "Ecuador", major: true },
  { iata: "GPS", city: "Galápagos Baltra", airport: "Seymour-Baltra", country: "Ecuador", aliases: ["Galápagos", "Santa Cruz"] },
  { iata: "SCY", city: "Galápagos San Cristóbal", airport: "San Cristóbal", country: "Ecuador", aliases: ["Galápagos"] },
  { iata: "CUE", city: "Cuenca", airport: "Mariscal Lamar", country: "Ecuador" },

  // Chile
  { iata: "SCL", city: "Santiago de Chile", airport: "Arturo Merino Benítez", country: "Chile", aliases: ["Santiago"], major: true },
  { iata: "PMC", city: "Puerto Montt", airport: "El Tepual", country: "Chile", aliases: ["Lagos", "Patagonia"], major: true },
  { iata: "PUQ", city: "Punta Arenas", airport: "Carlos Ibáñez del Campo", country: "Chile", aliases: ["Patagonia", "Torres del Paine"], major: true },
  { iata: "CJC", city: "Calama", airport: "El Loa", country: "Chile", aliases: ["Atacama", "San Pedro de Atacama"] },
  { iata: "ANF", city: "Antofagasta", airport: "Andrés Sabella", country: "Chile" },
  { iata: "IQQ", city: "Iquique", airport: "Diego Aracena", country: "Chile" },
  { iata: "CCP", city: "Concepción", airport: "Carriel Sur", country: "Chile" },
  { iata: "ZCO", city: "Temuco", airport: "La Araucanía", country: "Chile" },
  { iata: "IPC", city: "Isla de Pascua", airport: "Mataveri", country: "Chile", aliases: ["Rapa Nui", "Easter Island"] },

  // Argentina
  { iata: "EZE", city: "Buenos Aires Ezeiza", airport: "Ministro Pistarini (Ezeiza)", country: "Argentina", aliases: ["Buenos Aires", "Ezeiza"], major: true },
  { iata: "AEP", city: "Buenos Aires Aeroparque", airport: "Aeroparque Jorge Newbery", country: "Argentina", aliases: ["Buenos Aires", "Aeroparque"], major: true },
  { iata: "COR", city: "Córdoba", airport: "Ingeniero Ambrosio Taravella", country: "Argentina", major: true },
  { iata: "MDZ", city: "Mendoza", airport: "El Plumerillo", country: "Argentina", major: true },
  { iata: "BRC", city: "Bariloche", airport: "San Carlos de Bariloche", country: "Argentina", aliases: ["Patagonia"], major: true },
  { iata: "IGR", city: "Cataratas del Iguazú", airport: "Puerto Iguazú", country: "Argentina", aliases: ["Iguazú", "Iguazu"] },
  { iata: "USH", city: "Ushuaia", airport: "Malvinas Argentinas", country: "Argentina", aliases: ["Tierra del Fuego", "Fin del Mundo", "Patagonia"] },
  { iata: "FTE", city: "El Calafate", airport: "Comandante Armando Tola", country: "Argentina", aliases: ["Perito Moreno", "Patagonia"] },
  { iata: "SLA", city: "Salta", airport: "Martín Miguel de Güemes", country: "Argentina" },
  { iata: "ROS", city: "Rosario", airport: "Islas Malvinas", country: "Argentina" },
  { iata: "TUC", city: "Tucumán", airport: "Teniente Benjamín Matienzo", country: "Argentina" },
  { iata: "NQN", city: "Neuquén", airport: "Presidente Perón", country: "Argentina" },
  { iata: "BUE", city: "Buenos Aires", airport: "Todos los aeropuertos", country: "Argentina" },

  // Brasil
  { iata: "GRU", city: "São Paulo Guarulhos", airport: "Guarulhos Internacional", country: "Brasil", aliases: ["Sao Paulo", "San Pablo", "Brazil"], major: true },
  { iata: "CGH", city: "São Paulo Congonhas", airport: "Congonhas", country: "Brasil", aliases: ["Sao Paulo"] },
  { iata: "VCP", city: "Campinas / Viracopos", airport: "Viracopos", country: "Brasil", aliases: ["Sao Paulo", "Campinas"] },
  { iata: "GIG", city: "Río de Janeiro Galeão", airport: "Galeão-Tom Jobim", country: "Brasil", aliases: ["Rio de Janeiro", "Rio", "Galeao"], major: true },
  { iata: "SDU", city: "Río de Janeiro Santos Dumont", airport: "Santos Dumont", country: "Brasil", aliases: ["Rio de Janeiro", "Rio"] },
  { iata: "BSB", city: "Brasilia", airport: "Presidente Juscelino Kubitschek", country: "Brasil", aliases: ["Brasília"], major: true },
  { iata: "SSA", city: "Salvador de Bahía", airport: "Deputado Luís Eduardo Magalhães", country: "Brasil", aliases: ["Bahía", "Salvador"], major: true },
  { iata: "REC", city: "Recife", airport: "Guararapes-Gilberto Freyre", country: "Brasil", major: true },
  { iata: "FOR", city: "Fortaleza", airport: "Pinto Martins", country: "Brasil", major: true },
  { iata: "CNF", city: "Belo Horizonte", airport: "Confins-Tancredo Neves", country: "Brasil" },
  { iata: "POA", city: "Porto Alegre", airport: "Salgado Filho", country: "Brasil" },
  { iata: "CWB", city: "Curitiba", airport: "Afonso Pena", country: "Brasil" },
  { iata: "FLN", city: "Florianópolis", airport: "Hercílio Luz", country: "Brasil", aliases: ["Santa Catarina"] },
  { iata: "MAO", city: "Manaus", airport: "Eduardo Gomes", country: "Brasil", aliases: ["Amazonas"] },
  { iata: "BEL", city: "Belém", airport: "Val-de-Cans", country: "Brasil" },
  { iata: "IGU", city: "Foz do Iguaçu", airport: "Cataratas", country: "Brasil", aliases: ["Iguazú"] },
  { iata: "NAT", city: "Natal", airport: "São Gonçalo do Amarante", country: "Brasil" },
  { iata: "MCZ", city: "Maceió", airport: "Zumbi dos Palmares", country: "Brasil" },
  { iata: "VIX", city: "Vitória", airport: "Eurico de Aguiar Salles", country: "Brasil" },
  { iata: "GYN", city: "Goiânia", airport: "Santa Genoveva", country: "Brasil" },
  { iata: "SAO", city: "São Paulo", airport: "Todos los aeropuertos", country: "Brasil", aliases: ["Sao Paulo"] },
  { iata: "RIO", city: "Río de Janeiro", airport: "Todos los aeropuertos", country: "Brasil", aliases: ["Rio de Janeiro"] },

  // Uruguay, Paraguay, Bolivia, Venezuela
  { iata: "MVD", city: "Montevideo", airport: "Carrasco Internacional", country: "Uruguay", major: true },
  { iata: "PDP", city: "Punta del Este", airport: "Cap. de Corbeta Carlos A. Curbelo", country: "Uruguay" },
  { iata: "ASU", city: "Asunción", airport: "Silvio Pettirossi", country: "Paraguay", major: true },
  { iata: "VVI", city: "Santa Cruz de la Sierra", airport: "Viru Viru", country: "Bolivia", aliases: ["Santa Cruz", "Viru Viru"], major: true },
  { iata: "LPB", city: "La Paz", airport: "El Alto Internacional", country: "Bolivia", major: true },
  { iata: "CBB", city: "Cochabamba", airport: "Jorge Wilstermann", country: "Bolivia" },
  { iata: "CCS", city: "Caracas", airport: "Simón Bolívar-Maiquetía", country: "Venezuela", aliases: ["Maiquetía"], major: true },
  { iata: "MAR", city: "Maracaibo", airport: "La Chinita", country: "Venezuela" },
  { iata: "VLN", city: "Valencia", airport: "Arturo Michelena", country: "Venezuela" },
  { iata: "PMV", city: "Isla Margarita", airport: "Santiago Mariño", country: "Venezuela", aliases: ["Porlamar"] },

  // =========================================================================
  // ESTADOS UNIDOS Y CANADÁ
  // =========================================================================
  { iata: "JFK", city: "Nueva York JFK", airport: "John F. Kennedy", country: "Estados Unidos", aliases: ["Nueva York", "New York", "EEUU", "USA", "Manhattan"], major: true },
  { iata: "EWR", city: "Nueva York Newark", airport: "Newark Liberty", country: "Estados Unidos", aliases: ["Nueva York", "New York", "Newark", "New Jersey", "EEUU", "USA"], major: true },
  { iata: "LGA", city: "Nueva York LaGuardia", airport: "LaGuardia", country: "Estados Unidos", aliases: ["Nueva York", "New York", "EEUU", "USA"] },
  { iata: "LAX", city: "Los Ángeles", airport: "Los Ángeles Internacional", country: "Estados Unidos", aliases: ["Los Angeles", "California", "EEUU", "USA"], major: true },
  { iata: "MIA", city: "Miami", airport: "Miami Internacional", country: "Estados Unidos", aliases: ["Florida", "EEUU", "USA"], major: true },
  { iata: "ORD", city: "Chicago O'Hare", airport: "Chicago-O'Hare", country: "Estados Unidos", aliases: ["Chicago", "Illinois", "EEUU", "USA"], major: true },
  { iata: "MDW", city: "Chicago Midway", airport: "Chicago-Midway", country: "Estados Unidos", aliases: ["Chicago"] },
  { iata: "SFO", city: "San Francisco", airport: "San Francisco Internacional", country: "Estados Unidos", aliases: ["California", "Silicon Valley", "EEUU", "USA"], major: true },
  { iata: "ATL", city: "Atlanta", airport: "Hartsfield-Jackson Atlanta", country: "Estados Unidos", aliases: ["Georgia", "EEUU", "USA"], major: true },
  { iata: "DFW", city: "Dallas / Fort Worth", airport: "Dallas/Fort Worth", country: "Estados Unidos", aliases: ["Dallas", "Texas", "EEUU", "USA"], major: true },
  { iata: "BOS", city: "Boston", airport: "Boston-Logan", country: "Estados Unidos", aliases: ["Massachusetts", "EEUU", "USA"], major: true },
  { iata: "IAD", city: "Washington Dulles", airport: "Washington-Dulles", country: "Estados Unidos", aliases: ["Washington", "DC", "EEUU", "USA"] },
  { iata: "DCA", city: "Washington Reagan", airport: "Ronald Reagan National", country: "Estados Unidos", aliases: ["Washington", "DC"] },
  { iata: "BWI", city: "Baltimore / Washington", airport: "Baltimore/Washington", country: "Estados Unidos", aliases: ["Washington", "Baltimore"] },
  { iata: "MCO", city: "Orlando", airport: "Orlando Internacional", country: "Estados Unidos", aliases: ["Disney", "Florida", "EEUU", "USA"] },
  { iata: "FLL", city: "Fort Lauderdale", airport: "Fort Lauderdale-Hollywood", country: "Estados Unidos", aliases: ["Miami", "Florida"] },
  { iata: "TPA", city: "Tampa", airport: "Tampa Internacional", country: "Estados Unidos", aliases: ["Florida"] },
  { iata: "LAS", city: "Las Vegas", airport: "Harry Reid Internacional", country: "Estados Unidos", aliases: ["Nevada", "EEUU", "USA"] },
  { iata: "DEN", city: "Denver", airport: "Denver Internacional", country: "Estados Unidos", aliases: ["Colorado"] },
  { iata: "SEA", city: "Seattle", airport: "Seattle-Tacoma", country: "Estados Unidos", aliases: ["Washington"] },
  { iata: "IAH", city: "Houston", airport: "George Bush Intercontinental", country: "Estados Unidos", aliases: ["Texas"] },
  { iata: "HOU", city: "Houston Hobby", airport: "William P. Hobby", country: "Estados Unidos", aliases: ["Houston", "Texas"] },
  { iata: "AUS", city: "Austin", airport: "Austin-Bergstrom", country: "Estados Unidos", aliases: ["Texas"] },
  { iata: "PHX", city: "Phoenix", airport: "Phoenix Sky Harbor", country: "Estados Unidos", aliases: ["Arizona"] },
  { iata: "PHL", city: "Filadelfia", airport: "Filadelfia Internacional", country: "Estados Unidos", aliases: ["Philadelphia"] },
  { iata: "CLT", city: "Charlotte", airport: "Charlotte Douglas", country: "Estados Unidos" },
  { iata: "DTW", city: "Detroit", airport: "Detroit Metropolitan", country: "Estados Unidos" },
  { iata: "MSP", city: "Mineápolis", airport: "Minneapolis-Saint Paul", country: "Estados Unidos", aliases: ["Minneapolis"] },
  { iata: "SLC", city: "Salt Lake City", airport: "Salt Lake City", country: "Estados Unidos", aliases: ["Utah"] },
  { iata: "SAN", city: "San Diego", airport: "San Diego Internacional", country: "Estados Unidos", aliases: ["California"] },
  { iata: "PDX", city: "Portland", airport: "Portland Internacional", country: "Estados Unidos", aliases: ["Oregón"] },
  { iata: "BNA", city: "Nashville", airport: "Nashville Internacional", country: "Estados Unidos", aliases: ["Tennessee"] },
  { iata: "MSY", city: "Nueva Orleans", airport: "Louis Armstrong", country: "Estados Unidos", aliases: ["New Orleans", "Luisiana"] },
  { iata: "RDU", city: "Raleigh / Durham", airport: "Raleigh-Durham", country: "Estados Unidos" },
  { iata: "STL", city: "San Luis", airport: "St. Louis Lambert", country: "Estados Unidos", aliases: ["St Louis"] },
  { iata: "MCI", city: "Kansas City", airport: "Kansas City", country: "Estados Unidos" },
  { iata: "PIT", city: "Pittsburgh", airport: "Pittsburgh", country: "Estados Unidos" },
  { iata: "CLE", city: "Cleveland", airport: "Cleveland Hopkins", country: "Estados Unidos" },
  { iata: "IND", city: "Indianápolis", airport: "Indianapolis", country: "Estados Unidos" },
  { iata: "CMH", city: "Columbus", airport: "John Glenn Columbus", country: "Estados Unidos" },
  { iata: "CVG", city: "Cincinnati", airport: "Cincinnati/Northern Kentucky", country: "Estados Unidos" },
  { iata: "SAT", city: "San Antonio", airport: "San Antonio", country: "Estados Unidos", aliases: ["Texas"] },
  { iata: "DAL", city: "Dallas Love Field", airport: "Dallas Love Field", country: "Estados Unidos", aliases: ["Dallas"] },
  { iata: "OAK", city: "Oakland", airport: "Oakland Internacional", country: "Estados Unidos", aliases: ["San Francisco"] },
  { iata: "SJC", city: "San José (California)", airport: "San José Mineta", country: "Estados Unidos", aliases: ["Silicon Valley"] },
  { iata: "SMF", city: "Sacramento", airport: "Sacramento", country: "Estados Unidos" },
  { iata: "SNA", city: "Condado de Orange", airport: "John Wayne-Santa Ana", country: "Estados Unidos", aliases: ["Orange County", "Anaheim", "Los Ángeles"] },
  { iata: "HNL", city: "Honolulú", airport: "Daniel K. Inouye", country: "Estados Unidos", aliases: ["Honolulu", "Hawái", "Hawaii", "Oahu"] },
  { iata: "OGG", city: "Maui", airport: "Kahului", country: "Estados Unidos", aliases: ["Hawái", "Hawaii"] },
  { iata: "KOA", city: "Kona", airport: "Ellison Onizuka Kona", country: "Estados Unidos", aliases: ["Hawái", "Hawaii", "Big Island"] },
  { iata: "ANC", city: "Anchorage", airport: "Ted Stevens Anchorage", country: "Estados Unidos", aliases: ["Alaska"] },
  { iata: "RSW", city: "Fort Myers", airport: "Southwest Florida", country: "Estados Unidos" },
  { iata: "JAX", city: "Jacksonville", airport: "Jacksonville", country: "Estados Unidos" },
  { iata: "CHS", city: "Charleston", airport: "Charleston", country: "Estados Unidos" },
  { iata: "BUF", city: "Búfalo", airport: "Buffalo Niagara", country: "Estados Unidos", aliases: ["Buffalo", "Niágara"] },
  { iata: "NYC", city: "Nueva York", airport: "Todos los aeropuertos", country: "Estados Unidos", aliases: ["New York", "EEUU", "USA"] },
  { iata: "WAS", city: "Washington", airport: "Todos los aeropuertos", country: "Estados Unidos", aliases: ["Washington DC"] },
  { iata: "CHI", city: "Chicago", airport: "Todos los aeropuertos", country: "Estados Unidos" },

  // Canadá
  { iata: "YYZ", city: "Toronto", airport: "Toronto Pearson", country: "Canadá", aliases: ["Canada", "Ontario"], major: true },
  { iata: "YUL", city: "Montreal", airport: "Montréal-Trudeau", country: "Canadá", aliases: ["Montréal", "Quebec", "Canada"], major: true },
  { iata: "YVR", city: "Vancouver", airport: "Vancouver Internacional", country: "Canadá", aliases: ["Columbia Británica", "Canada"], major: true },
  { iata: "YYC", city: "Calgary", airport: "Calgary Internacional", country: "Canadá", aliases: ["Alberta", "Banff"], major: true },
  { iata: "YOW", city: "Ottawa", airport: "Ottawa Macdonald-Cartier", country: "Canadá", major: true },
  { iata: "YEG", city: "Edmonton", airport: "Edmonton Internacional", country: "Canadá" },
  { iata: "YHZ", city: "Halifax", airport: "Halifax Stanfield", country: "Canadá", aliases: ["Nueva Escocia"] },
  { iata: "YQB", city: "Quebec", airport: "Québec City Jean Lesage", country: "Canadá", aliases: ["Québec"] },
  { iata: "YWG", city: "Winnipeg", airport: "Winnipeg James Armstrong", country: "Canadá" },
  { iata: "YTZ", city: "Toronto Billy Bishop", airport: "Billy Bishop Toronto City", country: "Canadá", aliases: ["Toronto"] },
  { iata: "YYJ", city: "Victoria", airport: "Victoria Internacional", country: "Canadá" },
  { iata: "YYT", city: "San Juan de Terranova", airport: "St. John's", country: "Canadá", aliases: ["St Johns", "Newfoundland"] },

  // =========================================================================
  // ASIA (China, Japón, Corea, Sudeste Asiático, Sur de Asia, Asia Central)
  // =========================================================================
  // China, Hong Kong, Macao, Taiwán
  { iata: "PEK", city: "Pekín", airport: "Pekín-Capital", country: "China", aliases: ["Beijing", "Pekin", "Capital"], major: true },
  { iata: "PKX", city: "Pekín Daxing", airport: "Pekín-Daxing Internacional", country: "China", aliases: ["Beijing", "Pekin", "Daxing"], major: true },
  { iata: "PVG", city: "Shanghái", airport: "Shanghái-Pudong", country: "China", aliases: ["Shanghai", "Pudong"], major: true },
  { iata: "SHA", city: "Shanghái Hongqiao", airport: "Shanghái-Hongqiao", country: "China", aliases: ["Shanghai", "Hongqiao"] },
  { iata: "CAN", city: "Cantón", airport: "Guangzhou-Baiyun", country: "China", aliases: ["Guangzhou", "Canton"], major: true },
  { iata: "SZX", city: "Shenzhen", airport: "Shenzhen-Bao'an", country: "China", major: true },
  { iata: "TFU", city: "Chengdu Tianfu", airport: "Chengdu-Tianfu", country: "China", aliases: ["Chengdu"], major: true },
  { iata: "CTU", city: "Chengdu Shuangliu", airport: "Chengdu-Shuangliu", country: "China", aliases: ["Chengdu"] },
  { iata: "CKG", city: "Chongqing", airport: "Chongqing-Jiangbei", country: "China" },
  { iata: "XIY", city: "Xi'an", airport: "Xi'an-Xianyang", country: "China", aliases: ["Xian", "Guerreros de Terracota"] },
  { iata: "HGH", city: "Hangzhou", airport: "Hangzhou-Xiaoshan", country: "China" },
  { iata: "NKG", city: "Nankín", airport: "Nanjing-Lukou", country: "China", aliases: ["Nanjing"] },
  { iata: "WUH", city: "Wuhan", airport: "Wuhan-Tianhe", country: "China" },
  { iata: "KMG", city: "Kunming", airport: "Kunming-Changshui", country: "China", aliases: ["Yunnan"] },
  { iata: "XMN", city: "Xiamen", airport: "Xiamen-Gaoqi", country: "China" },
  { iata: "TAO", city: "Qingdao", airport: "Qingdao-Jiaodong", country: "China" },
  { iata: "CSX", city: "Changsha", airport: "Changsha-Huanghua", country: "China" },
  { iata: "TSN", city: "Tianjin", airport: "Tianjin-Binhai", country: "China" },
  { iata: "DLC", city: "Dalian", airport: "Dalian-Zhoushuizi", country: "China" },
  { iata: "SYX", city: "Sanya", airport: "Sanya-Phoenix", country: "China", aliases: ["Hainan"] },
  { iata: "HKG", city: "Hong Kong", airport: "Hong Kong Internacional", country: "Hong Kong", aliases: ["China", "Chek Lap Kok"], major: true },
  { iata: "MFM", city: "Macao", airport: "Macao Internacional", country: "Macao", aliases: ["Macau", "China"] },
  { iata: "TPE", city: "Taipéi", airport: "Taiwán Taoyuan", country: "Taiwán", aliases: ["Taipei", "Taiwan", "Taoyuan"], major: true },
  { iata: "KHH", city: "Kaohsiung", airport: "Kaohsiung", country: "Taiwán", aliases: ["Taiwan"] },

  // Japón
  { iata: "HND", city: "Tokio Haneda", airport: "Tokio-Haneda", country: "Japón", aliases: ["Tokio", "Tokyo", "Haneda", "Japan"], major: true },
  { iata: "NRT", city: "Tokio Narita", airport: "Tokio-Narita", country: "Japón", aliases: ["Tokio", "Tokyo", "Narita", "Japan"], major: true },
  { iata: "KIX", city: "Osaka Kansai", airport: "Kansai Internacional", country: "Japón", aliases: ["Osaka", "Kioto", "Kyoto", "Kansai", "Japan"], major: true },
  { iata: "ITM", city: "Osaka Itami", airport: "Osaka-Itami", country: "Japón", aliases: ["Osaka", "Kioto"] },
  { iata: "NGO", city: "Nagoya", airport: "Chubu Centrair", country: "Japón", aliases: ["Japan"] },
  { iata: "FUK", city: "Fukuoka", airport: "Fukuoka", country: "Japón", aliases: ["Kyushu"], major: true },
  { iata: "CTS", city: "Sapporo", airport: "Nuevo Chitose", country: "Japón", aliases: ["Hokkaido"], major: true },
  { iata: "OKA", city: "Okinawa", airport: "Naha", country: "Japón", aliases: ["Naha"] },
  { iata: "HIJ", city: "Hiroshima", airport: "Hiroshima", country: "Japón" },
  { iata: "TYO", city: "Tokio", airport: "Todos los aeropuertos", country: "Japón", aliases: ["Tokyo", "Japan"] },
  { iata: "OSA", city: "Osaka", airport: "Todos los aeropuertos", country: "Japón", aliases: ["Kioto", "Kyoto"] },

  // Corea del Sur
  { iata: "ICN", city: "Seúl Incheon", airport: "Seúl-Incheon", country: "Corea del Sur", aliases: ["Seul", "Seoul", "Incheon", "South Korea", "Corea"], major: true },
  { iata: "GMP", city: "Seúl Gimpo", airport: "Seúl-Gimpo", country: "Corea del Sur", aliases: ["Seul", "Seoul", "Gimpo"] },
  { iata: "PUS", city: "Busan", airport: "Gimhae Internacional", country: "Corea del Sur", major: true },
  { iata: "CJU", city: "Jeju", airport: "Jeju Internacional", country: "Corea del Sur" },
  { iata: "SEL", city: "Seúl", airport: "Todos los aeropuertos", country: "Corea del Sur", aliases: ["Seoul"] },

  // Sudeste Asiático
  { iata: "SIN", city: "Singapur", airport: "Singapur-Changi", country: "Singapur", aliases: ["Singapore", "Changi"], major: true },
  { iata: "BKK", city: "Bangkok", airport: "Suvarnabhumi", country: "Tailandia", aliases: ["Thailand"], major: true },
  { iata: "DMK", city: "Bangkok Don Mueang", airport: "Don Mueang", country: "Tailandia", aliases: ["Bangkok"] },
  { iata: "HKT", city: "Phuket", airport: "Phuket Internacional", country: "Tailandia", major: true },
  { iata: "CNX", city: "Chiang Mai", airport: "Chiang Mai", country: "Tailandia", major: true },
  { iata: "USM", city: "Koh Samui", airport: "Samui", country: "Tailandia", aliases: ["Samui"] },
  { iata: "KBV", city: "Krabi", airport: "Krabi", country: "Tailandia" },
  { iata: "KUL", city: "Kuala Lumpur", airport: "Kuala Lumpur Internacional", country: "Malasia", aliases: ["Malaysia", "KLIA"], major: true },
  { iata: "PEN", city: "Penang", airport: "Penang", country: "Malasia" },
  { iata: "LGK", city: "Langkawi", airport: "Langkawi", country: "Malasia" },
  { iata: "BKI", city: "Kota Kinabalu", airport: "Kota Kinabalu", country: "Malasia", aliases: ["Borneo"] },
  { iata: "DPS", city: "Bali", airport: "Ngurah Rai-Denpasar", country: "Indonesia", aliases: ["Denpasar", "Ubud"], major: true },
  { iata: "CGK", city: "Yakarta", airport: "Soekarno-Hatta", country: "Indonesia", aliases: ["Jakarta"], major: true },
  { iata: "SUB", city: "Surabaya", airport: "Juanda", country: "Indonesia" },
  { iata: "YIA", city: "Yogyakarta", airport: "Yogyakarta Internacional", country: "Indonesia", aliases: ["Java"] },
  { iata: "SGN", city: "Ciudad Ho Chi Minh", airport: "Tan Son Nhat", country: "Vietnam", aliases: ["Saigón", "Saigon", "Ho Chi Minh"], major: true },
  { iata: "HAN", city: "Hanói", airport: "Noi Bai", country: "Vietnam", aliases: ["Hanoi", "Ha Long"], major: true },
  { iata: "DAD", city: "Da Nang", airport: "Da Nang", country: "Vietnam", aliases: ["Hoi An"], major: true },
  { iata: "PQC", city: "Phu Quoc", airport: "Phu Quoc", country: "Vietnam" },
  { iata: "MNL", city: "Manila", airport: "Ninoy Aquino", country: "Filipinas", aliases: ["Philippines"], major: true },
  { iata: "CEB", city: "Cebú", airport: "Mactán-Cebú", country: "Filipinas", aliases: ["Cebu"], major: true },
  { iata: "CRK", city: "Clark", airport: "Clark Internacional", country: "Filipinas", aliases: ["Manila"] },
  { iata: "PNH", city: "Nom Pen", airport: "Phnom Penh", country: "Camboya", aliases: ["Phnom Penh", "Cambodia"], major: true },
  { iata: "SAI", city: "Siem Reap", airport: "Siem Reap-Angkor", country: "Camboya", aliases: ["Angkor Wat", "REP"], major: true },
  { iata: "VTE", city: "Vientián", airport: "Wattay", country: "Laos", aliases: ["Vientiane"], major: true },
  { iata: "LPQ", city: "Luang Prabang", airport: "Luang Prabang", country: "Laos" },

  // Sur de Asia y Asia Central
  { iata: "DEL", city: "Nueva Delhi", airport: "Indira Gandhi", country: "India", aliases: ["Delhi", "New Delhi"], major: true },
  { iata: "BOM", city: "Bombay", airport: "Chhatrapati Shivaji Maharaj (Mumbai)", country: "India", aliases: ["Mumbai"], major: true },
  { iata: "BLR", city: "Bangalore", airport: "Kempegowda", country: "India", aliases: ["Bengaluru"], major: true },
  { iata: "MAA", city: "Chennai", airport: "Chennai Internacional", country: "India", aliases: ["Madrás"] },
  { iata: "HYD", city: "Hyderabad", airport: "Rajiv Gandhi", country: "India" },
  { iata: "CCU", city: "Calcuta", airport: "Netaji Subhas Chandra Bose", country: "India", aliases: ["Kolkata"] },
  { iata: "COK", city: "Kochi", airport: "Cochin Internacional", country: "India", aliases: ["Kerala", "Cochín"] },
  { iata: "GOI", city: "Goa", airport: "Dabolim", country: "India" },
  { iata: "JAI", city: "Jaipur", airport: "Jaipur", country: "India", aliases: ["Rajastán"] },
  { iata: "AMD", city: "Ahmedabad", airport: "Sardar Vallabhbhai Patel", country: "India" },
  { iata: "MLE", city: "Malé", airport: "Velana Internacional", country: "Maldivas", aliases: ["Maldives", "Male"], major: true },
  { iata: "CMB", city: "Colombo", airport: "Bandaranaike", country: "Sri Lanka", major: true },
  { iata: "KTM", city: "Katmandú", airport: "Tribhuvan", country: "Nepal", aliases: ["Kathmandu", "Everest"], major: true },
  { iata: "DAC", city: "Daca", airport: "Hazrat Shahjalal", country: "Bangladés", aliases: ["Dhaka", "Bangladesh"], major: true },
  { iata: "ISB", city: "Islamabad", airport: "Islamabad Internacional", country: "Pakistán", aliases: ["Pakistan"], major: true },
  { iata: "KHI", city: "Karachi", airport: "Jinnah Internacional", country: "Pakistán" },
  { iata: "LHE", city: "Lahore", airport: "Allama Iqbal", country: "Pakistán" },
  { iata: "ALA", city: "Almatý", airport: "Almatý Internacional", country: "Kazajistán", aliases: ["Almaty", "Kazakhstan"], major: true },
  { iata: "NQZ", city: "Astaná", airport: "Nursultán Nazarbáyev", country: "Kazajistán", aliases: ["Astana"] },
  { iata: "TAS", city: "Taskent", airport: "Islam Karimov", country: "Uzbekistán", aliases: ["Tashkent", "Uzbekistan"], major: true },
  { iata: "SKD", city: "Samarcanda", airport: "Samarcanda", country: "Uzbekistán", aliases: ["Samarkand"] },

  // =========================================================================
  // ORIENTE MEDIO
  // =========================================================================
  { iata: "DXB", city: "Dubái", airport: "Dubái Internacional", country: "Emiratos Árabes Unidos", aliases: ["Dubai", "EAU", "UAE"], major: true },
  { iata: "AUH", city: "Abu Dabi", airport: "Zayed Internacional", country: "Emiratos Árabes Unidos", aliases: ["Abu Dhabi", "EAU", "UAE"], major: true },
  { iata: "SHJ", city: "Sharjah", airport: "Sharjah Internacional", country: "Emiratos Árabes Unidos", aliases: ["Dubái", "EAU"] },
  { iata: "DWC", city: "Dubái Al Maktoum", airport: "Al Maktoum Internacional", country: "Emiratos Árabes Unidos", aliases: ["Dubai"] },
  { iata: "DOH", city: "Doha", airport: "Hamad Internacional", country: "Catar", aliases: ["Qatar"], major: true },
  { iata: "RUH", city: "Riad", airport: "Rey Khalid", country: "Arabia Saudí", aliases: ["Riyadh", "Arabia Saudita", "Saudi Arabia"], major: true },
  { iata: "JED", city: "Yeda", airport: "Rey Abdulaziz", country: "Arabia Saudí", aliases: ["Jeddah", "Arabia Saudita", "Saudi Arabia", "La Meca"], major: true },
  { iata: "DMM", city: "Dammam", airport: "Rey Fahd", country: "Arabia Saudí", aliases: ["Arabia Saudita"] },
  { iata: "MED", city: "Medina", airport: "Príncipe Mohammad Bin Abdulaziz", country: "Arabia Saudí", aliases: ["Arabia Saudita"] },
  { iata: "ULH", city: "Al-Ula", airport: "Al-Ula Internacional", country: "Arabia Saudí", aliases: ["AlUla", "Arabia Saudita"] },
  { iata: "MCT", city: "Mascate", airport: "Mascate Internacional", country: "Omán", aliases: ["Muscat", "Oman"], major: true },
  { iata: "SLL", city: "Salalah", airport: "Salalah", country: "Omán", aliases: ["Oman"] },
  { iata: "BAH", city: "Manama", airport: "Baréin Internacional", country: "Baréin", aliases: ["Bahrain"], major: true },
  { iata: "KWI", city: "Kuwait", airport: "Kuwait Internacional", country: "Kuwait", major: true },
  { iata: "AMM", city: "Amán", airport: "Reina Alia", country: "Jordania", aliases: ["Amman", "Jordan", "Petra"], major: true },
  { iata: "AQJ", city: "Áqaba", airport: "Rey Husein", country: "Jordania", aliases: ["Aqaba", "Wadi Rum", "Petra"] },
  { iata: "TLV", city: "Tel Aviv", airport: "Ben Gurión", country: "Israel", aliases: ["Jerusalén"], major: true },
  { iata: "BEY", city: "Beirut", airport: "Rafic Hariri", country: "Líbano", aliases: ["Lebanon"], major: true },

  // =========================================================================
  // ÁFRICA
  // =========================================================================
  // Marruecos
  { iata: "CMN", city: "Casablanca", airport: "Mohammed V", country: "Marruecos", aliases: ["Morocco"], major: true },
  { iata: "RAK", city: "Marrakech", airport: "Menara", country: "Marruecos", aliases: ["Morocco"], major: true },
  { iata: "TNG", city: "Tánger", airport: "Ibn Battuta", country: "Marruecos", aliases: ["Tangier", "Morocco"], major: true },
  { iata: "AGA", city: "Agadir", airport: "Al Massira", country: "Marruecos", major: true },
  { iata: "FEZ", city: "Fez", airport: "Fez-Saïss", country: "Marruecos", aliases: ["Fes"], major: true },
  { iata: "RBA", city: "Rabat", airport: "Rabat-Salé", country: "Marruecos" },
  { iata: "NDR", city: "Nador", airport: "Nador-Al Aroui", country: "Marruecos" },
  { iata: "OUD", city: "Uchda", airport: "Oujda-Angads", country: "Marruecos", aliases: ["Oujda"] },
  { iata: "TTU", city: "Tetuán", airport: "Sania Ramel", country: "Marruecos", aliases: ["Tetouan"] },
  { iata: "ESU", city: "Esauira", airport: "Essaouira-Mogador", country: "Marruecos", aliases: ["Essaouira"] },
  { iata: "OZZ", city: "Uarzazat", airport: "Ouarzazate", country: "Marruecos", aliases: ["Ouarzazate"] },

  // Egipto, Túnez, Argelia
  { iata: "CAI", city: "El Cairo", airport: "El Cairo Internacional", country: "Egipto", aliases: ["Cairo", "Egypt"], major: true },
  { iata: "HRG", city: "Hurghada", airport: "Hurghada", country: "Egipto", aliases: ["Mar Rojo"], major: true },
  { iata: "SSH", city: "Sharm el-Sheij", airport: "Sharm el-Sheikh", country: "Egipto", aliases: ["Mar Rojo", "Sinaí"], major: true },
  { iata: "LXR", city: "Lúxor", airport: "Lúxor Internacional", country: "Egipto", aliases: ["Luxor"] },
  { iata: "ASW", city: "Asuán", airport: "Asuán", country: "Egipto", aliases: ["Aswan"] },
  { iata: "TUN", city: "Túnez", airport: "Túnez-Cartago", country: "Túnez", aliases: ["Tunis", "Tunisia"], major: true },
  { iata: "DJE", city: "Yerba", airport: "Djerba-Zarzis", country: "Túnez", aliases: ["Djerba"] },
  { iata: "MIR", city: "Monastir", airport: "Monastir-Habib Bourguiba", country: "Túnez" },
  { iata: "ALG", city: "Argel", airport: "Houari Boumediene", country: "Argelia", aliases: ["Algiers", "Algeria"], major: true },
  { iata: "ORN", city: "Orán", airport: "Orán-Es Sénia", country: "Argelia", aliases: ["Oran"] },

  // África Subsahariana e Islas
  { iata: "SID", city: "Isla de Sal", airport: "Amílcar Cabral", country: "Cabo Verde", aliases: ["Sal", "Cape Verde"], major: true },
  { iata: "BVC", city: "Boa Vista", airport: "Aristides Pereira", country: "Cabo Verde" },
  { iata: "RAI", city: "Praia", airport: "Nelson Mandela", country: "Cabo Verde" },
  { iata: "DSS", city: "Dakar", airport: "Blaise Diagne", country: "Senegal", major: true },
  { iata: "ACC", city: "Acra", airport: "Kotoka Internacional", country: "Ghana", aliases: ["Accra"], major: true },
  { iata: "LOS", city: "Lagos", airport: "Murtala Muhammed", country: "Nigeria", major: true },
  { iata: "ABJ", city: "Abiyán", airport: "Félix-Houphouët-Boigny", country: "Costa de Marfil", aliases: ["Abidjan"], major: true },
  { iata: "ADD", city: "Adís Abeba", airport: "Bole Internacional", country: "Etiopía", aliases: ["Addis Ababa", "Ethiopia"], major: true },
  { iata: "NBO", city: "Nairobi", airport: "Jomo Kenyatta", country: "Kenia", aliases: ["Kenya"], major: true },
  { iata: "MBA", city: "Mombasa", airport: "Moi Internacional", country: "Kenia" },
  { iata: "ZNZ", city: "Zanzíbar", airport: "Abeid Amani Karume", country: "Tanzania", aliases: ["Zanzibar"], major: true },
  { iata: "DAR", city: "Dar es-Salam", airport: "Julius Nyerere", country: "Tanzania", major: true },
  { iata: "JRO", city: "Kilimanjaro", airport: "Kilimanjaro Internacional", country: "Tanzania", aliases: ["Arusha", "Serengeti"] },
  { iata: "EBB", city: "Entebbe", airport: "Entebbe Internacional", country: "Uganda", aliases: ["Kampala"], major: true },
  { iata: "KGL", city: "Kigali", airport: "Kigali Internacional", country: "Ruanda", aliases: ["Rwanda"], major: true },
  { iata: "JNB", city: "Johannesburgo", airport: "O. R. Tambo", country: "Sudáfrica", aliases: ["Johannesburg", "South Africa"], major: true },
  { iata: "CPT", city: "Ciudad del Cabo", airport: "Ciudad del Cabo Internacional", country: "Sudáfrica", aliases: ["Cape Town", "South Africa"], major: true },
  { iata: "DUR", city: "Durban", airport: "King Shaka", country: "Sudáfrica" },
  { iata: "WDH", city: "Windhoek", airport: "Hosea Kutako", country: "Namibia", major: true },
  { iata: "MRU", city: "Mauricio", airport: "Sir Seewoosagur Ramgoolam", country: "Mauricio", aliases: ["Mauritius", "Port Louis"], major: true },
  { iata: "SEZ", city: "Seychelles", airport: "Seychelles Internacional-Mahé", country: "Seychelles", aliases: ["Mahé", "Victoria"], major: true },
  { iata: "TNR", city: "Antananarivo", airport: "Ivato", country: "Madagascar", major: true },

  // =========================================================================
  // OCEANÍA
  // =========================================================================
  { iata: "SYD", city: "Sídney", airport: "Sídney-Kingsford Smith", country: "Australia", aliases: ["Sydney"], major: true },
  { iata: "MEL", city: "Melbourne", airport: "Melbourne-Tullamarine", country: "Australia", major: true },
  { iata: "BNE", city: "Brisbane", airport: "Brisbane", country: "Australia", major: true },
  { iata: "PER", city: "Perth", airport: "Perth", country: "Australia", major: true },
  { iata: "ADL", city: "Adelaida", airport: "Adelaide", country: "Australia", aliases: ["Adelaide"] },
  { iata: "CNS", city: "Cairns", airport: "Cairns", country: "Australia", aliases: ["Gran Barrera de Coral"] },
  { iata: "OOL", city: "Gold Coast", airport: "Gold Coast", country: "Australia" },
  { iata: "AKL", city: "Auckland", airport: "Auckland Internacional", country: "Nueva Zelanda", aliases: ["New Zealand"], major: true },
  { iata: "CHC", city: "Christchurch", airport: "Christchurch", country: "Nueva Zelanda", major: true },
  { iata: "WLG", city: "Wellington", airport: "Wellington", country: "Nueva Zelanda" },
  { iata: "ZQN", city: "Queenstown", airport: "Queenstown", country: "Nueva Zelanda" },
  { iata: "NAN", city: "Nadi", airport: "Nadi Internacional", country: "Fiyi", aliases: ["Fiji"], major: true },
  { iata: "PPT", city: "Tahití", airport: "Faa'a-Papeete", country: "Polinesia Francesa", aliases: ["Tahiti", "Papeete", "Bora Bora"], major: true },
];

/** Normaliza texto eliminando tildes/diacríticos y pasando a minúsculas */
export function normalizeAirportText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

interface IndexedAirport {
  airport: Airport;
  iataLower: string;
  cityNorm: string;
  airportNorm: string;
  countryNorm: string;
  aliasesNorm: string[];
  searchable: string;
}

const INDEXED_AIRPORTS: IndexedAirport[] = AIRPORTS.map((airport) => {
  const iataLower = airport.iata.toLowerCase();
  const cityNorm = normalizeAirportText(airport.city);
  const airportNorm = normalizeAirportText(airport.airport);
  const countryNorm = normalizeAirportText(airport.country);
  const aliasesNorm = (airport.aliases ?? []).map(normalizeAirportText);
  return {
    airport,
    iataLower,
    cityNorm,
    airportNorm,
    countryNorm,
    aliasesNorm,
    searchable: [iataLower, cityNorm, airportNorm, countryNorm, ...aliasesNorm].join(" "),
  };
});

/** Mapa O(1) por código IATA en mayúsculas */
export const AIRPORT_BY_IATA: ReadonlyMap<string, Airport> = new Map(
  AIRPORTS.map((a) => [a.iata, a])
);

/** Obtiene los metadatos de un aeropuerto por código IATA */
export function getAirport(code: string | null | undefined): Airport | undefined {
  if (!code) return undefined;
  return AIRPORT_BY_IATA.get(code.trim().toUpperCase());
}

/**
 * Devuelve el nombre legible de ciudad para uno o varios códigos IATA
 * (ej. "SAL" -> "San Salvador", "OVD/MAD" -> "Asturias / Madrid").
 */
export function getAirportCityLabel(codeOrCompound: string | null | undefined): string | null {
  if (!codeOrCompound) return null;
  const codes = codeOrCompound
    .split("/")
    .map((c) => c.trim().toUpperCase())
    .filter(Boolean);
  if (codes.length === 0) return null;

  const cities: string[] = [];
  for (const c of codes) {
    const found = AIRPORT_BY_IATA.get(c);
    if (found && !cities.includes(found.city)) {
      cities.push(found.city);
    }
  }
  if (cities.length === 0) return null;
  if (cities.length <= 2) return cities.join(" / ");
  return `${cities.slice(0, 2).join(" / ")} +${cities.length - 2}`;
}

export interface AirportSearchResult {
  items: Airport[];
  /** Nombre del país si la búsqueda corresponde claramente a un país (ej. "Alemania") */
  matchedCountry: string | null;
  /** Códigos principales del país detectado (máx. 5) para botón rápido "Añadir principales" */
  countryMajorCodes: string[];
  /** Total de aeropuertos del país detectado */
  countryTotalCount: number;
}

/**
 * Busca aeropuertos instantáneamente ignorando tildes y mayúsculas por
 * país, ciudad, nombre del aeropuerto, alias o código IATA.
 */
export function searchAirports(
  rawQuery: string,
  options?: { limit?: number }
): AirportSearchResult {
  const q = normalizeAirportText(rawQuery);
  if (!q) {
    return { items: [], matchedCountry: null, countryMajorCodes: [], countryTotalCount: 0 };
  }

  const tokens = q.split(/\s+/).filter(Boolean);
  const isLikelyIata = /^[a-z]{1,3}$/.test(q);

  // Detectar si el usuario está buscando un país (exacto o prefijo >= 3 letras)
  let matchedCountry: string | null = null;
  if (q.length >= 3) {
    const exactCountry = INDEXED_AIRPORTS.find((e) => e.countryNorm === q);
    if (exactCountry) {
      matchedCountry = exactCountry.airport.country;
    } else {
      const prefixCountries = new Set<string>();
      for (const e of INDEXED_AIRPORTS) {
        if (e.countryNorm.startsWith(q)) {
          prefixCountries.add(e.airport.country);
        }
      }
      if (prefixCountries.size === 1) {
        matchedCountry = Array.from(prefixCountries)[0];
      }
    }
  }

  const scored: { airport: Airport; score: number }[] = [];

  for (const entry of INDEXED_AIRPORTS) {
    let score = 0;

    if (entry.iataLower === q) {
      score = 1000;
    } else if (entry.cityNorm === q) {
      score = 920;
    } else if (entry.countryNorm === q) {
      score = 880;
    } else if (entry.aliasesNorm.some((a) => a === q)) {
      score = 840;
    } else if (isLikelyIata && entry.iataLower.startsWith(q)) {
      score = 740;
    } else if (entry.cityNorm.startsWith(q)) {
      score = 680;
    } else if (entry.aliasesNorm.some((a) => a.startsWith(q))) {
      score = 640;
    } else if (entry.countryNorm.startsWith(q)) {
      score = 600;
    } else if (entry.airportNorm.startsWith(q)) {
      score = 540;
    } else if (
      entry.cityNorm.includes(q) ||
      entry.aliasesNorm.some((a) => a.includes(q))
    ) {
      score = 460;
    } else if (entry.airportNorm.includes(q)) {
      score = 400;
    } else if (entry.countryNorm.includes(q)) {
      score = 360;
    } else if (tokens.length > 1 && tokens.every((t) => entry.searchable.includes(t))) {
      score = 320;
    }

    if (score > 0) {
      if (matchedCountry && entry.airport.country === matchedCountry) {
        score += 40;
      }
      if (entry.airport.major) score += 25;
      // Evitar que códigos metropolitanos ("Todos los aeropuertos") ganen al aeropuerto principal en búsquedas de país
      if (entry.airport.airport === "Todos los aeropuertos") score -= 35;
      scored.push({ airport: entry.airport, score });
    }
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.airport.city.localeCompare(b.airport.city, "es");
  });

  const defaultLimit = matchedCountry ? 50 : 12;
  const limit = options?.limit ?? defaultLimit;

  let countryMajorCodes: string[] = [];
  let countryTotalCount = 0;
  if (matchedCountry) {
    const inCountry = AIRPORTS.filter(
      (a) =>
        a.country === matchedCountry && a.airport !== "Todos los aeropuertos"
    );
    countryTotalCount = inCountry.length;
    const majors = inCountry.filter((a) => a.major);
    const pool = majors.length > 0 ? majors : inCountry;
    countryMajorCodes = pool.slice(0, 5).map((a) => a.iata);
  }

  return {
    items: scored.slice(0, limit).map((s) => s.airport),
    matchedCountry,
    countryMajorCodes,
    countryTotalCount,
  };
}
