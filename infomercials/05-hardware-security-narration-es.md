# ELARA
## Más allá de la confianza en el hardware

**Presentación:** Seguridad del hardware y soberanía de las comunicaciones
**Traducción** de `05-hardware-security-narration.md`, en español de España. Misma cantidad de frases por diapositiva que el inglés, para que las escenas caigan en la misma frase.

---

## Slide 01 — La pregunta incómoda

### On-screen text

**¿Y si no se puede confiar en el propio hardware?**

### Narration

Todos los ordenadores del mundo se construyen sobre una suposición.

Que el hardware que hay bajo su sistema operativo se comportará exactamente como su fabricante pretendía.

Miles de millones de transistores. Miles de millones de conexiones microscópicas. Firmware propietario. Mecanismos internos sin documentar.

Y en algún lugar, por debajo de todo lo que vemos, unos enormes cimientos de confianza implícita.

Pero ¿qué ocurre cuando esa confianza está fuera de lugar?

¿Qué ocurre cuando la vulnerabilidad no está dentro de tu software, sino debajo de él?

---

## Slide 02 — Los cimientos invisibles

### On-screen text

**El componente con más privilegios suele ser el menos visible.**

### Narration

La informática moderna depende de componentes que funcionan fuera de la vista de sus usuarios.

Procesadores de gestión. Controladores integrados. Firmware. Interfaces de periféricos. Mecanismos internos de comunicación.

Muchos de estos componentes funcionan con independencia del sistema operativo.

Algunos tienen capacidades que el sistema operativo no puede inspeccionar ni controlar por completo.

Esto crea una realidad incómoda.

El software de seguridad que protege tu ordenador puede depender, a su vez, de componentes que es incapaz de vigilar.

---

## Slide 03 — Los límites de la seguridad convencional

### On-screen text

**No se aseguran unos cimientos levantando muros más altos.**

### Narration

Cortafuegos. Antivirus. Entornos aislados. Permisos de acceso.

Los mecanismos de seguridad convencionales protegen los entornos informáticos de las amenazas que están en posición de observar.

Pero un compromiso por debajo de esos mecanismos plantea un desafío completamente distinto.

Añadir otra capa de software no elimina necesariamente los privilegios del hardware que hay debajo.

Elara aborda este problema desde otra dirección.

En lugar de limitarse a reforzar los muros, Elara busca cambiar la arquitectura del propio edificio.

---

## Slide 04 — Otra filosofía de seguridad

### On-screen text

**No basta con impedir el compromiso. Hay que contener sus consecuencias.**

### Narration

¿Y si la seguridad no dependiera por completo de demostrar que cada componente es de confianza?

¿Y si a un componente posiblemente comprometido se le pudieran quitar las capacidades que hacen valioso ese compromiso?

Una puerta trasera no es útil solo porque exista.

Su utilidad depende de lo que puede observar, de lo que puede influir y de lo que puede comunicar.

Elara busca restringir esas oportunidades de forma sistemática.

No suponiendo que se puede descubrir cada amenaza.

Sino diseñando un entorno en el que categorías enteras de amenazas tengan menos oportunidades de funcionar.

---

## Slide 05 — Soberanía computacional

### On-screen text

**Poder calcular no debe implicar automáticamente la autoridad para comunicar.**

### Narration

En la informática convencional, el cálculo y la comunicación están profundamente entrelazados.

El mismo entorno básico que ejecuta las aplicaciones puede dar también acceso a redes, periféricos y servicios externos.

Elara separa estas responsabilidades.

Calcular es una capacidad.

Comunicar es otra.

Y la autoridad para hacer una nunca debería conceder automáticamente la autoridad para hacer la otra.

Esta separación es un principio fundamental de Elara.

---

## Slide 06 — Los cimientos aislados

### On-screen text

**Un sustrato base sin acceso directo a internet.**

### Narration

En el corazón de la arquitectura virtual de Elara hay un entorno de cálculo aislado.

Al sustrato anfitrión se le priva, de forma intencionada, de conexión directa a internet.

No necesita una conexión de red corriente para cumplir sus funciones de cálculo.

Dentro de este entorno, la máquina virtual de Elara establece su propia arquitectura de comunicación controlada.

El sustrato subyacente aporta los recursos de cálculo.

Pero la comunicación externa pasa por una frontera establecida por separado.

El objetivo es sencillo.

Los cimientos no deberían tener un canal propio y sin restricciones hacia el exterior.

---

