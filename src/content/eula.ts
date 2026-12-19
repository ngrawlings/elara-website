/*
 * The Elara OS end user licence agreement, in each language. Same shape as the privacy policy and the terms
 * (src/content/privacy.ts). The "territorial" section is the user's own clause (2026-12-13), kept close to their wording.
 *
 * EULA_VERSION identifies the text a download was accepted under. Change it whenever the agreement changes in
 * substance: everyone then has to accept the new version before their next download (src/lib/download.ts).
 */
import type { Lang } from "@/i18n/config";
import type { Privacy as LegalPage } from "./privacy";

export const EULA_VERSION = "2026-12-13.4"; // .2: private, non-commercial use only; .3: pre-alpha, mock signing keys; .4: covers Elara Remote
export const EULA_PATH = "/elara-os/download/licence";
export const RESTRICTED_PATH = "/elara-os/download/restricted-jurisdictions";

const EMAIL = "info@elaracore.eu";
const LIST_URL = `elaracore.eu${RESTRICTED_PATH}`;

const en: LegalPage = {
  eyebrow: "ELARA OS · LICENCE",
  title: "End user licence agreement",
  lede: "The terms under which you may download, install and use Elara OS. The free download is for private, non-commercial use only; companies that wish to use Elara OS should contact info@elaracore.eu. You have to accept these terms before you can download it; if you do not agree, do not download, install or use Elara OS.",
  updated: "Version of 13 December 2026",
  sections: [
    {
      id: "about",
      title: "1. About this agreement",
      paras: [
        `This agreement is between Elara ("we", "us") and you, the person downloading, installing or using Elara OS (the "End User"). You accept it by ticking the boxes on the download page and confirming. Questions go to ${EMAIL}.`,
        `This free download is for private, non-commercial use only. Companies and other organisations that wish to use Elara OS, and anyone who wants to use it commercially, should contact us at ${EMAIL} about a separate licence.`,
      ],
    },
    {
      id: "definitions",
      title: "2. Definitions",
      paras: ["In this agreement:"],
      bullets: [
        "\"Elara OS\" means the Elara operating system as we make it available: the installation and disk images, the software they contain, the Elara Remote client apps, updates we supply for them and their documentation.",
        "\"Restricted Jurisdiction\" means any country or territory designated as such under the Elara Territorial Distribution Policy.",
        `"Elara Territorial Distribution Policy" means our policy on where Elara OS may be distributed and used, including the list of Restricted Jurisdictions published at ${LIST_URL}.`,
      ],
    },
    {
      id: "licence",
      title: "3. Your licence",
      paras: [
        "Subject to this agreement, we grant you a non-exclusive, non-transferable, revocable licence to install and use Elara OS on computers, phones, tablets and virtual machines that you own or control, for your own private, non-commercial use only.",
        `Commercial use is not covered by this licence. That includes any use by or for a company or other organisation, use in the course of a trade, business or profession, and use to provide services to others. For such use, contact ${EMAIL}.`,
        "You may make the copies that installing and running Elara OS needs, and one backup copy.",
      ],
    },
    {
      id: "ownership",
      title: "4. Ownership",
      paras: [
        "Elara OS is licensed, not sold. It is proprietary software: we, or our licensors, keep all rights, title and interest in it, including the Elara virtual machine, its instruction set and its execution model. Every right not expressly granted here is reserved.",
      ],
    },
    {
      id: "restrictions",
      title: "5. What you may not do",
      paras: ["Unless we have agreed otherwise in writing, you may not:"],
      bullets: [
        "copy Elara OS beyond what section 3 allows",
        "distribute, sell, rent, lend, sublicense, host for others or otherwise make Elara OS available to anyone else",
        "modify, adapt or translate Elara OS, or create works derived from it",
        "reverse engineer, decompile or disassemble Elara OS, except to the extent that mandatory law allows it despite this restriction",
        "reimplement, emulate or reproduce the Elara virtual machine, its instruction set, bytecode or execution model, or build systems compatible with them",
        "remove or alter copyright notices, licence terms or other markings",
        "use Elara OS in breach of any law, including export control and sanctions law",
      ],
    },
    {
      id: "territorial",
      title: "6. Territorial licence restrictions",
      paras: [
        "The licence granted to the End User is geographically restricted and does not authorise the acquisition, installation, execution, operation or redistribution of Elara OS within any jurisdiction designated as a Restricted Jurisdiction under the Elara Territorial Distribution Policy.",
        "The End User agrees not to:",
      ],
      bullets: [
        "download, install or operate Elara OS within a Restricted Jurisdiction;",
        "circumvent geographical distribution restrictions for the purpose of obtaining or operating Elara OS within a Restricted Jurisdiction;",
        "misrepresent their location for the purpose of obtaining a licence or accessing restricted distribution services;",
        "distribute, resell, transfer or otherwise make Elara OS available for use within a Restricted Jurisdiction without prior written authorisation.",
      ],
      after: [
        "Any knowing violation of these provisions constitutes a material breach of this Agreement and may result in termination of the licence and withdrawal of associated services, subject to applicable law.",
        `The current list of Restricted Jurisdictions shall be published on the official Elara website, at ${LIST_URL}, and is incorporated into this Agreement.`,
        "Changes to territorial restrictions shall be subject to applicable notice requirements, existing contractual rights and mandatory consumer protection legislation.",
      ],
    },
    {
      id: "development",
      title: "7. Software in development",
      paras: [
        "Elara OS is still in development. It may contain faults, may lose data and does not yet have every feature or protection described on this website. Its update and signing services are early versions as well.",
        "The current release is pre-alpha and is provided for demonstration only. At this time it uses only mock code-signing keys, so signatures on Elara OS and its updates do not yet prove where the software came from. It is not yet ready for secure systems.",
        "Do not use it for systems whose failure could cause injury, damage or serious loss, or to keep data you cannot afford to lose. Keep backups.",
      ],
    },
    {
      id: "third-party",
      title: "8. Third-party components",
      paras: [
        "The Elara OS images include components made by others, such as the open-source base system they start from. Those components are covered by their own licences, which are listed in the images. For those components, their licences apply instead of this agreement, and nothing here limits the rights those licences give you.",
      ],
    },
    {
      id: "updates",
      title: "9. Updates",
      paras: [
        "We may provide updates, but unless the law requires otherwise we are not obliged to. Updates are covered by this agreement unless they come with different terms.",
      ],
    },
    {
      id: "warranty",
      title: "10. Warranty",
      paras: [
        "Unless you have a separate written agreement with us, and to the extent the law allows, Elara OS is provided as it is, without any warranty that it is free of faults, will work without interruption or will suit a particular purpose.",
        "If you are a consumer, your statutory rights are not affected.",
      ],
    },
    {
      id: "liability",
      title: "11. Liability",
      paras: [
        "We are liable without limit for damage we cause intentionally or through gross negligence, for injury to life, body or health, and wherever mandatory law, such as product liability law, says so.",
        "In other cases, and as far as the law allows, we are liable only for breaches of essential obligations of this agreement, and only up to the damage that was typical and foreseeable when you accepted it. We are not liable for loss of data that regular backups would have prevented.",
      ],
    },
    {
      id: "termination",
      title: "12. Termination",
      paras: [
        "You may end this agreement at any time by deleting every copy of Elara OS you hold.",
        "We may end your licence if you materially breach this agreement, including section 6, subject to applicable law. When the licence ends, you must stop using Elara OS and delete every copy. Sections 4, 10, 11 and 13 continue to apply.",
      ],
    },
    {
      id: "changes",
      title: "13. Changes and general terms",
      paras: [
        "We may publish new versions of this agreement. A new version applies to downloads made after you accept it; for copies you already have, changes take effect only in line with applicable notice requirements, your existing contractual rights and mandatory consumer protection legislation.",
        "If a provision of this agreement is invalid, the rest remains in force. Mandatory law of the country where you live as a consumer continues to protect you.",
      ],
    },
  ],
};

