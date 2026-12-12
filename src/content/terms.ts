/*
 * The terms of service, in each language. Same shape as the privacy policy (src/content/privacy.ts).
 * Keep them true to the site: information about a platform in development (no sales, no investment
 * offer), and a community forum with first-post approval and AI-assisted answers.
 */
import type { Lang } from "@/i18n/config";
import type { Privacy as LegalPage } from "./privacy";

const EMAIL = "info@elaracore.eu";

const en: LegalPage = {
  eyebrow: "ELARA · TERMS",
  title: "Terms of service",
  lede: "The rules for using elaracore.eu and its community forum. By using the site you accept them; if you do not agree, please do not use it.",
  updated: "Last updated: 12 December 2026",
  sections: [
    {
      id: "about",
      title: "About these terms",
      paras: [
        `These terms apply to the website elaracore.eu, run by the Elara team, including its pages, slide shows, documentation and community forum. Questions go to ${EMAIL}. How we handle personal data is explained in our privacy policy.`,
      ],
    },
    {
      id: "information",
      title: "Information only",
      paras: [
        "Elara's processors, computers and operating system are in development. What the site says about them describes our design goals and current work. Features, specifications, plans and dates may change, and nothing on the site is a promise that a product will be released or will work in a particular way.",
        "Nothing on the site is an offer to sell anything, an offer of shares or other investments, or financial, legal or technical advice.",
      ],
    },
    {
      id: "content",
      title: "Our content",
      paras: [
        "The texts, graphics, slide shows, narration, code examples and other material on the site belong to Elara or its licensors. You may view them, share links to them and quote short passages with a reference to the source. Anything beyond that, such as republishing, selling or reusing them in your own products, needs our written permission, unless a page says otherwise.",
      ],
    },
    {
      id: "account",
      title: "Forum accounts",
      paras: [
        "To post in the community forum you need an account. When you create one:",
      ],
      bullets: [
        "you must be at least 16 years old",
        "the details you give must be true, and the email address must be yours",
        "keep your password to yourself; you are responsible for what is done with your account",
        "one account per person; do not impersonate anyone",
      ],
      after: [
        `If you think someone else has used your account, tell us at ${EMAIL}. You can ask us to delete your account at any time.`,
      ],
    },
    {
      id: "rules",
      title: "Forum rules",
      paras: [
        "Be kind, stay on topic and help each other. Do not post:",
      ],
      bullets: [
        "anything illegal, hateful, harassing, threatening or sexually explicit",
        "anything private: passwords, keys, or other people's personal details",
        "spam, advertising or links to malware",
        "material you do not have the right to share, such as other people's copyrighted work",
        "details of security weaknesses that are not yet fixed; report those privately to us instead",
      ],
      after: [
        "A new member's first posts are checked by the Elara team before they appear. We may edit, hide or remove posts, lock topics, and suspend or close accounts that break these rules, at our discretion and without notice where needed.",
      ],
    },
    {
      id: "your-posts",
      title: "Your posts",
      paras: [
        "You keep the rights to what you write. By posting, you allow us to store, display, translate and keep it on the site, free of charge and for as long as it is part of the forum, so others can read and answer it. If you post code, you allow other members to use it.",
        "Your posts reflect your own views, not Elara's.",
      ],
    },
    {
      id: "answers",
      title: "Answers and AI help",
      paras: [
        "Answers in the forum, including those from the Elara team and those marked \"AI-assisted\", are given in good faith to help you. They may be incomplete or wrong. Check them before relying on them, especially before changing a system you depend on.",
      ],
    },
    {
      id: "availability",
      title: "Availability",
      paras: [
        "We provide the site free of charge and as it is. We try to keep it running and correct but cannot promise that it is always available, free of errors or up to date. We may change, pause or remove parts of it, including the forum, at any time.",
      ],
    },
    {
      id: "liability",
      title: "Liability",
      paras: [
        "As far as the law allows, we are not liable for loss or damage arising from the use of the site or from relying on its content. This does not limit liability for intent or gross negligence, for injury to life, body or health, or any other liability that cannot be excluded by law, and it does not affect your statutory rights as a consumer.",
        "Links to other websites are provided for convenience; we are not responsible for their content.",
      ],
    },
    {
      id: "changes",
      title: "Changes to these terms",
      paras: [
        "We may update these terms. The date at the top shows when they last changed. If you keep using the site after a change, the new terms apply; for important changes we will tell forum members in advance.",
      ],
    },
  ],
};

