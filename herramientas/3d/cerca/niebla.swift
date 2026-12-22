// El aire del split: simulación de humo en 3D en la gráfica (Metal). Sale por toda la ranura, choca con la carcasa, la lama y la pared, y se deshace en la sala.
// Frío: sale hacia delante y cae por su peso. Calor: la lama lo manda hacia el suelo y, como pesa menos que el aire de la sala, da la vuelta y sube.
// (El simulador de humo de Blender no funciona en su versión para Python; este usa sus mismas cámaras, así que encaja con los renders.)
//   swiftc -O niebla.swift -o niebla && ./niebla <frio|calor> <celdas a lo ancho> <s de arranque> <fotogramas> <s entre fotogramas> <salida> [clave=valor ...] <cámara>:<ancho px>:<x0>,<y0>,<x1>,<y1> ...
//   cámaras: h y v (las del salón, aire.py) y g (el split grande, estudio.py). La región va en fracciones de la imagen; en g, en metros desde el centro del aparato.
// Por cada cámara escribe <salida>-<cámara>.f32: fotogramas × alto × ancho × 4 (espesor, espesor iluminado y velocidad en pantalla por el espesor, en anchos de región por segundo).
import Metal; import Foundation; import simd
let A = CommandLine.arguments, frio = A[1] == "frio", NX = Int(A[2])!, ARR = Double(A[3])!, NF = Int(A[4])!, PASO = Double(A[5])!, SAL = A[6]
var P: [String: Float] = frio ? ["vel": 0.62, "baja": 0.30, "abre": 0.16, "flota": -0.42, "lama": 42, "vida": 2.6, "vort": 0.10, "turb": 0.30, "techo": 2.20, "suelo": 0.70, "frente": 1.10, "ancho": 1.35]
                              : ["vel": 1.05, "baja": 1.90, "abre": 0.26, "flota": 1.05, "lama": 100, "vida": 2.6, "vort": 0.10, "turb": 0.30, "techo": 2.60, "suelo": 0.95, "frente": 1.10, "ancho": 1.35]
