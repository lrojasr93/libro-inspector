# Encargo: más fichas, preguntas y casos para "Libro del Inspector" (Chile)

App web en español de Chile para que una persona que trabaja o busca trabajo como inspector/a educacional estudie en el celular. El dueño quiere mucho más material, para que una persona que usa la app a diario casi nunca vea algo repetido. Cada tema tiene 4 etapas: et 1 Panorama (para qué existe, qué marco lo rige), et 2 Conceptos clave, et 3 Procedimientos (qué hace el/la inspector/a paso a paso, a quién deriva), et 4 Detalle y criterio (excepciones, casos límite, errores frecuentes).

## Por cada tema que te toca, entrega mods4/<id>.json con:
- "fichas": 5 nuevas. Formato { "et": 1-4, "t": "título corto", "r": "texto de máx. 300 caracteres", "s": [["clave","art. o página"]] }. Reparte entre etapas, con más en et 3 y et 4.
- "preguntas": 5 nuevas. Formato { "n": 1 o 2, "et": 1-4, "q": "...", "o": ["a","b","c","d"], "c": 0-3 (varía la posición), "e": "explicación de 1 frase", "s": [...] }. et 1 y 2 con n:1; et 4 con n:2. Prefiere preguntas de situación práctica («Un apoderado llega a...»).
- "casos": 5 nuevos. Formato exacto de ejemplo-caso.json, sin "id" ni "m": { "n": 1 o 2, "et": 3 o 4, "titulo", "intro" (situación concreta de 1 a 3 frases), "pasos": [3 pasos, cada uno { "q", "o": [3 opciones { "t", "p": 2 mejor / 1 parcial / 0 incorrecta, "f": retroalimentación de 1 frase }] }], "claves": [3 a 4 frases cortas], "s": [...] }. Varía el orden de las opciones (la de p:2 no siempre primera). Situaciones realistas y variadas de un colegio chileno (distintos niveles, horarios, actores), donde el/la inspector/a decide.
- "fuentes": solo si agregas fuentes nuevas { "clave": { "n", "org", "u" } }, con prefijo del tema.
Las excepciones de cantidad están en tu encargo.

## Reglas (obligatorias)
- TODO distinto de lo que ya existe: lee existente-<id>.md (fichas, preguntas, casos, lecturas, V/F) y no repitas la misma idea con otras palabras ni el mismo escenario de un caso. Revisa también los otros temas de tu encargo.
- Solo fuentes oficiales de Chile: BCN Ley Chile, Mineduc y sus sitios, Superintendencia de Educación, Minsal, SENDA, SENADIS, Defensoría de la Niñez, ChileAtiende, Diario Oficial, Poder Judicial, Chile Crece Contigo, SENAPRED, JUNJI, Agencia de Calidad, Dirección del Trabajo. Nada de blogs ni Wikipedia.
- Prefiere las fuentes de fuentes-existentes.md (ya verificadas). Solo afirma lo que la fuente dice; si dudas, ábrela con la herramienta para leer páginas web (leyes: https://www.leychile.cl/Consulta/obtxml?opt=7&idNorma=N). Si no puedes verificar un dato, no lo uses. Los casos pueden tener criterio práctico, pero el procedimiento que premian debe calzar con la fuente.
- Normativa vigente a diciembre de 2026 (Ley 21.809 de convivencia vigente desde 1-jul-2026, «coordinador/a de convivencia educativa»; Ley 21.827 Escuelas Protegidas, agosto 2026; Circular 482 vigente; Ley 21.719 de datos personales vigente desde 1-dic-2026).
- Respeta los límites del rol: el/la inspector/a acoge, registra, informa y deriva; no investiga delitos, no diagnostica, no hace terapia, no da medicamentos sin protocolo.
- Español de Chile, claro, frases cortas, sin em-dash (—). Usa «» para citas.
- Valida cada archivo: JSON válido, cantidades, 4 opciones y c entre 0 y 3 en preguntas, 3 pasos con 3 opciones en casos, toda clave de "s" existe, sin em-dash. No modifiques otros archivos. No instales paquetes. No escribas en /mnt/project-files.
- En tu informe final: conteos por tema, fuentes nuevas, lo que verificaste abriendo la fuente y lo que no pudiste verificar.
