// Acentos e idiomas. Cada acento: rasgos para imitarlo y frases para repetir [frase, lectura, traducción].
export const IDIOMAS = [
  { id: 'es', nombre: 'Español', saludo: 'Quiubo' },
  { id: 'en', nombre: 'Inglés', saludo: 'Hello' },
  { id: 'fr', nombre: 'Francés', saludo: 'Bonjour' },
  { id: 'it', nombre: 'Italiano', saludo: 'Ciao' },
  { id: 'th', nombre: 'Tailandés', saludo: 'สวัสดี' },
  { id: 'ko', nombre: 'Coreano', saludo: '안녕' },
];

const es = (id, nombre, voz, rasgos, frases, grupo) => ({ id, idioma: 'es', grupo, nombre, voz, rasgos, frases: frases.map(f => [f, '', '']) });
const CO = 'Colombia', AM = 'Otros países';

export const ACENTOS = [
  es('paisa', 'Paisa', 'es-CO', ['La s se hace con la punta de la lengua y suena cercana a una sh suave.', 'Usa vos: vos tenés, vení, mirá, contame.', 'La melodía sube y se alarga al final de la frase.', 'La y y la ll suenan marcadas.'],
    ['Entonces qué, mijo, ¿bien o qué?', 'Vení, parce, contame pues cómo te fue.', 'Eso está muy bacano, hombre.', 'Hágale pues, que nos coge la tarde.', 'Vos sabés que aquí se le atiende con mucho cariño.'], CO),
  es('rolo', 'Rolo', 'es-CO', ['Todas las s se pronuncian completas.', 'Usa usted hasta con los amigos.', 'Ritmo parejo, con finales cortos.', 'Vocales claras y volumen contenido.'],
    ['¿Quiubo, chino, qué más?', 'Severo plan, de una.', 'Qué pena con usted, ¿me regala un tinto?', 'Está haciendo un frío tenaz.', 'Camine y almorzamos, que tengo mucha hambre.'], CO),
  es('cachaco', 'Cachaco', 'es-CO', ['Es el bogotano tradicional: dicción cuidada y elegante.', 'La s nunca se pierde.', 'La rr puede sonar rozada, casi silbada.', 'Va despacio, con cortesía y un poco de ironía.'],
    ['Ala, ¿cómo le va? ¡Qué gusto verlo!', 'Mi querido amigo, está usted chirriadísimo.', '¿Le provoca un chocolatico santafereño?', 'Ala, qué vaina tan aburrida.', 'Siga, está en su casa.'], CO),
  es('pastuso', 'Pastuso', 'es-CO', ['La r y la rr se rozan, casi como una sh sonora.', 'Distingue ll de y: calle no suena igual que haya.', 'La s es clara y firme.', 'Las vocales sin acento se acortan. La melodía es suave.'],
    ['Achichay, qué frío que hace.', 'Achichucas, está caliente el café.', 'Venga, siéntese no más.', 'La calle está llena de lluvia.', 'El carro rojo corre por la carretera.'], CO),
  es('caleno', 'Caleño', 'es-CO', ['La n final se cierra como m: pan suena pam.', 'Usa vos, con mirá, ve y oís.', 'La s se ablanda, a veces como una h suave.', 'La frase es cantada y con vaivén.'],
    ['Oís, mirá, ve.', '¿Vos qué estás haciendo, ve?', 'Traé el pan y el champús.', 'Vení, bailemos salsa en Juanchito.', 'Mirá, vos sabés que Cali es Cali.'], CO),
  es('cartagenero', 'Cartagenero', 'es-CO', ['La r antes de consonante se funde y la duplica: verde suena vedde.', 'La s final se aspira o se cae.', 'La d entre vocales desaparece: cansao.', 'Ritmo rápido, con golpes secos.'],
    ['Ajá, ¿y entonces, mi hermano?', 'Eche, qué calor tan bravo.', 'La puerta verde está cargada.', "Vamos pa' Getsemaní más tarde.", 'Cógela suave, mi vale.'], CO),
  es('barranquillero', 'Barranquillero', 'es-CO', ['La s final se aspira: los amigos suena loh amigo.', 'La j es una h suave.', 'Usa tú, con confianza.', 'Melodía abierta y festiva. Duplica menos consonantes que el cartagenero.'],
    ['¡Eche, cuadro, qué fue!', 'Ajá, ¿y tú qué?', 'Quien lo vive es quien lo goza.', 'Nos vemos en la esquina a las seis.', 'Esto está bien bacano, cuadro.'], CO),
  es('costeno', 'Costeño', 'es-CO', ['Es la base común del Caribe colombiano.', 'La s final se aspira o se cae.', 'La n final suena atrás, en la garganta.', 'La d entre vocales se pierde: pescao.'],
    ['Ajá, ¿y qué más?', 'Estamos listos desde las seis.', 'Ven acá, siéntate un ratico.', '¿Dónde están los pelaos?', 'Vamos a comer mojarra frita con patacón.'], CO),
  es('santandereano', 'Santandereano', 'es-CO', ['Tono firme y directo, con golpes de voz.', 'Usa usted también en confianza.', 'La s se pronuncia completa.', 'Frases cortas, sin adornos.'],
    ['¿Quiubo, mano, qué hace?', 'Camine, mano, no se demore.', 'A mí me habla claro, sin rodeos.', "Ese man es muy arrecho pa' trabajar.", 'Venga le digo una cosa.'], CO),
  es('llanero', 'Llanero', 'es-CO', ['La s final se aspira.', 'Las vocales se abren y se alargan, como en el joropo.', 'La r final se debilita.', 'Habla sin afán, con aire de campo abierto.'],
    ['¿Cómo amaneció, camarita?', "Ensille el caballo, que nos vamos pa'l hato.", 'Esta sabana no tiene fin.', 'Cante un joropo, compa.', 'Se nos vino el aguacero encima.'], CO),
  es('isleno', 'Isleño', 'es-CO', ['Es el español de San Andrés, con huella del criollo raizal, que es una lengua propia.', 'La r se acerca a la inglesa.', 'El ritmo es del Caribe anglófono.', 'La s final es débil.'],
    ['Yo soy de la isla, de San Andrés.', 'Vamos a bañarnos al mar, man.', 'Esta tarde hacemos rondón en la playa.', 'Aquí todo el mundo se saluda.', 'El mar tiene siete colores.'], CO),
  es('mexicano', 'Mexicano', 'es-MX', ['Es el del centro del país.', 'La s es larga y clara.', 'Las vocales sin acento se encogen: pues suena ps.', 'La melodía sube y baja al cerrar la frase.'],
    ['¿Qué onda, güey, cómo andas?', 'Ahorita vengo, no me tardo.', 'Está bien padre tu chamarra.', '¿Mande? No te escuché.', 'Órale pues, nos vemos al rato.'], AM),
  es('venezolano', 'Venezolano', 'es-VE', ['Tiene como base el habla de Caracas.', 'La s final se aspira.', 'La n final suena atrás.', 'La d entre vocales se pierde: cansao.'],
    ['¿Qué fue, chamo, cómo está la vaina?', 'Eso está demasiado chévere.', "Épale, pana, vente pa' acá.", 'Nos comemos una arepa y seguimos.', 'Estoy cansado, vale.'], AM),
  es('panameno', 'Panameño', 'es-PA', ['La ch suena sh: muchacho, mushasho.', 'La s final se aspira.', 'Mezcla palabras del inglés.', 'Ritmo rápido y caribeño.'],
    ['¿Qué xopá, fren?', 'Ese muchacho vive en Chitré.', 'Vamos a tomar el diablo rojo.', '¡Chuleta, qué calor!', 'Chévere, nos vemos en la Cinta Costera.'], AM),
  es('puertorriqueno', 'Puertorriqueño', 'es-PR', ['La r al final de sílaba suena l: puerta, puelta.', 'La rr puede sonar atrás, en la garganta.', 'La s final se aspira.', 'La d entre vocales se pierde.'],
    ['¿Qué es la que hay, mano?', '¡Wepa, llegó mi gente!', 'Vamos a comer arroz con gandules.', '¡Ay, bendito, qué calor!', 'Me voy a janguear por la tarde.'], AM),
  es('cubano', 'Cubano', 'es-CU', ['La r antes de consonante se funde: porque suena poqque.', 'La s final se aspira o se cae.', 'La n final suena atrás.', 'Mucha energía en la primera parte de la frase.'],
    ['¿Qué bolá, asere?', 'Oye, chico, ven acá.', 'Porque aquí hace tremendo calor.', 'Dale, que se nos va la guagua.', 'El carnaval suena hasta tarde.'], AM),
  es('chileno', 'Chileno', 'es-CL', ['La s final se aspira.', 'La g y la j se adelantan: gente suena casi gyente.', 'El verbo cambia: estái, cachái, querí.', 'Va rápido, con finales agudos y mucho po.'],
    ['¿Cómo estái, po?', '¿Cachái o no cachái?', 'La gente llegó al tiro.', 'Ya, po, vamos a tomar once.', 'Sí, po, está bacán.'], AM),
  es('argentino', 'Argentino', 'es-AR', ['Es el de Buenos Aires.', 'La ll y la y suenan sh: calle, cashe.', 'Usa vos: tenés, vení, decime.', 'La melodía recuerda al italiano.'],
    ['Che, ¿vos cómo te llamás?', 'Yo ya llegué a la calle Lavalle.', 'Dale, vení y tomamos unos mates.', '¿Qué hacés, boludo?', 'Mirá qué lindo que está el día.'], AM),
  es('peruano', 'Peruano', 'es-PE', ['Es el de Lima.', 'Consonantes claras y vocales completas.', 'La s se ablanda solo antes de otra consonante.', 'Melodía suave, con pe o pues al cierre.'],
    ['Oe, causa, ¿qué fue?', 'Habla, pues, ¿vas?', 'Vamos por un ceviche bien fresquito.', 'Está bacán, pe.', 'Al toque regreso.'], AM),
  es('espanol', 'Español de España', 'es-ES', ['Es el del centro y norte.', 'La z y la c suave se hacen con la lengua entre los dientes.', 'La j raspa en la garganta.', 'La s se hace con la punta de la lengua. Usa vosotros.'],
    ['¿Qué tal, tíos? ¿Cómo estáis?', 'Cinco cervezas y unas aceitunas, por favor.', 'Vale, venga, nos vemos en la plaza.', 'El jefe trabaja los jueves.', '¿Habéis visto la última función?'], AM),

  { id: 'britanico', idioma: 'en', nombre: 'Británico', voz: 'en-GB', rasgos: ['La r solo suena antes de vocal: car termina en vocal larga.', 'En bath, ask y can\'t la a es larga y profunda.', 'La t de water se oye limpia.', 'La o de lot es corta y redonda.'],
    frases: [["I can't ask my father for the car after dark.", '', 'No le puedo pedir el carro a mi papá de noche.'], ['Could I have a bottle of water, please?', '', '¿Me da una botella de agua, por favor?'], ["The weather's rather lovely today, isn't it?", '', 'Hace un clima muy lindo hoy, ¿no?'], ["I've got a rehearsal at half past four.", '', 'Tengo ensayo a las cuatro y media.'], ["Not at all, don't worry about it.", '', 'Para nada, no te preocupes.']] },
  { id: 'americano', idioma: 'en', nombre: 'Americano', voz: 'en-US', rasgos: ['La r suena siempre, con la lengua recogida.', 'La t entre vocales se vuelve un toque rápido: water, wader.', 'En can\'t la a es abierta y al frente.', 'La o de lot se abre, cercana a una a.'],
    frases: [['Could I get a bottle of water?', '', '¿Me das una botella de agua?'], ['I have an audition later at the theater.', '', 'Tengo una audición más tarde en el teatro.'], ["I'd love to read it again with a different approach.", '', 'Me encantaría leerlo otra vez con otro enfoque.'], ["I can't believe you got the part!", '', '¡No puedo creer que te dieron el papel!'], ['What are you doing after rehearsal?', '', '¿Qué haces después del ensayo?']] },
  { id: 'australiano', idioma: 'en', nombre: 'Australiano', voz: 'en-AU', rasgos: ['La r final no suena.', 'La vocal de day se abre, cercana a ai.', 'La vocal de night se redondea, cercana a oi.', 'Las afirmaciones pueden subir al final, como preguntas.'],
    frases: [["G'day, mate, how's it going?", '', 'Hola, amigo, ¿cómo va todo?'], ['No worries, see you this arvo.', '', 'Tranquilo, nos vemos esta tarde.'], ["I'm heading to the beach today.", '', 'Hoy voy para la playa.'], ["It's a nice day for a barbie.", '', 'Es buen día para un asado.'], ['Reckon you could run that scene again?', '', '¿Crees que podrías repetir esa escena?']] },
  { id: 'frances', idioma: 'fr', nombre: 'Francés', voz: 'fr-FR', rasgos: ['La u se dice como una i con labios de beso.', 'La r nace en la garganta.', 'Las vocales nasales salen por la nariz, sin cerrar en n.', 'Muchas consonantes finales callan, y otras se enlazan con la palabra siguiente.'],
    frases: [['Bonjour, enchanté.', '', 'Hola, mucho gusto.'], ['Je suis acteur, chanteur et danseur.', '', 'Soy actor, cantante y bailarín.'], ['Je viens de Colombie.', '', 'Vengo de Colombia.'], ['Pouvez-vous parler plus lentement ?', '', '¿Puede hablar más despacio?'], ["Je voudrais un café, s'il vous plaît.", '', 'Quisiera un café, por favor.'], ['Merci beaucoup, à bientôt !', '', 'Muchas gracias, ¡hasta pronto!']] },
  { id: 'italiano', idioma: 'it', nombre: 'Italiano', voz: 'it-IT', rasgos: ['Las consonantes dobles se sostienen: notte, bello.', 'Las vocales finales siempre suenan.', 'Gli se parece a una ll antigua, y gn a la ñ.', 'La sílaba fuerte se alarga y la frase canta.'],
    frases: [['Ciao, piacere di conoscerti.', '', 'Hola, mucho gusto.'], ['Sono attore, cantante e ballerino.', '', 'Soy actor, cantante y bailarín.'], ['Vengo dalla Colombia.', '', 'Vengo de Colombia.'], ['Può parlare più lentamente?', '', '¿Puede hablar más despacio?'], ['Vorrei un caffè, per favore.', '', 'Quisiera un café, por favor.'], ['Grazie mille, a presto!', '', 'Mil gracias, ¡hasta pronto!']] },
  { id: 'tailandes', idioma: 'th', nombre: 'Tailandés', voz: 'th-TH', letras: true, rasgos: ['Tiene cinco tonos: medio, bajo, descendente, alto y ascendente. El tono cambia la palabra.', 'La vocal larga y la corta son distintas.', 'ph, th y kh son p, t y k con aire.', 'Las consonantes finales se cierran sin soltarse.'],
    frases: [['สวัสดีครับ', 'sà-wàt-dii khráp', 'Hola'], ['ผมเป็นนักแสดงครับ', 'phǒm pen nák-sà-dɛɛng khráp', 'Soy actor'], ['ผมมาจากโคลอมเบียครับ', 'phǒm maa jàak khoo-lɔm-bia khráp', 'Vengo de Colombia'], ['ยินดีที่ได้รู้จักครับ', 'yin-dii thîi dâi rúu-jàk khráp', 'Mucho gusto'], ['พูดช้า ๆ ได้ไหมครับ', 'phûut cháa cháa dâi mǎi khráp', '¿Puede hablar despacio?'], ['ขอบคุณมากครับ', 'khɔ̀ɔp khun mâak khráp', 'Muchas gracias']] },
  { id: 'coreano', idioma: 'ko', nombre: 'Coreano', voz: 'ko-KR', letras: true, rasgos: ['Hay tres series: suave, con aire y tensa, como ㄱ, ㅋ y ㄲ.', 'Eo es una o abierta. Eu se dice con labios estirados.', 'La consonante final se cierra sin soltarse.', 'La cortesía cambia el final del verbo.'],
    frases: [['안녕하세요', 'annyeonghaseyo', 'Hola'], ['저는 배우예요', 'jeoneun baeuyeyo', 'Soy actor'], ['콜롬비아에서 왔어요', 'kollombiaeseo wasseoyo', 'Vengo de Colombia'], ['만나서 반갑습니다', 'mannaseo bangapseumnida', 'Mucho gusto'], ['천천히 말해 주세요', 'cheoncheonhi malhae juseyo', 'Hable despacio, por favor'], ['정말 감사합니다', 'jeongmal gamsahamnida', 'Muchas gracias']] },
];

