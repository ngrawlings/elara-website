/*
 * The privacy policy, in each language. Keep it true to what the site actually does:
 * src/lib/forum (accounts, sessions, Google sign-in, rate limits), nginx access logs (14 days on the
 * server), fonts and audio served from the site itself, no analytics and no advertising.
 */
import type { Lang } from "@/i18n/config";

export type PrivacySection = { id: string; title: string; paras: string[]; bullets?: string[]; after?: string[] };
export type Privacy = {
  eyebrow: string;
  title: string;
  lede: string;
  updated: string;
  sections: PrivacySection[];
};

const EMAIL = "info@elaracore.eu";

const en: Privacy = {
  eyebrow: "ELARA · PRIVACY",
  title: "Privacy policy",
  lede: "What this website collects about you, why, how long it keeps it and what you can ask us to do with it. In short: reading the site needs no account and no tracking; only the community forum keeps personal data.",
  updated: "Last updated: 13 December 2026",
  sections: [
    {
      id: "who",
      title: "Who is responsible",
      paras: [
        `This website, elaracore.eu, is run by the Elara team. For anything about your data, write to ${EMAIL}.`,
      ],
    },
    {
      id: "visiting",
      title: "Visiting the website",
      paras: [
        "You can read every public page, watch the slide shows and listen to the narration without an account.",
        "Like almost every web server, ours keeps an access log so we can keep the site running and secure and find faults and attacks. For each request it records:",
      ],
      bullets: [
        "your IP address",
        "the date and time, and the page or file requested",
        "the response code and the amount of data sent",
        "the referring page and the browser identification (user agent) your browser sends",
      ],
      after: [
        "These logs are deleted automatically after 14 days. We do not combine them with other data or use them to build profiles. The legal basis is our legitimate interest in running a secure website (Art. 6(1)(f) GDPR).",
        "To slow down password guessing and spam, the site also counts recent sign-in, registration and posting attempts per IP address or account. These counters live only in the server's memory and expire within an hour.",
      ],
    },
    {
      id: "no-tracking",
      title: "No analytics, no advertising",
      paras: [
        "The site uses no analytics service, no advertising, no tracking pixels and no social media plug-ins.",
        "Fonts, images and audio are served from our own server, so opening a page does not make your browser contact Google or any other third party.",
      ],
    },
    {
      id: "cookies",
      title: "Cookies",
      paras: [
        "We only set cookies that are needed for a feature you use. If you never sign in and never accept the Elara OS licence agreement, the site sets none. The cookies are:",
      ],
      bullets: [
        "elara_forum: keeps you signed in to the community forum. It is set when you sign in and lasts 30 days, or until you sign out.",
        "elara_oauth_state and elara_oauth_lang: protect a Google sign-in while it is in progress and remember your language. They last 10 minutes.",
        "elara_signup: holds a Google sign-up while you choose a username. It lasts 30 minutes.",
        "elara_eula: remembers that this browser accepted the Elara OS licence agreement, so you can download it. It lasts 12 months.",
      ],
      after: [
        "Because these cookies are strictly necessary for a service you asked for, they do not need your consent.",
      ],
    },
    {
      id: "downloads",
      title: "Downloading Elara OS",
      paras: [
        "Before you can download Elara OS you must accept its end user licence agreement. When you do, we store a random identifier (kept in the elara_eula cookie), the version of the agreement, the language and the time; for each download, which file and when. We do not store your IP address or name with these records.",
        "Because Elara OS may not be downloaded in some places (see the list of Restricted Jurisdictions), the download page and each download check your IP address against a list of address ranges for those places, using IP geolocation data by DB-IP. The check happens in the server's memory at the moment of the request; its result is not stored.",
        "We keep them as proof that the agreement was accepted, for up to three years after the last download. The legal basis is the licence agreement itself (Art. 6(1)(b) GDPR) and our legitimate interest in being able to show that it was accepted (Art. 6(1)(f) GDPR).",
      ],
    },
    {
      id: "forum",
      title: "Community forum accounts",
      paras: [
        "If you register for the community forum, we store:",
      ],
      bullets: [
        "your username and email address",
        "your password, only as a salted one-way hash (scrypt); we cannot read it",
        "whether your email address has been confirmed, and when the account was created",
        "the topics, posts and poll votes you write, with their dates and moderation status",
        "the sessions that keep you signed in",
      ],
      after: [
        "We use this to run your account and the forum: to sign you in, show your posts under your username, moderate new members' first posts and, where needed, email you about your account. Your email address is never shown to other members. The legal basis is the provision of the service you signed up for (Art. 6(1)(b) GDPR).",
        "Published posts are public: anyone can read them with your username. We keep your account and posts until you ask us to delete them. Expired sessions are removed automatically.",
      ],
    },
    {
      id: "google",
      title: "Signing in with Google",
      paras: [
        "If you choose to sign in with Google, you are sent to Google to sign in, and Google tells us your Google account ID, your email address and your name. We use the name only to suggest a username, and store the account ID so we can recognise you next time. Google's own privacy policy applies to what happens on Google's side.",
      ],
    },
    {
      id: "ai",
      title: "AI help with moderation and support",
      paras: [
        "The Elara team uses an AI assistant (Claude, made by Anthropic) to help review posts waiting for approval and to answer support questions. For this, the text of those posts and the usernames are passed to the assistant; passwords and session data never are. The assistant works on the Elara team's behalf and under its responsibility, and answers written with the assistant's help are marked \"AI-assisted\".",
      ],
    },
    {
      id: "sharing",
      title: "Who else gets your data",
      paras: [
        "We do not sell your data or share it for advertising. Apart from the AI assistant and Google sign-in described above, your data is only stored on the server that hosts this site, operated for us by our hosting provider. We pass data to authorities only where the law requires it.",
      ],
    },
    {
      id: "rights",
      title: "Your rights",
      paras: [
        `Under the GDPR you can ask us for a copy of your data, have it corrected or deleted, restrict or object to its use, and receive it in a portable format. To delete your forum account or use any of these rights, email ${EMAIL} from the address on your account.`,
        "You also have the right to complain to a data protection supervisory authority, in particular in the EU country where you live.",
      ],
    },
    {
      id: "changes",
      title: "Changes to this policy",
      paras: [
        "If the site starts collecting anything new, we will update this page first. The date at the top shows when it last changed.",
      ],
    },
  ],
};

