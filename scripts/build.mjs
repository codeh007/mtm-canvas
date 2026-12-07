import { readFile } from 'node:fs/promises'
import { build } from 'esbuild'

const root = new URL('../', import.meta.url)
const manifest = JSON.parse(await readFile(new URL('package.json', root), 'utf8'))
const css = await readFile(new URL('src/client/panel.css', root), 'utf8')

await build({
  entryPoints: ['src/index.ts'],
  outfile: 'lib/index.js',
  format: 'esm',
  target: 'es2022',
  bundle: true,
  packages: 'external',
})
await build({
  entryPoints: ['src/client/index.tsx'],
  outfile: 'lib/client.js',
  format: 'cjs',
  platform: 'browser',
  target: 'es2022',
  bundle: true,
  external: ['react', 'zod'],
  banner: { js: `window.__ModuleLoader__.load({ id: ${JSON.stringify(manifest.name)}, factory: (require) => {\nvar module = { exports: {} }, exports = module.exports;` },
  footer: { js: `return module.exports; }, meta: () => ({ stylesheets: { 'panel.css': { text: () => ${JSON.stringify(css)} } } }) });` },
})
