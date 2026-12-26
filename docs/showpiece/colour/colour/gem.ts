/*
  The light of the page, drawn by the phone's graphics chip over the shop's own
  photographs. First the lamp: it stands where her thumb is, the metal under it
  glows, and the facets of the stones throw it back one by one, each as it
  faces. Which way that is was read from the photo, so nothing shines that is
  not there. Then the way in: the flat top of a stone is a window with her in
  it, a pearl or a polished heart opens in its own shape, and through a hoop her
  own colours come in from what she wears. A few milliseconds a frame at most;
  where the chip is not to be had the page does with plain pictures.
*/
import type { Frame, Pose } from "./film";
import type { Shape } from "./types";

export type GemFrame = {
  /** Where the photo of the piece stands, its height over its width, and how light the darkest, the middle and the lightest facets of a stone are. */
  pose: Pose;
  ar: number;
  tone: [number, number, number];
  /** Her photograph on the screen. */
  her: Frame & { ar: number };
  /** How far the facets of a stone still throw her aside, and how much of their light lies over her. */
  broken: number;
  glass: number;
  /** A stone with a clear top, a pearl or a polished face that opens, or a hoop with nothing in it. */
  kind: "window" | "opening" | "open";
  /** Her own colours, coming in through an opening of their own: its middle and its radius. */
  own: { x: number; y: number; r: number };
  /** What takes the close-up over from the page: how soft the edge of the window is, how much this canvas is all there is to see of the close-up, and how far that has gone out of focus, in dots of the photo. */
  pane?: { edge: number; veil: number; blur: number };
  /** The flat top of a stone: its eight corners on the screen, clockwise, and how many of its facets have cleared. */
  top?: { shape: Shape; clear: number };
  /** How far a pearl or a polished face has opened: about its middle, as a part of its outline; or from the line along its middle, as so much of its width that is still shut. And how wide that is on the screen. */
  open?: { x: number; y: number; k: number; shut: number; wide: number };
};
export type LampFrame = {
  pose: Pose;
  ar: number;
  /** Where the lamp stands on the screen, how far it reaches and how bright it is. */
  x: number;
  y: number;
  r: number;
  on: number;
  /** How far the word has moved down, and how much of it is still there: it stands in the way of the light. */
  word: [number, number];
};
export type Gem = {
  size: (w: number, h: number) => void;
  /** Takes her photograph in her own colours, and the outline of what opens. Answers once they can be drawn. */
  photos: (on: string, outline?: { shape: Shape; ar: number }) => Promise<boolean>;
  /** Takes what the lamp needs: the close-up itself, how it faces, where it flashes hardest, whether some of its metal is white, and whether the map knows the shape of it: 2 if all of it is gold. */
  light: (photo: string, map: string, glints: number[], pale?: boolean, round?: 1 | 2) => Promise<boolean>;
  /** The letters that stand before the piece, as they lie on the screen; or only the part of them from a line `from` on. */
  letters: (mask: HTMLCanvasElement, from?: number) => void;
  field: (hex: string) => void;
  /** The lamp's light alone. What it adds and what it takes away lies over the photo on the page. */
  shine: (f: LampFrame) => void;
  /** `over`: the lamp has been drawn in this frame and stays under it. */
  draw: (f: GemFrame, over: boolean) => void;
  ready: () => boolean;
  lit: () => boolean;
  /** Draws with fewer dots from now on, for a phone that cannot keep up. Answers false when there is nothing left to give. */
  less: () => boolean;
  end: () => void;
};

