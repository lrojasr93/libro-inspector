// node build3.js <datos.js con etapas> <ley.json> <salida.js>
const fs = require("fs");
eval(fs.readFileSync(process.argv[2], "utf8") + ";global.D={FUENTES,MODULOS,FICHAS,PREGUNTAS,CASOS,REFUERZO,LECTURAS}");
const { FUENTES, MODULOS, FICHAS, PREGUNTAS, CASOS, REFUERZO, LECTURAS } = D;
const j = JSON.parse(fs.readFileSync(process.argv[3], "utf8")), M = "ley";
if (MODULOS.some(m => m.id === M)) throw "ya existe ley";
const nx = (a, p) => Math.max(0, ...a.map(x => +x.id.slice(p.length)).filter(n => !isNaN(n))) + 1;
let nf = nx(FICHAS, "f"), np = nx(PREGUNTAS, "p"), nl = nx(LECTURAS, "l"), nc = nx(CASOS, "c"), nr = nx(REFUERZO, "r");
const errs = [], warn = [];
const okSrc = (s, w) => { if (!Array.isArray(s) || !s.length) errs.push("sin fuente " + w); else s.forEach(([k]) => { if (!FUENTES[k]) errs.push("fuente desconocida " + k + " en " + w); }); };
const okQ = (p, w) => { if (!Array.isArray(p.o) || p.o.length !== 4 || !(p.c >= 0 && p.c < 4)) errs.push("pregunta mal " + w); if (![1, 2, 3, 4].includes(p.et)) errs.push("sin etapa " + w); };
for (const [k, v] of Object.entries(j.fuentes || {})) { if (FUENTES[k]) { warn.push("clave repetida " + k); continue; } if (!v.n || !/^https?:\/\//.test(v.u || "")) errs.push("fuente mal " + k); FUENTES[k] = { n: v.n, org: v.org, u: v.u }; }
MODULOS.push({ id: M, nombre: "Marco Legal del Inspector", icon: String(MODULOS.length + 1), desc: "Las leyes y normas que rigen el trabajo de inspectoría: qué regula cada una y cuál aplicar." });
for (const f of j.fichas) { const x = { id: "f" + nf++, m: M, t: f.t, r: f.r, s: f.s, et: f.et }; if (x.r.length > 320) warn.push("ficha larga " + x.id); okSrc(x.s, x.id); FICHAS.push(x); }
for (const l of j.lecturas) { const x = { id: "l" + nl++, m: M, et: l.et, t: l.t, p: l.p, s: l.s }; okSrc(x.s, x.id); LECTURAS.push(x);
  for (const p of l.preguntas) { const q = { id: "p" + np++, m: M, n: 1, et: l.et, l: x.id, q: p.q, o: p.o, c: p.c, e: p.e, s: p.s && p.s.length ? p.s : l.s }; okQ(q, q.id); okSrc(q.s, q.id); PREGUNTAS.push(q); } }
for (const p of j.preguntas) { const q = { id: "p" + np++, m: M, n: p.n === 2 ? 2 : 1, et: p.et, q: p.q, o: p.o, c: p.c, e: p.e, s: p.s }; okQ(q, q.id); okSrc(q.s, q.id); PREGUNTAS.push(q); }
for (const r of j.refuerzo) { const x = { id: "r" + nr++, m: M, ...r }; okSrc(x.s, x.id); if (![1,2,3,4].includes(x.et)) errs.push("sin etapa " + x.id); REFUERZO.push(x); }
for (const c of j.casos) { const x = { id: "c" + nc++, m: M, n: c.n === 2 ? 2 : (c.n || 1), ...c }; okSrc(x.s, x.id); CASOS.push(x); }
const norm = s => s.toLowerCase().normalize("NFD").replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim();
const seen = {}; for (const p of PREGUNTAS) { const k = norm(p.q); if (seen[k]) warn.push("repetida " + seen[k] + " " + p.id); seen[k] = p.id; }
const w = s => new Set(norm(s).split(" ").filter(x => x.length > 3));
const lq = PREGUNTAS.filter(p => p.m === M);
for (const a of lq) for (const b of PREGUNTAS) { if (a === b || (b.m === M && b.id < a.id)) continue; const A = w(a.q), B = w(b.q), i = [...A].filter(x => B.has(x)).length, J = i / (A.size + B.size - i); if (J >= 0.6) warn.push(`parecida ${J.toFixed(2)} ${a.id} «${a.q}» ~ ${b.id} [${b.m}] «${b.q}»`); }
if (JSON.stringify(j).includes("—")) warn.push("em-dash");
const L = arr => "[\n" + arr.map(x => "  " + JSON.stringify(x)).join(",\n") + "\n]";
fs.writeFileSync(process.argv[4], `const BCN = id => "https://www.bcn.cl/leychile/navegar?idNorma=" + id;
const FUENTES = {\n${Object.entries(FUENTES).map(([k, v]) => "  " + JSON.stringify(k) + ": " + JSON.stringify(v)).join(",\n")}\n};
const MODULOS = ${L(MODULOS)};
// s: [[fuente, detalle], ...]   et: etapa 1 Panorama, 2 Conceptos, 3 Procedimientos, 4 Detalle
const FICHAS = ${L(FICHAS)};
const PREGUNTAS = ${L(PREGUNTAS)};
const CASOS = ${L(CASOS)};
const REFUERZO = ${L(REFUERZO)};
const LECTURAS = ${L(LECTURAS)};

`);
console.log("errores", errs.length); errs.forEach(e => console.log(" -", e)); console.log("avisos", warn.length); warn.forEach(e => console.log(" ·", e));
const q = et => PREGUNTAS.filter(p => p.m === M && !p.l && p.et === et).length, f = et => FICHAS.filter(p => p.m === M && p.et === et).length;
console.log("ley fichas/et", [1,2,3,4].map(f).join("-"), "preg/et", [1,2,3,4].map(q).join("-"), "lect", LECTURAS.filter(l => l.m === M).length, "ref", REFUERZO.filter(r => r.m === M).length, "casos", CASOS.filter(c => c.m === M).length);
console.log("totales", FICHAS.length, PREGUNTAS.length, LECTURAS.length, CASOS.length, REFUERZO.length, Object.keys(FUENTES).length);
