/* Tutti frutti: palabras válidas por categoría (guion bajo = espacio) */
const TF_CATS=[
{id:'nom',name:'Nombre',icon:'🙂',w:`Alejandro Alberto Alicia Ana Andrés Andrea Antonio Agustín Agustina Adriana Alfredo Álvaro Amalia Ángel Ángela Aníbal Armando Arturo Aurora Axel Abril Adrián Ariel Alma Alba Amparo Antonella Analía Augusto Aldana Ailén Abel Ada Adela Aitana Alan Alexis Alfonso Ambar Amelia Anahí Araceli Ayelén
Beatriz Benjamín Bernardo Blanca Bruno Brenda Bárbara Belén Benito Braulio Bautista Bianca Brian Baltasar Bernarda Betina Brisa Bettina Berta Bernabé Blas Bonifacio Bartolomé
Carlos Carla Carolina Camila Cecilia César Claudia Clara Cristian Cristina Constanza Catalina Celeste Ciro Cintia Concepción Carmen Candela Cristóbal Clemente Cynthia Camilo Cayetano Celia Clarisa Corina Cecilio Cándido
Daniel Daniela David Diego Diana Dolores Domingo Dante Damián Débora Delfina Darío Dalma Denis Dora Dylan Dafne Delia Dina Dionisio Demián Dámaso
Eduardo Elena Emilio Emilia Enrique Ernesto Esteban Estela Eva Ezequiel Elsa Eugenia Emanuel Elías Esperanza Eliana Elisa Emma Ester Ernestina Eugenio Eloy Elvira Erika Estefanía Edgardo Eric Edith Encarnación Eusebio
Fernando Fernanda Federico Florencia Francisco Francisca Facundo Fabián Fabiana Felipe Fátima Flavia Franco Florencio Fausto Félix Fabio Fabricio Fermín Fidel Filomena Flora Franca Fiorella Fermina
Gabriel Gabriela Gonzalo Guillermo Gustavo Graciela Gerardo Gisela Gastón Germán Gloria Guadalupe Gregorio Gilberto Giuliana Gaspar Gael Gema Genaro Gervasio Gianluca Gimena Gladys Gregoria Griselda
Héctor Hugo Horacio Hernán Helena Hilda Humberto Hilario Homero Hortensia Haydée Heber Hebe Héctor Herminia Hipólito Hernando Hilda
Ignacio Inés Irene Isabel Iván Ismael Isaac Ivana Isidro Iris Ileana Ingrid Irma Isaías Ivo Ian Imanol Inmaculada Iara Ícaro Itatí
Juan Javier Jorge José Julia Julieta Julio Joaquín Josefina Juana Jimena Jazmín Jesús Jaime Julián Jonathan Jacinto Jeremías Joel Jacobo Jael Janet Jennifer Jessica Jonás Josué Judith Justina Justo
Karina Kevin Karen Karla Katia Kiara Karim Kalena Kamila
Laura Lucas Lucía Luis Leandro Lorena Lorenzo Luciana Leonardo Leticia Lidia Lisandro Lautaro Liliana Lourdes Luna Lola Luciano Lucio Lara Leonel Leila Lía Linda Lionel Lisa Lucrecia Ludmila Luisa Lucila
María Mario Marcos Martín Martina Marta Miguel Mónica Matías Mariano Marcela Mercedes Milagros Mateo Micaela Maximiliano Miriam Mauricio Magdalena Manuel Manuela Marina Malena Mía Mirta Moisés Morena Melina Melisa Máximo Marcelo
Nicolás Natalia Norma Néstor Noelia Nora Nahuel Nadia Norberto Nélida Nerea Nancy Nazareno Nicanor Nuria Nina Noemí Natanael Nehuén Nilda Noé Narciso Nazarena
Oscar Olga Omar Octavio Olivia Orlando Osvaldo Ofelia Oriana Otilia Oliverio Ornella Olivero Oriel Orestes Octavia Odila Osmar
Pablo Patricia Pedro Paula Paola Pilar Patricio Pascual Priscila Pía Paulina Perla Ponciano Paloma Pamela Paz Pascuala Porfirio Pura
Quintín Quirino Quique Quimey Quiroga
Roberto Raúl Ricardo Rosa Ramiro Rodrigo Rocío Romina Rubén Renata Ramón Rafael Rebeca Regina Raquel Rolando Rosario Roberta Rodolfo Rogelio Romeo Rosalía Rufino Ruth Ramona Reinaldo
Sebastián Sergio Silvia Sofía Santiago Sandra Susana Samuel Simón Soledad Sabrina Salvador Silvina Santino Selena Sara Saúl Sol Solange Stella Sonia Severino Segundo Sixto
Tomás Teresa Tatiana Tobías Teodoro Tamara Timoteo Tadeo Thiago Telma Tito Teo Tiziana Tiago Trinidad Tristán Tania Teófilo
Ulises Úrsula Uriel Ubaldo Umberto Ulrico
Valentina Valeria Víctor Vicente Verónica Virginia Vanesa Valentín Violeta Vera Victoria Vilma Vivian Viviana Vladimir Vito Valerio
Walter Wanda William Wilson
Ximena Xavier Xiomara
Yolanda Yamila Yanina Yésica Yael Yesenia Yamil Yair Yanet
Zoe Zulema Zacarías Zaira Zunilda Zenón Zoila`},
{id:'ani',name:'Animal',icon:'🐾',w:`águila abeja ardilla araña avestruz alce antílope armadillo almeja anguila atún alpaca avispa asno anaconda ajolote albatros alacrán avutarda anchoa
ballena búho burro búfalo babosa bisonte boa besugo bagre bacalao buitre benteveo becerro borrego berberecho
caballo cabra camello canguro castor cebra cerdo ciervo cocodrilo conejo cóndor cuervo carpincho chancho chimpancé chinchilla cisne cigüeña cangrejo calamar camaleón caracol cobra colibrí coyote cucaracha chita cordero calandria cotorra coatí comadreja chajá
delfín dromedario dingo dorado dragón_de_komodo dodo
elefante erizo escorpión escarabajo estrella_de_mar emú
foca flamenco faisán frailecillo
gato gallina gallo gorila garza gaviota gacela guepardo grillo gusano ganso guanaco golondrina gamba garrapata gavilán gecko gibón gorrión
hipopótamo hiena halcón hormiga hámster hurón hornero hipocampo
iguana impala insecto
jirafa jabalí jaguar jilguero jaguarundi jote
koala kiwi krill
león leopardo lobo loro lagarto lagartija langosta lechuza liebre llama lince lombriz libélula leopardo lémur langostino lenguado
mono murciélago mosca mosquito mapache mariposa medusa morsa mula mulita mandril marmota mirlo mantis mejillón merluza mofeta mangosta
nutria narval ñandú ñu
oso oveja orca ocelote ornitorrinco ostra oruga oca oso_hormiguero
perro pato pájaro paloma pantera pingüino puma pulpo pez perdiz pavo pelícano pejerrey piojo puercoespín pulga perezoso pollo pony potro panda piraña pecarí picaflor pulgón
quirquincho quetzal
rata ratón rana rinoceronte reno raya rémora ruiseñor
serpiente sapo salmón saltamontes sardina suricata salamandra sanguijuela surubí
tigre tortuga tiburón toro topo tucán tapir tarántula trucha tero termita tejón ternero tordo
urraca urubú
vaca víbora venado vicuña vizcacha
yegua yacaré yak yaguareté
zorro zorrino zancudo zorzal zebú`},
{id:'pai',name:'País',icon:'🌎',w:`Afganistán Albania Alemania Andorra Angola Arabia_Saudita Argelia Argentina Armenia Australia Austria Azerbaiyán
Bahamas Bangladés Bélgica Belice Benín Bielorrusia Bolivia Bosnia Botsuana Brasil Bulgaria Burkina_Faso Bután Birmania Baréin Barbados Burundi
Cabo_Verde Camboya Camerún Canadá Catar Chad Chile China Chipre Colombia Comoras Corea Costa_Rica Costa_de_Marfil Croacia Cuba Congo Checoslovaquia
Dinamarca Dominica
Ecuador Egipto El_Salvador Emiratos_Árabes Eritrea Eslovaquia Eslovenia España Estados_Unidos Estonia Etiopía Escocia
Filipinas Finlandia Fiyi Francia
Gabón Gambia Georgia Ghana Granada Grecia Guatemala Guinea Guyana Gales
Haití Honduras Hungría Holanda
India Indonesia Irak Irán Irlanda Islandia Israel Italia Inglaterra
Jamaica Japón Jordania
Kazajistán Kenia Kirguistán Kosovo Kuwait
Laos Letonia Líbano Liberia Libia Liechtenstein Lituania Luxemburgo Lesoto
Madagascar Malasia Malaui Maldivas Malí Malta Marruecos Mauricio Mauritania México Moldavia Mónaco Mongolia Montenegro Mozambique
Namibia Nepal Nicaragua Níger Nigeria Noruega Nueva_Zelanda
Omán
Países_Bajos Pakistán Panamá Paraguay Perú Polonia Portugal Puerto_Rico Papúa_Nueva_Guinea Palestina
Qatar
Reino_Unido República_Dominicana Rumania Rusia Ruanda República_Checa
Senegal Serbia Singapur Siria Somalia Sri_Lanka Sudáfrica Sudán Suecia Suiza Surinam Samoa San_Marino
Tailandia Tanzania Tayikistán Togo Tonga Trinidad_y_Tobago Túnez Turquía Turkmenistán Taiwán
Ucrania Uganda Uruguay Uzbekistán
Vanuatu Vaticano Venezuela Vietnam
Yemen Yibuti
Zambia Zimbabue`},
{id:'ciu',name:'Ciudad',icon:'🏙️',w:`Ámsterdam Atenas Asunción Arequipa Antofagasta Acapulco Avellaneda Azul Alicante Amberes Argel Atlanta Auckland Ayacucho Adelaida Almería Alta_Gracia Arica
Buenos_Aires Barcelona Berlín Bogotá Brasilia Bruselas Bariloche Bahía_Blanca Barranquilla Belo_Horizonte Bilbao Budapest Burdeos Boston Bangkok Belgrado Berna Bucarest Bucaramanga
Córdoba Caracas Cali Cartagena Cusco Concepción Comodoro_Rivadavia Corrientes Chicago Copenhague Cancún Curitiba Cochabamba Cádiz Caleta_Olivia Colonia Ciudad_de_México Chivilcoy Catamarca Campana Concordia Cuenca
Dublín Dallas Detroit Dakar Delhi Damasco Dubái Dresde Denver
Estambul Edimburgo Ensenada Esquel Escobar Encarnación El_Cairo El_Calafate Esperanza
Florencia Formosa Florianópolis Fortaleza Frankfurt Fráncfort Funes
Ginebra Granada Guadalajara Guayaquil Glasgow Génova Gualeguaychú Gotemburgo Goya General_Roca
Hamburgo Helsinki Houston Hong_Kong Huelva Hanói Hiroshima Hurlingham
Iquique Iquitos Ibiza Ibagué Ituzaingó Indianápolis Isfahán Inverness
Jujuy Jerusalén Johannesburgo Junín Jaén Jerez Jesús_María
Kiev Kioto Katmandú Kabul Karachi
Lima Londres Lisboa La_Paz La_Plata Los_Ángeles Lyon Luján Lanús Liverpool León Lomas_de_Zamora La_Rioja La_Habana Las_Vegas Lille
Madrid Montevideo Mendoza Medellín Mar_del_Plata Miami Milán Moscú Málaga Marsella Manchester Maracaibo Mérida Monterrey Múnich Montreal Melbourne Mumbai Morón Maldonado Merlo Mercedes Manaos
Nápoles Niza Nueva_York Neuquén Nueva_Delhi Nairobi Nantes Necochea Nueva_Orleans
Oslo Oporto Oruro Osaka Ottawa Oaxaca Olavarría Oxford Oviedo Orlando
París Praga Pekín Punta_del_Este Paraná Posadas Porto_Alegre Puebla Pamplona Palermo Pergamino Pilar Potosí Punta_Arenas Paysandú Pinamar
Quito Quilmes Querétaro Quebec
Roma Rosario Río_de_Janeiro Río_Gallegos Rawson Resistencia Rivera Rotterdam Rafaela Río_Cuarto Recife
Santiago Salta San_Juan San_Luis Santa_Fe Sevilla San_Pablo Sídney Seúl Shanghái Santa_Cruz Salvador Sucre Salamanca San_Francisco Santa_Rosa Santander Salto San_Rafael Sao_Paulo Estocolmo
Tokio Toronto Tucumán Tandil Trelew Tijuana Toledo Turín Trujillo Tarija Tigre Temuco Tarragona Tacna Tenerife
Ushuaia Ulán_Bator Utrecht
Valencia Venecia Viena Valparaíso Varsovia Viedma Vancouver Veracruz Villa_María Vigo Valladolid Viña_del_Mar Villa_Gesell
Yokohama Yakarta
Zárate Zaragoza Zúrich Zacatecas`},
{id:'fru',name:'Fruta o verdura',icon:'🍎',w:`ananá arándano acelga ajo apio alcaucil alcachofa aceituna arveja albahaca aguacate albaricoque almendra avellana achicoria
banana batata berenjena brócoli berro boniato brote
cereza ciruela coco cebolla calabaza choclo coliflor col chaucha champiñón castaña chirimoya caqui cebollino calabacín cayote chile coles_de_bruselas
damasco dátil durazno
espinaca espárrago endibia escarola
frutilla frambuesa frijol fresa feijoa
granada guayaba guinda grosella garbanzo guanábana
higo haba hinojo habichuela
jengibre jícama
kiwi kale kaki kinoto
limón lima lechuga lenteja lichi
manzana mandarina mango melón mora maracuyá membrillo maíz morrón mamón mburucuyá melocotón
naranja nabo níspero nuez nectarina
oliva orégano okra
pera palta papa pomelo papaya piña puerro pepino pimiento perejil pistacho pitahaya plátano pepinillo poroto
quinoto quinua
rabanito rábano repollo remolacha rúcula ruibarbo
sandía soja seta
tomate toronja tuna tamarindo topinambur
uva
verdeo
zanahoria zapallo zapallito zarzamora zapote zucchini`},
{id:'col',name:'Color',icon:'🎨',w:`amarillo azul anaranjado aguamarina añil ámbar azafrán
blanco bordó beige borravino bermellón
celeste coral carmesí canela cian crema cobre caoba castaño chocolate caqui champán cereza
dorado durazno
esmeralda escarlata
fucsia frambuesa
gris granate grafito
hueso habano
índigo
lila lavanda lima
marrón magenta morado malva mostaza marfil mandarina
negro naranja nácar
ocre oro oliva
púrpura plateado plata perla piel pistacho
rojo rosa rosado rubí
salmón sepia siena
turquesa terracota tostado
ultramar
verde violeta vino`},
{id:'pro',name:'Profesión',icon:'👷',w:`abogado actor arquitecto astronauta azafata albañil agricultor árbitro alfarero analista animador archivista arqueólogo artesano astrónomo auditor actriz administrativo
bombero barrendero bibliotecario biólogo bailarín barbero banquero buzo botánico bioquímico
carpintero cocinero contador cantante cartero carnicero chofer cirujano camarero cajero científico cerrajero comerciante costurera chef
dentista doctor diseñador director dibujante docente
enfermero electricista escritor economista escultor estilista entrenador empleado
futbolista farmacéutico físico fotógrafo fontanero florista filósofo
granjero geógrafo guía guardavidas guitarrista gasista geólogo gerente
herrero heladero historiador
ingeniero investigador intérprete informático ilustrador
jardinero juez joyero jockey
kinesiólogo
locutor lechero leñador
médico maestro mecánico músico mozo marinero modista matemático meteorólogo minero mesero
nutricionista niñera notario
odontólogo oculista obrero oficinista
profesor periodista policía pintor plomero piloto panadero psicólogo peluquero pescador portero poeta programador
químico quiropráctico
recepcionista relojero reportero
sastre secretario soldado sociólogo sereno
taxista traductor tornero tenista tapicero
urbanista
veterinario vendedor verdulero vigilante
zapatero zoólogo`},
{id:'com',name:'Comida',icon:'🍝',w:`asado arroz albóndigas alfajor arepa ajiaco ambrosía arroz_con_leche
bife buñuelo budín brownie bondiola burrito bagel
canelones churros chipá chorizo chocotorta choripán ceviche carbonada croquetas curry cazuela churrasco crepes
dulce_de_leche donas
empanadas ensalada escalope enchilada estofado
fideos flan fainá fugazza fajitas fugazzeta
guiso gnocchi guacamole galletitas gazpacho gelatina
hamburguesa helado huevos_fritos humita hummus
jamón
kebab
locro lasaña lentejas lomo
milanesa matambre mondongo medialunas mazamorra merengue mousse
nachos natilla ñoquis
omelette osobuco
pizza pastel_de_papa puchero panqueques paella polenta pollo_al_horno provoleta pan pochoclo pastafrola papas_fritas
queso quesadilla quiche
ravioles risotto rabas revuelto_gramajo
sopa sorrentinos sándwich salchicha sushi
tarta torta tallarines tamales tacos tortilla tiramisú tostado
vitel_toné vacío
zapallitos_rellenos`},
{id:'dep',name:'Deporte',icon:'⚽',w:`atletismo ajedrez automovilismo aerobic aikido arquería
básquet básquetbol baloncesto béisbol boxeo bádminton buceo bochas bowling
ciclismo canotaje carrera críquet curling
esgrima esquí escalada equitación
fútbol fútbol_americano
golf gimnasia
handball hockey hípica halterofilia
judo jabalina
karate kayak kitesurf
lucha
maratón motociclismo
natación
pádel polo pato patinaje paddle ping_pong paracaidismo
rugby remo
surf sóftbol skate snowboard squash
tenis taekwondo tiro triatlón
vóley voleibol vela
waterpolo windsurf
yoga`},
{id:'cue',name:'Parte del cuerpo',icon:'🖐️',w:`abdomen axila antebrazo arteria
boca brazo barbilla barriga bíceps
cabeza cara codo cuello cadera ceja corazón costilla columna cintura cerebro clavícula cráneo
dedo diente
espalda estómago esófago
frente fémur
garganta glúteo
hombro hueso hígado
intestino
lengua labio
mano mejilla muñeca muslo mentón músculo
nariz nuca nalga
oreja ojo ombligo oído
pie pierna pecho pestaña pelo pulmón pantorrilla párpado pulgar
rodilla riñón
tobillo talón tórax tendón
uña
vena vejiga`},
{id:'cos',name:'Cosa',icon:'📦',w:`anillo auto avión almohada alfombra anteojos armario aguja agenda antena abanico
botella bicicleta barco bolso billetera balde banco bombilla botón brújula bufanda
casa cama cuchara cuchillo celular computadora cartera cuaderno cepillo cortina cámara candado cinturón
dado destornillador disco
escoba espejo escalera estufa enchufe espada
foco florero frasco
guitarra gorra globo grifo guante
heladera hacha hilo horno
imán impresora
jarra jabón juguete
lápiz libro lámpara llave linterna
mesa mochila martillo micrófono maceta mate
navaja
olla
pelota perfume puerta plato peine paraguas
reloj radio regla
silla sillón sartén sobre
taza televisor teléfono tijera tenedor
vaso ventana vela valija
zapato zapatilla`},
];
