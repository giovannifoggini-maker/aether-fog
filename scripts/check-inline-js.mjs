import { readFileSync } from 'node:fs';
import { Script } from 'node:vm';

const html = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
const tags = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)];
let checked = 0;
for (let index = 0; index < tags.length; index += 1) {
  const [, attributes = '', source = ''] = tags[index];
  if (/\bsrc\s*=/i.test(attributes) || !source.trim()) continue;
  new Script(source, { filename: `public/index.html:inline-script-${index + 1}` });
  checked += 1;
}
if (!checked) throw new Error('Nessuno script inline da controllare.');
console.log(`Sintassi JavaScript inline OK (${checked} script).`);
