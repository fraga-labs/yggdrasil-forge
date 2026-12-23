// ── INICIO: tests de idioma das etiquetas (19.1) ──
// `<SkillTree locale="en">` pintaba os nodos en galego: a prop só chegaba
// ao layout. O contrato ten dúas metades: con `locale` cambia o texto
// visible E o `aria-label`; sen ela, nada cambia para ninguén.

import { render } from '@testing-library/react'
import { type TreeDef, TreeEngine } from '@yggdrasil-forge/core'
import { describe, expect, it } from 'vitest'
import { SkillTree } from '../src/SkillTree.js'
import { SkillTreeStatic } from '../src/SkillTreeStatic.js'

const ARBORE: TreeDef = {
  id: 'idiomas',
  schemaVersion: '1.0.0',
  version: '1.0.0',
  label: 'Idiomas',
  nodes: [
    { id: 'f', type: 'small', label: { gl: 'Fariña', es: 'Harina', en: 'Flour' } },
    { id: 'so-fr', type: 'small', label: { fr: 'Levure' } },
    { id: 'texto', type: 'small', label: 'Pan' },
    { id: 'baleiro', type: 'small', label: {} },
  ],
  edges: [],
  layout: { type: 'tree' },
}

function lido(container: HTMLElement, id: string) {
  const g = container.querySelector(`[data-node-id="${id}"]`)
  return {
    visible: g?.querySelector('.yf-skill-node__label')?.textContent,
    aria: g?.getAttribute('aria-label')?.replace(/, .*$/, ''),
  }
}
const os2 = (t: string) => ({ visible: t, aria: t })
const arbore = (locale?: string) => (
  <SkillTree
    engine={ENGINE}
    onNodeClick={() => undefined}
    {...(locale !== undefined && { locale })}
  />
)
const ENGINE = new TreeEngine(ARBORE)

describe('★ SkillTree — `locale` chega ás etiquetas', () => {
  it.each([
    ['en', 'Flour'],
    ['gl', 'Fariña'],
    ['es', 'Harina'],
    ['xx', 'Flour'],
  ])('locale="%s" → %s (texto e aria-label)', (locale, agardado) => {
    const { container } = render(arbore(locale))
    expect(lido(container, 'f')).toEqual(os2(agardado))
  })

  it('sen a prop: a orde de sempre (galego primeiro)', () => {
    const { container } = render(arbore())
    expect(lido(container, 'f')).toEqual(os2('Fariña'))
  })

  it('sen o idioma nin inglés → o primeiro dispoñible, e ao final o id', () => {
    const { container } = render(arbore('en'))
    expect(lido(container, 'so-fr')).toEqual(os2('Levure'))
    expect(lido(container, 'texto')).toEqual(os2('Pan'))
    expect(lido(container, 'baleiro')).toEqual(os2('baleiro'))
  })

  it('★ cambiar `locale` en vivo repinta (o memo non queda co idioma vello)', () => {
    const { container, rerender } = render(arbore('gl'))
    rerender(arbore('en'))
    expect(lido(container, 'f')).toEqual(os2('Flour'))
  })
})

describe('SkillTreeStatic — a mesma semántica', () => {
  it('con e sen `locale`', () => {
    const en = render(<SkillTreeStatic treeDef={ARBORE} locale="en" />)
    expect(lido(en.container, 'f').visible).toBe('Flour')
    const sen = render(<SkillTreeStatic treeDef={ARBORE} />)
    expect(lido(sen.container, 'f').visible).toBe('Fariña')
  })
})
// ── FIN: tests de idioma das etiquetas ──
