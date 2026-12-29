/*
  A saved page (scripts/prerender.ts) is whole without the program: its letters,
  photographs, prices and links all stand in the HTML. On a slow phone it still
  came late, because some thirty files of program, 280 KB, were asked for in the
  same breath as the photograph she came for and shared the line with it (home
  page at 1.6 Mbit/s, 29 Dec 2026: the photograph after 3.8 s).

  So the page asks for its letters and the photographs of its first screen
  first (lib/photographsFirst.ts), and this small script for the program after them:
  - it is fetched once they are in, without being run: the browser's loading bar
    does not wait for it;
  - it runs when the page has loaded, or as soon as all of it is there, or at
    her first tap. Never before the whole page has been read: the program would
    clear a page that is still being written.
  A tap on a button before that is not lost: the button pales, and the program
  taps it for her when it takes over. (Links work by themselves.)
  It comes at once where nobody sees the saved page: on a computer, which waits
  for its own width (calm/shop/Saved.tsx), and on the home page's file standing
  in for an address without one (lib/fallbackGuard.ts).

  The pixel (index.html) fetches itself when the page has loaded and is idle, or
  at the first touch. It has always come behind the program; it still does.
*/
const LOADER = `function(w,d,src,parts){
var i,left=parts.length,fetched,begun,touched,free,asked,down,due,root,was,taken,heard,pixel=w.__fbLoad,first=d.querySelectorAll('link[rel="preload"]'),n=first.length,ahead=d.createElement("link").relList;
ahead=ahead&&ahead.supports&&ahead.supports("modulepreload");
function add(e){d.head.appendChild(e)}
function fetchAll(){
if(fetched)return;fetched=1;
if(!ahead)return run();
parts.forEach(function(href){var l=d.createElement("link");l.rel="modulepreload";l.crossOrigin="";l.href=href;l.onload=l.onerror=function(){--left||run()};add(l)})
}
function run(){
fetchAll();if(begun)return;
if(down)return void(due=1);
if(d.readyState==="loading")return d.addEventListener("DOMContentLoaded",run);
begun=1;watch();
var s=d.createElement("script");s.type="module";s.crossOrigin="";s.src=src;s.onload=s.onerror=release;add(s)
}
function release(){free=1;if(asked)pixel()}
if(pixel)w.__fbLoad=function(){if(free||touched)pixel();else asked=1};
function watch(){
root=d.getElementById("root");was=root&&root.firstElementChild;
if(!was)taken=1;else new MutationObserver(function(l,o){if(was.isConnected)return;taken=1;o.disconnect();again()}).observe(root,{childList:true})
}
function note(e){
var b=e.target&&e.target.closest&&e.target.closest("button,[role=button],summary"),r=d.getElementById("root"),x,at=[];
if(taken)return;
if(b&&r&&r.contains(b)&&!b.disabled){
for(x=b;x!==r;x=x.parentNode)at.unshift([].indexOf.call(x.parentNode.children,x));
if(heard)heard.b.style.opacity="";
heard={b:b,at:at};b.style.opacity=".5"
}
run()
}
function again(){
var h=heard;if(!h)return;
function same(y){return y&&y.tagName===h.b.tagName&&y.textContent===h.b.textContent&&y.getAttribute("aria-label")===h.b.getAttribute("aria-label")}
w.requestAnimationFrame(function(){w.requestAnimationFrame(function(){
var x=root,i=0;
for(;x&&i<h.at.length;i++)x=x.children[h.at[i]];
if(!same(x)){x=[].filter.call(root.querySelectorAll(h.b.tagName),same);x=x.length===1&&x[0]}
if(x)x.click()
})})
}
function on(e,f){w.addEventListener(e,f,{capture:true,passive:true})}
function up(){down=0;if(due)run()}
on("pointerdown",function(){touched=down=1;fetchAll()});
on("pointercancel",up);
on("pointerup",function(){setTimeout(function(){down=0;run()},350)});
on("click",function(e){touched=1;down=0;note(e)});
on("keydown",function(){touched=1;run()});
on("scroll",function(){touched=1;fetchAll()});
if(d.documentElement.hasAttribute("data-nf-fallback")||(w.matchMedia&&w.matchMedia("(min-width: 900px)").matches))return run();
function one(){--n>0||fetchAll()}
for(i=0;i<first.length;i++){
if(w.performance&&performance.getEntriesByName&&performance.getEntriesByName(first[i].href).length)n--;
else{first[i].addEventListener("load",one);first[i].addEventListener("error",one)}
}
if(n<1)fetchAll();
w.addEventListener("load",run);
setTimeout(fetchAll,2500);setTimeout(function(){down=0;run()},6000);setTimeout(release,12000)
}`.replace(/\n/g, "");

const PROGRAM = /<script\b[^>]*\btype="module"[^>]*\bsrc="([^"]+)"[^>]*><\/script>/i;

/** The page's HTML with the program behind its letters and photographs. */
export const programAfter = (html: string): string => {
  const src = html.match(PROGRAM)?.[1];
  if (!src) return html;
  const parts = [src];
  return html
    .replace(/<link\b[^>]*\brel="modulepreload"[^>]*>/gi, (tag) => {
      const href = tag.match(/\bhref="([^"]+)"/i)?.[1];
      if (!href) return tag;
      if (!parts.includes(href)) parts.push(href);
      return "";
    })
    .replace(PROGRAM, () => `<script>(${LOADER})(window,document,${JSON.stringify(src)},${JSON.stringify(parts)})</script>`)
    // Google's letters are for the pages of the former look; main.tsx switches them on once the program runs.
    .replace(/(<link\b[^>]*\bid="nf-fonts"[^>]*?)\s+onload="[^"]*"/i, "$1");
};
