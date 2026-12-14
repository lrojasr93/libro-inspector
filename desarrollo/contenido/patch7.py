import sys

def rep(h, old, new, cnt=1):
    n = h.count(old)
    if n != cnt: raise SystemExit(f"anchor {n}x: {old[:100]!r}")
    return h.replace(old, new)

MISION = r"""  function dailyQuestions(m, d = today()) {
    const r = seeded("mision-" + d + "-" + m + "-" + S.mode), base = pool().filter(p => p.m === m);
    const fresh = shuffle(base.filter(p => (S.q[p.id] || {}).last !== true), r), known = shuffle(base.filter(p => (S.q[p.id] || {}).last === true), r);
    return [...fresh, ...known].slice(0, 5).sort((a, b) => (a.et || 0) - (b.et || 0));
  }
  function weakestMod() {
    const r = seeded("debil-" + today() + "-" + Date.now());
    return MODULOS.map(m => [m.id, modPct(m.id) + r()]).sort((a, b) => a[1] - b[1])[0][0];
  }
  function startMision(m) { S.misLast = m; Q.misMod = m; Q.misPrev = modPct(m); startQuiz(dailyQuestions(m), "desafio"); window.scrollTo(0, 0); }
  function avanceHtml() {
    const m = Q.misMod; if (!m) return "";
    const now = modPct(m);
    return `<section class="card">
        <h2 style="font-size:1.1rem">Tu avance por tema</h2>
        <p class="small">${esc(modName(m))}: ${Q.misPrev}% antes, <b>${now}% ahora</b>${now > Q.misPrev ? ` (+${now - Q.misPrev})` : ""}.</p>
        <div class="brk">${MODULOS.map(x => { const p = modPct(x.id); return `<div${x.id === m ? ' style="font-weight:800;color:var(--primary)"' : ""}><span>${esc(x.nombre)}</span><span class="small muted">${p}%</span><div class="bar"><i style="width:${p}%"></i></div></div>`; }).join("")}</div>
      </section>`;
  }
  render.mision = () => {
    if (Q.list) return runQuiz();
    const ch = S.ch[today()], last = S.misLast && MODULOS.some(m => m.id === S.misLast) ? S.misLast : null;
    app.innerHTML = `
      <section class="runner-top"><button class="x" id="quit" aria-label="Volver al inicio">${ICON.x}</button><p class="eyebrow" style="flex:1">Misión del día</p></section>
      <section class="stack" style="gap:6px">
        <h2 style="font-size:1.4rem">¿Qué tema quieres repasar hoy?</h2>
        <p class="small muted">Son 5 preguntas del tema que elijas, de lo general a lo detallado. ${ch ? "Ya cumpliste la misión de hoy, pero puedes repasar otro tema." : "Al terminar ganas 30 puntos extra."}</p>
      </section>
      <button class="btn primary block" id="surprise">Sorpréndeme: mi tema más débil</button>
      ${last ? `<button class="btn block" id="lastMis">Repetir mi último tema: ${esc(modName(last))}</button>` : ""}
      <div class="modules">${MODULOS.map(m => { const p = modPct(m.id); return `<button class="mod" data-mis="${m.id}"><span class="mi">${m.icon}</span><div><h3>${m.nombre}</h3><div class="bar"><i style="width:${p}%"></i></div></div><span class="rk"><span class="pct">${p}%</span>${certified(m.id) ? SEAL : `<small>${RANGOS[rango(p)][1]}</small>`}</span></button>`; }).join("")}</div>`;
    $("#quit").addEventListener("click", () => go("inicio"));
    $("#surprise").addEventListener("click", () => startMision(weakestMod()));
    const lb = $("#lastMis"); if (lb) lb.addEventListener("click", () => startMision(last));
    app.querySelectorAll("[data-mis]").forEach(b => b.addEventListener("click", () => startMision(b.dataset.mis)));
  };
"""

def patch(h):
    h = rep(h, 'mods: ["ig", "adm", "com", "asis", "etica"] },', 'mods: ["ig", "ley", "adm", "com", "asis", "etica"] },')
    h = rep(h, 'd: "Funciones, documentación, comunicación, asistencia y ética."', 'd: "Funciones, marco legal, documentación, comunicación, asistencia y ética."')
    h = rep(h, '"camino", "leccion", "refuerzo"];', '"camino", "leccion", "refuerzo", "mision"];')
    h = rep(h, 'view === "tema" ? "inicio"', '(view === "tema" || view === "mision") ? "inicio"')
    h = rep(h, '  function dailyQuestions(d = today()) { return shuffle(pool(), seeded("desafio-" + d + "-" + S.mode)).slice(0, 5); }\n', MISION)
    h = rep(h, '<h3>Desafío del día</h3>', '<h3>Misión del día</h3>')
    h = rep(h, '${ch ? `Lo completaste: ${ch.r} de ${ch.t}. Vuelve mañana por uno nuevo.` : "5 preguntas nuevas cada día. +30 puntos extra al terminarlo."}',
            '${ch ? `Cumplida${ch.m ? " en " + esc(modName(ch.m)) : ""}: ${ch.r} de ${ch.t}. Mañana hay otra.` : "Elige el tema que quieres repasar y responde 5 preguntas. +30 puntos extra."}')
    h = rep(h, '${ch ? "Repetir" : "Jugar"}</button>', '${ch ? "Otro tema" : "Elegir tema"}</button>')
    h = rep(h, '$("#goCh").addEventListener("click", () => startQuiz(dailyQuestions(), "desafio"));', '$("#goCh").addEventListener("click", () => go("mision"));')
    h = rep(h, 'S.ch[today()] = { r: Q.right, t };', 'S.ch[today()] = { r: Q.right, t, m: Q.misMod };')
    h = rep(h, '"Desafío del día · "', '"Misión del día · "')
    h = rep(h, '<p class="eyebrow">${Q.kind === "desafio" ? "Desafío del día"', '<p class="eyebrow">${Q.kind === "desafio" ? "Misión del día"')
    h = rep(h, 'const label = r => r.k === "desafio" ? "Desafío del día"', 'const label = r => r.k === "desafio" ? "Misión del día"')
    h = rep(h, '{ id: "desafio", n: "Desafío cumplido", d: "Completa un desafío del día"', '{ id: "desafio", n: "Misión cumplida", d: "Completa una misión del día"')
    # resultado: avance por tema y practicar otro tema
    h = rep(h, '          <button class="btn block" id="home">${exam ? "Volver al tema" : "Volver al inicio"}</button>\n        </div>\n      </section>\n',
            '          ${Q.kind === "desafio" ? `<button class="btn block" id="otherMis">Repasar otro tema</button>` : ""}\n          <button class="btn block" id="home">${exam ? "Volver al tema" : "Volver al inicio"}</button>\n        </div>\n      </section>\n      ${Q.kind === "desafio" ? avanceHtml() : ""}\n')
    h = rep(h, '    const r = $("#redo"); if (r) r.addEventListener("click", () => startQuiz(Q.missed, "errores"));\n',
            '    const r = $("#redo"); if (r) r.addEventListener("click", () => startQuiz(Q.missed, "errores"));\n    const om = $("#otherMis"); if (om) om.addEventListener("click", () => go("mision"));\n')
    return h

for path in sys.argv[1:]:
    h = open(path, encoding="utf8").read()
    if "render.mision" in h: print("ya", path); continue
    open(path, "w", encoding="utf8").write(patch(h)); print("ok", path)
