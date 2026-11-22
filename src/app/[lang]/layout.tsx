import type { Metadata } from "next";
import { alternates, getLang, locales, type Lang } from "@/i18n/config";
import "../globals.css";

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

const META: Record<Lang, { description: string; og: string; locale: string }> = {
  en: {
    description: "A secure, massively parallel computing architecture designed from the silicon upward.",
    og: "Computing, rebuilt from the silicon upward.",
    locale: "en_US",
  },
  es: {
    description: "Una arquitectura de computación segura y masivamente paralela, diseñada desde el silicio hacia arriba.",
    og: "La computación, reconstruida desde el silicio hacia arriba.",
    locale: "es_ES",
  },
};

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await getLang(params);
  const m = META[lang];
  return {
    metadataBase: new URL("https://elaracore.eu"),
    title: "Elara",
    description: m.description,
    alternates: alternates(lang, "/"),
    openGraph: { title: "Elara", description: m.og, siteName: "Elara", type: "website", locale: m.locale },
    twitter: { card: "summary_large_image" },
  };
}

/*
 * Decides, before first paint, whether the home-page intro plays. It plays only
 * on a fresh load of the home page ("/" or "/es") with no hash and without
 * reduced-motion. When it ends (or is skipped) the URL gets "#home", so a
 * refresh goes straight to the page. Links to the home page use "#home" for the same reason.
 */
const introScript = `(function(){
var d=document.documentElement;
try{if((location.pathname!=="/"&&location.pathname!=="/es"&&location.pathname!=="/es/")||location.hash||matchMedia("(prefers-reduced-motion: reduce)").matches)return}catch(e){return}
d.setAttribute("data-intro","play");
function finish(){
if(d.getAttribute("data-intro")!=="play")return;
d.setAttribute("data-intro","done");
try{if(!location.hash)history.replaceState(null,"","#home")}catch(e){}
}
document.addEventListener("animationend",function(e){if(e.animationName==="intro-splash-out")finish()});
document.addEventListener("click",function(e){var t=e.target;if(!(t&&t.closest&&t.closest(".site-header")))finish()});
document.addEventListener("keydown",function(e){if(e.key==="Escape"||e.key==="Enter"||e.key===" ")finish()});
addEventListener("hashchange",finish);
setTimeout(finish,9000);
})();`;

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}>) {
  const lang = await getLang(params);
  return (
    <html lang={lang} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
