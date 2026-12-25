// Servidor pequeño para probar la demo en la computadora y en celulares
// conectados al mismo wifi. Se usa así:  node demo/servidor.js
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');

const PUERTO = Number(process.env.PORT) || 3000;
// Solo se entregan estos archivos, nada más de la computadora.
const ARCHIVOS = {
  '/': ['index.html', 'text/html'],
  '/index.html': ['index.html', 'text/html'],
  '/estilos.css': ['estilos.css', 'text/css'],
  '/datos.js': ['datos.js', 'text/javascript'],
  '/app.js': ['app.js', 'text/javascript'],
  '/creditos.html': ['creditos.html', 'text/html'],
  '/titulos.woff2': ['titulos.woff2', 'font/woff2'],
};

http.createServer((req, res) => {
  const ruta = req.url.split('?')[0];
  const archivo = ARCHIVOS[ruta] ||
    (/^\/fuentes\/[a-z0-9-]+\.woff2$/.test(ruta) ? [ruta.slice(1), 'font/woff2'] : null) ||
    (/^\/locales\/[a-z0-9-]+\.js$/.test(ruta) ? [ruta.slice(1), 'text/javascript'] : null) ||
    (/^\/fotos\/[a-z0-9-]+\.webp$/.test(ruta) ? [ruta.slice(1), 'image/webp'] : null) ||
    (/^\/fotos\/[a-z0-9-]+\.jpg$/.test(ruta) ? [ruta.slice(1), 'image/jpeg'] : null);
  if (!archivo) { res.writeHead(404); return res.end('No encontrado'); }
  fs.readFile(path.join(__dirname, archivo[0]), (error, contenido) => {
    if (error) { res.writeHead(error.code === 'ENOENT' ? 404 : 500); return res.end('Error al leer el archivo'); }
    res.writeHead(200, { 'Content-Type': archivo[1] + (archivo[1].startsWith('text/') ? '; charset=utf-8' : ''), 'Cache-Control': 'no-store' });
    res.end(contenido);
  });
}).listen(PUERTO, () => {
  console.log('En esta computadora:  http://localhost:' + PUERTO);
  Object.values(os.networkInterfaces()).flat()
    .filter((r) => r.family === 'IPv4' && !r.internal)
    .forEach((r) => console.log('En tu celular (mismo wifi):  http://' + r.address + ':' + PUERTO));
});
