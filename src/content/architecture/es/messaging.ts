import type { ArchPage } from "../types";

export const messaging: ArchPage = {
  slug: "messaging",
  nav: "Mensajería",
  title: "Procesos y mensajería",
  headline: "Todo cruza una frontera como un mensaje.",
  lede:
    "Los programas nunca comparten memoria de forma implícita y nunca hacen llamadas al sistema. Envían mensajes acotados, y la máquina decide quién puede enviar a quién.",
  teaser: "Señales, enrutamiento, colas, procesos, fallos y la frontera con los dispositivos.",
  blocks: [
    {
      kind: "layers",
      heading: "Dónde encaja en la pila",
      layers: [
        { name: "Aplicaciones", detail: "Cada app es su propio proceso: apps de escritorio, herramientas de línea de comandos y servicios.", tone: "vm" },
        { name: "Autoridades de Elara OS", detail: "Pantalla, entrada, almacenamiento, red, usuarios, procesos: programas EPA corrientes que son dueños de una sola cosa cada uno y responden a mensajes.", tone: "vm" },
        { name: "Máquina virtual EPA", detail: "Conjunto de instrucciones, planificador, identificadores (handles) y registros compartidos, señales y listas de acceso, registro de procesos, monitor de fallos, modelo de TPM, controlador de vídeo.", tone: "vm" },
        { name: "Capa host", detail: "Aplicación host en C++, un chipset virtual de E/S en Python y el sistema operativo host.", tone: "host" },
        { name: "Modelo de hardware", detail: "Un modelo VHDL de la misma máquina detrás del mismo protocolo de chip. Solo en simulación hoy.", tone: "future" },
      ],
      caption: "La máquina virtual es la referencia. El modelo de hardware la replica, y el proyecto mantiene una lista de los puntos en que ambos difieren a propósito.",
    },
    {
      kind: "cards",
      heading: "Mensajes",
      cards: [
        {
          title: "Señales",
          status: "working",
          body: "Una señal envía una copia acotada de unos bytes a un worker con nombre en otro kernel. El receptor recibe una copia, nunca un puntero. Para datos grandes, el traspaso sin copia de la página Memoria mueve la propiedad en su lugar.",
        },
        {
          title: "Llamadas bloqueantes",
          status: "working",
          body: "Una llamada espera una respuesta. Es una comodidad para el código que se lee como petición y respuesta, y es opcional: los diseños de pipeline puro la evitan. Solo puede responder el worker al que realmente se preguntó, y una llamada solo puede responderse una vez. Si el proceso del destinatario de la llamada se retira, sus esperas se reactivan. Las llamadas bloqueantes no tienen un tiempo límite propio.",
        },
        {
          title: "Quién lo envió",
          status: "working",
          body: "La máquina virtual marca cada mensaje con el kernel, el worker, el ID de proceso y el propietario del emisor. El emisor no puede elegir ni alterar estos campos.",
        },
      ],
    },
    {
      kind: "cards",
      heading: "Enrutamiento y acceso",
      cards: [
        {
          title: "Ningún enrutador en el que confiar",
          status: "working",
          body: "No existe un componente de enrutamiento. El envío resuelve el destino en la propia máquina virtual: búsqueda por nombre en el registro, una comprobación de que emisor y receptor pueden comunicarse entre grupos bajo hipervisor, y después la lista de acceso del destino y la elección del worker.",
        },
        {
          title: "Listas de acceso",
          status: "working",
          body: "Un kernel puede declarar qué llamantes pueden llegar a cuáles de sus workers, y la máquina rechaza a todos los demás en el momento del envío. Un envío denegado provoca un fallo en el emisor. Cambiar las listas de acceso en tiempo de ejecución requiere privilegio.",
          points: [
            "Se espera que los servicios declaren una lista para sus workers.",
            "Los nombres se resuelven con el registro de procesos, así que la lógica del servicio sigue importando. La lista de acceso es una capa del diseño, y no la única.",
          ],
        },
        {
          title: "Privilegio",
          status: "working",
          body: "El privilegio empieza en cero. Crear y terminar procesos, administrar listas de acceso, establecer modos de vídeo y enlazar bancos de TPM requieren un nivel de privilegio alto, y un programa no puede elevar el suyo.",
        },
      ],
    },
    {
      kind: "diagram",
      heading: "Qué le ocurre a un mensaje",
      id: "message-path",
    },
    {
      kind: "cards",
      heading: "Colas y contrapresión",
      cards: [
        {
          title: "Acotado en todas partes",
          status: "working",
          body: "Cada worker tiene una cola de pendientes de 1,024 mensajes y un anillo de bandeja de entrada (256 palabras por defecto, que caben unas pocas decenas de mensajes pequeños). Se culpa al emisor que sobrecarga un destino, de modo que un programa que inunda a otro se perjudica a sí mismo. Un traspaso con next hacia una bandeja de entrada llena provoca un fallo en el emisor de inmediato. Una señal a otro kernel espera unos 200 ms y luego provoca un fallo, salvo que el emisor haya elegido una política try o drop, que nunca espera.",
        },
      ],
    },
    {
      kind: "cards",
      heading: "Ciclo de vida del proceso y fallos",
      cards: [
        {
          title: "Crear, activar, retirar",
          status: "working",
          body: "Un proceso nuevo se registra como preparado (staged). Solo tras una activación explícita sus kernels se admiten en el planificador. Cuando un proceso termina, una única ruta de retirada lo elimina del registro, borra su estado de fallos y sus registros compartidos, reactiva a quien esperaba por él y avisa al sistema operativo.",
        },
        {
          title: "Fallos clasificados",
          status: "working",
          body: "Una operación ilegal provoca un fallo clasificado. Hay tres políticas. Un fallo del que el programa no puede recuperarse termina ese proceso, y un proceso puede registrar un manejador con un plazo de decisión (5 segundos por defecto) para que un manejador silencioso no pueda dejar a un worker aparcado para siempre. Cada proceso conserva sus últimos 32 registros de fallos.",
        },
        {
          title: "Grupos bajo hipervisor",
          status: "partial",
          body: "Los procesos pueden colocarse en grupos bajo hipervisor (IDs de proceso 2000 a 3999), cada uno reportando a un servicio de hipervisor. Un envío entre grupos provoca un fallo de aislamiento. La comprobación está presente en el código, pero el proyecto todavía no ha escrito una prueba directa para ella.",
        },
      ],
    },
    {
      kind: "cards",
      heading: "Cómo se llega a los dispositivos",
      cards: [
        {
          title: "Sin syscalls, sin acceso directo",
          status: "working",
          body: "Un programa llega al mundo exterior enviando un mensaje a una autoridad del sistema operativo que es dueña del dispositivo. En el borde de la máquina virtual, un pequeño conjunto de canales lleva datos hacia fuera y hacia dentro: señales al host, entrada inyectada por el host, paquetes de 32 bytes del protocolo de chip sobre una conexión local y fotogramas publicados mediante registros compartidos.",
        },
        {
          title: "Servicios de chip y de host",
          status: "partial",
          body: "Hoy el chipset de E/S es un programa en Python. Un chipset de hardware equivalente forma parte del diseño de silicio y no está construido.",
        },
      ],
    },
    {
      kind: "table",
      heading: "Límites de un vistazo",
      columns: ["Elemento", "Valor"],
      rows: [
        ["Mensajes pendientes por worker", "1,024"],
        ["Anillo de bandeja de entrada por defecto por worker", "256 palabras"],
        ["Espera antes de que un emisor bloqueado entre kernels provoque un fallo", "unos 200 ms (ninguna para next, ninguna con try o drop)"],
        ["Plazo de decisión de fallos", "5,000 ms (configurable)"],
        ["Registros de fallos por proceso", "32"],
        ["IDs de proceso bajo hipervisor", "2000 a 3999"],
        ["Privilegio necesario para operaciones del sistema", "100"],
      ],
      note: "Todavía no se define un tamaño máximo por mensaje, una cuota por proceso ni un tiempo límite para las llamadas bloqueantes.",
    },
  ],
};