const es: LegalPage = {
  eyebrow: "ELARA OS · LICENCIA",
  title: "Contrato de licencia de usuario final",
  lede: "Las condiciones con las que puedes descargar, instalar y usar Elara OS. La descarga gratuita es solo para uso privado y no comercial; las empresas que quieran usar Elara OS deben escribir a info@elaracore.eu. Tienes que aceptar estas condiciones antes de descargarlo; si no estás de acuerdo, no descargues, instales ni uses Elara OS.",
  updated: "Versión del 13 de diciembre de 2026",
  sections: [
    {
      id: "about",
      title: "1. Sobre este contrato",
      paras: [
        `Este contrato se celebra entre Elara («nosotros») y tú, la persona que descarga, instala o usa Elara OS (el «Usuario Final»). Lo aceptas marcando las casillas de la página de descarga y confirmando. Las preguntas, a ${EMAIL}.`,
        `Esta descarga gratuita es solo para uso privado y no comercial. Las empresas y otras organizaciones que quieran usar Elara OS, y cualquiera que quiera usarlo con fines comerciales, deben escribirnos a ${EMAIL} para obtener una licencia aparte.`,
      ],
    },
    {
      id: "definitions",
      title: "2. Definiciones",
      paras: ["En este contrato:"],
      bullets: [
        "«Elara OS» es el sistema operativo Elara tal como lo ponemos a disposición: las imágenes de instalación y de disco, el software que contienen, las aplicaciones cliente Elara Remote, las actualizaciones que proporcionemos y su documentación.",
        "«Jurisdicción Restringida» es cualquier país o territorio designado como tal en la Política de Distribución Territorial de Elara.",
        `«Política de Distribución Territorial de Elara» es nuestra política sobre dónde puede distribuirse y usarse Elara OS, incluida la lista de Jurisdicciones Restringidas publicada en ${LIST_URL}.`,
      ],
    },
    {
      id: "licence",
      title: "3. Tu licencia",
      paras: [
        "Con sujeción a este contrato, te concedemos una licencia no exclusiva, intransferible y revocable para instalar y usar Elara OS en ordenadores, móviles, tabletas y máquinas virtuales de tu propiedad o bajo tu control, solo para tu uso privado y no comercial.",
        `El uso comercial no está cubierto por esta licencia. Eso incluye cualquier uso por parte de una empresa u otra organización o para ella, el uso en el ejercicio de una actividad comercial, empresarial o profesional y el uso para prestar servicios a terceros. Para ese uso, escribe a ${EMAIL}.`,
        "Puedes hacer las copias que requieran la instalación y la ejecución de Elara OS, y una copia de seguridad.",
      ],
    },
    {
      id: "ownership",
      title: "4. Propiedad",
      paras: [
        "Elara OS se cede bajo licencia, no se vende. Es software propietario: nosotros, o nuestros licenciantes, conservamos todos los derechos, títulos e intereses sobre él, incluidos la máquina virtual de Elara, su juego de instrucciones y su modelo de ejecución. Nos reservamos todos los derechos que no se concedan expresamente aquí.",
      ],
    },
    {
      id: "restrictions",
      title: "5. Lo que no puedes hacer",
      paras: ["Salvo que lo hayamos acordado por escrito, no puedes:"],
      bullets: [
        "copiar Elara OS más allá de lo que permite la sección 3",
        "distribuir, vender, alquilar, prestar, sublicenciar, alojar para terceros o poner de otro modo Elara OS a disposición de otras personas",
        "modificar, adaptar o traducir Elara OS, ni crear obras derivadas de él",
        "aplicar ingeniería inversa, descompilar o desensamblar Elara OS, salvo en la medida en que la ley imperativa lo permita pese a esta restricción",
        "reimplementar, emular o reproducir la máquina virtual de Elara, su juego de instrucciones, su bytecode o su modelo de ejecución, ni construir sistemas compatibles con ellos",
        "eliminar o alterar avisos de derechos de autor, condiciones de licencia u otras marcas",
        "usar Elara OS infringiendo cualquier ley, incluida la normativa de control de exportaciones y de sanciones",
      ],
    },
    {
      id: "territorial",
      title: "6. Restricciones territoriales de la licencia",
      paras: [
        "La licencia concedida al Usuario Final está limitada geográficamente y no autoriza la adquisición, instalación, ejecución, operación ni redistribución de Elara OS en ninguna jurisdicción designada como Jurisdicción Restringida en la Política de Distribución Territorial de Elara.",
        "El Usuario Final se compromete a no:",
      ],
      bullets: [
        "descargar, instalar ni operar Elara OS en una Jurisdicción Restringida;",
        "eludir las restricciones geográficas de distribución con el fin de obtener u operar Elara OS en una Jurisdicción Restringida;",
        "falsear su ubicación con el fin de obtener una licencia o acceder a servicios de distribución restringidos;",
        "distribuir, revender, transferir ni poner de otro modo Elara OS a disposición para su uso en una Jurisdicción Restringida sin autorización previa por escrito.",
      ],
      after: [
        "Toda infracción consciente de estas disposiciones constituye un incumplimiento grave de este Contrato y puede dar lugar a la resolución de la licencia y a la retirada de los servicios asociados, con sujeción a la legislación aplicable.",
        `La lista vigente de Jurisdicciones Restringidas se publicará en el sitio web oficial de Elara, en ${LIST_URL}, y queda incorporada a este Contrato.`,
        "Los cambios en las restricciones territoriales estarán sujetos a los requisitos de notificación aplicables, a los derechos contractuales existentes y a la legislación imperativa de protección de los consumidores.",
      ],
    },
    {
      id: "development",
      title: "7. Software en desarrollo",
      paras: [
        "Elara OS sigue en desarrollo. Puede contener errores, puede perder datos y todavía no tiene todas las funciones ni todas las protecciones que se describen en este sitio web. Sus servicios de actualización y de firma también son versiones tempranas.",
        "La versión actual es prealfa y se proporciona solo para demostración. Por ahora solo usa claves de firma de código de prueba (simuladas), así que las firmas de Elara OS y de sus actualizaciones todavía no demuestran de dónde procede el software. Todavía no está preparada para sistemas seguros.",
        "No lo uses en sistemas cuyo fallo pueda causar lesiones, daños o pérdidas graves, ni para guardar datos que no te puedas permitir perder. Haz copias de seguridad.",
      ],
    },
    {
      id: "third-party",
      title: "8. Componentes de terceros",
      paras: [
        "Las imágenes de Elara OS incluyen componentes hechos por otros, como el sistema base de código abierto del que parten. Esos componentes se rigen por sus propias licencias, que se enumeran en las imágenes. Para esos componentes se aplican sus licencias en lugar de este contrato, y nada de lo aquí dispuesto limita los derechos que esas licencias te conceden.",
      ],
    },
    {
      id: "updates",
      title: "9. Actualizaciones",
      paras: [
        "Podemos proporcionar actualizaciones, pero, salvo que la ley disponga otra cosa, no estamos obligados a hacerlo. Las actualizaciones se rigen por este contrato, salvo que vengan con otras condiciones.",
      ],
    },
    {
      id: "warranty",
      title: "10. Garantía",
      paras: [
        "Salvo que tengas un acuerdo escrito aparte con nosotros, y en la medida en que la ley lo permita, Elara OS se proporciona tal cual, sin ninguna garantía de que esté libre de errores, funcione sin interrupciones o sea adecuado para un fin concreto.",
        "Si eres consumidor, tus derechos legales no se ven afectados.",
      ],
    },
    {
      id: "liability",
      title: "11. Responsabilidad",
      paras: [
        "Respondemos sin límite de los daños que causemos con dolo o negligencia grave, de los daños a la vida, la integridad física o la salud, y siempre que lo disponga la ley imperativa, como la normativa de responsabilidad por productos.",
        "En los demás casos, y en la medida en que la ley lo permita, solo respondemos del incumplimiento de obligaciones esenciales de este contrato, y solo hasta el daño típico y previsible en el momento en que lo aceptaste. No respondemos de la pérdida de datos que unas copias de seguridad periódicas habrían evitado.",
      ],
    },
    {
      id: "termination",
      title: "12. Resolución",
      paras: [
        "Puedes poner fin a este contrato en cualquier momento borrando todas las copias de Elara OS que tengas.",
        "Podemos resolver tu licencia si incumples gravemente este contrato, incluida la sección 6, con sujeción a la legislación aplicable. Cuando termina la licencia, debes dejar de usar Elara OS y borrar todas las copias. Las secciones 4, 10, 11 y 13 siguen aplicándose.",
      ],
    },
    {
      id: "changes",
      title: "13. Cambios y disposiciones generales",
      paras: [
        "Podemos publicar nuevas versiones de este contrato. Una nueva versión se aplica a las descargas que hagas después de aceptarla; para las copias que ya tengas, los cambios solo surten efecto conforme a los requisitos de notificación aplicables, tus derechos contractuales existentes y la legislación imperativa de protección de los consumidores.",
        "Si alguna disposición de este contrato no es válida, el resto sigue en vigor. La ley imperativa del país en el que vives como consumidor te sigue protegiendo.",
      ],
    },
  ],
};