// Modos de la conversación en vivo.
export const MODOS = [
  { id: 'taller', nombre: 'Taller de acento', texto: 'Oyes una frase, la repites y te dice qué ajustar.', guion: 'Haz un taller de acento. Explica un solo rasgo en una frase, di un ejemplo corto con el acento y pide que lo repita. Escucha su audio y di con precisión qué sonido, ritmo o melodía ajustar. Repite máximo tres veces y pasa a otro rasgo.' },
  { id: 'charla', nombre: 'Conversar', texto: 'De lo que quieras, sin salir del acento.', guion: 'Conversa con naturalidad sobre su día, música, cine o teatro. Cada tres o cuatro turnos señala un solo ajuste de pronunciación o de lengua y sigue la charla.' },
  { id: 'escena', nombre: 'Escena', texto: 'Tú y otro personaje del lugar. Improvisen.', guion: 'Propón una situación cotidiana del lugar e improvisa una escena como personaje local. No la interrumpas para corregir. Al cerrar la escena da dos ajustes concretos.' },
  { id: 'casting', nombre: 'Casting', texto: 'Te piden otra toma. Con otro color.', guion: 'Eres director o directora de casting. Pide presentación, haz una pregunta y da una redirección actoral que exija sostener el acento o el idioma. Al final señala dos ajustes.' },
  { id: 'entrevista', nombre: 'Entrevista', texto: 'Por qué tú. Por qué ahora.', guion: 'Haz una entrevista exigente y amable para una maestría artística o un medio cultural: trayectoria, motivación, proyecto y trabajo en equipo. Una pregunta por turno.' },
];
export const NIVELES = ['Desde cero', 'A1', 'A2', 'B1', 'B2', 'C1'];
export const VOCES = ['Kore', 'Puck', 'Charon', 'Aoede', 'Zephyr', 'Sulafat'];
