import { readFile } from 'node:fs/promises';
const html = await readFile(new URL('../phone-camera.html', import.meta.url), 'utf8');
const match = html.match(/<script>([\s\S]*?)<\/script>/i);
if (!match) throw new Error('Script della pagina telefono non trovato.');
new Function(match[1]);
console.log('PHONE INLINE JS SYNTAX OK');