P["iter"] = 60; P["dt"] = 1.0 / 60; P["grano"] = 1; P["visc"] = 0.12; P["dif"] = 0.04; var CAM: [(String, Int, [Float])] = []
for a in A.dropFirst(7) { if let i = a.firstIndex(of: "=") { P[String(a[..<i])] = Float(a[a.index(after: i)...])! } else { let t = a.split(separator: ":"); CAM.append((String(t[0]), Int(t[1])!, t[2].split(separator: ",").map { Float($0)! })) } }
let MSL = """
#include <metal_stdlib>
using namespace metal;
struct U { float3 o; float cel; float3 n; float dt; float t, vel, baja, abre, flota, lama, vida, vort, turb, visc, grano, dif; };
struct C { float3 pos; float _a; float3 der; float tx; float3 arr; float ty; float3 fr; float paso; float4 reg; };
constexpr sampler S(coord::normalized, address::clamp_to_edge, filter::linear);
#define ALTO 1.96f
static float hh(float3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
static float nz(float3 p){ float3 i=floor(p),f=fract(p); f=f*f*f*(f*(f*6-15)+10); float a=0; for(int k=0;k<8;k++){ float3 o=float3(k&1,(k>>1)&1,(k>>2)&1); float3 w=mix(1-f,f,o); a+=w.x*w.y*w.z*hh(i+o);} return a; }
// p: x a la derecha, y hacia quien mira, z arriba (metros). ¿Hay algo macizo aquí?
static bool macizo(float3 p, constant U& u){
  if(p.y<0) return true;
  if(abs(p.x)<.425f){ if(p.y<.158f&&p.z>ALTO&&p.z<ALTO+.29f) return true; if(p.y<.211f&&p.z>ALTO+.086f&&p.z<ALTO+.29f) return true; }
  if(abs(p.x)<.392f){ float a=(54.5f-u.lama)*M_PI_F/180; float2 e=float2(cos(a),sin(a)), n=float2(e.y,-e.x), q=p.yz-float2(.1506f,ALTO+.0046f); float l=dot(q,e), g=dot(q,n); if(l>-.004f&&l<.098f&&g>-.001f&&g<max(.008f,u.cel*1.3f)) return true; }
  return false; }
static float boca(float3 p, constant U& u){ // cuánto está dentro de la ranura (0 a 1)
  float2 a=float2(.172f,ALTO+.026f), b=float2(.206f,ALTO+.070f), q=p.yz-a, d=b-a; float k=clamp(dot(q,d)/dot(d,d),0.f,1.f), r=length(q-d*k); return (1-smoothstep(max(.010f,u.cel*.6f),max(.020f,u.cel*1.3f),r))*(1-smoothstep(.27f,.378f,abs(p.x))); }
#define POS(g) (u.o+(float3(g)+.5f)*u.cel)
#define UVW(p) (((p)-u.o)/(u.cel*u.n))
kernel void advecta(texture3d<float> src[[texture(0)]], texture3d<float> vel[[texture(1)]], texture3d<float,access::write> dst[[texture(2)]], constant U& u[[buffer(0)]], uint3 g[[thread_position_in_grid]]){
  float3 p=POS(g), v=vel.read(g).xyz, m=p-v*u.dt*.5f; v=vel.sample(S,UVW(m)).xyz; dst.write(src.sample(S,UVW(p-v*u.dt)),g); }
kernel void corrige(texture3d<float> src[[texture(0)]], texture3d<float> vel[[texture(1)]], texture3d<float> hat[[texture(2)]], texture3d<float,access::write> dst[[texture(3)]], constant U& u[[buffer(0)]], uint3 g[[thread_position_in_grid]]){
  float3 p=POS(g), v=vel.read(g).xyz; float4 h=hat.read(g), b=hat.sample(S,UVW(p+v*u.dt)), r=h+.5f*(src.read(g)-b); float3 q=(p-v*u.dt-u.o)/u.cel-.5f; int3 i=int3(floor(q)), N=int3(u.n)-1; float4 lo=float4(1e9), hi=-lo;
  for(int k=0;k<8;k++){ float4 s=src.read(uint3(clamp(i+int3(k&1,(k>>1)&1,(k>>2)&1),int3(0),N))); lo=min(lo,s); hi=max(hi,s);} dst.write(clamp(r,lo,hi),g); }
// fuerzas, salida de aire, macizos y desgaste. den: x densidad
kernel void fuerzas(texture3d<float> vel[[texture(0)]], texture3d<float> den[[texture(1)]], texture3d<float,access::write> vo[[texture(2)]], texture3d<float,access::write> dn[[texture(3)]], constant U& u[[buffer(0)]], uint3 g[[thread_position_in_grid]]){
  float3 p=POS(g); if(macizo(p,u)){ vo.write(float4(0),g); dn.write(float4(0),g); return; }
  float3 v=vel.read(g).xyz; float d=den.read(g).x, dm=0; int3 N=int3(u.n)-1, i=int3(g);
  #define VV(a,b,c) vel.read(uint3(clamp(i+int3(a,b,c),int3(0),N))).xyz
  float3 dx=(VV(1,0,0)-VV(-1,0,0)), dy=(VV(0,1,0)-VV(0,-1,0)), dz=(VV(0,0,1)-VV(0,0,-1)), w=float3(dy.z-dz.y,dz.x-dx.z,dx.y-dy.x)/(2*u.cel);
  float4 me=0; for(int a=0;a<3;a++) for(int k=-1;k<=1;k+=2){ int3 o=int3(0); o[a]=k; int3 q=i+o; if(any(q<0)||any(q>N)||macizo(POS(q),u)) continue; me+=float4(vel.read(uint3(q)).xyz,1); dm+=den.read(uint3(q)).x; } if(me.w>0){ v=mix(v,me.xyz/me.w,u.visc); d=mix(d,dm/me.w,u.dif); }
  float3 rnd=float3(nz(p*7+float3(0,0,u.t*.5f)),nz(p*7+float3(9,u.t*.5f,0)),nz(p*7+float3(u.t*.5f,0,17)))-.5f; v+=u.dt*(cross(normalize(rnd+1e-4f),w)*u.vort*min(1.f,d*3)+rnd*u.turb*2.2f*min(1.f,d*3)); v.z+=u.dt*u.flota*d;
  float e=boca(p,u); if(e>0){ float n1=nz(float3(p.x*5,u.t*1.1f,3)), n2=nz(float3(p.x*4,u.t*.8f,11)), n3=nz(float3(p.x*11*u.grano,u.t*1.6f,23)), n4=nz(float3(p.x*2.2f,u.t*.55f,41)); float2 k=normalize(float2(1,-u.baja))*u.vel*(1+u.turb*2*(n1-.5f)+u.turb*(n4-.5f)); float3 q=float3(p.x/.37f*u.abre+(n2-.5f)*u.turb*.7f,k); v=mix(v,q,e); d=mix(d,mix(.55f,1.25f,smoothstep(.2f,.8f,n3*.6f+n4*.4f)),e); }
  float3 b=min(float3(g)+.5f,u.n-float3(g)-.5f); if(p.y<.5f) b.y=99; float bo=smoothstep(0.f,10.f,min(b.x,min(b.y,b.z))); d*=exp(-u.dt/u.vida)*mix(.90f,1.f,bo); d=max(0.f,d-u.dt*.012f); vo.write(float4(v,0),g); dn.write(float4(d,0,0,0),g); }
kernel void diverge(texture3d<float> vel[[texture(0)]], texture3d<float,access::write> div[[texture(1)]], constant U& u[[buffer(0)]], uint3 g[[thread_position_in_grid]]){
  int3 N=int3(u.n)-1,i=int3(g); float3 c=vel.read(g).xyz; float s=0; if(macizo(POS(g),u)){ div.write(float4(0),g); return; }
  for(int a=0;a<3;a++) for(int k=-1;k<=1;k+=2){ int3 o=int3(0); o[a]=k; int3 q=i+o; float w=(q[a]<0||q[a]>N[a])?((a==1&&k<0)?0.f:c[a]):(macizo(POS(q),u)?0.f:.5f*(c[a]+vel.read(uint3(q))[a])); s+=k*w; } div.write(float4(s/u.cel),g); }
kernel void presion(texture3d<float> pr[[texture(0)]], texture3d<float> div[[texture(1)]], texture3d<float,access::write> po[[texture(2)]], texture3d<float> mac[[texture(3)]], constant U& u[[buffer(0)]], uint3 g[[thread_position_in_grid]]){
  int3 N=int3(u.n)-1,i=int3(g); if(mac.read(g).x>.5f){ po.write(float4(0),g); return; } float s=0,n=0;
  for(int a=0;a<3;a++) for(int k=-1;k<=1;k+=2){ int3 o=int3(0); o[a]=k; int3 q=i+o; if(q[a]<0||q[a]>N[a]){ if(!(a==1&&k<0)) n+=1; continue; } if(mac.read(uint3(q)).x>.5f) continue; s+=pr.read(uint3(q)).x; n+=1; } po.write(float4((s-div.read(g).x*u.cel*u.cel)/max(n,1.f)),g); }
kernel void proyecta(texture3d<float> vel[[texture(0)]], texture3d<float> pr[[texture(1)]], texture3d<float,access::write> vo[[texture(2)]], texture3d<float> mac[[texture(3)]], constant U& u[[buffer(0)]], uint3 g[[thread_position_in_grid]]){
  int3 N=int3(u.n)-1,i=int3(g); if(mac.read(g).x>.5f){ vo.write(float4(0),g); return; } float3 v=vel.read(g).xyz; float c=pr.read(g).x;
  for(int a=0;a<3;a++){ float q[2]; for(int k=0;k<2;k++){ int3 o=int3(0); o[a]=k*2-1; int3 j=i+o; q[k]=(j[a]<0||j[a]>N[a])?((a==1&&k==0)?c:0.f):(mac.read(uint3(j)).x>.5f?c:pr.read(uint3(j)).x);} v[a]-=(q[1]-q[0])/(2*u.cel);} vo.write(float4(v,0),g); }
kernel void marca(texture3d<float,access::write> mac[[texture(0)]], constant U& u[[buffer(0)]], uint3 g[[thread_position_in_grid]]){ mac.write(float4(macizo(POS(g),u)?1:0),g); }
// Mirar: rayo por píxel, con la luz que llega desde arriba a la izquierda atravesando el propio aire
kernel void mira(texture3d<float> den[[texture(0)]], texture3d<float> vel[[texture(1)]], device float4* sal[[buffer(2)]], constant U& u[[buffer(0)]], constant C& c[[buffer(1)]], uint2 g[[thread_position_in_grid]], uint2 T[[threads_per_grid]]){
  float2 f=(float2(g)+.5f)/float2(T); f=mix(c.reg.xy,c.reg.zw,f); float3 dir=normalize(c.fr+c.der*(f.x*2-1)*c.tx-c.arr*(f.y*2-1)*c.ty), lo=u.o, hi=u.o+u.cel*u.n; float3 a=(lo-c.pos)/dir, b=(hi-c.pos)/dir, mn=min(a,b), mx=max(a,b); float t0=max(0.f,max(mn.x,max(mn.y,mn.z))), t1=min(mx.x,min(mx.y,mx.z)); float4 s=0; if(t1>t0){ float dt=c.paso; float t=t0+dt*hh(float3(g.x,g.y,7)); float3 L=normalize(float3(-.45f,.35f,.82f));
    for(int k=0;k<900&&t<t1;k++,t+=dt){ float3 p=c.pos+dir*t; if(macizo(p,u)) break; float3 q=UVW(p); float d=den.sample(S,q).x; if(d<.0015f) continue; float o=0; for(int j=1;j<=7;j++) o+=den.sample(S,UVW(p+L*.035f*float(j))).x*.035f; float3 v=vel.sample(S,q).xyz; float z=dot(p-c.pos,c.fr); float2 e=float2(dot(v,c.der)/(z*c.tx),-dot(v,c.arr)/(z*c.ty))*.5f/(c.reg.zw-c.reg.xy); s+=float4(1,exp(-o*7),e)*d*dt; } }
  sal[g.y*T.x+g.x]=s; }
"""
struct U { var o: SIMD3<Float>; var cel: Float; var n: SIMD3<Float>; var dt: Float; var t, vel, baja, abre, flota, lama, vida, vort, turb, frio, grano, b: Float }
struct UU { var o: SIMD4<Float>; var n: SIMD4<Float>; var r: (Float, Float, Float, Float, Float, Float, Float, Float, Float, Float, Float, Float) } // mismo sitio en memoria que U de Metal: float3+float
struct Cc { var pos: SIMD4<Float>; var der: SIMD4<Float>; var arr: SIMD4<Float>; var fr: SIMD4<Float>; var reg: SIMD4<Float> }
let dev = MTLCreateSystemDefaultDevice()!, cola = dev.makeCommandQueue()!; let src = MSL.replacingOccurrences(of: "float3 o; float cel; float3 n; float dt;", with: "packed_float3 o; float cel; packed_float3 n; float dt;").replacingOccurrences(of: "struct C { float3 pos; float _a; float3 der; float tx; float3 arr; float ty; float3 fr; float paso; float4 reg; };", with: "struct C { packed_float3 pos; float _a; packed_float3 der; float tx; packed_float3 arr; float ty; packed_float3 fr; float paso; float4 reg; };")
let lib = try! dev.makeLibrary(source: src, options: nil); func K(_ n: String) -> MTLComputePipelineState { try! dev.makeComputePipelineState(function: lib.makeFunction(name: n)!) }
let kA = K("advecta"), kC = K("corrige"), kF = K("fuerzas"), kD = K("diverge"), kP = K("presion"), kY = K("proyecta"), kM = K("marca"), kV = K("mira")
let cel = 2 * P["ancho"]! / Float(NX), NY = Int((P["frente"]! / cel).rounded(.up)), NZ = Int(((P["techo"]! - P["suelo"]!) / cel).rounded(.up)); print(A[1], "rejilla", NX, NY, NZ, "celda", cel)
func tex(_ f: MTLPixelFormat) -> MTLTexture { let d = MTLTextureDescriptor(); d.textureType = .type3D; d.pixelFormat = f; d.width = NX; d.height = NY; d.depth = NZ; d.usage = [.shaderRead, .shaderWrite]; d.storageMode = .private; return dev.makeTexture(descriptor: d)! }
var v0 = tex(.rgba16Float), v1 = tex(.rgba16Float), v2 = tex(.rgba16Float), d0 = tex(.r16Float), d1 = tex(.r16Float), d2 = tex(.r16Float), p0 = tex(.r32Float), p1 = tex(.r32Float), dv = tex(.r32Float), mac = tex(.r8Unorm)
var u = UU(o: SIMD4(-P["ancho"]!, 0, P["suelo"]!, cel), n: SIMD4(Float(NX), Float(NY), Float(NZ), P["dt"]!), r: (0, P["vel"]!, P["baja"]!, P["abre"]!, P["flota"]!, P["lama"]!, P["vida"]!, P["vort"]!, P["turb"]!, P["visc"]!, P["grano"]!, P["dif"]!))
func pasa(_ e: MTLComputeCommandEncoder, _ k: MTLComputePipelineState, _ t: [MTLTexture]) { e.setComputePipelineState(k); e.setTextures(t, range: 0..<t.count); e.setBytes(&u, length: MemoryLayout<UU>.stride, index: 0); let w = k.threadExecutionWidth; e.dispatchThreads(MTLSize(width: NX, height: NY, depth: NZ), threadsPerThreadgroup: MTLSize(width: w, height: 4, depth: 2)) }
func camara(_ n: String, _ W: Int, _ r: [Float]) -> (Cc, Int) {
  let rad = Float.pi / 180; var cen: SIMD3<Float>, az: Float, el: Float, dist: Float, tx: Float, asp: Float, reg = r
  switch n { case "h": cen = [0.06, 0.1, 1.56]; az = 13; el = 1; tx = 18 / 42; dist = 3.05 * 42 / 36; asp = 16 / 9
  case "v": cen = [0, 0.1, 1.53]; az = 13; el = 1; tx = 18 / 52; dist = 1.33 * 52 / 36; asp = 4 / 5
  default: cen = [0, 0.105, 0.145 + 1.96]; az = 30; el = 13; tx = tan(10 * rad); dist = 0.6 / tx; asp = 1; reg = [(r[0] / 0.6 + 1) / 2, (r[1] / 0.6 + 1) / 2, (r[2] / 0.6 + 1) / 2, (r[3] / 0.6 + 1) / 2] }
  let k = SIMD3<Float>(sin(az * rad) * cos(el * rad), cos(az * rad) * cos(el * rad), sin(el * rad)), fr = -k, der = SIMD3<Float>(cos(az * rad), -sin(az * rad), 0), arr = SIMD3<Float>(-sin(az * rad) * sin(el * rad), -cos(az * rad) * sin(el * rad), cos(el * rad)), pos = cen + k * dist
  let H = Int((Float(W) * (reg[3] - reg[1]) / (reg[2] - reg[0]) / asp).rounded()); return (Cc(pos: SIMD4(pos, 0), der: SIMD4(der, tx), arr: SIMD4(arr, tx / asp), fr: SIMD4(fr, max(0.004, cel * 0.5)), reg: SIMD4(reg[0], reg[1], reg[2], reg[3])), H) }
