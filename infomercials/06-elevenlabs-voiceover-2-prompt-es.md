# Voz en off 2: instrucciones para ElevenLabs, «Más allá de la confianza en el hardware»

Generado por `scripts/gen-hardware-slides.py` a partir de `05-hardware-security-narration-es.md`. No lo edites a mano: cambia el guion y vuelve a ejecutarlo.
Una diapositiva = un clip. Mismo número de frases que el inglés, para que las imágenes caigan en su frase.

## 1. Voz

Voz: **Heidicheeks** (biblioteca de ElevenLabs, acento gallego suave), modelo **Eleven v4**. Toda la narración española de Elara usa esta voz. Eleven v4 no usa `<break>`: los clips instalados se generaron cambiando `<break time="1.0s" />` por `[pause]` y `0.6s` por `[short pause]` (ver `infomercials/Hardware-security/es/prompts-v4.json`). Si Heidicheeks dejara de estar disponible, una descripción de respaldo para Voices > Voice Design:

```
Un narrador sereno y maduro, con voz grave y cálida y acento neutro de España (castellano peninsular). Pausado y sin prisas, como un documental de ingeniería de alta gama: seguro sin sonar comercial, preciso sin sonar técnico, con dicción limpia y pausas naturales. Grabación de estudio con micrófono cercano, sin reverberación, sin ruido de fondo, sin música.
```

Dirección: cinematográfica, minimalista, con autoridad. Algo más lenta y grave que la voz en off 1; las preguntas del principio deben sonar abiertas, no retóricas.

## 2. Ajustes (iguales para todos los clips)

| Ajuste | Valor |
|---|---|
| Modelo | Eleven v4 (pausas con `[pause]` / `[short pause]`; en modelos v2 usa las etiquetas `<break>` tal cual) |
| Language | Spanish (si el modelo permite fijarlo) |
| Stability | 0,60 |
| Similarity | 0,80 |
| Style exaggeration | 0,10 |
| Speaker boost | activado |
| Speed | 0,90 |
| Salida | MP3 44,1 kHz 192 kbps (o WAV si vas a editar) |

Nombra los archivos `vo2-es-slide-01.mp3` a `vo2-es-slide-29.mp3` y ponlos en `public/audio/vo2/`. No hace falta recompilar: cada diapositiva reproduce su clip en cuanto existe el archivo. Si falta un clip español, suena el inglés de esa diapositiva; si tampoco existe, la diapositiva va con temporizador y subtítulos.

## 3. Pronunciación

| Palabra | Pronunciación | Nota |
|---|---|---|
| Elara | e-LA-ra | acento en la «la», como en el mito |
| firmware | «FÍRM-guer» | anglicismo; si la voz lo lee letra a letra, escribe «fírmuer» en el clip |
| hardware / software | «JÁRD-guer» / «SÓFT-guer» | pronunciación española habitual |
| internet | in-ter-NET | sin artículo, como en el guion |
| Elara Parallel Assembly | no aparece en este guion | |

## 4. Pausas

`<break time="1.0s" />` entre párrafos y uno más corto, de `0.6s`, entre los golpes de una enumeración («Menos funciones. Menos complejidad.»). No pongas pausas dentro de una frase. Demasiadas etiquetas en un clip pueden desestabilizar algunos modelos: si un clip largo (diapositivas 14, 20, 22) se acelera o mete ruidos, genéralo en dos mitades por un cambio de párrafo y únelas, o cambia las pausas de 0,6 s por puntos.

## 5. Clips (pega cada bloque por separado)

### 01. La pregunta incómoda  ·  `vo2-es-slide-01.mp3`

On-screen: *¿Y si no se puede confiar en el propio hardware?*

```
Todos los ordenadores del mundo se construyen sobre una suposición. <break time="1.0s" />

Que el hardware que hay bajo su sistema operativo se comportará exactamente como su fabricante pretendía. <break time="1.0s" />

Miles de millones de transistores. Miles de millones de conexiones microscópicas. Firmware propietario. Mecanismos internos sin documentar. <break time="1.0s" />

Y en algún lugar, por debajo de todo lo que vemos, unos enormes cimientos de confianza implícita. <break time="1.0s" />

Pero ¿qué ocurre cuando esa confianza está fuera de lugar? <break time="1.0s" />

¿Qué ocurre cuando la vulnerabilidad no está dentro de tu software, sino debajo de él?
```

### 02. Los cimientos invisibles  ·  `vo2-es-slide-02.mp3`

On-screen: *El componente con más privilegios suele ser el menos visible.*

```
La informática moderna depende de componentes que funcionan fuera de la vista de sus usuarios. <break time="1.0s" />

Procesadores de gestión. Controladores integrados. Firmware. Interfaces de periféricos. Mecanismos internos de comunicación. <break time="1.0s" />

Muchos de estos componentes funcionan con independencia del sistema operativo. <break time="1.0s" />

Algunos tienen capacidades que el sistema operativo no puede inspeccionar ni controlar por completo. <break time="1.0s" />

Esto crea una realidad incómoda. <break time="1.0s" />

El software de seguridad que protege tu ordenador puede depender, a su vez, de componentes que es incapaz de vigilar.
```

### 03. Los límites de la seguridad convencional  ·  `vo2-es-slide-03.mp3`

On-screen: *No se aseguran unos cimientos levantando muros más altos.*

```
Cortafuegos. Antivirus. Entornos aislados. Permisos de acceso. <break time="1.0s" />

Los mecanismos de seguridad convencionales protegen los entornos informáticos de las amenazas que están en posición de observar. <break time="1.0s" />

Pero un compromiso por debajo de esos mecanismos plantea un desafío completamente distinto. <break time="1.0s" />

Añadir otra capa de software no elimina necesariamente los privilegios del hardware que hay debajo. <break time="1.0s" />

Elara aborda este problema desde otra dirección. <break time="1.0s" />

En lugar de limitarse a reforzar los muros, Elara busca cambiar la arquitectura del propio edificio.
```

### 04. Otra filosofía de seguridad  ·  `vo2-es-slide-04.mp3`

On-screen: *No basta con impedir el compromiso. Hay que contener sus consecuencias.*

```
¿Y si la seguridad no dependiera por completo de demostrar que cada componente es de confianza? <break time="1.0s" />

¿Y si a un componente posiblemente comprometido se le pudieran quitar las capacidades que hacen valioso ese compromiso? <break time="1.0s" />

Una puerta trasera no es útil solo porque exista. <break time="1.0s" />

Su utilidad depende de lo que puede observar, de lo que puede influir y de lo que puede comunicar. <break time="1.0s" />

Elara busca restringir esas oportunidades de forma sistemática. <break time="1.0s" />

No suponiendo que se puede descubrir cada amenaza. <break time="1.0s" />

Sino diseñando un entorno en el que categorías enteras de amenazas tengan menos oportunidades de funcionar.
```

### 05. Soberanía computacional  ·  `vo2-es-slide-05.mp3`

