// Arma el bloque de datos con los 20 módulos: node build.js <index.html actual> <salida.js>
const fs = require("fs"), path = require("path");
const SP = __dirname, src = fs.readFileSync(process.argv[2], "utf8");
const a = src.indexOf("const BCN"), b = src.indexOf("</script>", a);
eval(src.slice(a, b) + ";global.D={FUENTES,FICHAS,PREGUNTAS,CASOS}");
const map = JSON.parse(fs.readFileSync(SP + "/map.json"));
const DESC = {
  ig: "Funciones del inspector/a, reglamento interno, asistencia, patios y registro.",
  conv: "Mediación, disciplina formativa, buen trato y conflictos con apoderados.",
  tea: "Características del TEA, Ley 21.545, anticipación, apoyos visuales y PAEC.",
  tutor: "Funciones y límites del tutor sombra, autonomía y coordinación.",
  crisis: "Señales tempranas, desescalada, reducción de estímulos y seguimiento.",
  tdah: "Atención, impulsividad, rutinas, refuerzo positivo y apoyos.",
  di: "Comunicación accesible, autonomía, participación y equipo de apoyo.",
  fis: "Accesibilidad, movilidad segura y comunicación inclusiva.",
  der: "Derechos de la niñez, señales de vulneración, denuncia y redes.",
  viol: "Tipos de violencia, acoso, ciberacoso e intervención inicial.",
  seg: "PISE, prevención de accidentes, simulacros y emergencias.",
  aux: "Evaluación inicial, heridas, convulsiones, atragantamiento y 131.",
  sm: "Señales de malestar, escucha activa, riesgo y derivación.",
  parv: "Desarrollo infantil, rutinas, cuidado y adaptación en párvulos.",
  asis: "Inasistencias, ausentismo crónico y revinculación.",
  adm: "Registros, informes, actas, confidencialidad y plataformas.",
  com: "Comunicación asertiva, entrevistas, reclamos y desescalada verbal.",
  lid: "Turnos, coordinación del equipo, conflictos internos e indicadores.",
  div: "Diversidad, estudiantes migrantes, interculturalidad y no discriminación.",
  etica: "Deberes, trato digno, confidencialidad y límites del rol."
};
const order = Object.entries(map).sort((x, y) => x[1].n - y[1].n);
const MODULOS = order.map(([id, m]) => ({ id, nombre: id === "tea" ? "Inclusión Educativa y TEA" : m.nombre, icon: String(m.n), desc: DESC[id] }));
const where = {}; for (const [id, m] of order) [...m.f, ...m.p, ...m.c].forEach(x => where[x] = id);
const FUENTES = { ...D.FUENTES };
const re = x => ({ ...x, m: where[x.id] });
const FICHAS = D.FICHAS.map(re), PREGUNTAS = D.PREGUNTAS.map(re), CASOS = D.CASOS.map(re), REFUERZO = [];
let nf = 80, np = 71, nc = 13, nr = 1; const errs = [];
const okSrc = (s, w) => { if (!Array.isArray(s) || !s.length) errs.push("sin fuente " + w); else s.forEach(([k]) => { if (!FUENTES[k]) errs.push("fuente desconocida " + k + " en " + w); }); };
for (const [id] of order) {
  const file = path.join(SP, "mods", id + ".json"); if (!fs.existsSync(file)) { errs.push("falta " + id); continue; }
  let j; try { j = JSON.parse(fs.readFileSync(file, "utf8")); } catch (e) { errs.push("json " + id + " " + e.message); continue; }
  for (const [k, v] of Object.entries(j.fuentes || {})) { if (FUENTES[k]) { if (FUENTES[k].u !== v.u) console.error("clave repetida, se usa la primera:", k, id, v.u); continue; } if (!v.n || !/^https?:\/\//.test(v.u || "")) errs.push("fuente mal " + k); FUENTES[k] = { n: v.n, org: v.org, u: v.u }; }
  (j.fichas || []).forEach(f => { const x = { id: "f" + nf++, m: id, t: f.t, r: f.r, s: f.s }; okSrc(x.s, x.id); FICHAS.push(x); });
  (j.preguntas || []).forEach(p => { const x = { id: "p" + np++, m: id, n: p.n === 2 ? 2 : 1, q: p.q, o: p.o, c: p.c, e: p.e, s: p.s }; if (!Array.isArray(p.o) || p.o.length !== 4 || !(p.c >= 0 && p.c < 4)) errs.push("pregunta mal " + x.id + " " + id); okSrc(x.s, x.id); PREGUNTAS.push(x); });
  (j.casos || []).forEach(c => { const x = { id: "c" + nc++, m: id, n: c.n === 2 ? 2 : 1, titulo: c.titulo, intro: c.intro, pasos: c.pasos, claves: c.claves, s: c.s }; if (!c.pasos || c.pasos.some(p => !p.o || p.o.length < 2 || !p.o.some(o => o.p === 2))) errs.push("caso mal " + x.id + " " + id); okSrc(x.s, x.id); CASOS.push(x); });
  (j.vf || []).forEach(v => { const x = { id: "r" + nr++, m: id, tipo: "vf", a: v.a, v: !!v.v, e: v.e, s: v.s }; if (typeof v.v !== "boolean") errs.push("vf mal " + x.id); okSrc(x.s, x.id); REFUERZO.push(x); });
  (j.orden || []).forEach(o => { const x = { id: "r" + nr++, m: id, tipo: "orden", t: o.t, pasos: o.pasos, e: o.e, s: o.s }; if (!Array.isArray(o.pasos) || o.pasos.length < 3 || o.pasos.length > 7) errs.push("orden mal " + x.id + " " + id); okSrc(x.s, x.id); REFUERZO.push(x); });
}
// fuentes sin uso
const used = new Set([...FICHAS, ...PREGUNTAS, ...CASOS, ...REFUERZO].flatMap(x => x.s.map(s => s[0])));
for (const k of Object.keys(FUENTES)) if (!used.has(k)) { delete FUENTES[k]; console.error("fuente sin uso eliminada:", k); }
const L = arr => "[\n" + arr.map(x => "  " + JSON.stringify(x)).join(",\n") + "\n]";
const out = `const BCN = id => "https://www.bcn.cl/leychile/navegar?idNorma=" + id;
const FUENTES = {\n${Object.entries(FUENTES).map(([k, v]) => "  " + JSON.stringify(k) + ": " + JSON.stringify(v)).join(",\n")}\n};
const MODULOS = ${L(MODULOS)};
// s: [[fuente, detalle], ...]
const FICHAS = ${L(FICHAS)};
const PREGUNTAS = ${L(PREGUNTAS)};
const CASOS = ${L(CASOS)};
const REFUERZO = ${L(REFUERZO)};

`;
fs.writeFileSync(process.argv[3], out);
console.log("errores:", errs.length); errs.forEach(e => console.log(" -", e));
for (const m of MODULOS) console.log(m.icon.padStart(2), m.id.padEnd(6), "fichas", FICHAS.filter(x => x.m === m.id).length, "preg", PREGUNTAS.filter(x => x.m === m.id).length, "(av " + PREGUNTAS.filter(x => x.m === m.id && x.n === 2).length + ")", "casos", CASOS.filter(x => x.m === m.id).length, "vf", REFUERZO.filter(x => x.m === m.id && x.tipo === "vf").length, "orden", REFUERZO.filter(x => x.m === m.id && x.tipo === "orden").length);
console.log("totales", FICHAS.length, PREGUNTAS.length, CASOS.length, REFUERZO.length, Object.keys(FUENTES).length);