let V = CAM.map { (n, w, r) -> (String, Int, Int, Cc, MTLBuffer, FileHandle) in let (c, h) = camara(n, w, r), f = "\(SAL)-\(n).f32"; FileManager.default.createFile(atPath: f, contents: nil); print("cámara", n, w, h); return (n, w, h, c, dev.makeBuffer(length: w * h * 16, options: .storageModeShared)!, FileHandle(forWritingAtPath: f)!) }
do { let b = cola.makeCommandBuffer()!, e = b.makeComputeCommandEncoder()!; pasa(e, kM, [mac]); e.endEncoding(); b.commit(); b.waitUntilCompleted() }
let sub = max(1, Int((PASO / Double(P["dt"]!)).rounded(.up))), dt = PASO / Double(sub), arr = Int(ARR / dt); u.n.w = Float(dt); let t0 = Date(); var pasos = 0
func avanza(_ n: Int) { for _ in 0..<n { autoreleasepool { pasos += 1; u.r.0 = Float(Double(pasos) * dt); let b = cola.makeCommandBuffer()!, e = b.makeComputeCommandEncoder()!
  pasa(e, kA, [v0, v0, v1]); pasa(e, kC, [v0, v0, v1, v2]); pasa(e, kA, [d0, v0, d1]); pasa(e, kC, [d0, v0, d1, d2]); pasa(e, kF, [v2, d2, v1, d1]); pasa(e, kD, [v1, dv])
  for _ in 0..<Int(P["iter"]!) { pasa(e, kP, [p0, dv, p1, mac]); swap(&p0, &p1) }; pasa(e, kY, [v1, p0, v0, mac]); swap(&d0, &d1); e.endEncoding(); b.commit(); if pasos % 4 == 0 { b.waitUntilCompleted() } } } }
avanza(arr)
for _ in 0..<NF { avanza(sub); for (_, w, h, c, buf, f) in V { let b = cola.makeCommandBuffer()!, e = b.makeComputeCommandEncoder()!; var cc = c; e.setComputePipelineState(kV); e.setTextures([d0, v0], range: 0..<2); e.setBytes(&u, length: MemoryLayout<UU>.stride, index: 0); e.setBytes(&cc, length: MemoryLayout<Cc>.stride, index: 1); e.setBuffer(buf, offset: 0, index: 2); e.dispatchThreads(MTLSize(width: w, height: h, depth: 1), threadsPerThreadgroup: MTLSize(width: 16, height: 8, depth: 1)); e.endEncoding(); b.commit(); b.waitUntilCompleted(); f.write(Data(bytesNoCopy: buf.contents(), count: w * h * 16, deallocator: .none)) } }
print(A[1], "listo:", pasos, "pasos,", String(format: "%.1f s", Date().timeIntervalSince(t0)))