On-screen: *Poder calcular no debe implicar automáticamente la autoridad para comunicar.*

```
En la informática convencional, el cálculo y la comunicación están profundamente entrelazados. <break time="1.0s" />

El mismo entorno básico que ejecuta las aplicaciones puede dar también acceso a redes, periféricos y servicios externos. <break time="1.0s" />

Elara separa estas responsabilidades. <break time="0.6s" />

Calcular es una capacidad. <break time="0.6s" />

Comunicar es otra. <break time="1.0s" />

Y la autoridad para hacer una nunca debería conceder automáticamente la autoridad para hacer la otra. <break time="1.0s" />

Esta separación es un principio fundamental de Elara.
```

### 06. Los cimientos aislados  ·  `vo2-es-slide-06.mp3`

On-screen: *Un sustrato base sin acceso directo a internet.*

```
En el corazón de la arquitectura virtual de Elara hay un entorno de cálculo aislado. <break time="1.0s" />

Al sustrato anfitrión se le priva, de forma intencionada, de conexión directa a internet. <break time="1.0s" />

No necesita una conexión de red corriente para cumplir sus funciones de cálculo. <break time="1.0s" />

Dentro de este entorno, la máquina virtual de Elara establece su propia arquitectura de comunicación controlada. <break time="1.0s" />

El sustrato subyacente aporta los recursos de cálculo. <break time="1.0s" />

Pero la comunicación externa pasa por una frontera establecida por separado. <break time="1.0s" />

El objetivo es sencillo. <break time="1.0s" />

Los cimientos no deberían tener un canal propio y sin restricciones hacia el exterior.
```

### 07. Presentamos el adaptador de hardware de confianza  ·  `vo2-es-slide-07.mp3`

On-screen: *La confianza empieza en una frontera física.*

```
Elara presenta un adaptador de hardware de confianza independiente. <break time="1.0s" />

Un dispositivo físico diseñado para establecer una frontera de comunicación protegida entre el núcleo de Elara y el mundo exterior. <break time="1.0s" />

En lugar de dejar que el sustrato base gestione las comunicaciones externas corrientes, Elara utiliza una interfaz dedicada. <break time="1.0s" />

El adaptador se convierte en un punto controlado de entrada y salida para la información protegida. <break time="1.0s" />

Un componente físico con una responsabilidad deliberadamente estrecha. <break time="1.0s" />

Menos funciones. <break time="0.6s" />

Menos complejidad. <break time="0.6s" />

Menos autoridad innecesaria.
```

### 08. Establecer la confianza  ·  `vo2-es-slide-08.mp3`

On-screen: *La confianza la establece la persona. No se hereda de la máquina.*

```
Antes de que pueda empezar la comunicación protegida, el núcleo de Elara y su adaptador de hardware de confianza deben establecer una relación criptográfica. <break time="1.0s" />

Elara introduce un mecanismo de emparejamiento dirigido por la persona. <break time="1.0s" />

En lugar de limitarse a escribir una contraseña corriente en un teclado convencional, el usuario interactúa con valores numéricos que se mueven de forma dinámica. <break time="1.0s" />

Esto crea una separación adicional entre las pulsaciones tradicionales y la información que representan. <break time="1.0s" />

Junto con un entorno de emparejamiento protegido, esta interacción sienta las bases de un túnel de comunicación cifrado. <break time="1.0s" />

La confianza ya no es solo una suposición invisible heredada del ordenador. <break time="1.0s" />

Se convierte en un acto deliberado de la persona.
```

### 09. El túnel dentro de la máquina  ·  `vo2-es-slide-09.mp3`

On-screen: *Transportar no tiene por qué significar acceder.*

```
Una vez establecida la relación criptográfica, la información puede viajar entre el núcleo de Elara y su adaptador de hardware de confianza por un túnel cifrado. <break time="1.0s" />

El sustrato base puede participar en el transporte de esa información. <break time="1.0s" />

Pero la arquitectura está diseñada para no convertir a ese sustrato en destinatario autorizado de la comunicación protegida. <break time="1.0s" />

Hay una diferencia fundamental entre transportar la información y entenderla. <break time="1.0s" />

Un componente puede ofrecer el transporte sin que se le confíe deliberadamente el significado de lo que transporta. <break time="1.0s" />

Elara convierte esa distinción en un principio de arquitectura.
```

### 10. Hacer impredecible la información  ·  `vo2-es-slide-10.mp3`

On-screen: *La misma acción no tiene por qué producir la misma representación externa.*

```
Un sistema de comunicación protegido debería hacer algo más que ocultar el contenido evidente de un mensaje. <break time="1.0s" />

Las acciones repetidas no deberían producir necesariamente patrones reconocibles en los datos cifrados. <break time="1.0s" />

Los mecanismos criptográficos modernos pueden hacer que una misma información produzca representaciones cifradas distintas en transmisiones sucesivas. <break time="1.0s" />

La autenticación puede impedir, además, que se acepten modificaciones no autorizadas. <break time="1.0s" />

La ambición es que el flujo de comunicación sea cada vez menos útil para observar, predecir, manipular o suplantar. <break time="1.0s" />

El sustrato base pasa a ser un portador de texto cifrado autenticado, no un participante previsto en la conversación.
```

### 11. Más allá del cifrado  ·  `vo2-es-slide-11.mp3`

On-screen: *Incluso el silencio puede revelar información.*

```
El cifrado protege el contenido de la comunicación. <break time="1.0s" />

Pero los propios patrones de comunicación pueden revelar información. <break time="1.0s" />

El tamaño de un mensaje. El momento de una transmisión. La frecuencia de la actividad. <break time="1.0s" />

La arquitectura de Elara ofrece una base sobre la que desarrollar más mecanismos de protección del tráfico. <break time="1.0s" />

Unidades de transmisión de tamaño fijo. Relleno. Tiempos controlados. Secuencias de sesión protegidas criptográficamente. <break time="1.0s" />

Estos mecanismos pueden reducir la información significativa que dejan ver los patrones de comunicación observables. <break time="1.0s" />

Porque proteger lo que se dice es solo una parte de proteger una conversación.
```

### 12. Proteger la interfaz humana  ·  `vo2-es-slide-12.mp3`

On-screen: *La protección debería empezar donde la información entra en la máquina.*

```
El teclado. El ratón. El micrófono. La cámara. <break time="1.0s" />

Son los puntos en los que la actividad humana se convierte en información digital. <break time="1.0s" />

Las arquitecturas tradicionales pueden exponer esta información a varios componentes intermedios antes de que llegue a su destino. <break time="1.0s" />

El concepto de puente de dispositivos de confianza de Elara busca proteger las comunicaciones de los periféricos compatibles más cerca de su origen físico. <break time="1.0s" />

La información puede cifrarse antes de entrar en el entorno anfitrión convencional y dirigirse a su destino autorizado dentro de Elara. <break time="1.0s" />

No hace falta entregar deliberadamente la entrada original al entorno intermedio. <break time="1.0s" />

La protección de la información debería empezar antes de que esa información viaje por una infraestructura potencialmente no fiable.
```

