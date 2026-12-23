#!/usr/bin/env node
// ── INICIO: smoke-consumer ──
// Proba o que vive un usuario novo: empaqueta os paquetes, instálaos
// cun npm limpo FÓRA do monorepo xunto ao React máis recente, compila
// e executa o exemplo do README e pasa a galería pola CLI instalada.
// Require `pnpm build:packages` previo. Uso: node scripts/smoke-consumer.mjs

import { execSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const PACKAGES = ['common', 'core', 'storage', 'editor-core', 'react', 'cli']
const work = mkdtempSync(join(tmpdir(), 'ygg-smoke-'))
const failures = []

const sh = (command, cwd = work) => execSync(command, { cwd, encoding: 'utf8', stdio: 'pipe' })
function check(name, fn) {
  try {
    fn()
    console.info(`✓ ${name}`)
  } catch (error) {
    failures.push(name)
    const output = `${error.stdout ?? ''}${error.stderr ?? ''}`.trim() || String(error)
    console.error(`✗ ${name}\n${output}\n`)
  }
}

for (const name of PACKAGES) {
  sh(`pnpm pack --pack-destination "${work}"`, join(ROOT, 'packages', name))
}
const tarballs = readdirSync(work)
  .filter((file) => file.endsWith('.tgz'))
  .map((file) => `./${file}`)
  .join(' ')

writeFileSync(
  join(work, 'package.json'),
  JSON.stringify({ name: 'smoke', private: true, type: 'module' }),
)
sh(`npm install --no-audit --no-fund ${tarballs} react@19 react-dom@19 typescript@5 @types/node@22`)

const readme = readFileSync(join(ROOT, 'README.md'), 'utf8').replace(/\r\n/g, '\n')
const snippet = readme.match(/### Minimal example\n\n```typescript\n([\s\S]*?)```/)?.[1]
check('README: o exemplo mínimo existe', () => {
  if (snippet === undefined) throw new Error('non se atopou o bloque de código')
})
writeFileSync(join(work, 'readme.ts'), snippet ?? '')
check('README: compila en TypeScript strict', () =>
  sh(
    'npx tsc --strict --target es2022 --module nodenext --moduleResolution nodenext --outDir out readme.ts',
  ),
)
check('README: execútase e desbloquea', () => {
  const output = sh('node out/readme.js')
  if (!output.includes('Unlocked!')) throw new Error(`saída inesperada: ${output}`)
})
check('core: exporta o bundle /global', () =>
  sh('node -e "require.resolve(\'@yggdrasil-forge/core/global\')"'),
)
check('cli: --help', () => sh('npx ygg --help'))
check('cli: new --help', () => sh('npx ygg new --help'))
const gallery = join(ROOT, 'examples', 'gallery')
for (const file of readdirSync(gallery).filter((name) => name.endsWith('.json'))) {
  check(`cli: validate + render ${file}`, () => {
    sh(`npx ygg validate "${join(gallery, file)}"`)
    sh(`npx ygg render "${join(gallery, file)}" --out ${file}.svg`)
    if (!existsSync(join(work, `${file}.svg`))) throw new Error('non se escribiu o SVG')
  })
}
check('cli: render --locale en pinta en inglés', () => {
  // `minimal.json` e non `panadeiro.json`: ao panadeiro fáltalle o galego
  // nos nodos, así que sairía en inglés aínda que `--locale` non fixese nada.
  sh(`npx ygg render "${join(gallery, 'minimal.json')}" --out en.svg --locale en`)
  const svg = readFileSync(join(work, 'en.svg'), 'utf8')
  if (!svg.includes('>Root<') || svg.includes('>Raíz<')) {
    throw new Error('o SVG non está en inglés: agardábase «Root» e non «Raíz»')
  }
})

console.info(`\ncartafol de proba: ${work}`)
if (failures.length > 0) {
  console.error(`${failures.length} fallo(s)`)
  process.exitCode = 1
}
// ── FIN: smoke-consumer ──
