---
'@yggdrasil-forge/react': patch
---

`<SkillTree locale="en">` pinta por fin os nodos en inglés: a prop só chegaba ao layout e as etiquetas (texto visible e `aria-label`) saían sempre en galego. Con `locale` úsase ese idioma, logo `en`, logo o primeiro dispoñible; sen a prop, nada cambia. `SkillNode` e `SkillTreeStatic` aceptan tamén `locale`.
