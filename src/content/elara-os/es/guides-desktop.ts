import type { Guide } from "../types";

export const desktopGuides: Guide[] = [
  /* ------------------------------ Getting started ------------------------------ */
  {
    slug: "welcome",
    title: "Te damos la bienvenida a Elara OS",
    group: "Getting started",
    summary: "Qué es Elara OS, cómo se ejecuta hoy y qué esperar de esta guía.",
    apps: ["login-screen", "taskbar", "start-menu"],
    sections: [
      {
        heading: "Lo que estás viendo",
        paragraphs: [
          "Elara OS es un sistema operativo escrito en E y compilado para el conjunto de instrucciones paralelo de Elara. Sus servicios son programas pequeños e independientes llamados authorities, cada uno propietario de un recurso como la pantalla, el almacenamiento o la red, y se comunican mediante mensajes tipados en lugar de un kernel compartido.",
          "Encima hay un escritorio nativo de estilo cristal: una pantalla de inicio de sesión, una barra de tareas, un menú Start y un gestor de ventanas, además de un conjunto de apps y una línea de comandos.",
        ],
      },
      {
        heading: "Cómo se ejecuta hoy",
        paragraphs: [
          "Elara OS se ejecuta actualmente en una máquina virtual sobre un host Linux. Todavía no existe silicio Elara que funcione directamente sobre el hardware. La pantalla de la consola es de 1280 × 720 y se presenta al host como un fotograma RGB24 final.",
          "También puedes acceder a una máquina Elara en marcha desde otro ordenador o desde un móvil con el cliente de escritorio remoto. Un móvil recibe un escritorio móvil hecho para su pantalla.",
        ],
        callout: {
          title: "Un sistema en versión preliminar",
          body: "Elara OS está en desarrollo. Cada funcionalidad de este sitio lleva un estado «Working», «Partial» o «Planned» (funciona, parcial o planificado), y la guía de usuario indica los límites conocidos. El trabajo con el disco dentro de la máquina virtual es lento, así que instalar paquetes grandes lleva minutos.",
        },
      },
      {
        heading: "Cómo está organizada esta guía",
        bullets: [
          "Getting started: iniciar sesión y un recorrido por el escritorio.",
          "Desktop: ventanas, el menú Start, archivos, temas, idioma, el reloj y el escritorio móvil.",
          "Command line: el Terminal y los comandos integrados.",
          "Software & updates: instalar, actualizar y quitar apps.",
          "Security & networking: cuentas, el cortafuegos, la configuración de red y el acceso remoto.",
          "Uso de las apps: una guía práctica de cada app, en la barra lateral.",
        ],
      },
    ],
  },
  {
    slug: "signing-in-and-out",
    title: "Iniciar y cerrar sesión",
    group: "Getting started",
    summary: "Iniciar sesión, cerrar sesión, reiniciar y apagar.",
    apps: ["login-screen", "start-menu"],
    sections: [
      {
        heading: "Iniciar sesión",
        steps: [
          "Espera a que aparezca la tarjeta de inicio de sesión, que muestra el indicador LOGIN.",
          "Escribe tu nombre de usuario y pulsa Enter.",
          "Cuando el indicador cambie a password:, escribe tu contraseña y pulsa Enter.",
          "Aparece una tarjeta de carga («Elara OS - v. Genesis») mientras el sistema comprueba tus credenciales y después se abre el escritorio.",
        ],
        paragraphs: [
          "Si hay más de un par de inicio de sesión y escritorio instalado, un botón en la esquina superior derecha de la pantalla de inicio de sesión muestra el actual. Haz clic en él para elegir otro antes de iniciar sesión.",
        ],
        callout: {
          title: "¿Contraseña incorrecta?",
          body: "Verás el mensaje «Incorrect username or password» (usuario o contraseña incorrectos). Escribe de nuevo tu nombre de usuario y vuelve a intentarlo. Los nombres de usuario están limitados a 16 bytes y las contraseñas, a 128.",
        },
      },
      {
        heading: "Cerrar sesión",
        paragraphs: ["Hay dos formas de terminar tu sesión y volver a la pantalla de inicio de sesión."],
        steps: [
          "Pulsa Ctrl+Alt+Esc mientras trabajas en el escritorio, o bien",
          "Haz clic en el botón Start, haz clic en el botón Power (P) de la franja izquierda y elige «Cerrar sesión» en el cuadro de diálogo Power.",
        ],
      },
      {
        heading: "Reiniciar o apagar",
        steps: [
          "Haz clic en el botón Start y después en el botón Power (P).",
          "En el cuadro de diálogo «Power» haz clic en «Apagar» o «Reiniciar».",
        ],
        paragraphs: [
          "Desde el Terminal, los comandos shutdown y reboot hacen lo mismo. Por defecto cualquier usuario puede ejecutarlos; un administrador puede cambiarlo en /etc/elara/privileged-ops. En la pantalla de inicio de sesión también puedes hacer clic en la zona de apagado de la esquina inferior izquierda.",
        ],
      },
    ],
  },
  {
    slug: "desktop-tour",
    title: "Un recorrido por el escritorio",
    group: "Getting started",
    summary: "La barra de tareas, el menú Start, la bandeja, las ventanas y el reloj en cinco minutos.",
    apps: ["taskbar", "start-menu", "windows-and-clock", "desktop-mascot"],
    sections: [
      {
        heading: "La barra de tareas",
        paragraphs: [
          "La barra de la parte inferior tiene a la izquierda el botón Start redondo, un icono por cada app en ejecución y, a la derecha, la bandeja y el reloj.",
        ],
        bullets: [
          "Pasa el cursor sobre un icono para ver sus ventanas y haz clic en una fila para traer esa ventana al frente.",
          "Haz clic derecho en un icono para ver «New Window» o «Close».",
          "La bandeja muestra el icono de red y la cara de Elara. Haz clic en el icono de red para activar o desactivar una interfaz, o en la cara de Elara para abrir el chat.",
          "Haz clic en el reloj para ver el calendario y el World Clock.",
        ],
      },
      {
        heading: "El menú Start",
        paragraphs: [
          "Haz clic en el botón Start para abrir el menú. Las categorías son All Apps, Accessories, Internet, System y Development. Empieza a escribir para buscar y pulsa Enter para abrir la primera coincidencia.",
        ],
      },
      {
        heading: "Ventanas",
        paragraphs: [
          "Cada ventana tiene Minimize, Maximize y Close a la derecha de su barra de título. Arrastra el título para mover una ventana y arrastra un borde o una esquina para cambiar su tamaño. El menú de una app aparece como pestañas en la barra de título y se contrae en un botón de hamburguesa cuando la ventana es estrecha.",
        ],
      },
      {
        heading: "El escritorio",
        paragraphs: [
          "El escritorio muestra tu fondo de pantalla y un icono «Files» que se puede arrastrar y cuya posición se recuerda para la próxima vez. Si lo activas, la Desktop Mascot flota sobre tus ventanas.",
        ],
      },
    ],
  },

  /* ------------------------------ Desktop ------------------------------ */
  {
    slug: "launching-apps",
    title: "Abrir y encontrar apps",
    group: "Desktop",
    summary: "Usa el menú Start, la búsqueda y la barra de tareas para abrir apps.",
    apps: ["start-menu", "taskbar"],
    sections: [
      {
        heading: "Desde el menú Start",
        steps: [
          "Haz clic en el botón Start redondo.",
          "Haz clic en una categoría como «Accessories» o «System».",
          "Haz clic en la app que quieras.",
        ],
      },
      {
        heading: "Mediante la búsqueda",
        steps: [
          "Abre el menú Start y escribe parte del nombre de la app en «Search apps».",
          "Pulsa Enter para abrir la primera coincidencia o haz clic en un resultado.",
          "Esc borra la búsqueda y, si lo pulsas de nuevo, cierra el menú.",
        ],
        callout: {
          title: "Conviene saber",
          body: "La búsqueda solo acepta ASCII imprimible, hasta 24 bytes. Si no se encuentra una app verás «No apps found» (no se encontraron apps).",
        },
      },
      {
        heading: "Dónde están las apps integradas",
        bullets: [
          "Accessories: Files, Text Editor, Calendar, Elara, Terminal, Desktop Mascot.",
          "Internet: Browser.",
          "System: Settings, Firewall, Graphics Probe, Security Test Centre, Software Centre.",
          "Development: Designer, Elara IDE, UI Test, Gallery, 3D Viewport, Lists and Nav, Menus and More.",
          "Los paquetes instalados añaden sus propias entradas, por ejemplo Office para Elara Word y Elara Sheets.",
        ],
      },
      {
        heading: "Abrir una segunda ventana o reiniciar una app",
        paragraphs: [
          "Abrir una app que ya se está ejecutando la trae al frente en lugar de iniciar una segunda copia. Haz clic derecho en su icono de la barra de tareas y elige «New Window» si quieres otra. Desde el Terminal, relaunch <app> cierra y reinicia una app a partir de su clave.",
        ],
      },
    ],
  },
  {
    slug: "files-and-documents",
    title: "Trabajar con archivos y documentos",
    group: "Desktop",
    summary: "Explora carpetas, edita texto y guarda tu trabajo en tu carpeta personal.",
    apps: ["file-manager", "text-editor", "elara-word"],
    sections: [
      {
        heading: "Tus carpetas",
        paragraphs: [
          "Cada usuario tiene una carpeta personal: /root para el administrador y /home/<name> para todos los demás. La app Files muestra Documents, Downloads y Pictures dentro de tu carpeta personal, además de Root para todo el sistema de archivos.",
        ],
      },
      {
        heading: "Crear una nota",
        steps: [
          "Start › Text Editor se abre con una pestaña «Untitled» vacía.",
          "Escribe tu texto.",
          "Pulsa Ctrl+S. Como la pestaña no tiene título, se abre una barra de ruta con «Save as:».",
          "Escribe ~/Documents/notes.txt y pulsa Enter. La barra de estado muestra Saving y después Saved.",
        ],
      },
      {
        heading: "Volver a encontrarlo",
        steps: [
          "Start › Files y, a continuación, haz clic en «Documents» en el árbol de la izquierda.",
          "Tu archivo aparece en la lista. Usa File › Rename, File › Delete o Edit › Copy y Paste para gestionarlo.",
        ],
        callout: {
          title: "Límites actuales",
          body: "Files todavía no puede abrir un archivo (al hacer clic solo se selecciona) y solo se muestran las primeras 15 entradas de una carpeta. Usa el cuadro Open del Text Editor para abrir archivos por su ruta.",
        },
      },
      {
        heading: "Documentos de Word y hojas de cálculo",
        paragraphs: [
          "Elara Word y Elara Sheets son apps independientes que se instalan desde el Software Centre. Guardan en la misma carpeta Documents: Word escribe Document.docx y Document.pdf, y Sheets exporta <sheet name>.csv.",
        ],
      },
    ],
  },
  {
    slug: "calendar-and-clock",
    title: "Calendario, reloj y hora mundial",
    group: "Desktop",
    summary: "Planifica tus días y consulta la hora en otras capitales.",
    apps: ["calendar", "windows-and-clock"],
    sections: [
      {
        heading: "Planificar un día",
        steps: [
          "Start › Calendar y después haz clic en un día de la cuadrícula del mes.",
          "Haz clic en «New», elige «Appointment» o «Diary note» y escribe el texto. Las citas toman la hora de inicio y de fin como HH:MM.",
          "Haz clic en «Save». La entrada aparece en la lista del día y en la ventana emergente del reloj de la barra de tareas.",
        ],
      },
      {
        heading: "Dar color a tu calendario",
        paragraphs: [
          "En «Colour tags» crea una etiqueta con nombre y color, luego selecciónala y haz clic en «Day», «Week» o «Month» para teñir ese período. «Clear» quita el color.",
        ],
      },
      {
        heading: "World Clock",
        steps: [
          "Haz clic en el reloj, a la derecha de la barra de tareas, y abre la pestaña «World Clock».",
          "Alterna entre «Map» y «List» y pasa el cursor sobre una capital para ver su hora local y si hoy es día laborable allí.",
          "Haz clic derecho en una capital y elige «Visiting» para mostrar su hora en la bandeja, o «Set as home».",
        ],
        callout: {
          title: "Solo hora estándar",
          body: "La tabla del reloj no tiene reglas de horario de verano, por lo que en verano las horas pueden estar desfasadas una hora.",
        },
      },
    ],
  },
  {
    slug: "themes-and-appearance",
    title: "Temas y apariencia",
    group: "Desktop",
    summary: "Elige un tema, personaliza sus partes y compártelo.",
    apps: ["control-panel"],
    sections: [
      {
        heading: "Elegir un tema",
        steps: [
          "Start › Settings y después «Themes» en la lista de la izquierda.",
          "En la pestaña «Library» haz clic en un tema. Las opciones son Elara Dark, Elara Light, Midnight Glass, Fjord, Ember, Forest, Paper y High Contrast.",
          "Abre «Save & Share» y haz clic en «Save as My Theme». La etiqueta dice «Saved as your theme: sign in again to see it» (guardado como tu tema: vuelve a iniciar sesión para verlo).",
          "Cierra sesión y vuelve a iniciarla para verlo.",
        ],
        callout: {
          title: "Se aplica en el próximo inicio de sesión",
          body: "El editor trabaja sobre un borrador local. La sesión en curso conserva el tema con el que se abrió hasta que vuelvas a iniciar sesión. La vista previa en vivo y la aplicación inmediata están en la hoja de ruta.",
        },
      },
      {
        heading: "Personalizar partes",
        steps: [
          "En la página Themes haz clic en «Customise Parts».",
          "Recorre los grupos Desktop, Login, Windows, Controls e Icons con las flechas.",
          "Edita Surface, Text, Accent, Muted, Background Alpha, Opacity y los radios de las esquinas de una parte. Usa «Restore Field» o «Revert Draft» para deshacer.",
        ],
        paragraphs: ["Alpha va de 0 a 255, así que puedes hacer translúcidos los paneles para lograr el aspecto de cristal."],
      },
      {
        heading: "Compartir un tema",
        steps: [
          "En «Save & Share» haz clic en «Export Preset». El tema se escribe en ~/elara-theme.css.",
          "Envía el archivo. Quien lo reciba lo guarda como ~/elara-theme.css y hace clic en «Import Preset» y después en «Save as My Theme».",
        ],
        paragraphs: ["Los archivos de tema están limitados a 16 KB."],
      },
      {
        heading: "Fondo de pantalla",
        paragraphs: [
          "Todavía no hay una página de fondo de pantalla. Para usar tu propia imagen, copia un PNG en tu carpeta personal y crea ~/.config/background.json con la misma forma que /etc/background.json, con tu imagen en desktop › default › image. Vuelve a iniciar sesión para aplicarlo.",
        ],
      },
    ],
  },
  {
    slug: "performance-and-motion",
    title: "Rendimiento y movimiento",
    group: "Desktop",
    summary: "Equilibra los efectos visuales con la carga, muestra la mascota y reduce el movimiento.",
    apps: ["control-panel", "desktop-mascot"],
    sections: [
      {
        heading: "Settings › Performance",
        bullets: [
          "Alpha renderer: activa o desactiva el subsistema alfa (translucidez) del gestor de ventanas.",
          "Live previews: vistas previas de las ventanas en la barra de tareas.",
          "Mascot: muestra la Desktop Mascot al iniciar sesión.",
          "Reduce motion: todo lo que se anima solo por espectáculo se queda quieto. Hoy solo lo respeta la mascota.",
        ],
        paragraphs: [
          "La línea «Mode:» indica «Full visuals» cuando el alpha renderer y las live previews están activados, y «Low impact» en caso contrario. Los cambios se guardan de inmediato en ~/.config/desktop_prefs.json.",
        ],
      },
      {
        heading: "Funcionar con poca carga",
        steps: ["Start › Settings › Performance.", "Desmarca «Alpha renderer» y «Live previews». El modo pasa a «Low impact»."],
      },
    ],
  },
  {
    slug: "language-and-keyboard",
    title: "Idioma y teclado",
    group: "Desktop",
    summary: "Elige tus idiomas, los formatos regionales y la distribución del teclado.",
    apps: ["control-panel"],
    sections: [
      {
        heading: "24 idiomas",
        paragraphs: [
          "Elara OS se ofrece en los 24 idiomas oficiales de la UE: búlgaro, croata, checo, danés, neerlandés, inglés, estonio, finés, francés, alemán, griego, húngaro, irlandés, italiano, letón, lituano, maltés, polaco, portugués, rumano, eslovaco, esloveno, español y sueco. Cada usuario elige el suyo, y un cambio llega a todas las apps sin reiniciar.",
        ],
      },
      {
        heading: "Cambiar tu idioma",
        steps: [
          "Start › Settings › «Language & Keyboard» › «Languages».",
          "Haz clic en «Add…», elige un idioma y después una región (o «Any region»).",
          "Usa «Move up» para que quede el primero y haz clic en «Apply». El estado dice «Applied and saved».",
        ],
        paragraphs: ["Tu lista puede contener hasta ocho idiomas; las apps usan el primero que incluyen."],
      },
      {
        heading: "Formatos y teclado",
        steps: [
          "Abre «Formats» para elegir una configuración regional y ver vistas previas en vivo de Date, Time, Number y File size.",
          "Abre «Keyboard», haz clic en el selector de distribución y elige una de las 30 distribuciones, o «Automatic (country layout)», y después «Apply».",
        ],
      },
      {
        heading: "Volver a los valores predeterminados",
        steps: ["Haz clic en «Use system default»."],
        callout: {
          title: "Conviene saber",
          body: "Los ajustes se guardan en ~/.config/locale.json. La pantalla de inicio de sesión sigue el valor predeterminado del sistema porque todavía nadie ha iniciado sesión. No se incluyen idiomas de escritura de derecha a izquierda.",
        },
      },
    ],
  },
  {
    slug: "mobile-desktop",
    title: "El escritorio móvil",
    group: "Desktop",
    summary: "Usa Elara desde un móvil: pantalla de inicio, Atrás, Inicio y Recientes.",
    sections: [
      {
        heading: "Qué es",
        paragraphs: [
          "Un móvil inicia sesión en la misma máquina Elara y con la misma cuenta que un ordenador, así que tus apps y archivos son los mismos. Solo cambia el escritorio: una pantalla de inicio con un mosaico por app, y cada app que abres llena la pantalla entre una barra de estado y una barra de navegación.",
        ],
      },
      {
        heading: "Conectarse desde un móvil",
        steps: [
          "Comprueba que la máquina Elara tiene una entrada de Elara Tunnels para el escritorio remoto, con TLS.",
          "Abre la app Elara Remote, escribe la dirección y el puerto del servidor y activa TLS.",
          "Conéctate. Una pantalla del tamaño de un móvil no cabe en el escritorio estándar, así que a la app se le ofrece el escritorio móvil y vuelve a conectarse con él.",
          "Inicia sesión en la tarjeta de inicio de sesión como siempre.",
        ],
        callout: {
          title: "Aún en pruebas",
          body: "De momento, la app para Android solo se ha ejecutado en un emulador. Todavía no reproduce flujos de vídeo.",
        },
      },
      {
        heading: "Moverse por él",
        bullets: [
          "Toca un mosaico de la pantalla de inicio para abrir la app. Se muestran hasta 20 mosaicos.",
          "Inicio guarda todas las apps y muestra los mosaicos. Las apps siguen en marcha.",
          "Atrás guarda la app de delante y muestra la que hay debajo, o la pantalla de inicio.",
          "Recientes lista las apps en marcha. Toca una para traerla al frente, o su X para cerrarla. Aquí también está el cierre de sesión.",
          "El botón Keyboard de la esquina superior derecha abre el teclado en pantalla. Una pulsación larga equivale a un clic derecho.",
        ],
      },
      {
        heading: "Límites actuales",
        paragraphs: [
          "Algunas apps mantienen su diseño de escritorio y quedan cortadas por el borde, y una app sin diseño para móvil lo dice y no se abre. Girar el móvil requiere volver a conectarse.",
        ],
      },
    ],
  },
  {
    slug: "setting-up-elara",
    title: "Configurar Elara, tu asistente",
    group: "Desktop",
    summary: "Inicia sesión con Claude, elige un modelo y haz tu primera pregunta.",
    apps: ["elara-assistant", "desktop-mascot", "control-panel"],
    sections: [
      {
        heading: "Lo que necesitas",
        paragraphs: [
          "Elara usa tu propia cuenta de Claude Console (inicio de sesión OAuth o una clave de API), una conexión de red que funcione y el almacén de certificados del sistema. El uso se factura a la cuenta de Console de esa organización.",
        ],
      },
      {
        heading: "Iniciar sesión",
        steps: [
          "Start › Settings y elige «Elara» en la lista de la izquierda.",
          "Haz clic en «Sign in with Claude». El estado muestra «Sign-in link copied» (enlace de inicio de sesión copiado).",
          "Pega el enlace en un navegador, inicia sesión, elige una organización y copia el código que muestra la página.",
          "De vuelta en Settings, haz clic en «Paste code». El estado pasa a «Signing in…» y después a «Signed in».",
        ],
        paragraphs: ["¿Prefieres una clave de API? Cópiala desde la Console y haz clic en «Paste API key»."],
      },
      {
        heading: "Elegir un modelo y preguntar",
        steps: [
          "En Settings › Elara elige «Model»: Opus 5.5, Sonnet 5.5 o Haiku 5.5.",
          "Abre Start › Elara, o haz clic en el icono de la bandeja o en la mascota.",
          "Escribe una pregunta y pulsa Enter, o haz clic en «Ask».",
        ],
        callout: {
          title: "Solo respuestas, por ahora",
          body: "Elara explica y responde. Todavía no controla el sistema operativo por ti. Existe una interfaz de agente que permite a agentes de IA aprobados controlar apps, siempre tras un aviso «Allow AI access?», pero está a la espera de una prueba en vivo.",
        },
      },
    ],
  },
];
