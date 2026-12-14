# Libro del Inspector

App web para estudiar el trabajo de inspector/a educacional en Chile: fichas, preguntas, casos prácticos y desafío diario. Inicio de sesión con correo y contraseña (Firebase Auth) y avance guardado en Firestore.

- `index.html`: la app completa.
- `firestore.rules`: reglas de Firestore (cada persona solo lee y escribe su propio avance).

El contenido cita fuentes oficiales chilenas (BCN Ley Chile, Mineduc, Superintendencia de Educación). Revisar ante cambios normativos.

## Carpeta `desarrollo/`
Material fuente para mantener la app (no lo usa la app publicada):
- `contenido/`: contenido por módulo en JSON (`*.json`, `etapas/`, `extra/`), `map.json` y los scripts que arman el bloque de datos de `index.html` (`build*.js`, `patch*.py`). `datos.js` es el bloque generado.
- `contenido/revisar-fuentes.md`: fuentes pendientes de revisar.
- `progresion-contenidos.md` y `diseno-roles.md`: propuestas de progresión y de modalidades de uso.