const es: Privacy = {
  eyebrow: "ELARA · PRIVACIDAD",
  title: "Política de privacidad",
  lede: "Qué datos recoge este sitio web sobre ti, para qué, cuánto tiempo los conserva y qué puedes pedirnos que hagamos con ellos. En resumen: para leer el sitio no hace falta cuenta ni hay seguimiento; solo el foro de la comunidad guarda datos personales.",
  updated: "Última actualización: 13 de diciembre de 2026",
  sections: [
    {
      id: "who",
      title: "Responsable",
      paras: [
        `Este sitio web, elaracore.eu, lo gestiona el equipo de Elara. Para cualquier cuestión sobre tus datos, escribe a ${EMAIL}.`,
      ],
    },
    {
      id: "visiting",
      title: "Visitar el sitio web",
      paras: [
        "Puedes leer todas las páginas públicas, ver las presentaciones y escuchar la narración sin cuenta.",
        "Como casi todos los servidores web, el nuestro guarda un registro de accesos para mantener el sitio en marcha y seguro y detectar fallos y ataques. De cada petición anota:",
      ],
      bullets: [
        "tu dirección IP",
        "la fecha y la hora, y la página o el archivo solicitado",
        "el código de respuesta y la cantidad de datos enviados",
        "la página de procedencia y la identificación del navegador (user agent) que envía tu navegador",
      ],
      after: [
        "Estos registros se borran automáticamente a los 14 días. No los combinamos con otros datos ni los usamos para crear perfiles. La base jurídica es nuestro interés legítimo en mantener un sitio web seguro (art. 6.1.f del RGPD).",
        "Para frenar los intentos de adivinar contraseñas y el spam, el sitio también cuenta los intentos recientes de inicio de sesión, registro y publicación por dirección IP o por cuenta. Estos contadores solo existen en la memoria del servidor y caducan en menos de una hora.",
      ],
    },
    {
      id: "no-tracking",
      title: "Sin analítica ni publicidad",
      paras: [
        "El sitio no usa ningún servicio de analítica, ni publicidad, ni píxeles de seguimiento, ni complementos de redes sociales.",
        "Las fuentes, las imágenes y el audio se sirven desde nuestro propio servidor, así que al abrir una página tu navegador no contacta con Google ni con ningún otro tercero.",
      ],
    },
    {
      id: "cookies",
      title: "Cookies",
      paras: [
        "Solo usamos cookies necesarias para una función que tú utilizas. Si nunca inicias sesión ni aceptas el contrato de licencia de Elara OS, el sitio no instala ninguna. Son estas:",
      ],
      bullets: [
        "elara_forum: mantiene tu sesión iniciada en el foro de la comunidad. Se crea al iniciar sesión y dura 30 días, o hasta que cierres la sesión.",
        "elara_oauth_state y elara_oauth_lang: protegen un inicio de sesión con Google mientras está en curso y recuerdan tu idioma. Duran 10 minutos.",
        "elara_signup: guarda un registro con Google mientras eliges tu nombre de usuario. Dura 30 minutos.",
        "elara_eula: recuerda que este navegador aceptó el contrato de licencia de Elara OS, para que puedas descargarlo. Dura 12 meses.",
      ],
      after: [
        "Como estas cookies son estrictamente necesarias para un servicio que has solicitado, no requieren tu consentimiento.",
      ],
    },
    {
      id: "downloads",
      title: "Descargar Elara OS",
      paras: [
        "Antes de descargar Elara OS tienes que aceptar su contrato de licencia de usuario final. Cuando lo haces, guardamos un identificador aleatorio (en la cookie elara_eula), la versión del contrato, el idioma y la hora; y, por cada descarga, qué archivo y cuándo. No guardamos tu dirección IP ni tu nombre con estos registros.",
        "Como Elara OS no puede descargarse en algunos lugares (consulta la lista de Jurisdicciones Restringidas), la página de descarga y cada descarga comprueban tu dirección IP contra una lista de rangos de direcciones de esos lugares, con datos de geolocalización de DB-IP. La comprobación se hace en la memoria del servidor en el momento de la solicitud; su resultado no se guarda.",
        "Los conservamos como prueba de que se aceptó el contrato, hasta tres años después de la última descarga. La base jurídica es el propio contrato de licencia (art. 6.1.b RGPD) y nuestro interés legítimo en poder demostrar que se aceptó (art. 6.1.f RGPD).",
      ],
    },
    {
      id: "forum",
      title: "Cuentas del foro de la comunidad",
      paras: [
        "Si te registras en el foro de la comunidad, guardamos:",
      ],
      bullets: [
        "tu nombre de usuario y tu dirección de correo electrónico",
        "tu contraseña, solo como hash unidireccional con sal (scrypt); no podemos leerla",
        "si tu dirección de correo está confirmada y cuándo se creó la cuenta",
        "los temas, mensajes y votos en encuestas que escribas, con sus fechas y su estado de moderación",
        "las sesiones que te mantienen conectado",
      ],
      after: [
        "Usamos estos datos para gestionar tu cuenta y el foro: iniciar tu sesión, mostrar tus mensajes con tu nombre de usuario, moderar los primeros mensajes de los nuevos miembros y, cuando haga falta, escribirte sobre tu cuenta. Tu dirección de correo nunca se muestra a otros miembros. La base jurídica es la prestación del servicio en el que te has registrado (art. 6.1.b del RGPD).",
        "Los mensajes publicados son públicos: cualquiera puede leerlos junto a tu nombre de usuario. Conservamos tu cuenta y tus mensajes hasta que nos pidas borrarlos. Las sesiones caducadas se eliminan automáticamente.",
      ],
    },
    {
      id: "google",
      title: "Iniciar sesión con Google",
      paras: [
        "Si eliges iniciar sesión con Google, se te envía a Google para identificarte y Google nos comunica el identificador de tu cuenta de Google, tu dirección de correo y tu nombre. El nombre solo lo usamos para proponerte un nombre de usuario, y guardamos el identificador para reconocerte la próxima vez. Lo que ocurre en Google se rige por la política de privacidad de Google.",
      ],
    },
    {
      id: "ai",
      title: "Ayuda de IA en la moderación y el soporte",
      paras: [
        "El equipo de Elara usa un asistente de IA (Claude, de Anthropic) para ayudar a revisar los mensajes pendientes de aprobación y a responder preguntas de soporte. Para ello se le pasan el texto de esos mensajes y los nombres de usuario; nunca las contraseñas ni los datos de sesión. El asistente actúa en nombre del equipo de Elara y bajo su responsabilidad, y las respuestas escritas con ayuda del asistente llevan la marca «Con ayuda de IA».",
      ],
    },
    {
      id: "sharing",
      title: "Quién más recibe tus datos",
      paras: [
        "No vendemos tus datos ni los compartimos con fines publicitarios. Aparte del asistente de IA y del inicio de sesión con Google descritos arriba, tus datos solo se guardan en el servidor que aloja este sitio, que gestiona para nosotros nuestro proveedor de alojamiento. Solo entregamos datos a las autoridades cuando la ley lo exige.",
      ],
    },
    {
      id: "rights",
      title: "Tus derechos",
      paras: [
        `Según el RGPD puedes pedirnos una copia de tus datos, que los corrijamos o borremos, limitar su uso u oponerte a él, y recibirlos en un formato portable. Para borrar tu cuenta del foro o ejercer cualquiera de estos derechos, escribe a ${EMAIL} desde la dirección de tu cuenta.`,
        "También tienes derecho a presentar una reclamación ante una autoridad de protección de datos, en particular la del país de la UE en el que vivas (en España, la Agencia Española de Protección de Datos).",
      ],
    },
    {
      id: "changes",
      title: "Cambios en esta política",
      paras: [
        "Si el sitio empieza a recoger algo nuevo, actualizaremos primero esta página. La fecha de arriba indica cuándo cambió por última vez.",
      ],
    },
  ],
};