const VERT = "attribute vec2 a;uniform vec2 uS;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5)*uS;gl_Position=vec4(a,0.,1.);}";
/* A facet that throws the lamp straight back is too bright for any lens: for a moment there is a small star on it. */
const STARS = `
attribute vec4 p;
attribute float s;
uniform vec4 uAt,uPose,uLamp;
uniform vec3 uWord;
uniform vec2 uS;
uniform float uDot;
varying vec3 at;
void main(){
  vec2 o=(p.xy-uAt.zw)/uPose.zw,v=uAt.xy+vec2(uPose.x*o.x-uPose.y*o.y,uPose.y*o.x+uPose.x*o.y);
  vec2 d=(uLamp.xy-v)/uLamp.z,q=d+uLamp.xy/uLamp.z*.25,e=p.zw-d*.9;
  float c=.5+.5*cos(6.2832*(dot(p.zw,q)*2.3+(p.z+p.w)*1.7));
  c*=c;c*=c;c*=c;
  c=smoothstep(.3,1.,s>0.?c:exp(-dot(e,e)*9.))*exp(-dot(d,d)*.42)*abs(s)*uLamp.w;
  at=vec3((v-vec2(0.,uWord.x))/uS,c);
  gl_PointSize=uDot*(12.+58.*c);
  gl_Position=c>.03?vec4(v.x/uS.x*2.-1.,1.-v.y/uS.y*2.,0.,1.):vec4(2.,2.,0.,1.);
}`;
const STAR = `
precision highp float;
varying vec3 at;
uniform vec3 uWord;
uniform sampler2D uLetters;
float ray(vec2 p){p=abs(p);return exp(-p.y*34.)*pow(max(0.,1.-p.x),3.)+exp(-p.x*34.)*pow(max(0.,1.-p.y),3.)*.8;}
void main(){
  vec2 p=gl_PointCoord*2.-1.;
  float r=dot(p,p),core=exp(-r*70.)*1.2+exp(-r*9.)*.16*(1.-smoothstep(.6,1.,r));
  vec3 c=vec3(ray(p*1.1),ray(p),ray(p*.92))+core;
  gl_FragColor=vec4(c*min(1.,at.z*1.5)*(1.-uWord.y*texture2D(uLetters,at.xy).a),0.);
}`;
const LAMP = `
precision highp float;
varying vec2 v;
uniform vec4 uAt,uPose,uLamp;
uniform vec3 uWord;
uniform vec2 uView,uMapS;
uniform float uRound;
uniform sampler2D uPhoto,uMap,uLetters;

/* What a facet tilted by n throws back; q is where the lamp stands, seen from it. Every facet has moments of its own, and a cut stone splits the light a little: a clear one, with no colour of its own, the most. */
vec3 flash(vec2 n,vec2 q,float clear){
  float k=dot(n,q)*2.3+(n.x+n.y)*1.7;
  vec3 c=.5+.5*cos(6.2832*(k+vec3(-1.,0.,1.)*(.012+.02*abs(n.x)+clear*(.015+.024*abs(n.y)))));
  c*=c;c*=c;c*=c;c*=c;c=mix(c,vec3(dot(c,vec3(.3333))),.28*clear);return c*(.35+.65*c);
}
void main(){
  gl_FragColor=vec4(0.);
  /* Which point of the photo is here. */
  vec2 p=v-uAt.xy;
  p=vec2(uPose.x*p.x+uPose.y*p.y,uPose.x*p.y-uPose.y*p.x);
  vec2 f=uAt.zw+p*uPose.zw;
  if(f.x<0.||f.y<0.||f.x>1.||f.y>1.)return;
  vec4 t=texture2D(uPhoto,f);
  if(t.a<.02)return;
  vec3 c=t.rgb/t.a;
  float lum=dot(c,vec3(.299,.587,.114)),tint=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b));
  vec2 d=(uLamp.xy-v)/uLamp.z,q=d+uLamp.xy/uLamp.z*.25;
  float r2=dot(d,d),pool=exp(-r2*1.1),wide=exp(-r2*.28);
  /* Four dots of the map round this one, so the edge of a facet is smooth. */
  vec2 g=f*uMapS-.5,i=floor(g),w=g-i;
  vec3 add=vec3(0.);
  float metal=0.,stone=0.,sheen=0.,plain=1.-smoothstep(.06,.26,tint);
  for(int k=0;k<4;k++){
    vec2 o=vec2(k==1||k==3?1.:0.,k>1?1.:0.);
    vec3 m=texture2D(uMap,(i+o+.5)/uMapS).rgb;
    float a=(o.x>.5?w.x:1.-w.x)*(o.y>.5?w.y:1.-w.y);
    vec2 n=m.rg*2.-1.;
    if(m.b>.5){add+=a*flash(n,q,plain)*(m.b-.5)*2.;stone+=a;}
    else{float hot=m.b/.46;vec2 e=n-d*.9;float s=dot(e,e);metal+=a*(hot*hot*.9+exp(-s*7.)*.35*hot);sheen+=a*hot*(exp(-s*8.)*.5+exp(-s*48.)*1.15);}
  }
  /* White metal is as bright as a screen can show already: there the lamp is seen by the dark round it. */
  float grey=uWord.z*plain*(1.-stone),clear=plain*stone;
  vec3 more=(c*pool*.38*(1.-.35*clear)+c*metal*pool*(1.15-.55*lum)*mix(vec3(1.,.94,.82),vec3(.9,.95,1.),plain))*(1.-.62*grey)+add*wide*(.5+c*2.1+lum*.7)*(1.-.5*plain);
  float dark=1.-(1.-(1.-exp(-r2*(.28+.4*grey)))*(.34+.2*grey))*(1.-.13*clear);
  /* Where the map knows the shape itself, the light slides over it as over the thing in her hand, and the rest of it waits in the half-light. */
  if(uRound>.5){
    /* Pearls and enamel on a light page stay light in it. */
    dark=(1.-exp(-r2*.6))*(uRound>1.5?.44:.27);
    /* In the shade gold goes neither grey nor copper: it goes deeper, and where all of it is gold, so does what it mirrors. */
    more=c*pool*.16+sheen*exp(-r2*.24)*(c*1.15+vec3(1.,.94,.82)*.5)+c*dark*(uRound>1.5?vec3(.6,.48,.12):vec3(.29,.115,0.)*(.55+.45*smoothstep(.14,.34,tint)*step(c.b,c.r)));
  }
  /* Where the light is more than a screen can show, the colour stays what it is and only then goes white, as on film. */
  vec3 was=c*(1.-dark),end=was+more;
  float top=max(end.r,max(end.g,end.b));
  if(top>.9){end=mix(end/top*(1.-.1*exp(-(top-.9)*10.)),vec3(1.,.985,.95),1.-exp(-(top-.9)*(.62+1.5*stone*(1.-.7*plain)+.7*uRound)));more=max(end-was,0.);}
  float free=t.a*uLamp.w*(1.-uWord.y*texture2D(uLetters,(v-vec2(0.,uWord.x))/uView).a);
  gl_FragColor=vec4(more,dark)*free;
}`;
const WAY = `
precision highp float;
varying vec2 v;
uniform vec4 uAt,uPose,uFace,uHer,uOwn,uState,uGlass;
uniform vec4 uCut,uGrow;
uniform vec3 uField,uTone,uWin[8];
uniform vec2 uDots,uS,uMapN;
uniform sampler2D uOn,uFar,uSoft,uPhoto;
const vec3 Y=vec3(.299,.587,.114);

/* Beyond its edge the photograph goes on in reverse, as in a hall of mirrors. */
vec2 seen(vec2 q){vec2 u=(q-uHer.xy)/uHer.zw;u=abs(u);return 1.-abs(1.-u);}
vec3 own(vec2 q){vec4 t=texture2D(uOn,seen(q));return t.rgb+uField*(1.-t.a);}
/* How light a dot is among the dots of its stone: 0 the darkest, 1 the lightest. */
float among(vec3 c){float l=dot(c,Y);return clamp(l<uTone.y?.5*(l-uTone.x)/(uTone.y-uTone.x):.5+.5*(l-uTone.y)/(uTone.z-uTone.y),0.,1.);}

/* Her own colours, through an opening in the cut of a stone that grows from what she wears; last, how much of it is here. */
vec4 drop(){
  if(uOwn.z<=.5)return vec4(0.);
  vec2 d=v-uOwn.xy,h=abs(d)/uOwn.z;float l=length(d),i=uOwn.z*(1.-max(max(h.x,h.y/1.3),(h.x+h.y*1.1176)/2.073));
  if(i<=-1.)return vec4(0.);
  float on=1.-smoothstep(.45,1.,uOwn.z/uOwn.w),rw=min(46.,uOwn.z*.4),j=clamp(i/rw,0.,1.),b=(1.-j)*(1.-j);
  vec2 e=d/max(l,1.),q=v-e*b*rw*.9*on;
  vec3 z=vec3(own(q-e*b*2.*on).r,own(q).g,own(q+e*b*2.*on).b);
  z*=1.+on*b*(.35*dot(e,vec2(-.6,-.8))-.05);
  return vec4(clamp(z,0.,1.),clamp(i+.5,0.,1.));
}

/* The close-up as the camera has it before it: sharp, then further and further out of focus. r: in dots of the photo. */
vec4 near(vec2 f,float r){
  if(f.x<0.||f.y<0.||f.x>1.||f.y>1.)return vec4(0.);
  vec4 a=vec4(0.),b=vec4(0.);
  float m=smoothstep(1.5,4.5,r);
  for(int k=0;k<9;k++){
    float t=float(k)*2.4;
    vec2 o=f+vec2(cos(t),sin(t))*uDots*r*sqrt(float(k)/8.);
    if(m<1.)a+=texture2D(uPhoto,o);
    if(m>0.)b+=texture2D(uSoft,o);
  }
  return mix(a,b,m)/9.;
}
/* The stone: its flat top is a window with her in it. The facets seen through that top clear one after another, the lightest first; each still throws her a little aside, and lies over her as a tint, until the camera is through. */
vec4 stone(vec2 at){
  vec4 c=uGlass.w<0.?vec4(0.):near(at,uGlass.w),z=vec4(c.rgb*(1.-.3*uGlass.y)+uField*(1.-c.a),1.)*uGlass.z;
  /* How far inside its eight edges this is, its corners a little rounded. */
  float i=0.,soft=uGlass.x*.8;
  for(int k=0;k<8;k++)i+=exp(min(60.,(dot(uWin[k].xy,v)-uWin[k].z)/soft));
  i=-soft*log(max(i,1e-20));
  float edge=smoothstep(-uGlass.x,uGlass.x,i);
  if(edge<=0.)return z;
  float g=uGlass.w<0.?.5:among(c.rgb),A=edge*(uGlass.w<0.?uState.w:smoothstep(0.,.5,uState.w*1.5-(1.-g))),glass=uCut.w;
  vec3 her=own(v+(g-.5)*uCut.xy*uState.x);
  her=her*mix(1.,.36+1.1*g,glass)+c.rgb*glass*.42*smoothstep(.6,1.,g);
  her*=1.-.34*glass*(1.-smoothstep(0.,uGlass.x*4.,i));
  return z*(1.-A)+vec4(clamp(her,0.,1.),1.)*A;
}

/* Which point of the photo is here. */
vec2 photo(vec2 p){p-=uAt.xy;return uAt.zw+vec2(uPose.x*p.x+uPose.y*p.y,uPose.x*p.y-uPose.y*p.x)*uPose.zw;}
/* How far inside the opening a point of the photo is, in dots of the screen. */
float deep(vec2 at){
  vec2 q=(uGrow.xy+(at-uGrow.xy)/uGrow.z-uFace.xy)*uFace.zw,g=clamp(q*uMapN-.5,vec2(0.),uMapN-1.),i=floor(g),w=g-i;
  float s=0.;
  if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return -1e4;
  for(int k=0;k<4;k++){
    vec2 o=vec2(k==1||k==3?1.:0.,k>1?1.:0.),t=texture2D(uFar,(i+o+.5)/uMapN).rg;
    s+=(t.r*65280.+t.g*255.)/65535.*(o.x>.5?w.x:1.-w.x)*(o.y>.5?w.y:1.-w.y);
  }
  return ((s*2.-1.)*uState.w*uGrow.z-uGrow.w)/uPose.z;
}
/* A pearl, a heart, a polished panel: it opens in its own shape, clean as a cut, and she is there in full. Only at its rim she is bent a little, as in the edge of a glass, and the metal has a cut edge of its own: bright where that faces the light, dark where it does not. */
vec4 opening(){
  vec2 at=photo(v);
  vec4 z=vec4(0.);
  if(uGlass.z>0.)z=near(at,uGlass.w)*uGlass.z;
  float d=deep(at);
  if(d<-uCut.z-uGlass.x)return z;
  /* Which way is inwards, seen over a breath of the edge, so a corner has no seam. */
  float h=clamp(uCut.x*.45,1.5,14.);
  vec2 n=vec2(deep(photo(v+vec2(h,0.)))-deep(photo(v-vec2(h,0.))),deep(photo(v+vec2(0.,h)))-deep(photo(v-vec2(0.,h))));n/=max(length(n),h*1.2);
  float lit=dot(n,vec2(-.6,-.8)),A=smoothstep(-uGlass.x,uGlass.x,d),B=smoothstep(-uCut.z-uGlass.x,-uCut.z+uGlass.x,d);
  z=mix(z,vec4(1.,.985,.96,1.),B*.8*smoothstep(.05,1.,lit));float x=B*.5*smoothstep(.1,1.,-lit);z=vec4(z.rgb*(1.-x),z.a*(1.-x)+x);
  float b=1.-clamp(d/uCut.x,0.,1.);b*=b;
  vec3 her=own(v+n*b*uCut.y);
  her*=1.-b*(.2+.4*max(0.,-lit));
  return z*(1.-A)+vec4(her,1.)*A;
}

void main(){
  if(uState.z>1.5){vec4 z=drop();gl_FragColor=vec4(z.rgb*z.a,z.a);return;}
  gl_FragColor=uState.z>.5?opening():stone(photo(v));
}`;

