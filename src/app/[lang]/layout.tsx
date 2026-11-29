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
  de: {
    description: "Eine sichere, massiv parallele Rechenarchitektur, vom Silizium aufwärts entworfen.",
    og: "Computing, vom Silizium aufwärts neu gebaut.",
    locale: "de_DE",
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
 * on a fresh load of the home page ("/", "/es" or "/de") with no hash and without
 * reduced-motion. When it ends (or is skipped) the URL gets "#home", so a
 * refresh goes straight to the page. Links to the home page use "#home" for the same reason.
 *
 * The intro is a short video when the browser can play H.264 MP4, the visitor has not asked
 * to save data, and the video actually starts within a few seconds. State: "wait" (black
 * splash, video loading) -> "play" (the timeline in globals.css; data-intro-video marks the
 * video version) -> "done". Once the video can play it is held on its first frame (the face) for 1.3 s, then runs. Anything that stops the video from starting falls back to the
 * original logo animation, so that remains the default everywhere else.
 */
const introScript = `(function(){
var d=document.documentElement;
try{if(!/^\\/((es|de)\\/?)?$/.test(location.pathname)||location.hash||matchMedia("(prefers-reduced-motion: reduce)").matches)return}catch(e){return}
var useVideo=false;
try{
var c=navigator.connection;
useVideo=!!document.createElement("video").canPlayType('video/mp4; codecs="avc1.640028"')&&!(c&&c.saveData)&&!matchMedia("(prefers-reduced-data: reduce)").matches;
}catch(e){}
function video(){return document.getElementById("splash-video")}
function go(withVideo){
if(d.getAttribute("data-intro")!=="wait")return;
var v=video();
if(withVideo)d.setAttribute("data-intro-video","");
else if(v){try{v.pause();v.removeAttribute("src");v.load()}catch(e){}}
d.setAttribute("data-intro","play");
}
function finish(){
var s=d.getAttribute("data-intro");
if(s!=="play"&&s!=="wait")return;
d.setAttribute("data-intro","done");
var v=video();if(v){try{v.pause()}catch(e){}}
try{if(!location.hash)history.replaceState(null,"","#home")}catch(e){}
}
if(useVideo){
d.setAttribute("data-intro","wait");
setTimeout(function(){go(false)},6000);
document.addEventListener("DOMContentLoaded",function(){
var v=video();
if(!v){go(false);return}
var t=setTimeout(function(){go(false)},3000);
function no(){clearTimeout(t);go(false)}
v.muted=true;v.playsInline=true;
v.addEventListener("playing",function(){clearTimeout(t);v.pause();try{v.currentTime=0}catch(e){}go(true);setTimeout(function(){if(d.getAttribute("data-intro")==="play"){var q=v.play();if(q&&q.catch)q.catch(function(){})}},1300)},{once:true});
v.addEventListener("error",no);
v.src=innerWidth*(devicePixelRatio||1)>1500?"/video/elara-intro-1080.mp4":"/video/elara-intro-720.mp4";
var p=v.play();
if(p&&p.catch)p.catch(no);
});
}else d.setAttribute("data-intro","play");
document.addEventListener("animationend",function(e){if(e.animationName==="intro-splash-out")finish()});
document.addEventListener("click",function(e){var t=e.target;if(!(t&&t.closest&&t.closest(".site-header")))finish()});
document.addEventListener("keydown",function(e){if(e.key==="Escape"||e.key==="Enter"||e.key===" ")finish()});
addEventListener("hashchange",finish);
setTimeout(finish,16000);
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
