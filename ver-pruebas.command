#!/bin/sh
# Doble clic: abre la página de pruebas en el navegador. Para cerrarla, cierra esta ventana.
cd "$(dirname "$0")" || exit 1
(sleep 1; open "http://localhost:4180/pruebas.html") &
exec python3 -c '
import http.server, os
class Web(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        ruta = self.path.split("?")[0].split("#")[0]
        if ruta == "/ca": ruta = self.path = "/ca/index.html"  # la portada en catalán
        if not os.path.exists("." + ruta) and os.path.exists("." + ruta + ".html"):  # /privacidad -> privacidad.html, como en Vercel
            self.path = ruta + ".html"
        super().do_GET()
    def log_message(self, *a): pass
http.server.ThreadingHTTPServer(("127.0.0.1", 4180), Web).serve_forever()
'
