import type { Library, PlatformTopic, Service } from "../types";

export const platformTopics: PlatformTopic[] = [
  {
    slug: "authorities",
    title: "El diseño basado en autoridades",
    summary:
      "Elara OS es un sistema de estilo microkernel escrito en E y compilado a EPA, el conjunto de instrucciones del procesador Elara. Cada servicio del sistema operativo es un programa independiente llamado autoridad que es propietario de exactamente un recurso.",
    points: [
      "Las autoridades no comparten memoria. Intercambian mensajes tipados y acotados, y sus nombres tienen el aspecto de elara.os.filesystem o elara.os.tcp.",
      "Cada autoridad declara una ACL de emisores permitidos. Las rutas entre autoridades se conceden de forma dinámica, solo cuando ambos extremos están registrados y la ruta sigue el árbol de autoridades.",
      "La VM sella cada mensaje con el id de proceso y el id de propietario reales del emisor, así que un proceso de usuario nunca puede afirmar un uid en una carga útil (payload).",
      "Los emisores sensibles también están ligados a su ruta de lanzamiento: la autoridad de instalación actúa solo para el /usr/bin/eos real ejecutándose como root.",
      "La memoria compartida global guarda registros de estado publicados que las apps pueden leer, como el reloj de pared, bajo reglas de ACL.",
    ],
    status: "working",
    analogy:
      "Un pueblo de oficinas con una sola función: una es propietaria del registro de la propiedad, otra de la sala de correo, otra del mostrador de identificación. Solo se comunican enviándose formularios estándar, y un guardia en la puerta comprueba que el visitante esté en la lista de invitados de la oficina a la que quiere ir.",
  },
  {
    slug: "boot",
    title: "Secuencia de arranque",
    summary:
      "El host lee el disco virtual, el código de arranque del firmware encuentra la imagen real del kernel en la partición raíz ext4, y el SO levanta sus autoridades y la pantalla de inicio de sesión.",
    points: [
      "El host se lanza desde una imagen NVRAM de estilo TPM y extrae el firmware solo después de que el TPM virtual verifica los hashes del firmware y del certificado.",
      "El firmware lee la GPT, registra particiones y dispositivos de bloques, monta el sistema de archivos ext4 raíz y transmite /boot/elara/kernel.bin a través de la E/S de bloques.",
      "El kernel por etapas inicia las autoridades de ejecución, monta los sistemas de archivos de ejecución, lanza HID y la shell. La shell lanza primero la app de inicio de sesión y después el escritorio.",
      "Los componentes del sistema viven en /elara/system/, propiedad del kernel y de solo lectura.",
      "Arranca a 1280 × 720, 60 Hz, compuesto por el administrador de ventanas.",
    ],
    status: "working",
    analogy:
      "Como una BIOS de PC que encuentra el SO en el disco, salvo que la BIOS primero se verifica a sí misma contra un chip de seguridad virtual, y el kernel se lee a través del mismo controlador ext4 que el SO usa después.",
  },
  {
    slug: "processes",
    title: "Procesos",
    summary: "La autoridad de procesos es el único lugar que lanza, lista y mata programas y recuerda de qué archivo vino cada uno.",
    points: [
      "Los programas son ejecutables ELXPE001 empaquetados. Un lanzamiento abre el archivo a través de la autoridad del sistema de archivos, lo prepara, registra un PID y aplica el propietario elegido por la ruta de lanzamiento de confianza.",
      "Los hijos heredan el propietario del padre. Una ruta de lanzamiento de root puede elegir un propietario de menor privilegio, que es como se crea la shell de un usuario sin que sea nunca root.",
      "Las firmas de los ejecutables se comprueban antes de cada lanzamiento: una firma no válida se rechaza siempre, y las imágenes sin firmar se permiten solo bajo una política del sistema.",
      "Las apps se lanzan por clave mediante un manifiesto y un índice de lanzamiento.",
      "Un proceso puede registrar un manejador de fallos; los fallos recuperables pueden aparcarse y reanudarse.",
      "Una primitiva de hipervisor (hvrun) ejecuta un comando aislado en un grupo.",
    ],
    status: "working",
  },
  {
    slug: "io",
    title: "Autoridades de E/S",
    summary: "La mitad del SO que da la cara al hardware: cada recurso tiene una autoridad, lo más cerca posible del chipset de E/S virtual del host.",
    points: [
      "Frame IO es propietario de la pantalla. El administrador de ventanas compone ventanas, barra de tareas y puntero, y presenta al host un fotograma final RGB24.",
      "HID IO enruta el teclado, el ratón y otras entradas a la ventana enfocada, con distribuciones y teclas muertas aplicadas una sola vez para todas las apps.",
      "Block IO es la única autoridad que habla en bloques en bruto. Partition IO lee la GPT. La autoridad del sistema de archivos añade ext4 y una clase de objetos propiedad del kernel que ni siquiera root puede cambiar.",
      "Stream IO conecta con el host los paquetes enmarcados. Las autoridades del controlador de red, TCP, UDP y DNS se sitúan encima, con un firewall dentro del kernel de red.",
      "Un canal USB trae dispositivos desde el host, y los dispositivos seguros añaden un canal sellado AES-128-GCM con clave derivada del TPM.",
      "Límites registrados: escrituras de como máximo 512 bytes por solicitud, sin fsync, sin diario ext4 por ahora y sin IPv6.",
    ],
    status: "working",
    analogy:
      "Un puerto marítimo: block IO es la grúa que solo mueve contenedores, partition IO el plano del patio, el sistema de archivos el índice del almacén, y la pila de red la red de carreteras con su propia aduana.",
  },
  {
    slug: "registry",
    title: "Autoridades de registro y de políticas",
    summary: "Las autoridades de políticas por encima de la capa de E/S deciden quién es un usuario, quién puede hacer qué, y cómo se gestionan los números aleatorios y las instalaciones.",
    points: [
      "La autoridad de usuarios guarda la base de datos de cuentas, verifica contraseñas, lleva el registro de los grupos y gestiona las cuentas de servicio bloqueadas (uids de servicio del 200 al 999, personas desde el 1000).",
      "La autoridad de entropía mezcla el generador del host, el reloj, una semilla persistente y el jitter del temporizador, y es la única fuente de material de claves para las apps.",
      "La autoridad de instalación realiza las escrituras de archivos que eos necesita sobre objetos propiedad del kernel, pero solo para root ejecutando el eos real.",
      "La autoridad del hipervisor responde a las llamadas privilegiadas de un invitado dentro de un grupo aislado y rechaza el resto.",
      "Un propietario exclusivo del kernel está por encima de root y es propietario de los manifiestos, el índice de lanzamiento, los directorios de las apps y /elara/system, de solo lectura.",
      "La autoridad de seguridad es un marcador de posición que todavía no atiende ninguna solicitud, y el árbol de registro navegable es un diseño más que una funcionalidad.",
    ],
    status: "partial",
  },
  {
    slug: "packages",
    title: "Paquetes: .eos y el instalador",
    summary:
      "Un archivo .eos es un único archivo tar comprimido con gzip que contiene la app y un script de instalación, run.es, escrito en Elara Script. El instalador lo aplica sin conflictos de dependencias y registra exactamente lo que hizo.",
    points: [
      "run.es es un pequeño script declarativo: bundle, name, version, kind, un rango de compatibilidad elara, y bloques on install y on uninstall con copy, register y echo.",
      "Se ejecuta en un sandbox y solo puede tocar su propio directorio y lo que exponen los comandos register: app, menu, service, panel y user.",
      "Las versiones son MAJOR.MINOR.PATCH con rangos como >=1.2.0 <2.0.0. Una dependencia se instala en todo el sistema cuando es compatible, y si no, en el directorio propio de la app.",
      "Los archivos se comprueban estrictamente antes de extraerlos: solo archivos regulares, sin enlaces, dispositivos, .. ni rutas absolutas.",
      "Los paquetes pueden firmarse con Ed25519, con firmas poscuánticas como opción, y --require-signed rechaza los paquetes sin firmar.",
      "Herramientas para desarrolladores: eos_pack, elara_dev new, build, pack y publish, y plantillas para apps de GUI, LLM, comando, servicio y juegos 2D y 3D.",
    ],
    status: "working",
    analogy:
      "Un contenedor de transporte con una lista de embalaje: la lista dice adónde va cada elemento, y el inspector del puerto comprueba los precintos y anota cada estante utilizado.",
  },
  {
    slug: "updates",
    title: "Actualizaciones y retiradas (recalls)",
    summary: "Un servicio de actualización propiedad de root planifica las actualizaciones contra el servidor de paquetes, mantiene una caché local y gestiona las retiradas de seguridad. Las actualizaciones del sistema son versiones firmadas aparte.",
    points: [
      "El servicio construye por sí mismo una solicitud de plan para hasta ocho componentes, y el servidor responde con una transacción que incluye dependencias, URL de artefactos, hashes y orden de instalación.",
      "Replica el servidor de paquetes en un repositorio local dos minutos después de iniciarse y cada quince minutos.",
      "Antes de una actualización, se pide a las apps en ejecución que se cierren como lo hace su botón de cierre; no se fuerza el cierre de nada.",
      "Las versiones del sistema están firmadas, numeradas de forma monótona para que no puedan retroceder, y se aplican con una ranura (slot) de kernel A/B y un arranque de prueba.",
      "Una brecha de validación confirmada lleva al servidor a retirar esa versión y emitir una retirada firmada que los dispositivos recogen en segundo plano.",
    ],
    status: "partial",
  },
  {
    slug: "provisioning",
    title: "Servidor de aprovisionamiento",
    summary: "La única fuente de verdad para el software y las versiones del sistema, escrito en E e instalado como cualquier otra app.",
    points: [
      "Guarda para siempre todas las versiones publicadas, solo con añadidos, con registros protegidos por CRC y blobs direccionados por contenido.",
      "Indexa por paquete, versión, id de kernel y certificado de desarrollador, y mantiene un registro que impide que dos proveedores usen el mismo nombre de kernel.",
      "Sirve por HTTP la publicación, la descarga, la planificación de actualizaciones, los canales de versiones del sistema, los hallazgos y las retiradas.",
      "Planificado: un tipo de paquete de perfil para que un cliente nuevo pueda configurarse desde el servidor, con su canal de SO, apps, red, nombre de host y cuenta.",
    ],
    status: "partial",
  },
  {
    slug: "host",
    title: "Cómo se ejecuta hoy Elara OS",
    summary: "Elara OS se ejecuta en una máquina virtual sobre un host Linux. Todavía no se distribuye silicio Elara real (bare-metal).",
    points: [
      "El host en C++ es una sencilla superficie Vulkan que es propietaria de la ventana de pantalla, lanza la VM de EPA, atiende la E/S de bloques contra imágenes de unidades virtuales, inyecta la entrada, hace de proxy de USB e intercepta la red.",
      "Un chipset de E/S virtual en Python ofrece E/S de bloques en bruto y enrutamiento del reloj.",
      "El runtime libElaraParallelAssembly aporta la VM, el conjunto de instrucciones y el compilador de E, con pruebas de paridad con el hardware. Existe un backend VHDL como objetivo de paridad.",
      "Un lanzador para usuarios finales y una ISO de appliance basada en Buildroot arrancan directamente en el lanzador en QEMU y VirtualBox. Elegir un perfil desde un servidor y obtener un escritorio terminado sigue incompleto.",
      "Una ventana de panel frontal ofrece botones Config y Disk antes del arranque: número de núcleos, adaptador de red y el conjunto de discos.",
    ],
    status: "working",
  },
  {
    slug: "app-types",
    title: "Escribir para Elara OS",
    summary: "Cuatro tipos de ejecutables ampliables por el usuario, todos ejecutables EPA empaquetados, lanzados por la autoridad de procesos y que hablan con las autoridades mediante mensajes tipados.",
    points: [
      "App de GUI: se lanza por clave de lanzamiento, dibuja widgets descritos como formularios y recibe la entrada a través de un enrutador de entrada.",
      "Comando de CLI: lo lanza la shell o una sesión de comandos SSH, escribe stdout y stderr y termina con un evento de salida.",
      "Servicio del sistema: lo lanza el gestor de servicios, de larga duración y que normalmente publica un estado acotado.",
      "Extensión del Control Panel: una herramienta sin interfaz cuyo estado dibuja la ventana del Control Panel, registrada con register panel.",
      "Empieza con elara_dev new, o con el asistente File › New Project del IDE. No hay framework: la documentación muestra el contrato de proceso en bruto más el registro que necesita cada tipo.",
      "Tres velocidades de cambio: una actualización en caliente de una app en una VM en ejecución, una recompilación nativa con reinicio de la VM, y una recompilación completa del disco que conserva cuentas y datos.",
    ],
    status: "working",
  },
  {
    slug: "status",
    title: "Estado honesto",
    summary: "Lo que Elara OS puede afirmar hoy, y lo que no.",
    points: [
      "Arranca en una VM hasta una pantalla de inicio de sesión y un escritorio, con administrador de ventanas, shell, terminal, navegador, IDE, app de firewall, Software Centre y Control Panel.",
      "Tiene una arquitectura de autoridades con rutas explícitas e identidad del emisor sellada por la VM, una autoridad ext4 y redes IPv4 con TCP, UDP, DNS, DHCP y un firewall.",
      "Tiene un sistema de paquetes con scripts de instalación en sandbox, directorios de apps sellados y firmas, y un servidor de paquetes y un Software Centre construidos sobre él.",
      "Todavía no es cierto: no se cumple la puerta de actualización segura para una alfa pública, las raíces de firma son simuladas, el tráfico de actualización es HTTP sin cifrar, y no hay IPv6, servidor TLS ni silicio real.",
      "La instalación y la E/S de archivos son lentas en la VM, así que los paquetes grandes tardan minutos.",
      "Word y Sheets están en una fase temprana, Studio 3D está en la etapa 1, Local no se ha ejecutado en un SO arrancado, y Tor solo se ha probado en una red privada.",
    ],
    status: "partial",
  },
];

