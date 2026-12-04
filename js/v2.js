/* ===== v2: cursinho, questões por tópico estudado, espaço pessoal, ordem editável, foco que corre sozinho ===== */
(function () {
var N = function (s) { return String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase() };
var X = function (s) { return qe(s == null ? "" : s) };
var r = function (n) { return Math.floor(Math.random() * n) };
var fm = function (x) { return String(x).replace(".", ",") };
var dt = function (d) { return new Date(d + "T12:00").toLocaleDateString("pt-BR") };
var sup = ["⁰", "¹", "²", "³", "⁴", "⁵"];
["cr", "gq", "nt", "ct", "pd"].forEach(function (k) { S[k] = S[k] || [] });
S.gd = S.gd || {}; S.cw = S.cw || {}; S.co = S.co || {}; S.ord = S.ord || []; S.hid = S.hid || [];

/* ---------- 1. Treino: tira a passada da quarta ---------- */
[3].forEach(function (w) { W[w].e = W[w].e.filter(function (e) { return !/passada/i.test(e) }) });

/* ---------- 2. Rotina nova ---------- */
ROT = {
  "🌅 Manhã": ["Skin care: vitamina C, protetor solar, óleo capilar, tônico capilar, creme corporal, desodorante 🧴", "Massagem facial – desinchar", "Água em jejum 500 ml 💦", "Tomar psyllium", "Café das meninas", "Arrumar as camas", "Pegar água e pôr no escritório", "Soltar o Bydu 🐶", "Verificar calendário 🗓️", "Devocional 📚 Bíblia 📗", "Estudar a música 🎵", "Orar 🙏"],
  "☀️ Tarde": ["20 min de sono antes ou depois do almoço 😴🥱", "Orar antes de almoçar 🙏", "Tratar do Bydu", "Escovar os dentes pós-almoço", "Encher a garrafa de água depois do almoço"],
  "🌙 Noite": ["Colocar touca neuro, óleo capilar e tônico", "Assistir um filme, Friends em inglês ou ler 🍿", "Fazer bike 🚴‍♀️"]
};

/* ---------- 3. Dieta: mais opções (6 por refeição, 3 aparecem por dia) ---------- */
[["Crepioca de queijo + fruta", "Cuscuz com ovo + café com leite", "Overnight oats (aveia, iogurte, chia) + banana"],
 ["Maçã + castanhas", "Pão integral com pasta de amendoim", "Vitamina de banana com aveia"],
 ["Strogonoff de frango fit + arroz + salada", "Carne assada + mandioca cozida + legumes", "Omelete recheada + arroz + feijão + salada"],
 ["Tapioca com frango desfiado", "Mix de castanhas + fruta", "Iogurte grego + granola + mel"],
 ["Sopa de legumes com frango desfiado", "Tilápia grelhada + legumes + arroz", "Carne moída com abobrinha + purê"],
 ["Leite morno + banana", "Iogurte + chia", "Chá + torrada integral com queijo"]
].forEach(function (e, i) { M2[i][1] = M2[i][1].concat(e) });
dieta2 = function () {
  var d = new Date(), k = K(d), c = S.c[k] || {}, h = "";
  M2.forEach(function (m, i) {
    var o = (d.getDay() + i) % m[1].length, tr = m[1].filter(function (_, j) { return j != o }).join(" · ");
    h += '<div class="t ' + (c["m" + i] ? "d" : "") + '" style="--c:#E19184" onclick="tg(\'' + k + '\',\'m' + i + '\')"><span class="ck">' + (c["m" + i] ? "✓" : "") + '</span><span><b>' + m[0] + '</b><br>' + m[1][o] + '<br><span class="sm">Outras opções: ' + tr + '</span></span></div>'
  });
  return HR("🥗🍓", "Alimentação", "6 opções por refeição, muda a cada dia") + '<div class="card"><p class="sm" style="line-height:1.7">60 kg · 1,64 m → IMC ≈ 22,3<br>🔥 ≈ 1.900–2.100 kcal · 🥩 100–110 g de proteína · 💧 2–2,5 L de água</p></div><div class="card"><h2>Hoje</h2>' + h + '</div><div class="card"><p class="sm">Comer pouco atrapalha músculo, estudo e memória. Confirme com uma nutricionista.</p></div>'
};

/* ---------- 4. Banco de questões (nível vestibular federal) + geradores ---------- */
var QT = {};
function add(it, k) { Q.push(it); QT[Q.length - 1] = new RegExp(k) }
function mk(m, q, o, e) { var c = o[0], a = o.slice(), i = a.length, j, t; while (--i > 0) { j = r(i + 1); t = a[i]; a[i] = a[j]; a[j] = t } return [m, q, a, a.indexOf(c), e] }
var BK = [
["Física", "Um carro A move-se a 20 m/s constantes. No instante t = 0 ele está 100 m atrás de um carro B, que parte do repouso com aceleração constante de 2 m/s², na mesma direção e sentido. Sobre o encontro, é correto afirmar que:", ["os carros se encontram uma única vez, em t = 10 s, quando suas velocidades são iguais", "os carros nunca se encontram", "os carros se encontram em t = 5 s e em t = 15 s", "os carros se encontram em t = 20 s"], "20t = 100 + t² ⇒ (t − 10)² = 0. Raiz dupla: A só encosta em B em t = 10 s, com ambos a 20 m/s.", "movimento uniformemente|torricelli|cinematica|velocidade media|aceleracao"],
["Física", "Um bloco de 2 kg está sobre um plano inclinado liso de 30° e é ligado por fio ideal, através de uma polia ideal, a um bloco de 3 kg pendurado verticalmente (g = 10 m/s²). A aceleração do sistema e a tração no fio valem:", ["4 m/s² e 18 N", "6 m/s² e 12 N", "4 m/s² e 12 N", "5 m/s² e 15 N"], "a = (3·10 − 2·10·sen30°)/5 = 4 m/s². T = 3·(10 − 4) = 18 N.", "newton|plano inclinado|dinamica|tracao"],
["Física", "Misturam-se 300 g de água a 80 °C e 200 g de água a 20 °C. A seguir, adicionam-se 100 g de gelo a 0 °C (c = 1 cal/g·°C; L = 80 cal/g). Desprezando perdas, a temperatura final é, aproximadamente:", ["33,3 °C", "40 °C", "28 °C", "22 °C"], "Primeira mistura: 56 °C. Há calor de sobra para fundir o gelo (8000 cal): 500(56 − T) = 8000 + 100T ⇒ T ≈ 33,3 °C.", "calor|calorimetria|termologia|equilibrio termico"],
["Física", "Um resistor de 4 Ω é associado em série com dois resistores em paralelo, de 6 Ω e 3 Ω, e o conjunto é ligado a uma fonte de 12 V. A corrente no resistor de 6 Ω e a potência total dissipada são:", ["2/3 A e 24 W", "1 A e 24 W", "2/3 A e 12 W", "2 A e 48 W"], "Req = 4 + 2 = 6 Ω; i = 2 A; V no paralelo = 4 V; i(6 Ω) = 4/6 = 2/3 A; P = 12·2 = 24 W.", "resistencia|corrente|eletricidade|ohm|potencia|resistores"],
["Química", "Em um reator, 28 g de N₂ reagem com 9 g de H₂ para formar NH₃ (N = 14; H = 1), com rendimento de 50%. A massa de NH₃ obtida é:", ["17 g", "34 g", "8,5 g", "51 g"], "N₂ = 1 mol; H₂ = 4,5 mol (excesso). Limitante: N₂ → 2 mol de NH₃ = 34 g. Com 50%: 17 g.", "estequiometria|reagente limitante|rendimento|mol|calculos"],
["Química", "Uma solução 0,1 mol/L de um ácido fraco HA (Ka = 1·10⁻⁵) tem pH ≈ 3. Se for diluída 100 vezes com água, o pH passa a ser, aproximadamente:", ["4", "5", "3,5", "6"], "[H⁺] = √(Ka·C) = √(10⁻⁵·10⁻³) = 10⁻⁴ ⇒ pH 4 (e não 5: o ácido fraco ioniza mais ao ser diluído).", "\\bph\\b|equilibrio ionico|ka e kb|ionizacao|acidos"],
["Química", "Uma corrente de 9,65 A circula por 1000 s por uma solução de CuSO₄ (Cu = 63,5; 1 F = 96500 C). A massa de cobre depositada no cátodo é, aproximadamente:", ["3,2 g", "6,4 g", "1,6 g", "0,3 g"], "Q = 9650 C ⇒ 0,1 mol de e⁻; Cu²⁺ + 2e⁻ → Cu ⇒ 0,05 mol ⇒ 3,175 g.", "eletrolise|eletroquimica|pilha"],
["Química", "Dados: C(s) + O₂ → CO₂, ΔH = −394 kJ/mol; H₂ + ½O₂ → H₂O(l), ΔH = −286 kJ/mol; CH₄ + 2O₂ → CO₂ + 2H₂O(l), ΔH = −890 kJ/mol. A entalpia de formação do CH₄ é:", ["−76 kJ/mol", "+76 kJ/mol", "−1856 kJ/mol", "−890 kJ/mol"], "C + 2H₂ → CH₄: ΔH = −394 + 2(−286) − (−890) = −76 kJ/mol.", "hess|entalpia|termoquimica"],
["Biologia", "Um casal normal tem um filho albino (caráter autossômico recessivo). Qual a probabilidade de os dois próximos filhos serem um normal e um albino, em qualquer ordem?", ["3/8", "3/16", "1/8", "9/16"], "Pais Aa × Aa: P(normal) = 3/4; P(albino) = 1/4. Duas ordens possíveis: 2·(3/4)(1/4) = 3/8.", "mendel|heredograma|genetica|probabilidade em genetica"],
["Biologia", "A fermentação lática rende cerca de 2 ATP por glicose, contra ~30 da respiração aeróbica. Isso ocorre porque, na fermentação:", ["não há cadeia respiratória nem fosforilação oxidativa; o NADH é apenas reoxidado a NAD⁺", "o piruvato é totalmente oxidado a CO₂", "a glicólise só acontece na presença de O₂", "o ciclo de Krebs ocorre, mas sem NAD⁺"], "Sem aceptor final de elétrons (O₂), a maior parte do ATP, gerada na cadeia respiratória, não é produzida.", "respiracao|glicolise|krebs|fermentacao|metabolismo"],
["Biologia", "Em uma população em equilíbrio de Hardy-Weinberg, 16% dos indivíduos têm fenótipo recessivo. A frequência de heterozigotos é:", ["48%", "24%", "36%", "60%"], "q² = 0,16 ⇒ q = 0,4; p = 0,6; 2pq = 0,48.", "hardy|populac|evolucao|selecao"],
["Biologia", "A fita molde de um gene é 3'-TAC GGA TTC-5'. O RNAm transcrito, de 5' para 3', é:", ["5'-AUG CCU AAG-3'", "5'-UAC GGA UUC-3'", "5'-ATG CCT AAG-3'", "3'-AUG CCU AAG-5'"], "Pareamento antiparalelo, com U no lugar de T: 5'-AUG CCU AAG-3'.", "transcricao|traducao|dna|sintese proteica|codigo genetico"],
["Matemática", "Uma PG de razão positiva tem a₁ + a₂ = 12 e a₂ + a₃ = 36. O valor de a₅ é:", ["243", "81", "162", "729"], "a₂ + a₃ = q(a₁ + a₂) ⇒ q = 3; a₁ = 3; a₅ = 3·3⁴ = 243.", "progress|\\bpa\\b|\\bpg\\b"],
["Matemática", "Quantos anagramas da palavra VESTIBULAR começam por consoante e terminam por vogal?", ["967.680", "1.451.520", "1.209.600", "483.840"], "6 consoantes × 4 vogais × 8! = 24 · 40320 = 967.680.", "combinatoria|permutacao|arranjo|combinacao|principio fundamental|anagrama"],
["Matemática", "Um capital rende 10% ao ano a juros compostos. Dados log 2 = 0,30 e log 11 = 1,04, o tempo, em anos, para o capital dobrar é:", ["7,5", "10", "5", "15"], "1,1ⁿ = 2 ⇒ n = log2 / (log11 − 1) = 0,30/0,04 = 7,5.", "juros|exponencial|logaritmo|financeira"],
["Matemática", "A urna A tem 3 bolas brancas e 2 pretas; a urna B tem 1 branca e 4 pretas. Escolhe-se uma urna ao acaso e dela retira-se uma bola, que é branca. A probabilidade de ela ter vindo da urna A é:", ["3/4", "3/5", "1/2", "3/10"], "P(A e branca) = 3/10; P(branca) = 4/10 ⇒ P(A | branca) = 3/4.", "probabilidade"]
];
BK.forEach(function (b) { add(mk(b[0], b[1], b[2], b[3]), b[4]) });
var GEN = [
[/movimento uniformemente|torricelli|cinematica|aceleracao/, function () {
  var v = [10, 20, 30][r(3)], a = [2, 2.5, 4, 5][r(4)], d = v * v / (2 * a), t = v / a;
  return mk("Física", "Um veículo a " + v * 3.6 + " km/h freia com desaceleração constante e para após percorrer " + fm(d) + " m. Qual o módulo da desaceleração e o tempo de frenagem?", [fm(a) + " m/s²; " + fm(t) + " s", fm(a * 2) + " m/s²; " + fm(t / 2) + " s", fm(a) + " m/s²; " + fm(t * 2) + " s", fm(a / 2) + " m/s²; " + fm(t * 2) + " s"], "v² = 2·a·d ⇒ a = " + fm(a) + " m/s²; t = v/a = " + fm(t) + " s.")
}],
[/progress|\bpa\b|\bpg\b/, function () {
  var a = 2 + r(5), q = 2 + r(4), n = [10, 12, 15, 20][r(4)], s = n * (2 * a + (n - 1) * q) / 2;
  return mk("Matemática", "Em uma PA de primeiro termo " + a + " e razão " + q + ", qual a soma dos " + n + " primeiros termos?", [s, s + n, s - n, s + 2 * n].map(String), "Sₙ = n(2a₁ + (n − 1)r)/2 = " + s + ".")
}],
[/\bph\b|acid|equilibrio ionico/, function () {
  var a = 1 + r(2), b = 1 + r(3);
  return mk("Química", "Uma solução de HCl 1·10⁻" + sup[a] + " mol/L é diluída " + Math.pow(10, b).toLocaleString("pt-BR") + " vezes com água. O pH final é:", [String(a + b), String(a + b - 1), String(a + b + 1), "7"], "Ácido forte: [H⁺] = 10⁻" + sup[a + b] + " ⇒ pH = " + (a + b) + ".")
}]
];
S.gq.forEach(function (g) { add(g.q, g.k) });

function stud() {
  var o = [], k, m; S.t = S.t || {};
  for (k in S.t) if (S.t[k] && (m = /^c(.+?)(\d+)_(\d+)$/.exec(k)) && D[m[1]] && D[m[1]][+m[2]]) o.push(N(m[1] + " " + D[m[1]][+m[2]][1].split("|")[+m[3]].slice(1)));
  S.cr.forEach(function (c) { if (c.done) o.push(N(c.m + " " + c.t)) });
  for (k in S.cw) if (S.cw[k] && (m = cwTx(k))) o.push(N(m));
  return o
}
function isSt(i) { var x = QT[i], s; if (!x) return false; s = stud(); return s.some(function (z) { return x.test(z) }) }
var _qm = qmatch;
qmatch = function (q, i) { if (qf == "Estudei") return isSt(i) && (!qw || S.q[i] === 0); return _qm(q, i) };
var _qq = questoes;
questoes = function () {
  var h = _qq().replace('<button class="pill"', '<button class="pill" style="border:0;cursor:pointer;' + (qf == "Estudei" ? "background:var(--p);color:#fff" : "") + '" onclick="qs(\'Estudei\')">📌 Do que estudei</button><button class="pill"');
  if (qf == "Estudei") { var n = 0; Q.forEach(function (_, i) { if (isSt(i)) n++ }); h = h.replace('<div class="card">', '<div class="card"><h2>📌 Do que você estudou</h2><p class="sm">' + (n ? n + " questões ligadas aos tópicos que você marcou (Cursinho ou Conteúdo). Cada tópico marcado também gera variações novas." : "Marque um assunto como estudado (aba Cursinho ou Conteúdo) e as questões sobre ele aparecem aqui.") + '</p></div><div class="card">') }
  return h
};
function msg(t) {
  var e = document.createElement("div"); e.className = "card"; e.style.cssText = "position:fixed;left:12px;right:12px;bottom:150px;z-index:40;margin:0";
  e.innerHTML = '<span class="sm">' + X(t) + '</span> <button class="b" onclick="this.parentNode.remove();qest()">Treinar agora</button>';
  document.body.appendChild(e); setTimeout(function () { e.remove() }, 7000)
}
function gen(s) {
  var n = N(s), g = 0, b = 0, key = n + K(new Date()), i;
  if (!S.gd[key]) { S.gd[key] = 1; GEN.forEach(function (x) { if (x[0].test(n)) { var it = x[1](); S.gq.push({ q: it, k: x[0].source }); add(it, x[0].source); g++ } }) }
  for (i in QT) if (QT[i].test(n) && S.q[i] === undefined) b++;
  sv(); if (g + b) msg("📝 " + (g + b) + " questão(ões) liberada(s) sobre " + s)
}
var _ts = ts;
ts = function (k) {
  var was = (S.t || {})[k], m; _ts(k);
  if (!was && S.t[k] && (m = /^c(.+?)(\d+)_(\d+)$/.exec(k)) && D[m[1]]) gen(m[1] + " " + D[m[1]][+m[2]][1].split("|")[+m[3]].slice(1))
};

/* ---------- 5. Cursinho: cronograma que você mesma preenche ---------- */
var crd = K(new Date()), SUBJ = Object.keys(PD).concat(["Outra"]);
function crItem(c) {
  var i = S.cr.indexOf(c);
  return '<div class="t ' + (c.done ? "d" : "") + '" style="--c:#475B35" onclick="crTog(' + i + ')"><span class="ck">' + (c.done ? "✓" : "") + '</span><span style="flex:1"><span class="pill">' + X(c.m) + '</span> ' + X(c.t) + '</span>' + (c.d < K(new Date()) && !c.done ? '<button class="b" onclick="event.stopPropagation();crMove(' + i + ')">hoje</button>' : '') + '<button class="b" onclick="event.stopPropagation();crDel(' + i + ')">✕</button></div>'
}
function cursinho() {
  var t = K(new Date()), l = "", at = "", n = 0, tot = 0, o = SUBJ.map(function (s) { return "<option>" + s + "</option>" }).join("");
  S.cr.forEach(function (c) { if (c.d == crd) { l += crItem(c); tot++; if (c.done) n++ } else if (crd == t && c.d < t && !c.done) at += crItem(c) });
  return HR("🎓📖", "Cursinho", "Seu cronograma de verdade: marque o que estudou e as questões aparecem") + WKC() +
    '<div class="card"><h2>➕ Aulas extras ou fora do cronograma</h2><p class="sm">Use a data e o campo abaixo.</p></div>' +
    '<div class="card"><div class="row"><input type="date" value="' + crd + '" onchange="crD(this.value)"><button class="b" onclick="crD(\'' + t + '\')">Hoje</button></div></div>' +
    '<div class="card"><h2>📚 ' + dt(crd) + ' <span class="pill">' + n + '/' + tot + '</span></h2>' + (l || '<p class="sm">Nada neste dia ainda. Adicione abaixo o que o cursinho passou.</p>') +
    '<select id="crm">' + o + '</select><div class="row"><input id="crt" placeholder="Assunto da aula (ex: Cinemática – MUV)"><button class="b" onclick="crAdd()">+</button></div>' +
    (n ? '<button class="b" onclick="qest()">📝 Treinar questões do que estudei</button>' : '') + '</div>' +
    (at ? '<div class="card"><h2>↩️ Atrasados</h2>' + at + '</div>' : '') +
    '<div class="card"><h2>📋 Colar a semana do cursinho</h2><p class="sm">Uma linha por aula, no formato Matéria: assunto. Entra no dia escolhido acima.</p><textarea id="crp" rows="5" placeholder="Física: MUV e Torricelli&#10;Química: estequiometria"></textarea><button class="b" onclick="crPaste()">Adicionar tudo</button></div>'
}
Object.assign(window, {
  crD: function (v) { if (v) { crd = v; R() } },
  crAdd: function () { var v = $("#crt").value.trim(); if (!v) return; S.cr.push({ m: $("#crm").value, t: v, d: crd, done: false }); sv(); R() },
  crPaste: function () {
    $("#crp").value.split("\n").forEach(function (s) {
      s = s.trim(); if (!s) return; var p = /^(.{2,30}?)\s*[:\-–]\s*(.+)$/.exec(s), m = "Outra", t = s;
      if (p) { var f = SUBJ.filter(function (x) { return N(x).indexOf(N(p[1]).slice(0, 4)) == 0 })[0]; if (f) { m = f; t = p[2] } }
      S.cr.push({ m: m, t: t, d: crd, done: false })
    }); sv(); R()
  },
  crTog: function (i) { var c = S.cr[i]; c.done = !c.done; sv(); if (c.done) { burst(); gen(c.m + " " + c.t) } R() },
  crDel: function (i) { S.cr.splice(i, 1); sv(); R() },
  crMove: function (i) { S.cr[i].d = K(new Date()); sv(); R() },
  qest: function () { qf = "Estudei"; qi = 0; qa = -1; aa = -1; qw = 0; qall = 0; go("questoes") }
});

/* ---------- 5b. Cronograma semanal do cursinho (semanas 1-20) ---------- */
var CF = window.CRON_F, CR = window.CRON, cwN = Math.max(1, Math.min(CR.length, wkOf(new Date())));
function wkOf(d) { return Math.floor((new Date(K(d) + "T12:00") - new Date(window.CRON_START + "T12:00")) / 604800000) + 1 }
function cwTp(w, f) { return (CR[w - 1] ? CR[w - 1][f].split(";") : []) }
function cwTx(k) { var p = k.split("|"), f = CF[+p[1]], t = cwTp(+p[0], +p[1])[+p[2]]; return t ? f + " " + t : "" }
function wkStat(w) { var n = 0, t = 0; CF.forEach(function (_, f) { cwTp(w, f).forEach(function (_, i) { t++; if (S.cw[w + "|" + f + "|" + i]) n++ }) }); return [n, t] }
function WKC() {
  var st = wkStat(cwN), d = new Date(window.CRON_START + "T12:00"); d.setDate(d.getDate() + 7 * (cwN - 1));
  var h = CF.map(function (f, fi) {
    var l = "", n = 0, tp = cwTp(cwN, fi);
    tp.forEach(function (t, i) { var k = cwN + "|" + fi + "|" + i, on = S.cw[k]; if (on) n++; l += '<div class="t ' + (on ? "d" : "") + '" style="--c:#475B35" onclick="cwTog(\'' + k + '\')"><span class="ck">' + (on ? "✓" : "") + '</span><span>' + X(t) + '</span></div>' });
    return '<details class="card"' + (n < tp.length ? " open" : "") + '><summary><b>' + f + '</b> <span class="pill">' + n + '/' + tp.length + '</span></summary>' + l + '</details>'
  }).join("");
  return '<div class="card"><div class="row" style="justify-content:space-between"><button class="b" onclick="cwG(-1)">‹</button><h2 style="margin:0">Semana ' + cwN + '/44 <span class="pill">' + st[0] + '/' + st[1] + '</span></h2><button class="b" onclick="cwG(1)">›</button></div><p class="sm">Início em ' + d.toLocaleDateString("pt-BR") + (cwN == wkOf(new Date()) ? " · semana atual" : "") + ' · marque cada tópico estudado: as questões aparecem em Questões › 📌 Do que estudei.</p></div>' + h
}
Object.assign(window, {
  cwHoje: function () { cwN = Math.max(1, Math.min(CR.length, wkOf(new Date()))); go("cursinho") },
  cwG: function (d) { cwN = Math.max(1, Math.min(CR.length, cwN + d)); R() },
  cwTog: function (k) { S.cw[k] = !S.cw[k]; sv(); if (S.cw[k]) { burst(); gen(cwTx(k)) } R() }
});
var _SB = SB;
SB = function () {
  var t = K(new Date()), a = S.cr.filter(function (c) { return c.d == t || (c.d < t && !c.done) });
  if (!a.length) return _SB();
  var n = a.filter(function (c) { return c.done }).length;
  return '<div class="card"><h2>📚 Estudo de hoje (cursinho) <span class="pill">' + n + '/' + a.length + '</span></h2>' + a.map(crItem).join("") + '<button class="b" onclick="go(\'cursinho\')">Abrir cronograma</button></div>'
};
var _SB3 = SB;
SB = function () { var w = wkOf(new Date()), st = w >= 1 && w <= CR.length ? wkStat(w) : null; return _SB3() + (st ? '<div class="card"><h2>📅 Semana ' + w + ' do cursinho <span class="pill">' + st[0] + '/' + st[1] + '</span></h2><div class="bw"><div class="bar" style="--c:#475B35;width:' + Math.round(st[0] / st[1] * 100) + '%"></div></div><button class="b" onclick="cwHoje()">Abrir tópicos da semana</button></div>' : '') };
var _t9 = tasks;
tasks = function (d) {
  var L = _t9(d), k = K(d), n = 0;
  if (S.cr.some(function (c) { return c.d == k }) || (wkOf(d) >= 1 && wkOf(d) <= CR.length)) L.forEach(function (t) { if (t[2] == "est" && /^📚/.test(t[1]) && /^(07:00|13:30|19:00|08:30|17:30)$/.test(t[0])) t[1] = "📚 Estudo do cursinho – bloco " + (++n) });
  return L
};

/* ---------- 6. Meu espaço, cartas para Deus, pendências ---------- */
var KIND = { "Anotação": ["📝", "#f3e3c8"], "Sentimento": ["💗", "#f6c5ba"], "Curiosidade": ["💡", "#d9e3c0"] }, nf = "Todas";
function cantinho() {
  var h = "", f = ["Todas"].concat(Object.keys(KIND)).map(function (k) { return '<button class="pill" style="border:0;cursor:pointer;' + (k == nf ? "background:var(--p);color:#fff" : "") + '" onclick="nF(\'' + k + '\')">' + k + '</button>' }).join("");
  S.nt.forEach(function (x, i) { if (nf == "Todas" || x.k == nf) h += '<div class="nq" style="background:' + KIND[x.k][1] + '"><b>' + KIND[x.k][0] + ' ' + x.k + '</b><br><span style="white-space:pre-wrap">' + X(x.t) + '</span><br><small>' + dt(x.d) + '</small><button class="xb" onclick="nDel(' + i + ')">✕</button></div>' });
  return HR("🌷💭", "Meu espaço", "Anotações, sentimentos e curiosidades") + '<div class="card"><select id="nk">' + Object.keys(KIND).map(function (k) { return "<option>" + k + "</option>" }).join("") + '</select><textarea id="nx2" rows="3" placeholder="Escreva aqui…"></textarea><button class="b" onclick="nAdd()">Guardar quadradinho</button></div><div class="card">' + f + '<div class="g" style="margin-top:10px">' + (h || '<p class="sm">Nada por aqui ainda.</p>') + '</div></div>'
}
function cartas() {
  var h = ""; S.ct.map(function (c, i) { return [c, i] }).sort(function (a, b) { return a[0].d < b[0].d ? 1 : -1 }).forEach(function (p) { h += '<div class="card"><b>✉️ ' + dt(p[0].d) + '</b><button class="xb" onclick="cDel(' + p[1] + ')">✕</button><p style="white-space:pre-wrap;line-height:1.6;margin:8px 0 0">' + X(p[0].t) + '</p></div>' });
  return HR("✉️🕊️", "Cartas para Deus", "Escreva, date e guarde") + '<div class="card"><input type="date" id="cdt" value="' + K(new Date()) + '"><textarea id="ctx" rows="7" placeholder="Querido Deus…"></textarea><button class="b" onclick="cAdd()">Guardar carta</button></div>' + (h || '<div class="card"><p class="sm">Suas cartas aparecem aqui.</p></div>')
}
function pendencias() {
  var h = "", n = 0; S.pd.forEach(function (x, i) { if (x.done) n++; h += '<div class="t ' + (x.done ? "d" : "") + '" style="--c:#C63E4E" onclick="pTog(' + i + ')"><span class="ck">' + (x.done ? "✓" : "") + '</span><span style="flex:1">' + X(x.t) + '</span><button class="b" onclick="event.stopPropagation();pDel(' + i + ')">✕</button></div>' });
  return HR("✅📝", "Pendências", "Tudo o que falta resolver") + '<div class="card"><div class="row"><input id="px" placeholder="Nova pendência…"><button class="b" onclick="pAdd()">+</button></div>' + (h || '<p class="sm">Sem pendências 🎉</p>') + (n ? '<button class="b" onclick="pClr()">Limpar concluídas (' + n + ')</button>' : '') + '</div>'
}
Object.assign(window, {
  nF: function (k) { nf = k; R() },
  nAdd: function () { var v = $("#nx2").value.trim(); if (v) { S.nt.unshift({ k: $("#nk").value, t: v, d: K(new Date()) }); sv(); R() } },
  nDel: function (i) { S.nt.splice(i, 1); sv(); R() },
  cAdd: function () { var v = $("#ctx").value.trim(); if (v) { S.ct.push({ d: $("#cdt").value || K(new Date()), t: v }); sv(); R() } },
  cDel: function (i) { if (confirm("Apagar esta carta?")) { S.ct.splice(i, 1); sv(); R() } },
  pAdd: function () { var v = $("#px").value.trim(); if (v) { S.pd.push({ t: v, done: false }); sv(); R() } },
  pTog: function (i) { S.pd[i].done = !S.pd[i].done; sv(); if (S.pd[i].done) burst(); R() },
  pDel: function (i) { S.pd.splice(i, 1); sv(); R() },
  pClr: function () { S.pd = S.pd.filter(function (x) { return !x.done }); sv(); R() }
});

/* ---------- 7. Abas, ordem editável e ajustes ---------- */
TABS.splice(TABS.findIndex(function (t) { return t[0] == "matriz" }), 1);
TABS.splice(1, 0, ["cursinho", "🎓", "Cursinho"]);
TABS.push(["cantinho", "🌷", "Meu espaço"], ["cartas", "✉️", "Cartas"], ["pendencias", "✅", "Pendências"], ["ajustes", "⚙️", "Ajustes"]);
var BASE = TABS.slice();
function ALL() { var by = {}, res = []; BASE.forEach(function (t) { by[t[0]] = t }); S.ord.forEach(function (k) { if (by[k]) { res.push(by[k]); delete by[k] } }); BASE.forEach(function (t) { if (by[t[0]]) res.push(t) }); return res }
function applyOrd() { TABS.length = 0; ALL().forEach(function (t) { if (t[0] == "ajustes" || S.hid.indexOf(t[0]) < 0) TABS.push(t) }) }
function ajustes() {
  var h = ALL().map(function (t, i) { return '<div class="t" style="--c:#475B35;cursor:default"><span style="flex:1">' + t[1] + ' ' + t[2] + '</span>' + (t[0] == "ajustes" ? "" : '<button class="b" onclick="tHide(\'' + t[0] + '\')">' + (S.hid.indexOf(t[0]) < 0 ? "👁️" : "🚫") + '</button>') + '<button class="b" onclick="tMv(' + i + ',-1)">▲</button><button class="b" onclick="tMv(' + i + ',1)">▼</button></div>' }).join("");
  return HR("⚙️✨", "Ajustes", "Mude a ordem das abas e dos cartões") + '<div class="card"><h2>Ordem das abas</h2><p class="sm">▲▼ muda a posição · 👁️ mostra ou esconde a aba</p>' + h + '</div><div class="card"><h2>Ordem dos cartões</h2><p class="sm">Ative o modo de edição, vá até qualquer aba e use ▲▼ acima de cada cartão. Também há o botão ✎ no canto da tela.</p><button class="b" onclick="edTog()">' + (document.body.classList.contains("edm") ? "Desativar edição" : "Ativar edição") + '</button> <button class="b" onclick="tReset()">Restaurar ordem original</button></div>'
}
function sig(c) { var e = c.querySelector("h2,summary,h3,b"); return N((e ? e.textContent : c.textContent).slice(0, 40)).replace(/[0-9\/:.,%]/g, "").trim() }
function cards() { return [].filter.call($("#app").children, function (e) { return e.classList.contains("card") }) }
function decor() {
  var a = $("#app"); if (!a) return; var cs = cards(), o = S.co[tab];
  if (o) { cs.sort(function (x, y) { var i = o.indexOf(sig(x)), j = o.indexOf(sig(y)); return (i < 0 ? 999 : i) - (j < 0 ? 999 : j) }); cs.forEach(function (c) { a.appendChild(c) }) }
  if (document.body.classList.contains("edm")) cs.forEach(function (c, i) { c.insertAdjacentHTML("beforebegin", '<div class="mvb"><button onclick="cMv(' + i + ',-1)">▲</button><button onclick="cMv(' + i + ',1)">▼</button><span>mover cartão</span></div>') })
}
Object.assign(window, {
  tMv: function (i, d) { var o = ALL().map(function (t) { return t[0] }), j = i + d; if (j < 0 || j >= o.length) return; var x = o[i]; o[i] = o[j]; o[j] = x; S.ord = o; sv(); applyOrd(); R() },
  tHide: function (k) { var i = S.hid.indexOf(k); if (i < 0) S.hid.push(k); else S.hid.splice(i, 1); sv(); applyOrd(); R() },
  tReset: function () { S.ord = []; S.hid = []; S.co = {}; sv(); applyOrd(); R() },
  edTog: function () { document.body.classList.toggle("edm"); R() },
  cMv: function (i, d) { var cs = cards(), j = i + d; if (j < 0 || j >= cs.length) return; var x = cs[i]; cs[i] = cs[j]; cs[j] = x; S.co[tab] = cs.map(sig); sv(); R() }
});
applyOrd();
var VIEWS = { cursinho: cursinho, cantinho: cantinho, cartas: cartas, pendencias: pendencias, ajustes: ajustes };
var _R4 = R;
R = function () {
  migrate(); var t0 = tab;
  if (VIEWS[t0]) {
    tab = "hoje"; _R4(); tab = t0; $("#app").innerHTML = VIEWS[t0]();
    [].forEach.call(document.querySelectorAll("#nav button"), function (b) { b.classList.toggle("on", (b.getAttribute("onclick") || "").indexOf("'" + t0 + "'") > 0) });
    [].forEach.call(document.querySelectorAll(".hero"), function (h) { h.insertAdjacentHTML("afterbegin", '<div class="fx">' + FL("#E19184", "#F5F9E5", 130) + '</div>') })
  } else _R4();
  decor()
};
var st = document.createElement("style");
st.textContent = ".nq{border-radius:16px;padding:10px;min-height:110px;font-size:14px;position:relative;color:#4a2c4a}.nq small{opacity:.7}.xb{position:absolute;top:4px;right:6px;border:0;background:#fff9;border-radius:50%;width:24px;height:24px}.card .xb{top:10px}.card{position:relative}.mvb{display:none}.edm .mvb{display:flex;gap:6px;align-items:center;margin:10px 0 -6px;font-size:12px;color:var(--mu)}.mvb button{border:1px solid var(--bd);background:var(--card);border-radius:10px;padding:2px 10px}#edb{position:fixed;left:12px;bottom:calc(76px + env(safe-area-inset-bottom,0px));z-index:6;border:0;border-radius:50%;width:40px;height:40px;background:var(--card);box-shadow:0 2px 8px #0003;font-size:18px}";
document.head.appendChild(st);
var eb = document.createElement("button"); eb.id = "edb"; eb.textContent = "✎"; eb.title = "Editar posição dos cartões"; eb.onclick = function () { edTog() }; document.body.appendChild(eb);

/* ---------- 8. Foco: corre pelo relógio (não para com a tela apagada) ---------- */
var TK = "tmr_local", dur = function (m) { return (m == "foco" ? S.fm : S.bm) * 60 };
function tsave() { try { if (tm.on) localStorage.setItem(TK, JSON.stringify({ end: tm.end, mode: tm.mode, sf: S.sf })); else localStorage.removeItem(TK) } catch (e) { } }
function tk() {
  if (!tm.on) return; var now = Date.now();
  if (now >= tm.end) {
    var late = now - tm.end > 3000, k = K(new Date());
    if (tm.mode == "foco") { lg(S.fm, S.sf); S.p[k] = (S.p[k] || 0) + 1; sv(); tm.mode = "pausa" } else tm.mode = "foco";
    try { new Notification(tm.mode == "foco" ? "Hora de focar!" : "Pausa!") } catch (e) { }
    if (late) { tm.on = 0; tm.s = dur(tm.mode) } else { tm.end = now + dur(tm.mode) * 1000; tm.s = dur(tm.mode) }
    tsave(); if (tab == "foco") R(); return
  }
  tm.s = Math.ceil((tm.end - now) / 1000); var e = $("#tt"); if (e) e.textContent = fmt(tm.s)
}
tgl = function () {
  if (!tm.on) { tm.on = 1; tm.end = Date.now() + tm.s * 1000 } else { tm.s = Math.max(0, Math.ceil((tm.end - Date.now()) / 1000)); tm.on = 0 }
  tsave(); R()
};
rst = function () { tm.on = 0; tm.mode = "foco"; tm.s = S.fm * 60; tsave(); R() };
var _pf = pf; pf = function (a, b) { _pf(a, b); tsave() };
setInterval(tk, 500);
["visibilitychange", "focus", "pageshow"].forEach(function (ev) { addEventListener(ev, tk); document.addEventListener(ev, tk) });
try { var sv0 = JSON.parse(localStorage.getItem(TK) || "null"); if (sv0 && sv0.end) { tm.mode = sv0.mode; tm.end = sv0.end; tm.on = 1; if (sv0.sf) S.sf = sv0.sf; tk() } } catch (e) { }

/* ---------- 9. "Meu estudo de hoje" = cronograma do cursinho (substitui o plano antigo) ---------- */
function migrate() { if (S.cf && S.cf.length) { S.cfOld = (S.cfOld || []).concat(S.cf); S.cf = []; sv() } }
carry = function () { };
S.cwa = S.cwa || {};
function gTop(w, f, di) { var tp = cwTp(w, f), n = tp.length, o = []; tp.forEach(function (t, i) { if (Math.floor((i + 0.5) * 6 / n) == di) o.push(i) }); return o }
function gDate(w, di) { var d = new Date(window.CRON_START + "T12:00"); d.setDate(d.getDate() + 7 * (w - 1) + 1 + di); return K(d) }
function gAt(g) { var p = g.split("|"); return S.cwa[g] || gDate(+p[0], +p[2]) }
function gDone(g) { var p = g.split("|"); return gTop(+p[0], +p[1], +p[2]).every(function (i) { return S.cw[p[0] + "|" + p[1] + "|" + i] }) }
function gRow(g, od) {
  var p = g.split("|"), tp = cwTp(+p[0], +p[1]), on = gDone(g), tx = gTop(+p[0], +p[1], +p[2]).map(function (i) { return X(tp[i]) }).join("; ");
  return '<div class="t ' + (on ? "d" : "") + '" style="--c:' + (od ? "#620607" : "#475B35") + '"><span style="flex:1">' + (od ? "↩️ " : "📚 ") + '<b>' + CF[+p[1]] + '</b>: ' + tx + (od ? '<br><span class="sm">de ' + dt(gAt(g)).slice(0, 5) + ' · semana ' + p[0] + '</span>' : '') + '</span><button class="b" onclick="cgDone(\'' + g + '\')">' + (on ? "↩️" : "✅") + '</button>' + (on ? "" : '<button class="b" onclick="cgPost(\'' + g + '\')">➡️</button>') + '</div>'
}
function gList() {
  var t = K(new Date()), cur = Math.min(CR.length, wkOf(new Date())), hoje = [], atr = [], w, f, di, g;
  for (w = 1; w <= cur; w++) for (f = 0; f < CF.length; f++) for (di = 0; di < 6; di++) {
    if (!gTop(w, f, di).length) continue; g = w + "|" + f + "|" + di; var a = gAt(g);
    if (a == t) hoje.push(g); else if (a < t && !gDone(g)) atr.push(g)
  }
  return [hoje, atr]
}
SB = function () {
  migrate(); var w = wkOf(new Date()), r = gList(), hoje = r[0], atr = r[1], n = hoje.filter(gDone).length;
  if (w < 1 || w > CR.length) return '<div class="card"><h2>📚 Meu estudo de hoje</h2><p class="sm">Fora do período do cronograma do cursinho (29/11/2026 a 26/09/2027).</p></div>';
  return '<div class="card"><h2>📚 Meu estudo de hoje <span class="pill">' + (atr.length ? atr.length + ' atrasado(s) · ' : '') + n + '/' + hoje.length + '</span></h2>' +
    (hoje.map(function (g) { return gRow(g, 0) }).join("") || '<p class="sm">Hoje não tem blocos do cronograma (domingo é dia de revisar o que ficou).</p>') +
    (atr.length ? '<details><summary>↩️ Atrasados (' + atr.length + ')</summary>' + atr.slice(0, 40).map(function (g) { return gRow(g, 1) }).join("") + (atr.length > 40 ? '<p class="sm">e mais ' + (atr.length - 40) + ' na aba Cursinho</p>' : '') + '</details>' : '') +
    '<button class="b" onclick="cwHoje()">Abrir cronograma da semana ' + w + '</button></div>'
};
Object.assign(window, {
  cgDone: function (g) {
    var p = g.split("|"), on = !gDone(g);
    gTop(+p[0], +p[1], +p[2]).forEach(function (i) { var k = p[0] + "|" + p[1] + "|" + i; S.cw[k] = on; if (on) gen(cwTx(k)) });
    if (on) burst(); sv(); R()
  },
  cgPost: function (g) { var d = new Date(gAt(g) + "T12:00"); d.setDate(d.getDate() + 1); var t = new Date(); t.setDate(t.getDate() + 1); var n = K(d); S.cwa[g] = n < K(t) ? K(t) : n; sv(); R() }
});
migrate();

R();
})();
