---
'@yggdrasil-forge/cli': patch
---

`ygg render` funciona aínda que o proxecto teña outro React 19: a dependencia era a versión exacta `19.2.7`, npm instalaba dúas copias e o render fallaba con «useContext». E cada comando ten a súa axuda: `ygg <comando> --help` (ou `-h`) amosa uso, opcións e un exemplo, con código 0.
