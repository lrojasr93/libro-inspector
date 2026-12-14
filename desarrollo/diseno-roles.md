# Propuesta: modalidades de uso y supervisión

Estado: diseño, sin cambios todavía en la app (actualizado el 23-nov-2026).

## Tres modalidades
| Modalidad | Para quién | Qué incluye |
|---|---|---|
| **Individual** | Alguien que estudia por su cuenta | La app completa, como hoy. Su avance es privado. |
| **Tutor / familiar** | Una persona que contrata para 1 a 5 personas | Lo de Individual más un panel de supervisión para quien contrata. |
| **Institucional** | Un colegio, sostenedor, SLEP o centro de formación para su equipo de inspectoría | Lo mismo con más cupos, varios supervisores y exportación a Excel. |

Tutor e Institucional funcionan igual por dentro: los dos son una **organización** con uno o más **supervisores** (nivel 1) y sus **estudiantes** (nivel 2). Solo cambian los cupos y el nombre del plan.

## Cómo se une un estudiante
1. El supervisor comparte un enlace con código, por ejemplo `.../libro-inspector/?org=LICEO-7K2Q`.
2. La persona abre el enlace, crea su cuenta o inicia sesión, y acepta el aviso «Tu avance será visible para Liceo X».
3. Puede salir de la organización desde su perfil. Desde ese momento deja de compartir su avance.

## Panel del supervisor (nivel 1)
- **Resumen del grupo:** activos esta semana, conocimiento promedio, certificados y evaluaciones pendientes.
- **Lista de personas:** racha, última actividad, conocimiento total, avance en el Camino y certificados. Incluye un filtro de alerta: «sin actividad hace 7 días».
- **Detalle por persona:**
  - dominio en los 20 temas (Inicial, Básico, Intermedio o Avanzado)
  - exámenes y evaluaciones con su nota
  - evolución semanal
  - temas débiles
- **Vista por tema:** qué temas le cuestan más al grupo.
- **Exportar a Excel (CSV).**
- **Privacidad:** el supervisor ve resúmenes y notas, no cada respuesta de práctica (Ley 19.628).

## Evaluaciones periódicas (nuevo)
- El supervisor crea una evaluación y define:
  - nombre
  - temas (uno o varios de los 20)
  - cantidad de preguntas
  - nota mínima para aprobar (por ejemplo, 80%)
  - fechas de inicio y cierre
  - un solo intento o varios
- Puede **repetirse**: cada semana, cada mes o cada trimestre. Por ejemplo, «Control mensual de Protocolos».
- La persona ve en Inicio la tarjeta «Tienes una evaluación pendiente», con la fecha de cierre. Las preguntas salen al azar del banco de los temas elegidos, así que cada persona recibe un orden distinto.
- El supervisor ve quién la rindió, la nota, cuánto tardó, las preguntas que más fallaron y quién no la ha rendido.
- Al aprobar, la persona recibe una insignia y puntos.

## Datos en Firebase
```
planes/{orgId}                 tipo (tutor|institucional), cupos, vigencia
organizaciones/{orgId}         nombre, codigo, supervisores: [uid...]
  /miembros/{uid}              nombre, correo, unido, activo
  /progreso/{uid}              resumen que escribe la app del estudiante
  /evaluaciones/{evalId}       temas, nPreguntas, notaMin, desde, hasta, intentos, repetir
  /resultados/{evalId_uid}     nota, correctas, duracion, fallas[], fecha
usuarios/{uid}                 estado completo privado, como hoy, + orgId
codigos/{codigo}               orgId
```

## Reglas de seguridad
- Cada estudiante escribe solo su propio resumen y sus resultados, y solo si es miembro de esa organización.
- Los supervisores leen los datos de su propia organización y de ninguna otra.
- Solo los supervisores crean evaluaciones.
- Los cupos se revisan al unirse. Si la organización está llena, el enlace lo avisa.

## Cobro
- **Primera etapa (recomendada):** sin pago en línea. Luis activa cada plan desde un panel de dueño y cobra por transferencia.
- **Después:** pago en línea con un medio chileno (Flow, Mercado Pago o Webpay). Requiere que Luis cree la cuenta comercial y probablemente un pequeño servidor (Cloud Functions de Firebase, plan Blaze).

## Decisiones pendientes (con recomendación)
1. **Cobro en esta etapa:** manual, Luis activa los planes. (recomendado)
2. **Una persona en varias organizaciones:** no, en una a la vez.
3. **Individual sigue siendo gratis:** sí.
4. **Cupos:** Tutor hasta 5; Institucional según lo que se contrate.
