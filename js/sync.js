/* PlannerMed — login por e-mail + sincronização com o Supabase.
   Não muda o formato dos dados do app: apenas copia o que está no localStorage (chave "rm")
   para a sua conta e traz de volta nos outros aparelhos. */
(function () {
  "use strict";
  var CFG = window.RM_CFG || {};
  var LS = window.localStorage;
  var overlay = document.getElementById("rmauth");
  var META = "rmsync_";
  var TABLE = "planner_data";

  var sb = null, uid = null, email = "";
  var ver = 0, ready = false, pushing = false, again = false, blocked = false;
  var seq = 0, applying = false, timer = null, retryT = null, status = "start", lastOk = null;
  var pendingRow = null, recovering = /type=recovery/.test(location.hash);

  var rawSet = Storage.prototype.setItem, rawRemove = Storage.prototype.removeItem;

  /* ---------- quais chaves do navegador pertencem ao planner ---------- */
  function syncable(k) {
    if (typeof k !== "string") return false;
    if (k === "rm") return true;
    if (k === "rm_fx") return false;                       /* preferência visual: fica em cada aparelho */
    if (k.indexOf("rm_") === 0) return true;
    return (CFG.extraKeys || []).indexOf(k) >= 0;
  }
  function snapshot() {
    var o = {}, i, k;
    for (i = 0; i < LS.length; i++) { k = LS.key(i); if (syncable(k)) o[k] = LS.getItem(k); }
    return o;
  }
  function mget(k) { return LS.getItem(META + k); }
  function mset(k, v) { rawSet.call(LS, META + k, String(v)); }
  function hashSnap(s) {
    var keys = Object.keys(s).sort(), h = 5381, i, j, t;
    for (i = 0; i < keys.length; i++) {
      t = keys[i] + "\u0000" + s[keys[i]] + "\u0001";
      for (j = 0; j < t.length; j++) h = ((h << 5) + h + t.charCodeAt(j)) | 0;
    }
    return String(h) + ":" + keys.length;
  }

  /* ---------- o aparelho tem progresso de verdade? (evita tratar aparelho vazio como dado) ---------- */
  var IND = ["c", "hh", "td", "q", "ak", "r", "s", "b", "qd", "qc", "qg", "qx", "cf", "ne", "nc", "pc", "t", "x", "p", "l"];
  function filled(v) {
    if (v == null) return false;
    if (Array.isArray(v)) return v.length > 0;
    if (typeof v === "object") return Object.keys(v).length > 0;
    return !!v;
  }
  function hasProgress(snap) {
    var k, o;
    for (k in snap) { if (k !== "rm" && snap[k] && snap[k].length > 2) return true; }
    try { o = JSON.parse(snap.rm || "{}") || {}; } catch (e) { return !!snap.rm; }
    if (IND.some(function (n) { return filled(o[n]); })) return true;
    if (Array.isArray(o.m) && o.m.length !== 5) return true;
    if (Array.isArray(o.v) && o.v.length !== 6) return true;
    if (Array.isArray(o.a) && o.a.length > 4) return true;
    return false;
  }

  /* ---------- cópias de segurança locais antes de qualquer substituição ---------- */
  function backupLocal(snap) {
    try {
      if (!hasProgress(snap)) return;
      var names = [], i, k;
      for (i = 0; i < LS.length; i++) { k = LS.key(i); if (k && k.indexOf("rmbak_") === 0) names.push(k); }
      names.sort();
      while (names.length >= 2) rawRemove.call(LS, names.shift());
      rawSet.call(LS, "rmbak_" + Date.now(), JSON.stringify(snap));
    } catch (e) { /* se faltar espaço, segue sem a cópia */ }
  }

  /* ---------- observa os salvamentos do app (localStorage) ---------- */
  Storage.prototype.setItem = function (k) {
    rawSet.apply(this, arguments);
    if (this === LS && !applying && syncable(String(k))) changed();
  };
  Storage.prototype.removeItem = function (k) {
    rawRemove.apply(this, arguments);
    if (this === LS && !applying && syncable(String(k))) changed();
  };
  function changed() {
    if (!ready) return;
    seq++;
    mset("dirty", "1");
    setStatus("pending");
    clearTimeout(timer);
    timer = setTimeout(function () { push(false); }, 1800);
  }

  /* ---------- telas ---------- */
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function show(html) { overlay.innerHTML = '<div class="rmc">' + html + "</div>"; overlay.className = "on"; }
  function hide() { overlay.className = "off"; }
  function msg(t, ok) { var m = document.getElementById("rmm"); if (m) { m.textContent = t || ""; m.className = "rmmsg" + (ok ? " ok" : ""); } }
  function busy(on) { var b = overlay.querySelectorAll("button"), i; for (i = 0; i < b.length; i++) b[i].disabled = !!on; }
  function loading(t) { show('<h1>Rumo à Medicina</h1><p class="rmsub">' + esc(t) + "</p>"); }
  function tr(m) {
    m = String(m || "");
    if (/Invalid login/i.test(m)) return "E-mail ou senha incorretos.";
    if (/already registered|already been registered/i.test(m)) return "Este e-mail já tem conta. Toque em “Já tenho conta”.";
    if (/at least 6|Password should/i.test(m)) return "A senha precisa ter pelo menos 6 caracteres.";
    if (/not confirmed/i.test(m)) return "Confirme seu e-mail pelo link que enviamos e depois entre.";
    if (/rate limit|too many/i.test(m)) return "Muitas tentativas. Espere alguns minutos e tente de novo.";
    if (/signups? not allowed/i.test(m)) return "Novos cadastros estão desativados neste planner.";
    if (/fetch|network|Failed/i.test(m)) return "Sem conexão. Verifique a internet.";
    return "Não foi possível concluir: " + m;
  }

  var mode = "in";
  function loginScreen(note) {
    ready = false;
    var up = mode === "up", bound = !!mget("uid");
    show('<h1>Rumo à Medicina</h1><p class="rmsub">Entre na sua conta para ver o mesmo planner em todos os aparelhos.</p>' +
      '<label>E-mail<input id="rme" type="email" autocomplete="username" inputmode="email" autocapitalize="off" autocorrect="off" spellcheck="false" value="' + esc(email) + '"></label>' +
      '<label>Senha<input id="rmp" type="password" autocomplete="' + (up ? "new-password" : "current-password") + '"></label>' +
      '<p class="rmmsg" id="rmm"></p>' +
      '<button class="rmb" data-act="submit">' + (up ? "Criar minha conta" : "Entrar") + "</button>" +
      '<button class="rml" data-act="toggle">' + (up ? "Já tenho conta" : "Ainda não tenho conta") + "</button>" +
      (up ? "" : '<button class="rml" data-act="forgot">Esqueci minha senha</button>') +
      (bound && !navigator.onLine ? '<button class="rml" data-act="offline">Continuar offline neste aparelho</button>' : ""));
    if (note) msg(note, false);
  }
  function recoverScreen() {
    ready = false;
    show('<h1>Nova senha</h1><p class="rmsub">Digite a nova senha da sua conta.</p>' +
      '<label>Nova senha<input id="rmp" type="password" autocomplete="new-password"></label><p class="rmmsg" id="rmm"></p>' +
      '<button class="rmb" data-act="newpass">Salvar nova senha</button>');
  }
  function importScreen() {
    show("<h2>Levar meus dados para a conta</h2>" +
      '<p class="rmsub">Sua conta ainda está vazia e este aparelho já tem dados do planner. Quer enviá-los para a conta, para aparecerem nos outros aparelhos?</p><p class="rmmsg" id="rmm"></p>' +
      '<button class="rmb" data-act="import-go">Importar meus dados deste aparelho</button>' +
      '<button class="rml" data-act="later">Agora não (usar só neste aparelho)</button>');
  }
  function bothScreen() {
    show("<h2>Sua conta já tem dados</h2>" +
      '<p class="rmsub">Este aparelho também tem dados. Escolha qual versão vale. A outra fica guardada como cópia de segurança.</p><p class="rmmsg" id="rmm"></p>' +
      '<button class="rmb" data-act="use-cloud">Usar os dados da conta</button>' +
      '<button class="rmb sec" data-act="use-local">Substituir a conta pelos dados deste aparelho</button>');
  }
  function conflictScreen() {
    setStatus("conflict");
    show("<h2>Dois aparelhos mudaram</h2>" +
      '<p class="rmsub">Este aparelho e a conta tiveram alterações diferentes desde a última sincronização. Escolha qual versão vale. A outra fica guardada como cópia de segurança.</p><p class="rmmsg" id="rmm"></p>' +
      '<button class="rmb" data-act="use-cloud">Usar os dados da conta</button>' +
      '<button class="rmb sec" data-act="use-local">Usar os dados deste aparelho</button>');
  }
  function stamp() { return lastOk ? lastOk.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) : ""; }
  function statusText() {
    return ({
      ok: "Tudo salvo na nuvem" + (lastOk ? " às " + stamp() : ""),
      saving: "Salvando…", pending: "Salvando em instantes…",
      off: "Sem conexão: as mudanças serão enviadas quando voltar a internet",
      paused: "Sincronização pausada neste aparelho", conflict: "Aguardando sua escolha", start: ""
    })[status] || "";
  }
  function panel() {
    show("<h2>Minha conta</h2>" +
      '<p class="rmsub">' + esc(email) + '</p><p class="rmst">' + esc(statusText()) + '</p><p class="rmmsg" id="rmm"></p>' +
      '<button class="rmb" data-act="sync">Sincronizar agora</button>' +
      '<button class="rmb sec" data-act="import-panel">Importar meus dados deste aparelho</button>' +
      '<button class="rmb sec" data-act="backup">Baixar backup (arquivo)</button>' +
      '<button class="rmb sec" data-act="logout">Sair da conta</button>' +
      '<button class="rml" data-act="close">Fechar</button>' +
      '<p class="rmsm">O backup em texto que já existe no planner continua funcionando.</p>');
  }

  function setStatus(s) {
    status = s;
    var b = document.getElementById("rmacc");
    if (b) { b.className = s; b.title = "Minha conta · " + statusText(); }
  }
  function accountButton() {
    if (document.getElementById("rmacc")) return;
    var b = document.createElement("button");
    b.id = "rmacc"; b.type = "button"; b.setAttribute("aria-label", "Minha conta");
    b.innerHTML = '☁<i></i>';
    b.onclick = panel;
    document.body.appendChild(b);
    setStatus(status);
  }

  /* ---------- nuvem ---------- */
  function deviceName() {
    var u = navigator.userAgent || "";
    if (/iPad/.test(u) || (/Macintosh/.test(u) && navigator.maxTouchPoints > 1)) return "iPad";
    if (/iPhone/.test(u)) return "iPhone";
    if (/Android/.test(u)) return "Android";
    return "Computador";
  }
  function fetchRow() {
    return sb.from(TABLE).select("data,version,updated_at").eq("user_id", uid).maybeSingle().then(function (r) {
      if (r.error) throw r.error;
      return r.data;
    });
  }
  function applyCloud(row) {
    var cur = snapshot(), data = row.data || {}, any = false, k;
    backupLocal(cur);
    applying = true;
    try {
      for (k in data) { if (syncable(k) && cur[k] !== data[k]) { rawSet.call(LS, k, data[k]); any = true; } }
      for (k in cur) { if (!(k in data)) { rawRemove.call(LS, k); any = true; } }
    } finally { applying = false; }
    ver = row.version; mset("uid", uid); mset("ver", ver); mset("dirty", "0"); mset("hash", hashSnap(snapshot()));
    return any;
  }
  function isDirty() {
    if (mget("dirty") !== "1") return false;
    if (mget("hash") && mget("hash") === hashSnap(snapshot())) { mset("dirty", "0"); return false; }
    return true;
  }
  function push(force) {
    clearTimeout(timer);
    if (!sb || !uid || blocked || (!ready && !force)) return Promise.resolve();
    if (pushing) { again = true; return Promise.resolve(); }
    var snap = snapshot(), my = seq;
    if (!snap.rm || snap.rm === "{}") return Promise.resolve();          /* nunca envia vazio */
    if (!force && mget("hash") === hashSnap(snap)) { mset("dirty", "0"); setStatus("ok"); return Promise.resolve(); }
    pushing = true; setStatus("saving");
    var by = (force ? "override:" : "") + deviceName(), q;
    if (ver === 0) q = sb.from(TABLE).insert({ user_id: uid, data: snap, version: 1, updated_by: by }).select("version");
    else q = sb.from(TABLE).update({ data: snap, version: ver + 1, updated_at: new Date().toISOString(), updated_by: by })
      .eq("user_id", uid).eq("version", ver).select("version");
    return q.then(function (r) {
      pushing = false;
      if (r.error) { if (r.error.code === "23505") return conflict(); throw r.error; }
      if (!r.data || !r.data.length) return conflict();
      ver = r.data[0].version; mset("ver", ver); mset("uid", uid); lastOk = new Date();
      if (seq === my) { mset("dirty", "0"); mset("hash", hashSnap(snap)); setStatus("ok"); }
      else again = true;
      if (again) { again = false; timer = setTimeout(function () { push(false); }, 300); }
    }).catch(function () { pushing = false; setStatus("off"); scheduleRetry(); });
  }
  function scheduleRetry() { clearTimeout(retryT); retryT = setTimeout(function () { if (isDirty()) push(false); }, 20000); }
  function conflict() {
    blocked = true;
    return fetchRow().then(function (row) {
      pendingRow = row;
      if (!row) { ver = 0; blocked = false; return push(false); }
      conflictScreen();
    }).catch(function () { blocked = false; setStatus("off"); scheduleRetry(); });
  }
  function reloadSoon() { loading("Atualizando seus dados…"); setTimeout(function () { location.reload(); }, 150); }

  function safeToReload() {
    var a = document.activeElement;
    if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return false;
    try { if (window.tm && window.tm.on) return false; } catch (e) { }
    return overlay.className === "off";
  }
  function check(manual) {
    if (!sb || !uid || !ready || pushing || blocked || (document.hidden && !manual)) return Promise.resolve();
    return sb.from(TABLE).select("version").eq("user_id", uid).maybeSingle().then(function (r) {
      if (r.error || !r.data || r.data.version <= ver) { if (manual) msg("Tudo em dia.", true); return; }
      if (isDirty()) { blocked = true; return fetchRow().then(function (row) { pendingRow = row; conflictScreen(); }); }
      if (manual || safeToReload()) return fetchRow().then(function (row) { if (row && applyCloud(row)) reloadSoon(); });
    }).catch(function () { });
  }

  /* ---------- decide o que fazer ao entrar ---------- */
  function reconcile() {
    return fetchRow().then(function (row) {
      var local = snapshot(), bound = mget("uid") === uid, progress = hasProgress(local);
      blocked = false; pendingRow = row;
      if (!row) {
        ver = 0;
        if (progress) return importScreen();
        mset("uid", uid); return go();
      }
      if (!bound) {
        if (progress) return bothScreen();
        if (applyCloud(row)) return reloadSoon();
        return go();
      }
      var lv = +mget("ver") || 0; ver = lv;
      if (row.version === lv) { return go(); }
      if (isDirty()) { return conflictScreen(); }
      if (applyCloud(row)) return reloadSoon();
      return go();
    });
  }
  function go() {
    ready = true; blocked = false; hide(); accountButton();
    if (isDirty()) { setStatus("pending"); push(false); } else { setStatus("ok"); if (!lastOk) lastOk = new Date(); }
  }
  function start(session) {
    uid = session.user.id; email = session.user.email || email;
    loading("Sincronizando…");
    reconcile().catch(function () {
      if (mget("uid") === uid) { ready = true; hide(); accountButton(); setStatus("off"); scheduleRetry(); }
      else loginScreen("Não consegui falar com o servidor. Verifique a internet e tente de novo.");
    });
  }

  /* ---------- ações dos botões ---------- */
  function forcePush() {
    ready = true; blocked = false; seq++;
    return push(true).then(function () {
      if (status === "ok") { hide(); accountButton(); setStatus("ok"); }
      else if (status === "off") { msg("Sem conexão. Tente de novo com internet.", false); busy(false); }
    });
  }
  function act(a) {
    var e, p;
    switch (a) {
      case "toggle": mode = mode === "up" ? "in" : "up"; email = (document.getElementById("rme") || {}).value || email; return loginScreen();
      case "submit":
        e = (document.getElementById("rme").value || "").trim(); p = document.getElementById("rmp").value || "";
        if (!e || !p) return msg("Digite o e-mail e a senha.", false);
        email = e; busy(true);
        var call = mode === "up" ? sb.auth.signUp({ email: e, password: p }) : sb.auth.signInWithPassword({ email: e, password: p });
        return call.then(function (r) {
          if (r.error) { busy(false); return msg(tr(r.error.message), false); }
          if (!r.data.session) { busy(false); mode = "in"; return msg("Conta criada! Confirme seu e-mail pelo link que enviamos e depois entre.", true); }
          start(r.data.session);
        }).catch(function (x) { busy(false); msg(tr(x && x.message), false); });
      case "forgot":
        e = (document.getElementById("rme").value || "").trim();
        if (!e) return msg("Digite seu e-mail acima e toque de novo.", false);
        busy(true);
        return sb.auth.resetPasswordForEmail(e, { redirectTo: location.origin + location.pathname }).then(function (r) {
          busy(false); msg(r.error ? tr(r.error.message) : "Enviamos um link para o seu e-mail.", !r.error);
        });
      case "newpass":
        p = document.getElementById("rmp").value || ""; busy(true);
        return sb.auth.updateUser({ password: p }).then(function (r) {
          if (r.error) { busy(false); return msg(tr(r.error.message), false); }
          recovering = false; history.replaceState(null, "", location.pathname + location.search);
          return sb.auth.getSession().then(function (s) { if (s.data.session) start(s.data.session); else loginScreen(); });
        });
      case "offline": uid = mget("uid"); ready = true; hide(); setStatus("off"); return;
      case "import-go": busy(true); return forcePush();
      case "later": ready = false; hide(); accountButton(); setStatus("paused"); return;
      case "use-cloud":
        if (!pendingRow) return reconcile();
        applyCloud(pendingRow); return reloadSoon();
      case "use-local":
        if (pendingRow && !confirm("A versão da conta será substituída pelos dados deste aparelho (a anterior fica guardada como cópia de segurança). Continuar?")) return;
        ver = pendingRow ? pendingRow.version : 0; busy(true); return forcePush();
      case "close": return hide();
      case "sync":
        return (isDirty() ? push(false) : Promise.resolve()).then(function () { return check(true); }).then(function () { if (overlay.className === "on" && document.getElementById("rmm") && !document.getElementById("rmm").textContent) msg(status === "ok" ? "Tudo em dia." : statusText(), status === "ok"); });
      case "import-panel":
        return fetchRow().then(function (row) {
          if (row && !confirm("Sua conta já tem dados. Eles serão substituídos pelos dados deste aparelho (a versão anterior fica guardada como cópia de segurança). Continuar?")) return;
          ver = row ? row.version : 0; busy(true); return forcePush().then(function () { if (overlay.className === "on") { busy(false); msg("Dados importados para a conta.", true); } });
        }).catch(function () { msg("Sem conexão. Tente de novo.", false); });
      case "backup":
        var blob = new Blob([JSON.stringify(snapshot())], { type: "application/json" }), a2 = document.createElement("a");
        a2.href = URL.createObjectURL(blob); a2.download = "planner-backup-" + new Date().toLocaleDateString("sv") + ".json";
        document.body.appendChild(a2); a2.click(); setTimeout(function () { URL.revokeObjectURL(a2.href); a2.remove(); }, 500); return;
      case "logout":
        if (isDirty() && !confirm("Há mudanças ainda não enviadas. Sair mesmo assim? Elas continuam salvas neste aparelho.")) return;
        ready = false; return sb.auth.signOut();
    }
  }
  overlay.addEventListener("click", function (ev) {
    var t = ev.target; while (t && t !== overlay && !(t.getAttribute && t.getAttribute("data-act"))) t = t.parentNode;
    if (t && t !== overlay) { ev.preventDefault(); act(t.getAttribute("data-act")); }
  });
  overlay.addEventListener("keydown", function (ev) {
    if (ev.key === "Enter" && ev.target && ev.target.tagName === "INPUT") { ev.preventDefault(); act(recoveringScreenActive() ? "newpass" : (mode === "up" || mode === "in" ? "submit" : "submit")); }
  });
  function recoveringScreenActive() { return !!recovering && !document.getElementById("rme"); }

  /* ---------- início ---------- */
  function boot() {
    if (!window.supabase || !CFG.url || !CFG.key || /COLE_AQUI/.test(CFG.url + CFG.key)) {
      var bound = !!mget("uid");
      if (!window.supabase && bound) { uid = mget("uid"); ready = true; hide(); accountButton(); setStatus("off"); return; }
      show('<h1>Rumo à Medicina</h1><p class="rmsub">' + (window.supabase ? "A conexão com o Supabase ainda não foi configurada (arquivo js/config.js)." : "Não consegui carregar o serviço de login. Verifique a internet e recarregue a página.") + "</p>");
      return;
    }
    sb = window.supabase.createClient(CFG.url, CFG.key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: "sb-plannermed-auth" } });
    sb.auth.onAuthStateChange(function (ev) {
      if (ev === "PASSWORD_RECOVERY") setTimeout(recoverScreen, 0);
      else if (ev === "SIGNED_OUT") setTimeout(function () { ready = false; uid = null; loginScreen(); }, 0);
    });
    sb.auth.getSession().then(function (r) {
      if (recovering) return;
      var s = r.data && r.data.session;
      if (s) start(s); else loginScreen();
    }).catch(function () { loginScreen("Não consegui verificar o login. Verifique a internet."); });

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) { if (ready && isDirty()) push(false); }
      else { if (ready && isDirty()) push(false); check(false); }
    });
    window.addEventListener("online", function () { if (!sb) return location.reload(); if (ready && isDirty()) push(false); check(false); });
    window.addEventListener("pagehide", function () { if (ready && isDirty()) push(false); });
    setInterval(function () { check(false); }, 45000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