## Slide 07 — Presentamos el adaptador de hardware de confianza

### On-screen text

**La confianza empieza en una frontera física.**

### Narration

Elara presenta un adaptador de hardware de confianza independiente.

Un dispositivo físico diseñado para establecer una frontera de comunicación protegida entre el núcleo de Elara y el mundo exterior.

En lugar de dejar que el sustrato base gestione las comunicaciones externas corrientes, Elara utiliza una interfaz dedicada.

El adaptador se convierte en un punto controlado de entrada y salida para la información protegida.

Un componente físico con una responsabilidad deliberadamente estrecha.

Menos funciones.

Menos complejidad.

Menos autoridad innecesaria.

---

## Slide 08 — Establecer la confianza

### On-screen text

**La confianza la establece la persona. No se hereda de la máquina.**

### Narration

Antes de que pueda empezar la comunicación protegida, el núcleo de Elara y su adaptador de hardware de confianza deben establecer una relación criptográfica.

Elara introduce un mecanismo de emparejamiento dirigido por la persona.

En lugar de limitarse a escribir una contraseña corriente en un teclado convencional, el usuario interactúa con valores numéricos que se mueven de forma dinámica.

Esto crea una separación adicional entre las pulsaciones tradicionales y la información que representan.

Junto con un entorno de emparejamiento protegido, esta interacción sienta las bases de un túnel de comunicación cifrado.

La confianza ya no es solo una suposición invisible heredada del ordenador.

Se convierte en un acto deliberado de la persona.

---

## Slide 09 — El túnel dentro de la máquina

### On-screen text

**Transportar no tiene por qué significar acceder.**

### Narration

Una vez establecida la relación criptográfica, la información puede viajar entre el núcleo de Elara y su adaptador de hardware de confianza por un túnel cifrado.

El sustrato base puede participar en el transporte de esa información.

Pero la arquitectura está diseñada para no convertir a ese sustrato en destinatario autorizado de la comunicación protegida.

Hay una diferencia fundamental entre transportar la información y entenderla.

Un componente puede ofrecer el transporte sin que se le confíe deliberadamente el significado de lo que transporta.

Elara convierte esa distinción en un principio de arquitectura.

---

## Slide 10 — Hacer impredecible la información

### On-screen text

**La misma acción no tiene por qué producir la misma representación externa.**

### Narration

Un sistema de comunicación protegido debería hacer algo más que ocultar el contenido evidente de un mensaje.

Las acciones repetidas no deberían producir necesariamente patrones reconocibles en los datos cifrados.

Los mecanismos criptográficos modernos pueden hacer que una misma información produzca representaciones cifradas distintas en transmisiones sucesivas.

La autenticación puede impedir, además, que se acepten modificaciones no autorizadas.

La ambición es que el flujo de comunicación sea cada vez menos útil para observar, predecir, manipular o suplantar.

El sustrato base pasa a ser un portador de texto cifrado autenticado, no un participante previsto en la conversación.

---

## Slide 11 — Más allá del cifrado

### On-screen text

**Incluso el silencio puede revelar información.**

### Narration

El cifrado protege el contenido de la comunicación.

Pero los propios patrones de comunicación pueden revelar información.

El tamaño de un mensaje. El momento de una transmisión. La frecuencia de la actividad.

La arquitectura de Elara ofrece una base sobre la que desarrollar más mecanismos de protección del tráfico.

Unidades de transmisión de tamaño fijo. Relleno. Tiempos controlados. Secuencias de sesión protegidas criptográficamente.

Estos mecanismos pueden reducir la información significativa que dejan ver los patrones de comunicación observables.

Porque proteger lo que se dice es solo una parte de proteger una conversación.

---

## Slide 12 — Proteger la interfaz humana

### On-screen text

**La protección debería empezar donde la información entra en la máquina.**

### Narration

El teclado. El ratón. El micrófono. La cámara.

Son los puntos en los que la actividad humana se convierte en información digital.

Las arquitecturas tradicionales pueden exponer esta información a varios componentes intermedios antes de que llegue a su destino.

El concepto de puente de dispositivos de confianza de Elara busca proteger las comunicaciones de los periféricos compatibles más cerca de su origen físico.

La información puede cifrarse antes de entrar en el entorno anfitrión convencional y dirigirse a su destino autorizado dentro de Elara.

No hace falta entregar deliberadamente la entrada original al entorno intermedio.

La protección de la información debería empezar antes de que esa información viaje por una infraestructura potencialmente no fiable.

---

