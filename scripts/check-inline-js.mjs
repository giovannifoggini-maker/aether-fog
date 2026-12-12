import { readFileSync } from 'node:fs';
import { Script } from 'node:vm';
import { spawnSync } from 'node:child_process';

const html = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
const tags = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)];
let checked = 0;
for (let index = 0; index < tags.length; index += 1) {
  const [, attributes = '', source = ''] = tags[index];
  if (/\bsrc\s*=/i.test(attributes) || !source.trim()) continue;
  if (/\btype\s*=\s*[\"']importmap[\"']/i.test(attributes)) { JSON.parse(source); continue; }
  new Script(source, { filename: `public/index.html:inline-script-${index + 1}` });
  checked += 1;
}
if (!checked) throw new Error('Nessuno script inline da controllare.');
const viewer = readFileSync(new URL('../public/viewer3d.html', import.meta.url), 'utf8');
const moduleMatch = viewer.match(/<script\b[^>]*type=[\"']module[\"'][^>]*>([\s\S]*?)<\/script\s*>/i);
if (!moduleMatch) throw new Error('Script module del viewer 3D mancante.');
const moduleCheck = spawnSync(process.execPath, ['--check', '--input-type=module'], { input: moduleMatch[1], encoding: 'utf8' });
if (moduleCheck.status !== 0) throw new Error(`Sintassi JavaScript del viewer 3D non valida: ${moduleCheck.stderr || moduleCheck.stdout}`);
console.log(`Sintassi JavaScript inline OK (${checked} script) + modulo 3D ES module OK.`);
