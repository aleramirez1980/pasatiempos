/* Pasatiempos · banco de preguntas de la Trivia (redacción propia).
   Formato: "categoría|pregunta|respuesta correcta|incorrecta 1|incorrecta 2|incorrecta 3".
   En Fácil se usan solo las dos primeras incorrectas.
   Solo datos estables: nada que cambie con el tiempo (récords vigentes, cargos actuales, etc.). */
const TRIVIA_Q={facil:`
geo|¿Cuál es la capital de Francia?|París|Lyon|Marsella|Niza
geo|¿Cuál es el río más largo de Sudamérica?|Amazonas|Paraná|Orinoco|Río de la Plata
geo|¿En qué continente está Egipto?|África|Asia|Europa|Oceanía
geo|¿Cuál es la capital de Italia?|Roma|Milán|Venecia|Florencia
geo|¿Cuál es el océano más grande del mundo?|Pacífico|Atlántico|Índico|Ártico
geo|¿Cuál es la capital de Uruguay?|Montevideo|Punta del Este|Colonia|Salto
geo|¿Qué país tiene forma de bota?|Italia|Grecia|Portugal|Croacia
geo|¿En qué país están las pirámides de Giza?|Egipto|México|Perú|Marruecos
geo|¿Cuál es la capital de España?|Madrid|Barcelona|Sevilla|Valencia
geo|¿Qué cordillera recorre el oeste de Sudamérica?|Los Andes|Los Alpes|Los Pirineos|El Himalaya
geo|¿Cuál es la capital de Japón?|Tokio|Osaka|Kioto|Pekín
geo|¿En qué provincia argentina están las Cataratas del Iguazú?|Misiones|Corrientes|Salta|Entre Ríos
geo|¿Cuál es el país más grande del mundo en superficie?|Rusia|Canadá|China|Estados Unidos
geo|¿Cuál es la capital de Chile?|Santiago|Valparaíso|Concepción|Antofagasta
geo|¿Qué país limita con la Argentina cruzando el Río de la Plata?|Uruguay|Chile|Bolivia|Perú
geo|¿Cuál es la capital de Brasil?|Brasilia|Río de Janeiro|San Pablo|Salvador
geo|¿En qué ciudad está la Torre Eiffel?|París|Londres|Roma|Berlín
geo|¿Cuál es el desierto más grande de África?|Sahara|Kalahari|Namib|Atacama
geo|¿En qué ciudad está el Obelisco de la avenida 9 de Julio?|Buenos Aires|Córdoba|Rosario|Mendoza
geo|¿Cuál es la capital de Perú?|Lima|Cusco|Arequipa|Trujillo
geo|¿Qué país es famoso por los tulipanes y los molinos de viento?|Países Bajos|Suiza|Dinamarca|Bélgica
geo|¿Cuál es la capital del Reino Unido?|Londres|Mánchester|Edimburgo|Liverpool
geo|¿En qué continente está la Argentina?|América|Europa|África|Oceanía
geo|¿Cuál es la montaña más alta de América?|Aconcagua|Chimborazo|Huascarán|Denali
geo|¿Qué provincia argentina es famosa por sus vinos y el Aconcagua?|Mendoza|Jujuy|Chubut|Formosa
geo|¿Cuál es la capital de Alemania?|Berlín|Múnich|Hamburgo|Fráncfort
geo|¿En qué país está Machu Picchu?|Perú|Bolivia|Ecuador|Chile
geo|¿Cuál es la capital de México?|Ciudad de México|Guadalajara|Monterrey|Cancún
geo|¿Qué estrecho separa la isla de Tierra del Fuego del continente?|Estrecho de Magallanes|Canal de Panamá|Estrecho de Gibraltar|Canal de Beagle
geo|¿En qué océano están las islas Malvinas?|Atlántico|Pacífico|Índico|Ártico
geo|¿Cuál es la capital de Colombia?|Bogotá|Medellín|Cali|Cartagena
geo|¿Cuál es el país más grande de Sudamérica?|Brasil|Argentina|Perú|Colombia
geo|¿Cuál es la provincia más austral de la Argentina?|Tierra del Fuego|Santa Cruz|Chubut|Neuquén
geo|¿En qué provincia está la ciudad de Villa Carlos Paz?|Córdoba|San Luis|Santiago del Estero|Mendoza
his|¿En qué año llegó Colón a América?|1492|1810|1516|1776
his|¿En qué año se declaró la independencia argentina?|1816|1810|1853|1880
his|¿Qué se recuerda el 25 de mayo en la Argentina?|La Revolución de Mayo|La Independencia|El Día de la Bandera|La Batalla de Tucumán
his|¿Quién creó la bandera argentina?|Manuel Belgrano|José de San Martín|Domingo F. Sarmiento|Bernardino Rivadavia
his|¿En qué ciudad se declaró la independencia argentina?|San Miguel de Tucumán|Buenos Aires|Córdoba|Rosario
his|¿Quién cruzó los Andes para liberar Chile y Perú?|José de San Martín|Simón Bolívar|Manuel Belgrano|Juan Manuel de Rosas
his|¿Qué civilización construyó las pirámides de Giza?|Los egipcios|Los romanos|Los mayas|Los griegos
his|¿Qué muro cayó en 1989?|El Muro de Berlín|La Gran Muralla China|El Muro de Adriano|El Muro de los Lamentos
his|¿Quién fue el primer hombre en pisar la Luna?|Neil Armstrong|Yuri Gagarin|Buzz Aldrin|John Glenn
his|¿En qué año llegó el ser humano a la Luna?|1969|1959|1979|1989
his|¿Qué presidente argentino es conocido como el "padre del aula"?|Domingo F. Sarmiento|Bartolomé Mitre|Julio A. Roca|Hipólito Yrigoyen
his|¿Qué imperio tenía su capital en Cusco?|El Imperio inca|El Imperio azteca|El Imperio romano|El Imperio otomano
his|¿Qué barco se hundió en 1912 tras chocar con un iceberg?|Titanic|Lusitania|Queen Mary|Britannic
his|¿Qué emperador francés fue derrotado en Waterloo?|Napoleón Bonaparte|Luis XIV|Carlomagno|Julio César
his|¿Qué ciudad fue sepultada por la erupción del Vesubio en el año 79?|Pompeya|Atenas|Cartago|Troya
his|¿Qué día se celebra el Día de la Bandera en la Argentina?|20 de junio|9 de julio|25 de mayo|17 de agosto
his|¿Qué se conmemora el 9 de julio en la Argentina?|La Declaración de la Independencia|La Revolución de Mayo|El Día de la Bandera|La muerte de San Martín
his|¿Qué guerra terminó en 1945?|La Segunda Guerra Mundial|La Primera Guerra Mundial|La Guerra Fría|La Guerra de Corea
his|¿Qué civilización antigua construyó el Coliseo?|Los romanos|Los griegos|Los egipcios|Los persas
his|¿Quién fue la primera persona en viajar al espacio?|Yuri Gagarin|Neil Armstrong|Valentina Tereshkova|John Glenn
his|¿Qué país le regaló la Estatua de la Libertad a Estados Unidos?|Francia|Inglaterra|España|Italia
his|¿En qué año comenzó la Primera Guerra Mundial?|1914|1939|1905|1918
his|¿A quién se conoce como "el Libertador" de Venezuela?|Simón Bolívar|José de San Martín|Bernardo O'Higgins|Antonio José de Sucre
his|¿Qué día se recuerda la muerte del general San Martín?|17 de agosto|20 de junio|12 de octubre|25 de mayo
his|¿Qué inventó Gutenberg alrededor de 1450?|La imprenta de tipos móviles|El telescopio|La brújula|El papel
his|¿Qué gran muralla se construyó para proteger un imperio asiático?|La Gran Muralla China|El Muro de Berlín|El Muro de Adriano|La Muralla de Ávila
his|¿Qué presidente de EE. UU. abolió la esclavitud durante la Guerra Civil?|Abraham Lincoln|George Washington|Thomas Jefferson|Theodore Roosevelt
his|¿Quién fue el primer presidente de Estados Unidos?|George Washington|Abraham Lincoln|Thomas Jefferson|John Adams
his|¿Qué pueblo antiguo desarrolló la democracia en Atenas?|Los griegos|Los romanos|Los egipcios|Los fenicios
his|¿Qué navegante llegó al Río de la Plata en 1516?|Juan Díaz de Solís|Cristóbal Colón|Pedro de Mendoza|Fernando de Magallanes
his|¿Quién fundó Buenos Aires por primera vez, en 1536?|Pedro de Mendoza|Juan de Garay|Juan Díaz de Solís|Fernando de Magallanes
his|¿En qué año volvió la democracia a la Argentina tras la última dictadura?|1983|1976|1990|1973
his|¿Qué se conmemora el 12 de octubre en la Argentina?|El Día del Respeto a la Diversidad Cultural|El Día de la Bandera|La Independencia|El Día del Trabajador
cie|¿Cuál es el planeta más cercano al Sol?|Mercurio|Venus|Marte|Tierra
cie|¿Cuántas patas tiene una araña?|8|6|10|4
cie|¿Qué gas necesitamos respirar para vivir?|Oxígeno|Dióxido de carbono|Helio|Hidrógeno
cie|¿Cuál es el planeta más grande del sistema solar?|Júpiter|Saturno|Neptuno|Tierra
cie|¿Cuál es el hueso más largo del cuerpo humano?|Fémur|Húmero|Tibia|Peroné
cie|¿A qué temperatura hierve el agua a nivel del mar?|100 °C|90 °C|80 °C|120 °C
cie|¿Qué planeta es conocido como el planeta rojo?|Marte|Venus|Júpiter|Mercurio
cie|¿Cuántos huesos tiene aproximadamente un adulto?|206|150|300|412
cie|¿Qué órgano bombea la sangre por el cuerpo?|El corazón|El hígado|Los pulmones|El estómago
cie|¿Cuál es la fórmula química del agua?|H₂O|CO₂|O₂|NaCl
cie|¿Cuál es la estrella más cercana a la Tierra?|El Sol|Sirio|La Estrella Polar|Alfa Centauri
cie|¿Cuántos planetas tiene el sistema solar?|8|9|7|10
cie|¿Cuál es el animal más grande del mundo?|La ballena azul|El elefante africano|La jirafa|El tiburón ballena
cie|¿Qué parte de la planta hace principalmente la fotosíntesis?|Las hojas|Las raíces|Las flores|Las semillas
cie|¿Qué tipo de animal es el delfín?|Mamífero|Pez|Reptil|Anfibio
cie|¿Cómo se llama el satélite natural de la Tierra?|La Luna|Fobos|Europa|Titán
cie|¿Qué instrumento se usa para medir la temperatura?|Termómetro|Barómetro|Brújula|Balanza
cie|¿De qué color es la clorofila?|Verde|Roja|Azul|Amarilla
cie|¿Cuántos dientes tiene un adulto con la dentadura completa?|32|28|24|36
cie|¿Qué gas eliminamos al respirar?|Dióxido de carbono|Oxígeno|Hidrógeno|Helio
cie|¿Qué científico formuló la teoría de la relatividad?|Albert Einstein|Isaac Newton|Galileo Galilei|Nikola Tesla
cie|¿Qué científico es famoso por la gravedad y la anécdota de la manzana?|Isaac Newton|Albert Einstein|Charles Darwin|Louis Pasteur
cie|¿En qué estado está el agua cuando se congela?|Sólido|Líquido|Gaseoso|Plasma
cie|¿Qué mamífero pone huevos?|El ornitorrinco|El canguro|El murciélago|El delfín
cie|¿Con qué órganos respiramos?|Los pulmones|El corazón|Los riñones|El hígado
cie|¿Qué planeta tiene los anillos más visibles?|Saturno|Júpiter|Urano|Marte
cie|¿Qué insecto produce miel?|La abeja|La avispa|La hormiga|La mariposa
cie|¿Qué tipo de animal es la rana?|Anfibio|Reptil|Mamífero|Pez
cie|¿Qué metal es líquido a temperatura ambiente?|Mercurio|Hierro|Plomo|Aluminio
cie|¿Qué vitamina produce el cuerpo con la luz del sol?|Vitamina D|Vitamina C|Vitamina A|Vitamina B12
cie|¿Quién propuso la evolución por selección natural?|Charles Darwin|Gregor Mendel|Louis Pasteur|Isaac Newton
cie|¿Qué viaja más rápido?|La luz|El sonido|Un avión supersónico|Un cohete
cie|¿Cuántas patas tiene un insecto?|6|8|4|10
dep|¿Qué selección ganó el Mundial de fútbol de 2022?|Argentina|Francia|Brasil|Croacia
dep|¿Cuántos jugadores tiene un equipo de fútbol en la cancha?|11|10|9|12
dep|¿En qué deporte se usa raqueta y una pelota amarilla con pelusa?|Tenis|Golf|Hockey|Vóley
dep|¿Cada cuántos años se juegan los Juegos Olímpicos de verano?|4|2|5|3
dep|¿En qué deporte se hizo famoso Michael Jordan?|Básquet|Béisbol|Fútbol americano|Tenis
dep|¿En qué país se jugó el Mundial de fútbol 1978?|Argentina|México|España|Italia
dep|¿Cuántos anillos tiene la bandera olímpica?|5|4|6|7
dep|¿En qué deporte brilló Diego Maradona?|Fútbol|Básquet|Tenis|Boxeo
dep|¿Qué deporte se juega en Wimbledon?|Tenis|Golf|Críquet|Rugby
dep|¿Cómo se llama la selección argentina de rugby?|Los Pumas|Los Jaguares|Los Gladiadores|Los Murciélagos
dep|¿Cómo se llama la selección femenina argentina de hockey sobre césped?|Las Leonas|Las Panteras|Las Pumas|Las Guerreras
dep|¿Cuántos puntos vale un triple en el básquet?|3|2|4|1
dep|¿En qué deporte hay que meter una pelota en un hoyo con un palo?|Golf|Polo|Hockey|Críquet
dep|¿Qué deporte se juega a caballo con tacos y una bocha?|Polo|Pato|Golf|Hockey
dep|¿Cuál es el deporte nacional de la Argentina?|El pato|El fútbol|El polo|El rugby
dep|¿Cuánto dura un partido de fútbol sin descuentos ni alargue?|90 minutos|60 minutos|80 minutos|100 minutos
dep|¿Qué tenista argentino ganó el US Open 2009?|Juan Martín del Potro|Guillermo Vilas|David Nalbandian|Gastón Gaudio
dep|¿Qué deporte se compite en el Tour de Francia?|Ciclismo|Atletismo|Automovilismo|Natación
dep|¿Qué piloto argentino fue cinco veces campeón de Fórmula 1?|Juan Manuel Fangio|Carlos Reutemann|José Froilán González|Oscar Gálvez
dep|¿Con qué no puede tocar la pelota un jugador de campo en el fútbol?|Las manos|Los pies|La cabeza|El pecho
dep|¿En qué país nació el fútbol moderno?|Inglaterra|Brasil|Italia|Argentina
dep|¿En qué deporte se hace un "home run"?|Béisbol|Críquet|Golf|Rugby
dep|¿Cuántos sets hay que ganar para llevarse un partido de vóley?|3|2|4|5
dep|¿Qué número de camiseta usaba Maradona en la selección?|10|9|7|5
dep|¿Cuál es el estilo de natación más rápido?|Crol (libre)|Pecho|Espalda|Mariposa
dep|¿Dónde se jugaron los Juegos Olímpicos de 2016?|Río de Janeiro|Londres|Tokio|Pekín
dep|¿Qué club se conoce como "el Xeneize"?|Boca Juniors|River Plate|Independiente|Racing
dep|¿Qué club se conoce como "el Millonario"?|River Plate|Boca Juniors|San Lorenzo|Huracán
dep|¿En qué deporte se apoya la pelota sobre un "tee" para el primer golpe?|Golf|Tenis|Vóley|Básquet
dep|¿Qué selección ganó la Copa América 2021, jugada en Brasil?|Argentina|Brasil|Uruguay|Colombia
dep|¿Qué jugador argentino ganó ocho Balones de Oro?|Lionel Messi|Diego Maradona|Alfredo Di Stéfano|Sergio Agüero
dep|¿Cuántos jugadores por equipo hay en una cancha de básquet?|5|6|7|4
dep|¿En qué ciudad está el estadio conocido como "La Bombonera"?|Buenos Aires|Rosario|La Plata|Córdoba
art|¿Quién pintó la Mona Lisa?|Leonardo da Vinci|Miguel Ángel|Pablo Picasso|Vincent van Gogh
art|¿Quién escribió "Don Quijote de la Mancha"?|Miguel de Cervantes|Federico García Lorca|Lope de Vega|Gabriel García Márquez
art|¿Qué baile es típico del Río de la Plata?|Tango|Salsa|Flamenco|Samba
art|¿Quién escribió el "Martín Fierro"?|José Hernández|Jorge Luis Borges|Domingo F. Sarmiento|Leopoldo Lugones
art|¿Qué instrumento tiene teclas blancas y negras?|Piano|Guitarra|Violín|Bandoneón
art|¿Qué instrumento es el emblema del tango?|Bandoneón|Charango|Arpa|Trompeta
art|¿Quién escribió "Romeo y Julieta"?|William Shakespeare|Charles Dickens|Oscar Wilde|Miguel de Cervantes
art|¿Qué personaje de historieta creó Quino?|Mafalda|Patoruzú|Isidoro Cañones|Clemente
art|¿Cuántas cuerdas tiene una guitarra clásica?|6|4|5|8
art|¿Qué pintor holandés pintó "La noche estrellada"?|Vincent van Gogh|Rembrandt|Claude Monet|Salvador Dalí
art|¿Quién escribió "Cien años de soledad"?|Gabriel García Márquez|Mario Vargas Llosa|Julio Cortázar|Pablo Neruda
art|¿Quién compuso la música del Himno Nacional Argentino?|Blas Parera|Vicente López y Planes|Astor Piazzolla|Carlos Gardel
art|¿Quién escribió la letra del Himno Nacional Argentino?|Vicente López y Planes|Blas Parera|Esteban Echeverría|José Hernández
art|¿Qué cantante de tango era conocido como "el Zorzal Criollo"?|Carlos Gardel|Julio Sosa|Roberto Goyeneche|Edmundo Rivero
art|¿Quién pintó el techo de la Capilla Sixtina?|Miguel Ángel|Leonardo da Vinci|Rafael|Botticelli
art|¿Qué escritor argentino escribió "El Aleph"?|Jorge Luis Borges|Julio Cortázar|Ernesto Sabato|Adolfo Bioy Casares
art|¿Cuántas notas musicales tiene la escala do, re, mi, fa, sol, la, si?|7|5|8|12
art|¿Qué personaje de película dice "¡Hasta el infinito y más allá!"?|Buzz Lightyear|Woody|Shrek|Mickey Mouse
art|¿En qué país nació el flamenco?|España|México|Argentina|Italia
art|¿Qué escritor creó a Sherlock Holmes?|Arthur Conan Doyle|Agatha Christie|Edgar Allan Poe|Charles Dickens
art|¿Qué escritora creó a Harry Potter?|J. K. Rowling|Agatha Christie|Isabel Allende|Jane Austen
art|¿Qué instrumento tocaba Astor Piazzolla?|Bandoneón|Piano|Violín|Guitarra
art|¿Qué banda inglesa grabó "Hey Jude"?|The Beatles|The Rolling Stones|Queen|Pink Floyd
art|¿Cuáles son los colores primarios tradicionales en pintura?|Rojo, amarillo y azul|Verde, naranja y violeta|Blanco, negro y gris|Rojo, verde y celeste
art|¿Qué poeta chileno escribió "Veinte poemas de amor y una canción desesperada"?|Pablo Neruda|Gabriela Mistral|Vicente Huidobro|Nicanor Parra
art|¿Qué compositor alemán quedó sordo y compuso la Novena Sinfonía?|Ludwig van Beethoven|Wolfgang A. Mozart|Johann S. Bach|Richard Wagner
art|¿Qué ratón famoso creó Walt Disney?|Mickey Mouse|Jerry|Speedy González|Stuart Little
art|¿En qué ciudad está el Teatro Colón?|Buenos Aires|Córdoba|Rosario|Montevideo
art|¿Qué historieta argentina tiene como protagonista a un cacique muy fuerte?|Patoruzú|Isidoro Cañones|Mafalda|Inodoro Pereyra
art|¿Quién pintó el "Guernica"?|Pablo Picasso|Salvador Dalí|Joan Miró|Francisco de Goya
art|¿En qué museo está la Mona Lisa?|El Louvre|El Prado|El MoMA|Los Uffizi
art|¿Qué danza folklórica argentina se baila revoleando pañuelos?|La zamba|El tango|El malambo|La cumbia
art|¿Quién fundó Sui Generis junto a Nito Mestre?|Charly García|Luis Alberto Spinetta|Fito Páez|Gustavo Cerati
var|¿Cuántos días tiene un año bisiesto?|366|365|364|360
var|¿Cuántos colores tiene el arcoíris?|7|5|6|8
var|¿Qué animal es conocido como el "rey de la selva"?|El león|El tigre|El elefante|El gorila
var|¿Cuál es el ingrediente principal del guacamole?|Palta|Tomate|Choclo|Arveja
var|¿Con qué se hace el dulce de leche?|Leche y azúcar|Leche y miel|Crema y chocolate|Leche y huevo
var|¿Cuál es el animal terrestre más rápido?|El guepardo|El león|El caballo|El galgo
var|¿Cuántos meses del año tienen 28 días?|Los doce|Uno|Dos|Ninguno
var|¿Qué se toma con bombilla y yerba?|Mate|Té|Café|Chocolate
var|¿Cuántos lados tiene un hexágono?|6|5|7|8
var|¿Cuál es el animal más alto del mundo?|La jirafa|El elefante|El camello|El avestruz
var|¿Con qué fruta se hace el vino?|Con uva|Con manzana|Con ciruela|Con pera
var|¿Qué comida argentina es una masa rellena, al horno o frita?|La empanada|El locro|El asado|La humita
var|¿Cuál es la moneda de Estados Unidos?|El dólar|El euro|La libra|El peso
var|¿Cuál es la moneda de la mayoría de los países de la Unión Europea?|El euro|El dólar|La libra|El franco
var|¿Qué ave no puede volar y vive en la Antártida?|El pingüino|El cóndor|El ñandú|El albatros
var|¿Qué gran ave es símbolo de la cordillera de los Andes?|El cóndor|El águila|El halcón|El loro
var|¿Qué empresa creó el iPhone?|Apple|Samsung|Google|Microsoft
var|¿Qué significa "WWW" en las direcciones de internet?|World Wide Web|World Web Wide|Wide World Web|Web World Wide
var|¿Qué color sale de mezclar azul y amarillo?|Verde|Violeta|Naranja|Marrón
var|¿Qué color sale de mezclar rojo y blanco?|Rosa|Naranja|Violeta|Celeste
var|¿Cuántas horas tiene una semana?|168|148|172|186
var|¿Qué número romano vale 10?|X|V|L|C
var|¿Cuántos ceros tiene un millón?|6|5|7|9
var|¿Qué animal aparece junto al emú en el escudo de Australia?|El canguro|El koala|El ornitorrinco|El dingo
var|¿Qué comida argentina se hace con carne a la parrilla?|El asado|El locro|La humita|El pastel de papa
var|¿Qué guiso criollo se suele comer el 25 de mayo?|El locro|El puchero|La carbonada|La polenta
var|¿Cuántos brazos tiene un pulpo?|8|6|10|12
var|¿Qué animal es famoso por cambiar de color?|El camaleón|La iguana|El geco|La tortuga
var|¿Cuánto es 7 × 8?|56|54|48|64
var|¿Cuántos años tiene un siglo?|100|10|50|1000
var|¿Qué estación del año empieza en diciembre en la Argentina?|Verano|Invierno|Otoño|Primavera
var|¿Con qué fruto seco se hace el mazapán?|Almendra|Nuez|Maní|Avellana
var|¿Qué prenda gaucha es una manta con una abertura para la cabeza?|El poncho|La bombacha|El chiripá|La faja
var|¿Cuánto es la mitad de 250?|125|150|100|120
`,dificil:`
geo|¿Cuál es la capital de Australia?|Canberra|Sídney|Melbourne|Perth
geo|¿Cuál es la capital de Canadá?|Ottawa|Toronto|Montreal|Vancouver
geo|¿Cuál es el lago navegable más alto del mundo?|Titicaca|Victoria|Baikal|Nahuel Huapi
geo|¿Cuál es el país más pequeño del mundo?|Ciudad del Vaticano|Mónaco|San Marino|Liechtenstein
geo|¿Qué río atraviesa Bagdad?|Tigris|Éufrates|Nilo|Jordán
geo|¿Cuál es la capital de Nueva Zelanda?|Wellington|Auckland|Christchurch|Queenstown
geo|¿Cuál es el lago más profundo del mundo?|Baikal|Tanganica|Superior|Titicaca
geo|¿En qué país está la ciudad de Tombuctú?|Malí|Níger|Mauritania|Chad
geo|¿Cuál es la sede de gobierno más alta del mundo?|La Paz|Quito|Bogotá|Katmandú
geo|¿Cuál es la capital de Turquía?|Ankara|Estambul|Esmirna|Antalya
geo|¿Qué país tiene más husos horarios, contando sus territorios de ultramar?|Francia|Rusia|Estados Unidos|China
geo|¿Qué estrecho separa Europa de África?|Estrecho de Gibraltar|Estrecho de Bering|Bósforo|Estrecho de Ormuz
geo|¿Qué provincia argentina tiene su capital en Rawson?|Chubut|Santa Cruz|Río Negro|Neuquén
geo|¿Cuál es la capital de la provincia de Río Negro?|Viedma|San Carlos de Bariloche|General Roca|Cipolletti
geo|¿Cuál es la capital de La Pampa?|Santa Rosa|General Pico|Toay|Realicó
geo|¿Qué país tiene como capital a Nairobi?|Kenia|Tanzania|Etiopía|Uganda
geo|¿Cuál es el desierto no polar más árido del mundo?|Atacama|Sahara|Gobi|Kalahari
geo|¿En qué país está el monte Kilimanjaro?|Tanzania|Kenia|Etiopía|Uganda
geo|¿Cuál es el río más caudaloso del mundo?|Amazonas|Nilo|Congo|Yangtsé
geo|¿Con cuántos países limita la Argentina?|5|4|6|3
geo|¿Qué meseta ocupa gran parte del sur argentino?|La meseta patagónica|El altiplano|La puna|El Gran Chaco
geo|¿Cuál es la capital de Marruecos?|Rabat|Casablanca|Marrakech|Fez
geo|¿Qué ciudad fue capital de Brasil antes de Brasilia?|Río de Janeiro|San Pablo|Salvador|Belo Horizonte
geo|¿Qué país tiene más islas, según la mayoría de las estimaciones?|Suecia|Indonesia|Filipinas|Noruega
geo|¿Qué paso une Mendoza con Chile por el túnel del Cristo Redentor?|Paso Los Libertadores|Paso de Jama|Paso Cardenal Samoré|Paso Pehuenche
geo|¿Cuál es la ciudad federal y sede del gobierno de Suiza?|Berna|Zúrich|Ginebra|Basilea
geo|¿Qué país africano tiene tres capitales?|Sudáfrica|Nigeria|Egipto|Kenia
geo|¿Qué glaciar argentino es famoso por sus rupturas espectaculares?|Perito Moreno|Upsala|Viedma|Spegazzini
geo|¿En qué océano está la isla de Madagascar?|Índico|Atlántico|Pacífico|Ártico
geo|¿Qué río marca la frontera entre Texas y México?|Río Bravo (Grande)|Colorado|Misisipi|Pecos
geo|¿Qué mar baña la costa de Venecia?|Adriático|Tirreno|Jónico|Egeo
geo|¿Qué dos países comparten la isla La Española?|Haití y República Dominicana|Cuba y Haití|Jamaica y Haití|Puerto Rico y República Dominicana
geo|¿Cuál es la capital de Vietnam?|Hanói|Ciudad Ho Chi Minh|Hue|Da Nang
geo|¿Cuál es el punto más bajo de Sudamérica?|Laguna del Carbón|Salinas Grandes|Lago Titicaca|Laguna Mar Chiquita
his|¿En qué año cayó Constantinopla en manos otomanas?|1453|1492|1204|1517
his|¿Quién fue el primero en ocupar el cargo de presidente en la Argentina?|Bernardino Rivadavia|Bartolomé Mitre|Justo José de Urquiza|Domingo F. Sarmiento
his|¿En qué año se sancionó la Constitución Nacional Argentina?|1853|1816|1810|1880
his|¿Qué batalla de 1852 derrocó a Juan Manuel de Rosas?|Caseros|Pavón|Cepeda|Vuelta de Obligado
his|¿Qué combate de 1845 en el río Paraná enfrentó a la Confederación con flotas anglo-francesas?|Vuelta de Obligado|Caseros|San Lorenzo|Ituzaingó
his|¿Cuál fue el único combate de San Martín en territorio argentino?|San Lorenzo|Chacabuco|Maipú|Tucumán
his|¿Qué ley de 1912 estableció el voto secreto y obligatorio en la Argentina?|Ley Sáenz Peña|Ley 1420|Ley de Residencia|Ley Avellaneda
his|¿En qué año votaron por primera vez las mujeres en una elección nacional argentina?|1951|1947|1912|1928
his|¿Qué ley de 1884 estableció la educación primaria gratuita, laica y obligatoria?|Ley 1420|Ley Sáenz Peña|Ley Avellaneda|Ley de Residencia
his|¿Qué emperador inca fue capturado por Francisco Pizarro?|Atahualpa|Huáscar|Túpac Amaru|Manco Cápac
his|¿Qué conquistador derrotó al Imperio azteca?|Hernán Cortés|Francisco Pizarro|Pedro de Valdivia|Diego de Almagro
his|¿En qué año comenzó la Revolución Francesa?|1789|1776|1815|1848
his|¿Qué reina gobernó el Reino Unido más de 63 años durante el siglo XIX?|Victoria|Isabel I|Ana|María I
his|¿Qué tratado de 1494 repartió las tierras descubiertas entre España y Portugal?|Tordesillas|Utrecht|Versalles|San Ildefonso
his|¿Qué faraón tiene la tumba que se descubrió casi intacta en 1922?|Tutankamón|Ramsés II|Keops|Akenatón
his|¿En qué año fue la Revolución de Octubre en Rusia?|1917|1905|1921|1914
his|¿Quién fue el primer emperador romano?|Augusto|Julio César|Nerón|Trajano
his|¿Qué ciudad sufrió el primer bombardeo atómico de la historia?|Hiroshima|Nagasaki|Tokio|Osaka
his|¿Qué presidente argentino nacionalizó los ferrocarriles en 1948?|Juan Domingo Perón|Hipólito Yrigoyen|Arturo Frondizi|Marcelo T. de Alvear
his|¿Quién fue el primer presidente radical de la Argentina?|Hipólito Yrigoyen|Leandro N. Alem|Marcelo T. de Alvear|Arturo Illia
his|¿En qué año fue la Guerra de Malvinas?|1982|1978|1983|1976
his|¿Qué expedición completó la primera vuelta al mundo?|La de Magallanes y Elcano|La de Colón|La de Vasco da Gama|La de Francis Drake
his|¿Qué batalla ganó San Martín en Chile apenas cruzó los Andes, en 1817?|Chacabuco|Maipú|Cancha Rayada|Rancagua
his|¿Qué civilización construyó Chichén Itzá?|Los mayas|Los aztecas|Los incas|Los olmecas
his|¿En qué año terminó la Guerra Civil Española?|1939|1936|1945|1931
his|¿Qué líder impulsó la resistencia no violenta contra el dominio británico en la India?|Mahatma Gandhi|Jawaharlal Nehru|Indira Gandhi|Muhammad Ali Jinnah
his|¿Qué país gobernó la dinastía Románov?|Rusia|Austria|Prusia|Suecia
his|¿Qué documento firmó el rey Juan sin Tierra en 1215?|La Carta Magna|La Declaración de Derechos|El Edicto de Nantes|La Bula de Oro
his|¿Quién era el virrey del Río de la Plata durante la Revolución de Mayo?|Baltasar Hidalgo de Cisneros|Santiago de Liniers|Rafael de Sobremonte|Pedro de Cevallos
his|¿En qué años ocurrieron las Invasiones Inglesas al Río de la Plata?|1806 y 1807|1810 y 1811|1816 y 1817|1780 y 1781
his|¿Quién presidió la Primera Junta de 1810?|Cornelio Saavedra|Mariano Moreno|Juan José Castelli|Manuel Belgrano
his|¿Quién fundó la ciudad de La Plata en 1882?|Dardo Rocha|Julio A. Roca|Carlos Pellegrini|Domingo F. Sarmiento
his|¿En qué año se disolvió la Unión Soviética?|1991|1989|1985|1993
cie|¿Cuál es el símbolo químico del oro?|Au|Ag|Or|Go
cie|¿Cuál es el símbolo químico del sodio?|Na|So|Sd|S
cie|¿Qué partícula del átomo tiene carga negativa?|Electrón|Protón|Neutrón|Positrón
cie|¿Cuál es la velocidad aproximada de la luz en el vacío?|300.000 km/s|30.000 km/s|3.000 km/s|3.000.000 km/s
cie|¿Qué científica ganó premios Nobel en dos ciencias distintas?|Marie Curie|Rosalind Franklin|Ada Lovelace|Lise Meitner
cie|¿En qué planeta un día dura más que un año?|Venus|Mercurio|Marte|Neptuno
cie|¿Cuál es el gas más abundante en la atmósfera terrestre?|Nitrógeno|Oxígeno|Argón|Dióxido de carbono
cie|¿Cuál es el elemento más abundante del universo?|Hidrógeno|Helio|Oxígeno|Carbono
cie|¿Qué científico argentino ganó el Nobel de Medicina en 1947?|Bernardo Houssay|Luis F. Leloir|César Milstein|René Favaloro
cie|¿Qué científico argentino ganó el Nobel de Química en 1970?|Luis F. Leloir|Bernardo Houssay|César Milstein|Carlos Saavedra Lamas
cie|¿Qué médico argentino desarrolló la cirugía de bypass coronario?|René Favaloro|Bernardo Houssay|Ramón Carrillo|César Milstein
cie|¿En qué unidad se mide la resistencia eléctrica?|Ohmio|Voltio|Amperio|Vatio
cie|¿Qué órgano produce la insulina?|El páncreas|El hígado|Los riñones|El bazo
cie|¿Cuántos cromosomas tiene normalmente una célula humana?|46|23|44|48
cie|¿Cuál es el pH del agua pura a 25 °C?|7|0|14|5
cie|¿Qué planeta gira "acostado", con su eje casi horizontal?|Urano|Neptuno|Saturno|Marte
cie|¿Qué parte de la célula produce la mayor parte de su energía?|La mitocondria|El núcleo|El ribosoma|El aparato de Golgi
cie|¿Cuál es el metal más abundante en la corteza terrestre?|Aluminio|Hierro|Cobre|Calcio
cie|¿Quién formuló las leyes del movimiento de los planetas?|Johannes Kepler|Nicolás Copérnico|Galileo Galilei|Tycho Brahe
cie|¿Qué mide la escala de Richter?|La magnitud de los sismos|La fuerza del viento|La dureza de los minerales|La acidez
cie|¿Qué mide la escala de Mohs?|La dureza de los minerales|La magnitud de los sismos|La temperatura|La presión
cie|¿Cuál es el mineral más duro de la escala de Mohs?|Diamante|Corindón|Cuarzo|Topacio
cie|¿Qué grupo sanguíneo es el donante universal de glóbulos rojos?|0 negativo|AB positivo|A positivo|B negativo
cie|¿Qué gas noble da el color rojizo a muchos carteles luminosos?|Neón|Argón|Xenón|Kriptón
cie|¿Cuál es la galaxia grande más cercana a la Vía Láctea?|Andrómeda|Triángulo|Gran Nube de Magallanes|Sombrero
cie|¿Quién descubrió la penicilina?|Alexander Fleming|Louis Pasteur|Robert Koch|Edward Jenner
cie|¿Cuál es el número atómico del carbono?|6|12|8|14
cie|¿Cuántos corazones tiene un pulpo?|3|1|2|4
cie|¿Cuál es el hueso más pequeño del cuerpo humano?|El estribo|El yunque|El martillo|La rótula
cie|¿Qué dinosaurio gigante se descubrió en la Patagonia en 2012?|Patagotitan|Tiranosaurio|Velociraptor|Estegosaurio
cie|¿Cómo se llama la división de una célula en dos células idénticas?|Mitosis|Meiosis|Ósmosis|Fotosíntesis
cie|¿Qué ley dice que a toda acción le corresponde una reacción igual y opuesta?|La tercera ley de Newton|La primera ley de Newton|La ley de Ohm|La ley de Hooke
cie|¿A cuántos grados Celsius equivale el cero absoluto?|−273,15 °C|−100 °C|−459,67 °C|−180 °C
dep|¿En qué año ganó la Argentina su primer Mundial de fútbol?|1978|1986|1930|1974
dep|¿Quién era el DT de la Argentina campeona en México 1986?|Carlos Bilardo|César Luis Menotti|Alfio Basile|Marcelo Bielsa
dep|¿Quién era el DT de la Argentina campeona del Mundial 2022?|Lionel Scaloni|Jorge Sampaoli|Gerardo Martino|Alejandro Sabella
dep|¿Contra qué selección jugó la Argentina la final del Mundial 2022?|Francia|Croacia|Países Bajos|Brasil
dep|¿En qué país se jugó el primer Mundial de fútbol, en 1930?|Uruguay|Italia|Brasil|Argentina
dep|¿Qué nadador ganó 23 medallas olímpicas de oro?|Michael Phelps|Mark Spitz|Ian Thorpe|Ryan Lochte
dep|¿Qué tenista argentino ganó Roland Garros en 2004?|Gastón Gaudio|Guillermo Coria|Guillermo Vilas|David Nalbandian
dep|¿Qué Grand Slam ganó Gabriela Sabatini en 1990?|El US Open|Wimbledon|Roland Garros|El Abierto de Australia
dep|¿Cuántos jugadores por equipo hay en la cancha en el rugby de quince?|15|13|11|7
dep|¿Qué selección ganó el oro olímpico en fútbol en Atenas 2004 y Pekín 2008?|Argentina|Brasil|Nigeria|España
dep|¿Qué basquetbolista argentino ganó cuatro anillos de la NBA con San Antonio?|Manu Ginóbili|Luis Scola|Andrés Nocioni|Fabricio Oberto
dep|¿En qué Juegos Olímpicos ganó la Argentina el oro en básquet?|Atenas 2004|Pekín 2008|Sídney 2000|Londres 2012
dep|¿Qué boxeador argentino defendió 14 veces el título mundial mediano en los años 70?|Carlos Monzón|Pascual Pérez|Sergio Martínez|Nicolino Locche
dep|¿Quién atajó para la Argentina en la final del Mundial 2022?|Emiliano Martínez|Franco Armani|Sergio Romero|Gerónimo Rulli
dep|¿Qué club argentino es conocido como "el Rey de Copas"?|Independiente|Boca Juniors|River Plate|Racing
dep|¿En qué deporte se destacó Luciana Aymar?|Hockey sobre césped|Tenis|Vóley|Natación
dep|¿Cuántos torneos de Grand Slam hay en el tenis?|4|3|5|6
dep|¿En qué país se hicieron los primeros Juegos Olímpicos modernos, en 1896?|Grecia|Francia|Inglaterra|Estados Unidos
dep|¿Cuánto mide oficialmente una maratón?|42,195 km|40 km|42 km|45,5 km
dep|¿Qué piloto igualó los siete títulos de Fórmula 1 de Michael Schumacher?|Lewis Hamilton|Sebastian Vettel|Ayrton Senna|Alain Prost
dep|¿En qué ciudad se jugaron los Juegos Olímpicos de la Juventud 2018?|Buenos Aires|Río de Janeiro|Santiago|Lima
dep|¿Qué jugador hizo el gol conocido como "la mano de Dios"?|Diego Maradona|Jorge Valdano|Jorge Burruchaga|Ricardo Bochini
dep|¿Contra qué selección hizo Maradona el "gol del siglo"?|Inglaterra|Bélgica|Alemania|Italia
dep|¿Quién hizo el gol de la final de la Copa América 2021?|Ángel Di María|Lionel Messi|Lautaro Martínez|Rodrigo De Paul
dep|¿En qué deporte ganó Paula Pareto el oro olímpico en Río 2016?|Judo|Taekwondo|Esgrima|Lucha
dep|¿Qué selección ganó el primer Mundial de rugby, en 1987?|Nueva Zelanda|Australia|Sudáfrica|Inglaterra
dep|¿Quién es el máximo goleador histórico de la selección argentina?|Lionel Messi|Gabriel Batistuta|Hernán Crespo|Sergio Agüero
dep|¿Cuánto dura aproximadamente un "chukker" en el polo?|7 minutos|15 minutos|10 minutos|20 minutos
dep|¿Cuál es la carrera de velocidad más corta del atletismo olímpico al aire libre?|100 metros|60 metros|200 metros|50 metros
dep|¿Qué atleta corrió los 100 metros en 9,58 segundos en 2009?|Usain Bolt|Carl Lewis|Tyson Gay|Yohan Blake
dep|¿Qué club ganó la primera Copa Libertadores, en 1960?|Peñarol|Independiente|Santos|Estudiantes
dep|¿Qué selección le ganó 7 a 1 a Brasil en el Mundial 2014?|Alemania|Países Bajos|Argentina|Francia
dep|¿En qué ciudad nació Lionel Messi?|Rosario|Buenos Aires|Córdoba|Santa Fe
art|¿Quién escribió "Rayuela"?|Julio Cortázar|Jorge Luis Borges|Ernesto Sabato|Manuel Puig
art|¿Quién escribió "El túnel"?|Ernesto Sabato|Julio Cortázar|Roberto Arlt|Leopoldo Marechal
art|¿Qué pintor argentino es famoso por sus cuadros del puerto de La Boca?|Benito Quinquela Martín|Antonio Berni|Xul Solar|Raquel Forner
art|¿Qué artista argentino creó la serie de Juanito Laguna?|Antonio Berni|Benito Quinquela Martín|Xul Solar|Emilio Pettoruti
art|¿Quién compuso "Adiós Nonino"?|Astor Piazzolla|Aníbal Troilo|Osvaldo Pugliese|Mariano Mores
art|¿Quién compuso "Las cuatro estaciones"?|Antonio Vivaldi|Johann S. Bach|Georg F. Händel|Claudio Monteverdi
art|¿A qué movimiento artístico perteneció Salvador Dalí?|Surrealismo|Cubismo|Impresionismo|Expresionismo
art|¿Qué pintor dio nombre al impresionismo con "Impresión, sol naciente"?|Claude Monet|Édouard Manet|Edgar Degas|Paul Cézanne
art|¿Quién escribió "La casa de los espíritus"?|Isabel Allende|Laura Esquivel|Gabriela Mistral|Elena Poniatowska
art|¿Quién escribió "Facundo"?|Domingo F. Sarmiento|Juan B. Alberdi|Esteban Echeverría|Bartolomé Mitre
art|¿Quién escribió "El matadero"?|Esteban Echeverría|José Mármol|Domingo F. Sarmiento|José Hernández
art|¿Quién escribió "Don Segundo Sombra"?|Ricardo Güiraldes|Benito Lynch|Leopoldo Lugones|Roberto Payró
art|¿Quién pintó "La persistencia de la memoria", la de los relojes blandos?|Salvador Dalí|René Magritte|Joan Miró|Max Ernst
art|¿Qué escultor creó "El pensador"?|Auguste Rodin|Miguel Ángel|Donatello|Gian Lorenzo Bernini
art|¿Qué banda argentina lideraba Gustavo Cerati?|Soda Stereo|Los Redondos|Sumo|Virus
art|¿Con qué banda se hizo conocido el Indio Solari?|Patricio Rey y sus Redonditos de Ricota|Sumo|Los Fabulosos Cadillacs|Divididos
art|¿Qué película argentina ganó el Óscar a mejor película extranjera en 2010?|El secreto de sus ojos|La historia oficial|Relatos salvajes|Nueve reinas
art|¿Cuál fue la primera película argentina en ganar el Óscar a mejor película extranjera?|La historia oficial|El secreto de sus ojos|Camila|Esperando la carroza
art|¿Quién compuso la ópera "La flauta mágica"?|Wolfgang A. Mozart|Giuseppe Verdi|Richard Wagner|Giacomo Puccini
art|¿Quién escribió "La metamorfosis"?|Franz Kafka|Hermann Hesse|Thomas Mann|Albert Camus
art|¿Quién escribió "Platero y yo"?|Juan Ramón Jiménez|Antonio Machado|Federico García Lorca|Rubén Darío
art|¿Qué escritora argentina fundó la revista Sur?|Victoria Ocampo|Silvina Ocampo|Alfonsina Storni|Alejandra Pizarnik
art|¿A qué poeta está dedicada la canción "Alfonsina y el mar"?|Alfonsina Storni|Alejandra Pizarnik|Juana de Ibarbourou|Gabriela Mistral
art|¿Quién compuso la "Misa Criolla"?|Ariel Ramírez|Atahualpa Yupanqui|Mercedes Sosa|Astor Piazzolla
art|¿Qué cantante argentina era conocida como "la Negra"?|Mercedes Sosa|Soledad Pastorutti|Teresa Parodi|Liliana Herrero
art|¿En qué ciudad está el Museo del Prado?|Madrid|Barcelona|Sevilla|Lisboa
art|¿Qué arquitecto diseñó la Sagrada Familia?|Antoni Gaudí|Le Corbusier|Frank Lloyd Wright|Santiago Calatrava
art|¿Qué muralista mexicano estuvo casado con Frida Kahlo?|Diego Rivera|José Clemente Orozco|David Alfaro Siqueiros|Rufino Tamayo
art|¿Quién escribió "1984"?|George Orwell|Aldous Huxley|Ray Bradbury|H. G. Wells
art|¿Quién escribió "Los siete locos"?|Roberto Arlt|Leopoldo Marechal|Manuel Mujica Lainez|Haroldo Conti
art|¿Quién escribió el guion de la historieta "El Eternauta"?|Héctor G. Oesterheld|Quino|Roberto Fontanarrosa|Dante Quinterno
art|¿Qué personaje creó Roberto Fontanarrosa?|Inodoro Pereyra|Mafalda|Patoruzú|Isidoro Cañones
art|¿Quién dirigió la película "Relatos salvajes"?|Damián Szifron|Juan José Campanella|Lucrecia Martel|Pablo Trapero
var|¿Cuál es el único mamífero capaz de volar de verdad?|El murciélago|La ardilla voladora|El colugo|El petauro del azúcar
var|¿Cuántas teclas tiene un piano estándar?|88|76|92|64
var|¿Qué significa la sigla HTML?|HyperText Markup Language|High Tech Modern Language|Hyper Transfer Mail Link|Home Tool Markup Language
var|¿En qué año salió a la venta el primer iPhone?|2007|2005|2010|2003
var|¿Qué número es MCMLXXXVI en números romanos?|1986|1966|1976|1996
var|¿Cuál es el animal terrestre más pesado?|El elefante africano|El rinoceronte blanco|El hipopótamo|La jirafa
var|¿Cuántas vértebras tiene el cuello de una jirafa?|7|12|20|5
var|¿En qué país se usó por primera vez el papel moneda?|China|Italia|Inglaterra|Egipto
var|¿Qué idioma tiene más hablantes nativos en el mundo?|Chino mandarín|Inglés|Español|Hindi
var|¿De qué fruta es la variedad "Hass"?|Palta|Mango|Pera|Manzana
var|¿Qué es un ñandú?|Un ave corredora|Un roedor|Un reptil|Un pez
var|¿Cuál es el roedor más grande del mundo?|El carpincho|El castor|La vizcacha|El coipo
var|¿Cuántos lados tiene un dodecágono?|12|10|20|8
var|¿Cuánto es 2 elevado a la 10?|1024|512|2048|1000
var|¿Qué invento patentó László Bíró en la Argentina en 1943?|La birome|El colectivo|El dulce de leche|El sifón
var|¿Qué sistema de identificación desarrolló Juan Vucetich?|Las huellas dactilares|El ADN|El reconocimiento facial|El iris
var|¿Qué bebida se elabora con agave azul?|Tequila|Pisco|Ron|Cachaça
var|¿Qué cereal es la base del risotto?|Arroz|Trigo|Cebada|Maíz
var|¿Cuál es el número primo más chico?|2|1|3|0
var|¿Cuánto suman los ángulos interiores de un triángulo?|180°|360°|90°|270°
var|¿Qué felino se llama "yaguareté" en guaraní?|El jaguar|El puma|El ocelote|El gato montés
var|¿Cuál es el ave nacional argentina?|El hornero|El cóndor|El ñandú|El chajá
var|¿Cuál es la flor nacional argentina?|El ceibo|El jacarandá|La rosa|El girasol
var|¿Qué árbol del Chaco es famoso por su madera durísima?|El quebracho|El ombú|El ceibo|El sauce
var|¿En qué unidad se mide la frecuencia?|Hercio (Hz)|Decibel|Newton|Joule
var|¿Qué lenguaje de programación tiene como logo una taza de café?|Java|Python|C++|Ruby
var|¿Cuántos bits tiene un byte?|8|4|16|10
var|¿Qué empresa desarrolló el sistema operativo Windows?|Microsoft|Apple|IBM|Google
var|¿Qué infusión fue declarada por ley "infusión nacional" argentina?|El mate|El té|El café|El mate cocido
var|¿Qué bebida fue declarada por ley "bebida nacional" argentina?|El vino|El fernet|La cerveza|La sidra
var|¿Qué mamífero terrestre tiene el embarazo más largo?|El elefante|La jirafa|El rinoceronte|El caballo
var|¿Cuántas caras tiene un icosaedro?|20|12|10|8
var|¿Qué unidad equivale aproximadamente a mil millones de bytes?|Gigabyte|Megabyte|Terabyte|Kilobyte
var|¿Qué número sigue en la serie 1, 1, 2, 3, 5, 8…?|13|11|12|10
`};