## Slide 13 — Autoridad física

### On-screen text

**Algunas decisiones de seguridad deberían estar fuera del software.**

### Narration

Los permisos de software solo son tan fiables como el entorno encargado de hacerlos cumplir.

La filosofía de seguridad del hardware de Elara introduce la posibilidad de una autoridad física aplicada de forma independiente.

Un componente de hardware dedicado puede intervenir en decidir si una interfaz de comunicación o un periférico sensible está disponible siquiera.

Una cámara desconectada físicamente no se puede activar con una orden de software corriente.

Un micrófono sin alimentación eléctrica no puede grabar sonido.

Al sacar ciertas decisiones de seguridad del entorno de cálculo principal, Elara busca depender menos de que el software se vigile a sí mismo.

---

## Slide 14 — Revocación física

### On-screen text

**La persona conserva la última palabra para desconectar.**

### Narration

Un adaptador de comunicación de confianza aporta algo que la seguridad definida solo por software no siempre puede dar.

Un punto de control tangible.

Retirar o desactivar la interfaz de comunicación de confianza puede revocar la conexión externa protegida.

El entorno de cálculo aislado puede seguir funcionando en local.

Pero su vía de comunicación designada deja de estar disponible.

Sin configuraciones complicadas de cortafuegos.

Sin depender de que una aplicación interprete correctamente un cambio de permisos.

Una acción física con una consecuencia que se ve directamente.

Siempre que las demás interfaces externas estén aisladas, la persona conserva la autoridad para desconectar.

---

## Slide 15 — Conectar lo aislado

### On-screen text

**Aislamiento no tiene por qué significar desconexión.**

### Narration

Un ordenador aislado es valioso.

Pero el mundo moderno depende de la cooperación.

Elara extiende su arquitectura de comunicación protegida más allá de cada máquina.

Mediante túneles por internet autenticados y cifrados de forma independiente, distintos entornos Elara pueden comunicarse entre sí.

Cada entorno mantiene su propia frontera de seguridad.

Cada uno conserva su propia autoridad de comunicación.

Internet pasa a ser la infraestructura de transporte que conecta estos dominios de cálculo aislados.

No tiene por qué convertirse en una extensión sin restricciones de sus sustratos base.

---

## Slide 16 — Dominios de confianza independientes

### On-screen text

**Entornos conectados. Protegidos de forma independiente.**

### Narration

Imagina miles de entornos Elara.

Hogares. Empresas. Centros de investigación. Centros de datos. Sistemas industriales.

Cada uno estableciendo por su cuenta sus propias fronteras de comunicación protegidas.

En lugar de ver la conectividad como un motivo para renunciar al aislamiento, Elara trata la conectividad controlada como una forma de extenderlo.

Una red de entornos de cálculo gobernados de forma individual.

Cada uno capaz de comunicarse.

Cada uno capaz de decidir por sí mismo qué comunicaciones acepta.

Y cada uno diseñado para preservar sus propias fronteras.

---

## Slide 17 — La identidad antes que la conectividad

### On-screen text

**Una conexión nunca debe confundirse con confianza.**

### Narration

Poder llegar a otro ordenador no debería conceder automáticamente la autoridad para comunicarse con su entorno protegido.

Las identidades de dispositivo autenticadas permiten a los entornos Elara establecer con precisión con qué extremos quieren comunicarse.

Una conexión puede estar cifrada y, aun así, estar conectada con quien no es.

Por eso la identidad debe acompañar a la confidencialidad.

Toda relación protegida debería tener un origen identificable, un destino autorizado y una base criptográfica establecida de forma explícita.

La red ofrece el alcance.

Los extremos establecen la confianza.

---

## Slide 18 — El principio de exposición mínima

### On-screen text

**Ningún componente debería saber más de lo que necesita saber.**

### Narration

La informática moderna concentra a menudo información, privilegios y responsabilidades dentro de entornos muy complejos.

La filosofía de Elara va en la dirección contraria.

Un componente de cálculo debería recibir la información necesaria para hacer su tarea.

Un componente de transporte debería recibir la información necesaria para entregar sus paquetes.

Un controlador de periféricos debería recibir solo la autoridad necesaria para manejar su dispositivo asignado.

Las responsabilidades deberían ser explícitas.

Los privilegios deberían ser limitados.

Y la exposición innecesaria debería tratarse como un defecto de arquitectura, no como un rasgo inevitable de la informática.

---

## Slide 19 — Neutralizar la vía de comunicación

