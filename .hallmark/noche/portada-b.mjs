// node .hallmark/noche/portada-b.mjs : hace portada-b.html, la web entera con la otra portada, para comparar (con --poner cambia la de index.html)
import fs from 'node:fs'; const raiz = new URL('../../', import.meta.url).pathname; const h = fs.readFileSync(raiz + 'index.html', 'utf8'), b = fs.readFileSync(raiz + '.hallmark/noche/portada-b.html', 'utf8');
const i = h.indexOf('    <section class="hero'), j = h.indexOf('    <!-- LO QUE HACEMOS'); if (i < 0 || j < 0) throw new Error('no encuentro la portada en index.html'); let s = h.slice(0, i) + b + h.slice(j);
if (process.argv.includes('--poner')) fs.writeFileSync(raiz + 'index.html', s);
else fs.writeFileSync(raiz + 'portada-b.html', s.replace(/<meta name="robots"[^>]*>/, '').replace('</title>', '</title>\n  <meta name="robots" content="noindex" />'));
