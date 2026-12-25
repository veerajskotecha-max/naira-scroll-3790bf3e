/*
  Her photograph seen in the piece's own stone. The stone is the one of the
  shop's close-up, every facet drawn sharp. Its flat top is a clear window, and
  she is in it in her own colours; the two rows of facets round the window
  throw her picture aside, as glass does. A pearl or a polished heart has no
  window: it mirrors her, bent by the slope of its own light. And where the way
  in is an opening, such as a hoop, all there is to draw is the cut her own
  colours come through.
  Drawn by the phone's graphics chip, a few milliseconds a frame at most; where
  that is not to be had the page lays the same light over her photograph.
*/
import type { Frame, Pose } from "./film";
import type { Shape } from "./types";

export type GemFrame = {
  /** Where the photo of the piece stands, its height over its width, and where the stone's picture lies on it. */
  pose: Pose;
  ar: number;
  box: [number, number, number, number];
  tone: [number, number, number];
  /** Her photograph on the screen. */
  her: Frame & { ar: number };
  /** 1: every facet shows her for itself. 0: one picture. */
  broken: number;
  /** How much of the stone's own light and colour still lies over her. */
  glass: number;
  /** Where the light stands, in turns. */
  light: number;
  /** A stone with facets, a polished face, or an opening with nothing in it. */
  kind: "cut" | "skin" | "open";
  /** How steep a polished face is at most. */
  bend: number;
  show: number;
  /** Her own colours, coming in through a cut of their own: its middle and half its width. */
  own: { x: number; y: number; r: number };
  /** The window in a stone: its eight corners on the screen, clockwise, how wide the facets round it are, and how much of a glass it still is. */
  pane?: { shape: Shape; ring: number; on: number };
};
export type Gem = {
  size: (w: number, h: number) => void;
  /** Takes her photograph in her own colours, and for a stone the one in its colour and its light. Answers once they can be drawn. */
  photos: (on: string, duo?: string, face?: string) => Promise<boolean>;
  field: (hex: string) => void;
  draw: (f: GemFrame) => void;
  ready: () => boolean;
  /** Draws with fewer dots from now on, for a phone that cannot keep up. Answers false when there is nothing left to give. */
  less: () => boolean;
  end: () => void;
};