/** Where a photo comes from when the page may show it but not read it: its data, by its address. Empty in the shop. */
export const spare: { of?: (src: string) => Promise<string> } = {};
let shut = self.origin === "null";
type Read = ImageBitmap | HTMLImageElement;
const picture = async (src: string): Promise<Read> => {
  try {
    if (shut) throw new Error("not to be read");
    const r = await fetch(src, { mode: "cors" });
    if (!r.ok) throw new Error(String(r.status));
    return await createImageBitmap(await r.blob(), { premultiplyAlpha: "premultiply" });
  } catch (e) {
    if (!spare.of) throw e;
    shut = true;
    const photo = new Image();
    photo.src = await spare.of(src);
    await photo.decode();
    return photo;
  }
};
const clampTo = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
/* How far inside an outline every point of its box lies, or outside it, in widths of the photo: two bytes a dot, so the edge drawn from it is as fine as the screen however near the camera comes. */
type Depths = { data: Uint8Array; w: number; h: number; box: [number, number, number, number]; reach: number };
const depths = (shape: Shape, ar: number): Depths => {
  const pts = shape.map(([x, y]) => [x, y * ar]);
  const [xs, ys] = [pts.map(([x]) => x), pts.map(([, y]) => y)];
  const reach = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) / 2;
  const [x0, y0, x1, y1] = [Math.min(...xs) - reach * 0.2, Math.min(...ys) - reach * 0.2, Math.max(...xs) + reach * 0.2, Math.max(...ys) + reach * 0.2];
  const step = Math.max(x1 - x0, y1 - y0) / 96;
  const [w, h] = [Math.ceil((x1 - x0) / step), Math.ceil((y1 - y0) / step)];
  const data = new Uint8Array(w * h * 4).fill(255);
  for (let j = 0, at = 0; j < h; j++)
    for (let i = 0; i < w; i++, at += 4) {
      const [x, y] = [x0 + (i + 0.5) * step, y0 + (j + 0.5) * step];
      let [least, odd] = [Infinity, false];
      for (let k = 0, p = pts.length - 1; k < pts.length; p = k++) {
        const [ax, ay] = pts[p];
        const [bx, by] = pts[k];
        const [dx, dy] = [bx - ax, by - ay];
        const t = clampTo(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy), 0, 1);
        const [ex, ey] = [x - ax - t * dx, y - ay - t * dy];
        least = Math.min(least, ex * ex + ey * ey);
        if (ay > y !== by > y && x < ax + (dx * (y - ay)) / dy) odd = !odd;
      }
      const n = Math.round(clampTo(((odd ? 1 : -1) * Math.sqrt(least)) / reach / 2 + 0.5, 0, 1) * 65535);
      [data[at], data[at + 1]] = [n >> 8, n & 255];
    }
  return { data, w, h, box: [x0, y0 / ar, x0 + w * step, (y0 + h * step) / ar], reach };
};
/* The same photo, small: what is left of it out of focus. */
const small = (b: Read) => {
  const [w, h] = [644, 322].map((n) => [n, Math.round((n * b.height) / b.width)]);
  const [one, two] = [w, h].map(([x, y]) => Object.assign(document.createElement("canvas"), { width: x, height: y }));
  one.getContext("2d")!.drawImage(b, 0, 0, one.width, one.height);
  two.getContext("2d")!.drawImage(one, 0, 0, two.width, two.height);
  return two;
};