### On-screen text

**Una puerta trasera sin un canal de comunicación utilizable pierde gran parte de su valor.**

### Narration

Elara no afirma que se pueda identificar cada mecanismo oculto del hardware.

Tampoco afirma que el software pueda eliminar físicamente circuitos maliciosos de un procesador existente.

En cambio, Elara se ocupa de uno de los requisitos fundamentales de muchos compromisos controlados desde fuera.

La comunicación.

Un mecanismo diseñado para transmitir información necesita una vía de transmisión utilizable.

Un mecanismo diseñado para recibir instrucciones externas necesita una vía de recepción utilizable.

Al eliminar el acceso de comunicación corriente e introducir canales autenticados y controlados de forma independiente, Elara busca que esos mecanismos sean mucho más difíciles de explotar.

Puede que la posible puerta trasera siga existiendo.

Pero su capacidad de participar en una actividad coordinada desde fuera puede quedar limitada.

---

## Slide 20 — Romper la cadena de ataque

### On-screen text

**Un ataque tiene que tener éxito en más de una etapa.**

### Narration

Un compromiso remoto del hardware que tenga éxito puede necesitar una secuencia de capacidades.

Acceso a la información.

Capacidad para interpretarla.

Capacidad para comunicarla.

Un destino capaz de recibirla.

Y, en algunos casos, un mecanismo externo capaz de devolver instrucciones.

Elara busca introducir barreras independientes a lo largo de esa secuencia.

Eliminar la autoridad de comunicación innecesaria.

Proteger los flujos de datos designados.

Autenticar los extremos.

Restringir las interfaces externas.

El objetivo no es confiar en una única defensa perfecta.

Es hacer que un ataque con éxito dependa de superar varias fronteras diseñadas de forma independiente.

---

## Slide 21 — Contener el compromiso

### On-screen text

**Un fallo no debería convertirse automáticamente en un fallo de todo el sistema.**

### Narration

Ninguna arquitectura de seguridad seria debería depender de suponer que cada componente seguirá sin comprometer para siempre.

Las consecuencias de un fallo importan tanto como su probabilidad.

La filosofía de Elara es contener las responsabilidades dentro de dominios definidos de forma explícita.

Un fallo en un componente no debería dar automáticamente acceso sin restricciones a todos los demás.

Un extremo de comunicación comprometido no debería establecer automáticamente nuevas relaciones de confianza.

Una autenticación fallida no debería recurrir automáticamente a una conexión sin protección.

La seguridad no es solo impedir el fallo.

Es gestionar en qué se le permite convertirse al fallo.

---

## Slide 22 — Fallar cerrado

### On-screen text

**Cuando no se puede establecer la confianza, la comunicación debe detenerse.**

### Narration

Muchos sistemas están diseñados para dar prioridad a la disponibilidad ininterrumpida.

Cuando un mecanismo falla, otro ocupa su lugar.

Pero en un entorno donde la seguridad es crítica, una alternativa sin protección puede socavar la misma protección para la que se diseñó el sistema.

Los mecanismos de comunicación protegida propuestos por Elara deberían fallar cerrados.

Una identidad no válida.

Un fallo de autenticación.

Una secuencia de comunicación inesperada.

La pérdida de la conexión con el hardware de confianza.

Estas situaciones deberían terminar o suspender la comunicación afectada, en lugar de rebajar su protección en silencio.

La disponibilidad es valiosa.

Pero no debería imponerse en silencio a la seguridad.

---

## Slide 23 — Reducir la base de cómputo de confianza

### On-screen text

**Cuanto menos tengas que confiar, más podrás verificar.**

### Narration

Cada componente adicional al que se confía información sensible aumenta la complejidad de garantizar la seguridad.

Cada privilegio innecesario introduce otra posible oportunidad de compromiso.

Elara busca reducir al mínimo el número de componentes en los que hay que confiar de forma explícita.

Adaptadores dedicados con responsabilidades estrechas.

Interfaces de comunicación controladas.

Autenticación independiente.

Fronteras de ejecución claramente definidas.

El objetivo no es simplemente crear más software de seguridad.

Es reducir la cantidad de maquinaria de la que tiene que depender la seguridad.

Y hacer que esa maquinaria sea cada vez más adecuada para la inspección, la verificación y la auditoría independiente.

---

## Slide 24 — Seguridad mediante una arquitectura transparente

### On-screen text

**La seguridad debe poder demostrarse, no solo anunciarse.**

### Narration