const de: Privacy = {
  eyebrow: "ELARA · DATENSCHUTZ",
  title: "Datenschutzerklärung",
  lede: "Welche Daten diese Website über dich erhebt, wozu, wie lange sie gespeichert werden und was du von uns verlangen kannst. Kurz gesagt: Zum Lesen der Website brauchst du kein Konto und wirst nicht verfolgt; nur das Community-Forum speichert personenbezogene Daten.",
  updated: "Stand: 13. Dezember 2026",
  sections: [
    {
      id: "who",
      title: "Verantwortlich",
      paras: [
        `Diese Website, elaracore.eu, wird vom Elara-Team betrieben. Für alle Fragen zu deinen Daten schreib an ${EMAIL}.`,
      ],
    },
    {
      id: "visiting",
      title: "Besuch der Website",
      paras: [
        "Alle öffentlichen Seiten, die Diashows und die Sprecheraufnahmen kannst du ohne Konto nutzen.",
        "Wie fast jeder Webserver führt unserer ein Zugriffsprotokoll, damit wir die Website betreiben und absichern und Fehler und Angriffe erkennen können. Zu jeder Anfrage speichert er:",
      ],
      bullets: [
        "deine IP-Adresse",
        "Datum und Uhrzeit sowie die angefragte Seite oder Datei",
        "den Statuscode und die übertragene Datenmenge",
        "die verweisende Seite und die Browserkennung (User-Agent), die dein Browser mitschickt",
      ],
      after: [
        "Diese Protokolle werden nach 14 Tagen automatisch gelöscht. Wir führen sie nicht mit anderen Daten zusammen und erstellen daraus keine Profile. Rechtsgrundlage ist unser berechtigtes Interesse an einer sicheren Website (Art. 6 Abs. 1 lit. f DSGVO).",
        "Um das Erraten von Passwörtern und Spam zu bremsen, zählt die Website außerdem jüngste Anmelde-, Registrierungs- und Beitragsversuche je IP-Adresse oder Konto. Diese Zähler liegen nur im Arbeitsspeicher des Servers und verfallen innerhalb einer Stunde.",
      ],
    },
    {
      id: "no-tracking",
      title: "Keine Analyse, keine Werbung",
      paras: [
        "Die Website nutzt keinen Analysedienst, keine Werbung, keine Tracking-Pixel und keine Social-Media-Plug-ins.",
        "Schriften, Bilder und Audio kommen von unserem eigenen Server. Beim Aufruf einer Seite nimmt dein Browser also keinen Kontakt zu Google oder anderen Dritten auf.",
      ],
    },
    {
      id: "cookies",
      title: "Cookies",
      paras: [
        "Wir setzen nur Cookies, die für eine Funktion nötig sind, die du nutzt. Wenn du dich nie anmeldest und nie den Lizenzvertrag von Elara OS akzeptierst, setzt die Website keine. Es sind diese:",
      ],
      bullets: [
        "elara_forum: hält dich im Community-Forum angemeldet. Wird bei der Anmeldung gesetzt und gilt 30 Tage oder bis du dich abmeldest.",
        "elara_oauth_state und elara_oauth_lang: schützen eine laufende Anmeldung mit Google und merken sich deine Sprache. Gültig für 10 Minuten.",
        "elara_signup: hält eine Registrierung mit Google fest, während du einen Benutzernamen wählst. Gültig für 30 Minuten.",
        "elara_eula: merkt sich, dass dieser Browser den Lizenzvertrag von Elara OS akzeptiert hat, damit du es herunterladen kannst. Gültig für 12 Monate.",
      ],
      after: [
        "Da diese Cookies für einen von dir gewünschten Dienst unbedingt erforderlich sind, brauchen sie keine Einwilligung (§ 25 Abs. 2 TDDDG).",
      ],
    },
    {
      id: "downloads",
      title: "Elara OS herunterladen",
      paras: [
        "Bevor du Elara OS herunterladen kannst, musst du den Endbenutzer-Lizenzvertrag akzeptieren. Dann speichern wir eine zufällige Kennung (im Cookie elara_eula), die Fassung des Vertrags, die Sprache und die Uhrzeit, und bei jedem Download, welche Datei wann geladen wurde. Deine IP-Adresse oder deinen Namen speichern wir dazu nicht.",
        "Weil Elara OS an manchen Orten nicht heruntergeladen werden darf (siehe die Liste der Gesperrten Gebiete), prüfen die Download-Seite und jeder Download deine IP-Adresse anhand einer Liste von Adressbereichen dieser Orte, mit Geolokalisierungsdaten von DB-IP. Die Prüfung findet im Arbeitsspeicher des Servers im Moment der Anfrage statt; ihr Ergebnis wird nicht gespeichert.",
        "Wir bewahren diese Daten als Nachweis der Zustimmung bis zu drei Jahre nach dem letzten Download auf. Rechtsgrundlage ist der Lizenzvertrag selbst (Art. 6 Abs. 1 lit. b DSGVO) und unser berechtigtes Interesse, die Zustimmung nachweisen zu können (Art. 6 Abs. 1 lit. f DSGVO).",
      ],
    },
    {
      id: "forum",
      title: "Konten im Community-Forum",
      paras: [
        "Wenn du dich im Community-Forum registrierst, speichern wir:",
      ],
      bullets: [
        "deinen Benutzernamen und deine E-Mail-Adresse",
        "dein Passwort, nur als gesalzenen Einweg-Hash (scrypt); wir können es nicht lesen",
        "ob deine E-Mail-Adresse bestätigt ist und wann das Konto angelegt wurde",
        "die Themen, Beiträge und Umfragestimmen, die du verfasst, mit Datum und Moderationsstatus",
        "die Sitzungen, die dich angemeldet halten",
      ],
      after: [
        "Wir nutzen diese Daten, um dein Konto und das Forum zu betreiben: dich anzumelden, deine Beiträge unter deinem Benutzernamen anzuzeigen, die ersten Beiträge neuer Mitglieder zu moderieren und dir bei Bedarf zu deinem Konto zu schreiben. Deine E-Mail-Adresse sehen andere Mitglieder nie. Rechtsgrundlage ist die Bereitstellung des Dienstes, für den du dich angemeldet hast (Art. 6 Abs. 1 lit. b DSGVO).",
        "Veröffentlichte Beiträge sind öffentlich: Jeder kann sie mit deinem Benutzernamen lesen. Wir speichern dein Konto und deine Beiträge, bis du uns bittest, sie zu löschen. Abgelaufene Sitzungen werden automatisch entfernt.",
      ],
    },
    {
      id: "google",
      title: "Anmeldung mit Google",
      paras: [
        "Wenn du dich mit Google anmeldest, wirst du dafür zu Google weitergeleitet, und Google übermittelt uns die ID deines Google-Kontos, deine E-Mail-Adresse und deinen Namen. Den Namen nutzen wir nur, um dir einen Benutzernamen vorzuschlagen; die Konto-ID speichern wir, um dich beim nächsten Mal wiederzuerkennen. Für die Verarbeitung bei Google gilt die Datenschutzerklärung von Google.",
      ],
    },
    {
      id: "ai",
      title: "KI-Hilfe bei Moderation und Support",
      paras: [
        "Das Elara-Team nutzt einen KI-Assistenten (Claude von Anthropic), um wartende Beiträge zu prüfen und Supportfragen zu beantworten. Dafür werden ihm der Text dieser Beiträge und die Benutzernamen übergeben, niemals Passwörter oder Sitzungsdaten. Der Assistent handelt im Auftrag und unter der Verantwortung des Elara-Teams, und mit Hilfe des Assistenten geschriebene Antworten sind als „Mit KI-Hilfe“ gekennzeichnet.",
      ],
    },
    {
      id: "sharing",
      title: "Wer deine Daten sonst erhält",
      paras: [
        "Wir verkaufen deine Daten nicht und geben sie nicht für Werbung weiter. Abgesehen vom KI-Assistenten und der oben beschriebenen Google-Anmeldung liegen deine Daten nur auf dem Server dieser Website, den unser Hosting-Anbieter für uns betreibt. An Behörden geben wir Daten nur weiter, wenn das Gesetz es verlangt.",
      ],
    },
    {
      id: "rights",
      title: "Deine Rechte",
      paras: [
        `Nach der DSGVO kannst du Auskunft über deine Daten verlangen, sie berichtigen oder löschen lassen, ihre Verarbeitung einschränken lassen oder ihr widersprechen und sie in einem übertragbaren Format erhalten. Um dein Forumskonto zu löschen oder eines dieser Rechte auszuüben, schreib von der Adresse deines Kontos an ${EMAIL}.`,
        "Außerdem hast du das Recht, dich bei einer Datenschutz-Aufsichtsbehörde zu beschweren, insbesondere in dem EU-Land, in dem du lebst.",
      ],
    },
    {
      id: "changes",
      title: "Änderungen dieser Erklärung",
      paras: [
        "Wenn die Website etwas Neues erhebt, passen wir zuerst diese Seite an. Das Datum oben zeigt, wann sie zuletzt geändert wurde.",
      ],
    },
  ],
};

export const privacyFor = (lang: Lang): Privacy => ({ en, es, de })[lang];
