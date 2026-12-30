// Verificación con reloj simulado: el año del pie (©) cambia a medianoche del 31 de diciembre
// aunque la página siga abierta (por ejemplo, en una pantalla de exhibición).
// Ejecutar desde la raíz del repo:  node tests/anio-pie.mjs
// Requiere Playwright con Chromium (paquete global «playwright» o en NODE_PATH).
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execSync } from 'node:child_process';

const require = createRequire(import.meta.url);
let playwright;
try {
  playwright = require('playwright');
} catch {
  playwright = require(join(execSync('npm root -g').toString().trim(), 'playwright'));
}

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const browser = await playwright.chromium.launch();
const page = await browser.newPage({ timezoneId: 'America/Bogota' });
const errores = [];
page.on('pageerror', (e) => errores.push(e.message));
await page.clock.install({ time: new Date('2026-12-31T23:59:30-05:00') });
await page.goto(pathToFileURL(join(raiz, 'index.html')).href);

const leer = () => page.evaluate(() => [document.getElementById('year').textContent, document.getElementById('kioskClock').textContent]);
const antes = await leer();
await page.clock.runFor(60_000);
const despues = await leer();
await browser.close();

const ok = antes[0] === '2026' && antes[1] === '23:59' && despues[0] === '2027' && despues[1] === '00:00' && errores.length === 0;
console.log(`antes: © ${antes[0]} · reloj ${antes[1]}  |  después: © ${despues[0]} · reloj ${despues[1]}  |  errores: ${errores.length}`);
console.log(ok ? 'OK' : 'FALLA');
process.exit(ok ? 0 : 1);