### 13. Autoridad física  ·  `vo2-es-slide-13.mp3`

On-screen: *Algunas decisiones de seguridad deberían estar fuera del software.*

```
Los permisos de software solo son tan fiables como el entorno encargado de hacerlos cumplir. <break time="1.0s" />

La filosofía de seguridad del hardware de Elara introduce la posibilidad de una autoridad física aplicada de forma independiente. <break time="1.0s" />

Un componente de hardware dedicado puede intervenir en decidir si una interfaz de comunicación o un periférico sensible está disponible siquiera. <break time="1.0s" />

Una cámara desconectada físicamente no se puede activar con una orden de software corriente. <break time="1.0s" />

Un micrófono sin alimentación eléctrica no puede grabar sonido. <break time="1.0s" />

Al sacar ciertas decisiones de seguridad del entorno de cálculo principal, Elara busca depender menos de que el software se vigile a sí mismo.
```

### 14. Revocación física  ·  `vo2-es-slide-14.mp3`

On-screen: *La persona conserva la última palabra para desconectar.*

```
Un adaptador de comunicación de confianza aporta algo que la seguridad definida solo por software no siempre puede dar. <break time="1.0s" />

Un punto de control tangible. <break time="1.0s" />

Retirar o desactivar la interfaz de comunicación de confianza puede revocar la conexión externa protegida. <break time="1.0s" />

El entorno de cálculo aislado puede seguir funcionando en local. <break time="1.0s" />

Pero su vía de comunicación designada deja de estar disponible. <break time="1.0s" />

Sin configuraciones complicadas de cortafuegos. <break time="1.0s" />

Sin depender de que una aplicación interprete correctamente un cambio de permisos. <break time="1.0s" />

Una acción física con una consecuencia que se ve directamente. <break time="1.0s" />

Siempre que las demás interfaces externas estén aisladas, la persona conserva la autoridad para desconectar.
```

### 15. Conectar lo aislado  ·  `vo2-es-slide-15.mp3`

On-screen: *Aislamiento no tiene por qué significar desconexión.*

```
Un ordenador aislado es valioso. <break time="1.0s" />

Pero el mundo moderno depende de la cooperación. <break time="1.0s" />

Elara extiende su arquitectura de comunicación protegida más allá de cada máquina. <break time="1.0s" />

Mediante túneles por internet autenticados y cifrados de forma independiente, distintos entornos Elara pueden comunicarse entre sí. <break time="1.0s" />

Cada entorno mantiene su propia frontera de seguridad. <break time="1.0s" />

Cada uno conserva su propia autoridad de comunicación. <break time="1.0s" />

Internet pasa a ser la infraestructura de transporte que conecta estos dominios de cálculo aislados. <break time="1.0s" />

No tiene por qué convertirse en una extensión sin restricciones de sus sustratos base.
```

### 16. Dominios de confianza independientes  ·  `vo2-es-slide-16.mp3`

On-screen: *Entornos conectados. Protegidos de forma independiente.*

```
Imagina miles de entornos Elara. <break time="1.0s" />

Hogares. Empresas. Centros de investigación. Centros de datos. Sistemas industriales. <break time="1.0s" />

Cada uno estableciendo por su cuenta sus propias fronteras de comunicación protegidas. <break time="1.0s" />

En lugar de ver la conectividad como un motivo para renunciar al aislamiento, Elara trata la conectividad controlada como una forma de extenderlo. <break time="1.0s" />

Una red de entornos de cálculo gobernados de forma individual. <break time="1.0s" />

Cada uno capaz de comunicarse. <break time="1.0s" />

Cada uno capaz de decidir por sí mismo qué comunicaciones acepta. <break time="1.0s" />

Y cada uno diseñado para preservar sus propias fronteras.
```

### 17. La identidad antes que la conectividad  ·  `vo2-es-slide-17.mp3`

On-screen: *Una conexión nunca debe confundirse con confianza.*

```
Poder llegar a otro ordenador no debería conceder automáticamente la autoridad para comunicarse con su entorno protegido. <break time="1.0s" />

Las identidades de dispositivo autenticadas permiten a los entornos Elara establecer con precisión con qué extremos quieren comunicarse. <break time="1.0s" />

Una conexión puede estar cifrada y, aun así, estar conectada con quien no es. <break time="1.0s" />

Por eso la identidad debe acompañar a la confidencialidad. <break time="1.0s" />

Toda relación protegida debería tener un origen identificable, un destino autorizado y una base criptográfica establecida de forma explícita. <break time="1.0s" />

La red ofrece el alcance. <break time="0.6s" />

Los extremos establecen la confianza.
```

### 18. El principio de exposición mínima  ·  `vo2-es-slide-18.mp3`

On-screen: *Ningún componente debería saber más de lo que necesita saber.*

```
La informática moderna concentra a menudo información, privilegios y responsabilidades dentro de entornos muy complejos. <break time="1.0s" />

La filosofía de Elara va en la dirección contraria. <break time="1.0s" />

Un componente de cálculo debería recibir la información necesaria para hacer su tarea. <break time="1.0s" />

Un componente de transporte debería recibir la información necesaria para entregar sus paquetes. <break time="1.0s" />

Un controlador de periféricos debería recibir solo la autoridad necesaria para manejar su dispositivo asignado. <break time="1.0s" />

Las responsabilidades deberían ser explícitas. <break time="0.6s" />

Los privilegios deberían ser limitados. <break time="1.0s" />

Y la exposición innecesaria debería tratarse como un defecto de arquitectura, no como un rasgo inevitable de la informática.
```

### 19. Neutralizar la vía de comunicación  ·  `vo2-es-slide-19.mp3`

On-screen: *Una puerta trasera sin un canal de comunicación utilizable pierde gran parte de su valor.*

```
Elara no afirma que se pueda identificar cada mecanismo oculto del hardware. <break time="1.0s" />

Tampoco afirma que el software pueda eliminar físicamente circuitos maliciosos de un procesador existente. <break time="1.0s" />

En cambio, Elara se ocupa de uno de los requisitos fundamentales de muchos compromisos controlados desde fuera. <break time="1.0s" />

La comunicación. <break time="1.0s" />

Un mecanismo diseñado para transmitir información necesita una vía de transmisión utilizable. <break time="1.0s" />

Un mecanismo diseñado para recibir instrucciones externas necesita una vía de recepción utilizable. <break time="1.0s" />

Al eliminar el acceso de comunicación corriente e introducir canales autenticados y controlados de forma independiente, Elara busca que esos mecanismos sean mucho más difíciles de explotar. <break time="1.0s" />

Puede que la posible puerta trasera siga existiendo. <break time="1.0s" />

Pero su capacidad de participar en una actividad coordinada desde fuera puede quedar limitada.
```

### 20. Romper la cadena de ataque  ·  `vo2-es-slide-20.mp3`

On-screen: *Un ataque tiene que tener éxito en más de una etapa.*

