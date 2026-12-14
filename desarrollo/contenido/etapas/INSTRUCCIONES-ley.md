# Encargo: nuevo tema «Marco legal del inspector» (id "ley") para la app "Libro del Inspector" (Chile)

App web en español de Chile para que una persona que busca trabajo como inspector/a educacional estudie en el celular. Ya hay 20 temas. Las leyes hoy están repartidas dentro de esos temas. El dueño pidió un tema propio que reúna las leyes y normas relevantes para un inspector/a, y que enseñe de lo general a lo detallado.

## Normas a cubrir (verifica cada una antes de incluirla)
Ley General de Educación (DFL 2 de 2009), Aula Segura (Ley 21.128), Ley SEP (Ley 20.248, subvención escolar preferencial), Inclusión Escolar (Ley 20.845), Ley TEA (Ley 21.545), Convivencia Educativa (Ley 21.809, vigente desde 1-jul-2026), Escuelas Protegidas (Ley 21.827, agosto 2026), Estatuto de los Asistentes de la Educación (Ley 21.109 y/o Ley 19.464; confirma cuál rige hoy para asistentes y qué dice de sus funciones), Ley Karin (Ley 21.643), Garantías de la Niñez (Ley 21.430), Decreto 67 de 2018 (evaluación y promoción) y las circulares de la Superintendencia de Educación (Circular 482 de reglamentos internos sigue vigente según Res. Ex. 324 de 2026). Puedes sumar otra norma muy relevante si la verificas (ej. Ley 20.529 Superintendencia/Agencia, Ley 21.719 datos personales vigente 1-dic-2026, Ley 20.536 violencia escolar si no fue reemplazada).
El foco del tema es el MAPA: qué regula cada norma, cuál aplica en cada situación, qué cambió con las leyes de 2026, cómo se ordenan (ley, decreto, circular, reglamento interno), quién fiscaliza. Evita repetir lo que ya está en los otros temas: revisa preguntas-existentes.md y fichas-existentes.md y no repitas sus ideas. Puedes tocar la misma ley, pero preguntando otra cosa.

## Las 4 etapas
- et 1 · Panorama: por qué un inspector/a debe conocer la ley, jerarquía de normas, quiénes fiscalizan.
- et 2 · Conceptos clave: qué regula cada ley, definiciones centrales, a quién protege.
- et 3 · Procedimientos: qué norma aplicar ante situaciones típicas y qué pasos exige (ej. Aula Segura, revisión de mochilas, denuncia ante Ley Karin, reclamos a la Superintendencia).
- et 4 · Detalle y criterio: plazos, excepciones, cambios recientes, errores frecuentes, letra chica.

## Lo que debes entregar: el archivo mods3/ley.json
{
  "fuentes": { "clave": { "n": "nombre", "org": "BCN · Ley Chile", "u": "https://..." } },   // solo las NUEVAS; claves nuevas con prefijo "ley_"
  "fichas": [ { "et": 1, "t": "título corto", "r": "texto máx. 300 caracteres", "s": [["clave","art. X"]] } ],   // 12: 3 por etapa
  "lecturas": [ { "et": 1, "t": "...", "p": ["párrafo", ...], "s": [["clave"]], "preguntas": [4 preguntas n:1] }, { "et": 3, ... } ],  // exactamente 2: una et 1 (mapa de las leyes) y una et 3 (qué norma aplicar y sus pasos). 3 a 4 párrafos, 230 a 330 palabras en total.
  "preguntas": [ ... ],   // al menos 4 de et 1, 5 de et 2, 7 de et 3 y 6 de et 4. et 1 y 2 con n:1, et 3 n:1 o n:2, et 4 n:2.
  "refuerzo": [ { "tipo": "vf", "et": 2, "a": "afirmación", "v": true, "e": "explicación", "s": [...] } x8, { "tipo": "orden", "et": 3, ... } x2 ],   // formato exacto en ejemplos.json (sin id ni m)
  "casos": [ ...2 casos de et 3 o 4, formato exacto de ejemplos.json (sin id ni m)... ]
}
Formato de pregunta: { "n": 1, "et": 2, "q": "...", "o": ["a","b","c","d"], "c": 0-3 (varía la posición), "e": "explicación de 1 frase", "s": [["clave", "art. X"]] }

## Reglas de contenido (obligatorias)
- Solo fuentes oficiales de Chile: BCN Ley Chile, Mineduc y sus sitios, Superintendencia de Educación, Diario Oficial, Dirección del Trabajo, ChileAtiende, Defensoría de la Niñez, Agencia de Calidad. Nada de blogs, estudios de abogados ni Wikipedia.
- Prefiere las fuentes ya existentes (fuentes-existentes.md): ya fueron verificadas. Para leer leyes usa la herramienta para leer páginas web con https://www.leychile.cl/Consulta/obtxml?opt=7&idNorma=N (el sitio bcn.cl bloquea otras vías). Solo afirma lo que la fuente dice. Si no puedes verificar un dato, no lo incluyas. Cita el artículo en "s" cuando puedas.
- Normativa vigente a diciembre de 2026.
- Enfoque práctico para el/la inspector/a: qué hace, qué no hace, a quién deriva.
- Español de Chile, claro, frases cortas, sin em-dash (—). Usa «» para citas.
- Todas las preguntas distintas entre sí y respecto de las existentes.

Valida antes de terminar: JSON válido; 12 fichas (3 por etapa, r ≤ 300); 2 lecturas con 4 preguntas; metas por etapa; 4 opciones y c entre 0 y 3; 8 vf y 2 orden; 2 casos; toda clave de "s" existe en tus fuentes o en fuentes-existentes.md; sin em-dash. No modifiques otros archivos. No instales paquetes.
En tu informe final: lista lo que verificaste abriendo la fuente y lo que no pudiste verificar.
