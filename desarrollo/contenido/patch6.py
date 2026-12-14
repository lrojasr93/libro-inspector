import sys, re

CSS = """
.pstage { align-self: stretch; text-align: center; font-size: 0.78rem; font-weight: 800; color: var(--primary); background: var(--surface-2); border-radius: 99px; padding: 5px 12px; margin: 2px 0 4px; }
.reading p { font-size: 1.05rem; line-height: 1.65; margin-bottom: 12px; }
.reading p:last-of-type { margin-bottom: 0; }
.lecs { display: grid; gap: 8px; }
.lecs button { text-align: left; border: 1px solid var(--line); background: var(--surface); border-radius: 14px; padding: 12px 14px; display: grid; grid-template-columns: auto 1fr; gap: 10px; align-items: center; color: var(--ink); }
.lecs button svg { width: 22px; height: 22px; color: var(--primary); }
.lecs small { display: block; color: var(--muted); font-weight: 700; font-size: 0.75rem; text-transform: uppercase; letter-spacing: .03em; }
"""

LESSONS = r"""  const ETAPAS = ["Panorama", "Conceptos clave", "Procedimientos", "Detalle y criterio"];
  const lessonCache = {};
  function lessonsOf(m) {
    if (lessonCache[m]) return lessonCache[m];
    const out = [];
    for (let et = 1; et <= 4; et++) {
      LECTURAS.filter(x => x.m === m && x.et === et).forEach((lec, k) => out.push({ id: `${m}-e${et}-l${k}`, m, et, lec, fichas: [] }));
      const f = FICHAS.filter(x => x.m === m && x.et === et);
      for (let i = 0, k = 0; i < f.length; i += 3, k++) out.push({ id: `${m}-e${et}-${k}`, m, et, k, fichas: f.slice(i, i + 3) });
    }
    if (REFUERZO.some(r => r.m === m)) out.push({ id: m + "-r", m, et: 4, ref: true, fichas: [] });
    out.forEach((L, i) => L.i = i);
    return lessonCache[m] = out;
  }
  function lessonQs(L) {
    if (L.lec) return PREGUNTAS.filter(p => p.l === L.lec.id);
    const base = pool().filter(p => p.m === L.m && !p.l);
    let qs = base.filter(p => p.et === L.et);
    const start = (L.k || 0) * 4 % Math.max(1, qs.length);
    qs = [...qs.slice(start), ...qs.slice(0, start)].slice(0, 4);
    if (qs.length < 4) qs = qs.concat(shuffle(base.filter(p => p.et < L.et && !qs.includes(p))).slice(0, 4 - qs.length));
    if (qs.length < 4) qs = qs.concat(shuffle(base.filter(p => !qs.includes(p))).slice(0, 4 - qs.length));
    return qs;
  }
"""

LECCION = r"""  render.leccion = () => {
    if (Q.list) return runQuiz();
    const L = LS.L, pages = L ? (L.lec ? [L.lec] : L.fichas) : [];
    if (!L || LS.k >= pages.length) { LS.L = null; return go("camino"); }
    const f = pages[LS.k], last = LS.k + 1 >= pages.length;
    app.innerHTML = `
      <section class="runner-top">
        <button class="x" id="quit" aria-label="Salir de la lección">${ICON.x}</button>
        <div class="progress"><i style="width:${100 * LS.k / (pages.length + 1)}%"></i></div>
        <span class="small muted" style="font-weight:800">${LS.k + 1}/${pages.length}</span>
      </section>
      ${L.lec ? `<section class="card reading">
        <p class="eyebrow">${esc(modName(L.m))} · Etapa ${L.et} · ${ETAPAS[L.et - 1]} · Lectura</p>
        <h2 style="font-size:1.35rem">${esc(f.t)}</h2>
        ${f.p.map(x => `<p>${esc(x)}</p>`).join("")}
        ${srcHtml(f.s)}
      </section>` : `<section class="card learn">
        <p class="eyebrow">${esc(modName(L.m))} · Etapa ${L.et} · ${ETAPAS[L.et - 1]}</p>
        <h2 style="font-size:1.3rem">${esc(f.t)}</h2>
        <p class="ans">${esc(f.r)}</p>
        ${srcHtml(f.s)}
      </section>`}
      <p class="small muted">${last ? (L.lec ? "Ahora 4 preguntas sobre lo que leíste." : "Ahora 4 preguntas para ver cuánto aprendiste.") : "Lee con calma. Después vienen 4 preguntas sobre esto."}</p>
      <button class="btn primary block" id="nextL">${last ? "Ir a las preguntas" : "Entendido"}</button>`;
    $("#quit").addEventListener("click", () => { LS.L = null; go("camino"); });
    $("#nextL").addEventListener("click", () => {
      LS.k++;
      if (LS.k < pages.length) { render.leccion(); window.scrollTo(0, 0); return; }
      startQuiz(shuffle(lessonQs(L)), "leccion");
    });
  };
"""

BOOK = "ICON.book.replace('<svg', '<svg width=\"30\" height=\"30\"')"

def rep(h, old, new, cnt=1):
    n = h.count(old)
    if n != cnt: raise SystemExit(f"anchor {n}x: {old[:100]!r}")
    return h.replace(old, new)

