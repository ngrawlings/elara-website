import type { App } from "../types";

/**
 * Aplicaciones independientes: construidas fuera del árbol del sistema operativo, distribuidas como paquetes .eos firmados y nunca preinstaladas.
 * Fuente: standalone-apps/*, comprobado con master 36742b3a8 (12 de diciembre de 2026).
 */
export const standaloneApps: App[] = [
  {
    slug: "elara-word",
    name: "Elara Word",
    category: "Everyday",
    tagline: "Un procesador de textos con maquetación de impresión A4, guardado/apertura de DOCX y exportación a PDF.",
    summary:
      "El primer proyecto de aplicación independiente: un editor de documentos paginado real escrito en E. Dibuja páginas A4 con márgenes de una pulgada sobre un escritorio gris, guarda archivos DOCX genuinos y exporta PDF.",
    launch: "Start › Office › Elara Word",
    distribution: "standalone",
    features: [
      "Páginas A4 con maquetación de impresión, con cursor, escritura, Enter, Backspace/Delete, flechas, Home/End, Page Up/Down y movimientos por palabra con Ctrl",
      "Negrita, cursiva, subrayado y tachado; tamaño de fuente; alineación a la izquierda, centrada, a la derecha y justificada; texto UTF-8",
      "Menús File y Format con una barra de herramientas: New, Open, Save, B, I, U, alineación, Export PDF",
      "Save escribe un DOCX real y Open lo vuelve a leer (párrafos, alineación, tramos de texto y formato)",
      "Export PDF escribe un archivo PDF 1.4",
      "Fuentes incluidas: DejaVu, Liberation Serif/Sans/Mono, Carlito y Caladea",
    ],
    status: "partial",
    statusNote:
      "Un procesador de textos básico que funciona, verificado en vivo sobre una imagen de Elara OS. Está lejos de ser un estándar de la industria: tablas, imágenes, estilos, listas, encabezados, corrector ortográfico e historial de deshacer siguen pendientes.",
    tasks: [
      {
        title: "Instalar Elara Word",
        steps: [
          "Abre el Software Centre y busca «Elara Word» en Discover.",
          "Haz clic en «Install», escribe la contraseña de administrador y haz clic en «OK».",
          "O, desde el Terminal con un paquete local: sudo eos install word.eos",
        ],
      },
      {
        title: "Escribir y guardar un documento",
        steps: [
          "Start › Office › Elara Word.",
          "Escribe en la página; usa los botones B, I y U y los botones de alineación.",
          "Haz clic en Save (o File › Save). Document.docx se escribe en tu carpeta Documents y el estado muestra «Saved to Documents».",
        ],
      },
      {
        title: "Abrir un documento guardado",
        steps: ["Haz clic en Open (o File › Open). Document.docx se vuelve a leer desde tu carpeta Documents."],
      },
      {
        title: "Exportar a PDF",
        steps: ["Elige File › Export › PDF, o haz clic en Export PDF.", "El estado muestra «PDF saved to Documents»."],
      },
    ],
    limits: [
      "El nombre de archivo es fijo (Document.docx y Document.pdf), así que solo se puede trabajar con un documento a la vez; todavía no hay selector de archivos.",
      "No hay tablas, imágenes, estilos, listas, encabezados ni pies de página, corrector ortográfico ni control de cambios.",
      "La instalación es lenta en la VM: un paquete de varios megabytes tarda minutos en verificarse y más en descomprimirse.",
    ],
  },
  {
    slug: "elara-sheets",
    name: "Elara Sheets",
    category: "Everyday",
    tagline: "Una hoja de cálculo con varias hojas, una barra de fórmulas, 13 tipos de gráfico y exportación a CSV.",
    summary:
      "Una hoja de cálculo temprana en E: una cuadrícula con letras de columna y números de fila, celda activa, rangos de selección, un cuadro de nombre y una barra de fórmulas, varias hojas con nombre y gráficos construidos a partir de una selección.",
    launch: "Start › Office › Elara Sheets",
    distribution: "standalone",
    features: [
      "Cuadrícula con rangos de selección (A1:C4), cuadro de nombre y barra de fórmulas",
      "Los valores de celda son IEEE binary64; booleanos TRUE y FALSE",
      "Hasta 255 hojas con nombre, con pestañas y un menú Sheet: insertar, eliminar, renombrar, siguiente y anterior",
      "13 tipos de gráfico: columnas, columnas apiladas y al 100 %, barras, líneas, líneas apiladas, áreas, áreas apiladas, circular, anillo, dispersión y dispersión con líneas",
      "Barra de estado que muestra Sum, Average y Count de la selección",
      "Exportación a CSV (RFC 4180) de la hoja activa",
    ],
    status: "partial",
    statusNote:
      "La cuadrícula, los gráficos y la exportación a CSV funcionan. Todavía no están disponibles la evaluación de fórmulas, XLSX, Open/Save ni la exportación a PDF (esos elementos de menú dicen «Not available yet», es decir, «todavía no disponible»).",
    tasks: [
      {
        title: "Introducir datos y crear un gráfico",
        steps: [
          "Start › Office › Elara Sheets.",
          "Haz clic en las celdas y escribe valores; pulsa Enter o Tab para moverte.",
          "Selecciona los datos y luego elige Insert › Chart y un tipo de gráfico.",
        ],
      },
      {
        title: "Exportar una hoja a CSV",
        steps: [
          "Elige File › Export › CSV.",
          "El archivo se escribe en tu carpeta Documents como <sheet name>.csv, por ejemplo «Sheet1.csv saved to Documents».",
        ],
      },
      {
        title: "Gestionar las hojas",
        steps: ["Usa el menú Sheet para insertar, renombrar, eliminar o cambiar de hoja, o haz clic en la pestaña de una hoja."],
        note: "Los nombres de hoja tienen como máximo 31 caracteres y no pueden contener : \\ / ? * [ ].",
      },
    ],
    limits: [
      "Todavía no hay fórmulas: la barra de fórmulas solo muestra el texto de entrada de la celda.",
      "No hay formatos de número, ordenar ni filtrar, ni interoperabilidad con XLSX/ODS.",
    ],
  },
  {
    slug: "elara-studio-3d",
    name: "Elara Studio 3D",
    category: "Creative",
    tagline: "Un estudio de diseño 3D donde una persona y Claude construyen escenas juntos, en sus primeras etapas.",
    summary:
      "Cada escena está pensada para guardarse como caso de prueba del Elara 3D IR, el flujo de operaciones que ejecutan tanto el renderizador por software del gestor de ventanas como el pipeline Vulkan del cliente de escritorio remoto. Hoy tiene las etapas del viewport del plan: un viewport, un pequeño conjunto de objetos y la selección con un clic.",
    launch: "Launch key studio3d (todavía no hay ninguna entrada registrada en el menú Start)",
    distribution: "standalone",
    features: [
      "Un viewport de 560 × 440 con un panel lateral; la aplicación envía un registro 3D IR al gestor de ventanas, que lo rasteriza",
      "Escena inicial con plano de suelo, caja, esfera y una luz direccional; sombreado Lambert con descarte de caras traseras",
      "Cámara orbital: arrastrar con el botón izquierdo o central orbita, con el derecho desplaza, la rueda y +/− hacen zoom, R restablece",
      "Añade una caja (B), una esfera (S) o una baldosa de plano (P); Delete elimina la selección",
      "Haz clic en un objeto para seleccionarlo; se selecciona lo que se ve dibujado, igual en la pantalla de la máquina que en una sesión remota",
      "Una cuadrícula de suelo bajo la escena",
      "Varias ventanas del estudio pueden ejecutarse una junto a otra",
    ],
    status: "partial",
    statusNote:
      "Las etapas del viewport de un plan por etapas, vistas funcionar en vivo en noviembre de 2026. Guardar y cargar escenas, los paneles de outliner y de propiedades, un gizmo de transformación y la colaboración con Claude son etapas posteriores y no se han entregado.",
    tasks: [
      {
        title: "Mirar alrededor y añadir objetos",
        steps: [
          "Instala el paquete org.elara.studio3d desde el Software Centre o con sudo eos install.",
          "Arrastra para orbitar, arrastra con el botón derecho para desplazar, usa la rueda para hacer zoom, o haz clic en «Reset view».",
          "Pulsa B, S o P (o usa los botones) para añadir una caja, una esfera o una baldosa de plano. El objeto nuevo queda seleccionado.",
          "Haz clic en un objeto para seleccionarlo, o en el fondo para deseleccionar. Pulsa Delete (o haz clic en «Delete») para eliminar la selección.",
        ],
      },
    ],
    limits: [
      "Como máximo 24 objetos («Scene full») y un registro IR de 16 KB.",
      "Necesita un gestor de ventanas que conozca el tipo de widget 3D IR; de lo contrario, el viewport no dibuja nada.",
    ],
  },
  {
    slug: "elara-tor",
    name: "Elara Tor",
    category: "Internet",
    tagline: "Un cliente Tor nativo escrito en E: SOCKS5 y servicios onion, en una red de pruebas privada.",
    summary:
      "Un servicio en segundo plano que arranca a partir de las autoridades de directorio, construye un circuito de tres saltos y transporta conexiones SOCKS5 por él. Puede alcanzar servicios onion v3 como cliente y alojar hasta dos. No tiene interfaz gráfica propia.",
    launch: "Servicio: sudo service start tor",
    distribution: "standalone",
    features: [
      "Gestión del consenso y de los microdescriptores, handshake ntor, enlace TLS 1.2 con el guard, control de flujo SENDME",
      "SOCKS5 CONNECT a una dirección IPv4 o a un nombre de host, con los nombres resueltos en la salida para que el DNS no se filtre",
      "Cliente de servicios onion para direcciones .onion de 56 caracteres",
      "Aloja hasta dos servicios onion v3 a partir de líneas de torrc o de la página Tunnels del Control Panel",
      "El progreso del arranque se publica en el sistema; el Browser y Elara Tunnels pueden usarlo",
    ],
    status: "partial",
    statusNote:
      "Verificado en una red privada de relays Tor sin modificar: arranque en menos de diez segundos y transferencia de datos íntegra. La red pública de Tor no se ha probado, así que todavía no debe usarse como herramienta de anonimato.",
    tasks: [
      {
        title: "Instalar e iniciar el servicio",
        steps: [
          "Instala el paquete con sudo eos install org.elara.tor-0.1.0.eos (o desde el Software Centre).",
          "Crea /var/lib/tor/torrc con líneas DirAuthority (y, opcionalmente, un SocksPort).",
          "Ejecuta sudo service start tor.",
        ],
        note: "No hay una lista integrada de autoridades de directorio; sin un torrc, el servicio rechaza todas las conexiones. El servicio es manual y no se inicia con el arranque del sistema.",
      },
      {
        title: "Navegar a través de Tor",
        steps: [
          "Asegúrate de que el servicio está en ejecución.",
          "En el Browser, haz clic en el botón de ruta para que muestre Tor en lugar de «direct».",
          "Carga una página, incluidas las direcciones .onion.",
        ],
      },
    ],
    limits: [
      "Gestiona como máximo 64 relays por solicitud, lo cual basta para una red de pruebas y se queda muy lejos del tamaño de la red pública.",
      "No hay selección de ruta ponderada por ancho de banda, persistencia de guards, aislamiento de circuitos ni autorización de clientes onion.",
      "El rendimiento está limitado por la VM, alrededor de 7 KiB/s en las pruebas.",
    ],
  },
  {
    slug: "elara-tunnels",
    name: "Elara Tunnels",
    category: "Internet",
    tagline: "Túneles TCP cifrados y persistentes, con una pila de cifrado por capas, túneles servidor TLS 1.3 y una página en el Control Panel.",
    summary:
      "Un paquete instala el servicio tunneld y una página de Settings llamada Tunnels. Un túnel es un servidor (acepta, autentica y reenvía a un destino local) o un cliente (escucha en local y envuelve cada conexión en un túnel cifrado). Un túnel servidor también puede hablar TLS 1.3 estándar, que es como se exponen a la red los servicios de Elara.",
    launch: "Settings › Tunnels",
    distribution: "standalone",
    features: [
      "Autenticación por túnel: clave precompartida, asimétrica (ECDH P-256 efímero con identidades Ed25519) o híbrida",
      "De una a cuatro capas de cifrado ordenadas entre aes128-ctr, aes128-gcm, sha256-ctr y hmac-sha256, con al menos una capa autenticante",
      "Túneles servidor TLS 1.3: clientes corrientes como curl o un navegador web llegan a un servicio que solo escucha en la propia máquina",
      "Las tramas repetidas, perdidas o reordenadas terminan la sesión",
      "Una identidad Ed25519 por servicio, mostrada como Identity key",
      "Enrutado opcional de un túnel cliente a través de Elara Tor, y publicación de un túnel servidor como servicio onion",
      "Página del Control Panel con Reload, páginas de túneles, contadores de tráfico y de errores y un editor de la pila de cifrado",
    ],
    status: "working",
    statusNote:
      "Un prototipo probado: verificado en vivo en un invitado arrancado, con datos de hasta 1 MB a través de túneles encadenados y la página del Control Panel controlada en vivo. Los túneles servidor TLS son la vía por la que se llega al servidor de aprovisionamiento por HTTPS. El rendimiento es bajo porque la criptografía se ejecuta en la VM.",
    tasks: [
      {
        title: "Instalar y abrir la página",
        steps: [
          "Instala con sudo eos install org.elara.tunnels-0.1.3.eos (o desde el Software Centre). El servicio se inicia de inmediato y en cada arranque.",
          "Abre Start › Settings y elige «Tunnels» en la lista de la izquierda.",
        ],
      },
      {
        title: "Configurar túneles",
        steps: [
          "Edita /var/lib/tunnels/tunnels.json (hasta 16 túneles).",
          "En Settings › Tunnels pulsa «Reload».",
          "Intercambia las claves públicas de identidad entre los dos extremos y usa el mismo modo de autenticación y la misma pila de cifrado en ambos.",
        ],
        note: "No está documentado crear un túnel completamente nuevo desde la interfaz gráfica; añadir túneles implica editar el archivo JSON.",
      },
    ],
    limits: [
      "Como máximo 16 túneles y 64 sesiones concurrentes; solo IPv4.",
      "Aproximadamente 40 KiB/s por un túnel, menos con GCM o con pilas encadenadas.",
      "Las sesiones existentes conservan su pila anterior tras una edición.",
    ],
  },
  {
    slug: "local",
    name: "Local",
    category: "Everyday",
    tagline: "Chat y tableros de proyecto compartidos para todos los que inician sesión en la misma máquina.",
    summary:
      "Una intranet para una máquina Elara multiusuario. Un servicio hub es propietario de todos los canales, mensajes y archivos; cada usuario ejecuta una ventana cliente. El hub lee la identidad de cada llamante del emisor sellado por la VM, así que un usuario no puede suplantar a otro.",
    launch: "Launch key local (todavía no hay ninguna entrada registrada en el menú Start)",
    distribution: "standalone",
    features: [
      "Una sala global #, grupos y conversaciones directas con contadores de no leídos",
      "New group, Message, Add member y Leave",
      "Mensajes de hasta 400 bytes, con edición y eliminación de tus propios mensajes",
      "Adjuntos de hasta 2 MB con miniaturas de imagen; haz clic en uno para guardarlo en ~/Downloads",
      "Tableros de proyecto compartidos por los miembros del grupo: tarjetas, columnas, responsables y fechas de entrega, con arrastrar para mover",
    ],
    status: "partial",
    statusNote:
      "El chat, los adjuntos y los tableros están construidos y comprobados en el host dentro de la VM, pero la aplicación todavía no se ha ejecutado en un Elara OS arrancado. Considérala como no funcional de extremo a extremo.",
    tasks: [
      {
        title: "Instalar y abrir Local",
        steps: [
          "Como administrador, ejecuta sudo eos install org.elara.local-0.1.2.eos.",
          "Cada usuario abre Local con su launch key; si quieres, añade a mano una entrada en el menú Start en ~/.config/start_menu.json.",
        ],
      },
      {
        title: "Iniciar una conversación",
        steps: [
          "Elige un canal a la izquierda, o haz clic en «Message» y escribe un nombre de usuario.",
          "Escribe en el cuadro de mensaje y haz clic en «Send» (Enter envía; Shift+Enter añade una línea nueva).",
        ],
      },
    ],
    limits: [
      "Nada sale de la máquina: no es un chat de red.",
      "El hub sirve los últimos 4096 mensajes de todos los canales; cada usuario puede tener hasta 1024 de ellos y 256 adjuntos («You hold your share; wait a bit»).",
      "El historial paginado, las listas de comprobación en las tarjetas y los hilos de comentarios siguen pendientes.",
    ],
  },
  {
    slug: "provisioning-server",
    name: "Elara Provisioning Server",
    category: "System",
    tagline: "El repositorio de paquetes de Elara: almacena todas las versiones publicadas y sirve las actualizaciones.",
    summary:
      "Un servicio independiente escrito en E. Almacena todas las versiones de todos los paquetes .eos, las indexa, mantiene un registro de identificadores de paquete y de kernel y sirve una API REST sobre HTTP, incluidos el protocolo de actualización y los canales de versiones del sistema. El primer servidor se crea instalando a mano su paquete; las demás máquinas obtienen entonces las aplicaciones de él.",
    launch: "Servicio: elara.service.provisioning",
    distribution: "standalone",
    features: [
      "Publicación con comprobación de firma; el primer firmante es propietario de un identificador de paquete y las versiones son inmutables",
      "Descarga por identificador y versión o por SHA-256, en streaming",
      "Protocolo de actualización que planifica una transacción completa con dependencias, URL de artefactos, hashes y orden de instalación",
      "Canales de versiones del sistema, hallazgos de brechas de validación, retiradas y avisos de retirada firmados",
      "Almacenamiento de solo anexado, protegido con CRC, con blobs direccionados por contenido",
      "HTTPS mediante un túnel TLS de Elara Tunnels delante de él; por defecto el servidor solo escucha en la propia máquina",
      "Las comprobaciones de subidas largas pueden responder más tarde: un cliente que lo pide recibe un número de subida y consulta el resultado",
      "Un endpoint /healthz",
    ],
    status: "partial",
    statusNote:
      "El motor está verificado frente a un planificador de referencia y el servidor se ha ejecutado en vivo en un disco virtual dedicado; una prueba en vivo de actualización del sistema lo ejecuta detrás de un túnel TLS de Elara Tunnels. Atiende una solicitud a la vez.",
    tasks: [
      {
        title: "Configurar un servidor de paquetes",
        steps: [
          "Compila el paquete con la herramienta de compilación de provisioning.",
          "Instálalo a mano con eos install <bundle> --require-signed en una máquina con la red configurada.",
          "Pon delante un túnel TLS de Elara Tunnels y compruébalo con un HTTPS GET a /healthz a través del túnel.",
        ],
      },
    ],
    limits: [
      "Sin TLS propio: el HTTPS lo pone el túnel TLS de Elara Tunnels que tiene delante.",
      "Los endpoints de resolución de paquetes y de desarrolladores están aplazados.",
    ],
  },
];