```
Un compromiso remoto del hardware que tenga éxito puede necesitar una secuencia de capacidades. <break time="1.0s" />

Acceso a la información. <break time="0.6s" />

Capacidad para interpretarla. <break time="0.6s" />

Capacidad para comunicarla. <break time="0.6s" />

Un destino capaz de recibirla. <break time="1.0s" />

Y, en algunos casos, un mecanismo externo capaz de devolver instrucciones. <break time="1.0s" />

Elara busca introducir barreras independientes a lo largo de esa secuencia. <break time="1.0s" />

Eliminar la autoridad de comunicación innecesaria. <break time="1.0s" />

Proteger los flujos de datos designados. <break time="1.0s" />

Autenticar los extremos. <break time="0.6s" />

Restringir las interfaces externas. <break time="1.0s" />

El objetivo no es confiar en una única defensa perfecta. <break time="1.0s" />

Es hacer que un ataque con éxito dependa de superar varias fronteras diseñadas de forma independiente.
```

### 21. Contener el compromiso  ·  `vo2-es-slide-21.mp3`

On-screen: *Un fallo no debería convertirse automáticamente en un fallo de todo el sistema.*

```
Ninguna arquitectura de seguridad seria debería depender de suponer que cada componente seguirá sin comprometer para siempre. <break time="1.0s" />

Las consecuencias de un fallo importan tanto como su probabilidad. <break time="1.0s" />

La filosofía de Elara es contener las responsabilidades dentro de dominios definidos de forma explícita. <break time="1.0s" />

Un fallo en un componente no debería dar automáticamente acceso sin restricciones a todos los demás. <break time="1.0s" />

Un extremo de comunicación comprometido no debería establecer automáticamente nuevas relaciones de confianza. <break time="1.0s" />

Una autenticación fallida no debería recurrir automáticamente a una conexión sin protección. <break time="1.0s" />

La seguridad no es solo impedir el fallo. <break time="1.0s" />

Es gestionar en qué se le permite convertirse al fallo.
```

### 22. Fallar cerrado  ·  `vo2-es-slide-22.mp3`

On-screen: *Cuando no se puede establecer la confianza, la comunicación debe detenerse.*

```
Muchos sistemas están diseñados para dar prioridad a la disponibilidad ininterrumpida. <break time="1.0s" />

Cuando un mecanismo falla, otro ocupa su lugar. <break time="1.0s" />

Pero en un entorno donde la seguridad es crítica, una alternativa sin protección puede socavar la misma protección para la que se diseñó el sistema. <break time="1.0s" />

Los mecanismos de comunicación protegida propuestos por Elara deberían fallar cerrados. <break time="1.0s" />

Una identidad no válida. <break time="0.6s" />

Un fallo de autenticación. <break time="0.6s" />

Una secuencia de comunicación inesperada. <break time="1.0s" />

La pérdida de la conexión con el hardware de confianza. <break time="1.0s" />

Estas situaciones deberían terminar o suspender la comunicación afectada, en lugar de rebajar su protección en silencio. <break time="1.0s" />

La disponibilidad es valiosa. <break time="1.0s" />

Pero no debería imponerse en silencio a la seguridad.
```

### 23. Reducir la base de cómputo de confianza  ·  `vo2-es-slide-23.mp3`

On-screen: *Cuanto menos tengas que confiar, más podrás verificar.*

```
Cada componente adicional al que se confía información sensible aumenta la complejidad de garantizar la seguridad. <break time="1.0s" />

Cada privilegio innecesario introduce otra posible oportunidad de compromiso. <break time="1.0s" />

Elara busca reducir al mínimo el número de componentes en los que hay que confiar de forma explícita. <break time="1.0s" />

Adaptadores dedicados con responsabilidades estrechas. <break time="0.6s" />

Interfaces de comunicación controladas. <break time="0.6s" />

Autenticación independiente. <break time="0.6s" />

Fronteras de ejecución claramente definidas. <break time="1.0s" />

El objetivo no es simplemente crear más software de seguridad. <break time="1.0s" />

Es reducir la cantidad de maquinaria de la que tiene que depender la seguridad. <break time="1.0s" />

Y hacer que esa maquinaria sea cada vez más adecuada para la inspección, la verificación y la auditoría independiente.
```

### 24. Seguridad mediante una arquitectura transparente  ·  `vo2-es-slide-24.mp3`

On-screen: *La seguridad debe poder demostrarse, no solo anunciarse.*

```
En última instancia, una arquitectura de seguridad tiene que ser capaz de responder a preguntas difíciles. <break time="1.0s" />

¿Qué componentes pueden acceder a la información? <break time="1.0s" />

¿Qué componentes pueden iniciar una comunicación? <break time="1.0s" />

¿Qué interfaces pueden transmitir datos? <break time="1.0s" />

¿Dónde se establecen las identidades criptográficas? <break time="1.0s" />

¿Qué ocurre cuando falla la autenticación? <break time="1.0s" />

Las fronteras de la arquitectura de Elara pretenden que estas preguntas sean cada vez más explícitas. <break time="1.0s" />

La ambición es dejar atrás una seguridad que depende de garantías generales y avanzar hacia una seguridad que se pueda describir mediante propiedades concretas y comprobables de forma independiente. <break time="1.0s" />

La confianza debería tener un lugar. <break time="1.0s" />

La autoridad debería tener una frontera. <break time="1.0s" />

Y ambas deberían tener una justificación.
```

### 25. De la arquitectura virtual al silicio propio  ·  `vo2-es-slide-25.mp3`

On-screen: *Primero la arquitectura. Después, el silicio.*

```
La arquitectura virtual de Elara es el comienzo de una progresión tecnológica más amplia. <break time="1.0s" />

Hoy, Elara puede desarrollar y demostrar su modelo de ejecución y comunicación sobre la infraestructura informática existente. <break time="1.0s" />

Mediante interfaces de hardware dedicadas e implementaciones en FPGA, más responsabilidades pueden pasar poco a poco a circuitos controlados de forma independiente. <break time="1.0s" />

La ambición última es implementar estos principios de arquitectura directamente en silicio propio de Elara. <break time="1.0s" />

Reduciendo la dependencia de los procesadores convencionales. <break time="1.0s" />

Reduciendo la necesidad de heredar mecanismos de ejecución opacos. <break time="1.0s" />

Y haciendo que las fronteras de seguridad formen parte de la arquitectura física del propio cálculo. <break time="1.0s" />

Elara no está desarrollando simplemente otra capa sobre la informática convencional. <break time="1.0s" />

Está desarrollando unos cimientos informáticos alternativos.
```

### 26. Más allá del ordenador convencional  ·  `vo2-es-slide-26.mp3`

On-screen: *Una arquitectura. Múltiples implementaciones físicas.*