/** Sets the light up on a canvas, or answers null where the phone cannot draw it. `lost`: it could, and now cannot any more. */
export const gemOn = (canvas: HTMLCanvasElement, lost: () => void): Gem | null => {
  if (typeof createImageBitmap !== "function") return null;
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: "low-power" });
  if (!gl || gl.isContextLost()) return null;
  let [W, H] = [0, 0];
  let hex = "#000000";
  /* The driver compiles while the page goes on; whether it could is asked for much later, when the photos are in. */
  const program = (text: string, pictures: Record<string, number>, set?: (at: (n: string) => WebGLUniformLocation | null) => void, vert = VERT) => {
    const p = gl.createProgram()!;
    for (const [type, code] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, text]] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, code);
      gl.compileShader(s);
      gl.attachShader(p, s);
    }
    ["a", "p", "s"].forEach((n, i) => gl.bindAttribLocation(p, i, n));
    gl.linkProgram(p);
    const known = new Map<string, WebGLUniformLocation | null>();
    let good: boolean | undefined;
    const at = (n: string) => {
      if (!known.has(n)) known.set(n, gl.getUniformLocation(p, n));
      return known.get(n)!;
    };
    return {
      at,
      /** Answers false if the phone's driver cannot make it out. */
      use: () => {
        if (good === undefined) {
          good = !!gl.getProgramParameter(p, gl.LINK_STATUS);
          if (good) {
            gl.useProgram(p);
            for (const n in pictures) gl.uniform1i(at(n), pictures[n]);
          }
        }
        if (!good) return false;
        gl.useProgram(p);
        gl.uniform2f(at("uS"), W, H);
        set?.(at);
        return true;
      },
    };
  };
  const [ON, FAR, SOFT, PHOTO, MAP, LETTERS] = [0, 1, 2, 3, 4, 5];
  const way = program(WAY, { uOn: ON, uFar: FAR, uSoft: SOFT, uPhoto: PHOTO }, (at) => {
    const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    gl.uniform3f(at("uField"), c[0], c[1], c[2]);
  });
  const lamp = program(LAMP, { uPhoto: PHOTO, uMap: MAP, uLetters: LETTERS });
  const star = program(STAR, { uLetters: LETTERS }, undefined, STARS);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 20, 0);
  gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 20, 16);
  gl.enableVertexAttribArray(1);
  gl.enableVertexAttribArray(2);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const textures: (WebGLTexture | null)[] = [];
  const put = (unit: number, b: TexImageSource | null, format: number = gl.RGBA, filter: number = gl.LINEAR) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    if (!textures[unit]) {
      textures[unit] = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, textures[unit]);
      for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, filter], [gl.TEXTURE_MAG_FILTER, filter]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    }
    gl.bindTexture(gl.TEXTURE_2D, textures[unit]);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    if (b) gl.texImage2D(gl.TEXTURE_2D, 0, format, format, gl.UNSIGNED_BYTE, b);
    else gl.texImage2D(gl.TEXTURE_2D, 0, format, 1, 1, 0, format, gl.UNSIGNED_BYTE, null);
  };
  const shutOne = (b: Read) => void ("close" in b && b.close());
  const dots = { map: [1, 1] };
  let far: Depths | null = null;
  let [have, bright, pale, masked] = [false, false, false, false];
  let round: 0 | 1 | 2 = 0;
  let stars = 0;
  const asked = { photos: 0, light: 0 };
  let [gone, ended] = [false, false];
  let fine = 1;
  canvas.addEventListener("webglcontextlost", () => {
    gone = true;
    have = bright = false;
    if (!ended) lost();
  });
  const size = (w: number, h: number) => {
    if (w === W && h === H) return;
    [W, H] = [w, h];
    /* No more dots than are needed for a moving picture: about 1.4 million at most. */
    const k = Math.min(devicePixelRatio || 1, 2, Math.sqrt(1.4e6 / Math.max(1, w * h))) * fine;
    canvas.width = Math.round(w * k);
    canvas.height = Math.round(h * k);
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  const nextFrame = () => new Promise<void>((go) => requestAnimationFrame(() => go()));
  const pose_ = (at: (n: string) => WebGLUniformLocation | null, pose: Pose, ar: number) => {
    const t = (pose.turn * Math.PI) / 180;
    gl.uniform4f(at("uAt"), pose.x, pose.y, pose.ax, pose.ay);
    gl.uniform4f(at("uPose"), Math.cos(t), Math.sin(t), 1 / pose.w, 1 / (pose.w * ar));
  };
  return {
    size,
    less: () => {
      if (fine < 0.5) return false;
      fine *= 0.66;
      const [w, h] = [W, H];
      W = 0;
      size(w, h);
      return true;
    },
    photos: async (on, outline) => {
      const me = ++asked.photos;
      have = false;
      try {
        const photo = await picture(on);
        if (gone || me !== asked.photos || !way.use()) return false;
        /* One thing a frame, so none of them holds up the page. */
        put(ON, photo);
        shutOne(photo);
        await nextFrame();
        if (gone || me !== asked.photos) return false;
        far = outline ? depths(outline.shape, outline.ar) : null;
        put(FAR, null, gl.RGBA, gl.NEAREST);
        if (far) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, far.w, far.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, far.data);
        for (const unit of [SOFT, PHOTO]) if (!textures[unit]) put(unit, null);
        have = true;
      } catch {
        have = false;
      }
      return have;
    },
    light: async (photo, map, glints, white = false, shaped: 0 | 1 | 2 = 0) => {
      const me = ++asked.light;
      bright = false;
      try {
        const [a, b] = await Promise.all([picture(photo), picture(map)]);
        if (gone || me !== asked.light || !lamp.use()) return false;
        put(PHOTO, a);
        await nextFrame();
        if (gone || me !== asked.light) return false;
        put(SOFT, small(a));
        put(MAP, b, gl.RGB, gl.NEAREST);
        dots.map = [b.width, b.height];
        if (!textures[LETTERS]) put(LETTERS, null, gl.ALPHA);
        [a, b].forEach(shutOne);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(glints), gl.STATIC_DRAW);
        stars = glints.length / 5;
        [pale, round] = [white, shaped];
        bright = true;
      } catch {
        bright = false;
      }
      return bright;
    },
    letters: (mask, from) => {
      if (gone) return;
      if (from !== undefined && masked) {
        gl.activeTexture(gl.TEXTURE0 + LETTERS);
        gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, from, gl.ALPHA, gl.UNSIGNED_BYTE, mask);
        return;
      }
      put(LETTERS, mask, gl.ALPHA);
      masked = true;
    },
    field: (now) => {
      hex = now;
    },
    shine: ({ pose, ar, x, y, r, on, word }) => {
      const set = ({ at }: typeof lamp) => {
        pose_(at, pose, ar);
        gl.uniform4f(at("uLamp"), x, y, r, on);
        gl.uniform3f(at("uWord"), word[0], masked ? word[1] : 0, pale ? 1 : 0);
      };
      if (!lamp.use()) return;
      set(lamp);
      gl.uniform2f(lamp.at("uView"), W, H);
      gl.uniform2f(lamp.at("uMapS"), dots.map[0], dots.map[1]);
      gl.uniform1f(lamp.at("uRound"), round);
      gl.disable(gl.BLEND);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!stars || !star.use()) return;
      set(star);
      gl.uniform1f(star.at("uDot"), canvas.width / W);
      gl.enable(gl.BLEND);
      gl.drawArrays(gl.POINTS, 0, stars);
    },
    draw: ({ pose, ar, tone, her, broken, glass, kind, own, pane, top, open }, over) => {
      if (!way.use()) return;
      const { at } = way;
      pose_(at, pose, ar);
      gl.uniform4f(at("uHer"), her.x, her.y, her.w, her.w * her.ar);
      gl.uniform4f(at("uOwn"), own.x, own.y, own.r, Math.hypot(W, H));
      gl.uniform4f(at("uState"), broken, 0, { window: 0, opening: 1, open: 2 }[kind], top?.clear ?? far?.reach ?? 1);
      gl.uniform3f(at("uTone"), tone[0], tone[1], tone[2]);
      if (pane) {
        gl.uniform4f(at("uGlass"), pane.edge, Math.min(1, pane.blur / 6), bright ? pane.veil : 0, bright ? pane.blur : -1);
        gl.uniform2f(at("uDots"), 1 / 1288, 1 / (1288 * ar));
      }
      if (top) {
        /* A facet throws her aside by a part of the window's width, the light ones one way and the dark ones the other. */
        const across = Math.min(W * 0.5, Math.abs(top.shape[2][0] - top.shape[7][0]));
        gl.uniform4f(at("uCut"), across * 0.5, across * -0.34, 0, bright ? glass : 0);
        /* Each edge by the way it faces and how far out it lies. */
        const edges = new Float32Array(24);
        top.shape.forEach(([x, y], i) => {
          const [x1, y1] = top.shape[(i + 1) % 8];
          const long = Math.hypot(x1 - x, y1 - y) || 1;
          const [nx, ny] = [(y1 - y) / long, (x - x1) / long];
          edges.set([nx, ny, nx * x + ny * y], i * 3);
        });
        gl.uniform3fv(at("uWin"), edges);
      }
      if (open && far) {
        const [x0, y0, x1, y1] = far.box;
        gl.uniform4f(at("uFace"), x0, y0, 1 / (x1 - x0), 1 / (y1 - y0));
        gl.uniform2f(at("uMapN"), far.w, far.h);
        gl.uniform4f(at("uGrow"), open.x, open.y, open.k, open.shut);
        /* Its rim is a tenth of it and bends her by eight dots at most; the cut edge of the metal is a thin line. */
        gl.uniform4f(at("uCut"), clampTo(open.wide * 0.1, 4, 44), clampTo(open.wide * 0.03, 0, 8), clampTo(open.wide * 0.012, 0.8, 5), 0);
      }
      if (over) gl.enable(gl.BLEND);
      else gl.disable(gl.BLEND);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    ready: () => have && !gone,
    lit: () => bright && !gone,
    end: () => {
      ended = true;
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
};