export const services: Service[] = [
  {
    name: "service_manager",
    summary: "El supervisor de tiempo de arranque.",
    details: [
      "Lee /etc/services.json (hasta 4096 bytes y 16 servicios), lanza los servicios de arranque de uno en uno con el usuario configurado y reintenta los fallos tras el retardo configurado.",
      "Se controla a mano con el comando service.",
    ],
    status: "working",
  },
  {
    name: "sshd",
    summary: "Un servidor SSH con shell interactiva, ejecución de comandos y SFTP.",
    details: [
      "Se inicia en el arranque. La configuración está en /etc/ssh/sshd.json: port (por defecto 22), password_authentication y public_key_authentication.",
      "Se requiere una clave de host en /etc/ssh/ssh_host_ed25519_key. Las claves de cada usuario van en ~/.ssh/authorized_keys.",
      "Solo Ed25519, con AES-128-CTR y HMAC-SHA256.",
    ],
    status: "working",
  },
  {
    name: "http_server",
    summary: "Un servidor web HTTP/1.0 sencillo con hosts virtuales, archivos estáticos y rutas dinámicas.",
    details: [
      "No se inicia en el arranque. Inícialo con sudo service start http_server; escucha en el puerto 80.",
      "Sirve /var/www/<host>, luego los directorios comodín y después /var/www/default. Un sitio por defecto se incluye en la imagen.",
      "Las rutas dinámicas ejecutan un binario manejador desde la raíz de documentos. Sin HTTPS, así que mantenlo detrás del firewall a menos que quieras publicarlo.",
    ],
    status: "partial",
  },
  {
    name: "remote_desktop",
    summary: "Cada cliente que se conecta obtiene su propio proceso de retransmisión, administrador de ventanas y sesión de escritorio.",
    details: [
      "Se inicia en el arranque y escucha en el puerto TCP 5959.",
      "Un prototipo: el transporte no está cifrado ni autenticado, así que haz un túnel por SSH o ponlo detrás de un firewall.",
    ],
    status: "partial",
  },
  {
    name: "network_manager",
    summary: "Configura eth0 con DHCP o con una dirección estática y mantiene vigente la concesión.",
    details: [
      "La configuración está en /etc/networking/interfaces.json: mode, address, prefix, gateway, MTU y segundos de reintento. Los valores por defecto son DHCP, prefijo 24 y MTU 1500.",
      "La página Settings › Network y los comandos dhcp, ip y arp se apoyan en él.",
      "Una interfaz más loopback; solo IPv4.",
    ],
    status: "working",
  },
  {
    name: "update",
    summary: "Planifica las actualizaciones, mantiene al día la caché local de paquetes y gestiona las retiradas de seguridad.",
    details: [
      "Envía planes de actualización al servidor de paquetes y lo replica en /var/lib/elara/repository cada quince minutos.",
      "Comprueba las retiradas dos minutos después de iniciarse, cada seis horas y al comienzo de cada sesión.",
      "Hoy solo HTTP sin cifrar.",
    ],
    status: "partial",
  },
  {
    name: "indexed_records",
    summary: "El almacén duradero de registros clave-valor de todo el SO.",
    details: [
      "Un diario de solo añadir con tramas comprobadas con CRC32C; la recuperación trunca una trama final incompleta.",
      "Las claves tienen de 1 a 32 bytes y los valores hasta 512 bytes por mensaje. Todavía sin borrado ni compactación, y la capa SQL existe solo para tablas en memoria.",
    ],
    status: "working",
  },
  {
    name: "desktop_manager_registry",
    summary: "Descubre qué pareja de inicio de sesión y escritorio está instalada para que la shell no la tenga fijada en el código.",
    details: ["Hoy solo existe la pareja estándar; una pareja móvil queda aplazada."],
    status: "working",
  },
];