```
La seguridad no debería exigir una filosofía completamente distinta para cada entorno informático. <break time="1.0s" />

De una estación de trabajo virtual a un dispositivo de hardware dedicado. <break time="1.0s" />

De un ordenador personal a un servidor empresarial. <break time="1.0s" />

De dispositivos aislados en el borde de la red a infraestructuras de cálculo a gran escala. <break time="1.0s" />

La ambición de Elara es llevar los mismos principios básicos de ejecución y comunicación a distintas implementaciones físicas. <break time="1.0s" />

El hardware puede evolucionar. <break time="0.6s" />

El rendimiento puede crecer. <break time="1.0s" />

Pero los principios de arquitectura que rigen la autoridad, la comunicación y el aislamiento deberían mantenerse.
```

### 27. Soberanía digital  ·  `vo2-es-slide-27.mp3`

On-screen: *Tu cálculo. Tu comunicación. Tu autoridad.*

```
La soberanía digital significa algo más que tener un ordenador. <break time="1.0s" />

Significa tener una autoridad real sobre lo que ese ordenador comunica. <break time="1.0s" />

Significa entender por dónde viaja la información. <break time="1.0s" />

Significa decidir qué dispositivos participan en su funcionamiento. <break time="1.0s" />

Y significa conservar la capacidad de retirar esa autoridad. <break time="1.0s" />

Elara busca establecer estas capacidades como propiedades de la arquitectura, no como funciones opcionales del software. <break time="1.0s" />

Porque la persona no debería ser solo usuaria de la infraestructura informática. <break time="1.0s" />

La persona debería ser quien la gobierna.
```

### 28. Unos nuevos cimientos de confianza  ·  `vo2-es-slide-28.mp3`

On-screen: *La seguridad no es la ausencia de amenazas. Es la limitación de su poder.*

```
El futuro de la informática segura no puede depender por completo de la esperanza de que cada fabricante, cada componente de firmware y cada transistor sigan siendo de confianza. <break time="1.0s" />

Tenemos que desarrollar arquitecturas que cuenten con la posibilidad de un compromiso. <break time="1.0s" />

Arquitecturas que separen el cálculo de la comunicación. <break time="1.0s" />

Arquitecturas que reduzcan la autoridad innecesaria. <break time="1.0s" />

Arquitecturas que establezcan fronteras deliberadas y controladas de forma independiente. <break time="1.0s" />

Elara busca transformar la seguridad: de una suposición sobre la máquina subyacente a una propiedad de cómo se construye el entorno informático. <break time="1.0s" />

No una confianza perfecta. <break time="0.6s" />

Una confianza controlada. <break time="0.6s" />

No una conectividad sin restricciones. <break time="0.6s" />

Una comunicación autorizada. <break time="1.0s" />

No la seguridad como algo añadido al final. <break time="1.0s" />

La seguridad como arquitectura.
```

### 29. ELARA  ·  `vo2-es-slide-29.mp3`

On-screen: *No te limites a confiar en la arquitectura. Diseña las fronteras de la confianza.*

```
Elara. <break time="1.0s" />

Unos cimientos distintos para la informática. <break time="1.0s" />

Una relación distinta con el hardware. <break time="1.0s" />

Una forma distinta de entender la confianza. <break time="1.0s" />

El futuro de la soberanía digital empieza en la arquitectura.
```

## 6. Revisión de las tomas

- Mantén el volumen y el ritmo parejos entre clips; repite un solo clip, no el conjunto.
- Las preguntas de las diapositivas 1 y 4 deben subir al final.
- Si una frase suena atropellada, baja Speed a 0,86 solo en ese clip o alarga su pausa.
- Las enumeraciones (diapositivas 2, 3, 11, 20, 22) deben sonar como golpes separados.

Duración prevista: unos 22.6 minutos (2700 palabras).

## 7. Hoja de tiempos (estimación a unas 2,6 palabras por segundo)

La presentación sitúa las imágenes en estos comienzos de frase; un clip real los ajusta a su duración, así que las pequeñas diferencias no importan.

### 01. La pregunta incómoda (39.31 s)

- `0:00.0` Todos los ordenadores del mundo se construyen sobre una suposición.
- `0:05.4` Que el hardware que hay bajo su sistema operativo se comportará exactamente como su fabricante pretendía.
- `0:12.5` Miles de millones de transistores.
- `0:15.0` Miles de millones de conexiones microscópicas.
- `0:18.2` Firmware propietario.
- `0:19.9` Mecanismos internos sin documentar.
- `0:22.9` Y en algún lugar, por debajo de todo lo que vemos, unos enormes cimientos de confianza implícita.
- `0:29.7` Pero ¿qué ocurre cuando esa confianza está fuera de lugar?
- `0:34.2` ¿Qué ocurre cuando la vulnerabilidad no está dentro de tu software, sino debajo de él?

### 02. Los cimientos invisibles (36.6 s)

- `0:00.0` La informática moderna depende de componentes que funcionan fuera de la vista de sus usuarios.
- `0:06.3` Procesadores de gestión.
- `0:08.1` Controladores integrados.
- `0:09.9` Firmware.
- `0:10.9` Interfaces de periféricos.
- `0:12.8` Mecanismos internos de comunicación.
- `0:15.7` Muchos de estos componentes funcionan con independencia del sistema operativo.
- `0:20.6` Algunos tienen capacidades que el sistema operativo no puede inspeccionar ni controlar por completo.
- `0:26.8` Esto crea una realidad incómoda.
- `0:29.5` El software de seguridad que protege tu ordenador puede depender, a su vez, de componentes que es incapaz de vigilar.

### 03. Los límites de la seguridad convencional (35.71 s)

- `0:00.0` Cortafuegos.
- `0:01.2` Antivirus.
- `0:02.2` Entornos aislados.
- `0:03.8` Permisos de acceso.
- `0:06.0` Los mecanismos de seguridad convencionales protegen los entornos informáticos de las amenazas que están en posición de observar.
- `0:13.7` Pero un compromiso por debajo de esos mecanismos plantea un desafío completamente distinto.
- `0:20.0` Añadir otra capa de software no elimina necesariamente los privilegios del hardware que hay debajo.
- `0:26.2` Elara aborda este problema desde otra dirección.
- `0:29.8` En lugar de limitarse a reforzar los muros, Elara busca cambiar la arquitectura del propio edificio.

### 04. Otra filosofía de seguridad (38.27 s)

- `0:00.0` ¿Y si la seguridad no dependiera por completo de demostrar que cada componente es de confianza?
- `0:06.5` ¿Y si a un componente posiblemente comprometido se le pudieran quitar las capacidades que hacen valioso ese compromiso?
- `0:14.3` Una puerta trasera no es útil solo porque exista.
- `0:18.1` Su utilidad depende de lo que puede observar, de lo que puede influir y de lo que puede comunicar.
- `0:24.2` Elara busca restringir esas oportunidades de forma sistemática.
- `0:28.6` No suponiendo que se puede descubrir cada amenaza.
- `0:31.9` Sino diseñando un entorno en el que categorías enteras de amenazas tengan menos oportunidades de funcionar.

### 05. Soberanía computacional (32.03 s)

