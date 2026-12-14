import sys

def rep(h, old, new, cnt=1):
    n = h.count(old)
    if n != cnt: raise SystemExit(f"anchor {n}x: {old[:100]!r}")
    return h.replace(old, new)

PICK = r"""  // ---------- lo nuevo primero; repite solo errores y repasos programados ----------
  const IV = [1, 3, 7, 21, 60, 120];
  const qDue = s => s.due || (s.last === false ? "0" : addDays(s.d || today(), 3));
  function pickQs(base, n, r = Math.random) {
    const t = today(), unseen = [], due = [], later = [];
    base.forEach(p => { const s = S.q[p.id]; if (!s) unseen.push(p); else if (qDue(s) <= t) due.push(p); else later.push(p); });
    const dueS = shuffle(due, r).sort((a, b) => (S.q[a.id].last === false ? 0 : 1) - (S.q[b.id].last === false ? 0 : 1));
    const nRev = Math.min(dueS.length, Math.max(1, Math.round(n * 0.4)));
    let out = [...dueS.slice(0, nRev), ...shuffle(unseen, r).slice(0, n - nRev)];
    if (out.length < n) out = out.concat(dueS.slice(nRev, nRev + n - out.length));
    if (out.length < n) out = out.concat(later.sort((a, b) => qDue(S.q[a.id]) < qDue(S.q[b.id]) ? -1 : 1).slice(0, n - out.length));
    return out.map(p => { const s = S.q[p.id]; return s ? { ...p, rep: s.last === false ? "error" : "recordar" } : p; });
  }
"""

