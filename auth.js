'use strict';
/* ══════════════════════════════════════════════════════════════════════
   MARECHAL FINANCE — autenticação (Google Sign-In / GIS) + transporte.
   • O navegador obtém um ID token do Google e o envia a cada pedido ao gateway
     (Apps Script anônimo), que o valida no Google. Sem cookies, sem /u/N/:
     funciona com várias contas Google abertas.
   • Token só na memória + sessionStorage (morre ao fechar a aba). Nunca em localStorage.
   • Sem innerHTML: toda a interface de login é montada com createElement/textContent.
   ══════════════════════════════════════════════════════════════════════ */

// Anti-clickjacking (GitHub Pages não envia X-Frame-Options): se estiver dentro de um frame, não funciona.
if (window.top !== window.self) {
  try { document.documentElement.replaceChildren(); } catch (_) { }
  throw new Error('Incorporação não permitida.');
}

const MFAuth = (() => {
  const CFG = window.MF_CONFIG || {};
  const SKEY = 'mf.idt';             // sessionStorage: {t, e}
  const OUT = 'mf.signedout';        // localStorage: não tentar login automático depois de "Sair"
  const SKEW = 120;                  // renova o token 2 min antes de vencer
  let token = '', exp = 0, email = '';
  let waiters = [];
  let onReady = null;
  let gsiReady = false, gsiWait = [];
  let overlay = null, promptTimer = 0, lastClaims = null;

  const now = () => Math.floor(Date.now() / 1000);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  function claimsOf(t) {
    try {
      let b = t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'); while (b.length % 4) b += '=';
      const bin = atob(b); const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
      return JSON.parse(new TextDecoder().decode(bytes));
    } catch (_) { return null; }
  }
  function valid() { return !!token && exp - now() > SKEW; }
  function setToken(t) {
    const c = claimsOf(t);
    if (!c || c.aud !== CFG.CLIENT_ID || !(Number(c.exp) > now())) return false;
    token = t; exp = Number(c.exp); email = String(c.email || '').toLowerCase(); lastClaims = c;
    try { sessionStorage.setItem(SKEY, JSON.stringify({ t: token })); } catch (_) { }
    try { localStorage.removeItem(OUT); } catch (_) { }
    return true;
  }
  function clearToken() { token = ''; exp = 0; try { sessionStorage.removeItem(SKEY); } catch (_) { } }
  function restore() {
    try { const o = JSON.parse(sessionStorage.getItem(SKEY) || 'null'); if (o && typeof o.t === 'string') setToken(o.t); } catch (_) { }
    if (!valid()) clearToken();
  }

  // ───────────── GIS ─────────────
  function whenGsi(fn) {
    if (gsiReady) return fn();
    gsiWait.push(fn);
    if (gsiWait.length > 1) return;
    let tries = 0;
    const iv = setInterval(() => {
      if (window.google && google.accounts && google.accounts.id) {
        clearInterval(iv);
        google.accounts.id.initialize({
          client_id: CFG.CLIENT_ID, callback: onCredential, auto_select: false,
          cancel_on_tap_outside: false, use_fedcm_for_prompt: true, itp_support: true,
        });
        gsiReady = true; const q = gsiWait; gsiWait = []; q.forEach(f => f());
      } else if (++tries > 100) { clearInterval(iv); showLogin('Não foi possível carregar o login do Google. Verifique a conexão e recarregue a página.'); }
    }, 100);
  }

  function onCredential(resp) {
    if (!resp || !resp.credential) return;
    if (!setToken(resp.credential)) { showLogin('Login inválido para este aplicativo. Tente de novo.'); return; }
    clearTimeout(promptTimer);
    const first = onReady; onReady = null;
    const w = waiters; waiters = [];
    hideLogin();
    if (first) first(); else if (!w.length) window.dispatchEvent(new Event('mf:relogin'));
    w.forEach(f => f.resolve(token));
  }

  // ───────────── telas ─────────────
  function hideLogin() { if (overlay) { overlay.remove(); overlay = null; } const l = document.getElementById('loading'); if (l) l.remove(); }

  function showLogin(msg, opts) {
    opts = opts || {};
    const l = document.getElementById('loading'); if (l) l.remove();
    if (overlay) overlay.remove();
    const logo = el('div', 'logo', 'M');
    const box = el('div', 'box');
    const btn = el('div', 'gbtn');
    const err = el('div', 'err'); err.setAttribute('role', 'alert');
    box.append(logo, el('h1', null, opts.title || 'Marechal Finance'), el('p', null, opts.sub || 'Entre com sua conta Google autorizada.'), btn, err,
      el('div', 'note', 'Acesso restrito. Somente e-mails autorizados pelo administrador.'));
    if (msg) err.textContent = msg;
    overlay = el('div', 'login'); overlay.append(box);
    document.body.append(overlay);
    whenGsi(() => {
      try { google.accounts.id.renderButton(btn, { type: 'standard', theme: 'filled_black', size: 'large', shape: 'pill', text: 'signin_with', locale: 'pt-BR', logo_alignment: 'left', width: 280 }); }
      catch (e) { err.textContent = 'Falha ao exibir o botão de login.'; }
    });
    return box;
  }

  function showDenied() {
    const mail = email;
    clearToken();
    try { if (window.google && google.accounts) google.accounts.id.disableAutoSelect(); } catch (_) { }
    const l = document.getElementById('loading'); if (l) l.remove();
    const root = document.getElementById('root'); if (root) root.replaceChildren();   // nada do painel fica por trás
    if (overlay) overlay.remove();
    const box = el('div', 'box');
    const b = el('button', 'btn pri', 'Entrar com outra conta'); b.type = 'button';
    b.addEventListener('click', () => { try { localStorage.setItem(OUT, '1'); } catch (_) { } location.reload(); });
    const p = el('p');
    if (mail) { p.append('A conta ', Object.assign(el('b', 'b'), { textContent: mail }), ' não está autorizada no Marechal Finance.'); }
    else p.textContent = 'Esta conta não está autorizada no Marechal Finance.';
    box.append(el('div', 'logo', 'M'), el('h1', null, 'Acesso restrito'), p, el('p', null, 'Peça ao administrador para liberar o seu e-mail ou entre com outra conta Google.'), b);
    overlay = el('div', 'login'); overlay.append(box); document.body.append(overlay);
  }

  // ───────────── API pública ─────────────
  function start(ready) {
    onReady = ready;
    if (!CFG.CLIENT_ID || !CFG.GATEWAY_URL || CFG.GATEWAY_URL === 'PENDENTE') { showLogin('Configuração incompleta (GATEWAY_URL).'); return; }
    restore();
    if (valid()) { onReady = null; ready(); whenGsi(() => { }); return; }
    showLogin();
    let silent = true; try { silent = !localStorage.getItem(OUT); } catch (_) { }
    if (silent) whenGsi(() => { try { google.accounts.id.prompt(); } catch (_) { } });
  }

  // Devolve um token válido; se vencido, tenta renovar em silêncio e, não conseguindo, pede login de novo.
  function getToken() {
    if (valid()) return Promise.resolve(token);
    return new Promise((resolve, reject) => {
      waiters.push({ resolve, reject });
      if (waiters.length > 1) return;
      whenGsi(() => { try { google.accounts.id.prompt(); } catch (_) { } });
      clearTimeout(promptTimer);
      promptTimer = setTimeout(() => { if (!valid()) showLogin('Sua sessão expirou. Entre novamente para continuar.'); }, 4000);
    });
  }

  async function call(action, payload, retry) {
    const t = await getToken();
    const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 60000);
    let r;
    try {
      r = await fetch(CFG.GATEWAY_URL, {
        method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ t: t, a: action, p: payload || {} }),
        credentials: 'omit', redirect: 'follow', cache: 'no-store', referrerPolicy: 'no-referrer', signal: ctl.signal,
      });
    } catch (e) {
      throw new Error(e && e.name === 'AbortError' ? 'A requisição demorou demais. Tente de novo.' : 'Sem conexão com o servidor.');
    } finally { clearTimeout(to); }
    let j = null; try { j = await r.json(); } catch (_) { }
    if (j && j.ok === true) return j.data;
    const er = (j && j.error) || {};
    const code = String(er.code || 'erro');
    // Falhas de autenticação acontecem ANTES de qualquer escrita: repetir é seguro.
    if ((code === 'token_expired' || code === 'unauthenticated') && retry !== false) { clearToken(); return call(action, payload, false); }
    if (code === 'token_expired' || code === 'unauthenticated') { showLogin('Entre com sua conta Google para continuar.'); const e = new Error(er.message || 'Faça login.'); e.code = code; e.handled = true; throw e; }
    if (code === 'not_allowed') { showDenied(); const e = new Error('Conta não autorizada.'); e.code = code; e.handled = true; throw e; }
    const e = new Error(er.message || 'Falha na requisição'); e.code = code; e.details = er.details || null; throw e;
  }

  function signOut() {
    clearToken();
    try { if (window.google && google.accounts) google.accounts.id.disableAutoSelect(); } catch (_) { }
    try { localStorage.setItem(OUT, '1'); } catch (_) { }
    location.reload();
  }

  return { start: start, call: call, signOut: signOut, email: () => email };
})();