- `0:00.0` En la informática convencional, el cálculo y la comunicación están profundamente entrelazados.
- `0:07.0` El mismo entorno básico que ejecuta las aplicaciones puede dar también acceso a redes, periféricos y servicios externos.
- `0:15.0` Elara separa estas responsabilidades.
- `0:18.2` Calcular es una capacidad.
- `0:20.5` Comunicar es otra.
- `0:22.4` Y la autoridad para hacer una nunca debería conceder automáticamente la autoridad para hacer la otra.
- `0:28.6` Esta separación es un principio fundamental de Elara.

### 06. Los cimientos aislados (40.75 s)

- `0:00.0` En el corazón de la arquitectura virtual de Elara hay un entorno de cálculo aislado.
- `0:06.0` Al sustrato anfitrión se le priva, de forma intencionada, de conexión directa a internet.
- `0:12.1` No necesita una conexión de red corriente para cumplir sus funciones de cálculo.
- `0:17.1` Dentro de este entorno, la máquina virtual de Elara establece su propia arquitectura de comunicación controlada.
- `0:24.5` El sustrato subyacente aporta los recursos de cálculo.
- `0:28.4` Pero la comunicación externa pasa por una frontera establecida por separado.
- `0:33.5` El objetivo es sencillo.
- `0:35.7` Los cimientos no deberían tener un canal propio y sin restricciones hacia el exterior.

### 07. Presentamos el adaptador de hardware de confianza (37.8 s)

- `0:00.0` Elara presenta un adaptador de hardware de confianza independiente.
- `0:04.9` Un dispositivo físico diseñado para establecer una frontera de comunicación protegida entre el núcleo de Elara y el mundo exterior.
- `0:13.3` En lugar de dejar que el sustrato base gestione las comunicaciones externas corrientes, Elara utiliza una interfaz dedicada.
- `0:21.6` El adaptador se convierte en un punto controlado de entrada y salida para la información protegida.
- `0:27.4` Un componente físico con una responsabilidad deliberadamente estrecha.
- `0:32.3` Menos funciones.
- `0:34.2` Menos complejidad.
- `0:35.8` Menos autoridad innecesaria.

### 08. Establecer la confianza (48.35 s)

- `0:00.0` Antes de que pueda empezar la comunicación protegida, el núcleo de Elara y su adaptador de hardware de confianza deben establecer una relación criptográfica.
- `0:10.6` Elara introduce un mecanismo de emparejamiento dirigido por la persona.
- `0:15.7` En lugar de limitarse a escribir una contraseña corriente en un teclado convencional, el usuario interactúa con valores numéricos que se mueven de forma dinámica.
- `0:25.6` Esto crea una separación adicional entre las pulsaciones tradicionales y la información que representan.
- `0:32.5` Junto con un entorno de emparejamiento protegido, esta interacción sienta las bases de un túnel de comunicación cifrado.
- `0:40.2` La confianza ya no es solo una suposición invisible heredada del ordenador.
- `0:45.4` Se convierte en un acto deliberado de la persona.

### 09. El túnel dentro de la máquina (39.89 s)

- `0:00.0` Una vez establecida la relación criptográfica, la información puede viajar entre el núcleo de Elara y su adaptador de hardware de confianza por un túnel cifrado.
- `0:10.6` El sustrato base puede participar en el transporte de esa información.
- `0:15.4` Pero la arquitectura está diseñada para no convertir a ese sustrato en destinatario autorizado de la comunicación protegida.
- `0:23.2` Hay una diferencia fundamental entre transportar la información y entenderla.
- `0:28.9` Un componente puede ofrecer el transporte sin que se le confíe deliberadamente el significado de lo que transporta.
- `0:36.1` Elara convierte esa distinción en un principio de arquitectura.

### 10. Hacer impredecible la información (46.03 s)

- `0:00.0` Un sistema de comunicación protegido debería hacer algo más que ocultar el contenido evidente de un mensaje.
- `0:07.3` Las acciones repetidas no deberían producir necesariamente patrones reconocibles en los datos cifrados.
- `0:14.5` Los mecanismos criptográficos modernos pueden hacer que una misma información produzca representaciones cifradas distintas en transmisiones sucesivas.
- `0:24.1` La autenticación puede impedir, además, que se acepten modificaciones no autorizadas.
- `0:30.4` La ambición es que el flujo de comunicación sea cada vez menos útil para observar, predecir, manipular o suplantar.
- `0:38.9` El sustrato base pasa a ser un portador de texto cifrado autenticado, no un participante previsto en la conversación.

### 11. Más allá del cifrado (42.68 s)

- `0:00.0` El cifrado protege el contenido de la comunicación.
- `0:04.1` Pero los propios patrones de comunicación pueden revelar información.
- `0:08.8` El tamaño de un mensaje.
- `0:10.5` El momento de una transmisión.
- `0:12.6` La frecuencia de la actividad.
- `0:15.1` La arquitectura de Elara ofrece una base sobre la que desarrollar más mecanismos de protección del tráfico.
- `0:21.7` Unidades de transmisión de tamaño fijo.
- `0:24.3` Relleno.
- `0:25.3` Tiempos controlados.
- `0:26.8` Secuencias de sesión protegidas criptográficamente.
- `0:30.7` Estos mecanismos pueden reducir la información significativa que dejan ver los patrones de comunicación observables.
- `0:38.0` Porque proteger lo que se dice es solo una parte de proteger una conversación.

### 12. Proteger la interfaz humana (50.6 s)

- `0:00.0` El teclado.
- `0:01.2` El ratón.
- `0:02.3` El micrófono.
- `0:03.5` La cámara.
- `0:05.6` Son los puntos en los que la actividad humana se convierte en información digital.
- `0:11.1` Las arquitecturas tradicionales pueden exponer esta información a varios componentes intermedios antes de que llegue a su destino.
- `0:19.0` El concepto de puente de dispositivos de confianza de Elara busca proteger las comunicaciones de los periféricos compatibles más cerca de su origen físico.
- `0:29.0` La información puede cifrarse antes de entrar en el entorno anfitrión convencional y dirigirse a su destino autorizado dentro de Elara.
- `0:37.6` No hace falta entregar deliberadamente la entrada original al entorno intermedio.
- `0:43.0` La protección de la información debería empezar antes de que esa información viaje por una infraestructura potencialmente no fiable.

### 13. Autoridad física (43.23 s)

- `0:00.0` Los permisos de software solo son tan fiables como el entorno encargado de hacerlos cumplir.
- `0:06.3` La filosofía de seguridad del hardware de Elara introduce la posibilidad de una autoridad física aplicada de forma independiente.
- `0:14.9` Un componente de hardware dedicado puede intervenir en decidir si una interfaz de comunicación o un periférico sensible está disponible siquiera.
- `0:24.0` Una cámara desconectada físicamente no se puede activar con una orden de software corriente.
- `0:30.2` Un micrófono sin alimentación eléctrica no puede grabar sonido.
- `0:34.9` Al sacar ciertas decisiones de seguridad del entorno de cálculo principal, Elara busca depender menos de que el software se vigile a sí mismo.