const VERT = "attribute vec2 a;uniform vec2 uS;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5)*uS;gl_Position=vec4(a,0.,1.);}";
const FRAG = `
precision highp float;
varying vec2 v;
uniform vec4 uAt,uPose,uFace,uHer,uOwn,uState;
uniform vec4 uCut;
uniform vec3 uField,uTone,uWin[8];
uniform vec2 uGlass;
uniform sampler2D uDuo,uOn,uStone;
const vec2 K=vec2(.483,.7005);

/* How far inside the outline of the step cut a place is, in points of the screen; which way the facet it lies on faces; and how far the next facet along is. */
float inset(vec2 p,vec2 r,out vec2 n,out float next){
  vec2 s=vec2(p.x<0.?-1.:1.,p.y<0.?-1.:1.),d=abs(p);
  float l=1./length(K/r);
  vec3 e=vec3(r.x-d.x,r.y-d.y,(1.-dot(d/r,K))*l);
  if(e.z<=e.x&&e.z<=e.y){n=normalize(K/r)*s;next=min(e.x,e.y)-e.z;return e.z;}
  if(e.x<e.y){n=vec2(s.x,0.);next=min(e.y,e.z)-e.x;return e.x;}
  n=vec2(0.,s.y);next=min(e.x,e.z)-e.y;return e.y;
}
/* Beyond its edge the photograph goes on in reverse, as in a hall of mirrors. */
vec2 seen(vec2 q){vec2 u=(q-uHer.xy)/uHer.zw;u=abs(u);return 1.-abs(1.-u);}
vec3 duo(vec2 q){vec4 t=texture2D(uDuo,seen(q));return t.rgb+uField*(1.-t.a);}
vec3 own(vec2 q){vec4 t=texture2D(uOn,seen(q));return t.rgb+uField*(1.-t.a);}
const vec3 Y=vec3(.299,.587,.114);
/* How light a facet is among the facets of its stone: 0 the darkest, 1 the lightest. */
float among(vec3 c){float l=dot(c,Y);return clamp(l<uTone.y?.5*(l-uTone.x)/(uTone.y-uTone.x):.5+.5*(l-uTone.y)/(uTone.z-uTone.y),0.,1.);}

/* Her own colours, through a cut of their own; last, how much of it is here. */
vec4 through(){
  if(uOwn.z<=.5)return vec4(0.);
  vec2 e;float nx,i=inset(v-uOwn.xy,uOwn.z*vec2(1.,1.3),e,nx);
  if(i<=-1.)return vec4(0.);
  float all=clamp((uOwn.z-uOwn.w*.45)/(uOwn.w*.5),0.,1.),on=1.-all*all*all,w=uState.y*5.;
  float rw=min(34.,uOwn.z*.3),j=i/rw,ring=j<.45?1.:j<1.?-.6:0.;
  vec2 s=e*ring*on*-16.,d=s*.1,q=v+s;
  vec3 z=vec3(own(q-d).r,own(q).g,own(q+d).b);
  float fl=dot(e,vec2(cos(w+ring),sin(w+ring)));
  if(j<1.)z=z*(1.+on*(fl*.34+.06))+on*vec3(1.,.97,.92)*(.05+.16*max(fl,0.));
  float edge=min(min(i,abs(j-.45)*rw),min(abs(j-1.)*rw,j<1.?nx*.72:1e5));
  z+=on*(i<2.2?.6:.26)*(1.-smoothstep(.3,1.6,edge));
  return vec4(clamp(z,0.,1.),clamp(i+.5,0.,1.));
}

/* The window: which of its edges is the nearest, how far that is, and how much further the next one. */
vec4 pane(){
  if(uGlass.x<=0.)return vec4(0.);
  float i=1e5,nx=1e5;vec2 e=vec2(0.,-1.);
  for(int k=0;k<8;k++){float d=uWin[k].z-dot(uWin[k].xy,v);if(d<i){nx=i;i=d;e=uWin[k].xy;}else if(d<nx)nx=d;}
  if(i<=-1.)return vec4(0.);
  nx-=i;
  float rw=uGlass.x,on=uGlass.y,j=i/rw,w=uState.y*5.,ring=j<.42?1.:j<1.?-.6:0.;
  vec2 s=e*ring*on*rw*-1.15,d=s*.07,q=v+s;
  vec3 z=j<1.?vec3(own(q-d).r,own(q).g,own(q+d).b):own(v);
  float fl=dot(e,vec2(cos(w+ring),sin(w+ring)));
  if(j<1.){z=mix(z,uField*1.8+.04,on*(j<.42?.5:.16));z=z*(1.+on*(fl*.42+.04))+on*vec3(1.,.97,.92)*(.03+.2*max(fl,0.));}
  else z*=1.-on*.3*(1.-smoothstep(1.,2.4,j));
  float edge=min(min(i,abs(j-.42)*rw),min(abs(j-1.)*rw,j<1.?nx*.72:1e5));
  z+=on*(i<2.2?.5:.24)*(1.-smoothstep(.3,1.6,edge));
  return vec4(clamp(z,0.,1.),clamp(i+.5,0.,1.));
}

void main(){
  if(uState.z>1.5){vec4 z=through();gl_FragColor=vec4(z.rgb*z.a,z.a);return;}
  /* Which point of the photo is here, and so which point of the stone. */
  vec2 p=v-uAt.xy;
  p=vec2(uPose.x*p.x+uPose.y*p.y,uPose.x*p.y-uPose.y*p.x);
  vec2 f=(uAt.zw+p*uPose.zw-uFace.xy)*uFace.zw;
  bool off=f.x<0.||f.y<0.||f.x>1.||f.y>1.;
  if(uState.z<.5){
    /* The stone keeps its own colours, and its lightest facets flash as the camera goes by. */
    vec4 r=off?vec4(0.):texture2D(uStone,f);
    vec3 own_=r.a>.01?r.rgb/r.a:vec3(0.);
    float g=among(own_),turn=.5+.5*sin(uState.y*9.),hi=smoothstep(.62-.12*turn,1.,g);
    own_+=vec3(1.,.98,.95)*hi*(.04+.2*turn);
    float A=r.a*uState.w;
    vec4 z=pane();
    gl_FragColor=vec4(clamp(own_,0.,1.)*A*(1.-z.a)+z.rgb*z.a,A*(1.-z.a)+z.a);
    return;
  }
  if(off){gl_FragColor=vec4(0.);return;}
  /* Under a polished face lie two more pictures: how it slopes across, and how it slopes down. */
  float glass=uCut.w;
  vec2 k=vec2(f.x,clamp(f.y/3.,.5*uCut.z,1./3.-.5*uCut.z));
  vec4 t=texture2D(uStone,k);
  if(t.a<.01){gl_FragColor=vec4(0.);return;}
  vec3 stone=t.rgb/t.a;
  float g=among(stone);

  /* A mirror bends her the way it slopes. */
  vec2 o=vec2(texture2D(uStone,k+vec2(0.,1./3.)).g,texture2D(uStone,k+vec2(0.,2./3.)).g)*2.-1.;
  vec3 c=duo(v+o*uCut.x*uState.x);

  /* She is the light in it: it keeps its own colours, its flashes and its dark, and lets go of them last. */
  float her=dot(c,Y),turn=.5+.5*sin(uState.y*9.),hi=smoothstep(.66-.1*turn,1.,g);
  vec3 lit=stone*(.5+.95*her)+(1.-stone)*hi*.12;
  c=mix(c,lit,glass);

  vec4 z=through();
  c=mix(c,z.rgb,z.a);
  float A=t.a*uState.w;
  gl_FragColor=vec4(clamp(c,0.,1.)*A,A);
}`;