def patch(h):
    h = rep(h, ".bar.xpbar i { background: var(--gold); }\n", ".bar.xpbar i { background: var(--gold); }\n" + CSS)
    a = h.index("  function lessonsOf(m) {"); b = h.index("  const levelLessons", a)
    h = h[:a] + LESSONS + h[b:]
    h = rep(h, '  function lessonOpen(L) { return levelOpen(levelOfMod(L.m)) && (L.i === 0 || !!S.path[L.m + "-" + (L.i - 1)]); }',
            '  function lessonOpen(L) { return levelOpen(levelOfMod(L.m)) && (L.i === 0 || !!S.path[lessonsOf(L.m)[L.i - 1].id]); }')
    h = rep(h, '  const findLesson = id => lessonsOf(id.split("-")[0]).find(L => L.id === id);', '  const findLesson = id => lessonsOf(id.split("-")[0]).find(L => L.id === id);')
    a = h.index("  render.leccion = () => {"); b = h.index("  function lessonEnd() {", a)
    h = h[:a] + LECCION + h[b:]
    h = rep(h, '  const lessonLabel = L => L.ref ? "Reforzamiento" : "Lección " + (L.i + 1);',
            '  const lessonLabel = L => L.ref ? "Reforzamiento" : L.lec ? "Lectura · " + ETAPAS[L.et - 1] : ETAPAS[L.et - 1] + " " + ((L.k || 0) + 1);')
    h = rep(h, '<p class="eyebrow">${esc(modName(L.m))} · Lección ${L.i + 1}</p>', '<p class="eyebrow">${esc(modName(L.m))} · ${lessonLabel(L)}</p>')
    # camino: subtítulos de etapa e ícono de libro para lecturas
    h = rep(h, '          ${lessonsOf(m).map(L => { const st = S.path[L.id] || 0, op = lessonOpen(L), cur = nx && nx.id === L.id, x = OFF[k++ % OFF.length]; return `\n',
            '          ${lessonsOf(m).map((L, j, all) => { const st = S.path[L.id] || 0, op = lessonOpen(L), cur = nx && nx.id === L.id, x = OFF[k++ % OFF.length], head = !L.ref && (j === 0 || all[j - 1].et !== L.et) ? `<div class="pstage">Etapa ${L.et} · ${ETAPAS[L.et - 1]}</div>` : ""; return `${head}\n')
    h = rep(h, ": op ? (L.ref ? '", ": op ? (L.lec ? " + BOOK + " : L.ref ? '")
    # números de nodo: dentro de cada etapa, no índice global
    h = rep(h, "' : L.i + 1) : '<svg", "' : (L.k || 0) + 1) : '<svg")
    h = rep(h, "<button class=\"node cur\" id=\"goPath2\" aria-label=\"Continuar lección\">${L.ref ? '", "<button class=\"node cur\" id=\"goPath2\" aria-label=\"Continuar lección\">${L.lec ? " + BOOK + " : L.ref ? '")
    h = rep(h, "' : L.i + 1}</button>", "' : (L.k || 0) + 1}</button>")
    h = rep(h, "Cada lección son 3 fichas y 4 preguntas, y cada tema cierra con un reforzamiento.",
            "Cada tema avanza de lo general a lo detallado en 4 etapas: Panorama, Conceptos clave, Procedimientos y Detalle. Hay lecturas breves y lecciones de 3 fichas, siempre con 4 preguntas, y el tema cierra con un reforzamiento.")
    # preguntas de comprensión solo dentro de su lectura
    h = rep(h, '  const pool = () => S.mode === "profesional" ? PREGUNTAS : PREGUNTAS.filter(p => p.n === 1);',
            '  const pool = () => S.mode === "profesional" ? PREGUNTAS.filter(p => !p.l) : PREGUNTAS.filter(p => p.n === 1 && !p.l);')
    h = rep(h, "  const examList = m => PREGUNTAS.filter(p => p.m === m);", "  const examList = m => PREGUNTAS.filter(p => p.m === m && !p.l);")
    h = rep(h, "const uses = k => [...FICHAS, ...PREGUNTAS, ...CASOS, ...REFUERZO]", "const uses = k => [...FICHAS, ...PREGUNTAS, ...CASOS, ...REFUERZO, ...LECTURAS]")
    # tema: lecturas disponibles
    h = rep(h, '        ${st.r ? `<button class="btn block" id="tR">Reforzamiento: verdadero o falso y ordenar</button>` : ""}',
            '        ${st.r ? `<button class="btn block" id="tR">Reforzamiento: verdadero o falso y ordenar</button>` : ""}\n        ${lessonsOf(m.id).some(L => L.lec) ? `<p class="eyebrow" style="margin-top:6px">Lecturas del tema</p><div class="lecs">${lessonsOf(m.id).filter(L => L.lec).map(L => `<button data-lec="${L.id}">${ICON.book}<span><small>Etapa ${L.et} · ${ETAPAS[L.et - 1]}</small>${esc(L.lec.t)}</span></button>`).join("")}</div>` : ""}')
    h = rep(h, '    const tr = $("#tR"); if (tr) tr.addEventListener("click", () => startRef(m.id, null));',
            '    const tr = $("#tR"); if (tr) tr.addEventListener("click", () => startRef(m.id, null));\n    app.querySelectorAll("[data-lec]").forEach(b => b.addEventListener("click", () => startLesson(findLesson(b.dataset.lec))));')
    return h

for path in sys.argv[1:]:
    h = open(path, encoding="utf8").read()
    if "const ETAPAS" in h: print("ya", path); continue
    open(path, "w", encoding="utf8").write(patch(h)); print("ok", path)
