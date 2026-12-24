// Serve o build web (`dist/`) para os E2E em http://localhost:3001.
// O build pede os arquivos em /diocese-franca-app/ (baseUrl do GitHub Pages); o `serve` só conhece a raiz e devolvia 404.
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';

const root = resolve(import.meta.dirname, '../dist');
const { baseUrl } = JSON.parse(readFileSync(resolve(import.meta.dirname, '../app.json'), 'utf8')).expo.experiments;
const port = Number(process.env.PORT) || 3001;
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.png': 'image/png', '.ico': 'image/x-icon', '.ttf': 'font/ttf',
};

if (!existsSync(join(root, 'index.html'))) {
  console.error('Build web não encontrado. Rode antes: pnpm exec expo export -p web');
  process.exit(1);
}

createServer((req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost');
  const relative = pathname.startsWith(`${baseUrl}/`) ? pathname.slice(baseUrl.length) : pathname;
  let file = join(root, decodeURIComponent(relative));
  if (file === root || file === root + sep) file = join(root, 'index.html');
  if (!file.startsWith(root + sep) || !existsSync(file) || !statSync(file).isFile()) {
    res.writeHead(404).end();
    return;
  }
  res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream' });
  createReadStream(file).pipe(res);
}).listen(port, () => console.log(`E2E: ${root} em http://localhost:${port}`));
