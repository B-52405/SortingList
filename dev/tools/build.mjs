import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { build } from 'esbuild';
import { zipSync } from 'fflate';

const manifest = await readFile('manifest.json');
const { id, version } = JSON.parse(manifest);
const licenses = await Promise.all(['markdown', 'common', 'highlight'].map(async name =>
  '@lezer/' + name + '\n' + await readFile(`node_modules/@lezer/${name}/LICENSE`, 'utf8')));
licenses.unshift('Sorting List\n' + await readFile('LICENSE', 'utf8'));

await build({
  entryPoints: ['src/main.ts'],
  outfile: 'main.js',
  bundle: true,
  format: 'cjs',
  platform: 'browser',
  target: 'es2018',
  external: ['obsidian', '@codemirror/view'],
  footer: { js: '/*!\n' + licenses.join('\n') + '*/' },
  minify: true,
});

await mkdir(`dev/build/${id}`, { recursive: true });
await mkdir('dev/artifacts', { recursive: true });
const files = { 'main.js': await readFile('main.js'), 'manifest.json': manifest };
for (const [name, content] of Object.entries(files)) {
  await writeFile(`dev/build/${id}/${name}`, content);
}
const archive = `dev/artifacts/${id}-${version}.zip`;
await writeFile(archive, zipSync({ [id]: files }));
console.log(archive);