En última instancia, una arquitectura de seguridad tiene que ser capaz de responder a preguntas difíciles.

¿Qué componentes pueden acceder a la información?

¿Qué componentes pueden iniciar una comunicación?

¿Qué interfaces pueden transmitir datos?

¿Dónde se establecen las identidades criptográficas?

¿Qué ocurre cuando falla la autenticación?

Las fronteras de la arquitectura de Elara pretenden que estas preguntas sean cada vez más explícitas.

La ambición es dejar atrás una seguridad que depende de garantías generales y avanzar hacia una seguridad que se pueda describir mediante propiedades concretas y comprobables de forma independiente.

La confianza debería tener un lugar.

La autoridad debería tener una frontera.

Y ambas deberían tener una justificación.

---

## Slide 25 — De la arquitectura virtual al silicio propio

### On-screen text

**Primero la arquitectura. Después, el silicio.**

### Narration

La arquitectura virtual de Elara es el comienzo de una progresión tecnológica más amplia.

Hoy, Elara puede desarrollar y demostrar su modelo de ejecución y comunicación sobre la infraestructura informática existente.

Mediante interfaces de hardware dedicadas e implementaciones en FPGA, más responsabilidades pueden pasar poco a poco a circuitos controlados de forma independiente.

La ambición última es implementar estos principios de arquitectura directamente en silicio propio de Elara.

Reduciendo la dependencia de los procesadores convencionales.

Reduciendo la necesidad de heredar mecanismos de ejecución opacos.

Y haciendo que las fronteras de seguridad formen parte de la arquitectura física del propio cálculo.

Elara no está desarrollando simplemente otra capa sobre la informática convencional.

Está desarrollando unos cimientos informáticos alternativos.

---

## Slide 26 — Más allá del ordenador convencional

### On-screen text

**Una arquitectura. Múltiples implementaciones físicas.**

### Narration

La seguridad no debería exigir una filosofía completamente distinta para cada entorno informático.

De una estación de trabajo virtual a un dispositivo de hardware dedicado.

De un ordenador personal a un servidor empresarial.

De dispositivos aislados en el borde de la red a infraestructuras de cálculo a gran escala.

La ambición de Elara es llevar los mismos principios básicos de ejecución y comunicación a distintas implementaciones físicas.

El hardware puede evolucionar.

El rendimiento puede crecer.

Pero los principios de arquitectura que rigen la autoridad, la comunicación y el aislamiento deberían mantenerse.

---

## Slide 27 — Soberanía digital

### On-screen text

**Tu cálculo. Tu comunicación. Tu autoridad.**

### Narration

La soberanía digital significa algo más que tener un ordenador.

Significa tener una autoridad real sobre lo que ese ordenador comunica.

Significa entender por dónde viaja la información.

Significa decidir qué dispositivos participan en su funcionamiento.

Y significa conservar la capacidad de retirar esa autoridad.

Elara busca establecer estas capacidades como propiedades de la arquitectura, no como funciones opcionales del software.

Porque la persona no debería ser solo usuaria de la infraestructura informática.

La persona debería ser quien la gobierna.

---

## Slide 28 — Unos nuevos cimientos de confianza

### On-screen text

**La seguridad no es la ausencia de amenazas. Es la limitación de su poder.**

### Narration

El futuro de la informática segura no puede depender por completo de la esperanza de que cada fabricante, cada componente de firmware y cada transistor sigan siendo de confianza.

Tenemos que desarrollar arquitecturas que cuenten con la posibilidad de un compromiso.

Arquitecturas que separen el cálculo de la comunicación.

Arquitecturas que reduzcan la autoridad innecesaria.

Arquitecturas que establezcan fronteras deliberadas y controladas de forma independiente.

Elara busca transformar la seguridad: de una suposición sobre la máquina subyacente a una propiedad de cómo se construye el entorno informático.

No una confianza perfecta.

Una confianza controlada.

No una conectividad sin restricciones.

Una comunicación autorizada.

No la seguridad como algo añadido al final.

La seguridad como arquitectura.

---

## Slide 29 — ELARA

### On-screen text

# ELARA

**No te limites a confiar en la arquitectura.  
Diseña las fronteras de la confianza.**

Cálculo aislado.  
Comunicación controlada.  
Soberanía digital.

**elaracore.eu**

### Narration

Elara.

Unos cimientos distintos para la informática.

Una relación distinta con el hardware.

Una forma distinta de entender la confianza.

El futuro de la soberanía digital empieza en la arquitectura.
