import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://elaracore.eu"),
  title: "Elara",
  description:
    "A secure, massively parallel computing architecture designed from the silicon upward.",
  openGraph: {
    title: "Elara",
    description: "Computing, rebuilt from the silicon upward.",
    siteName: "Elara",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

/*
 * Decides, before first paint, whether the home-page intro plays. It plays only
 * on a fresh load of "/" with no hash and without reduced-motion. When it ends
 * (or is skipped) the URL becomes "/#home", so a refresh goes straight to the
 * page. Links to the home page use "/#home" for the same reason.
 */
const introScript = `(function(){
var d=document.documentElement;
try{if(location.pathname!=="/"||location.hash||matchMedia("(prefers-reduced-motion: reduce)").matches)return}catch(e){return}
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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