const es: LegalPage = {
  eyebrow: "ELARA · CONDICIONES",
  title: "Condiciones de uso",
  lede: "Las normas para usar elaracore.eu y su foro de la comunidad. Al usar el sitio las aceptas; si no estás de acuerdo, por favor no lo uses.",
  updated: "Última actualización: 12 de diciembre de 2026",
  sections: [
    {
      id: "about",
      title: "Sobre estas condiciones",
      paras: [
        `Estas condiciones se aplican al sitio web elaracore.eu, gestionado por el equipo de Elara, con sus páginas, presentaciones, documentación y foro de la comunidad. Las preguntas, a ${EMAIL}. Cómo tratamos los datos personales se explica en nuestra política de privacidad.`,
      ],
    },
    {
      id: "information",
      title: "Solo información",
      paras: [
        "Los procesadores, ordenadores y el sistema operativo de Elara están en desarrollo. Lo que el sitio cuenta de ellos describe nuestros objetivos de diseño y el trabajo actual. Las funciones, especificaciones, planes y fechas pueden cambiar, y nada en el sitio es una promesa de que un producto vaya a lanzarse o a funcionar de una forma concreta.",
        "Nada en el sitio es una oferta de venta, una oferta de acciones u otras inversiones, ni asesoramiento financiero, jurídico o técnico.",
      ],
    },
    {
      id: "content",
      title: "Nuestro contenido",
      paras: [
        "Los textos, gráficos, presentaciones, narraciones, ejemplos de código y demás material del sitio pertenecen a Elara o a sus licenciantes. Puedes verlos, compartir enlaces a ellos y citar pasajes breves indicando la fuente. Cualquier otro uso, como volver a publicarlos, venderlos o reutilizarlos en tus propios productos, requiere nuestro permiso por escrito, salvo que una página diga otra cosa.",
      ],
    },
    {
      id: "account",
      title: "Cuentas del foro",
      paras: [
        "Para publicar en el foro de la comunidad necesitas una cuenta. Al crearla:",
      ],
      bullets: [
        "debes tener al menos 16 años",
        "los datos que des deben ser ciertos, y la dirección de correo debe ser tuya",
        "no compartas tu contraseña; eres responsable de lo que se haga con tu cuenta",
        "una cuenta por persona; no te hagas pasar por nadie",
      ],
      after: [
        `Si crees que otra persona ha usado tu cuenta, avísanos en ${EMAIL}. Puedes pedirnos que borremos tu cuenta en cualquier momento.`,
      ],
    },
    {
      id: "rules",
      title: "Normas del foro",
      paras: [
        "Sé amable, no te salgas del tema y ayuda a los demás. No publiques:",
      ],
      bullets: [
        "nada ilegal, de odio, acosador, amenazante ni sexualmente explícito",
        "nada privado: contraseñas, claves ni datos personales de otras personas",
        "spam, publicidad ni enlaces a malware",
        "material que no tengas derecho a compartir, como obras protegidas de otras personas",
        "detalles de fallos de seguridad aún sin corregir; comunícanoslos en privado",
      ],
      after: [
        "El equipo de Elara revisa los primeros mensajes de cada nuevo miembro antes de que aparezcan. Podemos editar, ocultar o retirar mensajes, cerrar temas y suspender o cerrar cuentas que incumplan estas normas, a nuestro criterio y sin aviso previo cuando haga falta.",
      ],
    },
    {
      id: "your-posts",
      title: "Tus mensajes",
      paras: [
        "Los derechos sobre lo que escribes siguen siendo tuyos. Al publicar, nos permites guardarlo, mostrarlo, traducirlo y conservarlo en el sitio, de forma gratuita y mientras forme parte del foro, para que otros puedan leerlo y responder. Si publicas código, permites que otros miembros lo usen.",
        "Tus mensajes reflejan tus opiniones, no las de Elara.",
      ],
    },
    {
      id: "answers",
      title: "Respuestas y ayuda de IA",
      paras: [
        "Las respuestas del foro, incluidas las del equipo de Elara y las marcadas «Con ayuda de IA», se dan de buena fe para ayudarte. Pueden estar incompletas o ser erróneas. Compruébalas antes de fiarte de ellas, sobre todo antes de cambiar un sistema del que dependes.",
      ],
    },
    {
      id: "availability",
      title: "Disponibilidad",
      paras: [
        "Ofrecemos el sitio de forma gratuita y tal cual. Procuramos que funcione y sea correcto, pero no podemos garantizar que esté siempre disponible, sin errores o actualizado. Podemos cambiar, pausar o retirar partes de él, incluido el foro, en cualquier momento.",
      ],
    },
    {
      id: "liability",
      title: "Responsabilidad",
      paras: [
        "En la medida en que la ley lo permita, no respondemos de pérdidas o daños derivados del uso del sitio o de confiar en su contenido. Esto no limita la responsabilidad por dolo o negligencia grave, por daños a la vida, la integridad física o la salud, ni ninguna otra que la ley no permita excluir, y no afecta a tus derechos legales como consumidor.",
        "Los enlaces a otros sitios web se ofrecen por comodidad; no somos responsables de su contenido.",
      ],
    },
    {
      id: "changes",
      title: "Cambios en estas condiciones",
      paras: [
        "Podemos actualizar estas condiciones. La fecha de arriba indica cuándo cambiaron por última vez. Si sigues usando el sitio tras un cambio, se aplican las nuevas condiciones; de los cambios importantes avisaremos antes a los miembros del foro.",
      ],
    },
  ],
};