const de: LegalPage = {
  eyebrow: "ELARA OS · LIZENZ",
  title: "Endbenutzer-Lizenzvertrag",
  lede: "Die Bedingungen, unter denen du Elara OS herunterladen, installieren und nutzen darfst. Der kostenlose Download ist nur für die private, nicht kommerzielle Nutzung bestimmt; Unternehmen, die Elara OS nutzen möchten, wenden sich bitte an info@elaracore.eu. Du musst diese Bedingungen akzeptieren, bevor du es herunterladen kannst; wenn du nicht einverstanden bist, lade Elara OS nicht herunter, installiere es nicht und nutze es nicht.",
  updated: "Fassung vom 13. Dezember 2026",
  sections: [
    {
      id: "about",
      title: "1. Über diesen Vertrag",
      paras: [
        `Dieser Vertrag besteht zwischen Elara („wir“, „uns“) und dir, der Person, die Elara OS herunterlädt, installiert oder nutzt (der „Endbenutzer“). Du akzeptierst ihn, indem du auf der Download-Seite die Kästchen ankreuzt und bestätigst. Fragen bitte an ${EMAIL}.`,
        `Dieser kostenlose Download ist nur für die private, nicht kommerzielle Nutzung bestimmt. Unternehmen und andere Organisationen, die Elara OS nutzen möchten, und alle, die es kommerziell nutzen wollen, wenden sich bitte wegen einer gesonderten Lizenz an ${EMAIL}.`,
      ],
    },
    {
      id: "definitions",
      title: "2. Begriffe",
      paras: ["In diesem Vertrag bedeutet:"],
      bullets: [
        "„Elara OS“: das Betriebssystem Elara, so wie wir es bereitstellen – die Installations- und Datenträgerabbilder, die darin enthaltene Software, die Client-Apps Elara Remote, die Updates, die wir dafür liefern, und die Dokumentation.",
        "„Gesperrtes Gebiet“: jedes Land und jedes Gebiet, das nach der Territorialen Vertriebsrichtlinie von Elara als solches bestimmt ist.",
        `„Territoriale Vertriebsrichtlinie von Elara“: unsere Richtlinie dazu, wo Elara OS vertrieben und genutzt werden darf, einschließlich der Liste der Gesperrten Gebiete unter ${LIST_URL}.`,
      ],
    },
    {
      id: "licence",
      title: "3. Deine Lizenz",
      paras: [
        "Nach Maßgabe dieses Vertrags räumen wir dir eine nicht ausschließliche, nicht übertragbare, widerrufliche Lizenz ein, Elara OS auf Computern, Smartphones, Tablets und virtuellen Maschinen, die dir gehören oder die du kontrollierst, zu installieren und zu nutzen – ausschließlich für deine private, nicht kommerzielle Nutzung.",
        `Kommerzielle Nutzung ist von dieser Lizenz nicht gedeckt. Dazu gehört jede Nutzung durch oder für ein Unternehmen oder eine andere Organisation, die Nutzung im Rahmen einer gewerblichen, geschäftlichen oder beruflichen Tätigkeit und die Nutzung, um Dienste für andere zu erbringen. Für eine solche Nutzung wende dich an ${EMAIL}.`,
        "Du darfst die Kopien anfertigen, die für Installation und Betrieb von Elara OS nötig sind, und eine Sicherungskopie.",
      ],
    },
    {
      id: "ownership",
      title: "4. Eigentum",
      paras: [
        "Elara OS wird lizenziert, nicht verkauft. Es ist proprietäre Software: Alle Rechte daran, einschließlich der virtuellen Maschine von Elara, ihres Befehlssatzes und ihres Ausführungsmodells, bleiben bei uns oder unseren Lizenzgebern. Alle Rechte, die hier nicht ausdrücklich eingeräumt werden, bleiben vorbehalten.",
      ],
    },
    {
      id: "restrictions",
      title: "5. Was du nicht darfst",
      paras: ["Sofern wir nichts anderes schriftlich vereinbart haben, darfst du nicht:"],
      bullets: [
        "Elara OS über das hinaus kopieren, was Abschnitt 3 erlaubt",
        "Elara OS verbreiten, verkaufen, vermieten, verleihen, unterlizenzieren, für andere hosten oder anderen auf andere Weise zugänglich machen",
        "Elara OS ändern, bearbeiten oder übersetzen oder davon abgeleitete Werke schaffen",
        "Elara OS zurückentwickeln, dekompilieren oder disassemblieren, soweit zwingendes Recht dies nicht trotz dieser Beschränkung erlaubt",
        "die virtuelle Maschine von Elara, ihren Befehlssatz, ihren Bytecode oder ihr Ausführungsmodell nachbauen, emulieren oder vervielfältigen oder dazu kompatible Systeme bauen",
        "Urheberrechtsvermerke, Lizenzbedingungen oder andere Kennzeichnungen entfernen oder verändern",
        "Elara OS unter Verstoß gegen geltendes Recht nutzen, einschließlich Exportkontroll- und Sanktionsrecht",
      ],
    },
    {
      id: "territorial",
      title: "6. Territoriale Beschränkungen der Lizenz",
      paras: [
        "Die dem Endbenutzer eingeräumte Lizenz ist räumlich beschränkt und berechtigt nicht zum Erwerb, zur Installation, zur Ausführung, zum Betrieb oder zur Weiterverbreitung von Elara OS in einem Gebiet, das nach der Territorialen Vertriebsrichtlinie von Elara als Gesperrtes Gebiet bestimmt ist.",
        "Der Endbenutzer verpflichtet sich,",
      ],
      bullets: [
        "Elara OS in einem Gesperrten Gebiet weder herunterzuladen noch zu installieren noch zu betreiben;",
        "räumliche Vertriebsbeschränkungen nicht zu umgehen, um Elara OS in einem Gesperrten Gebiet zu erhalten oder zu betreiben;",
        "keine falschen Angaben über seinen Standort zu machen, um eine Lizenz zu erhalten oder auf beschränkte Vertriebsdienste zuzugreifen;",
        "Elara OS ohne vorherige schriftliche Genehmigung nicht zur Nutzung in einem Gesperrten Gebiet zu verbreiten, weiterzuverkaufen, zu übertragen oder anderweitig verfügbar zu machen.",
      ],
      after: [
        "Jeder wissentliche Verstoß gegen diese Bestimmungen ist eine wesentliche Verletzung dieses Vertrags und kann – vorbehaltlich des anwendbaren Rechts – zur Beendigung der Lizenz und zur Einstellung der zugehörigen Dienste führen.",
        `Die jeweils aktuelle Liste der Gesperrten Gebiete wird auf der offiziellen Website von Elara unter ${LIST_URL} veröffentlicht und ist Bestandteil dieses Vertrags.`,
        "Änderungen der territorialen Beschränkungen unterliegen den geltenden Mitteilungspflichten, bestehenden vertraglichen Rechten und dem zwingenden Verbraucherschutzrecht.",
      ],
    },
    {
      id: "development",
      title: "7. Software in Entwicklung",
      paras: [
        "Elara OS ist noch in Entwicklung. Es kann Fehler enthalten, kann Daten verlieren und hat noch nicht alle Funktionen und Schutzmechanismen, die auf dieser Website beschrieben sind. Auch die Update- und Signaturdienste sind frühe Versionen.",
        "Die aktuelle Version ist eine Pre-Alpha und wird nur zur Demonstration bereitgestellt. Derzeit verwendet sie nur Test-Schlüssel (Mock-Schlüssel) für die Code-Signatur; die Signaturen von Elara OS und seinen Updates belegen also noch nicht, woher die Software stammt. Sie ist noch nicht für sichere Systeme geeignet.",
        "Nutze es nicht für Systeme, deren Ausfall Verletzungen, Schäden oder schwere Verluste verursachen könnte, und nicht für Daten, deren Verlust du dir nicht leisten kannst. Lege Sicherungskopien an.",
      ],
    },
    {
      id: "third-party",
      title: "8. Komponenten Dritter",
      paras: [
        "Die Abbilder von Elara OS enthalten Komponenten anderer Hersteller, etwa das Open-Source-Basissystem, auf dem sie aufbauen. Für diese Komponenten gelten ihre eigenen Lizenzen, die in den Abbildern aufgeführt sind – anstelle dieses Vertrags. Nichts in diesem Vertrag schränkt die Rechte ein, die dir diese Lizenzen geben.",
      ],
    },
    {
      id: "updates",
      title: "9. Updates",
      paras: [
        "Wir können Updates bereitstellen, sind dazu aber nicht verpflichtet, soweit das Gesetz nichts anderes vorschreibt. Updates fallen unter diesen Vertrag, sofern sie nicht mit eigenen Bedingungen geliefert werden.",
      ],
    },
    {
      id: "warranty",
      title: "10. Gewährleistung",
      paras: [
        "Sofern du keine gesonderte schriftliche Vereinbarung mit uns hast, und soweit das Gesetz es zulässt, wird Elara OS so bereitgestellt, wie es ist – ohne Gewähr dafür, dass es fehlerfrei ist, ohne Unterbrechung funktioniert oder sich für einen bestimmten Zweck eignet.",
        "Wenn du Verbraucher bist, bleiben deine gesetzlichen Rechte unberührt.",
      ],
    },
    {
      id: "liability",
      title: "11. Haftung",
      paras: [
        "Wir haften unbeschränkt für Schäden, die wir vorsätzlich oder grob fahrlässig verursachen, für Schäden aus der Verletzung des Lebens, des Körpers oder der Gesundheit und überall dort, wo zwingendes Recht wie das Produkthaftungsrecht es vorsieht.",
        "In allen anderen Fällen haften wir, soweit gesetzlich zulässig, nur für die Verletzung wesentlicher Vertragspflichten und nur bis zur Höhe des Schadens, der bei Annahme dieses Vertrags typisch und vorhersehbar war. Für Datenverluste, die regelmäßige Sicherungen verhindert hätten, haften wir nicht.",
      ],
    },
    {
      id: "termination",
      title: "12. Beendigung",
      paras: [
        "Du kannst diesen Vertrag jederzeit beenden, indem du alle Kopien von Elara OS löschst, die du besitzt.",
        "Wir können deine Lizenz beenden, wenn du diesen Vertrag wesentlich verletzt, einschließlich Abschnitt 6, vorbehaltlich des anwendbaren Rechts. Endet die Lizenz, musst du die Nutzung von Elara OS einstellen und alle Kopien löschen. Die Abschnitte 4, 10, 11 und 13 gelten weiter.",
      ],
    },
    {
      id: "changes",
      title: "13. Änderungen und Allgemeines",
      paras: [
        "Wir können neue Fassungen dieses Vertrags veröffentlichen. Eine neue Fassung gilt für Downloads, die du nach ihrer Annahme machst; für Kopien, die du schon hast, werden Änderungen nur im Einklang mit den geltenden Mitteilungspflichten, deinen bestehenden vertraglichen Rechten und dem zwingenden Verbraucherschutzrecht wirksam.",
        "Ist eine Bestimmung dieses Vertrags unwirksam, bleibt der Rest wirksam. Das zwingende Recht des Landes, in dem du als Verbraucher lebst, schützt dich weiterhin.",
      ],
    },
  ],
};

const all: Record<Lang, LegalPage> = { en, es, de };
export const eulaFor = (lang: Lang): LegalPage => all[lang];
