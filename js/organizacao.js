/* ===== Organização v3 =====
   1) Revisões como na planilha da Byanca: 1, 3, 7, 15, 30, 60 e 90 dias, com check e pendências que não somem
   2) Questões em sessões (tópico, erros, matéria, hoje) e geradas em nível Fuvest/Unicamp
   3) Hoje: UM check-in só (tarefas + rotina/hábitos) + estudo do cursinho + revisões + questões
   4) Menu com 6 áreas (as abas antigas viram sub-abas) */
(function () {
var API = window.CURSINHO_API, CF = window.CRON_F, CR = window.CRON;
var IV = [1, 3, 7, 15, 30, 60, 90];
var SUBJ = ["Matemática", "Física", "Química", "Biologia", "Português", "Literatura", "História", "Geografia", "Filosofia/Sociologia", "Redação", "Inglês", "Outra"];
var G5 = ["Matemática", "Física", "Química", "Biologia", "Humanas"];

function addDays(ds, n) { var d = new Date(ds + "T12:00"); d.setDate(d.getDate() + n); return K(d) }
function fmtD(ds) { return ds.slice(8) + "/" + ds.slice(5, 7) }
function dias(a, b) { return Math.round((new Date(b + "T12:00") - new Date(a + "T12:00")) / 864e5) }
function hojeK() { return K(new Date()) }

/* ---------- migração (roda uma vez) ---------- */
S.r = S.r || []; S.q = S.q || {}; S.pd = S.pd || []; S.cf = S.cf || []; S.cr = S.cr || [];
if (!S.rv3) { S.rv3 = 1; var t0 = hojeK(); S.r.forEach(function (r) { r.k = r.k || {};[3, 15, 60].forEach(function (n) { if (!r.k[n] && addDays(r.d, n) < t0) r.k[n] = 1 }) }); sv() }
if (!S.org2) { S.org2 = hojeK(); sv() }

/* =====================  1) REVISÕES  ===================== */
function dueL() {
  var t = hojeK(), o = [];
  S.r.forEach(function (r, i) { var k = r.k || {}; IV.forEach(function (n) { var dd = addDays(r.d, n); if (dd <= t && !k[n]) o.push({ i: i, n: n, t: r.t, dd: dd, late: dias(dd, t) }) }) });
  o.sort(function (a, b) { return a.dd < b.dd ? -1 : a.dd > b.dd ? 1 : a.n - b.n });
  return o
}
function doneToday() {
  var t = hojeK(), o = [];
  S.r.forEach(function (r, i) { var k = r.k || {}; IV.forEach(function (n) { if (k[n] == t) o.push({ i: i, n: n, t: r.t }) }) });
  return o
}
due = function () { return dueL().map(function (x) { return [x.i, x.n, x.t] }) };
revOn = function (k) {
  var o = [], t = hojeK();
  S.r.forEach(function (r) { var kk = r.k || {}; IV.forEach(function (n) { if (kk[n]) return; var dd = addDays(r.d, n); if (dd == k || (k == t && dd < t)) o.push([r.t, n]) }) });
  return o
};
window.rv = function (i, n) {
  var r = S.r[i]; if (!r) return; r.k = r.k || {};
  if (r.k[n]) delete r.k[n]; else { r.k[n] = hojeK(); try { burst() } catch (e) { } }
  sv(); R()
};
window.rDom = function (i) { var r = S.r[i]; if (!r) return; r.c = ((r.c || 0) + 1) % 4; sv(); R() };
window.rDel = function (i) { if (!confirm("Apagar este tópico e as revisões dele?")) return; S.r.splice(i, 1); sv(); R() };
window.rAdd = function () {
  var sb = $("#rsub").value, tp = $("#rtp").value.trim(), dt = $("#rdt").value || hojeK();
  if (!tp) { $("#rprev").textContent = "Escreva o assunto estudado."; return }
  var nm = sb + ": " + tp;
  if (S.r.some(function (r) { return r.t == nm && r.d == dt })) { $("#rprev").textContent = "Esse assunto já está registrado nessa data."; return }
  S.r.push({ t: nm, d: dt, k: {} }); sv(); R()
};
window.rPrev = function () {
  var dt = $("#rdt").value || hojeK(), e = $("#rprev"); if (!e) return;
  e.textContent = "Revisões: " + IV.map(function (n) { return fmtD(addDays(dt, n)) + " (" + n + "d)" }).join(" · ")
};
window.rSub = function () {
  var sb = $("#rsub").value, fi = CF.indexOf(sb), dl = $("#rdl"), seen = {}, h = "";
  if (fi >= 0) CR.forEach(function (w) { w[fi].split(";").forEach(function (t) { t = t.trim(); if (t && !seen[t]) { seen[t] = 1; h += '<option value="' + qe(t) + '">' } }) });
  dl.innerHTML = h
};

function revRow(x) {
  var late = x.late > 0;
  return '<div class="t" style="--c:' + (late ? "#C63E4E" : "#475B35") + ';flex-wrap:wrap"><span style="flex:1 1 100%">🔁 ' + qe(x.t) + '<br><span class="sm">revisão de ' + x.n + ' dia' + (x.n > 1 ? "s" : "") + ' · ' + (late ? '<b style="color:#C63E4E">atrasada ' + x.late + ' dia' + (x.late > 1 ? "s" : "") + '</b> (era ' + fmtD(x.dd) + ')' : "para hoje") + '</span></span><button class="b" aria-label="revisei" onclick="rv(' + x.i + ',' + x.n + ')">✅ Revisei</button><button class="b" onclick="qTopico(' + x.i + ')">📝 Questões</button></div>'
}
function doneHtml() {
  var dn = doneToday(); if (!dn.length) return "";
  return '<details style="margin-top:6px"><summary class="sm">✅ Revisões feitas hoje (' + dn.length + ')</summary>' + dn.map(function (x) { return '<div class="t d" style="--c:#475B35"><span class="ck">✓</span><span style="flex:1">' + qe(x.t) + ' <span class="sm">(' + x.n + 'd)</span></span><button class="b" onclick="rv(' + x.i + ',' + x.n + ')">↩️</button></div>' }).join("") + '</details>'
}
function errosN() { var w = 0, x; for (x in S.q) if (S.q[x] === 0) w++; return w }

/* card da aba Hoje */
function revCard() {
  var L = dueL(), w = errosN(), h = L.slice(0, 6).map(revRow).join("");
  return '<div class="card" style="border:2px solid #C63E4E"><h2>🔁 Revisões pendentes <span class="pill" style="background:#C63E4E;color:#fff">' + L.length + '</span></h2>' +
    (h || '<p class="sm">Nenhuma revisão pendente 🎉</p>') +
    (L.length > 6 ? '<button class="b" onclick="go(\'estudos\')">Ver as outras ' + (L.length - 6) + ' revisões</button>' : '') +
    (w ? '<div class="t" style="--c:#620607"><span style="flex:1">❌ ' + w + ' questão(ões) que você errou</span><button class="b" onclick="qStart(\'erros\')">Refazer</button></div>' : "") +
    doneHtml() +
    '<p class="sm">Se você não revisar hoje, a revisão continua aqui como atrasada até você marcar ✅. Os 7 intervalos de cada assunto estão na aba Revisões.</p></div>'
}

/* aba Revisões = a planilha */
function planilha() {
  var by = {}, t = hojeK();
  S.r.forEach(function (r, i) { var s = r.t.split(":")[0]; (by[s] = by[s] || []).push(i) });
  var keys = Object.keys(by).sort(function (a, b) { var x = SUBJ.indexOf(a), y = SUBJ.indexOf(b); return (x < 0 ? 99 : x) - (y < 0 ? 99 : y) });
  if (!keys.length) return '<div class="card"><p class="sm">Ainda não há assuntos. Marque um bloco em Hoje, um tópico em Cursinho, ou registre acima com a data.</p></div>';
  var DOT = ["⚪", "🟢", "🟡", "🔴"];
  return keys.map(function (s) {
    var idx = by[s].slice().sort(function (a, b) { return S.r[a].d < S.r[b].d ? 1 : -1 }), pend = 0, rows = "";
    idx.forEach(function (i) {
      var r = S.r[i], k = r.k || {}, c = "";
      IV.forEach(function (n) {
        var dd = addDays(r.d, n), dn = k[n], cls = dn ? "ok" : dd < t ? "late" : dd == t ? "due" : "fut"; if (!dn && dd <= t) pend++;
        c += '<td><button class="cel ' + cls + '" onclick="rv(' + i + ',' + n + ')">' + (dn ? "✓" : fmtD(dd)) + '</button></td>'
      });
      rows += '<tr><td><button class="cel" style="background:none;min-width:0;padding:0" onclick="rDom(' + i + ')" title="como está o domínio">' + DOT[r.c || 0] + '</button> ' + qe(r.t.split(":").slice(1).join(":").trim() || r.t) + ' <button class="cel" style="background:none;min-width:0;padding:0;opacity:.5" onclick="rDel(' + i + ')">✕</button></td><td>' + fmtD(r.d) + '</td>' + c + '</tr>'
    });
    return '<details class="card"' + (pend ? " open" : "") + '><summary><b>' + qe(s) + '</b> <span class="pill">' + idx.length + ' assunto' + (idx.length > 1 ? "s" : "") + '</span>' + (pend ? ' <span class="pill" style="background:#C63E4E;color:#fff">' + pend + ' pendente' + (pend > 1 ? "s" : "") + '</span>' : "") + '</summary><div style="overflow-x:auto"><table class="plan"><tr><th>Assunto</th><th>Estudo</th>' + IV.map(function (n) { return "<th>" + n + "d</th>" }).join("") + '</tr>' + rows + '</table></div></details>'
  }).join("")
}
estudos = function () {
  var L = dueL(), sc = S.s.slice(-8).map(function (x) { return '<div><span style="height:' + x.n * 1.1 + 'px"></span>' + x.n + '%<br>' + x.d.slice(8) + '/' + x.d.slice(5, 7) + '</div>' }).join("");
  return HR("🔁🌿", "Revisões", "Como na sua planilha: 1, 3, 7, 15, 30, 60 e 90 dias") +
    '<div class="card" style="border:2px solid #C63E4E"><h2>📌 Revisões pendentes <span class="pill" style="background:#C63E4E;color:#fff">' + L.length + '</span></h2>' + (L.map(revRow).join("") || '<p class="sm">Nada pendente 🎉</p>') + doneHtml() + '<p class="sm">Não sumem: o que você não revisar fica como atrasada até marcar ✅.</p></div>' +
    '<div class="card"><h2>➕ Registrar o que estudei</h2><p class="sm">Escolha a matéria, o assunto e a data do estudo: as 7 revisões são geradas sozinhas.</p>' +
    '<select id="rsub" onchange="rSub()">' + SUBJ.map(function (s) { return "<option>" + s + "</option>" }).join("") + '</select>' +
    '<input id="rtp" list="rdl" placeholder="Assunto (ex.: Conjuntos numéricos)"><datalist id="rdl"></datalist>' +
    '<input id="rdt" type="date" value="' + hojeK() + '" onchange="rPrev()"><button class="b" onclick="rAdd()">Gerar revisões</button><p class="sm" id="rprev"></p></div>' +
    '<div class="card"><h2>🗂️ Planilha de revisões</h2><p class="sm">Toque na data para marcar como revisada (✓) e deslize para o lado para ver 15d, 30d, 60d e 90d. Toque na bolinha ⚪🟢🟡🔴 para marcar o domínio do assunto.</p></div>' + planilha() +
    '<div class="card"><h2>📝 Simulado semanal</h2><p class="sm">Faça 1 por semana e registre o % de acertos.</p><div class="row"><input id="sn" type="number" min="0" max="100" placeholder="% de acertos"><button class="b" onclick="as()">Salvar</button></div><div class="cols">' + sc + '</div></div>'
};

/* =====================  2) QUESTÕES  ===================== */
var QS = null, QG = 0, QMSG = "";
function qLimit() { var t = hojeK(); return Math.max(0, (S.nn || 10) + ((S.ne || {})[t] || 0) - ((S.nc || {})[t] || 0)) }
function qOrder(fn) {
  var t = hojeK(), nw = [], lr = [], rr = [];
  Q.forEach(function (q, i) { if (!fn(q, i)) return; var c = S.ak[i]; if (!c) nw.push(i); else if (c.d <= t) (c.st == "learn" ? lr : rr).push(i) });
  lr.sort(function (a, b) { return (S.ak[a].t || 0) - (S.ak[b].t || 0) });
  var novasHoje = nw.filter(function (i) { return Q[i][6] == t }), resto = nw.filter(function (i) { return Q[i][6] != t });
  return lr.concat(rr, novasHoje, resto.slice(0, qLimit())).slice(0, 40)
}
function qBuild(mode, arg) {
  var all = [], i;
  if (mode == "lista") return arg.slice();
  if (mode == "erros") { for (i = 0; i < Q.length; i++) if (S.q[i] === 0) all.push(i); return all }
  if (mode == "topico") {
    Q.forEach(function (q, j) { if (q[5] == arg) all.push(j) });
    all.sort(function (a, b) { return (S.q[a] === 1 ? 1 : 0) - (S.q[b] === 1 ? 1 : 0) });
    return all.slice(0, 8)
  }
  if (mode == "materia") {
    var L = qOrder(function (q) { return q[0] == arg });
    if (L.length < 5) Q.forEach(function (q, j) { if (q[0] == arg && L.indexOf(j) < 0 && L.length < 8) L.push(j) });
    return L
  }
  if (mode == "hoje") {
    var ds = daySubs(), t = hojeK(), L2 = qOrder(function (q) { return ds.indexOf(q[0]) >= 0 });
    if (L2.length < 5) Q.forEach(function (q, j) { if (ds.indexOf(q[0]) >= 0 && L2.indexOf(j) < 0 && L2.length < 8) L2.push(j) });
    return L2
  }
  return qOrder(function () { return true })
}
window.qStart = function (mode, arg) {
  QMSG = ""; QS = { mode: mode, arg: arg, list: qBuild(mode, arg), pos: 0, ans: -1, ok: 0, err: 0, wrong: [] };
  go("questoes")
};
function qApply(i, g) {
  var t = hojeK(), isn = !S.ak[i], c = S.ak[i] || { i: 0, e: 2.5, r: 0, l: 0, st: "new" }, n = qnext(c, g);
  if (g == 0) { c.l++; c.e = Math.max(1.3, c.e - .2); c.st = "learn"; c.d = t; c.i = 0; c.r = 0; c.t = Date.now() }
  else { if (g == 1) c.e = Math.max(1.3, c.e - .15); if (g == 3) c.e += .15; c.i = n; c.r++; c.st = "rev"; c.d = addDays(t, n) }
  S.ak[i] = c; if (isn) S.nc[t] = (S.nc[t] || 0) + 1
}
window.qPick = function (j) {
  if (!QS || QS.ans >= 0) return;
  var i = QS.list[QS.pos], q = Q[i], ok = j == q[3], t = hojeK();
  QS.ans = j; S.q[i] = ok ? 1 : 0;
  S.qc[t] = (S.qc[t] || 0) + 1; if (S.qc[t] >= S.qm) { S.c[t] = S.c[t] || {}; S.c[t]["18:00"] = true }
  qApply(i, ok ? 2 : 0);
  if (ok) { QS.ok++; try { burst() } catch (e) { } } else { QS.err++; QS.wrong.push(i) }
  sv(); R()
};
window.qNext = function () { if (!QS) return; QS.pos++; QS.ans = -1; R(); scrollTo(0, 0) };
window.qSair = function () { QS = null; R() };

/* --- geração de questões em nível Medicina --- */
function ia(p) {
  var c = window.claude;
  if (c && c.use) return c.use("sample").then(function (sm) { if (!sm) throw new Error("sem IA"); return sm.json(p) });
  if (c && c.complete) return c.complete(p);
  return Promise.reject(new Error("sem IA"))
}
function qPrompt(o) {
  var n = o.n || 5, alvo = o.topic ? 'o assunto "' + o.topic + '" (conteúdo que ela está vendo agora no cursinho)' : "os assuntos: " + o.txt;
  return "Você é elaborador de provas de Medicina da Fuvest (1ª e 2ª fases), Unicamp, Unesp e ENEM nível alto, preparando uma candidata que mira a nota de corte de Medicina na USP. Crie " + n + " questões NOVAS de múltipla escolha, DIFÍCEIS a MUITO DIFÍCEIS, sobre " + alvo + (o.subj ? ". Todas devem ser de " + o.subj : "") + ".\n" +
    "REGRAS DE NÍVEL:\n" +
    "- Proibido questão de definição, memorização direta ou conta de uma etapa só. Cada questão exige no mínimo 2 etapas de raciocínio ou integra 2 conceitos.\n" +
    "- Enunciados contextualizados e longos (mínimo 3 linhas): situação real, experimento, tabela ou gráfico descrito em texto, trecho de fonte ou de texto, dado científico, como nas provas reais.\n" +
    "- Exatas: números que dê para resolver à mão, com armadilhas de unidade, potência de 10, proporcionalidade ou caso-limite. Biologia e Química: interpretar experimento ou dados e concluir. Humanidades: analisar fonte ou texto articulando contexto histórico, geográfico, filosófico ou linguístico.\n" +
    "- 5 alternativas (A a E), uma só correta; as erradas devem ser plausíveis e baseadas em erros comuns reais; varie a posição do gabarito.\n" +
    "- Explicação (campo e): resolução passo a passo, por que as principais alternativas erradas tentam o candidato e qual é a armadilha da questão.\n" +
    "- Confira cada cálculo e o gabarito duas vezes antes de responder; se houver dúvida, troque a questão.\n" +
    'Responda SOMENTE um array JSON, sem texto fora dele, de objetos {"m":"Matemática|Física|Química|Biologia|Humanas","q":"enunciado","o":["A","B","C","D","E"],"a":índice 0-4 da correta,"e":"explicação","d":"difícil|muito difícil"}. Português, literatura, história, geografia, filosofia, sociologia, inglês e artes usam m=Humanas.'
}
function qParse(r) {
  if (typeof r == "string") { try { r = JSON.parse(r.replace(/```json|```/g, "").trim()) } catch (e) { return [] } }
  return Array.isArray(r) ? r : (r && (r.questoes || r.questions)) || []
}
function qMake(x, o, t) {
  if (!x || !x.q || !Array.isArray(x.o)) return null;
  var op = x.o.map(function (z) { return String(z) }), a = +x.a;
  if (op.length < 4 || op.length > 5 || !(a >= 0 && a < op.length) || a % 1) return null;
  if (String(x.q).length < 110 || op.some(function (z, j) { return op.indexOf(z) != j })) return null;
  var key = qe(x.q).slice(0, 70);
  if (Q.some(function (z) { return String(z[1]).slice(0, 70) == key })) return null;
  var m = o.subj ? QM(o.subj) : (G5.indexOf(x.m) >= 0 ? x.m : "Humanas");
  return [m, qe(x.q), op.map(qe), a, qe(x.e || ""), o.tag || "", t, x.d || ""]
}
function gerar(o) {
  QG = 1; R();
  return ia(qPrompt(o)).then(function (r) {
    var t = hojeK(), n = 0;
    qParse(r).forEach(function (x) { var it = qMake(x, o, t); if (it) { S.qx.push(it); Q.push(it); n++ } });
    S.qg = S.qg && typeof S.qg == "object" ? S.qg : {}; S.qg[t] = (S.qg[t] || 0) + n; sv(); QG = 0; return n
  }).catch(function (e) { QG = 0; throw e })
}
function semIA() { QMSG = "Não consegui gerar questões agora (a IA não respondeu). Mostrei as que já estão no banco; tente gerar de novo em instantes."; R() }
window.qTopico = function (i) {
  var r = S.r[i]; if (!r) return;
  var tp = r.t, L = qBuild("topico", tp).filter(function (x) { return S.q[x] !== 1 });
  if (L.length >= 3) { qStart("topico", tp); return }
  gerar({ topic: tp.split(":").slice(1).join(":").trim() || tp, subj: tp.split(":")[0], n: 5, tag: tp }).then(function (n) {
    if (!n) throw new Error("vazio");
    qStart("topico", tp)
  }).catch(function () { qStart("materia", tp.split(":")[0]); semIA() })
};
function txtHoje() {
  var w = new Date().getDay(), d = new Date();
  if (w > 0 && w < 6) return B[w].join("; ");
  var wk = API.wkOf(d); if (!API.inRange(wk)) return "revisão geral dos assuntos da semana";
  return CF.map(function (f, fi) { return f + ": " + API.topics(wk, fi).join(", ") }).join("; ").slice(0, 900)
}
window.qHojeGerar = function () {
  gerar({ txt: txtHoje(), n: 6 }).then(function (n) { if (!n) throw new Error("vazio"); qStart("hoje") }).catch(function () { qStart("hoje"); semIA() })
};
window.qGerarUI = function () {
  var sb = $("#gsub").value, tp = $("#gtp").value.trim();
  gerar({ txt: tp || ("assuntos gerais de " + sb), topic: tp, subj: sb, n: 5, tag: tp ? sb + ": " + tp : "" }).then(function (n) { if (!n) throw new Error("vazio"); if (tp) qStart("topico", sb + ": " + tp); else qStart("materia", sb) }).catch(function () { qStart("materia", sb); semIA() })
};

/* --- telas --- */
var LET = "ABCDE";
function qHub() {
  var t = hojeK(), n = S.qc[t] || 0, m = S.qm, w = errosN(), h = "";
  G5.forEach(function (s) { var c = qBuild("materia", s).length; h += '<button class="pill" style="border:0;cursor:pointer" onclick="qStart(\'materia\',\'' + s + '\')">' + s + ' · ' + c + '</button> ' });
  return HR("📝✨", "Questões", "Nível Fuvest, Unicamp e Medicina") +
    (QMSG ? '<div class="card" style="border:2px solid #C63E4E"><p class="sm">' + qe(QMSG) + '</p></div>' : "") +
    '<div class="card"><h2>🎯 Hoje <span class="pill" style="background:#475B35;color:#fff">' + n + '/' + m + '</span></h2><div class="bw"><div class="bar" style="--c:#475B35;width:' + Math.min(100, n / m * 100) + '%"></div></div><p class="sm">🔥 ' + qstreak() + ' dia(s) seguidos fazendo questões</p>' +
    '<button class="b" onclick="qStart(\'hoje\')">📅 Questões de hoje</button> ' + (w ? '<button class="b" onclick="qStart(\'erros\')">❌ Refazer erros (' + w + ')</button>' : "") + '</div>' +
    '<div class="card"><h2>📚 Por matéria</h2>' + h + '</div>' +
    '<div class="card"><h2>✨ Gerar questões difíceis</h2><p class="sm">Nível de prova de Medicina: contextualizadas, várias etapas, 5 alternativas e resolução comentada. Confira o gabarito.</p>' +
    '<select id="gsub">' + SUBJ.slice(0, 9).map(function (s) { return "<option>" + s + "</option>" }).join("") + '</select><input id="gtp" placeholder="Assunto (opcional)"><button class="b" id="qg" onclick="qGerarUI()">✨ Gerar 5 questões</button></div>'
}
function qEnd() {
  var tot = QS.list.length, mode = QS.mode, arg = QS.arg;
  return HR("🌷", tot ? "Sessão concluída" : "Nada por aqui", tot ? "Você fez " + tot + " questão(ões)" : "Não há questões para esta seleção") +
    '<div class="card"><h2>' + QS.ok + ' acerto(s) · ' + QS.err + ' erro(s)</h2>' +
    (QS.wrong.length ? '<button class="b" onclick="qStart(\'lista\',[' + QS.wrong.join(",") + '])">↻ Refazer as ' + QS.wrong.length + ' que errei</button> ' : '<p class="sm">Todas certas! As acertadas voltam mais tarde para fixar.</p>') +
    (mode == "topico" ? '<button class="b" onclick="qTopico(' + S.r.findIndex(function (r) { return r.t == arg }) + ')">✨ Mais 5 difíceis deste assunto</button> ' : "") +
    '<button class="b" onclick="qSair()">Voltar às questões</button></div>'
}
function qView() {
  if (QG) return HR("✨", "Gerando questões…", "Elaborando questões difíceis, pode levar um minuto") + '<div class="card"><p class="sm">Aguarde: a tela atualiza sozinha quando terminar.</p></div>';
  if (!QS) return qHub();
  if (QS.pos >= QS.list.length) return qEnd();
  var i = QS.list[QS.pos], q = Q[i], a = QS.ans, o = "", nome = { hoje: "Hoje", erros: "Erros", topico: "Assunto", materia: q[0], lista: "Revisão" }[QS.mode] || "";
  q[2].forEach(function (x, j) { o += '<button class="o ' + (a >= 0 ? (j == q[3] ? "ok" : j == a ? "er" : "") : "") + '" onclick="qPick(' + j + ')">' + LET[j] + ') ' + x + '</button>' });
  return '<div class="card"><div class="row" style="justify-content:space-between"><span class="pill">' + nome + ' · ' + (QS.pos + 1) + '/' + QS.list.length + '</span><span class="pill">' + q[0] + (q[7] ? " · " + qe(q[7]) : "") + '</span><button class="b" onclick="qSair()">✕</button></div>' +
    (q[5] ? '<p class="sm">📌 ' + qe(q[5]) + '</p>' : "") +
    '<p style="line-height:1.6;white-space:pre-wrap">' + q[1] + '</p>' + o +
    (a >= 0 ? '<div class="card" style="margin-top:10px"><h2>' + (a == q[3] ? "✅ Acertou!" : "❌ Errou · certa: " + LET[q[3]]) + '</h2><p class="sm" style="line-height:1.6;white-space:pre-wrap">' + (q[4] || "Sem comentário.") + '</p><button class="b" onclick="qNext()">Próxima ➡️</button></div>' : "") + '</div>'
}
questoes = qView;

/* Questões de hoje (card da aba Hoje) */
function dqCard() {
  var t = hojeK(), n = S.qc[t] || 0, m = S.qm, w = errosN(), wd = new Date().getDay();
  return '<div class="card"><h2>🎯 Questões de hoje <span class="pill" style="background:#475B35;color:#fff">' + n + '/' + m + '</span></h2><div class="bw"><div class="bar" style="--c:#475B35;width:' + Math.min(100, n / m * 100) + '%"></div></div>' +
    '<p class="sm">Assuntos de hoje: ' + (wd > 0 && wd < 6 ? '<b>' + B[wd].map(qe).join("</b>, <b>") + '</b>' : 'revisão da semana') + '<br>🔥 ' + qstreak() + ' dia(s) seguidos fazendo questões</p>' +
    '<button class="b" id="qg" onclick="qHojeGerar()">✨ Gerar 6 questões difíceis de hoje</button> <button class="b" onclick="qStart(\'hoje\')">Fazer questões</button>' + (w ? ' <button class="b" onclick="qStart(\'erros\')">❌ Erros (' + w + ')</button>' : "") + '</div>'
}

/* =====================  3) HOJE: um check-in só  ===================== */
var _allB = all;
all = function (d) {
  var L = _allB(d), k = K(d);
  if (k >= S.org2) { var i = 0; for (var p in ROT) ROT[p].forEach(function (t) { L.push({ id: "r" + i, h: "hábito", x: t, c: "self", hab: p }); i++ }) }
  return L
};
var OPEN = null, OPEND = "";
function periodo(h) { var n = parseInt(h); return isNaN(n) ? 3 : n < 12 ? 0 : n < 18 ? 1 : 2 }
function meuDia(d) {
  var k = K(d), c = S.c[k] || {}, a = all(d), NM = ["🌅 Manhã", "☀️ Tarde", "🌙 Noite", "➕ Extras"], g = [[], [], [], []], i;
  a.forEach(function (t) {
    if (t.c == "est" && /^📚/.test(t.x) && t.h != "extra") return;
    var p = t.hab ? (/Manhã/.test(t.hab) ? 0 : /Tarde/.test(t.hab) ? 1 : 2) : periodo(t.h);
    g[p].push(t)
  });
  g.forEach(function (l, p) { l.sort(function (x, y) { return (x.hab ? 1 : 0) - (y.hab ? 1 : 0) || String(x.h).localeCompare(String(y.h)) }) });
  var now = new Date().getHours(), cur = now < 12 ? 0 : now < 18 ? 1 : 2;
  if (!OPEN || OPEND != k) { OPEN = {}; OPEN[cur] = 1; OPEN[3] = 1; OPEND = k }
  var h = "";
  g.forEach(function (l, p) {
    if (!l.length && p == 3) return;
    var n = l.filter(function (t) { return c[t.id] }).length;
    h += '<details ' + (OPEN[p] ? "open" : "") + ' ontoggle="MD_OPEN(' + p + ',this.open)"><summary><b>' + NM[p] + '</b> <span class="pill">' + n + '/' + l.length + '</span></summary><div class="bw"><div class="bar" style="--c:#475B35;width:' + (l.length ? Math.round(n / l.length * 100) : 0) + '%"></div></div>' +
      l.map(function (t) {
        var on = c[t.id];
        return '<div class="t ' + (on ? "d" : "") + '" style="--c:' + (t.hab ? "#C63E4E" : CAT[t.c] ? CAT[t.c][1] : "#475B35") + '" onclick="tg(\'' + k + '\',\'' + t.id + '\')"><span class="ck">' + (on ? "✓" : "") + '</span>' + (t.hab ? "" : '<i>' + t.h + '</i>') + '<span>' + t.x + '</span></div>'
      }).join("") + '</details>'
  });
  return '<div class="card"><h2>✅ Check-in de hoje</h2><p class="sm">Tarefas e rotina em uma lista só. O estudo do cursinho está no cartão logo abaixo.</p>' + h + '<div class="row" style="margin-top:8px"><input id="nx" placeholder="Adicionar tarefa extra…"><button class="b" onclick="addX()">+</button></div></div>'
}
window.MD_OPEN = function (p, o) { if (OPEN) OPEN[p] = o ? 1 : 0 };
function pdCard() {
  var o = []; S.pd.forEach(function (x, i) { if (!x.done) o.push([x, i]) });
  return '<div class="card"><h2>📝 Minhas pendências <span class="pill">' + o.length + '</span></h2>' +
    o.map(function (p) { return '<div class="t" style="--c:#C63E4E" onclick="pTog(' + p[1] + ')"><span class="ck"></span><span style="flex:1">' + qe(p[0].t) + '</span></div>' }).join("") +
    '<div class="row"><input id="px" placeholder="Nova pendência…"><button class="b" onclick="pAdd()">+</button></div><p class="sm">Ao marcar, a pendência sai da lista e fica como feita em Pendências.</p></div>'
}
hoje = function () {
  var d = new Date(), k = K(d), p = pct(d), a = all(d), n = a.filter(function (t) { return (S.c[k] || {})[t.id] }).length, streak = 0, x = new Date();
  while (pct(x) >= 70 && streak < 365) { streak++; x.setDate(x.getDate() - 1) }
  return '<div class="hero"><div class="fl">🌹🌿</div><div class="row"><div><h1>Rumo à USP Pinheiros 🩺</h1><p>' + DN[d.getDay()] + ", " + d.toLocaleDateString("pt-BR") + '</p><p>🔥 ' + streak + ' dia(s) seguidos com 70%+</p></div></div></div>' +
    '<div class="card row"><div class="ring" style="background:conic-gradient(var(--p) ' + p * 3.6 + 'deg,var(--bd) 0)"><b>' + p + '%</b></div><div><h2>Meu dia</h2><div class="sm">' + n + ' de ' + a.length + ' itens · ' + (p == 100 ? "Dia perfeito! 🎉" : p >= 50 ? "Mais da metade, continue! 💪" : "Um passo de cada vez ✨") + '</div></div></div>' +
    meuDia(d) + SB() + revCard() + dqCard() + pdCard() +
    '<div class="card"><button class="b" onclick="notif()">⌚ Ativar avisos no celular/relógio</button><p class="sm">Os avisos chegam no horário de cada tarefa com o site aberto.</p></div>'
};

/* aba Pendências = tudo que falta, em um lugar */
function pendView() {
  var L = dueL(), k = hojeK(), atr = [], i;
  S.cf.forEach(function (x, j) { if (!x.done && x.due <= k) atr.push([x, j]) });
  var feitas = S.pd.filter(function (x) { return x.done }).length;
  return HR("✅📝", "Pendências", "Tudo o que falta, em um lugar só") +
    '<div class="card" style="border:2px solid #C63E4E"><h2>🔁 Revisões <span class="pill" style="background:#C63E4E;color:#fff">' + L.length + '</span></h2>' + (L.map(revRow).join("") || '<p class="sm">Nenhuma revisão pendente 🎉</p>') + doneHtml() + '</div>' +
    '<div class="card"><h2>↩️ Estudo atrasado <span class="pill">' + atr.length + '</span></h2>' + (atr.map(function (p) { var x = p[0]; return '<div class="t" style="--c:#620607"><span style="flex:1">' + x.txt + '<br><span class="sm">de ' + x.from.slice(8) + '/' + x.from.slice(5, 7) + '</span></span><button class="b" onclick="cdone(' + p[1] + ')">✅</button><button class="b" onclick="cpost(' + p[1] + ')">➡️</button></div>' }).join("") || '<p class="sm">Nada atrasado 🎉</p>') + (atr.length > 4 ? '<button class="b" onclick="atrLimpar()">🧹 Descartar com mais de 7 dias</button>' : "") + '</div>' +
    '<div class="card"><h2>📝 Minhas pendências</h2>' + S.pd.map(function (x, j) { return [x, j] }).filter(function (p) { return !p[0].done }).map(function (p) { return '<div class="t" style="--c:#C63E4E" onclick="pTog(' + p[1] + ')"><span class="ck"></span><span style="flex:1">' + qe(p[0].t) + '</span><button class="b" onclick="event.stopPropagation();pDel(' + p[1] + ')">✕</button></div>' }).join("") +
    '<div class="row"><input id="px" placeholder="Nova pendência…"><button class="b" onclick="pAdd()">+</button></div></div>' +
    (feitas ? '<details class="card"><summary><b>✅ Feitas</b> <span class="pill">' + feitas + '</span></summary>' + S.pd.map(function (x, j) { return [x, j] }).filter(function (p) { return p[0].done }).map(function (p) { return '<div class="t d" style="--c:#475B35" onclick="pTog(' + p[1] + ')"><span class="ck">✓</span><span style="flex:1">' + qe(p[0].t) + '</span></div>' }).join("") + '<button class="b" onclick="pClr()">Limpar feitas</button></details>' : "")
}

/* =====================  4) MENU EM 6 ÁREAS  ===================== */
var GP = [
  ["hoje", "🌸", "Hoje", [["hoje", "Meu dia"], ["pendencias", "Pendências"]]],
  ["estudar", "🎓", "Estudar", [["cursinho", "Cursinho"], ["materias", "Semana"], ["agenda", "Agenda"], ["foco", "Foco"], ["conteudo", "Programa"]]],
  ["rev", "🔁", "Revisões", [["estudos", "Revisões"]]],
  ["quest", "📝", "Questões", [["questoes", "Questões"], ["graf", "Gráficos"]]],
  ["corpo", "💪", "Corpo", [["treino", "Treino"], ["dieta", "Alimentação"]]],
  ["espaco", "🌷", "Meu espaço", [["cantinho", "Anotações"], ["jardim", "Jardim"], ["leitura", "Leitura"], ["sonhos", "Sonhos"], ["cartas", "Cartas"], ["ajustes", "Ajustes"]]]
];
var LAST = {};
function gOf(t) { for (var i = 0; i < GP.length; i++) for (var j = 0; j < GP[i][3].length; j++) if (GP[i][3][j][0] == t) return GP[i]; return null }
var _goG = go;
go = function (t) { if (t == "rotina") t = "hoje"; var g = gOf(t); if (g) LAST[g[0]] = t; _goG(t) };
window.goG = function (id) { var g = GP.filter(function (x) { return x[0] == id })[0]; go(LAST[id] || g[3][0][0]) };

function navG() {
  var g = gOf(tab), nav = $("#nav"); if (!nav) return;
  nav.innerHTML = GP.map(function (x) { return '<button class="' + (x === g ? "on" : "") + '" onclick="goG(\'' + x[0] + '\')"><span>' + x[1] + '</span>' + x[2] + '</button>' }).join("");
  if (g && g[3].length > 1 && $("#app") && !$("#app").querySelector(".subnav")) {
    $("#app").insertAdjacentHTML("afterbegin", '<div class="subnav">' + g[3].map(function (s) { return '<button class="' + (s[0] == tab ? "on" : "") + '" onclick="go(\'' + s[0] + '\')">' + s[1] + '</button>' }).join("") + '</div>')
  }
}

/* limpeza: ajustes sem a "ordem das abas" (o menu agora é por áreas) */
function limpar2() {
  if (tab == "ajustes") [].slice.call($("#app").children).forEach(function (c) { var e = c.querySelector && c.querySelector("h2"); if (e && /Ordem das abas/.test(e.textContent)) c.remove() })
}

var sty = document.createElement("style");
sty.textContent = ".subnav{display:flex;gap:6px;overflow-x:auto;padding:4px 2px 10px;scrollbar-width:none}.subnav::-webkit-scrollbar{display:none}.subnav button{flex:0 0 auto;border:1px solid var(--bd);background:var(--card);color:var(--tx);border-radius:20px;padding:6px 14px;font:inherit;font-size:13px;cursor:pointer}.subnav button.on{background:var(--p);color:#fff;border-color:var(--p)}" +
  ".plan{border-collapse:collapse;font-size:12px;width:100%}.plan th,.plan td{padding:3px;text-align:center;white-space:nowrap}.plan td:first-child{text-align:left;white-space:normal;min-width:150px;max-width:210px}.cel{border:0;border-radius:8px;padding:5px 6px;font:inherit;font-size:11px;min-width:44px;background:var(--bd);color:var(--tx);cursor:pointer}.cel.ok{background:#475B35;color:#fff}.cel.late{background:#C63E4E;color:#fff}.cel.due{background:#E19184;color:#3a1d22}" +
  "details>summary{cursor:pointer}details .t{margin-top:6px}";
document.head.appendChild(sty);

var _RB = R;
R = function () {
  _RB(); limpar2();
  if (tab == "pendencias") { $("#app").innerHTML = pendView() }
  navG();
  if (tab == "estudos" && $("#rsub")) { rSub(); rPrev() }
};
window.ORG = { dueL: dueL, qBuild: qBuild, gerar: function (o) { return gerar(o) }, qPrompt: qPrompt, GP: GP, state: function () { return { QS: QS, QG: QG } } };
R();
})();