export const libraries: Library[] = [
  { name: "archive", summary: "Deflate, gzip con comprobaciones CRC, un lector y escritor de ZIP y un lector de tar ustar con validación de rutas. Da soporte a los paquetes .eos, PNG, git y los archivos de Office." },
  { name: "bmp, jpeg, png", summary: "Decodificadores de imagen que se ejecutan como kernels propios. PNG es el decodificador completo; la decodificación de la cabecera JPEG está confirmada." },
  { name: "browser", summary: "El motor web: constructor del árbol HTML, cascada y maquetación CSS, fuentes web incluido WOFF, cajas SVG, carga de imágenes y un puente DOM de scripts hacia EJS." },
  { name: "chart", summary: "Un modelo y renderizador de gráficos al estilo Excel: columnas y barras agrupadas, apiladas y al 100%, líneas, áreas, circular, anillo y dispersión, con emisores hacia la superficie de texto enriquecido y PDF." },
  { name: "claude", summary: "El constructor de solicitudes de la API Messages de Anthropic, un enlace HTTPS de una sola solicitud y un inicio de sesión OAuth 2.0 con PKCE para la Claude Console." },
  { name: "compress", summary: "Descompresión Brotli para contenido web." },
  { name: "crypto", summary: "SHA-1, 256 y 512, AES-128 con GCM, Ed25519, P-256 y P-384, bignum, Keccak, verificación ML-DSA-65 y SLH-DSA, un pool de entropía y un cliente TLS 1.2." },
  { name: "css", summary: "CSS de temas y un analizador de hojas de estilo conforme a la web con @media." },
  { name: "edit", summary: "Un núcleo compartido de edición de búferes de texto compatible con UTF-8, más el portapapeles por sesión." },
  { name: "font", summary: "Un motor TrueType multicara con soporte CFF, cualquier tamaño, y cifras idénticas para medición y rasterizado." },
  { name: "game3d", summary: "Un motor de juegos 3D con cámara, malla, escena, entrada, renderizado y reloj, compartido por las distribuciones de escritorio y de teléfono." },
  { name: "git", summary: "Objetos, packfiles con resolución de deltas, HTTP inteligente v2, push, merge a tres bandas, diff de Myers, reglas de ignorado y configuración." },
  { name: "heap", summary: "Un heap gestionado neutral respecto al lenguaje, con listas libres por clase de tamaño y un GC mark-sweep por porciones que no mueve objetos, compartido por el motor de JavaScript y el DOM." },
  { name: "http", summary: "Una capa de mensajes HTTP/1.1, un cliente HTTPS, análisis de URL y un motor de servidor sans-IO." },
  { name: "i18n", summary: "Registros de configuración regional y reglas de plurales, formato de números, tamaños, fechas y horas, ordenación y un cargador de catálogos de 24 idiomas." },
  { name: "install", summary: "Rangos de versiones, un resolvedor de dependencias, un constructor de manifiestos con una regla contra manipulaciones y el verificador de avisos de retirada. Da soporte a eos." },
  { name: "js (EJS)", summary: "Un motor de JavaScript escrito desde cero: analizador, compilador a bytecode, intérprete reanudable, expresiones regulares, BigInt, arrays tipados, Map y Set, JSON y un GC. Da soporte a node y al navegador." },
  { name: "json, ljson", summary: "Un analizador acotado e iterativo para archivos de configuración, y un lector en streaming para documentos JSON de cientos de megabytes." },
  { name: "net", summary: "Sockets de cliente TCP que se conectan directamente o a través de túneles con nombre, y el estado de Tor para las apps." },
  { name: "pdf", summary: "Un escritor de PDF 1.4 con texto estándar, rectángulos, trazados y deflate opcional. Lo usa Elara Word." },
  { name: "pki", summary: "Solicitudes de certificados de desarrollador, una CA de desarrollador simulada y solicitudes de revocación." },
  { name: "script (Elara Script)", summary: "El analizador léxico, el analizador sintáctico y el intérprete en sandbox de los scripts de instalación run.es." },
  { name: "ssh", summary: "Máquinas de estados de cliente y servidor SSH con AES-128-CTR, HMAC-SHA256 y análisis de claves OpenSSH." },
  { name: "store", summary: "Un almacén de blobs direccionados por contenido, archivos de registros de solo añadir, firma e inspección de paquetes .eos y verificación de firmas de desarrolladores." },
  { name: "text", summary: "UTF-8, mayúsculas y minúsculas y normalización, texto bidireccional con modelado del árabe, punycode, expresiones regulares en tiempo lineal, glob y distribuciones de teclado." },
  { name: "ui", summary: "El runtime de UI para las apps construidas con formularios: botones de herramientas, pintado de iconos, áreas de texto y los clientes de texto enriquecido, de ventanas con forma y de vista 3D." },
  { name: "x509", summary: "Un lector DER, un analizador de certificados X.509, Base64 y validación de cadenas de certificados contra el almacén de raíces." },
  { name: "xml", summary: "Un analizador, lector y escritor XML iterativo con reglas que reconocen HTML." },
];
