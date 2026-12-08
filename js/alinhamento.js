/* ===== Alinhamento com o cursinho =====
   "Meu estudo de hoje", Grade semanal, Agenda, Questões de hoje e Guia passam a usar
   as MESMAS matérias e tópicos do cronograma do cursinho (CRON, 44 semanas).
   Para mudar quais matérias caem em cada horário, edite só a tabela GR abaixo. */
(function () {
var CF = window.CRON_F, CR = window.CRON, T0 = window.CRON_START;
var SL = ["07:00", "13:30", "19:00"];
/* matéria de cada bloco (manhã, tarde, noite), segunda a sexta — nomes iguais aos do cursinho */
var GR = {
  1: ["Matemática", "Física", "História"],
  2: ["Química", "Biologia", "Português"],
  3: ["Matemática", "Física", "Geografia"],
  4: ["Química", "Biologia", "Literatura"],
  5: ["Matemática", "Português", "Filosofia/Sociologia"]
};
var EXTRA = ["Exercícios", "Revisão + questões"];

function wkOf(d) { return Math.floor((new Date(K(d) + "T12:00") - new Date(T0 + "T12:00")) / 604800000) + 1 }
function inRange(w) { return w >= 1 && w <= CR.length }
function topics(w, fi) { return (CR[w - 1] && CR[w - 1][fi] ? CR[w - 1][fi] : "").split(";").map(function (t) { return t.trim() }).filter(Boolean) }

/* Divide os tópicos da semana de cada matéria entre os blocos dela (na ordem do cursinho).
   Se há mais blocos que tópicos, os blocos que sobram viram exercícios e revisão. */
var cache = {};
function plano(w) {
  if (cache[w]) return cache[w];
  var res = {}, pos = {};
  for (var dw = 1; dw <= 5; dw++) SL.forEach(function (h, i) { var fi = CF.indexOf(GR[dw][i]); (pos[fi] = pos[fi] || []).push([dw, h]) });
  CF.forEach(function (_, fi) {
    var P = pos[fi] || [], tp = topics(w, fi), n = tp.length, k = P.length, r = 0;
    P.forEach(function (p, i) {
      var it = [], rev = -1, j;
      if (n >= k) { for (j = Math.floor(i * n / k); j < Math.floor((i + 1) * n / k); j++) it.push({ k: w + "|" + fi + "|" + j, t: tp[j] }) }
      else if (i < n) it.push({ k: w + "|" + fi + "|" + i, t: tp[i] });
      else { rev = Math.min(r++, EXTRA.length - 1); tp.forEach(function (t, j) { it.push({ k: w + "|" + fi + "|" + j, t: t }) }) }
      res[p[0] + "|" + p[1]] = { fi: fi, s: CF[fi], it: it, rev: rev }
    })
  });
  return cache[w] = res
}
function texto(b) {
  var t = b.it.map(function (x) { return x.t }).join(" · ");
  return b.s + (b.rev >= 0 ? " · " + EXTRA[b.rev] : "") + ": " + (t || "sem tópicos novos no cronograma desta semana")
}

/* B (usado por Questões de hoje, Guia etc.) = matéria + tópicos da semana atual do cursinho */
function syncB() {
  var w = wkOf(new Date()), P = inRange(w) ? plano(w) : null;
  for (var dw = 1; dw <= 5; dw++) B[dw] = SL.map(function (h, i) { var b = P && P[dw + "|" + h]; return b ? texto(b) : GR[dw][i] })
}
syncB();

/* ---------- Meu estudo de hoje / Checklist / atrasados ---------- */
var _tA = tasks;
tasks = function (d) {
  var L = _tA(d), w = d.getDay(), wk = wkOf(d);
  if (w > 0 && w < 6) {
    var P = inRange(wk) ? plano(wk) : null;
    L.forEach(function (t) {
      if (t[2] != "est" || SL.indexOf(t[0]) < 0) return;
      var b = P && P[w + "|" + t[0]];
      t[1] = "📚 " + (b ? texto(b) : GR[w][SL.indexOf(t[0])]) + (t[0] == "19:00" ? " + revisões" : "")
    })
  }
  return L
};

/* marcar o bloco do dia como estudado também marca os tópicos dele (aba Cursinho) e libera as questões */
var _tgB = tg;
tg = function (k, id) {
  _tgB(k, id);
  try {
    var d = new Date(k + "T12:00"), w = d.getDay(), wk = wkOf(d), b;
    if (w > 0 && w < 6 && SL.indexOf(id) >= 0 && inRange(wk)) {
      b = plano(wk)[w + "|" + id];
      var on = !!(S.c[k] || {})[id];
      if (b && b.rev < 0) b.it.forEach(function (x) { if (!!S.cw[x.k] !== on) window.cwTog(x.k) })
    }
  } catch (e) { }
};

/* ---------- Questões "Hoje": só as matérias dos blocos de hoje ---------- */
daySubs = function () {
  var w = new Date().getDay(), o = [], t = K(new Date());
  if (w == 0) return o;
  if (w == 6) return ["Matemática", "Física", "Química", "Biologia", "Humanas"];
  GR[w].forEach(function (s) { var q = QM(s); if (o.indexOf(q) < 0) o.push(q) });
  S.r.forEach(function (r) { if (r.d == t) o.push(QM(r.t.split(":")[0])) });
  return o
};

/* ---------- Grade semanal (aba Matérias) ---------- */
var gw = null, HS = { 6: ["08:30", "13:30", "17:30"], 0: ["10:00", "15:30", "19:00"] };
GRADE = function () {
  var cur = wkOf(new Date()), n = CR.length, td = new Date().getDay(), h = "", ini = new Date(T0 + "T12:00");
  if (gw == null) gw = Math.max(1, Math.min(n, cur));
  ini.setDate(ini.getDate() + 7 * (gw - 1));
  var P = plano(gw);
  [1, 2, 3, 4, 5, 6, 0].forEach(function (x) {
    var l = "", hoje = x == td && gw == cur;
    if (x > 0 && x < 6) SL.forEach(function (hh) {
      var b = P[x + "|" + hh], tp = "";
      b.it.forEach(function (z) { tp += '<div class="sm" style="margin:2px 0">' + (S.cw[z.k] ? "✅ " : "• ") + qe(z.t) + '</div>' });
      l += '<div style="margin:6px 0"><b>' + hh + '</b> · <b>' + qe(b.s) + '</b>' + (b.rev >= 0 ? ' <span class="pill">' + EXTRA[b.rev] + '</span>' : '') + (tp ? '<br>' + tp : '<br><span class="sm">sem tópicos novos esta semana</span>') + '</div>'
    });
    else HS[x].forEach(function (hh, i) { l += '<div style="margin:6px 0"><b>' + hh + '</b> · ' + qe(B[x][i]) + '</div>' });
    h += '<div class="mes ' + (hoje ? "on" : "") + '"><b>' + DN[x] + (hoje ? " · hoje" : "") + '</b>' + l + '</div>'
  });
  return '<div class="card"><div class="row" style="justify-content:space-between"><button class="b" onclick="gwG(-1)">‹</button><h2 style="margin:0">🕐 Grade semanal · Semana ' + gw + '/' + n + '</h2><button class="b" onclick="gwG(1)">›</button></div>' +
    '<p class="sm">📍 Semana do cursinho que começa em ' + ini.toLocaleDateString("pt-BR") + (gw == cur ? " (semana atual)" : "") + '. Matérias e tópicos iguais aos da aba Cursinho. Quando uma matéria tem mais blocos que tópicos, os blocos extras viram exercícios e revisão.</p>' + h + '</div>'
};
window.gwG = function (d) { gw = Math.max(1, Math.min(CR.length, (gw == null ? 1 : gw) + d)); R() };

/* ---------- Agenda: "Estudo do dia" do dia selecionado ---------- */
var _agA = agenda;
agenda = function () {
  var h = _agA(), dd = new Date(cd + "T12:00"), dw = dd.getDay(), wk = wkOf(dd);
  if (dw < 1 || dw > 5 || !inRange(wk)) return h;
  var P = plano(wk), sp = "";
  SL.forEach(function (hh, j) { sp += '<div class="t" style="--c:' + TC[(j + 1) % 6] + '"><i>' + hh + '</i><span><b>📚</b> ' + qe(texto(P[dw + "|" + hh])) + '</span></div>' });
  return h.replace(/(<h2>📚 Estudo do dia<\/h2>)[\s\S]*?(?=<h3 style="margin:8px 0 0">Revisões do método espiral|<p class="sm">Sem revisões neste dia)/, function (m, a) { return a + sp })
};

window.PLANO_CURSINHO = plano;
window.CURSINHO_API = { wkOf: wkOf, inRange: inRange, topics: topics, plano: plano, texto: texto, GR: GR, SL: SL };

/* ===================== ORGANIZAÇÃO: um cronograma só (o do cursinho) ===================== */

/* 1) Marcar um tópico do cursinho também agenda as revisões (1, 7, 30 e 90 dias) */
var _cwT = window.cwTog;
window.cwTog = function (k) {
  _cwT(k);
  try {
    var p = k.split("|"), fi = +p[1], t = topics(+p[0], fi)[+p[2]];
    if (!t) return;
    var nm = CF[fi] + ": " + t, on = !!S.cw[k], i;
    S.rw = S.rw || {};
    if (on && !S.rw[k]) { S.r.push({ t: nm, d: K(new Date()), k: {} }); S.rw[k] = 1; sv(); R() }
    else if (!on && S.rw[k]) {
      i = S.r.findIndex(function (r) { return r.t == nm && !Object.keys(r.k || {}).length });
      if (i >= 0) S.r.splice(i, 1);
      delete S.rw[k]; sv(); R()
    }
  } catch (e) { }
};

/* 2) Card "Meu estudo de hoje": só os blocos do cursinho; aulas extras ficam em card separado */
var ATR_ALL = false;
window.atrAll = function () { ATR_ALL = !ATR_ALL; R() };
window.atrLimpar = function () {
  var lim = new Date(); lim.setDate(lim.getDate() - 7); lim = K(lim);
  var n = S.cf.filter(function (x) { return !x.done && x.from < lim }).length;
  if (!n || !confirm("Descartar " + n + " item(ns) de estudo atrasados há mais de 7 dias? Eles saem da lista.")) return;
  S.cf.forEach(function (x) { if (!x.done && x.from < lim) x.done = true }); sv(); R()
};
SB = function () {
  carry();
  var d = new Date(), k = K(d), c = S.c[k] || {}, h = "", n = 0, tot = 0, np = 0, w = wkOf(d), ex = "", st = null;
  var atr = [];
  S.cf.forEach(function (x, i) { if (!x.done && x.due <= k) atr.push([x, i]) });
  np = atr.length;
  (ATR_ALL ? atr : atr.slice(-4)).forEach(function (p) {
    var x = p[0], i = p[1];
    h += '<div class="t" style="--c:#620607"><span style="flex:1">↩️ ' + x.txt + '<br><span class="sm">de ' + DN[new Date(x.from + "T12:00").getDay()] + ' ' + x.from.slice(8) + '/' + x.from.slice(5, 7) + '</span></span><button class="b" onclick="cdone(' + i + ')">✅</button><button class="b" onclick="cpost(' + i + ')">➡️</button></div>'
  });
  if (np > 4) h += '<div class="row" style="margin:4px 0"><button class="b" onclick="atrAll()">' + (ATR_ALL ? "Mostrar menos" : "Ver todos os " + np + " atrasados") + '</button><button class="b" onclick="atrLimpar()">🧹 Descartar com mais de 7 dias</button></div>';
  stu(d).forEach(function (b) {
    var on = c[b[0]], sk = S.sk[k + b[0]]; tot++; if (on) n++;
    h += '<div class="t ' + (on ? "d" : "") + '" style="--c:#475B35"><span style="flex:1">' + b[0] + ' · ' + b[1] + (sk ? ' <span class="sm">(passou para amanhã)</span>' : '') + '</span>' + (sk ? "" : '<button class="b" onclick="tg(\'' + k + '\',\'' + b[0] + '\')">' + (on ? "↩️" : "✅") + '</button>') + (on || sk ? "" : '<button class="b" onclick="bpost(\'' + b[0] + '\')">➡️</button>') + '</div>'
  });
  if (!tot && !np) h = '<p class="sm">Hoje não tem blocos de estudo. Aproveite o descanso 😌</p>';
  S.cr.forEach(function (x, i) {
    if (x.d == k || (x.d < k && !x.done)) ex += '<div class="t ' + (x.done ? "d" : "") + '" style="--c:#475B35" onclick="crTog(' + i + ')"><span class="ck">' + (x.done ? "✓" : "") + '</span><span style="flex:1"><span class="pill">' + qe(x.m) + '</span> ' + qe(x.t) + '</span></div>'
  });
  if (inRange(w)) {
    var a = 0, z = 0; CF.forEach(function (_, fi) { topics(w, fi).forEach(function (_, i) { z++; if (S.cw[w + "|" + fi + "|" + i]) a++ }) });
    st = [a, z]
  }
  return '<div class="card"><h2>📚 Meu estudo de hoje <span class="pill" style="background:' + (np ? "#620607" : "#475B35") + ';color:#fff">' + (np ? np + " atrasado(s) · " : "") + n + '/' + tot + '</span></h2>' + h +
    '<p class="sm">Os blocos vêm do cronograma do cursinho. ✅ estudei (marca os tópicos e agenda as revisões) · ➡️ passar para amanhã · ↩️ atrasado de outro dia.</p></div>' +
    (ex ? '<div class="card"><h2>➕ Aulas extras de hoje</h2>' + ex + '</div>' : '') +
    (st ? '<div class="card"><h2>📅 Semana ' + w + ' do cursinho <span class="pill">' + st[0] + '/' + st[1] + '</span></h2><div class="bw"><div class="bar" style="--c:#475B35;width:' + Math.round(st[0] / st[1] * 100) + '%"></div></div><button class="b" onclick="cwHoje()">Abrir tópicos da semana</button></div>' : '')
};

/* 3) Limpeza visual: some o que era da rotina antiga e repetia o cursinho */
function cardH(c) { var e = c.querySelector("h2"); return e ? e.textContent : "" }
function swap(a, b) {
  var tw = document.createTreeWalker($("#app"), NodeFilter.SHOW_TEXT), n, L = [];
  while ((n = tw.nextNode())) if (n.nodeValue.indexOf(a) >= 0) L.push(n);
  L.forEach(function (x) { x.nodeValue = x.nodeValue.split(a).join(b) })
}
function limpar() {
  var app = $("#app"); if (!app) return;
  var kids = [].slice.call(app.children), cut = false;
  if (tab == "hoje") {
    kids.forEach(function (c) { if (/Por onde começar/.test(cardH(c))) c.remove() });
    kids.forEach(function (c) {
      if (/Checklist de hoje/.test(cardH(c))) [].slice.call(c.querySelectorAll(".t")).forEach(function (r) {
        if (/^\s*(07:00|13:30|19:00)\s*📚/.test(r.textContent.replace(/\s+/g, " "))) r.remove()
      })
    });
    swap("em Conteúdo volta aqui", "em Cursinho (ou no bloco de hoje) volta aqui")
  }
  if (tab == "materias") kids.forEach(function (c) {
    if (/Conteúdos para marcar/.test(c.textContent) && c.tagName == "H2") cut = true;
    if (cut || /Onde focar|Prioridades de estudo/.test(cardH(c))) c.remove()
  });
  if (tab == "estudos") {
    kids.forEach(function (c) { if (/Calendário do ano/.test(cardH(c))) c.remove() });
    swap("em Conteúdo", "na aba Cursinho (ou no bloco de hoje)")
  }
  if (tab == "cursinho") {
    kids.forEach(function (c) { if (/Colar a semana do cursinho/.test(cardH(c))) c.remove() });
    swap("Adicione abaixo o que o cursinho passou.", "Use abaixo só para aulas extras, fora do cronograma.");
    swap("Seu cronograma de verdade: marque o que estudou e as questões aparecem", "O cronograma do cursinho é o único: marque o que estudou e as revisões e questões aparecem")
  }
}

/* 4) Aba Conteúdo (programa antigo) sai do menu; os dados ficam guardados e dá para reativar em Ajustes */
if (!S.org1) { S.org1 = 1; if (S.hid.indexOf("conteudo") < 0) window.tHide("conteudo"); sv() }

var _RA = R;
R = function () { syncB(); _RA(); limpar() };
R();
})();