def patch(h):
    # programar repaso al responder
    h = rep(h, "      S.q[p.id] = { ok: st.ok + (good ? 1 : 0), bad: st.bad + (good ? 0 : 1), last: good };",
            "      const kk = good ? (st.k || 0) + 1 : 0;\n      S.q[p.id] = { ok: st.ok + (good ? 1 : 0), bad: st.bad + (good ? 0 : 1), last: good, k: kk, d: today(), due: addDays(today(), good ? IV[Math.min(kk, IV.length - 1)] : 1) };")
    h = rep(h, "  const pool = () => S.mode", PICK + "  const pool = () => S.mode")
    # etiqueta Repaso en la pregunta
    h = rep(h, '${esc(modName(p.m))}</span><span class="level ${p.n === 2 ? "adv" : ""}">${p.n === 2 ? "Avanzada" : "Básica"}</span></div>\n        <h2 class="qtitle">${esc(p.q)}</h2>',
            '${esc(modName(p.m))}</span><span>${p.rep ? \'<span class="reftag">Repaso</span> \' : ""}<span class="level ${p.n === 2 ? "adv" : ""}">${p.n === 2 ? "Avanzada" : "Básica"}</span></span></div>\n        ${p.rep ? `<p class="small muted">${p.rep === "error" ? "Vuelve porque la fallaste antes. Es para reforzarla." : "La respondiste bien hace un tiempo. Vuelve para que no se te olvide."}</p>` : ""}\n        <h2 class="qtitle">${esc(p.q)}</h2>')
    # selección
    h = rep(h, "    return [...fresh, ...known].slice(0, 5).sort((a, b) => (a.et || 0) - (b.et || 0));",
            "    return pickQs(base, 5, r).sort((a, b) => (a.et || 0) - (b.et || 0));")
    h = rep(h, 'startQuiz(shuffle(pool()).slice(0, 5), "rapida")', 'startQuiz(pickQs(pool(), 5), "rapida")')
    h = rep(h, 'startQuiz(shuffle(avail).slice(0, Q.n), "practica")', 'startQuiz(pickQs(avail, Q.n), "practica")')
    h = rep(h, 'startQuiz(shuffle(wrong).slice(0, 20), "errores")', 'startQuiz(shuffle(wrong).slice(0, 20).map(p => ({ ...p, rep: "error" })), "errores")')
    h = rep(h, """    let qs = base.filter(p => p.et === L.et);
    const start = (L.k || 0) * 4 % Math.max(1, qs.length);
    qs = [...qs.slice(start), ...qs.slice(0, start)].slice(0, 4);""", """    let qs = pickQs(base.filter(p => p.et === L.et), 4);""")
    h = rep(h, "    if (qs.length < 4) qs = qs.concat(shuffle(base.filter(p => p.et < L.et && !qs.includes(p))).slice(0, 4 - qs.length));\n    if (qs.length < 4) qs = qs.concat(shuffle(base.filter(p => !qs.includes(p))).slice(0, 4 - qs.length));",
            "    if (qs.length < 4) qs = qs.concat(pickQs(base.filter(p => p.et < L.et && !qs.some(q => q.id === p.id)), 4 - qs.length));\n    if (qs.length < 4) qs = qs.concat(pickQs(base.filter(p => !qs.some(q => q.id === p.id)), 4 - qs.length));")
    # fichas: repasos primero, luego nuevas; etiqueta
    h = rep(h, '    if (F.modo === "hoy") d = d.filter(isDue);', '    if (F.modo === "hoy") { d = d.filter(isDue); d = [...d.filter(f => S.cards[f.id]), ...d.filter(f => !S.cards[f.id])]; }')
    h = rep(h, '<div class="row between"><span class="eyebrow">${esc(modName(f.m))}</span><span class="box-dots"',
            '<div class="row between"><span class="eyebrow">${S.cards[f.id] ? \'<span class="reftag">Repaso</span> \' : \'<span class="reftag" style="color:var(--good);background:var(--good-soft)">Nueva</span> \'}${esc(modName(f.m))}</span><span class="box-dots"')
    h = rep(h, '  function dailyCard(d = today()) { return FICHAS[Math.floor(seeded("dato-" + d)() * FICHAS.length)]; }',
            '  function dailyCard(d = today()) { S.dato = S.dato || {}; if (S.dato.d === d) { const f = FICHAS.find(x => x.id === S.dato.f); if (f) return f; } const nv = FICHAS.filter(x => !S.cards[x.id] && !(S.datoSeen || []).includes(x.id)), src = nv.length ? nv : FICHAS, f = src[Math.floor(seeded("dato-" + d)() * src.length)]; S.dato = { d, f: f.id }; S.datoSeen = [...(S.datoSeen || []), f.id].slice(-400); return f; }')
    # casos: nuevos primero, botón siguiente caso nuevo, etiquetas
    h = rep(h, "    const list = casePool();\n", "    const all = casePool(), list = [...all.filter(c => S.cases[c.id] == null), ...all.filter(c => S.cases[c.id] != null && S.cases[c.id] < 100), ...all.filter(c => S.cases[c.id] >= 100)], nuevos = all.filter(c => S.cases[c.id] == null).length;\n")
    h = rep(h, '" El nivel profesional suma casos avanzados."}</p>\n      </section>\n',
            '" El nivel profesional suma casos avanzados."}</p>\n        <p class="small"><b>${nuevos} casos nuevos</b> por resolver. Primero aparecen los nuevos, luego los que puedes mejorar.</p>\n      </section>\n')
    h = rep(h, '<div class="row"><span class="level ${c.n === 2 ? "adv" : ""}">${c.n === 2 ? "Avanzado" : "Básico"}</span>',
            '<div class="row">${best == null ? \'<span class="reftag" style="color:var(--good);background:var(--good-soft)">Nuevo</span>\' : best < 100 ? \'<span class="reftag">Repasar</span>\' : ""}<span class="level ${c.n === 2 ? "adv" : ""}">${c.n === 2 ? "Avanzado" : "Básico"}</span>')
    return h

for path in sys.argv[1:]:
    h = open(path, encoding="utf8").read()
    if "function pickQs" in h: print("ya", path); continue
    open(path, "w", encoding="utf8").write(patch(h)); print("ok", path)
