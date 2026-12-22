# Prueba rápida: python prueba.py <modelo.blend> <carpeta> <ancho px> <muestras> pieza+pieza ... (cada argumento, una imagen)
import sys, os, time, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import estudio
blend, carpeta, px, mu = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
bpy.ops.wm.open_mainfile(filepath=blend)
s = estudio.render(mu); estudio.luces()
if os.environ.get('LAMA'): estudio.abrir_lama(float(os.environ['LAMA'])); estudio.encender()
cam = json.loads(os.environ.get('CAM', '{}')); asp = cam.pop('aspecto', 1.6)
estudio.camara(aspecto=asp, **cam)
s.render.resolution_x = px; s.render.resolution_y = round(px / asp)
s.render.film_transparent = False
os.makedirs(carpeta, exist_ok=True)
for a in sys.argv[5:]:
    t = time.time(); n = a.split('+')
    estudio.solo(n if n != ['todo'] else [c.name for c in s.collection.children])
    estudio.cerrar(n == ['todo'])
    s.render.filepath = os.path.join(carpeta, (n[0] if len(n) < 3 else 'varias_' + n[-1]) + os.environ.get('SUF', '') + '.png'); bpy.ops.render.render(write_still=True)
    print(a, round(time.time() - t, 1), 's', flush=True)
