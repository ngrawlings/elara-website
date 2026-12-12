import type { App } from "../types";

/** Aplicaciones de sistema, desarrollo y seguridad. Fuente: elara-os epa/app, master 36742b3a8 (12 de diciembre de 2026). */
export const systemApps: App[] = [
  {
    slug: "software-centre",
    name: "Software Centre",
    category: "System",
    tagline: "Explora, instala, actualiza y elimina aplicaciones, e instala versiones del sistema Elara OS.",
    summary:
      "Una ventana al estilo de una tienda que lista los paquetes del repositorio local junto a lo que está instalado. Es la cara amable del instalador eos y del servicio de actualización: toda instalación requiere una firma válida, y una actualización fallida vuelve a la versión anterior.",
    launch: "Start › System › Software Centre",
    distribution: "bundled",
    features: [
      "Tres páginas: Discover, Installed y Updates, con un cuadro de búsqueda y paginación",
      "Una tarjeta por aplicación que muestra nombre, versión, tamaño y un botón Install / Update / Installed / Local only",
      "Update all, que recorre las actualizaciones disponibles una a una y se detiene en el primer fallo",
      "Un aviso de actualización del sistema en la página Updates (“Elara OS update available”, “Update system”)",
      "Las instalaciones usan solo paquetes .eos firmados (--require-signed); un paquete modificado o sin firmar se rechaza",
      "Las actualizaciones son eliminar + instalar, con vuelta automática a la versión anterior en caché si falla la nueva instalación",
      "Primero se pide que se cierren las ventanas abiertas de la aplicación, para que las actualizaciones no retiren archivos de debajo de una aplicación en ejecución",
      "Los paquetes de la imagen del sistema no se pueden eliminar",
    ],
    status: "partial",
    statusNote:
      "La instalación, la actualización, la eliminación y las comprobaciones de firma se han ejercitado en un invitado en vivo. Todavía no están construidos los avisos de dependencias, la visualización de la verificación y la puntuación, las instalaciones por usuario ni el gestor de actualizaciones completo.",
    tasks: [
      {
        title: "Abrir el Software Centre",
        steps: ["Haz clic en Start, después en “System” y luego en “Software Centre”."],
      },
      {
        title: "Instalar una aplicación",
        steps: [
          "Abre el Software Centre y selecciona “Discover” en la lista de la izquierda. Si quieres, escribe en “Search apps”.",
          "Haz clic en “Install” en la tarjeta de la aplicación.",
          "Cuando aparezca la fila “Admin password”, escribe la contraseña de administrador y haz clic en “OK”.",
          "Espera a que la línea de estado diga “Installed”. Haz clic en “Refresh” si la tarjeta todavía no ha cambiado.",
        ],
        note: "Una entrada nueva del directorio puede tardar en aparecer en la lista; la aplicación lo reintenta hasta 12 veces y después te pide que pulses Refresh.",
      },
      {
        title: "Actualizar una aplicación o todas",
        steps: [
          "Selecciona “Updates” en la lista de la izquierda.",
          "Haz clic en “Update” en una tarjeta, o en “Update all” en la parte superior de la página.",
          "Introduce la contraseña de administrador cuando se pida y después “OK”.",
        ],
      },
      {
        title: "Eliminar una aplicación",
        steps: [
          "Selecciona “Installed” y haz clic en “Remove” en la tarjeta de la aplicación.",
          "Introduce la contraseña de administrador y haz clic en “OK”.",
          "Si dice “The app is still open: close it, then remove it again”, cierra la aplicación y vuelve a intentarlo.",
        ],
      },
      {
        title: "Instalar una versión del sistema Elara OS",
        steps: [
          "Selecciona “Updates”. Si el aviso dice “Elara OS update available”, haz clic en “Update system”.",
          "Introduce la contraseña de administrador si se pide. Se pide que se cierren las aplicaciones que cambia la versión: guarda tu trabajo y ciérralas cuando te lo pida el aviso emergente (toast).",
          "Cuando termina, la línea de estado dice “System updated: restart apps to use it”.",
        ],
      },
    ],
    limits: [
      "Por ahora el texto solo está en inglés.",
      "Calcular hashes y escribir dentro de la máquina virtual es lento: un paquete pequeño se instala en unos 10 segundos, y una aplicación de varios megabytes puede tardar muchos minutos.",
      "La lista se lee de una caché local que el servicio de actualización vuelve a sincronizar con el servidor de paquetes cada 15 minutos. El servidor se configura en Settings › Updates.",
      "El índice del repositorio está limitado a 96 paquetes.",
    ],
  },
  {
    slug: "elara-ide",
    name: "Elara IDE",
    category: "Development",
    tagline: "Un editor de código, cliente de git, seguimiento de proyectos y compilador para aplicaciones de Elara.",
    summary:
      "Una ventana de desarrollo inspirada en VS Code para Elara OS: explorador de archivos, editor con pestañas y resaltado de sintaxis, control de código fuente, gestión de certificados y salida de compilación en un solo lugar. Compila aplicaciones de Elara con el toolchain nativo de E.",
    launch: "Start › Development › Elara IDE",
    distribution: "bundled",
    features: [
      "Barra de actividad con las vistas Explorer, Source Control, Auto Project y Certificates",
      "Editor con pestañas, con números de línea, resaltado de sintaxis, selección, portapapeles, deshacer/rehacer y sangría automática",
      "Asistente New Project para proyectos de aplicación GUI, asistente LLM, línea de comandos, servicio del sistema, juego 2D y juego 3D; un proyecto de servicio del sistema se registra en el gestor de servicios al instalarse",
      "Acción de compilar que ejecuta el compilador de proyectos y muestra la salida en un panel Build Output",
      "Vista Source Control que gestiona el git real de la línea de comandos: estado de staging, commit, pull, push y fetch",
      "Project Manager: un seguimiento de tareas con estado, prioridad, categorías y filtros",
      "Vista Certificates para las identidades de firma de desarrollador (crear, solicitar, instalar, revocar, exportar)",
      "Paleta de comandos en Ctrl+Shift+P",
      "Auto Project y un panel Agents para trabajar en tareas con ayuda de IA",
    ],
    status: "working",
    statusNote:
      "El editor, los proyectos, la vista de git, la compilación y el asistente de proyecto nuevo funcionan (el asistente y Build se verificaron en vivo el 2026-11-07). El panel Agents es una maqueta, y ejecutar y depurar están planificados.",
    tasks: [
      {
        title: "Crear un proyecto nuevo",
        steps: [
          "Start › Development › Elara IDE.",
          "En la pantalla de bienvenida haz clic en New Project, o elige File › New Project.",
          "Escribe un nombre de proyecto (letras minúsculas y dígitos, hasta 16) y elige un tipo con Up/Down.",
          "Pulsa Enter o haz clic en “Create”. El proyecto se escribe en ~/Projects/<name> y se abre en el explorador.",
        ],
      },
      {
        title: "Abrir un proyecto existente",
        steps: [
          "Elige File › Open Project.",
          "Navega con la fila “..” y haciendo clic en las carpetas hasta que el selector diga “Project found” (la carpeta debe contener epa_config.json).",
          "Haz clic en “Open”.",
        ],
      },
      {
        title: "Editar y guardar un archivo",
        steps: [
          "Haz clic en un archivo del árbol del proyecto para abrirlo en una pestaña.",
          "Edita y después pulsa Ctrl+S (o File › Save).",
          "En una pestaña nueva sin título, File › Save As pide un nombre de archivo; haz clic en “OK”.",
        ],
      },
      {
        title: "Compilar el proyecto",
        steps: [
          "Abre un proyecto y una pestaña de archivo, y después elige Build › Build o pulsa Ctrl+B.",
          "Lee el resultado en el panel Build Output: “Build succeeded” o “Build failed”.",
        ],
      },
      {
        title: "Hacer commit de los cambios con git",
        steps: [
          "Abre la vista Source Control desde la barra de actividad.",
          "Escribe un mensaje en “Commit message” y haz clic en “Commit” (primero hay que poner los cambios en staging).",
          "Usa “Push”, “Pull” o “Fetch” según necesites.",
        ],
        note: "Si el proyecto no es un repositorio git, la vista dice “No repository in this project.”",
      },
      {
        title: "Crear una identidad de firma de desarrollador",
        steps: [
          "Abre la vista Certificates.",
          "Escribe un nombre en “Name for Create / Request” y haz clic en “Create”.",
          "Fíjate en el banner “MOCK PKI: not trusted for real”.",
        ],
      },
    ],
    limits: [
      "Todavía no se puede ejecutar ni depurar, y las compilaciones no se pueden cancelar.",
      "Ctrl+B solo funciona mientras hay una pestaña de archivo abierta.",
      "Las barras de desplazamiento solo admiten saltar con un clic; todavía no hay desplazamiento con la rueda del ratón ni arrastre del control deslizante.",
      "El árbol del explorador no se actualiza automáticamente.",
      "Necesita una pantalla de al menos 800 × 440. En un móvil muestra “IDE has no layout for this display.” y se cierra.",
      "Los certificados de desarrollador proceden de una autoridad simulada y no son de confianza real.",
    ],
  },
  {
    slug: "security-test-centre",
    name: "Security Test Centre",
    category: "Security",
    tagline: "Ejecuta sondas de seguridad en vivo contra el SO en ejecución y ve PASS / FAIL con evidencias.",
    summary:
      "Una aplicación de autoprueba. Cada sonda intenta algo que haría un atacante o una aplicación con errores, como desbordar un búfer, falsificar la identidad de un emisor o pedir una operación privilegiada, y comprueba que el SO lo detiene y sigue funcionando.",
    launch: "Start › System › Security Test Centre",
    distribution: "bundled",
    features: [
      "Unas 75 sondas activas en 21 categorías (desbordamiento de memoria, fuera de límites, identidad del emisor, crecimiento de privilegios, ACL del sistema de archivos y más)",
      "Cada sonda se ejecuta en un proceso desechable nuevo; PASS exige exactamente el fallo esperado y una petición posterior sana",
      "Vistas Report y Description para cada prueba: evidencias frente a la explicación completa",
      "Controles “Run all tests”, “Run again” y “Cancel”, además de una casilla Archived tests",
      "Un análisis de lagunas de validación sobre todos los ejecutables instalados",
      "Fuzzing de descriptores en invitados aislados (puede estar desactivado en algunas compilaciones)",
    ],
    status: "partial",
    statusNote:
      "La GUI y el ejecutor se compilan y las comprobaciones del lado del host pasan. La ejecución en vivo en el escritorio del conjunto completo de sondas sigue pendiente, y los resultados describen solo estas sondas; no son una certificación del sistema.",
    tasks: [
      {
        title: "Ejecutar una prueba",
        steps: [
          "Start › System › Security Test Centre.",
          "Elige una categoría en la lista de la izquierda (usa Previous / Next para pasar de página entre categorías).",
          "Haz clic en el botón de una prueba, por ejemplo “Write overflow” en Memory overflow, y lee el resultado en el panel del informe.",
        ],
      },
      {
        title: "Ejecutar un lote de pruebas",
        steps: ["Haz clic en “Run all tests”. Usa “Cancel” para detenerlas."],
        note: "No se ha confirmado si esto ejecuta todas las categorías o solo la visible.",
      },
      {
        title: "Leer por qué existe una prueba",
        steps: [
          "Selecciona una prueba y elige el botón de opción “Description”. Elige “Report” para volver a las evidencias.",
        ],
      },
      { title: "Volver a ejecutar una prueba", steps: ["Selecciona la prueba y haz clic en “Run again”."] },
      { title: "Ver las pruebas archivadas", steps: ["Marca “Archived tests”."] },
    ],
    limits: [
      "Los informes viven en la memoria de la aplicación solo durante la sesión.",
      "Las sondas nunca agotan la memoria del host ni provocan fallos que detengan el sistema.",
      "Las sondas atascadas se limpian a los 120 segundos.",
    ],
  },
  {
    slug: "firewall",
    name: "Firewall",
    category: "Security",
    tagline: "Consulta y edita el filtro de paquetes integrado en el kernel de red.",
    summary:
      "Un filtro de paquetes al estilo de iptables que vive dentro del kernel de red, de modo que ningún programa puede eludirlo. La ventana se abre en solo lectura para los usuarios normales; “Unlock” la reinicia con derechos de administrador.",
    launch: "Start › System › Firewall",
    distribution: "bundled",
    features: [
      "Cadenas INPUT y OUTPUT, con las reglas probadas en orden y después la política de la cadena (ACCEPT o DROP)",
      "Coincidencia por protocolo, interfaz, dirección de origen y de destino, puertos o rangos, y estado de la conexión (NEW, ESTABLISHED, RELATED)",
      "Destinos: ACCEPT, DROP, REJECT y LOG",
      "Contadores de paquetes y de bytes por regla y por cadena, actualizados cada segundo",
      "Controles para subir, bajar, eliminar, vaciar (flush) y poner a cero los contadores",
      "Seguimiento de conexiones para la coincidencia de estado",
      "Un gemelo de línea de comandos de iptables (iptables -A, -I, -D, -R, -C, -F, -P, -Z, -L, -S)",
    ],
    status: "working",
    statusNote:
      "La coincidencia de reglas se prueba con pruebas unitarias frente a un oráculo de iptables. Las reglas todavía no sobreviven a un reinicio.",
    tasks: [
      {
        title: "Ver las reglas",
        steps: [
          "Start › System › Firewall. Un usuario normal ve “Read-only: Unlock to change”.",
          "Elige INPUT u OUTPUT en el menú desplegable “Chain”.",
        ],
      },
      {
        title: "Desbloquear para cambiar reglas",
        steps: [
          "Haz clic en “Unlock”. El estado dice “Asking gsudo for root…”.",
          "En la ventana “Run as root” introduce tu contraseña y haz clic en “Launch”.",
          "El Firewall se reabre con “Administrator: changes allowed”.",
        ],
      },
      {
        title: "Añadir una regla",
        steps: [
          "En “Add a rule”, elige Chain, Target, Protocol e Interface; rellena Source, Destination y los puertos según haga falta (vacío significa cualquiera).",
          "Haz clic en “Add rule”. El estado muestra “Rule added”, o un error como “Ports need TCP or UDP”.",
        ],
        note: "La tabla admite hasta 64 reglas.",
      },
      {
        title: "Cambiar la política predeterminada",
        steps: ["Elige ACCEPT o DROP en el menú desplegable de política y haz clic en “Set policy”."],
      },
      {
        title: "Reordenar o eliminar una regla",
        steps: ["Haz clic en una regla de la tabla y después en “Move up”, “Move down” o “Delete rule”."],
      },
    ],
    limits: [
      "Al arrancar la tabla está vacía y todas las políticas son ACCEPT; las reglas se pierden al reiniciar.",
      "No hay tablas nat ni mangle, cadenas definidas por el usuario ni coincidencias negadas.",
      "El seguimiento de conexiones no tiene tiempos de espera y todavía no se clasifica nada como RELATED.",
    ],
  },
  {
    slug: "run-as-root",
    name: "Run as root (gsudo)",
    category: "Security",
    tagline: "La pequeña ventana que te pide la contraseña antes de que una aplicación obtenga derechos de administrador.",
    summary:
      "La elevación a administrador en Elara OS es siempre explícita. O bien ejecutas un comando con sudo en el Terminal, o bien una aplicación abre la ventana “Run as root”. En ambos casos se comprueba que tu cuenta figura en /etc/sudoers, se autentica tu contraseña y solo entonces se pide a la autoridad de procesos que lance el destino como root.",
    launch: "Se abre automáticamente, por ejemplo desde el botón “Unlock” del Firewall",
    distribution: "bundled",
    features: [
      "Ventana “Run as root” con los campos Target, Password y Status y un botón Launch",
      "Comprueba el archivo sudoers y autentica contra el registro de usuarios",
      "Se muestra la ruta completa del programa que se va a ejecutar, repartida en varias filas y nunca recortada",
      "Los tokens de lanzamiento son de un solo uso",
      "Mensajes de estado claros: “Not sudoer”, “Bad password”, “Launched as root”",
      "Varias contraseñas incorrectas seguidas bloquean la cuenta durante un tiempo; lo aplica la autoridad de usuarios, no la ventana",
      "El mismo flujo lo usan sudo en el Terminal y la fila Admin password del Software Centre",
    ],
    status: "working",
    statusNote: "Lo usan en vivo el Software Centre y el Firewall.",
    tasks: [
      {
        title: "Elevar una aplicación que ofrece Unlock",
        steps: [
          "Haz clic en el botón “Unlock” de la aplicación, por ejemplo en el Firewall.",
          "En “Run as root”, escribe tu contraseña en “Password” y haz clic en “Launch”.",
          "“Status” muestra “Launched as root”.",
        ],
      },
      {
        title: "Ejecutar un comando como root en el Terminal",
        steps: [
          "Abre el Terminal, escribe sudo <command> (por ejemplo sudo iptables -L) y pulsa Enter.",
          "En “[sudo] password:” escribe tu contraseña.",
        ],
      },
    ],
    limits: [
      "Los nombres de usuario están limitados a 16 bytes y las contraseñas a 128 bytes.",
      "Añadir un usuario a /etc/sudoers se hace editando el archivo; no se ha encontrado ninguna interfaz para ello.",
    ],
  },
  {
    slug: "evc-designer",
    name: "EVC Designer",
    category: "Development",
    tagline: "Edita gráficos Elara Vector Container (.evc), empezando por el tema del cursor del ratón.",
    summary:
      "Un pequeño editor para el formato de gráficos vectoriales propio del SO. En la práctica edita archivos de cursor: eliges un cursor, añades formas, mueves sus puntos de control en una cuadrícula y guardas.",
    launch: "Start › Development › Designer",
    distribution: "bundled",
    features: [
      "Lista de cursores: Default, Pointer, Hand, IBeam, Text, Move, Crosshair, Wait, EW Resize, NS Resize, All Scroll",
      "Un lienzo de 32 × 32 unidades con una línea de cuadrícula cada cuatro celdas y tiradores de puntos",
      "Añade formas Line, Square, Circle y Triangle; mueve los puntos de control haciendo clic en una celda",
      "Lista de instrucciones y un panel Properties",
      "Guardar, recargar y una protección “Unsaved: close again to discard”",
    ],
    status: "partial",
    statusNote:
      "El flujo de edición funciona. Las formas se previsualizan como cajas en lugar de rasterizadas, solo se listan 14 instrucciones y no se ha encontrado en la interfaz ninguna edición de color ni de borde.",
    tasks: [
      {
        title: "Editar un cursor",
        steps: [
          "Start › Development › Designer.",
          "Haz clic en el nombre de un cursor de la lista “Cursors”. Al seleccionarlo se carga, y se descartan las ediciones sin guardar.",
          "Haz clic en “Add Line”, “Add Square”, “Add Circle” o “Add Tri”, selecciona la forma en “Instructions”, elige un botón de punto (P0 a P3) y haz clic en una celda del lienzo.",
          "Haz clic en “Save”. El estado indica “Saved”.",
        ],
      },
      {
        title: "Cerrar con ediciones sin guardar",
        steps: [
          "Haz clic en el botón de cierre de la ventana. Avisa “Unsaved: close again to discard”; ciérrala de nuevo para descartar.",
        ],
      },
    ],
    limits: [
      "Los documentos están limitados a 8 KB.",
      "Guardar escribe en los archivos del tema de cursores del sistema; los requisitos de permisos todavía no están confirmados.",
    ],
  },
  {
    slug: "ui-forms-test",
    name: "UI Forms Test",
    category: "Development",
    tagline: "Una aplicación de prueba de concepto para el pipeline de formularios declarativos: entra un formulario JSON, sale una ventana nativa.",
    summary:
      "Una ventana descrita por un formulario JSON y generada como código E. Ejercita entradas de texto, un campo de contraseña, botones, una lista y un área de texto de varias líneas. Es una prueba para desarrolladores, no una aplicación para el usuario final.",
    launch: "Start › Development › UI Test",
    distribution: "bundled",
    features: [
      "Campos Name y Password con la longitud en vivo",
      "Botones Greet, Clear, Lock name y Close",
      "Una lista (Alpha, Beta, Gamma) y un indicador “Last event”",
      "Pruebas rápidas de fuentes: pangrama, pares de kerning, anchos mixtos",
      "Un área Notes de varias líneas con ajuste de línea y un contador de bytes",
      "Una segunda disposición, en una sola columna, para sesiones de móvil (handheld): el mismo programa elige su disposición según la pantalla en la que se abre",
    ],
    status: "working",
    statusNote: "Una aplicación de prueba para desarrolladores; no conserva datos persistentes.",
    tasks: [
      {
        title: "Probar el toolkit de formularios",
        steps: [
          "Start › Development › UI Test.",
          "Escribe un nombre en “Name” y haz clic en “Greet”.",
          "Haz clic en un elemento de la lista (Alpha, Beta o Gamma) y observa “Last event”.",
        ],
      },
      {
        title: "Ver la disposición para móvil",
        steps: [
          "Conéctate desde un móvil (por ejemplo con la aplicación Elara Remote para Android), para que la sesión use la pantalla de inicio del móvil.",
          "Toca UI Test en la pantalla de inicio. El encabezado dice “Forms test: handheld, touch” y los widgets están en una sola columna.",
        ],
      },
    ],
  },
  {
    slug: "graphics-probe",
    name: "Graphics Probe",
    category: "System",
    tagline: "Un diagnóstico que comprueba de extremo a extremo la decodificación de imágenes y fuentes.",
    summary:
      "Abre los archivos del logotipo del sistema y la fuente predeterminada, gestiona los módulos PNG, JPEG, BMP y TrueType e informa de cada paso de decodificación. Es un diagnóstico para quienes construyen el SO, sin interfaz de widgets.",
    launch: "Start › System › Graphics Probe",
    distribution: "bundled",
    features: [
      "Decodifica las cabeceras PNG, JPEG y BMP e informa del tamaño, el tipo de color y la profundidad",
      "Rasteriza un glifo a través del directorio TrueType y las tablas cmap, loca y glyf",
      "Emite fotogramas numerados para que los lea el host",
    ],
    status: "partial",
    statusNote: "Diagnóstico para desarrolladores. No se lanza al arrancar y no muestra nada sobre lo que un usuario pueda actuar.",
    tasks: [],
  },
];