/** Where a photo comes from when the page may show it but not read it: its data, by its address. Empty in the shop. */
export const spare: { of?: (src: string) => Promise<string> } = {};
let shut = self.origin === "null";
const picture = async (src: string): Promise<ImageBitmap | HTMLImageElement> => {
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
const NAMES = ["uS", "uAt", "uPose", "uFace", "uHer", "uOwn", "uState", "uCut", "uField", "uTone", "uWin", "uGlass", "uDuo", "uOn", "uStone"] as const;

/** Sets the stone up on a canvas, or answers null where the phone cannot draw it. `lost`: it could, and now cannot any more. */
export const gemOn = (canvas: HTMLCanvasElement, lost: () => void): Gem | null => {
  if (typeof createImageBitmap !== "function") return null;
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: "low-power" });
  if (!gl || gl.isContextLost()) return null;
  const shader = (type: number, text: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, text);
    gl.compileShader(s);
    return s;
  };
  /* The driver compiles while the page goes on; whether it could is asked for much later, when the photos are in. */
  const prog = gl.createProgram()!;
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG));
  gl.bindAttribLocation(prog, 0, "a");
  gl.linkProgram(prog);
  let at: Record<(typeof NAMES)[number], WebGLUniformLocation | null> | null = null;
  let [W, H] = [0, 0];
  let hex = "#000000";
  const paint = () => {
    if (!at) return;
    const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    gl.uniform3f(at.uField, c[0], c[1], c[2]);
  };
  const begin = () => {
    if (at) return true;
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    at = Object.fromEntries(NAMES.map((n) => [n, gl.getUniformLocation(prog, n)])) as NonNullable<typeof at>;
    gl.uniform1i(at.uDuo, 0);
    gl.uniform1i(at.uOn, 1);
    gl.uniform1i(at.uStone, 2);
    gl.uniform2f(at.uS, W, H);
    paint();
    return true;
  };
  const textures: (WebGLTexture | null)[] = [];
  const dots = [1, 1];
  let have = false;
  let asked = 0;
  let gone = false;
  let ended = false;
  let fine = 1;
  canvas.addEventListener("webglcontextlost", () => {
    gone = true;
    have = false;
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
    if (at) gl.uniform2f(at.uS, w, h);
  };
  const nextFrame = () => new Promise<void>((go) => requestAnimationFrame(() => go()));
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
    photos: async (on, duo, face) => {
      const me = ++asked;
      have = false;
      try {
        const all = await Promise.all([duo, on, face].map((src) => (src ? picture(src) : null)));
        if (gone || me !== asked || !begin()) return false;
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        /* One photo a frame, so none of them holds up the page. */
        for (const [unit, b] of all.entries()) {
          gl.activeTexture(gl.TEXTURE0 + unit);
          if (!textures[unit]) {
            textures[unit] = gl.createTexture();
            gl.bindTexture(gl.TEXTURE_2D, textures[unit]);
            for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
          }
          gl.bindTexture(gl.TEXTURE_2D, textures[unit]);
          if (!b) {
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
            continue;
          }
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, b);
          if (unit === 2) [dots[0], dots[1]] = [b.width, b.height];
          if ("close" in b) b.close();
          await nextFrame();
          if (gone || me !== asked) return false;
        }
        have = true;
      } catch {
        have = false;
      }
      return have;
    },
    field: (now) => {
      hex = now;
      paint();
    },
    draw: ({ pose, ar, box, tone, her, broken, glass, light, kind, bend, show, own, pane }) => {
      if (!at) return;
      const t = (pose.turn * Math.PI) / 180;
      gl.uniform4f(at.uAt, pose.x, pose.y, pose.ax, pose.ay);
      gl.uniform4f(at.uPose, Math.cos(t), Math.sin(t), 1 / pose.w, 1 / (pose.w * ar));
      gl.uniform4f(at.uFace, box[0], box[1], 1 / (box[2] - box[0]), 1 / (box[3] - box[1]));
      gl.uniform4f(at.uHer, her.x, her.y, her.w, her.w * her.ar);
      gl.uniform4f(at.uOwn, own.x, own.y, own.r, Math.hypot(W, H));
      gl.uniform4f(at.uState, broken, light, kind === "open" ? 2 : kind === "skin" ? 1 : 0, show);
      gl.uniform3f(at.uTone, tone[0], tone[1], tone[2]);
      /* A mirror throws the picture as far as it is large, but never so far that she is not to be found. */
      gl.uniform4f(at.uCut, Math.min((box[2] - box[0]) * pose.w * 0.6, W * 0.46) * -2.4 * bend, 1 / dots[0], 1 / dots[1], glass);
      gl.uniform2f(at.uGlass, pane?.ring ?? 0, pane?.on ?? 0);
      if (pane) {
        /* Each edge by the way it faces and how far out it lies. */
        const edges = new Float32Array(24);
        pane.shape.forEach(([x, y], i) => {
          const [x1, y1] = pane.shape[(i + 1) % 8];
          const long = Math.hypot(x1 - x, y1 - y) || 1;
          const [nx, ny] = [(y1 - y) / long, (x - x1) / long];
          edges.set([nx, ny, nx * x + ny * y], i * 3);
        });
        gl.uniform3fv(at.uWin, edges);
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    ready: () => have && !gone,
    end: () => {
      ended = true;
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
};
