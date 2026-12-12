import type { Guide } from "../types";

export const systemGuides: Guide[] = [
  /* ------------------------------ Command line ------------------------------ */
  {
    slug: "terminal-basics",
    title: "El Terminal y el shell",
    group: "Command line",
    summary: "Abre un terminal y muévete con el shell integrado.",
    apps: ["terminal"],
    sections: [
      {
        heading: "Abrir un terminal",
        steps: [
          "Start › Terminal. Obtienes un indicador como name@elara:~$ (un # para root).",
          "Escribe un comando y pulsa Enter. Pulsa Ctrl+C para detener un comando en ejecución.",
          "Arrastra para seleccionar texto; Ctrl+Shift+C copia y Ctrl+Shift+V pega, o haz clic derecho para Copy y Paste.",
        ],
      },
      {
        heading: "Comandos básicos",
        bullets: [
          "ls -l, cd /etc, pwd y cat file.txt para echar un vistazo.",
          "mkdir -p projects/demo, cp a b, mv a b y rm -r folder para gestionar archivos.",
          "echo hello > hello.txt escribe un archivo; >> añade al final.",
          "grep -n hello hello.txt busca texto.",
          "cd solo, o cd ~, va a la carpeta personal. $HOME, $PWD y $USER se expanden.",
        ],
      },
      {
        heading: "Pipes, bucles y globs",
        paragraphs: [
          "El shell de Elara no es GNU bash. Ejecuta él mismo las líneas simples y pasa a un sh de estilo POSIX todo lo que contenga pipes, listas, bucles o globs, así que esto funciona como esperarías: ls | wc -l, grep -r TODO . | sort | uniq -c y for f in *.txt; do wc -l $f; done.",
          "Las líneas de más de 256 bytes una vez ajustadas se rechazan con «the line is too long to run with sh» (la línea es demasiado larga para ejecutarla con sh). Un comando desconocido imprime «bash: foo: command not found».",
        ],
      },
      {
        heading: "Quién y qué se está ejecutando",
        bullets: ["whoami imprime tu nombre de usuario.", "ps lista los procesos con PID, propietario y ruta.", "kill <pid> termina uno."],
        callout: {
          title: "Todavía no está",
          body: "El autocompletado con tabulador y el historial de comandos no se han confirmado en el código fuente, y no existen man, wget, ping ni git init. Consulta la referencia de comandos para ver lo que sí existe.",
        },
      },
    ],
  },
  {
    slug: "sudo-and-accounts",
    title: "Derechos de administrador y cuentas",
    group: "Command line",
    summary: "Usa sudo, añade usuarios y establece contraseñas desde la línea de comandos.",
    apps: ["run-as-root", "control-panel"],
    sections: [
      {
        heading: "Ejecutar un comando como administrador",
        steps: [
          "Pon sudo delante del comando, por ejemplo sudo eos list.",
          "En «[sudo] password:» escribe tu contraseña.",
        ],
        paragraphs: [
          "Tu cuenta debe figurar en /etc/sudoers. Mensajes que puedes ver: «sudo: not sudoer», «sudo: authentication failed» y «sudo: missing command». Para ejecutar un comando como otro usuario, usa runas <user> <command>.",
        ],
      },
      {
        heading: "Añadir un usuario",
        steps: ["Ejecuta sudo adduser <name> <password>. El resultado es «adduser: user added» o «adduser: user exists»."],
        paragraphs: [
          "adduser --system <name> crea una cuenta de servicio bloqueada. Los nombres tienen como máximo 16 bytes y las contraseñas, 128, y ambos comandos imprimen «account: permission denied» sin root.",
        ],
      },
      {
        heading: "Cambiar una contraseña",
        steps: ["Ejecuta sudo passwd <name> <newpassword>. El resultado es «passwd: password updated»."],
        paragraphs: ["La vía gráfica es Settings › Users: busca al usuario, escribe una contraseña nueva y haz clic en «Change password»."],
      },
      {
        heading: "Hacer administrador a alguien",
        steps: [
          "Start › Settings › «Users».",
          "Escribe el nombre en «Username» y haz clic en «Look up».",
          "Haz clic en «Administrator» (o «Standard»). El estado muestra «Role updated».",
        ],
        callout: {
          title: "Dos lugares",
          body: "El rol del Control Panel es la pertenencia al grupo de administradores. Usar sudo requiere además que el usuario aparezca en /etc/sudoers.",
        },
      },
      {
        heading: "Cuentas virtuales y cuentas bloqueadas",
        paragraphs: [
          "Una cuenta virtual es un nombre de inicio de sesión con su propia contraseña que inicia una cuenta real, de modo que una app de equipo puede tener muchos miembros en una sola cuenta del sistema. Como root, sudo vaccount add anna team <password> crea una, y sudo vaccount lock <name> <pair> deja que un nombre inicie sesión solo a través de un par de inicio de sesión y escritorio.",
          "Settings › Usuarios tiene una sección «Virtual login mapping» para los nombres de tabla y de campos que usan estas filas.",
        ],
      },
    ],
  },
  {
    slug: "services-guide",
    title: "Iniciar y detener servicios",
    group: "Command line",
    summary: "Controla servicios en segundo plano como sshd y el servidor web.",
    sections: [
      {
        heading: "El comando service",
        bullets: [
          "service status sshd muestra «sshd running pid N» o «sshd inactive».",
          "sudo service start http_server inicia un servicio.",
          "sudo service stop http_server lo detiene.",
        ],
        paragraphs: [
          "Los servicios con un usuario configurado se inician como ese usuario y nunca como root de forma silenciosa. Si un servicio no responde a tiempo verás «service: no answer from the service in time».",
        ],
      },
      {
        heading: "Qué se inicia en el arranque",
        paragraphs: [
          "La lista está en /etc/services.json. Por defecto indexed_records, network_manager, sshd, remote_desktop, update y privileged se inician en el arranque; http_server no. Pon el indicador boot de una entrada en true o false (como root) para cambiarlo. Una actualización del sistema operativo añade los servicios nuevos de la lista incluida y conserva tus propias entradas.",
        ],
      },
      {
        heading: "Archivos de configuración que conviene conocer",
        bullets: [
          "/etc/ssh/sshd.json para el servidor SSH.",
          "/etc/networking/interfaces.json para el gestor de red.",
          "/etc/system.json para la política del sistema, como la configuración regional y las reglas de energía.",
          "/etc/elara/privileged-ops para quién puede apagar, reiniciar, cambiar el servidor de paquetes e iniciar o detener servicios a través del servicio privilegiado.",
          "/etc/desktop_pairs.tab para los pares de inicio de sesión y escritorio instalados.",
        ],
      },
    ],
  },
  {
    slug: "git-and-ssh",
    title: "Git y SSH",
    group: "Command line",
    summary: "Clona, confirma cambios y envíalos desde Elara, y conéctate a otras máquinas.",
    apps: ["elara-ide"],
    sections: [
      {
        heading: "Git",
        steps: [
          "Define tu identidad: git config user.name \"Your Name\" y git config user.email you@example.com.",
          "Clona un repositorio: git clone https://host/user/repo.",
          "Edita archivos y después git status, git add . y git commit -m \"message\".",
          "Publica con git push.",
        ],
        paragraphs: [
          "Elara tiene su propio cliente de Git con transportes HTTPS y SSH, ramas, fusión a tres bandas con marcadores de conflicto, stash, tag, rebase y más. Para un remoto HTTPS que necesite un token, ejecuta git auth TOKEN (git auth --clear lo elimina).",
        ],
        callout: {
          title: "Sin git init",
          body: "Crea un repositorio clonando uno. Todavía no se admiten los nombres de rama que contienen una barra.",
        },
      },
      {
        heading: "Claves SSH",
        steps: [
          "Ejecuta git ssh-keygen para escribir ~/.ssh/id_ed25519.",
          "Añade la clave pública al servidor al que quieras acceder.",
          "Añade la clave de host del servidor a ~/.ssh/known_hosts.",
        ],
      },
      {
        heading: "Ejecutar un comando remoto",
        paragraphs: [
          "ssh [-i KEYFILE] [-p PORT] user@host COMMAND ejecuta un comando, por ejemplo ssh admin@myhost ls /home. Solo se admiten claves Ed25519, y la sintaxis exige un comando en lugar de abrir un inicio de sesión interactivo.",
        ],
      },
    ],
  },
  {
    slug: "network-commands",
    title: "Herramientas de red",
    group: "Command line",
    summary: "Consulta tu dirección, resuelve nombres, descarga páginas y prueba conexiones.",
    sections: [
      {
        heading: "¿Cuál es mi dirección?",
        bullets: [
          "ip lista lo y eth0 con sus direcciones y la puerta de enlace.",
          "arp lista la tabla ARP; arp a.b.c.d resuelve una dirección.",
          "dhcp renueva la concesión DHCP en eth0.",
        ],
      },
      {
        heading: "Nombres, páginas y puertos",
        bullets: [
          "dig example.org imprime un registro A. @server y +options no se admiten.",
          "curl -i https://example.org/ descarga una página por HTTP o HTTPS. -k omite la validación y --pin fija una clave.",
          "tcpc host 80 \"GET / HTTP/1.0\" abre una conexión TCP, envía un mensaje e imprime la respuesta.",
          "icmp envía un único eco solo a la puerta de enlace. Es una prueba de capa, no un ping general.",
        ],
      },
      {
        heading: "Ejecutar código",
        bullets: [
          "node -p \"2+2\" y node script.js ejecutan JavaScript en el motor propio de Elara (parcial, todavía sin REPL).",
          "sh script.sh ejecuta un script de shell.",
          "claude auth <token> una vez, y después claude \"explain this error\" consulta a Claude desde el shell.",
        ],
      },
    ],
  },

  /* ------------------------------ Software & updates ------------------------------ */
  {
    slug: "installing-software",
    title: "Instalar y quitar software",
    group: "Software & updates",
    summary: "Usa el Software Centre o el comando eos.",
    apps: ["software-centre", "run-as-root"],
    sections: [
      {
        heading: "Con el Software Centre",
        steps: [
          "Start › System › Software Centre y elige «Discover».",
          "Haz clic en «Install» en la tarjeta de la app.",
          "Introduce la contraseña de administrador en la fila «Admin password» y haz clic en «OK».",
          "Espera a que aparezca «Installed» y haz clic en «Refresh» si la tarjeta no ha cambiado.",
        ],
        paragraphs: [
          "Las instalaciones siempre exigen una firma válida. Para quitar una app elige «Installed» y haz clic en «Remove». Si la app está abierta se te pedirá que la cierres primero.",
        ],
      },
      {
        heading: "Con eos",
        steps: [
          "Copia un paquete .eos a la máquina.",
          "Ejecuta sudo eos install app.eos --require-signed.",
          "Compruébalo con eos list y eos info <id>, y verifícalo con eos verify <id>.",
          "Quítalo con sudo eos uninstall <id>.",
        ],
        paragraphs: [
          "Sin --require-signed, eos acepta paquetes sin firmar; el Software Centre siempre lo pasa. eos check <file> valida un paquete sin instalarlo y sin root.",
        ],
      },
      {
        heading: "Directamente desde el servidor de paquetes",
        steps: [
          "sudo sh /usr/share/elara/elara-get.sh versions <id> lista lo que ofrece el servidor.",
          "sudo sh /usr/share/elara/elara-get.sh install <id> descarga la app y la instala exigiendo firmas.",
          "sudo sh /usr/share/elara/elara-get.sh update <id> la actualiza, y remove <id> la desinstala.",
        ],
        paragraphs: ["Una app que necesita otros paquetes del servidor todavía no puede instalarse de esta forma."],
      },
      {
        heading: "Qué puede hacer una app instalada",
        paragraphs: [
          "Cada app vive en su propio directorio sellado bajo /elara/apps/<id>/, que ni siquiera root puede modificar directamente. Un paquete puede añadir entradas al menú Start, servicios de arranque y páginas de Settings solo mediante su script de instalación, y solo puede cambiar sus propias entradas. Cuando dos apps necesitan versiones incompatibles de una biblioteca, cada una recibe su propia copia privada.",
        ],
      },
    ],
  },
  {
    slug: "standalone-apps",
    title: "Obtener las apps independientes",
    group: "Software & updates",
    summary: "Elara Word, Sheets, Tunnels, Tor, Local y Studio 3D.",
    apps: ["elara-word", "elara-sheets", "elara-tunnels", "elara-tor", "local", "elara-studio-3d"],
    sections: [
      {
        heading: "Nunca preinstaladas",
        paragraphs: [
          "Las apps independientes se compilan fuera del árbol del sistema operativo y se distribuyen como paquetes .eos firmados a través de un servidor de aprovisionamiento, que es el repositorio de paquetes. Se instalan bajo demanda desde el Software Centre o con eos.",
        ],
      },
      {
        heading: "Instalar una",
        steps: [
          "Abre el Software Centre, busca la app en Discover y haz clic en «Install».",
          "O ejecuta sudo eos install <bundle>.eos desde el Terminal.",
          "Ábrela desde el menú Start si registró una entrada.",
        ],
        bullets: [
          "Elara Word y Elara Sheets aparecen en Start › Office.",
          "Elara Tunnels añade una página Tunnels a Settings.",
          "Elara Tor es un servicio: configura un torrc y después sudo service start tor.",
          "Local y Elara Studio 3D todavía no registran ninguna entrada en el menú Start. Para Local, añade { \"label\": \"Local\", \"app\": \"local\" } a ~/.config/start_menu.json.",
        ],
      },
      {
        heading: "Cómo se mantiene sincronizado el repositorio",
        paragraphs: [
          "El servicio de actualización replica el servidor de paquetes en un repositorio local dos minutos después del arranque y, a partir de ahí, cada quince minutos. El Software Centre lista esa copia local. Hasta que un administrador elige un servidor, se usa el servidor predeterminado del sistema.",
        ],
      },
    ],
  },
  {
    slug: "updating-elara-os",
    title: "Actualizar apps y Elara OS",
    group: "Software & updates",
    summary: "Actualiza una app, todas las apps o todo el sistema, y qué significa una retirada.",
    apps: ["software-centre"],
    sections: [
      {
        heading: "Actualizar apps",
        steps: [
          "Abre el Software Centre y selecciona «Updates».",
          "Haz clic en «Update» en una tarjeta, o en «Update all» para recorrerlas una por una.",
          "Introduce la contraseña de administrador cuando se te pida.",
        ],
        paragraphs: [
          "Una actualización quita la versión instalada e instala la nueva. Si la instalación nueva falla, la versión anterior se restaura desde la caché. A las ventanas abiertas de la app se les pide primero que se cierren; si una sigue abierta durante 30 segundos, la actualización se omite con «The app is still open: close it, then update again» (la app sigue abierta: ciérrala y vuelve a actualizar).",
        ],
      },
      {
        heading: "Actualizar el propio Elara OS",
        steps: [
          "En la página Updates busca el aviso «Elara OS update available».",
          "Haz clic en «Update system» e introduce la contraseña de administrador si se te pide.",
          "Guarda tu trabajo y cierra las apps que nombra el aviso emergente. Las apps nunca se cierran a la fuerza.",
          "Cuando termina, el estado dice «System updated: restart apps to use it» (sistema actualizado: reinicia las apps para usarlo).",
        ],
      },
      {
        heading: "Elegir el servidor de paquetes",
        steps: [
          "Start › Settings › «Actualizaciones» muestra el «Servidor en uso».",
          "Escribe una dirección como https://host:puerto en «Nueva dirección» y haz clic en «Aplicar», o haz clic en «Predeterminado» para volver al servidor del sistema.",
          "Espera a «Servidor guardado». «Guardado, pero no responde» significa que la dirección se ha guardado, pero el servidor no ha contestado.",
        ],
        paragraphs: ["Solo los administradores pueden cambiarlo; los demás ven «Solo administradores». Las direcciones tienen como máximo 32 caracteres."],
      },
      {
        heading: "Retiradas de seguridad",
        paragraphs: [
          "Si se encuentra un problema de seguridad confirmado en una app o en una versión, el servidor de paquetes retira esa versión y los dispositivos se enteran mediante una comprobación en segundo plano. Verás un cuadro de diálogo del sistema, «Security recall», con «Update now» y «Later». Elegir Update now te lleva a la versión segura; Later vuelve a preguntar al inicio de la siguiente sesión.",
        ],
      },
      {
        heading: "En qué punto están las actualizaciones",
        callout: {
          title: "Sistema de actualización en versión preliminar",
          body: "Las actualizaciones de apps y el canal de actualización del sistema funcionan con versiones pequeñas. Una versión completa del sistema sigue siendo demasiado grande y lenta para la vía de invitado, todavía no todo el tráfico de actualización está cifrado y la raíz de firma es simulada. El criterio propio del proyecto para una alfa pública todavía no se cumple.",
        },
      },
    ],
  },

  /* ------------------------------ Security & networking ------------------------------ */
  {
    slug: "network-setup",
    title: "Configurar la red",
    group: "Security & networking",
    summary: "DHCP o una dirección IPv4 estática en Settings.",
    apps: ["control-panel", "taskbar"],
    sections: [
      {
        heading: "Comprobar la conexión",
        paragraphs: [
          "Start › Settings › «Network» muestra el Adapter en vivo (por ejemplo «eth0, DHCP lease»), Address y Gateway. El host proporciona un dispositivo Ethernet; todo lo demás se configura aquí.",
        ],
      },
      {
        heading: "Usar DHCP",
        steps: ["En «Mode:» haz clic en «DHCP».", "Haz clic en «Apply». Espera a «Applied and saved»."],
      },
      {
        heading: "Usar una dirección estática",
        steps: [
          "Haz clic en «Static».",
          "Rellena «IP address», «Prefix length» y «Gateway», usando dígitos y puntos.",
          "Haz clic en «Apply». Espera a «Applied and saved».",
        ],
        callout: {
          title: "Solo IPv4",
          body: "Cada parte de la dirección necesita de 1 a 3 dígitos hasta 255 y exactamente tres puntos. Si el gestor de red está detenido, la página dice «service not up». Todavía no hay IPv6 ni Wi-Fi.",
        },
      },
      {
        heading: "Desactivar o activar una interfaz",
        steps: ["Haz clic en el icono de red de la bandeja.", "Haz clic en el interruptor de la fila de la interfaz (solo administradores)."],
      },
    ],
  },
  {
    slug: "firewall-basics",
    title: "Conceptos básicos del cortafuegos",
    group: "Security & networking",
    summary: "Bloquea o permite tráfico con la app Firewall o con iptables.",
    apps: ["firewall", "run-as-root"],
    sections: [
      {
        heading: "Cómo funciona",
        paragraphs: [
          "El cortafuegos es un filtro de estilo iptables dentro del kernel de red, de modo que ningún programa puede saltárselo. En el arranque la tabla está vacía y todas las políticas son ACCEPT. Las reglas se prueban por orden y gana la primera que coincide; después se aplica la política de la cadena.",
        ],
      },
      {
        heading: "Permitir SSH y descartar el resto del tráfico entrante",
        steps: [
          "Abre un Terminal.",
          "Permite las conexiones establecidas: sudo iptables -A INPUT -m state --state ESTABLISHED -j ACCEPT",
          "Permite SSH: sudo iptables -A INPUT -p tcp --dport 22 -j ACCEPT",
          "Haz que DROP sea la política por defecto: sudo iptables -P INPUT DROP",
          "Comprueba con iptables -L -n -v.",
        ],
        callout: {
          title: "Las reglas se pierden al reiniciar",
          body: "La persistencia todavía no está construida, así que vuelve a aplicar tus reglas después de cada arranque. Cualquiera puede listar la tabla, pero solo root puede cambiarla.",
        },
      },
      {
        heading: "Lo mismo con la app",
        steps: [
          "Start › System › Firewall y haz clic en «Unlock»; después introduce tu contraseña en «Run as root».",
          "En «Add a rule» elige Chain INPUT, Target ACCEPT, Protocol TCP y un puerto de destino.",
          "Haz clic en «Add rule» y después establece la política de la cadena con «Set policy».",
        ],
      },
    ],
  },
  {
    slug: "remote-access",
    title: "Acceso remoto y túneles",
    group: "Security & networking",
    summary: "Entra por SSH, sirve una página web y usa el escritorio remoto, todo a través de Elara Tunnels.",
    apps: ["elara-tunnels", "elara-tor"],
    sections: [
      {
        heading: "Cómo se llega a los servicios de red",
        paragraphs: [
          "Los servicios propios de Elara, como sshd, el servidor web y el escritorio remoto, escuchan solo en la propia máquina. Solo Elara Tunnels puede escuchar en la red, así que cada servicio al que quieras llegar desde fuera necesita una entrada de túnel: TLS para clientes corrientes, o el protocolo propio de Elara entre dos máquinas Elara. Instala Elara Tunnels y configura las entradas en su página de Settings.",
        ],
      },
      {
        heading: "Entrar por SSH en una máquina Elara",
        steps: [
          "Asegúrate de que sshd se está ejecutando: service status sshd (se inicia en el arranque).",
          "Pon tu clave pública Ed25519 en ~/.ssh/authorized_keys de la cuenta, o usa el inicio de sesión con contraseña, que está activado por defecto.",
          "Añade una entrada de Elara Tunnels para el puerto 22 y conéctate a través de ella. Obtienes un shell interactivo, ejecución de comandos y SFTP.",
        ],
        paragraphs: ["sshd lee /etc/ssh/sshd.json. Hoy solo se respetan port y los dos booleanos de autenticación."],
      },
      {
        heading: "Servir una página web",
        steps: [
          "Pon los archivos en /var/www/<host>/ (o /var/www/default).",
          "Ejecuta sudo service start http_server. Escucha en el puerto 80 de la dirección loopback.",
          "Para publicarlo, añade una entrada de Elara Tunnels para el puerto 80. Una entrada TLS lo sirve como HTTPS.",
        ],
        callout: {
          title: "Un servidor básico",
          body: "http_server por sí mismo solo habla HTTP/1.0; el cifrado lo pone el túnel que tiene delante.",
        },
      },
      {
        heading: "Túneles cifrados",
        paragraphs: [
          "Elara Tunnels envuelve una conexión TCP en un túnel autenticado y de cifrado por capas, ofrece entradas TLS 1.3 para clientes corrientes y puede enrutar a través de Tor. Consulta su página en la sección de apps.",
        ],
      },
      {
        heading: "Escritorio remoto",
        steps: [
          "En la máquina Elara, añade una entrada TLS de Elara Tunnels para el puerto del escritorio remoto, el 5959.",
          "En un ordenador con Linux, instala el paquete elara-remote-desktop desde el repositorio apt de Elara y ejecuta elara-remote-desktop con la dirección de la máquina y TLS activado. En un móvil, usa la app Elara Remote.",
          "Inicia sesión. Cada cliente obtiene su propia sesión de escritorio; un móvil recibe el escritorio móvil.",
        ],
        paragraphs: [
          "Los programas de la sesión pueden reproducir sonido en tu ordenador, pedir su micrófono o su cámara y enviarle flujos de vídeo. El cliente debe permitir cada dispositivo, y un administrador puede denegar cualquiera de ellos para todas las sesiones con el comando policy o la página Policy de Settings.",
        ],
        callout: {
          title: "Aún en desarrollo",
          body: "El escritorio remoto ya viaja dentro de un túnel TLS, pero sigue en desarrollo: algunas rutas multimedia no se han probado en dispositivos reales, y la app para Android está en pruebas.",
        },
      },
    ],
  },
  {
    slug: "trust-and-signing",
    title: "Firma de paquetes y confianza",
    group: "Security & networking",
    summary: "Qué garantizan hoy los paquetes firmados y qué sigue siendo simulado.",
    apps: ["software-centre", "security-test-centre"],
    sections: [
      {
        heading: "Qué se comprueba",
        bullets: [
          "Los paquetes pueden llevar firmas Ed25519, con firmas poscuánticas ML-DSA-65 y SLH-DSA como opción voluntaria. Toda firma debe ser válida y estar vigente, con el uso correcto, y no estar revocada.",
          "Los ejecutables pueden llevar firmas de desarrollador que se comprueban antes de iniciarse. Una firma no válida se rechaza siempre.",
          "Las versiones del sistema se firman bajo una autoridad de actualización distinta, de modo que una clave de desarrollador no puede autorizar una actualización del sistema.",
          "El sistema de archivos trata los directorios de las apps y las carpetas del sistema como propiedad del kernel, así que incluso root cambia el software solo a través del instalador.",
        ],
      },
      {
        heading: "Qué no está terminado",
        callout: {
          title: "Una raíz de confianza simulada",
          body: "La autoridad certificadora de desarrolladores y la autoridad de actualización son raíces simuladas en el perfil de confianza de desarrollo, por lo que todos los certificados dicen MOCK. Los ejecutables sin firmar se permiten salvo que se active la política, y todavía no todo el tráfico de actualización está cifrado. Considera la confianza en los paquetes como una simple mecánica hasta que se distribuya una autoridad real.",
        },
      },
      {
        heading: "Compruébalo tú mismo",
        paragraphs: [
          "El Security Test Centre ejecuta unas 80 sondas en vivo contra el sistema operativo en ejecución, como desbordamientos de búfer, identidades de emisor falsificadas y crecimiento de privilegios, y muestra PASS o FAIL con evidencias. Es una autoprueba de esas sondas, no una certificación del sistema.",
        ],
      },
    ],
  },
  {
    slug: "secure-devices",
    title: "Dispositivos USB seguros",
    group: "Security & networking",
    summary: "Recuerda un dispositivo y su clave para un canal cifrado.",
    apps: ["control-panel"],
    sections: [
      {
        heading: "Recordar un dispositivo",
        steps: [
          "Conecta el dispositivo. Aparece en lsusb.",
          "Start › Settings › «Secure devices». En «Remember a USB device» pulsa «Next» hasta que aparezca el dispositivo.",
          "Introduce un «Name» y la «Key» de 32 dígitos hexadecimales, y pulsa «Remember». Espera a «Device remembered».",
        ],
      },
      {
        heading: "Olvidar un dispositivo",
        steps: ["Selecciónalo en «Remembered devices» y pulsa «Forget»."],
      },
      {
        heading: "Cómo funciona",
        paragraphs: [
          "La clave de 128 bits se guarda en el TPM, y cada trama hacia el dispositivo se sella con AES-128-GCM, de modo que la capa USB del lado del host no puede leerla ni falsificarla. Los estados son Not connected, Connecting, Secure, Wrong key, Error e In use. Desde la línea de comandos, securedev lista los dispositivos recordados y hace una prueba de eco en uno.",
        ],
        callout: {
          title: "Pensado para dispositivos FPGA",
          body: "El lado del dispositivo espera hardware FPGA. Existe un dispositivo virtual de referencia en el host de C++.",
        },
      },
    ],
  },
];
