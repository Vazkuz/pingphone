// Sirve la carpeta web/ en esta laptop, por HTTPS, para probar cambios antes de publicarlos.
// Uso (desde la carpeta PingPhone):  node local.js
// Usa el certificado de servidor/cert: el navegador avisará que no es de confianza; se acepta una vez.
const https = require('node:https');
const dgram = require('node:dgram');
const fs = require('node:fs');
const path = require('node:path');

const PUERTO = 3443;
const RAIZ = path.join(__dirname, 'web');
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png' };

https.createServer({
  key: fs.readFileSync(path.join(__dirname, 'servidor', 'cert', 'clave.pem')),
  cert: fs.readFileSync(path.join(__dirname, 'servidor', 'cert', 'cert.pem')),
}, (req, res) => {
  const ruta = decodeURIComponent(new URL(req.url, 'https://local').pathname);
  const archivo = path.join(RAIZ, ruta === '/' ? 'index.html' : ruta);
  // Nada fuera de web/.
  if (!archivo.startsWith(RAIZ + path.sep)) { res.writeHead(403).end(); return; }
  fs.readFile(archivo, (error, datos) => {
    if (error) { res.writeHead(404).end('No existe'); return; }
    res.writeHead(200, { 'Content-Type': TIPOS[path.extname(archivo)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(datos);
  });
}).listen(PUERTO, () => {
  // Dirección de esta laptop en el WiFi (conectar un UDP no manda nada; solo hace que el sistema elija la red).
  const s = dgram.createSocket('udp4');
  const decir = (ip) => {
    console.log('Ping Phone de prueba (no es la versión publicada).');
    console.log(`Abre en ESTA laptop:  https://${ip}:${PUERTO}/?dev`);
    console.log('Acepta el aviso del certificado, crea una sala y escanea el QR con el celular (también pedirá aceptar el aviso).');
  };
  s.on('error', () => { s.close(); decir('localhost'); });
  s.connect(53, '8.8.8.8', () => { const ip = s.address().address; s.close(); decir(ip && ip !== '0.0.0.0' ? ip : 'localhost'); });
});
