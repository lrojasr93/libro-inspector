// node build4.js <datos.js> <dir mods4> <salida.js>
const fs = require("fs"), path = require("path");
eval(fs.readFileSync(process.argv[2], "utf8") + ";global.D={FUENTES,MODULOS,FICHAS,PREGUNTAS,CASOS,REFUERZO,LECTURAS}");
const { FUENTES, MODULOS, FICHAS, PREGUNTAS, CASOS, REFUERZO, LECTURAS } = D;
const nx = (a, p) => Math.max(0, ...a.map(x => +x.id.slice(p.length)).filter(n => !isNaN(n))) + 1;
let nf = nx(FICHAS, "f"), np = nx(PREGUNTAS, "p"), nc = nx(CASOS, "c");
const errs = [], warn = [], add = { f: 0, p: 0, c: 0 };
const okSrc = (s, w) => { if (!Array.isArray(s) || !s.length) errs.push("sin fuente " + w); else s.forEach(([k]) => { if (!FUENTES[k]) errs.push("fuente desconocida " + k + " en " + w); }); };
const newP = [], newC = [];
for (const m of MODULOS) {
  const file = path.join(process.argv[3], m.id + ".json"); if (!fs.existsSync(file)) { errs.push("falta " + m.id); continue; }
  const j = JSON.parse(fs.readFileSync(file, "utf8"));
  for (const [k, v] of Object.entries(j.fuentes || {})) { if (FUENTES[k]) { if (FUENTES[k].u !== v.u) warn.push("clave repetida " + k); continue; } if (!v.n || !/^https?:\/\//.test(v.u || "")) errs.push("fuente mal " + k); FUENTES[k] = { n: v.n, org: v.org, u: v.u }; }
  for (const f of j.fichas || []) { const x = { id: "f" + nf++, m: m.id, t: f.t, r: f.r, s: f.s, et: f.et }; if (x.r.length > 320) warn.push("ficha larga " + x.id); if (![1,2,3,4].includes(x.et)) errs.push("et " + x.id); okSrc(x.s, x.id); FICHAS.push(x); add.f++; }
  for (const p of j.preguntas || []) { const q = { id: "p" + np++, m: m.id, n: p.n === 2 ? 2 : 1, et: p.et, q: p.q, o: p.o, c: p.c, e: p.e, s: p.s }; if (!Array.isArray(q.o) || q.o.length !== 4 || !(q.c >= 0 && q.c < 4) || ![1,2,3,4].includes(q.et)) errs.push("pregunta mal " + q.id); okSrc(q.s, q.id); PREGUNTAS.push(q); newP.push(q); add.p++; }
  for (const c of j.casos || []) { const x = { id: "c" + nc++, m: m.id, ...c, n: c.n === 2 ? 2 : 1 }; if (!x.titulo || !Array.isArray(x.pasos) || x.pasos.length < 2 || x.pasos.some(p => !p.q || p.o.length !== 3 || !p.o.some(o => o.p === 2))) errs.push("caso mal " + x.id); if (![3,4].includes(x.et)) x.et = 3; okSrc(x.s, x.id); CASOS.push(x); newC.push(x); add.c++; }
}
const norm = s => s.toLowerCase().normalize("NFD").replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim();
const W = s => new Set(norm(s).split(" ").filter(x => x.length > 3));
const sim = (a, b) => { const A = W(a), B = W(b), i = [...A].filter(x => B.has(x)).length; return i / Math.max(1, A.size + B.size - i); };
for (const q of newP) for (const o of PREGUNTAS) { if (o === q || (newP.includes(o) && o.id < q.id)) continue; const J = sim(q.q, o.q); if (J >= 0.6) warn.push(`preg parecida ${J.toFixed(2)} ${q.id}[${q.m}] «${q.q}» ~ ${o.id}[${o.m}] «${o.q}»`); }
for (const c of newC) for (const o of CASOS) { if (o === c || (newC.includes(o) && o.id < c.id)) continue; const J = sim(c.titulo + " " + c.intro, o.titulo + " " + o.intro); if (J >= 0.45) warn.push(`caso parecido ${J.toFixed(2)} ${c.id}[${c.m}] «${c.titulo}» ~ ${o.id}[${o.m}] «${o.titulo}»`); }
const nf2 = FICHAS.slice(-add.f); for (const f of nf2) for (const o of FICHAS) { if (o === f || (nf2.includes(o) && o.id < f.id)) continue; const J = sim(f.t + " " + f.r, o.t + " " + o.r); if (J >= 0.5) warn.push(`ficha parecida ${J.toFixed(2)} ${f.id}[${f.m}] «${f.t}» ~ ${o.id}[${o.m}] «${o.t}»`); }
const emd = JSON.stringify([...nf2, ...newP, ...newC]).includes("—"); if (emd) warn.push("em-dash");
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
console.log("nuevos", JSON.stringify(add), "totales fichas", FICHAS.length, "preguntas", PREGUNTAS.length, "casos", CASOS.length, "fuentes", Object.keys(FUENTES).length);
