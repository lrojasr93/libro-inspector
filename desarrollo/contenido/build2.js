// node build2.js <datos.js actual> <dir mods2> <salida.js>
const fs = require("fs"), path = require("path");
const src = fs.readFileSync(process.argv[2], "utf8");
eval(src + ";global.D={FUENTES,MODULOS,FICHAS,PREGUNTAS,CASOS,REFUERZO}");
const { FUENTES, MODULOS, FICHAS, PREGUNTAS, CASOS, REFUERZO } = D;
const LECTURAS = (typeof global.LECTURAS_PREV !== "undefined") ? [] : [];
const num = (a, p) => Math.max(0, ...a.map(x => +x.id.slice(p.length)).filter(n => !isNaN(n))) + 1;
let nf = num(FICHAS, "f"), np = num(PREGUNTAS, "p"), nl = 1;
const errs = [], warn = [];
const okSrc = (s, w) => { if (!Array.isArray(s) || !s.length) errs.push("sin fuente " + w); else s.forEach(([k]) => { if (!FUENTES[k]) errs.push("fuente desconocida " + k + " en " + w); }); };
const okQ = (p, w) => { if (!Array.isArray(p.o) || p.o.length !== 4 || !(p.c >= 0 && p.c < 4)) errs.push("pregunta mal " + w); if (![1, 2, 3, 4].includes(p.et)) errs.push("pregunta sin etapa " + w); };
const all = [...FICHAS, ...PREGUNTAS, ...CASOS, ...REFUERZO];
for (const m of MODULOS) {
  const file = path.join(process.argv[3], m.id + ".json");
  if (!fs.existsSync(file)) { errs.push("falta " + m.id); continue; }
  let j; try { j = JSON.parse(fs.readFileSync(file, "utf8")); } catch (e) { errs.push("json " + m.id + " " + e.message); continue; }
  for (const [k, v] of Object.entries(j.fuentes || {})) {
    if (FUENTES[k]) { if (FUENTES[k].u !== v.u) warn.push("clave repetida " + k + " en " + m.id + ", se usa la primera"); continue; }
    if (!v.n || !/^https?:\/\//.test(v.u || "")) errs.push("fuente mal " + k);
    FUENTES[k] = { n: v.n, org: v.org, u: v.u };
  }
  for (const x of all.filter(x => x.m === m.id)) {
    const et = (j.etapas || {})[x.id];
    if (![1, 2, 3, 4].includes(et)) { errs.push("sin etapa " + x.id + " (" + m.id + ")"); x.et = 2; } else x.et = et;
  }
  for (const f of j.fichas || []) { const x = { id: "f" + nf++, m: m.id, et: f.et, t: f.t, r: f.r, s: f.s }; if (x.r.length > 320) warn.push("ficha larga " + x.id); okSrc(x.s, x.id); FICHAS.push(x); }
  const lecs = j.lecturas || [];
  if (lecs.length !== 2) errs.push(m.id + " tiene " + lecs.length + " lecturas");
  for (const l of lecs) {
    const x = { id: "l" + nl++, m: m.id, et: l.et, t: l.t, p: l.p, s: l.s };
    const words = (l.p || []).join(" ").split(/\s+/).length;
    if (words < 180 || words > 420) warn.push("lectura " + x.id + " " + m.id + " tiene " + words + " palabras");
    okSrc(x.s, x.id); LECTURAS.push(x);
    if ((l.preguntas || []).length !== 4) errs.push("lectura " + x.id + " con " + (l.preguntas || []).length + " preguntas");
    for (const p of l.preguntas || []) { const q = { id: "p" + np++, m: m.id, n: 1, et: l.et, l: x.id, q: p.q, o: p.o, c: p.c, e: p.e, s: p.s && p.s.length ? p.s : l.s }; okQ(q, q.id); okSrc(q.s, q.id); PREGUNTAS.push(q); }
  }
  for (const p of j.preguntas || []) { const q = { id: "p" + np++, m: m.id, n: p.n === 2 ? 2 : 1, et: p.et, q: p.q, o: p.o, c: p.c, e: p.e, s: p.s }; okQ(q, q.id); okSrc(q.s, q.id); PREGUNTAS.push(q); }
}
// preguntas duplicadas (texto casi igual)
const norm = s => s.toLowerCase().normalize("NFD").replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim();
const seen = {}; for (const p of PREGUNTAS) { const k = norm(p.q); if (seen[k]) warn.push("pregunta repetida " + seen[k] + " " + p.id); seen[k] = p.id; }
const used = new Set([...FICHAS, ...PREGUNTAS, ...CASOS, ...REFUERZO, ...LECTURAS].flatMap(x => x.s.map(s => s[0])));
for (const k of Object.keys(FUENTES)) if (!used.has(k)) { delete FUENTES[k]; warn.push("fuente sin uso eliminada " + k); }
const emd = [...FICHAS, ...PREGUNTAS, ...LECTURAS].filter(x => JSON.stringify(x).includes("—")).length; if (emd) warn.push(emd + " ítems con em-dash");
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
console.log("errores", errs.length); errs.forEach(e => console.log(" -", e));
console.log("avisos", warn.length); warn.forEach(e => console.log(" ·", e));
for (const m of MODULOS) {
  const q = et => PREGUNTAS.filter(p => p.m === m.id && !p.l && p.et === et).length, f = et => FICHAS.filter(p => p.m === m.id && p.et === et).length;
  console.log(m.id.padEnd(6), "fichas/et", [1, 2, 3, 4].map(f).join("-"), "preg/et", [1, 2, 3, 4].map(q).join("-"), "lect", LECTURAS.filter(l => l.m === m.id).length, "compr", PREGUNTAS.filter(p => p.m === m.id && p.l).length);
}
console.log("totales fichas", FICHAS.length, "preguntas", PREGUNTAS.length, "lecturas", LECTURAS.length, "fuentes", Object.keys(FUENTES).length);
