import type { App } from "../types";

/** El propio entorno de escritorio: inicio de sesión, barra de tareas, menú Start, pantalla de inicio del móvil, ventanas, Control Panel. Fuente: master 36742b3a8 (12 de diciembre de 2026). */
export const desktopApps: App[] = [
  {
    slug: "login-screen",
    name: "Login screen",
    category: "Desktop",
    tagline: "El inicio de sesión a pantalla completa que abre cada sesión de Elara OS.",
    summary:
      "Lo primero que ves tras el arranque: una ventana a pantalla completa con una línea de petición y un único campo de entrada. Escribes tu nombre de usuario, pulsas Enter y después escribes tu contraseña. La aplicación de inicio de sesión solo recoge la entrada; es la autoridad de usuarios del SO la que comprueba las credenciales.",
    launch: "Se muestra al arrancar y tras cerrar sesión",
    distribution: "bundled",
    features: [
      "Petición en dos etapas: LOGIN para el nombre de usuario y después password: en un campo enmascarado",
      "Aviso “Incorrect username or password” antes del siguiente intento",
      "Una tarjeta de carga (“Elara OS - v. Genesis”) mientras se ejecuta la autenticación",
      "Edición de texto completa: Backspace, Delete, Left/Right, Home/End y colocación del cursor con un clic",
      "Fondo de pantalla detrás de la tarjeta de inicio de sesión, configurado por separado del fondo del escritorio",
      "Zona de apagado en la esquina inferior izquierda",
      "Un botón en la esquina superior derecha indica el escritorio que usará la sesión y te deja elegir otro de los instalados",
      "En un móvil la tarjeta se estrecha para caber en la pantalla",
      "Traducida a los 24 idiomas del SO",
    ],
    status: "working",
    statusNote:
      "El inicio de sesión con nombre de usuario y contraseña funciona, tanto en la pantalla del propio equipo como a través de una conexión remota. No hay un selector de idioma y teclado para el primer arranque.",
    tasks: [
      {
        title: "Iniciar sesión",
        steps: [
          "Espera a que aparezca la tarjeta de inicio de sesión (petición LOGIN).",
          "Escribe tu nombre de usuario y pulsa Enter.",
          "Cuando la petición cambie a password:, escribe tu contraseña y pulsa Enter.",
          "Si ves “Incorrect username or password”, vuelve a escribir tu nombre de usuario e inténtalo de nuevo.",
        ],
      },
      {
        title: "Elegir qué escritorio arrancar",
        steps: [
          "Antes de iniciar sesión, haz clic en el botón de la esquina superior derecha. Muestra el nombre del escritorio actual, por ejemplo “standard”.",
          "Haz clic en una fila de la lista para elegir ese escritorio. Elara OS incluye “standard” y “handheld” (la pantalla de inicio del móvil).",
          "Inicia sesión como siempre. La elección dura hasta que elijas otro o se reinicie el equipo.",
        ],
        note: "El botón solo aparece en la pantalla del propio equipo y solo cuando se puede elegir más de un escritorio. Un cliente remoto indica su escritorio al conectarse.",
      },
      {
        title: "Apagar desde la pantalla de inicio de sesión",
        steps: ["Haz clic en la zona de apagado, en la esquina inferior izquierda de la pantalla de inicio de sesión."],
      },
      {
        title: "Cerrar sesión rápidamente desde el escritorio",
        steps: ["Mientras trabajas en el escritorio, pulsa Ctrl+Alt+Esc. Vuelve la pantalla de inicio de sesión."],
      },
    ],
    limits: [
      "Los nombres de usuario tienen hasta 16 bytes y las contraseñas hasta 128 bytes. El campo muestra 16 caracteres a la vez y se desplaza.",
      "La pantalla de inicio de sesión usa el idioma predeterminado del sistema, porque todavía no ha iniciado sesión ningún usuario.",
    ],
  },
  {
    slug: "taskbar",
    name: "Taskbar",
    category: "Desktop",
    tagline: "Una barra fija con el botón Start, las aplicaciones en ejecución, una bandeja del sistema y el reloj.",
    summary:
      "Un botón Start redondo a la izquierda, un mosaico por cada aplicación en ejecución en el centro, y una bandeja y un reloj a la derecha. Es una aplicación normal que dibuja sus propios widgets.",
    launch: "Siempre en la parte inferior de la pantalla",
    distribution: "bundled",
    features: [
      "Botón Start redondo con la marca del horizonte de sucesos",
      "Un mosaico por cada aplicación en ejecución, con las aplicaciones idénticas agrupadas",
      "Al pasar el puntero sobre un mosaico aparece una lista de ventanas, con mosaicos de vista previa en directo cuando está activado",
      "Clic derecho en un mosaico para “New Window” y “Close”",
      "Reloj con la hora y la fecha en tu idioma y en tu formato de fecha",
      "Bandeja del sistema con un icono de red y la cara del asistente Elara",
      "Una ventana emergente de red con un interruptor de encendido/apagado por interfaz",
    ],
    status: "working",
    statusNote:
      "Ocho ranuras (slots) de aplicaciones en ejecución; los títulos de cada ventana no llegan a la barra de tareas, así que las instancias se distinguen por el orden de lanzamiento.",
    tasks: [
      {
        title: "Abrir una segunda ventana de una aplicación en ejecución",
        steps: ["Haz clic derecho en el mosaico de la aplicación en la barra de tareas.", "Elige “New Window”."],
      },
      {
        title: "Cerrar una aplicación desde la barra de tareas",
        steps: ["Haz clic derecho en su mosaico y elige “Close”."],
        note: "Esto cierra la instancia activa y, si no la hay, la más antigua.",
      },
      {
        title: "Cambiar a una ventana concreta de una aplicación con varias ventanas",
        steps: ["Pasa el puntero sobre el mosaico.", "Haz clic en la fila (o en la vista previa) de la ventana que quieras."],
      },
      {
        title: "Apagar o encender una interfaz de red",
        steps: [
          "Haz clic en el icono de red de la bandeja.",
          "Haz clic en el interruptor de la fila de la interfaz. Los usuarios que no son administradores ven “Administrators only”.",
          "Haz clic en cualquier lugar fuera de las filas de la ventana emergente para cerrarla.",
        ],
      },
      {
        title: "Desactivar las vistas previas en directo",
        steps: ["Abre Start › Settings › Performance y desmarca “Live previews”."],
      },
    ],
    limits: [
      "Como máximo ocho ranuras de aplicaciones en ejecución, y solo tres iconos de la bandeja visibles a la vez.",
      "La configuración de direcciones se hace en Settings › Network, no en la ventana emergente de la bandeja.",
    ],
  },
  {
    slug: "start-menu",
    name: "Start menu",
    category: "Desktop",
    tagline: "Una tarjeta de cristal con búsqueda, categorías y una lista de aplicaciones, dirigida por un archivo JSON.",
    summary:
      "Una tarjeta redondeada flotante sobre la barra de tareas, con una franja lateral oscura, un campo de búsqueda, una columna de categorías y una columna de aplicaciones. Los paquetes instalados pueden añadir sus propias entradas.",
    launch: "Haz clic en el botón Start redondo",
    distribution: "bundled",
    features: [
      "Categorías: All Apps, Accessories, Internet, System y Development, con submenús en cascada",
      "Un campo de búsqueda (“Search apps”) que filtra mientras escribes; Enter lanza el primer resultado",
      "Una franja lateral con los botones Files, Control Panel y Power",
      "Las entradas proceden de un archivo JSON, combinado con los registros de los paquetes y un archivo opcional por usuario",
      "Etiquetas traducidas a tu idioma",
    ],
    status: "working",
    statusNote:
      "La búsqueda solo acepta ASCII imprimible, y el menú instalado se genera en el momento de la instalación, por lo que un sistema concreto puede diferir.",
    tasks: [
      {
        title: "Abrir una aplicación desde el menú Start",
        steps: [
          "Haz clic en el botón Start redondo, en la parte inferior izquierda de la barra de tareas.",
          "Haz clic en una categoría, por ejemplo “System”, y después en la aplicación, por ejemplo “Settings”.",
        ],
      },
      {
        title: "Encontrar una aplicación escribiendo",
        steps: [
          "Abre el menú Start.",
          "Escribe parte del nombre de la aplicación en el campo de búsqueda.",
          "Pulsa Enter para lanzar la primera coincidencia, o haz clic en un resultado. Esc borra la búsqueda.",
        ],
      },
      {
        title: "Abrir el Control Panel",
        steps: ["Start › “Settings” (la aplicación Control Panel), o el botón C de la franja izquierda."],
      },
      {
        title: "Apagar, reiniciar o cerrar sesión",
        steps: [
          "Haz clic en el botón Start y después en el botón Power (P) de la franja izquierda.",
          "En el cuadro de diálogo “Power” pulsa el botón de apagar (S), reiniciar (R) o cerrar sesión (L).",
        ],
      },
    ],
    limits: [
      "La búsqueda solo acepta ASCII imprimible, hasta 24 bytes.",
      "Los botones del cuadro de diálogo Power muestran una sola inicial (S, R, L) en el catálogo en inglés que se distribuye.",
    ],
  },
  {
    slug: "phone-home-screen",
    name: "Phone home screen (escritorio móvil)",
    category: "Desktop",
    tagline: "Un escritorio de móvil: mosaicos de aplicaciones, una barra de estado y botones Back, Home y de aplicaciones en ejecución.",
    summary:
      "El escritorio que usa Elara OS cuando te conectas desde un móvil. En lugar de una barra de tareas y ventanas libres hay una pantalla de inicio con mosaicos de aplicaciones, y cada aplicación se abre encima, ocupando la pantalla entre una barra de estado y una barra de navegación. Inicias sesión en la misma cuenta que en un ordenador, así que las aplicaciones y los archivos son los mismos; solo cambia el escritorio.",
    launch: "Se elige automáticamente cuando se conecta un móvil; en la pantalla del propio equipo, elige “handheld” con el botón de escritorio de la pantalla de inicio de sesión",
    distribution: "bundled",
    features: [
      "Barra de estado con un título y el reloj, en tu zona horaria de casa como en la barra de tareas",
      "Pantalla de inicio con un mosaico por cada entrada del menú Start (hasta 20); toca un mosaico para iniciar la aplicación",
      "Barra de navegación con tres botones: Back (izquierda) guarda la aplicación que está delante, Home (centro) guarda todas las aplicaciones, que siguen en ejecución, y el botón de lista (derecha) muestra las aplicaciones en ejecución",
      "“Running apps” lista hasta 8 aplicaciones: toca una para traerla al frente, o su X para cerrarla; aquí también está Sign out",
      "Cada ventana de aplicación ocupa el espacio entre las dos barras y no se puede arrastrar",
      "Los mismos programas que en el escritorio: una aplicación puede traer una disposición para móvil (el Control Panel y UI Test la tienen), y una aplicación que no puede funcionar en una pantalla pequeña, como el IDE, lo dice y se cierra",
      "A un cliente remoto se le ofrece este escritorio cuando el escritorio estándar no cabe en su pantalla",
    ],
    status: "partial",
    statusNote:
      "Nuevo en diciembre de 2026 y comprobado en vivo desde un móvil Android: inicio de sesión, los mosaicos, Files y Terminal abriéndose, Home, Back y la lista de aplicaciones en ejecución. La mayoría de las aplicaciones todavía solo tienen su disposición de escritorio y se muestran tal cual.",
    tasks: [
      {
        title: "Abrir una aplicación",
        steps: ["Toca su mosaico en la pantalla de inicio."],
      },
      {
        title: "Volver a la pantalla de inicio",
        steps: ["Toca Home, el botón del centro. Las aplicaciones siguen en ejecución.", "O toca Back, el botón de la izquierda, para guardar solo la aplicación que está delante."],
      },
      {
        title: "Cambiar a una aplicación en ejecución o cerrarla",
        steps: [
          "Toca el botón de lista, a la derecha de la barra de navegación. Se abre la lista “Running apps”.",
          "Toca una aplicación para traerla al frente, o toca su X para cerrarla.",
        ],
      },
      {
        title: "Cerrar sesión",
        steps: ["Toca el botón de lista, a la derecha de la barra de navegación, y después “Sign out”."],
      },
    ],
    limits: [
      "Se muestran como máximo 20 mosaicos y 8 aplicaciones en ejecución.",
      "Las ventanas de las aplicaciones conservan su barra de título de escritorio.",
      "Una aplicación que no se adapta al espacio que recibe, como el Terminal, solo ocupa una parte.",
      "Girar el móvil requiere volver a conectarse.",
      "Home y Back suelen responder en menos de un segundo, pero a veces tardan unos segundos.",
      "Por ahora sus textos solo están en inglés.",
    ],
  },
  {
    slug: "windows-and-clock",
    name: "Windows and clock",
    category: "Desktop",
    tagline: "Barras de título, cambio de tamaño, ventanas con forma y una ventana emergente de reloj mundial.",
    summary:
      "El gestor de ventanas compone todo lo que ves: ventanas de aplicaciones con barras de título y sombras suaves, ventanas emergentes, el cursor y la barra de tareas. Al hacer clic en el reloj de la barra de tareas se abre una ventana emergente con un calendario y un reloj mundial de todas las capitales nacionales.",
    launch: "Integrado en el escritorio; el reloj está en la barra de tareas",
    distribution: "bundled",
    features: [
      "Barra de título con Minimize, Maximize y Close; se puede arrastrar y cambiar de tamaño desde cualquier borde",
      "Menús de aplicación que aparecen como pestañas en la barra de título y se contraen en un botón de hamburguesa en ventanas estrechas",
      "Esquinas redondeadas y sombras suaves; cursores vectoriales (40 formas)",
      "Ventanas con forma y sin título, con alfa por píxel y clics que las atraviesan, usadas por la mascota",
      "Ventana emergente de reloj con las pestañas Calendar y World Clock",
      "World Clock: 241 capitales con hora local, fecha e indicación de si hoy es día laborable, en vista Map o List",
      "Define una capital como casa o una capital de visita; el reloj de la bandeja la sigue",
      "Un modo móvil: en una sesión handheld cada ventana de aplicación ocupa el espacio entre la barra de estado y la barra de navegación y no se puede arrastrar",
      "Las aplicaciones saben en qué pantalla se abren (ratón o táctil, escritorio o móvil, tamaño) y pueden elegir una disposición para ella; una aplicación sin ninguna muestra “<name> has no layout for this display.”",
    ],
    status: "working",
    statusNote:
      "El reloj mundial usa solo desfases estándar (sin horario de verano), así que en verano las horas pueden estar desfasadas una hora. Alt+Tab, el ajuste de ventanas y los escritorios virtuales no están en el código fuente.",
    tasks: [
      {
        title: "Minimizar, maximizar o cerrar una ventana",
        steps: ["Usa los tres botones situados a la derecha de la barra de título."],
      },
      {
        title: "Cambiar el tamaño de una ventana",
        steps: ["Mueve el puntero a un borde o esquina de la ventana hasta que aparezca el cursor de cambio de tamaño y arrastra."],
      },
      {
        title: "Abrir un menú de ventana contraído",
        steps: ["Haz clic en el botón de hamburguesa de la barra de título."],
      },
      {
        title: "Ver el calendario y el plan de hoy",
        steps: ["Haz clic en el reloj, en el extremo derecho de la barra de tareas.", "Quédate en la pestaña “Calendar”."],
      },
      {
        title: "Mostrar en la bandeja la hora de otra ciudad",
        steps: [
          "Haz clic en el reloj y abre la pestaña “World Clock”.",
          "Haz clic derecho en una capital del mapa o de la lista y elige “Visiting” (o “Set as home”).",
          "Pulsa Esc para cerrar.",
        ],
      },
    ],
    limits: [
      "Los títulos de las ventanas tienen como máximo 32 bytes.",
      "El tamaño de la ventana se ajusta al área de trabajo de la pantalla.",
    ],
  },
  {
    slug: "control-panel",
    name: "Settings (Control Panel)",
    category: "Desktop",
    tagline: "Usuarios, pantalla, rendimiento, red, idioma, temas, Elara, dispositivos seguros, actualizaciones, sonido y política.",
    summary:
      "Una ventana con una lista de navegación a la izquierda y una página de ajustes a la derecha. Los paquetes instalados pueden añadir sus propias páginas, como la página Tunnels. En un móvil se abre con la lista de secciones, y cada página ocupa la pantalla en una sola columna.",
    launch: "Start › Settings",
    distribution: "bundled",
    features: [
      "Users: buscar un usuario, cambiar una contraseña, definir Administrator o Standard; root también puede indicar qué registros guardan los inicios de sesión virtuales (“Virtual login mapping”)",
      "Display: elegir un modo de pantalla de la lista que publica el host",
      "Performance: Alpha renderer, Live previews, Mascot y Reduce motion",
      "Network: dirección IPv4 por DHCP o estática, prefijo y puerta de enlace",
      "Language & Keyboard: idiomas ordenados, formatos y 30 distribuciones de teclado, por usuario",
      "Themes: nueve temas ya preparados, un personalizador por partes e importación/exportación",
      "Elara: iniciar sesión y elegir el modelo del asistente",
      "Secure devices: recordar dispositivos USB con una clave de 128 bits para un canal cifrado",
      "Updates: ver qué servidor de paquetes usa el equipo, poner uno nuevo o volver al predeterminado del sistema (solo administradores)",
      "Sound: volumen, silencio, una prueba de altavoces y una prueba de micrófono para el dispositivo de una sesión remota",
      "Policy: qué funciones multimedia (salida de sonido, micrófono, cámara, vídeo, compresión de audio) pueden usar las sesiones; root la cambia y los demás ven lo que se aplica",
      "Hasta dos páginas más añadidas por los paquetes instalados",
      "Disposición para móvil: la lista de secciones a lo ancho de la pantalla y un botón “‹ Control Panel” para volver desde una página",
    ],
    status: "working",
    statusNote:
      "Los temas se guardan como borradores y solo se aplican tras el siguiente inicio de sesión; aplicarlos en directo está en la lista de tareas pendientes. La disposición para móvil se comprobó sección por sección en un móvil Android. Las páginas integradas están fijadas en el código.",
    tasks: [
      {
        title: "Abrir el Control Panel",
        steps: ["Start › “Settings”, o el botón C de la franja izquierda del menú Start."],
      },
      {
        title: "Cambiar el servidor de paquetes",
        steps: [
          "Abre el Control Panel y selecciona “Updates”. “Server in use” muestra el servidor actual.",
          "Escribe la dirección en “New address” (http:// o https://, host y puerto, como máximo 32 caracteres) y haz clic en “Apply”.",
          "El estado dice “Server saved”, o “Saved, but it does not answer” si no se puede llegar al servidor. “Use default” vuelve al servidor del sistema.",
        ],
        note: "Solo los administradores pueden cambiarlo; los demás ven “Administrators only”.",
      },
      {
        title: "Probar los altavoces y el micrófono",
        steps: [
          "En una sesión remota, abre el Control Panel y selecciona “Sound”.",
          "Ajusta el volumen o silencia, y después usa la prueba de altavoces para reproducir un tono a la izquierda, a la derecha o en cada altavoz por turnos.",
          "Usa la prueba de micrófono. La línea de estado muestra el nivel más alto que ha oído, por ejemplo “Microphone peak 36%”.",
        ],
        note: "El sonido se reproduce en el dispositivo desde el que te conectas. En la pantalla del propio equipo la página dice que no hay ningún cliente remoto conectado.",
      },
      {
        title: "Usar el Control Panel en un móvil",
        steps: [
          "Toca Settings en la pantalla de inicio. La lista de secciones ocupa la pantalla.",
          "Toca una sección para abrir su página.",
          "Toca “‹ Control Panel” para volver a la lista.",
        ],
      },
    ],
    limits: [
      "La ventana es de 780 × 540 en el escritorio, y las páginas integradas están fijadas en la compilación.",
      "La página Sound no tiene tiempo de espera: una prueba a la que el cliente nunca responde se queda esperando hasta que pulses Stop.",
    ],
  },
  {
    slug: "desktop-mascot",
    name: "Desktop Mascot",
    category: "Desktop",
    tagline: "Elara, una figura de puntos luminosos que flota sobre tus ventanas y abre el chat.",
    summary:
      "Una ventana con forma, que los clics atraviesan, situada por encima de las ventanas de las aplicaciones y por debajo de la barra de tareas. Está dibujada a partir de su retrato como un perfil de puntos luminosos, flota y parpadea, y reacciona a lo que hace el asistente, con un bocadillo de texto que lo dice. Haz clic en ella para abrir el chat de Elara.",
    launch: "Start › Accessories › Desktop Mascot, o Settings › Performance › Mascot",
    distribution: "bundled",
    features: [
      "Ocho animaciones: se forma a partir de puntos al aparecer, centellea y parpadea en reposo, habla cuando haces clic, reluce mientras el asistente piensa, se ilumina con una respuesta, se apaga un poco cuando algo falla, chisporrotea mientras la arrastras y se dispersa al despedirse",
      "Arrástrala para moverla",
      "Bocadillo de texto que sigue el estado del asistente: pensando, respondido, requiere iniciar sesión, fallido",
      "Nunca toma el foco del teclado; los clics la atraviesan salvo en su figura y su bocadillo",
      "Respeta “Reduce motion”: entonces se queda quieta, pero sigue parpadeando y hablando",
      "Desactivada de forma predeterminada",
    ],
    status: "working",
    statusNote: "Por ahora el texto del bocadillo solo está en inglés.",
    tasks: [
      {
        title: "Mostrar la mascota",
        steps: ["Start › Settings › Performance, marca “Mascot”.", "O Start › Accessories › “Desktop Mascot”."],
      },
      {
        title: "Hacerle una pregunta a Elara",
        steps: ["Haz clic en la mascota, o en el icono de Elara de la bandeja, para abrir la ventana de chat."],
      },
      {
        title: "Descartar la mascota",
        steps: ["Haz clic derecho en ella; se despide y sale.", "Desmarca “Mascot” para que no arranque al iniciar sesión."],
      },
    ],
    limits: ["Una sola mascota a la vez."],
  },
];