### 14. Revocación física (45.24 s)

- `0:00.0` Un adaptador de comunicación de confianza aporta algo que la seguridad definida solo por software no siempre puede dar.
- `0:07.9` Un punto de control tangible.
- `0:10.8` Retirar o desactivar la interfaz de comunicación de confianza puede revocar la conexión externa protegida.
- `0:17.7` El entorno de cálculo aislado puede seguir funcionando en local.
- `0:21.7` Pero su vía de comunicación designada deja de estar disponible.
- `0:26.0` Sin configuraciones complicadas de cortafuegos.
- `0:29.4` Sin depender de que una aplicación interprete correctamente un cambio de permisos.
- `0:34.6` Una acción física con una consecuencia que se ve directamente.
- `0:39.0` Siempre que las demás interfaces externas estén aisladas, la persona conserva la autoridad para desconectar.

### 15. Conectar lo aislado (39.97 s)

- `0:00.0` Un ordenador aislado es valioso.
- `0:03.7` Pero el mundo moderno depende de la cooperación.
- `0:07.3` Elara extiende su arquitectura de comunicación protegida más allá de cada máquina.
- `0:12.9` Mediante túneles por internet autenticados y cifrados de forma independiente, distintos entornos Elara pueden comunicarse entre sí.
- `0:21.3` Cada entorno mantiene su propia frontera de seguridad.
- `0:25.0` Cada uno conserva su propia autoridad de comunicación.
- `0:28.8` Internet pasa a ser la infraestructura de transporte que conecta estos dominios de cálculo aislados.
- `0:35.0` No tiene por qué convertirse en una extensión sin restricciones de sus sustratos base.

### 16. Dominios de confianza independientes (39.31 s)

- `0:00.0` Imagina miles de entornos Elara.
- `0:03.0` Hogares.
- `0:03.9` Empresas.
- `0:04.9` Centros de investigación.
- `0:06.4` Centros de datos.
- `0:07.7` Sistemas industriales.
- `0:09.8` Cada uno estableciendo por su cuenta sus propias fronteras de comunicación protegidas.
- `0:15.6` En lugar de ver la conectividad como un motivo para renunciar al aislamiento, Elara trata la conectividad controlada como una forma de extenderlo.
- `0:24.6` Una red de entornos de cálculo gobernados de forma individual.
- `0:28.7` Cada uno capaz de comunicarse.
- `0:31.2` Cada uno capaz de decidir por sí mismo qué comunicaciones acepta.
- `0:35.6` Y cada uno diseñado para preservar sus propias fronteras.

### 17. La identidad antes que la conectividad (42.03 s)

- `0:00.0` Poder llegar a otro ordenador no debería conceder automáticamente la autoridad para comunicarse con su entorno protegido.
- `0:08.2` Las identidades de dispositivo autenticadas permiten a los entornos Elara establecer con precisión con qué extremos quieren comunicarse.
- `0:17.2` Una conexión puede estar cifrada y, aun así, estar conectada con quien no es.
- `0:22.8` Por eso la identidad debe acompañar a la confidencialidad.
- `0:27.1` Toda relación protegida debería tener un origen identificable, un destino autorizado y una base criptográfica establecida de forma explícita.
- `0:36.7` La red ofrece el alcance.
- `0:39.4` Los extremos establecen la confianza.

### 18. El principio de exposición mínima (46.11 s)

- `0:00.0` La informática moderna concentra a menudo información, privilegios y responsabilidades dentro de entornos muy complejos.
- `0:08.6` La filosofía de Elara va en la dirección contraria.
- `0:12.5` Un componente de cálculo debería recibir la información necesaria para hacer su tarea.
- `0:18.1` Un componente de transporte debería recibir la información necesaria para entregar sus paquetes.
- `0:24.2` Un controlador de periféricos debería recibir solo la autoridad necesaria para manejar su dispositivo asignado.
- `0:31.6` Las responsabilidades deberían ser explícitas.
- `0:35.4` Los privilegios deberían ser limitados.
- `0:38.7` Y la exposición innecesaria debería tratarse como un defecto de arquitectura, no como un rasgo inevitable de la informática.

### 19. Neutralizar la vía de comunicación (54.36 s)

- `0:00.0` Elara no afirma que se pueda identificar cada mecanismo oculto del hardware.
- `0:05.5` Tampoco afirma que el software pueda eliminar físicamente circuitos maliciosos de un procesador existente.
- `0:12.1` En cambio, Elara se ocupa de uno de los requisitos fundamentales de muchos compromisos controlados desde fuera.
- `0:18.9` La comunicación.
- `0:20.8` Un mecanismo diseñado para transmitir información necesita una vía de transmisión utilizable.
- `0:26.9` Un mecanismo diseñado para recibir instrucciones externas necesita una vía de recepción utilizable.
- `0:33.7` Al eliminar el acceso de comunicación corriente e introducir canales autenticados y controlados de forma independiente, Elara busca que esos mecanismos sean mucho más difíciles de explotar.
- `0:45.5` Puede que la posible puerta trasera siga existiendo.
- `0:48.9` Pero su capacidad de participar en una actividad coordinada desde fuera puede quedar limitada.

### 20. Romper la cadena de ataque (48.67 s)

- `0:00.0` Un compromiso remoto del hardware que tenga éxito puede necesitar una secuencia de capacidades.
- `0:06.9` Acceso a la información.
- `0:09.2` Capacidad para interpretarla.
- `0:11.5` Capacidad para comunicarla.
- `0:13.8` Un destino capaz de recibirla.
- `0:16.3` Y, en algunos casos, un mecanismo externo capaz de devolver instrucciones.
- `0:21.7` Elara busca introducir barreras independientes a lo largo de esa secuencia.
- `0:26.9` Eliminar la autoridad de comunicación innecesaria.
- `0:30.5` Proteger los flujos de datos designados.
- `0:33.4` Autenticar los extremos.
- `0:35.6` Restringir las interfaces externas.
- `0:38.6` El objetivo no es confiar en una única defensa perfecta.
- `0:42.7` Es hacer que un ataque con éxito dependa de superar varias fronteras diseñadas de forma independiente.

### 21. Contener el compromiso (47.23 s)

- `0:00.0` Ninguna arquitectura de seguridad seria debería depender de suponer que cada componente seguirá sin comprometer para siempre.
- `0:08.4` Las consecuencias de un fallo importan tanto como su probabilidad.
- `0:13.1` La filosofía de Elara es contener las responsabilidades dentro de dominios definidos de forma explícita.
- `0:20.1` Un fallo en un componente no debería dar automáticamente acceso sin restricciones a todos los demás.
- `0:26.8` Un extremo de comunicación comprometido no debería establecer automáticamente nuevas relaciones de confianza.
- `0:34.0` Una autenticación fallida no debería recurrir automáticamente a una conexión sin protección.
- `0:40.5` La seguridad no es solo impedir el fallo.
- `0:43.9` Es gestionar en qué se le permite convertirse al fallo.