const de: LegalPage = {
  eyebrow: "ELARA · NUTZUNGSBEDINGUNGEN",
  title: "Nutzungsbedingungen",
  lede: "Die Regeln für die Nutzung von elaracore.eu und dem Community-Forum. Mit der Nutzung der Website akzeptierst du sie; wenn du nicht einverstanden bist, nutze sie bitte nicht.",
  updated: "Stand: 12. Dezember 2026",
  sections: [
    {
      id: "about",
      title: "Über diese Bedingungen",
      paras: [
        `Diese Bedingungen gelten für die Website elaracore.eu, die vom Elara-Team betrieben wird, mit ihren Seiten, Diashows, Dokumentationen und dem Community-Forum. Fragen an ${EMAIL}. Wie wir mit personenbezogenen Daten umgehen, steht in unserer Datenschutzerklärung.`,
      ],
    },
    {
      id: "information",
      title: "Nur zur Information",
      paras: [
        "Elaras Prozessoren, Computer und Betriebssystem sind in Entwicklung. Was die Website darüber sagt, beschreibt unsere Designziele und den aktuellen Stand der Arbeit. Funktionen, Spezifikationen, Pläne und Termine können sich ändern, und nichts auf der Website ist ein Versprechen, dass ein Produkt erscheint oder auf eine bestimmte Weise funktioniert.",
        "Nichts auf der Website ist ein Verkaufsangebot, ein Angebot von Anteilen oder anderen Anlagen oder eine finanzielle, rechtliche oder technische Beratung.",
      ],
    },
    {
      id: "content",
      title: "Unsere Inhalte",
      paras: [
        "Texte, Grafiken, Diashows, Sprecheraufnahmen, Codebeispiele und andere Inhalte der Website gehören Elara oder seinen Lizenzgebern. Du darfst sie ansehen, Links darauf teilen und kurze Abschnitte mit Quellenangabe zitieren. Alles darüber hinaus, etwa sie erneut zu veröffentlichen, zu verkaufen oder in eigenen Produkten zu verwenden, braucht unsere schriftliche Erlaubnis, sofern eine Seite nichts anderes sagt.",
      ],
    },
    {
      id: "account",
      title: "Forumskonten",
      paras: [
        "Um im Community-Forum zu schreiben, brauchst du ein Konto. Dafür gilt:",
      ],
      bullets: [
        "Du musst mindestens 16 Jahre alt sein.",
        "Deine Angaben müssen stimmen, und die E-Mail-Adresse muss dir gehören.",
        "Behalte dein Passwort für dich; du bist für alles verantwortlich, was mit deinem Konto geschieht.",
        "Ein Konto pro Person, und gib dich nicht als jemand anderes aus.",
      ],
      after: [
        `Wenn du glaubst, dass jemand anderes dein Konto benutzt hat, sag uns unter ${EMAIL} Bescheid. Du kannst jederzeit verlangen, dass wir dein Konto löschen.`,
      ],
    },
    {
      id: "rules",
      title: "Forumsregeln",
      paras: [
        "Sei freundlich, bleib beim Thema und hilf anderen. Poste nicht:",
      ],
      bullets: [
        "Rechtswidriges, Hetze, Belästigung, Drohungen oder sexuell explizite Inhalte",
        "Privates: Passwörter, Schlüssel oder persönliche Daten anderer Menschen",
        "Spam, Werbung oder Links auf Schadsoftware",
        "Material, das du nicht teilen darfst, etwa urheberrechtlich geschützte Werke anderer",
        "Details zu noch nicht behobenen Sicherheitslücken; melde sie uns stattdessen vertraulich",
      ],
      after: [
        "Die ersten Beiträge neuer Mitglieder prüft das Elara-Team, bevor sie erscheinen. Wir können Beiträge bearbeiten, ausblenden oder entfernen, Themen schließen und Konten, die gegen diese Regeln verstoßen, sperren oder schließen – nach unserem Ermessen und, wo nötig, ohne Vorankündigung.",
      ],
    },
    {
      id: "your-posts",
      title: "Deine Beiträge",
      paras: [
        "Die Rechte an dem, was du schreibst, bleiben bei dir. Mit dem Posten erlaubst du uns, es kostenlos und solange es Teil des Forums ist, auf der Website zu speichern, anzuzeigen, zu übersetzen und aufzubewahren, damit andere es lesen und darauf antworten können. Wenn du Code postest, dürfen andere Mitglieder ihn verwenden.",
        "Deine Beiträge geben deine eigene Meinung wieder, nicht die von Elara.",
      ],
    },
    {
      id: "answers",
      title: "Antworten und KI-Hilfe",
      paras: [
        "Antworten im Forum, auch die des Elara-Teams und die mit „Mit KI-Hilfe“ gekennzeichneten, geben wir nach bestem Wissen, um dir zu helfen. Sie können unvollständig oder falsch sein. Prüf sie, bevor du dich darauf verlässt, besonders bevor du ein System änderst, auf das du angewiesen bist.",
      ],
    },
    {
      id: "availability",
      title: "Verfügbarkeit",
      paras: [
        "Wir stellen die Website kostenlos und so, wie sie ist, bereit. Wir bemühen uns, dass sie läuft und stimmt, können aber nicht zusichern, dass sie immer erreichbar, fehlerfrei oder aktuell ist. Wir können Teile davon, auch das Forum, jederzeit ändern, pausieren oder entfernen.",
      ],
    },
    {
      id: "liability",
      title: "Haftung",
      paras: [
        "Soweit gesetzlich zulässig, haften wir nicht für Verluste oder Schäden, die aus der Nutzung der Website oder dem Vertrauen auf ihre Inhalte entstehen. Unberührt bleibt die Haftung für Vorsatz und grobe Fahrlässigkeit, für Schäden an Leben, Körper oder Gesundheit und jede andere Haftung, die gesetzlich nicht ausgeschlossen werden kann; deine gesetzlichen Rechte als Verbraucher bleiben unberührt.",
        "Links auf andere Websites dienen nur der Bequemlichkeit; für deren Inhalte sind wir nicht verantwortlich.",
      ],
    },
    {
      id: "changes",
      title: "Änderungen dieser Bedingungen",
      paras: [
        "Wir können diese Bedingungen aktualisieren. Das Datum oben zeigt, wann sie zuletzt geändert wurden. Wenn du die Website nach einer Änderung weiter nutzt, gelten die neuen Bedingungen; über wichtige Änderungen informieren wir Forumsmitglieder vorher.",
      ],
    },
  ],
};

export const termsFor = (lang: Lang): LegalPage => ({ en, es, de })[lang];
