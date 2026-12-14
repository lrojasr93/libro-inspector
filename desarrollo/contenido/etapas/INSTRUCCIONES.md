# Encargo: progresión de lo macro a lo micro en la app "Libro del Inspector" (Chile)

App web en español de Chile para que una persona que busca trabajo como inspector/a educacional estudie en el celular. Hoy cada módulo tiene fichas, preguntas, casos y reforzamiento (V/F y ordenar). El dueño pidió que cada módulo enseñe de lo más general a lo más detallado, con un par de lecturas breves y más preguntas, todas diferentes.

## Las 4 etapas de cada módulo
- et 1 · Panorama: para qué existe el tema, qué ley o marco lo rige, por qué importa en el colegio, quiénes participan.
- et 2 · Conceptos clave: definiciones, actores, derechos, clasificaciones.
- et 3 · Procedimientos: qué hace el/la inspector/a paso a paso, plazos, registros, a quién deriva.
- et 4 · Detalle y criterio: excepciones, casos límite, errores frecuentes, letra chica de la norma, prohibiciones.

## Lo que debes entregar por módulo (archivo mods2/<id>.json)
1. "etapas": clasifica TODOS los ítems existentes del módulo (ver existente-<id>.md): { "f80": 2, "p71": 3, "c13": 4, "r12": 3, ... }. Cada id con 1, 2, 3 o 4. Reparte de forma razonable: debe haber fichas en las 4 etapas (al menos 2 por etapa); casos normalmente en 3 o 4.
2. "lecturas": exactamente 2.
   - Una de et 1 (Panorama) y una de et 3 (un procedimiento o protocolo explicado).
   - t = título; p = arreglo de 3 a 4 párrafos, en total 230 a 330 palabras, lenguaje claro y concreto para alguien que empieza; s = fuentes.
   - Cada lectura trae "preguntas": exactamente 4 preguntas de comprensión que se respondan con lo que dice la lectura (formato de pregunta abajo, n:1).
3. "preguntas": preguntas NUEVAS (además de las de las lecturas) con su etapa "et", para que el módulo llegue en total (existentes + nuevas, sin contar las de comprensión) a: al menos 4 de et 1, 5 de et 2, 6 de et 3 y 5 de et 4 (las de et 4 con n:2; las de et 3 pueden ser n:1 o n:2; et 1 y 2 con n:1). Usa tu clasificación de las existentes para calcular cuántas faltan.
   - TODAS distintas entre sí y respecto de las existentes: no repitas la misma idea con otras palabras. Revisa la lista existente antes de escribir.
4. "fichas": opcional, solo si falta alguna etapa para llegar a 2 fichas por etapa (máx. 4 nuevas). Formato { "t", "r", "et", "s" }, r máx. 300 caracteres.

## Reglas de contenido (obligatorias)
- Solo fuentes oficiales y confiables de Chile: BCN Ley Chile, Mineduc y sus sitios (mineduc.cl, especial.mineduc.cl, culturaeducativa.mineduc.gob.cl, parvularia.mineduc.cl, curriculumnacional.cl, ayudamineduc.cl, seremis), Superintendencia de Educación, Minsal, SENDA, SENADIS, Defensoría de la Niñez, ChileAtiende, Diario Oficial, Poder Judicial, Chile Crece Contigo, SENAPRED, JUNJI, Agencia de Calidad. Nada de blogs ni Wikipedia.
- Prefiere reutilizar las fuentes ya existentes (fuentes-existentes.md): ya fueron verificadas. Solo afirma lo que dicen; si necesitas verificar un dato, ábrelo (la herramienta de leer páginas web; para leyes https://www.leychile.cl/Consulta/obtxml?opt=7&idNorma=N). Si no puedes verificar algo, no lo incluyas.
- Si agregas una fuente nueva, ponla en "fuentes" con clave nueva (prefijo del módulo) y verifícala abriéndola.
- Normativa vigente a diciembre de 2026 (Ley 21.809 de convivencia educativa vigente desde 1-jul-2026: «coordinador/a de convivencia educativa»; Ley 21.827 Escuelas Protegidas de agosto 2026; Circular 482 vigente; Ley 21.719 de datos personales vigente desde 1-dic-2026).
- Enfoque práctico: qué hace el/la inspector/a, qué no hace y a quién deriva. Respeta los límites del rol.
- Español de Chile, claro, frases cortas, sin em-dash (—). Usa «» para citas.

## Formato de pregunta
{ "n": 1, "et": 2, "q": "...", "o": ["a","b","c","d"], "c": 0-3 (varía la posición), "e": "explicación de 1 frase", "s": [["clave", "detalle opcional"]] }

## Formato del archivo
{
  "fuentes": { "clave_nueva": { "n": "...", "org": "...", "u": "https://..." } },
  "etapas": { "f1": 1, ... },
  "lecturas": [ { "et": 1, "t": "...", "p": ["párrafo", "párrafo", "párrafo"], "s": [["clave"]], "preguntas": [ ...4 preguntas... ] }, { "et": 3, ... } ],
  "preguntas": [ ... ],
  "fichas": [ ... ]
}
Toda clave usada en "s" debe existir en tus "fuentes" o en fuentes-existentes.md. Valida con node -e 'JSON.parse(require("fs").readFileSync("ARCHIVO"))' y con un script que verifique: todos los ids existentes clasificados, 2 lecturas con 4 preguntas cada una, metas de preguntas por etapa cumplidas, 4 opciones por pregunta, sin em-dash. No modifiques otros archivos. No instales paquetes.