### 22. Fallar cerrado (49.24 s)

- `0:00.0` Muchos sistemas están diseñados para dar prioridad a la disponibilidad ininterrumpida.
- `0:05.9` Cuando un mecanismo falla, otro ocupa su lugar.
- `0:09.9` Pero en un entorno donde la seguridad es crítica, una alternativa sin protección puede socavar la misma protección para la que se diseñó el sistema.
- `0:19.1` Los mecanismos de comunicación protegida propuestos por Elara deberían fallar cerrados.
- `0:25.0` Una identidad no válida.
- `0:27.4` Un fallo de autenticación.
- `0:29.4` Una secuencia de comunicación inesperada.
- `0:32.3` La pérdida de la conexión con el hardware de confianza.
- `0:36.1` Estas situaciones deberían terminar o suspender la comunicación afectada, en lugar de rebajar su protección en silencio.
- `0:43.7` La disponibilidad es valiosa.
- `0:46.3` Pero no debería imponerse en silencio a la seguridad.

### 23. Reducir la base de cómputo de confianza (49.71 s)

- `0:00.0` Cada componente adicional al que se confía información sensible aumenta la complejidad de garantizar la seguridad.
- `0:07.5` Cada privilegio innecesario introduce otra posible oportunidad de compromiso.
- `0:13.0` Elara busca reducir al mínimo el número de componentes en los que hay que confiar de forma explícita.
- `0:19.6` Adaptadores dedicados con responsabilidades estrechas.
- `0:23.7` Interfaces de comunicación controladas.
- `0:27.0` Autenticación independiente.
- `0:29.5` Fronteras de ejecución claramente definidas.
- `0:33.1` El objetivo no es simplemente crear más software de seguridad.
- `0:37.5` Es reducir la cantidad de maquinaria de la que tiene que depender la seguridad.
- `0:42.5` Y hacer que esa maquinaria sea cada vez más adecuada para la inspección, la verificación y la auditoría independiente.

### 24. Seguridad mediante una arquitectura transparente (52.61 s)

- `0:00.0` En última instancia, una arquitectura de seguridad tiene que ser capaz de responder a preguntas difíciles.
- `0:07.0` ¿Qué componentes pueden acceder a la información?
- `0:10.4` ¿Qué componentes pueden iniciar una comunicación?
- `0:14.1` ¿Qué interfaces pueden transmitir datos?
- `0:17.1` ¿Dónde se establecen las identidades criptográficas?
- `0:20.8` ¿Qué ocurre cuando falla la autenticación?
- `0:23.8` Las fronteras de la arquitectura de Elara pretenden que estas preguntas sean cada vez más explícitas.
- `0:30.6` La ambición es dejar atrás una seguridad que depende de garantías generales y avanzar hacia una seguridad que se pueda describir mediante propiedades concretas y comprobables de forma independiente.
- `0:43.1` La confianza debería tener un lugar.
- `0:46.3` La autoridad debería tener una frontera.
- `0:49.6` Y ambas deberían tener una justificación.

### 25. De la arquitectura virtual al silicio propio (56.84 s)

- `0:00.0` La arquitectura virtual de Elara es el comienzo de una progresión tecnológica más amplia.
- `0:06.7` Hoy, Elara puede desarrollar y demostrar su modelo de ejecución y comunicación sobre la infraestructura informática existente.
- `0:14.9` Mediante interfaces de hardware dedicadas e implementaciones en FPGA, más responsabilidades pueden pasar poco a poco a circuitos controlados de forma independiente.
- `0:26.2` La ambición última es implementar estos principios de arquitectura directamente en silicio propio de Elara.
- `0:33.2` Reduciendo la dependencia de los procesadores convencionales.
- `0:37.2` Reduciendo la necesidad de heredar mecanismos de ejecución opacos.
- `0:41.6` Y haciendo que las fronteras de seguridad formen parte de la arquitectura física del propio cálculo.
- `0:47.7` Elara no está desarrollando simplemente otra capa sobre la informática convencional.
- `0:53.0` Está desarrollando unos cimientos informáticos alternativos.

### 26. Más allá del ordenador convencional (41.8 s)

- `0:00.0` La seguridad no debería exigir una filosofía completamente distinta para cada entorno informático.
- `0:07.2` De una estación de trabajo virtual a un dispositivo de hardware dedicado.
- `0:12.1` De un ordenador personal a un servidor empresarial.
- `0:16.0` De dispositivos aislados en el borde de la red a infraestructuras de cálculo a gran escala.
- `0:22.1` La ambición de Elara es llevar los mismos principios básicos de ejecución y comunicación a distintas implementaciones físicas.
- `0:30.2` El hardware puede evolucionar.
- `0:32.8` El rendimiento puede crecer.
- `0:35.2` Pero los principios de arquitectura que rigen la autoridad, la comunicación y el aislamiento deberían mantenerse.

### 27. Soberanía digital (39.24 s)

- `0:00.0` La soberanía digital significa algo más que tener un ordenador.
- `0:04.9` Significa tener una autoridad real sobre lo que ese ordenador comunica.
- `0:10.2` Significa entender por dónde viaja la información.
- `0:14.2` Significa decidir qué dispositivos participan en su funcionamiento.
- `0:18.7` Y significa conservar la capacidad de retirar esa autoridad.
- `0:23.4` Elara busca establecer estas capacidades como propiedades de la arquitectura, no como funciones opcionales del software.
- `0:31.4` Porque la persona no debería ser solo usuaria de la infraestructura informática.
- `0:36.4` La persona debería ser quien la gobierna.

### 28. Unos nuevos cimientos de confianza (56.45 s)

- `0:00.0` El futuro de la informática segura no puede depender por completo de la esperanza de que cada fabricante, cada componente de firmware y cada transistor sigan siendo de confianza.
- `0:11.8` Tenemos que desarrollar arquitecturas que cuenten con la posibilidad de un compromiso.
- `0:17.3` Arquitecturas que separen el cálculo de la comunicación.
- `0:21.3` Arquitecturas que reduzcan la autoridad innecesaria.
- `0:25.2` Arquitecturas que establezcan fronteras deliberadas y controladas de forma independiente.
- `0:31.0` Elara busca transformar la seguridad: de una suposición sobre la máquina subyacente a una propiedad de cómo se construye el entorno informático.
- `0:40.9` No una confianza perfecta.
- `0:43.3` Una confianza controlada.
- `0:45.7` No una conectividad sin restricciones.
- `0:48.4` Una comunicación autorizada.
- `0:51.2` No la seguridad como algo añadido al final.
- `0:54.2` La seguridad como arquitectura.

### 29. ELARA (14.21 s)

- `0:00.0` Elara.
- `0:01.4` Unos cimientos distintos para la informática.
- `0:04.7` Una relación distinta con el hardware.
- `0:07.3` Una forma distinta de entender la confianza.
- `0:10.5` El futuro de la soberanía digital empieza en la arquitectura.
