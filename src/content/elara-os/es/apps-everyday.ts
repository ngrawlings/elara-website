import type { App } from "../types";

/** Aplicaciones cotidianas y de demostración. Fuente: elara-os epa/app, comprobado con master 36742b3a8 (12 de diciembre de 2026). */
export const everydayApps: App[] = [
  {
    slug: "file-manager",
    name: "Files",
    category: "Everyday",
    tagline: "Un explorador de archivos de dos paneles respaldado por el sistema de archivos real de Elara.",
    summary:
      "Un árbol de carpetas a la izquierda y el contenido de la carpeta actual a la derecha. Lee listados de directorios reales y puede crear carpetas, renombrar, eliminar, cortar, copiar y pegar archivos, en vista de lista o de cuadrícula de iconos.",
    launch: "Start › Files (All Apps o Accessories)",
    distribution: "bundled",
    features: [
      "Accesos directos del árbol a Documents, Downloads, Pictures y Root",
      "Vistas de lista y de cuadrícula, con un botón para alternarlas en la barra de herramientas",
      "Back, Forward, Up y Refresh, con ocho pasos de historial en cada dirección",
      "Menús File, Edit, View y Go: New Folder, Rename, Delete, Cut, Copy, Paste, Hidden Files, Home",
      "Selección múltiple de archivos, un diálogo de confirmación para eliminar y un divisor arrastrable entre los paneles",
      "Línea de estado: Loading, Ready, Empty folder o el número de elementos",
    ],
    status: "working",
    statusNote: "Un explorador que funciona, con carencias declaradas: todavía no se pueden abrir archivos desde él, y solo se listan las primeras 15 entradas de una carpeta.",
    tasks: [
      {
        title: "Ir a una carpeta",
        steps: [
          "Start › Files.",
          "En el árbol de la izquierda haz clic en Documents, Downloads, Pictures o Root.",
          "Haz clic en una fila de carpeta del panel derecho para entrar en ella. Haz clic en la fila «..», en el botón Up o en Go › Up para ir a la carpeta superior.",
          "Go › Back, Go › Forward y Go › Home se mueven por el historial.",
        ],
      },
      {
        title: "Crear una carpeta nueva",
        steps: [
          "Ve al lugar donde debe estar la carpeta.",
          "Elige File › New Folder. Se abre un diálogo «New Folder» con un nombre ya rellenado.",
          "Edita el nombre y pulsa Enter, o haz clic en OK. Escape o Cancel lo cancela.",
        ],
      },
      {
        title: "Renombrar un archivo",
        steps: ["Haz clic una vez en el archivo para seleccionarlo.", "Elige File › Rename, edita el nombre y pulsa Enter o haz clic en OK."],
        note: "Solo se pueden renombrar archivos, no carpetas.",
      },
      {
        title: "Eliminar archivos",
        steps: [
          "Haz clic en uno o más archivos para seleccionarlos (haz clic de nuevo para deseleccionar).",
          "Elige File › Delete y responde Yes a «Delete items?».",
        ],
      },
      {
        title: "Copiar o mover archivos",
        steps: [
          "Selecciona archivos y luego Edit › Copy (o Edit › Cut).",
          "Ve a la carpeta de destino.",
          "Elige Edit › Paste.",
        ],
      },
      { title: "Mostrar archivos ocultos", steps: ["Elige View › Hidden Files. Si lo eliges de nuevo, vuelven a ocultarse."] },
    ],
    limits: [
      "Hacer clic en un archivo solo lo selecciona; todavía no existe «abrir con».",
      "Solo se listan 15 entradas por carpeta, y los nombres se muestran cortados a 16 bytes. Un archivo con un nombre más largo no se puede renombrar, eliminar, copiar ni mover desde aquí.",
      "Copy duplica solo los primeros 4096 bytes de un archivo.",
      "No hay búsqueda, arrastrar y soltar, papelera ni atajos de teclado para los menús.",
      "No se pueden seleccionar carpetas para renombrar, eliminar, cortar o copiar.",
    ],
  },
  {
    slug: "text-editor",
    name: "Text Editor",
    category: "Everyday",
    tagline: "Un editor de texto plano con pestañas que abre y guarda archivos reales.",
    summary:
      "Edita hasta ocho documentos a la vez, con selección, portapapeles y texto UTF-8. Open y Save As usan una barra de ruta, y funcionan los atajos habituales.",
    launch: "Start › Text Editor (All Apps o Accessories)",
    distribution: "bundled",
    features: [
      "Hasta ocho pestañas, cada una con el nombre del archivo (o «Untitled N») y «*» si no está guardado",
      "Menús File y Edit, más los botones New, Open y Save en la barra de herramientas",
      "Barra de ruta para Open y Save As, que acepta rutas absolutas, con ~/ y relativas al directorio personal",
      "Selección con Shift+movimiento o con el ratón; Home/End y Ctrl+Home/End",
      "Ctrl+S, Ctrl+O, Ctrl+N, Ctrl+W, Ctrl+A, Ctrl+C, Ctrl+X y Ctrl+V",
      "Las líneas largas se ajustan al ancho de la ventana; el portapapeles se comparte con otras aplicaciones",
    ],
    status: "working",
    statusNote: "La edición de texto plano es sólida. Todavía no hay deshacer, buscar y reemplazar ni resaltado de sintaxis.",
    tasks: [
      {
        title: "Abrir un archivo",
        steps: [
          "Pulsa Ctrl+O, o haz clic en Open, o elige File › Open.",
          "Aparece una barra de ruta rellenada con «~/Documents/». Escribe el resto de la ruta, o sustitúyela por una ruta absoluta.",
          "Pulsa Enter. El archivo se abre en una pestaña nueva, o cambia a la pestaña que ya lo tiene.",
        ],
      },
      {
        title: "Crear y guardar un documento nuevo",
        steps: [
          "Pulsa Ctrl+N (File › New) para obtener una pestaña «Untitled N» nueva y escribe.",
          "Pulsa Ctrl+S. Como no tiene título, la barra de ruta se abre con «Save as:».",
          "Escribe una ruta como ~/Documents/notes.txt y pulsa Enter. El estado muestra Saving y luego Saved.",
        ],
      },
      {
        title: "Guardar una copia con otro nombre",
        steps: ["Elige File › Save As.", "Edita la ruta mostrada y pulsa Enter."],
      },
      {
        title: "Cerrar una pestaña con cambios sin guardar",
        steps: [
          "Pulsa Ctrl+W, elige File › Close Tab o haz clic en el botón de cerrar de la pestaña.",
          "La barra de estado muestra «Unsaved: close again to discard». Repite la acción para descartar los cambios, o guarda antes.",
        ],
      },
      {
        title: "Copiar y pegar texto",
        steps: [
          "Selecciona texto con Shift+flechas o con el ratón, o pulsa Ctrl+A.",
          "Pulsa Ctrl+C (Edit › Copy) y luego Ctrl+V (Edit › Paste).",
        ],
      },
    ],
    limits: [
      "Cada pestaña admite hasta 16 KiB; un archivo mayor se abre en solo lectura («Too large to edit»).",
      "La barra de ruta acepta solo ASCII imprimible, hasta 120 bytes.",
      "No hay deshacer, buscar/reemplazar ni números de línea.",
    ],
  },
  {
    slug: "terminal",
    name: "Terminal",
    category: "Everyday",
    tagline: "Un terminal VT100/ANSI que ejecuta el shell interactivo de Elara.",
    summary:
      "Una ventana de cuadrícula de caracteres que ejecuta el propio shell de Elara, interpreta las secuencias de escape estándar (así que los colores y los programas a pantalla completa funcionan) y admite selección con el ratón y copiar/pegar.",
    launch: "Start › Terminal (All Apps o Accessories)",
    distribution: "bundled",
    features: [
      "Ejecuta el shell interactivo «bash» y envía las pulsaciones de teclas como UTF-8",
      "Intérprete VT100/ANSI: movimiento del cursor, borrado, regiones de desplazamiento, pantalla alternativa",
      "Colores SGR básicos, brillantes y de 256 colores; negrita, subrayado e inversión",
      "Caracteres anchos y marcas combinatorias",
      "Selección con el ratón; menú contextual con Copy y Paste; Ctrl+Shift+C y Ctrl+Shift+V",
      "La cuadrícula cambia de tamaño con la ventana",
    ],
    status: "working",
    statusNote: "El shell es el propio de Elara, no GNU bash. En el código fuente no se describen historial de desplazamiento, pestañas ni paneles divididos.",
    tasks: [
      {
        title: "Abrir un terminal",
        steps: ["Start › Terminal.", "Escribe comandos en el prompt y pulsa Enter."],
      },
      {
        title: "Copiar texto del terminal",
        steps: ["Arrastra con el ratón sobre el texto para seleccionarlo.", "Pulsa Ctrl+Shift+C, o haz clic derecho y elige «Copy»."],
      },
      { title: "Pegar en el terminal", steps: ["Pulsa Ctrl+Shift+V, o haz clic derecho en la ventana y elige «Paste»."] },
    ],
    limits: [
      "No hay búfer de desplazamiento, pestañas, paneles divididos ni ajustes de fuente.",
      "Un pegado envía hasta 256 bytes del portapapeles cada vez.",
      "Si el shell no puede iniciarse, la ventana imprime «bash launch failed».",
    ],
  },
  {
    slug: "browser",
    name: "Browser",
    category: "Internet",
    tagline: "Un navegador web escrito en E, con sus propios motores de HTML, CSS y JavaScript.",
    summary:
      "Carga páginas http y https sobre la pila propia de Elara de TCP, DNS y TLS, ejecuta los scripts de la página y la dibuja en la ventana. Tiene pestañas, puede enrutar todo el tráfico a través de Tor y, en una sesión remota, puede reproducir vídeo y audio.",
    launch: "Start › Internet › Browser",
    distribution: "bundled",
    features: [
      "Hasta ocho pestañas, una barra de direcciones, un botón Go y un interruptor de ruta direct/Tor",
      "Análisis de HTML y la cascada de CSS: @media, calc(), unidades de consultas de contenedor, funciones de color modernas, :has(), tablas, diseño en varias columnas y posicionamiento sticky",
      "Efectos visuales: degradados, sombras, transformaciones 2D y 3D, transiciones y animaciones CSS, filtros (desenfoque, drop-shadow, filtros de color), formas de clip-path, máscaras de degradado, modos de fusión e imágenes de borde",
      "Texto: texto de derecha a izquierda y árabe, modos de escritura vertical, emoji, división silábica, ajuste de líneas equilibrado y decoraciones de texto dibujadas como las dibuja Chromium",
      "Esquemas de color claro y oscuro, controles de formulario de aspecto nativo, barras de progreso y medidores",
      "Fuentes web (TrueType, WOFF, WOFF2); imágenes PNG, JPEG, GIF, BMP y SVG; SVG en línea y dibujo 2D en <canvas>",
      "JavaScript de página mediante el motor EJS: scripts clásicos y de módulo, fetch y XMLHttpRequest (texto o binario), temporizadores, eventos y envío de formularios",
      "<video> y <audio> en una sesión remota: el navegador descarga el contenido y lo transmite al cliente de escritorio remoto, que lo descodifica y reproduce; las páginas pueden controlarlo con play(), pause(), eventos multimedia y MediaSource",
      "HTTPS mediante el cliente TLS propio de Elara, que ofrece TLS 1.3 y recurre a TLS 1.2",
      "Direcciones .onion a través de Tor, con los nombres resueltos por Tor",
      "Las etapas de carga se muestran como páginas normales: Resolving, Loading, Securing, Receiving",
    ],
    status: "partial",
    statusNote:
      "En desarrollo activo y medido frente a Chromium. La reproducción de vídeo en una sesión remota se vio funcionar de principio a fin por primera vez el 12 de diciembre de 2026. Todavía no hay: cookies, CORS, selección de texto, ventanas emergentes de <select>, validación de formularios, subida de archivos ni window.open.",
    tasks: [
      {
        title: "Abrir una página web",
        steps: [
          "Start › Internet › Browser.",
          "Haz clic en la barra de direcciones y escribe una dirección como example.com (el prefijo http:// o https:// es opcional).",
          "Pulsa Enter o haz clic en «Go».",
        ],
      },
      {
        title: "Abrir y cambiar de pestaña",
        steps: [
          "Pulsa Ctrl+T, o haz clic en «+». La barra de direcciones recibe el foco.",
          "Escribe una dirección y pulsa Enter.",
          "Cambia con Ctrl+Tab o Ctrl+Shift+Tab, o haz clic en la etiqueta de una pestaña. Cierra con Ctrl+W o con el botón de cerrar de la pestaña.",
        ],
      },
      {
        title: "Abrir un enlace en una pestaña en segundo plano",
        steps: ["Haz Ctrl+clic (o clic con el botón central) en el enlace.", "Selecciona la pestaña nueva con Ctrl+Tab; se carga al seleccionarla."],
      },
      {
        title: "Enrutar la navegación a través de Tor",
        steps: [
          "Asegúrate de que la aplicación Tor está instalada y en ejecución.",
          "Haz clic en el botón de ruta que muestra «direct» para que cambie a Tor.",
          "Carga una página. El ajuste se aplica a la siguiente carga de página y dura hasta cerrar la sesión.",
        ],
      },
      {
        title: "Desplazarse por una página",
        steps: ["Usa la rueda del ratón, Page Up/Page Down o las flechas arriba/abajo, o arrastra la barra de desplazamiento."],
      },
      {
        title: "Reproducir un vídeo",
        steps: [
          "Conéctate a Elara con el cliente de escritorio remoto.",
          "Abre una página con un elemento <video> o <audio>.",
          "Haz clic en el vídeo para reproducirlo o detenerlo. Un vídeo silenciado con reproducción automática empieza solo cuando la página está lista.",
        ],
        note: "En la pantalla propia de la máquina, la zona del vídeo se queda gris e indica que allí no se admite vídeo. Además, un administrador puede desactivar los flujos de vídeo en una instalación.",
      },
    ],
    limits: [
      "Todavía no hay botones de atrás/adelante, marcadores, lista de historial, descargas ni búsqueda en la página.",
      "El búfer de respuesta HTTP está limitado a 2 MiB, así que una página más larga se trunca.",
      "El vídeo y el audio solo se reproducen en una sesión remota, con un máximo de dos flujos de vídeo a la vez.",
      "Una pestaña en segundo plano no sigue ejecutándose: su página se vuelve a cargar al seleccionarla.",
      "No se ha confirmado cómo se le muestra al usuario la confianza en un certificado.",
      "No se espera identidad de píxeles con Chromium: las fuentes, el sistema operativo y la CPU difieren.",
    ],
  },
  {
    slug: "calendar",
    name: "Calendar",
    category: "Everyday",
    tagline: "Un calendario mensual con citas, notas de diario y etiquetas de color.",
    summary:
      "Las entradas se guardan por usuario mediante el shell de sesión, de modo que el popup del reloj de la barra de tareas muestra los mismos datos. Selecciona un día para ver y editar sus entradas, y colorea días, semanas o meses enteros con etiquetas con nombre.",
    launch: "Start › Calendar, o el reloj de la barra de tareas",
    distribution: "bundled",
    features: [
      "Cuadrícula mensual con botones de anterior, siguiente y Today",
      "Citas con hora de inicio y de fin, y notas de diario",
      "Hasta 16 etiquetas de color con nombre aplicables a un día, una semana o un mes",
      "Hasta 256 entradas por usuario, guardadas por el shell de sesión",
      "Se abre desde el popup del reloj de la barra de tareas en el día seleccionado",
    ],
    status: "working",
    statusNote: "Todavía no hay recordatorios, eventos recurrentes, importación/exportación ni varios calendarios.",
    tasks: [
      {
        title: "Ir a hoy",
        steps: ["Start › Calendar y luego haz clic en «Today». O haz clic en el reloj de la barra de tareas y pulsa «Open Calendar»."],
      },
      {
        title: "Añadir una cita",
        steps: [
          "Haz clic en el día en la cuadrícula mensual.",
          "Haz clic en «New» y elige «Appointment» en el desplegable de tipo.",
          "Introduce las horas de inicio y fin como HH:MM (por ejemplo 09:00 y 10:00) y escribe el texto en el cuadro del cuerpo.",
          "Haz clic en «Save». La entrada aparece en la lista del día.",
        ],
      },
      {
        title: "Añadir una nota de diario",
        steps: ["Selecciona el día y elige «Diary note» en el desplegable de tipo.", "Escribe el texto y haz clic en «Save»."],
      },
      {
        title: "Editar o eliminar una entrada",
        steps: ["Haz clic en la entrada en la lista del día.", "Cámbiala y haz clic en «Save», o haz clic en «Delete»."],
      },
      {
        title: "Colorear un día, una semana o un mes",
        steps: [
          "En «Colour tags», escribe un nombre en «Tag name», elige un color y haz clic en «Save tag».",
          "Elige la etiqueta en el primer desplegable, selecciona un día y haz clic en «Day», «Week» o «Month».",
          "«Clear» quita de nuevo el color.",
        ],
      },
    ],
    limits: ["El texto de una entrada está limitado a 960 bytes.", "Se rechaza una hora de fin anterior a la de inicio."],
  },
  {
    slug: "elara-assistant",
    name: "Elara",
    category: "Everyday",
    tagline: "Un asistente de chat integrado, respaldado por Claude, que responde preguntas sobre Elara OS.",
    summary:
      "Elara tiene tres caras: una ventana de chat, un icono en la bandeja de la barra de tareas y una mascota opcional de matriz de puntos en el escritorio. Usa tu propia cuenta de Claude Console. Hoy responde y explica; todavía no opera el sistema operativo en tu nombre.",
    launch: "Start › Elara, el icono de la bandeja de la barra de tareas, o la mascota del escritorio",
    distribution: "bundled",
    features: [
      "Ventana de chat con burbujas, un cuadro de entrada, un botón Ask y un botón New chat",
      "Inicia sesión con Claude desde el Control Panel, o usa una clave de API de Console",
      "Elección de modelo en el Control Panel: Opus 5.5, Sonnet 5.5 o Haiku 5.5",
      "Respuestas en tu idioma",
      "Avisos claros ante problemas de inicio de sesión, de red y de longitud",
      "Agent UI: una interfaz para todo el sistema que permite que agentes de IA aprobados vean y manejen aplicaciones tras un aviso de consentimiento",
    ],
    status: "partial",
    statusNote:
      "La ventana de chat, el icono de la bandeja, la mascota y el inicio de sesión con Claude están construidos. Actuar en tu nombre, las respuestas en streaming, el renderizado de Markdown y el historial de chats guardado están planificados. La interfaz de agentes está construida y a la espera de una prueba en vivo.",
    tasks: [
      {
        title: "Iniciar sesión para que Elara pueda responder",
        steps: [
          "Start › Settings y luego elige «Elara» en la lista de la izquierda.",
          "Haz clic en «Sign in with Claude». El estado muestra «Sign-in link copied».",
          "Pega el enlace en un navegador, inicia sesión, elige una organización y copia el código que muestra la página.",
          "De vuelta en el Control Panel haz clic en «Paste code». El estado pasa a «Signing in…» y luego a «Signed in».",
        ],
        note: "Alternativamente, copia una clave de API de Console y haz clic en «Paste API key».",
      },
      {
        title: "Elegir el modelo",
        steps: ["Control Panel › Elara › «Model»: elige Opus 5.5, Sonnet 5.5 o Haiku 5.5. El estado muestra «Model saved»."],
      },
      {
        title: "Hacer una pregunta",
        steps: [
          "Start › Elara, o haz clic en el icono de la bandeja o en la mascota.",
          "Escribe en el cuadro de entrada y pulsa Enter (Shift+Enter para una línea nueva), o haz clic en «Ask».",
          "Espera a que termine «Elara is thinking…»; la respuesta aparece como una burbuja.",
        ],
      },
      { title: "Empezar de nuevo", steps: ["Haz clic en «New chat». No hace nada mientras haya una pregunta pendiente."] },
      { title: "Cerrar sesión", steps: ["Control Panel › Elara › «Sign out»."] },
    ],
    limits: [
      "Necesita acceso a la red y una cuenta de Claude Console; el uso se factura a la cuenta de Console de esa organización.",
      "Todavía no hay historial de chats persistente, renderizado de Markdown ni streaming.",
      "Elara todavía no es un cliente de agentes en la lista de permitidos, así que no puede manejar aplicaciones.",
    ],
  },
  {
    slug: "widget-gallery",
    name: "Widget Gallery",
    category: "Development",
    tagline: "Una demostración para desarrolladores del conjunto ampliado de widgets de Elara.",
    summary:
      "Casillas de verificación, botones de opción, interruptores, deslizadores, selectores numéricos, un selector de color, barras de progreso, un cuadro de vídeo y más, construidos a partir de un formulario JSON. Demuestra el sistema de formularios; sus interruptores son controles de demostración y no cambian ningún ajuste real.",
    launch: "Start › Development › Gallery",
    distribution: "bundled",
    features: [
      "Grupo Choices con casillas de verificación, botones de opción y un interruptor",
      "Grupo Values con un deslizador, un deslizador de rango, un selector numérico, una entrada numérica y un selector de color",
      "Barra de progreso, spinner, tarjeta y enlace",
      "Un cuadro Video que reproduce un clip de muestra en una sesión remota",
      "Una línea de eventos que repite cada interacción",
    ],
    status: "working",
    statusNote: "Una demostración para desarrolladores, no una aplicación de ajustes.",
    tasks: [
      {
        title: "Probar los widgets",
        steps: ["Start › Development › Gallery.", "Haz clic o arrastra los controles; la etiqueta de estado inferior informa de lo que ha cambiado."],
      },
      {
        title: "Reproducir el vídeo de muestra",
        steps: [
          "Abre la Gallery en una sesión desde el cliente de escritorio remoto.",
          "En el cuadro Video haz clic en «Play». La etiqueta de debajo muestra Loading, Playing y luego Finished.",
        ],
        note: "Sin un cliente remoto la etiqueta dice «No remote client»; si el vídeo está desactivado en la instalación, dice «Denied by policy».",
      },
    ],
  },
  {
    slug: "lists-and-nav",
    name: "Lists and Nav",
    category: "Development",
    tagline: "Una demostración para desarrolladores de widgets de listas y navegación.",
    summary:
      "Migas de pan, menús de navegación, pestañas, tablas, árboles, listas, desplegables, cuadros combinados y paginación, todo con datos de muestra escritos en el código. Es una prueba en vivo del sistema de formularios, no un administrador de archivos.",
    launch: "Start › Development › Lists and Nav",
    distribution: "bundled",
    features: [
      "Elementos de migas de pan y de navegación",
      "Pestañas para una tabla, un árbol y una lista",
      "Un desplegable de color, un cuadro combinado de tamaño y paginación",
      "Una etiqueta de estado que repite cada selección",
    ],
    status: "working",
    statusNote: "Una demostración para desarrolladores que usa solo datos de muestra.",
    tasks: [
      {
        title: "Ver los widgets de listas y navegación",
        steps: [
          "Start › Development › Lists and Nav.",
          "Haz clic en las pestañas «Files», «Tree» y «List» y elige elementos; la etiqueta de estado repite la elección.",
        ],
      },
    ],
  },
  {
    slug: "menus-and-more",
    name: "Menus and More",
    category: "Development",
    tagline: "Una demostración para desarrolladores del chrome de ventana: menús, barras de herramientas, diálogos y selectores.",
    summary:
      "«Chrome» aquí significa el marco de la ventana, no un navegador. La aplicación muestra una barra de menús, una barra de herramientas, expansores, un widget de calendario, selectores de fecha y hora, una alerta, un tooltip, un diálogo y una barra de estado, todo con valores de ejemplo.",
    launch: "Start › Development › Menus and More",
    distribution: "bundled",
    features: [
      "Menús File y View y una barra de herramientas",
      "Expansores, calendario, selectores de fecha y de hora",
      "Alerta, tooltip y diálogo de confirmación",
      "Una barra de estado que repite cada elección",
    ],
    status: "working",
    statusNote: "Una demostración para desarrolladores; nada lee datos reales del sistema.",
    tasks: [
      {
        title: "Probar los widgets del marco de ventana",
        steps: [
          "Start › Development › Menus and More.",
          "Usa los menús File y View, los botones de la barra de herramientas, los expansores y el diálogo; la barra de estado informa de cada elección.",
        ],
      },
    ],
  },
  {
    slug: "viewport-3d",
    name: "3D Viewport",
    category: "Creative",
    tagline: "Una demostración de la base 3D de Elara: orbita, haz zoom, corta y selecciona una escena generada.",
    summary:
      "Muestra una «constelación» generada de puntos en tres capas que puedes orbitar, ampliar, cortar y seleccionar. Al acercar el zoom, una capa se disuelve en clústeres y un clúster en puntos. Todo el trabajo 3D ocurre en E dentro de la aplicación; el gestor de ventanas solo ejecuta la lista de dibujo 2D resultante.",
    launch: "Start › Development › 3D Viewport",
    distribution: "bundled",
    features: [
      "Ratón: la rueda hace zoom, arrastrar orbita, arrastrar con el botón derecho desplaza, clic selecciona, doble clic enfoca",
      "Teclas: + y − hacen zoom, las flechas giran, F enfoca, R restablece, S recorre los modos de corte, A cambia el eje, [ y ] mueven la losa",
      "Modos de corte Off, Clip y Dim en el eje X, Y o Z",
      "Nivel de detalle que funde las capas en clústeres y puntos",
      "Indicadores del número de elementos, la distancia, la losa, el LOD y el grupo o punto seleccionado",
    ],
    status: "working",
    statusNote: "Solo una demostración de la escena integrada. No hay importación, edición ni exportación de archivos; consulta Elara Studio 3D para una aplicación 3D independiente.",
    tasks: [
      {
        title: "Mirar alrededor de la escena",
        steps: [
          "Start › Development › 3D Viewport.",
          "Arrastra para orbitar, desplaza la rueda (o pulsa + / −) para hacer zoom, arrastra con el botón derecho para desplazar la vista.",
          "Haz clic en un clúster o un punto para seleccionarlo y pulsa F (o haz doble clic, o haz clic en «Focus») para centrar la vista en él.",
          "Pulsa R (o haz clic en «Reset») para volver a la vista inicial.",
        ],
      },
      {
        title: "Cortar la escena",
        steps: [
          "Pulsa S para recorrer los modos de corte: «Clip» elimina todo lo que queda fuera de la losa, «Dim» lo atenúa.",
          "Pulsa A para elegir el eje, y [ o ] (o «Slice -» / «Slice +») para mover la losa.",
        ],
      },
    ],
  },
];
