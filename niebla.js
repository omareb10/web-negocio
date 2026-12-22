/* El aire que sale del split, en la casa y en Climatización. No está dibujado: es una simulación de humo en 3D (herramientas/3d/cerca/niebla.swift)
   vista con la misma cámara que cada imagen y guardada en una tira de fotogramas en gris que se repite sin salto. Aquí se le da color y transparencia,
   y con su «rumbo» se inventan los fotogramas de en medio, para que el movimiento sea lento y continuo. */
(() => {
  "use strict";
  const K = window.KARIM; if (!K) return;
  const VS = "attribute vec2 p;varying vec2 q;uniform vec4 r;void main(){q=p;gl_Position=vec4((r.xy+p*r.zw)*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);}";
  const FS = `precision highp float;varying vec2 q;uniform sampler2D a,b;uniform vec4 g;uniform vec3 i,c;uniform vec2 o,m;uniform float s,t,k,z,f;
vec2 celda(float n,vec2 u){return (vec2(mod(n,g.x),floor(n/g.x+.01))+u)/g.xy;}
float luz(float n,vec2 u){vec2 p=clamp(u,1.5/g.zw,1.-1.5/g.zw)*g.zw-.5,f=fract(p),e=1.-f,w0=e*e*e/6.,w1=(4.-6.*f*f+3.*f*f*f)/6.,w3=f*f*f/6.,w2=1.-w0-w1-w3,A=w0+w1,B=w2+w3,x=floor(p)-.5+w1/A,y=floor(p)+1.5+w3/B;x/=g.zw;y/=g.zw;
return (texture2D(a,celda(n,x)).r*A.x+texture2D(a,celda(n,vec2(y.x,x.y))).r*B.x)*A.y+(texture2D(a,celda(n,vec2(x.x,y.y))).r*A.x+texture2D(a,celda(n,y)).r*B.x)*B.y;}
vec2 rumbo(float n,vec2 u){vec2 e=celda(n,clamp(u,.03,.97))*vec2(1.,.5);return (vec2(texture2D(b,e).r,texture2D(b,e+vec2(0.,.5)).r)-.5)*2.*s;}
void main(){float v=mix(luz(i.x,q-rumbo(i.x,q)*i.z),luz(i.y,q+rumbo(i.y,q)*(1.-i.z)),i.z),d=length((q-o)*vec2(.62,1.));
v*=v*t*k*(1.-smoothstep(m.x-.34,m.x,d))*smoothstep(m.y-.34,m.y,d);float l=1.-exp(-v),h=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5;l=max(0.,l+h*z*step(.004,l))*smoothstep(0.,max(f,.01),gl_FragCoord.y);gl_FragColor=vec4(c*l,l);}`;
  // Las rachas: el aire y la cortina van con el mismo soplo
  K.racha = (t) => 1 + 0.24 * Math.sin(t * 0.62) + 0.14 * Math.sin(t * 1.37 + 1);

  /* lienzo: un canvas encima de la imagen. Devuelve null si no hay WebGL.
     carga(tira, rumbo, D): sube las dos imágenes y devuelve un «aire» para pintar(). D: { n, cols, tope, vm, paso, boca } (paso: segundos entre fotogramas; boca: la ranura, en la región)
     pinta(aire, opciones): region [x, y, ancho, alto] en fracciones del lienzo · fase en segundos · fuerza · color · llega y sale: hasta dónde ha llegado el aire y desde dónde ha dejado de salir ·
     suelo: la parte de abajo del lienzo (en fracción) en la que se deshace del todo, para que no se corte en el borde */
  K.crearNiebla = (lienzo) => {
    const gl = lienzo && lienzo.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "low-power" }); if (!gl) return null;
    const pr = gl.createProgram(); for (const [tp, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const x = gl.createShader(tp); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(pr, x); }
    gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null; gl.useProgram(pr); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); const p = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    const u = {}; "rabgicomstkzf".split("").forEach((n) => (u[n] = gl.getUniformLocation(pr, n))); gl.uniform1i(u.a, 0); gl.uniform1i(u.b, 1); gl.uniform1f(u.z, 0.012);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); let limpio = true;
    const sube = (im) => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, im); for (const [e, f] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, e, f); return x; };
    return {
      medir(w, h) { if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h; gl.viewport(0, 0, w, h); } },
      carga(tira, rumbo, D) { gl.activeTexture(gl.TEXTURE0); const f = Math.ceil(D.n / D.cols); return { a: sube(tira), b: sube(rumbo), g: [D.cols, f, tira.naturalWidth / D.cols, tira.naturalHeight / f], D }; },
      borra() { if (!limpio) { gl.clear(gl.COLOR_BUFFER_BIT); limpio = true; } },
      pinta(A, { region, fase, fuerza, color, llega = 9, sale = 0, suelo = 0 }) {
        if (fuerza <= 0 || llega <= 0) return; limpio = false; const D = A.D, x = ((fase / D.paso) % D.n + D.n) % D.n, n = Math.floor(x);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, A.b); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, A.a);
        gl.uniform4f(u.r, ...region); gl.uniform4f(u.g, ...A.g); gl.uniform3f(u.i, n, (n + 1) % D.n, x - n); gl.uniform3f(u.c, ...color); gl.uniform2f(u.o, ...D.boca); gl.uniform2f(u.m, llega, sale); gl.uniform1f(u.s, D.vm * D.paso); gl.uniform1f(u.t, D.tope); gl.uniform1f(u.k, fuerza); gl.uniform1f(u.f, suelo * lienzo.height);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      },
    };
  };
})();
