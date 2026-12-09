'use strict';
/* ══════════════════════════════════════════════════════════════════════
   MARECHAL FINANCE — interface
   Segurança: NENHUM dado é inserido como HTML. Toda renderização usa
   textContent / createElement (função h). Proibido usar innerHTML aqui.
   ══════════════════════════════════════════════════════════════════════ */
// Demonstração (dados fictícios) só roda em localhost; em produção o login do Google é obrigatório.
const DEMO = ['localhost', '127.0.0.1'].includes(location.hostname) && !/[?&]real\b/.test(location.search);

/* ───────────── utilidades ───────────── */
const $ = (sel, el) => (el || document).querySelector(sel);
const BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const fmt = v => BRL.format(Number(v) || 0);
const fmtK = v => { const a = Math.abs(v); const s = v < 0 ? '-' : ''; return a >= 1e6 ? s + 'R$ ' + (a / 1e6).toFixed(1).replace('.', ',') + 'mi' : a >= 1e3 ? s + 'R$ ' + (a / 1e3).toFixed(a >= 1e4 ? 0 : 1).replace('.', ',') + 'k' : s + 'R$ ' + Math.round(a); };
const pct = v => (v == null || !isFinite(v)) ? '—' : (v >= 0 ? '+' : '') + v.toFixed(1).replace('.', ',') + '%';
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const pad = n => String(n).padStart(2, '0');
const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const today = () => iso(new Date());
const parseD = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addM = (s, n) => { const d = parseD(s); const day = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + n); const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); d.setDate(Math.min(day, last)); return iso(d); };
const monthKey = s => s.slice(0, 7);
const mLabel = k => MESES[+k.slice(5, 7) - 1] + '/' + k.slice(2, 4);
const dLabel = s => s.slice(8, 10) + '/' + s.slice(5, 7) + '/' + s.slice(0, 4);
const dShort = s => s.slice(8, 10) + ' ' + MESES[+s.slice(5, 7) - 1];
const monthsBetween = (a, b) => { const out = []; let k = a.slice(0, 7); while (k <= b.slice(0, 7)) { out.push(k); const [y, m] = k.split('-').map(Number); k = m === 12 ? (y + 1) + '-01' : y + '-' + pad(m + 1); } return out; };
const safeColor = c => /^#[0-9a-fA-F]{6}$/.test(String(c)) ? c : '#64748B';
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const brandColor = () => getComputedStyle(document.documentElement).getPropertyValue('--primary').trim();
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now()).replace(/-/g, '');
const store = { get(k, d) { try { const v = localStorage.getItem('mf.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('mf.' + k, JSON.stringify(v)); } catch (e) { } } };
const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };

/* Construtor de DOM seguro: textos sempre viram nós de texto. */
function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  if (attrs) for (const k in attrs) {
    const v = attrs[k];
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (k === 'value') el.value = v;
    else if (k === 'checked' || k === 'disabled' || k === 'selected') el[k] = !!v;
    else if (/^(href|src|action|formaction|srcdoc)$/i.test(k) || /^on/i.test(k)) continue; // nunca a partir de dados
    else el.setAttribute(k, v === true ? '' : String(v));
  }
  add(el, kids);
  return el;
}
function fill(el, ...kids) { el.replaceChildren(); return add(el, kids); }
function add(el, kids) { for (const c of kids.flat(Infinity)) if (c != null && c !== false) el.append(c instanceof Node ? c : String(c)); return el; }
const NS = 'http://www.w3.org/2000/svg';
function s(tag, attrs, ...kids) {
  const el = document.createElementNS(NS, tag);
  if (attrs) for (const k in attrs) { const v = attrs[k]; if (v == null) continue; if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v); else if (!/^on/i.test(k) && !/href/i.test(k)) el.setAttribute(k, String(v)); }
  for (const c of kids.flat(Infinity)) if (c != null && c !== false) el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  return el;
}
const ICONS = {
  home: 'M3 10.5 12 3l9 7.5V21a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z', list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
  pie: 'M21 12A9 9 0 1 1 12 3v9zM15 3.5A9 9 0 0 1 20.5 9H15z', target: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z',
  wallet: 'M3 7a2 2 0 0 1 2-2h14v4M3 7v10a2 2 0 0 0 2 2h16V9H5a2 2 0 0 1-2-2zM16 14h.01', chart: 'M3 3v18h18M7 15l4-4 3 3 5-6',
  shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z', gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM4 12h2M18 12h2M12 4v2M12 18v2M6.3 6.3l1.4 1.4M16.3 16.3l1.4 1.4M6.3 17.7l1.4-1.4M16.3 7.7l1.4-1.4',
  plus: 'M12 5v14M5 12h14', search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3', eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  eyeoff: 'M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.2M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a10 10 0 0 0 5.4-1.6',
  sun: 'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4', moon: 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z',
  refresh: 'M21 12a9 9 0 1 1-2.6-6.4L21 8M21 3v5h-5', download: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3', x: 'M18 6 6 18M6 6l12 12',
  trash: 'M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6', check: 'M20 6 9 17l-5-5', up: 'M7 17 17 7M7 7h10v10', down: 'M17 7 7 17M17 17H7V7', cal: 'M3 5h18v16H3zM16 3v4M8 3v4M3 10h18',
  cmd: 'M9 6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3z', chevl: 'M15 18l-6-6 6-6', chevr: 'M9 18l6-6-6-6', edit: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1', filter: 'M3 4h18l-7 8v6l-4 2v-8z', alert: 'M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z',
  swap: 'M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7', spark: 'M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z', bot: 'M12 8V4M8 4h8M5 8h14v11H5zM9 13h.01M15 13h.01', more: 'M5 12h.01M12 12h.01M19 12h.01', logout: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9',
};
const icon = (n, cls) => { const e = s('svg', { viewBox: '0 0 24 24', class: 'i' + (cls ? ' ' + cls : ''), 'aria-hidden': 'true' }, s('path', { d: ICONS[n] || '' })); return e; };
const money = (v, cls) => h('span', { class: 'money num ' + (cls || '') }, fmt(v));

/* ───────────── estado ───────────── */
const S = {
  me: null, membros: [], tx: [], contas: [], cats: [], orc: [], metas: [],
  view: store.get('view', 'overview'),
  period: store.get('period', 'mes'), custom: store.get('custom', { from: '', to: '' }),
  gMember: '', gAccount: '',
  txf: { q: '', tipo: '', cat: '', status: '', min: '', max: '', sort: 'data', dir: -1, page: 0 },
  sel: new Set(), budgetMonth: today().slice(0, 7),
  privacy: store.get('privacy', false), theme: store.get('theme', 'dark'),
  lastSync: 0, loading: false, audit: null,
};

/* ───────────── API ───────────── */
function call(action, payload) {
  if (DEMO) return Demo.call(action, payload || {});
  return MFAuth.call(action, payload || {});
}

async function load(silent) {
  if (S.loading) return; S.loading = true;
  const pb = $('#progress'); pb.className = ''; void pb.offsetWidth; pb.className = 'on';
  try {
    const d = await call('bootstrap', {});
    S.me = d.me; S.membros = d.membros || []; S.contas = d.contas || []; S.cats = d.categorias || [];
    S.orc = d.orcamentos || []; S.metas = d.metas || []; S.tx = (d.transacoes || []).map(t => Object.assign(t, { valor: Number(t.valor) || 0 }));
    S.lastSync = Date.now();
    render();
    if (d.truncado) toast('Mostrando as 30 mil transações mais recentes.', { err: true });
  } catch (e) { if (e && e.handled) return; toast(e.message, { err: true }); if (!S.me) fatal(e.message); }
  finally { S.loading = false; $('#progress').className = 'done'; const l = $('#loading'); if (l) l.remove(); }
}

/* ───────────── cálculos ───────────── */
function range() {
  const t = today(), y = +t.slice(0, 4), m = +t.slice(5, 7);
  const first = (yy, mm) => yy + '-' + pad(mm) + '-01';
  const lastOf = (yy, mm) => iso(new Date(yy, mm, 0));
  let from, to;
  switch (S.period) {
    case 'mes': from = first(y, m); to = lastOf(y, m); break;
    case 'mes_ant': { const d = new Date(y, m - 2, 1); from = iso(d); to = lastOf(d.getFullYear(), d.getMonth() + 1); break; }
    case '3m': from = iso(new Date(y, m - 3, 1)); to = lastOf(y, m); break;
    case '6m': from = iso(new Date(y, m - 6, 1)); to = lastOf(y, m); break;
    case '12m': from = iso(new Date(y, m - 12, 1)); to = lastOf(y, m); break;
    case 'ano': from = y + '-01-01'; to = y + '-12-31'; break;
    case 'tudo': { const ds = S.tx.map(x => x.data).sort(); from = ds[0] || first(y, m); to = ds[ds.length - 1] > lastOf(y, m) ? ds[ds.length - 1] : lastOf(y, m); break; }
    case 'custom': from = S.custom.from || first(y, m); to = S.custom.to || lastOf(y, m); if (from > to) [from, to] = [to, from]; break;
    default: from = first(y, m); to = lastOf(y, m);
  }
  const days = Math.round((parseD(to) - parseD(from)) / 864e5) + 1;
  const pTo = iso(new Date(parseD(from).getTime() - 864e5));
  const pFrom = iso(new Date(parseD(pTo).getTime() - (days - 1) * 864e5));
  return { from, to, pFrom, pTo, days };
}
const globalMatch = t => (!S.gMember || t.membro === S.gMember) && (!S.gAccount || t.conta === S.gAccount || t.conta_destino === S.gAccount);
const inRange = (t, a, b) => t.data >= a && t.data <= b;
function totals(list) {
  let rec = 0, desp = 0;
  for (const t of list) { if (t.tipo === 'receita') rec += t.valor; else if (t.tipo === 'despesa') desp += t.valor; }
  return { rec, desp, net: rec - desp, rate: rec > 0 ? (rec - desp) / rec * 100 : null };
}
function byCategory(list) {
  const m = new Map();
  for (const t of list) if (t.tipo === 'despesa') m.set(t.categoria, (m.get(t.categoria) || 0) + t.valor);
  return [...m.entries()].map(([name, value]) => ({ name, value, color: catColor(name, 'despesa') })).sort((a, b) => b.value - a.value);
}
function catColor(name, tipo) { const c = S.cats.find(c => c.nome === name && (!tipo || c.tipo === tipo)); return safeColor(c && c.cor); }
function accountBalances(upTo) {
  return S.contas.map(c => {
    let b = Number(c.saldo_inicial) || 0;
    for (const t of S.tx) {
      if (t.status !== 'pago' || (upTo && t.data > upTo)) continue;
      if (t.conta === c.nome) b += t.tipo === 'receita' ? t.valor : -t.valor;
      if (t.tipo === 'transferencia' && t.conta_destino === c.nome) b += t.valor;
    }
    return Object.assign({}, c, { saldo: Math.round(b * 100) / 100 });
  });
}
const isActive = x => x.ativo === 'sim' || x.ativo === true;
function monthly(list, months) {
  const map = new Map(months.map(k => [k, { k, rec: 0, desp: 0 }]));
  for (const t of list) { const r = map.get(monthKey(t.data)); if (!r) continue; if (t.tipo === 'receita') r.rec += t.valor; else if (t.tipo === 'despesa') r.desp += t.valor; }
  return months.map(k => map.get(k));
}
const deltaPct = (cur, prev) => prev ? (cur - prev) / Math.abs(prev) * 100 : null;
function deltaChip(cur, prev, goodWhenUp) {
  const d = deltaPct(cur, prev);
  if (d == null) return h('span', { class: 'delta nt' }, 'sem base');
  const good = goodWhenUp ? d >= 0 : d <= 0;
  return h('span', { class: 'delta ' + (Math.abs(d) < 0.05 ? 'nt' : good ? 'up' : 'dn'), title: 'vs. período anterior' }, icon(d >= 0 ? 'up' : 'down'), pct(d));
}

/* ───────────── shell ───────────── */
const VIEWS = [
  { id: 'overview', t: 'Visão geral', i: 'home', k: '1' },
  { id: 'tx', t: 'Transações', i: 'list', k: '2' },
  { id: 'budget', t: 'Orçamentos', i: 'pie', k: '3' },
  { id: 'goals', t: 'Metas', i: 'target', k: '4' },
  { id: 'accounts', t: 'Contas', i: 'wallet', k: '5' },
  { id: 'reports', t: 'Relatórios', i: 'chart', k: '6' },
  { id: 'audit', t: 'Auditoria', i: 'shield', k: '7', admin: true },
  { id: 'settings', t: 'Ajustes', i: 'gear', k: '8' },
];
const canWrite = () => S.me && S.me.escopos && S.me.escopos.includes('write');
const isAdmin = () => S.me && S.me.escopos && S.me.escopos.includes('admin');

function go(view) { if (!VIEWS.find(v => v.id === view) || (view === 'audit' && !isAdmin())) view = 'overview'; S.view = view; store.set('view', view); S.sel.clear(); render(); window.scrollTo(0, 0); }

function render() {
  document.documentElement.dataset.theme = S.theme;
  document.body.classList.toggle('priv', S.privacy);
  const root = $('#root');
  const views = VIEWS.filter(v => !v.admin || isAdmin());
  if (!views.find(v => v.id === S.view)) S.view = 'overview';
  const cur = views.find(v => v.id === S.view);
  const content = h('div', { id: 'view' });
  const app = h('div', { class: 'app' },
    h('aside', { class: 'side' },
      h('div', { class: 'brand' }, h('div', { class: 'logo' }, 'M'), h('div', null, h('b', null, 'Marechal'), h('small', null, 'Finance'))),
      views.map(v => h('button', { class: 'nav' + (v.id === S.view ? ' on' : ''), onclick: () => go(v.id), title: v.t + ' (' + v.k + ')' }, icon(v.i), v.t, h('kbd', null, v.k))),
      h('div', { class: 'foot' }, h('div', { class: 'avatar' }, (S.me && S.me.nome || '?').slice(0, 1).toUpperCase()),
        h('div', { style: { minWidth: 0 } }, h('b', null, S.me ? S.me.nome : '—'), h('small', null, S.me ? (S.me.papel === 'admin' ? 'Administrador' : S.me.papel === 'editor' ? 'Editor' : S.me.papel) : ''))),
      DEMO ? null : h('button', { class: 'btn icon sm ghost', title: 'Sair', 'aria-label': 'Sair', style: { marginLeft: 'auto' }, onclick: () => MFAuth.signOut() }, icon('logout'))
    ),
    h('main', null, topbar(cur), content),
    h('nav', { class: 'mnav' }, views.filter(v => ['overview', 'tx', 'budget', 'accounts', 'reports'].includes(v.id)).map(v => h('button', { class: v.id === S.view ? 'on' : '', onclick: () => go(v.id) }, icon(v.i), v.t.split(' ')[0])),
      h('button', { onclick: openCmdk }, icon('more'), 'Mais'))
  );
  root.replaceChildren(app);
  if (DEMO && !$('.demo-flag')) document.body.append(h('div', { class: 'demo-flag' }, 'DEMONSTRAÇÃO — dados fictícios'));
  ({ overview: vOverview, tx: vTx, budget: vBudget, goals: vGoals, accounts: vAccounts, reports: vReports, audit: vAudit, settings: vSettings })[S.view](content);
}

function topbar(cur) {
  const r = range();
  const periods = [['mes', 'Este mês'], ['mes_ant', 'Mês passado'], ['3m', '3M'], ['6m', '6M'], ['12m', '12M'], ['ano', 'Ano'], ['tudo', 'Tudo'], ['custom', 'Período…']];
  const showPeriod = !['budget', 'goals', 'accounts', 'audit', 'settings'].includes(S.view);
  const membros = S.membros;
  const bar = h('div', null,
    h('div', { class: 'top' },
      h('h1', null, cur.t),
      h('div', { class: 'sp' }),
      h('div', { class: 'search hide-m' }, icon('search'), h('input', { class: 'inp', id: 'gsearch', placeholder: 'Buscar transações…  ( / )', value: S.txf.q, oninput: debounce(e => { S.txf.q = e.target.value; S.txf.page = 0; if (S.view !== 'tx') { go('tx'); setTimeout(() => { const i = $('#gsearch'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 0); } else rerenderView(); }, 180) })),
      h('button', { class: 'btn icon ghost', title: 'Ocultar valores (P)', onclick: togglePrivacy }, icon(S.privacy ? 'eyeoff' : 'eye')),
      h('button', { class: 'btn icon ghost hide-m', title: 'Tema', onclick: toggleTheme }, icon(S.theme === 'dark' ? 'sun' : 'moon')),
      h('button', { class: 'btn icon ghost', id: 'syncBtn', title: syncLabel(), onclick: () => load() }, icon('refresh')),
      h('button', { class: 'btn icon ghost hide-m', title: 'Comandos (Ctrl+K)', onclick: openCmdk }, icon('cmd')),
      canWrite() ? h('button', { class: 'btn gold', onclick: () => txModal() }, icon('plus'), h('span', { class: 'hide-m' }, 'Nova transação')) : null
    ),
    showPeriod ? h('div', { class: 'filters' },
      h('div', { class: 'seg', role: 'tablist' }, periods.map(([id, t]) => h('button', { class: S.period === id ? 'on' : '', onclick: () => { S.period = id; store.set('period', id); S.txf.page = 0; render(); } }, t))),
      S.period === 'custom' ? [
        h('input', { type: 'date', class: 'inp', value: S.custom.from, onchange: e => { S.custom.from = e.target.value; store.set('custom', S.custom); render(); } }),
        h('span', { class: 'muted' }, 'até'),
        h('input', { type: 'date', class: 'inp', value: S.custom.to, onchange: e => { S.custom.to = e.target.value; store.set('custom', S.custom); render(); } })] : null,
      h('select', { class: 'inp', onchange: e => { S.gMember = e.target.value; S.txf.page = 0; render(); }, title: 'Membro' },
        h('option', { value: '' }, 'Todos os membros'), membros.map(m => h('option', { value: m, selected: S.gMember === m }, m))),
      h('select', { class: 'inp', onchange: e => { S.gAccount = e.target.value; S.txf.page = 0; render(); }, title: 'Conta' },
        h('option', { value: '' }, 'Todas as contas'), S.contas.filter(isActive).map(c => h('option', { value: c.nome, selected: S.gAccount === c.nome }, c.nome))),
      h('span', { class: 'faint', style: { fontSize: '12px' } }, dLabel(r.from) + ' → ' + dLabel(r.to))
    ) : h('div', { style: { height: '14px' } })
  );
  return bar;
}
function syncLabel() { if (!S.lastSync) return 'Atualizar'; const m = Math.round((Date.now() - S.lastSync) / 60000); return 'Atualizado ' + (m < 1 ? 'agora' : 'há ' + m + ' min') + ' — clique para atualizar'; }
function rerenderView() { const v = $('#view'); if (!v) return render(); v.replaceChildren(); ({ overview: vOverview, tx: vTx, budget: vBudget, goals: vGoals, accounts: vAccounts, reports: vReports, audit: vAudit, settings: vSettings })[S.view](v); }
function togglePrivacy() { S.privacy = !S.privacy; store.set('privacy', S.privacy); render(); }
function toggleTheme() { S.theme = S.theme === 'dark' ? 'light' : 'dark'; store.set('theme', S.theme); render(); }

/* ───────────── tooltip ───────────── */
const tip = {
  show(e, title, rows) {
    const el = $('#tip');
    clearTimeout(tip._t); if (e.touches) tip._t = setTimeout(() => tip.hide(), 2500);
    fill(el, h('b', null, title), rows.map(([k, v, cls]) => h('div', null, h('span', { class: 'muted' }, k), h('span', { class: 'num money ' + (cls || '') }, v))));
    el.classList.add('on');
    const x = (e.touches ? e.touches[0].clientX : e.clientX), y = (e.touches ? e.touches[0].clientY : e.clientY);
    const w = el.offsetWidth, hh = el.offsetHeight;
    el.style.left = Math.min(window.innerWidth - w - 8, Math.max(8, x + 14)) + 'px';
    el.style.top = Math.max(8, y - hh - 12) + 'px';
  },
  hide() { $('#tip').classList.remove('on'); }
};

/* ───────────── gráficos (SVG próprio, sem bibliotecas externas) ───────────── */
function niceMax(v) { if (v <= 0) return 100; const p = Math.pow(10, Math.floor(Math.log10(v))); const n = v / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p; }
function cashflowChart(data) {
  const W = 720, H = 250, L = 58, R = 12, T = 14, B = 28;
  const max = niceMax(Math.max(1, ...data.map(d => Math.max(d.rec, d.desp))));
  const minNet = Math.min(0, ...data.map(d => d.rec - d.desp));
  const min = minNet < 0 ? -niceMax(-minNet) : 0;
  const y = v => T + (H - T - B) * (1 - (v - min) / (max - min));
  const bw = (W - L - R) / data.length;
  const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'chart', role: 'img', 'aria-label': 'Fluxo de caixa mensal' });
  for (let i = 0; i <= 4; i++) { const v = min + (max - min) * i / 4; svg.append(s('line', { x1: L, x2: W - R, y1: y(v), y2: y(v), class: 'grid-l' }), s('text', { x: L - 8, y: y(v) + 4, 'text-anchor': 'end', class: 'money' }, fmtK(v))); }
  const pts = [];
  data.forEach((d, i) => {
    const x0 = L + i * bw, w = Math.min(18, bw * 0.3);
    const cx = x0 + bw / 2;
    svg.append(
      s('rect', { x: cx - w - 1.5, y: y(d.rec), width: w, height: Math.max(0, y(0) - y(d.rec)), rx: 4, fill: 'var(--pos)', opacity: .9 }),
      s('rect', { x: cx + 1.5, y: y(d.desp), width: w, height: Math.max(0, y(0) - y(d.desp)), rx: 4, fill: 'var(--neg)', opacity: .9 }),
      s('text', { x: cx, y: H - 8, 'text-anchor': 'middle' }, mLabel(d.k)));
    pts.push([cx, y(d.rec - d.desp)]);
  });
  if (pts.length > 1) svg.append(s('path', { d: 'M' + pts.map(p => p.join(',')).join('L'), fill: 'none', stroke: 'var(--accent)', 'stroke-width': 2.4, 'stroke-linejoin': 'round' }));
  pts.forEach(p => svg.append(s('circle', { cx: p[0], cy: p[1], r: 3.5, fill: 'var(--card)', stroke: 'var(--accent)', 'stroke-width': 2 })));
  data.forEach((d, i) => {
    const hl = s('rect', { x: L + i * bw, y: T, width: bw, height: H - T - B, fill: 'var(--text)', opacity: 0 });
    const ev = e => { hl.setAttribute('opacity', .05); tip.show(e, mLabel(d.k), [['Receitas', fmt(d.rec), 'pos'], ['Despesas', fmt(d.desp), 'neg'], ['Resultado', fmt(d.rec - d.desp), d.rec - d.desp >= 0 ? 'pos' : 'neg']]); };
    hl.addEventListener('mousemove', ev); hl.addEventListener('touchstart', ev, { passive: true });
    hl.addEventListener('mouseleave', () => { hl.setAttribute('opacity', 0); tip.hide(); });
    svg.append(hl);
  });
  return svg;
}
function donut(items, opts) {
  opts = opts || {};
  const total = items.reduce((a, b) => a + b.value, 0);
  const R = 84, r = 56, C = 90;
  const svg = s('svg', { viewBox: '0 0 180 180', width: 180, height: 180, role: 'img', 'aria-label': 'Despesas por categoria' });
  const paths = [];
  let a0 = -Math.PI / 2;
  const legend = h('div', { class: 'lg' });
  if (!total) { svg.append(s('circle', { cx: C, cy: C, r: (R + r) / 2, fill: 'none', stroke: 'var(--line)', 'stroke-width': R - r })); }
  items.forEach((it, idx) => {
    const frac = it.value / total; if (!frac) return;
    const a1 = a0 + frac * Math.PI * 2 - (items.length > 1 ? 0.012 : 0);
    const large = a1 - a0 > Math.PI ? 1 : 0;
    const p = (rad, ang) => [C + rad * Math.cos(ang), C + rad * Math.sin(ang)].map(n => n.toFixed(2)).join(',');
    const d = frac >= 0.9999
      ? `M${C},${C - R}A${R},${R} 0 1 1 ${C - 0.01},${C - R}L${C - 0.01},${C - r}A${r},${r} 0 1 0 ${C},${C - r}Z`
      : `M${p(R, a0)}A${R},${R} 0 ${large} 1 ${p(R, a1)}L${p(r, a1)}A${r},${r} 0 ${large} 0 ${p(r, a0)}Z`;
    const path = s('path', { d, fill: safeColor(it.color), class: 'slice' });
    const li = h('button', { class: 'lg-it' }, h('span', { class: 'dot', style: { background: safeColor(it.color) } }), h('span', { class: 'n' }, it.name || '(sem categoria)'), h('span', { class: 'muted num' }, (frac * 100).toFixed(0) + '%'), h('span', { class: 'num money', style: { textAlign: 'right' } }, fmt(it.value)));
    const on = e => { paths.forEach((q, j) => q.classList.toggle('dim', j !== idx)); li.classList.add('hl'); if (e && e.clientX) tip.show(e, it.name, [['Valor', fmt(it.value)], ['Participação', (frac * 100).toFixed(1).replace('.', ',') + '%']]); };
    const off = () => { paths.forEach(q => q.classList.remove('dim')); li.classList.remove('hl'); tip.hide(); };
    path.addEventListener('mousemove', on); path.addEventListener('mouseleave', off); li.addEventListener('mouseenter', on); li.addEventListener('mouseleave', off);
    if (opts.onClick) { path.addEventListener('click', () => { tip.hide(); opts.onClick(it); }); li.addEventListener('click', () => opts.onClick(it)); }
    paths.push(path); svg.append(path); legend.append(li);
    a0 = a0 + frac * Math.PI * 2;
  });
  svg.append(s('text', { x: C, y: C - 4, 'text-anchor': 'middle', fill: 'var(--muted)', 'font-size': 11 }, opts.label || 'Total'),
    s('text', { x: C, y: C + 15, 'text-anchor': 'middle', fill: 'var(--text)', 'font-size': 15, 'font-weight': 700, class: 'money' }, fmtK(total)));
  if (!items.length) legend.append(h('div', { class: 'empty' }, 'Sem despesas no período'));
  return h('div', { class: 'donut-wrap' }, h('div', null, svg), legend);
}
function lineChart(labels, series, opts) {
  opts = opts || {};
  const W = 1000, H = opts.h || 280, L = 64, R = 12, T = 14, B = 28;
  const all = series.flatMap(x => x.values);
  const max = niceMax(Math.max(1, ...all)); const mn = Math.min(0, ...all); const min = mn < 0 ? -niceMax(-mn) : 0;
  const x = i => L + (labels.length === 1 ? (W - L - R) / 2 : i * (W - L - R) / (labels.length - 1));
  const y = v => T + (H - T - B) * (1 - (v - min) / (max - min));
  const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'chart', role: 'img' });
  const defs = s('defs'); svg.append(defs);
  for (let i = 0; i <= 4; i++) { const v = min + (max - min) * i / 4; svg.append(s('line', { x1: L, x2: W - R, y1: y(v), y2: y(v), class: 'grid-l' }), s('text', { x: L - 8, y: y(v) + 4, 'text-anchor': 'end', class: 'money' }, fmtK(v))); }
  const step = Math.ceil(labels.length / 12);
  labels.forEach((l, i) => { if (i % step === 0 || i === labels.length - 1) svg.append(s('text', { x: x(i), y: H - 8, 'text-anchor': 'middle' }, l)); });
  series.forEach((se, si) => {
    const gid = 'g' + si + Math.random().toString(36).slice(2, 7);
    defs.append(s('linearGradient', { id: gid, x1: 0, x2: 0, y1: 0, y2: 1 }, s('stop', { offset: '0%', 'stop-color': se.color, 'stop-opacity': .28 }), s('stop', { offset: '100%', 'stop-color': se.color, 'stop-opacity': 0 })));
    const pts = se.values.map((v, i) => [x(i), y(v)]);
    if (opts.area !== false && pts.length > 1) svg.append(s('path', { d: 'M' + pts.map(p => p.join(',')).join('L') + `L${pts[pts.length - 1][0]},${y(Math.max(min, 0))}L${pts[0][0]},${y(Math.max(min, 0))}Z`, fill: `url(#${gid})` }));
    svg.append(s('path', { d: 'M' + pts.map(p => p.join(',')).join('L'), fill: 'none', stroke: se.color, 'stroke-width': 2.4, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }));
  });
  const cursor = s('line', { y1: T, y2: H - B, stroke: 'var(--line-2)', opacity: 0 }); svg.append(cursor);
  const hit = s('rect', { x: L, y: T, width: W - L - R, height: H - T - B, fill: 'transparent' });
  const ev = e => {
    const rect = svg.getBoundingClientRect(); const cx = ((e.touches ? e.touches[0].clientX : e.clientX) - rect.left) / rect.width * W;
    const i = Math.max(0, Math.min(labels.length - 1, Math.round((cx - L) / ((W - L - R) / Math.max(1, labels.length - 1)))));
    cursor.setAttribute('x1', x(i)); cursor.setAttribute('x2', x(i)); cursor.setAttribute('opacity', 1);
    tip.show(e, labels[i], series.map(se => [se.name, fmt(se.values[i])]));
  };
  hit.addEventListener('mousemove', ev); hit.addEventListener('touchstart', ev, { passive: true }); hit.addEventListener('mouseleave', () => { cursor.setAttribute('opacity', 0); tip.hide(); });
  svg.append(hit);
  return svg;
}
function sparkline(values, color) {
  const W = 90, H = 30, max = Math.max(...values, 1), min = Math.min(...values, 0);
  const pts = values.map((v, i) => [(i / Math.max(1, values.length - 1)) * W, H - 2 - (H - 4) * (v - min) / ((max - min) || 1)]);
  return s('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, class: 'spark' }, s('path', { d: 'M' + pts.map(p => p.map(n => n.toFixed(1)).join(',')).join('L'), fill: 'none', stroke: color, 'stroke-width': 2, 'stroke-linecap': 'round' }));
}
function ring(p, color) {
  const R = 36, c = 2 * Math.PI * R, v = Math.max(0, Math.min(1, p));
  return h('div', { class: 'ring' }, s('svg', { viewBox: '0 0 86 86', width: 86, height: 86 },
    s('circle', { cx: 43, cy: 43, r: R, fill: 'none', stroke: 'var(--card-2)', 'stroke-width': 8 }),
    s('circle', { cx: 43, cy: 43, r: R, fill: 'none', stroke: safeColor(color), 'stroke-width': 8, 'stroke-linecap': 'round', 'stroke-dasharray': `${c * v} ${c}`, transform: 'rotate(-90 43 43)' })),
    h('b', null, Math.round(p * 100) + '%'));
}

/* ───────────── VISÃO GERAL ───────────── */
function vOverview(el) {
  const r = range();
  const base = S.tx.filter(globalMatch);
  const cur = base.filter(t => inRange(t, r.from, r.to));
  const prev = base.filter(t => inRange(t, r.pFrom, r.pTo));
  const T = totals(cur), P = totals(prev);
  const bals = accountBalances();
  const totalBal = bals.filter(isActive).filter(c => !S.gAccount || c.nome === S.gAccount).reduce((a, c) => a + c.saldo, 0);
  const last6 = monthsBetween(addM(today().slice(0, 7) + '-01', -5), today());
  const m6 = monthly(base, last6);
  const months = monthsBetween(r.days > 62 ? r.from : addM(r.to.slice(0, 7) + '-01', -5), r.to);
  const flow = monthly(base, months.slice(-24));

  el.append(h('div', { class: 'grid g4' },
    h('div', { class: 'card kpi hero' }, h('div', { class: 'lbl' }, icon('wallet'), 'Saldo em contas'), h('div', { class: 'val' }, money(totalBal, totalBal < 0 ? 'neg' : '')),
      h('span', { class: 'muted', style: { fontSize: '12px' } }, 'Só lançamentos pagos')),
    h('div', { class: 'card kpi' }, h('div', { class: 'lbl' }, h('span', { class: 'dot', style: { background: 'var(--pos)' } }), 'Receitas'), h('div', { class: 'val' }, money(T.rec)), deltaChip(T.rec, P.rec, true), sparkline(m6.map(x => x.rec), 'var(--pos)')),
    h('div', { class: 'card kpi' }, h('div', { class: 'lbl' }, h('span', { class: 'dot', style: { background: 'var(--neg)' } }), 'Despesas'), h('div', { class: 'val' }, money(T.desp)), deltaChip(T.desp, P.desp, false), sparkline(m6.map(x => x.desp), 'var(--neg)')),
    h('div', { class: 'card kpi' }, h('div', { class: 'lbl' }, h('span', { class: 'dot', style: { background: 'var(--accent)' } }), 'Resultado'), h('div', { class: 'val' }, money(T.net, T.net >= 0 ? 'pos' : 'neg')),
      h('span', { class: 'muted', style: { fontSize: '12px' } }, 'Taxa de poupança: ', h('b', { class: T.rate == null ? '' : T.rate >= 0 ? 'pos' : 'neg' }, T.rate == null ? '—' : T.rate.toFixed(1).replace('.', ',') + '%')))
  ));

  const cats = byCategory(cur);
  el.append(h('div', { class: 'grid g-main', style: { marginTop: '16px' } },
    h('div', { class: 'card' }, h('h3', null, 'Fluxo de caixa', h('span', { class: 'sp' }), h('div', { class: 'legend' }, h('span', null, h('i', { class: 'dot', style: { background: 'var(--pos)' } }), 'Receitas'), h('span', null, h('i', { class: 'dot', style: { background: 'var(--neg)' } }), 'Despesas'), h('span', null, h('i', { class: 'dot', style: { background: 'var(--accent)' } }), 'Resultado'))),
      cashflowChart(flow)),
    h('div', { class: 'card' }, h('h3', null, 'Despesas por categoria', h('span', { class: 'sp' }), h('small', null, 'clique para filtrar')),
      donut(cats.slice(0, 12), { label: 'Despesas', onClick: it => { S.txf = Object.assign(S.txf, { cat: it.name, tipo: 'despesa', page: 0 }); go('tx'); } }))
  ));

  // Orçamento do mês + próximos vencimentos + insights
  const mk = r.to.slice(0, 7) < today().slice(0, 7) ? r.to.slice(0, 7) : today().slice(0, 7);
  const budgets = budgetRows(mk).filter(b => b.limite > 0).sort((a, b) => b.gasto / b.limite - a.gasto / a.limite).slice(0, 6);
  const t0 = today(), t30 = iso(new Date(Date.now() + 30 * 864e5));
  const upcoming = base.filter(t => t.status === 'pendente' && t.data <= t30).sort((a, b) => a.data < b.data ? -1 : 1).slice(0, 7);
  el.append(h('div', { class: 'grid g3', style: { marginTop: '16px' } },
    h('div', { class: 'card' }, h('h3', null, 'Orçamento de ' + mLabel(mk), h('span', { class: 'sp' }), h('button', { class: 'btn sm ghost', onclick: () => { S.budgetMonth = mk; go('budget'); } }, 'Ver tudo')),
      budgets.length ? budgets.map(b => budgetLine(b)) : h('div', { class: 'empty' }, 'Nenhum orçamento definido.', h('br'), canWrite() ? h('button', { class: 'btn sm', style: { marginTop: '10px' }, onclick: () => { S.budgetMonth = mk; go('budget'); } }, 'Definir orçamentos') : null)),
    h('div', { class: 'card' }, h('h3', null, 'A pagar / receber', h('span', { class: 'sp' }), h('small', null, 'próximos 30 dias')),
      upcoming.length ? upcoming.map(t => h('div', { class: 'row', style: { cursor: 'pointer' }, onclick: () => txModal(t) },
        h('span', { class: 'badge ' + (t.data < t0 ? 'atrasado' : 'pendente') }, t.data < t0 ? 'Atrasado' : dShort(t.data)),
        h('div', { class: 't' }, h('b', null, t.descricao), h('small', null, t.categoria || t.conta)),
        money(t.tipo === 'despesa' ? -t.valor : t.valor, t.tipo === 'despesa' ? 'neg' : 'pos'),
        canWrite() ? h('button', { class: 'btn icon sm ghost', title: 'Marcar como pago', onclick: e => { e.stopPropagation(); updateTx(t, { status: 'pago' }, 'Marcado como pago'); } }, icon('check')) : null
      )) : h('div', { class: 'empty' }, 'Nada pendente. 🎉')),
    h('div', { class: 'card' }, h('h3', null, icon('spark'), 'Insights'), insights(cur, prev, r))
  ));

  el.append(h('div', { class: 'grid g2', style: { marginTop: '16px' } },
    h('div', { class: 'card' }, h('h3', null, 'Contas', h('span', { class: 'sp' }), h('button', { class: 'btn sm ghost', onclick: () => go('accounts') }, 'Gerenciar')),
      bals.filter(isActive).map(c => h('div', { class: 'row' }, h('span', { class: 'dot', style: { background: safeColor(c.cor) } }), h('div', { class: 't' }, h('b', null, c.nome), h('small', null, TIPO_CONTA[c.tipo] || c.tipo)), money(c.saldo, c.saldo < 0 ? 'neg' : '')))),
    h('div', { class: 'card' }, h('h3', null, 'Últimas transações', h('span', { class: 'sp' }), h('button', { class: 'btn sm ghost', onclick: () => go('tx') }, 'Ver todas')),
      cur.slice().sort((a, b) => a.data < b.data ? 1 : -1).slice(0, 7).map(txRow), cur.length ? null : h('div', { class: 'empty' }, 'Sem transações no período.'))
  ));
}
const TIPO_CONTA = { corrente: 'Conta corrente', poupanca: 'Poupança', cartao: 'Cartão de crédito', dinheiro: 'Dinheiro', investimento: 'Investimento', outro: 'Outro' };
function txRow(t) {
  const sign = t.tipo === 'despesa' ? -1 : t.tipo === 'receita' ? 1 : 0;
  return h('div', { class: 'row', style: { cursor: 'pointer' }, onclick: () => txModal(t) },
    h('span', { class: 'dot', style: { background: t.tipo === 'transferencia' ? 'var(--primary)' : catColor(t.categoria, t.tipo) } }),
    h('div', { class: 't' }, h('b', null, t.descricao), h('small', null, dShort(t.data) + ' · ' + (t.tipo === 'transferencia' ? t.conta + ' → ' + t.conta_destino : t.categoria) + (String(t.criado_por).startsWith('agente:') ? ' · via ' + agentName(t.criado_por) : ''))),
    money(sign ? sign * t.valor : t.valor, sign > 0 ? 'pos' : sign < 0 ? '' : 'muted'));
}
const agentName = a => String(a).replace(/^agente:/, '') + '.ai';
function insights(cur, prev, r) {
  const out = [];
  const cc = byCategory(cur), pc = new Map(byCategory(prev).map(x => [x.name, x.value]));
  let best = null;
  for (const c of cc) { const p = pc.get(c.name) || 0; if (p > 0 && c.value - p > (best ? best.diff : 0)) best = { name: c.name, diff: c.value - p, pct: (c.value - p) / p * 100 }; }
  if (best && best.pct > 10) out.push(['alert', `“${best.name}” subiu ${best.pct.toFixed(0)}% vs. período anterior (+${fmt(best.diff)}).`]);
  const big = cur.filter(t => t.tipo === 'despesa').sort((a, b) => b.valor - a.valor)[0];
  if (big) out.push(['down', `Maior despesa: “${big.descricao}” — ${fmt(big.valor)} em ${dShort(big.data)}.`]);
  const T = totals(cur.filter(t => t.data <= today()));
  const elapsed = Math.min(r.days, Math.max(1, Math.round((parseD(today() < r.to ? today() : r.to) - parseD(r.from)) / 864e5) + 1));
  if (T.desp && today() >= r.from) out.push(['cal', `Gasto médio diário: ${fmt(T.desp / elapsed)}.`]);
  if (S.period === 'mes' && T.desp) { const proj = T.desp / elapsed * r.days; out.push(['chart', `Projeção de despesas no mês: ${fmt(proj)}.`]); }
  const viaAg = cur.filter(t => String(t.criado_por).startsWith('agente:')).length;
  if (viaAg) out.push(['bot', `${viaAg} lançamento(s) do período vieram dos seus agentes de IA.`]);
  if (!out.length) out.push(['spark', 'Lance algumas transações para ver insights aqui.']);
  return out.map(([i, t]) => h('div', { class: 'insight' }, icon(i), h('span', { class: /R\$/.test(t) ? 'money' : '' }, t)));
}

/* ───────────── TRANSAÇÕES ───────────── */
function filteredTx() {
  const r = range(), f = S.txf, q = norm(f.q);
  const min = f.min === '' ? null : Number(f.min), max = f.max === '' ? null : Number(f.max);
  let list = S.tx.filter(t => globalMatch(t) && inRange(t, r.from, r.to)
    && (!f.tipo || t.tipo === f.tipo) && (!f.cat || t.categoria === f.cat)
    && (!f.status || (f.status === 'atrasado' ? t.status === 'pendente' && t.data < today() : t.status === f.status))
    && (min == null || t.valor >= min) && (max == null || t.valor <= max)
    && (!q || norm(t.descricao + ' ' + t.categoria + ' ' + t.conta + ' ' + t.tags + ' ' + t.notas + ' ' + t.membro).includes(q)));
  const k = f.sort, d = f.dir;
  list.sort((a, b) => { const x = a[k], y = b[k]; return (typeof x === 'number' ? x - y : String(x).localeCompare(String(y), 'pt-BR')) * d || (a.data < b.data ? 1 : -1); });
  return list;
}
function vTx(el) {
  const f = S.txf;
  const list = filteredTx();
  const PAGE = 50, pages = Math.max(1, Math.ceil(list.length / PAGE));
  if (f.page >= pages) f.page = pages - 1;
  const pageList = list.slice(f.page * PAGE, f.page * PAGE + PAGE);
  const T = totals(list);
  const catOpts = S.cats.filter(c => !f.tipo || c.tipo === f.tipo).map(c => c.nome).filter((n, i, a) => a.indexOf(n) === i).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  const setF = (k, v) => { f[k] = v; f.page = 0; S.sel.clear(); rerenderView(); };
  const active = f.tipo || f.cat || f.status || f.min !== '' || f.max !== '' || f.q;

  el.append(h('div', { class: 'filters', style: { paddingTop: 0 } },
    h('div', { class: 'search', style: { flex: '1 1 220px' } }, icon('search'), h('input', { class: 'inp', style: { width: '100%' }, id: 'txsearch', placeholder: 'Descrição, tag, nota…', value: f.q, oninput: debounce(e => { f.q = e.target.value; f.page = 0; rerenderView(); const i = $('#txsearch'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 200) })),
    h('div', { class: 'seg' }, [['', 'Todas'], ['despesa', 'Despesas'], ['receita', 'Receitas'], ['transferencia', 'Transf.']].map(([v, t]) => h('button', { class: f.tipo === v ? 'on' : '', onclick: () => { f.cat = ''; setF('tipo', v); } }, t))),
    h('select', { class: 'inp', onchange: e => setF('cat', e.target.value) }, h('option', { value: '' }, 'Todas as categorias'), catOpts.map(n => h('option', { value: n, selected: f.cat === n }, n))),
    h('select', { class: 'inp', onchange: e => setF('status', e.target.value) }, [['', 'Qualquer status'], ['pago', 'Pagos'], ['pendente', 'Pendentes'], ['atrasado', 'Atrasados']].map(([v, t]) => h('option', { value: v, selected: f.status === v }, t))),
    h('input', { class: 'inp', type: 'number', min: 0, step: '0.01', placeholder: 'Valor mín.', style: { width: '110px' }, value: f.min, onchange: e => setF('min', e.target.value) }),
    h('input', { class: 'inp', type: 'number', min: 0, step: '0.01', placeholder: 'Valor máx.', style: { width: '110px' }, value: f.max, onchange: e => setF('max', e.target.value) }),
    active ? h('button', { class: 'btn ghost sm', onclick: () => { Object.assign(f, { q: '', tipo: '', cat: '', status: '', min: '', max: '', page: 0 }); const g = $('#gsearch'); if (g) g.value = ''; rerenderView(); } }, icon('x'), 'Limpar') : null,
    h('div', { class: 'sp' }),
    h('button', { class: 'btn sm', onclick: () => exportCsv(list) }, icon('download'), 'CSV')
  ));

  el.append(h('div', { class: 'grid g4', style: { marginBottom: '12px' } },
    miniStat('Lançamentos', String(list.length), ''), miniStat('Receitas', fmt(T.rec), 'pos'), miniStat('Despesas', fmt(T.desp), 'neg'), miniStat('Saldo', fmt(T.net), T.net >= 0 ? 'pos' : 'neg')));

  const allSel = pageList.length && pageList.every(t => S.sel.has(t.id));
  const th = (k, t, cls) => h('th', { class: 's ' + (cls || ''), onclick: () => { if (f.sort === k) f.dir *= -1; else { f.sort = k; f.dir = k === 'data' || k === 'valor' ? -1 : 1; } rerenderView(); } }, t, f.sort === k ? (f.dir > 0 ? ' ▲' : ' ▼') : '');
  const t0 = today();
  const table = h('div', { class: 'tbl-wrap' }, h('table', null,
    h('thead', null, h('tr', null,
      canWrite() ? h('th', { style: { width: '36px' } }, h('input', { type: 'checkbox', checked: allSel, 'aria-label': 'Selecionar página', onchange: e => { pageList.forEach(t => e.target.checked ? S.sel.add(t.id) : S.sel.delete(t.id)); rerenderView(); } })) : null,
      th('data', 'Data'), th('descricao', 'Descrição'), th('categoria', 'Categoria', 'hide-m'), th('conta', 'Conta', 'hide-m'), th('membro', 'Membro', 'hide-m'), th('status', 'Status'), th('valor', 'Valor', 'r'))),
    h('tbody', null, pageList.length ? pageList.map(t => {
      const late = t.status === 'pendente' && t.data < t0;
      const sign = t.tipo === 'despesa' ? -1 : t.tipo === 'receita' ? 1 : 0;
      return h('tr', { class: S.sel.has(t.id) ? 'sel' : '', onclick: () => txModal(t) },
        canWrite() ? h('td', { onclick: e => e.stopPropagation() }, h('input', { type: 'checkbox', checked: S.sel.has(t.id), 'aria-label': 'Selecionar', onchange: e => { e.target.checked ? S.sel.add(t.id) : S.sel.delete(t.id); rerenderView(); } })) : null,
        h('td', { class: 'num muted' }, dLabel(t.data).slice(0, 6) + t.data.slice(2, 4)),
        h('td', { class: 'desc', title: t.descricao }, t.descricao, String(t.criado_por).startsWith('agente:') ? h('span', { class: 'chip', style: { marginLeft: '8px', fontSize: '10.5px' }, title: 'Lançado por ' + agentName(t.criado_por) }, icon('bot'), agentName(t.criado_por)) : null,
          t.tags ? h('div', { class: 'faint', style: { fontSize: '11.5px' } }, String(t.tags).split(',').map(x => '#' + x.trim()).join(' ')) : null),
        h('td', { class: 'hide-m' }, t.tipo === 'transferencia' ? h('span', { class: 'chip' }, icon('swap'), 'Transferência') : h('span', { class: 'chip' }, h('span', { class: 'dot', style: { background: catColor(t.categoria, t.tipo) } }), t.categoria)),
        h('td', { class: 'hide-m muted acc', title: t.tipo === 'transferencia' ? t.conta + ' → ' + t.conta_destino : t.conta }, t.tipo === 'transferencia' ? t.conta + ' → ' + t.conta_destino : t.conta),
        h('td', { class: 'hide-m muted' }, t.membro),
        h('td', null, h('button', { class: 'badge ' + (late ? 'atrasado' : t.status), title: canWrite() ? 'Clique para alternar' : '', onclick: e => { e.stopPropagation(); if (canWrite()) updateTx(t, { status: t.status === 'pago' ? 'pendente' : 'pago' }); } }, late ? 'Atrasado' : t.status === 'pago' ? 'Pago' : 'Pendente')),
        h('td', { class: 'r' }, money(sign ? sign * t.valor : t.valor, sign > 0 ? 'pos' : sign < 0 ? '' : 'muted')));
    }) : h('tr', null, h('td', { colspan: 8 }, h('div', { class: 'empty' }, 'Nenhuma transação encontrada com esses filtros.'))))
  ));
  el.append(table);
  el.append(h('div', { class: 'pager' }, h('span', null, list.length ? `${f.page * PAGE + 1}–${Math.min(list.length, (f.page + 1) * PAGE)} de ${list.length}` : ''),
    h('button', { class: 'btn icon sm', disabled: f.page === 0, onclick: () => { f.page--; rerenderView(); }, 'aria-label': 'Anterior' }, icon('chevl')),
    h('span', null, (f.page + 1) + '/' + pages),
    h('button', { class: 'btn icon sm', disabled: f.page >= pages - 1, onclick: () => { f.page++; rerenderView(); }, 'aria-label': 'Próxima' }, icon('chevr'))));

  if (S.sel.size && canWrite()) {
    const sel = S.tx.filter(t => S.sel.has(t.id));
    const st = totals(sel);
    el.append(h('div', { class: 'bulk' }, h('b', null, S.sel.size + ' selecionada(s)'), h('span', { class: 'muted money' }, ' · ' + fmt(st.rec - st.desp)), h('div', { class: 'sp' }),
      h('button', { class: 'btn sm', onclick: () => bulkUpdate(sel, { status: 'pago' }) }, icon('check'), 'Marcar pago'),
      h('select', { class: 'inp', style: { height: '30px' }, onchange: e => { if (e.target.value) bulkUpdate(sel.filter(t => t.tipo !== 'transferencia'), { categoria: e.target.value }); } },
        h('option', { value: '' }, 'Mudar categoria…'), S.cats.filter(isActive).map(c => h('option', { value: c.nome }, c.nome + ' (' + c.tipo + ')'))),
      h('button', { class: 'btn sm danger', onclick: () => deleteTx(sel) }, icon('trash'), 'Excluir'),
      h('button', { class: 'btn sm ghost', onclick: () => { S.sel.clear(); rerenderView(); } }, 'Cancelar')));
  }
}
const miniStat = (l, v, cls) => h('div', { class: 'card', style: { padding: '12px 14px' } }, h('div', { class: 'muted', style: { fontSize: '12px' } }, l), h('div', { class: 'num ' + (l === 'Lançamentos' ? '' : 'money ') + cls, style: { fontWeight: 700, fontSize: '17px' } }, v));

function csvCell(v) {
  let s = String(v == null ? '' : v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;           // anti injeção de fórmula
  return '"' + s.replace(/"/g, '""') + '"';
}
function exportCsv(list) {
  const cols = ['data', 'descricao', 'tipo', 'categoria', 'conta', 'conta_destino', 'membro', 'status', 'valor', 'tags', 'notas'];
  const lines = [cols.join(';')].concat(list.map(t => cols.map(c => c === 'valor' ? '"' + String(t.valor.toFixed(2)).replace('.', ',') + '"' : csvCell(t[c])).join(';')));
  const csv = '\uFEFF' + lines.join('\r\n');
  try {
    const a = h('a', { download: 'marechal-finance-' + today() + '.csv' });
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    toast(list.length + ' transações exportadas.');
  } catch (e) {
    navigator.clipboard && navigator.clipboard.writeText(csv).then(() => toast('CSV copiado para a área de transferência.'), () => toast('Não foi possível exportar.', { err: true }));
  }
}

/* ───────────── ações de transação ───────────── */
async function updateTx(t, patch, msg) {
  const old = Object.assign({}, t);
  Object.assign(t, patch); rerenderView();
  try { const r = await call('transacoes.atualizar', { id: t.id, alteracoes: patch }); Object.assign(t, r.transacao, { valor: Number(r.transacao.valor) }); toast(msg || 'Transação atualizada.'); rerenderView(); }
  catch (e) { Object.assign(t, old); rerenderView(); toast(e.message, { err: true }); }
}
async function bulkUpdate(list, patch) {
  if (!list.length) return;
  const n = list.length; let ok = 0;
  toast('Atualizando ' + n + '…');
  for (const t of list) { try { const r = await call('transacoes.atualizar', { id: t.id, alteracoes: patch }); Object.assign(t, r.transacao, { valor: Number(r.transacao.valor) }); ok++; } catch (e) { toast(t.descricao + ': ' + e.message, { err: true }); } }
  S.sel.clear(); rerenderView(); toast(ok + ' de ' + n + ' atualizada(s).');
}
async function deleteTx(list) {
  const ids = list.map(t => t.id);
  if (!(await confirmBox('Excluir ' + ids.length + ' transação(ões)?', 'Você poderá desfazer logo em seguida. Tudo fica registrado na auditoria.'))) return;
  try {
    await call('transacoes.excluir', { ids });
    const removed = S.tx.filter(t => ids.includes(t.id));
    S.tx = S.tx.filter(t => !ids.includes(t.id)); S.sel.clear(); closeModal(); render();
    toast(ids.length + ' excluída(s).', { action: 'Desfazer', onAction: async () => { await call('transacoes.restaurar', { ids }); S.tx = S.tx.concat(removed); render(); toast('Restaurado.'); } });
  } catch (e) { toast(e.message, { err: true }); }
}

/* ───────────── MODAIS ───────────── */
let modalEl = null;
function openModal(node, onClose) { closeModal(); modalEl = h('div', { class: 'ov', onmousedown: e => { if (e.target === modalEl) closeModal(); } }, node); modalEl._onClose = onClose; document.body.append(modalEl); const f = modalEl.querySelector('[autofocus]'); if (f) setTimeout(() => f.focus(), 30); }
function closeModal() { if (modalEl) { const c = modalEl._onClose; modalEl.remove(); modalEl = null; if (c) c(); } }
function confirmBox(title, text) {
  return new Promise(res => {
    let done = false; const fin = v => { if (!done) { done = true; closeModal(); res(v); } };
    openModal(h('div', { class: 'modal', style: { width: 'min(420px,100%)' } }, h('header', null, h('h2', null, title)), h('div', { class: 'body' }, h('p', { class: 'muted', style: { margin: 0 } }, text)),
      h('footer', null, h('button', { class: 'btn', onclick: () => fin(false) }, 'Cancelar'), h('button', { class: 'btn pri', autofocus: true, onclick: () => fin(true) }, 'Confirmar'))), () => { if (!done) { done = true; res(false); } });
  });
}

function txModal(t, from) {
  const editing = !!t;
  const src = t || from || null;
  const ro = !canWrite();
  const st = {
    tipo: src ? src.tipo : 'despesa', valor: src ? String(src.valor.toFixed(2)).replace('.', ',') : '', data: t ? t.data : today(), descricao: src ? src.descricao : '',
    categoria: src ? src.categoria : '', conta: src ? src.conta : (S.gAccount || (S.contas.find(isActive) || {}).nome || ''), conta_destino: src ? src.conta_destino : '',
    membro: src ? src.membro : (S.membros.includes(S.me && S.me.nome) ? S.me.nome : S.membros[S.membros.length - 1] || ''),
    status: t ? t.status : 'pago', tags: src ? src.tags : '', notas: src ? src.notas : '', rep: 'nao', n: 2,
  };
  const body = h('div', { class: 'body' });
  const err = h('div', { class: 'err' });
  const draw = () => {
    const cats = S.cats.filter(c => c.tipo === st.tipo && (isActive(c) || c.nome === st.categoria));
    if (st.tipo !== 'transferencia' && !cats.find(c => c.nome === st.categoria)) st.categoria = (cats[0] || {}).nome || '';
    const accs = S.contas.filter(c => isActive(c) || c.nome === st.conta || c.nome === st.conta_destino);
    fill(body,
      h('div', { class: 'seg full' }, [['despesa', 'Despesa'], ['receita', 'Receita'], ['transferencia', 'Transferência']].map(([v, l]) => h('button', { type: 'button', disabled: ro, class: (st.tipo === v ? 'on ' : '') + v, onclick: () => { st.tipo = v; draw(); } }, l))),
      h('input', { class: 'inp amount money', inputmode: 'decimal', placeholder: 'R$ 0,00', value: st.valor, disabled: ro, autofocus: !editing, 'aria-label': 'Valor', oninput: e => { st.valor = e.target.value.replace(/[^\d,.\-]/g, ''); } }),
      h('div', { class: 'f' }, h('label', null, 'Descrição'), h('input', { class: 'inp', maxlength: 140, value: st.descricao, disabled: ro, placeholder: 'Ex.: Mercado do mês', oninput: e => st.descricao = e.target.value })),
      h('div', { class: 'f2' },
        h('div', { class: 'f' }, h('label', null, 'Data'), h('input', { class: 'inp', type: 'date', value: st.data, disabled: ro, onchange: e => { st.data = e.target.value; if (!editing) st.status = st.data > today() ? 'pendente' : 'pago'; draw(); } })),
        st.tipo === 'transferencia' ? h('div', { class: 'f' }, h('label', null, 'Para a conta'), sel(accs.map(c => c.nome).filter(n => n !== st.conta), st.conta_destino, v => st.conta_destino = v, ro, 'Selecione…'))
          : h('div', { class: 'f' }, h('label', null, 'Categoria'), sel(cats.map(c => c.nome), st.categoria, v => st.categoria = v, ro))),
      h('div', { class: 'f2' },
        h('div', { class: 'f' }, h('label', null, st.tipo === 'transferencia' ? 'Da conta' : 'Conta'), sel(accs.map(c => c.nome), st.conta, v => { st.conta = v; if (st.tipo === 'transferencia') draw(); }, ro)),
        h('div', { class: 'f' }, h('label', null, 'Membro'), sel(S.membros, st.membro, v => st.membro = v, ro))),
      h('div', { class: 'f2' },
        h('div', { class: 'f' }, h('label', null, 'Status'), h('div', { class: 'seg full' }, [['pago', 'Pago'], ['pendente', 'Pendente']].map(([v, l]) => h('button', { type: 'button', disabled: ro, class: st.status === v ? 'on' : '', onclick: () => { st.status = v; draw(); } }, l)))),
        h('div', { class: 'f' }, h('label', null, 'Tags'), h('input', { class: 'inp', value: st.tags, disabled: ro, placeholder: 'viagem, trabalho', maxlength: 200, oninput: e => st.tags = e.target.value }))),
      !editing && st.tipo !== 'transferencia' ? h('div', { class: 'f2' },
        h('div', { class: 'f' }, h('label', null, 'Repetir'), sel(['nao', 'parcelado', 'mensal'], st.rep, v => { st.rep = v; draw(); }, ro, null, { nao: 'Não repetir', parcelado: 'Parcelado (divide o valor)', mensal: 'Todo mês (mesmo valor)' })),
        st.rep !== 'nao' ? h('div', { class: 'f' }, h('label', null, st.rep === 'parcelado' ? 'Nº de parcelas' : 'Por quantos meses'), h('input', { class: 'inp', type: 'number', min: 2, max: 60, value: st.n, oninput: e => st.n = Math.max(2, Math.min(60, parseInt(e.target.value, 10) || 2)) })) : h('div')) : null,
      h('div', { class: 'f' }, h('label', null, 'Notas'), h('textarea', { class: 'inp', rows: 2, maxlength: 1000, disabled: ro, oninput: e => st.notas = e.target.value }, st.notas)),
      editing ? h('div', { class: 'faint', style: { fontSize: '11.5px' } }, 'Criado por ' + who(t.criado_por) + ' em ' + fmtTs(t.criado_em) + (t.atualizado_em && t.atualizado_em !== t.criado_em ? ' · editado por ' + who(t.atualizado_por) + ' em ' + fmtTs(t.atualizado_em) : '')) : null,
      err);
  };
  const save = async btn => {
    err.textContent = '';
    const v = Number(String(st.valor).replace(/\./g, '').replace(',', '.'));
    const valor = /,/.test(st.valor) ? v : Number(st.valor);
    if (!isFinite(valor) || valor <= 0) { err.textContent = 'Informe um valor maior que zero.'; return; }
    if (!st.descricao.trim()) { err.textContent = 'Informe a descrição.'; return; }
    if (st.tipo === 'transferencia' && (!st.conta_destino || st.conta_destino === st.conta)) { err.textContent = 'Escolha contas de origem e destino diferentes.'; return; }
    const item = { tipo: st.tipo, valor: Math.round(Math.abs(valor) * 100) / 100, data: st.data, descricao: st.descricao.trim(), conta: st.conta, membro: st.membro, status: st.status, tags: st.tags, notas: st.notas };
    if (st.tipo === 'transferencia') item.conta_destino = st.conta_destino; else item.categoria = st.categoria;
    btn.disabled = true;
    try {
      if (editing) {
        const patch = {}; for (const k in item) if (String(item[k] ?? '') !== String(t[k] ?? '')) patch[k] = item[k];
        if (st.tipo !== 'transferencia' && t.tipo === 'transferencia') patch.conta_destino = '';
        if (!Object.keys(patch).length) { closeModal(); return; }
        const r = await call('transacoes.atualizar', { id: t.id, alteracoes: patch });
        Object.assign(t, r.transacao, { valor: Number(r.transacao.valor) });
        toast('Transação atualizada.');
      } else {
        const items = [];
        if (st.rep === 'nao') items.push(item);
        else for (let i = 0; i < st.n; i++) {
          const val = st.rep === 'parcelado' ? (i < st.n - 1 ? Math.floor(item.valor / st.n * 100) / 100 : Math.round((item.valor - Math.floor(item.valor / st.n * 100) / 100 * (st.n - 1)) * 100) / 100) : item.valor;
          const d = addM(item.data, i);
          items.push(Object.assign({}, item, { valor: val, data: d, descricao: st.rep === 'parcelado' ? `${item.descricao} (${i + 1}/${st.n})` : item.descricao, status: i === 0 ? item.status : (d > today() ? 'pendente' : item.status), external_id: 'ui-' + uid().slice(0, 24) + '-' + i }));
        }
        const r = await call('transacoes.criar', { itens: items });
        S.tx = S.tx.concat(r.transacoes.map(x => Object.assign(x, { valor: Number(x.valor) })));
        toast(r.criadas > 1 ? r.criadas + ' transações criadas.' : 'Transação criada.');
      }
      closeModal(); render();
    } catch (e) { err.textContent = e.message + (e.details ? ' — ' + e.details.map(d => d.message).join('; ') : ''); btn.disabled = false; }
  };
  draw();
  const saveBtn = h('button', { class: 'btn pri', onclick: e => save(e.currentTarget) }, editing ? 'Salvar alterações' : 'Adicionar');
  openModal(h('form', { class: 'modal', onsubmit: e => { e.preventDefault(); if (!ro) save(saveBtn); } },
    h('header', null, h('h2', null, ro ? 'Transação' : editing ? 'Editar transação' : 'Nova transação'), h('button', { type: 'button', class: 'btn icon ghost', onclick: closeModal, 'aria-label': 'Fechar' }, icon('x'))),
    body,
    h('footer', null,
      editing && !ro ? h('button', { type: 'button', class: 'btn danger ghost', onclick: () => deleteTx([t]) }, icon('trash'), 'Excluir') : null,
      editing && !ro ? h('button', { type: 'button', class: 'btn ghost', title: 'Duplicar', onclick: () => { closeModal(); txModal(null, Object.assign({}, t)); } }, icon('copy'), 'Duplicar') : null,
      h('div', { class: 'sp' }),
      h('button', { type: 'button', class: 'btn', onclick: closeModal }, ro ? 'Fechar' : 'Cancelar'),
      ro ? null : saveBtn)
  ));
}
function sel(options, value, onchange, disabled, placeholder, labels) {
  return h('select', { class: 'inp', disabled, onchange: e => onchange(e.target.value) },
    placeholder ? h('option', { value: '' }, placeholder) : null,
    options.map(o => h('option', { value: o, selected: o === value }, labels ? labels[o] : o)));
}
const who = a => { if (!a) return '—'; if (String(a).startsWith('agente:')) return agentName(a); if (String(a).startsWith('sistema')) return 'sistema'; return String(a).split('@')[0]; };
const fmtTs = s => { if (!s) return '—'; const d = new Date(s); return isNaN(d) ? String(s) : d.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }); };

/* ───────────── ORÇAMENTOS ───────────── */
function budgetRows(mk) {
  const spent = new Map();
  for (const t of S.tx) if (t.tipo === 'despesa' && monthKey(t.data) === mk && globalMatch(t)) spent.set(t.categoria, (spent.get(t.categoria) || 0) + t.valor);
  const lim = new Map(S.orc.filter(o => o.mes === mk).map(o => [o.categoria, o]));
  return S.cats.filter(c => c.tipo === 'despesa' && (isActive(c) || lim.has(c.nome) || spent.has(c.nome)))
    .map(c => ({ categoria: c.nome, cor: safeColor(c.cor), limite: lim.has(c.nome) ? Number(lim.get(c.nome).limite) : 0, id: lim.has(c.nome) ? lim.get(c.nome).id : null, gasto: spent.get(c.nome) || 0 }));
}
function budgetLine(b, editable) {
  const p = b.limite ? b.gasto / b.limite : 0;
  const color = p >= 1 ? 'var(--neg)' : p >= .8 ? 'var(--warn)' : b.cor;
  const right = editable && canWrite()
    ? h('input', { class: 'inp num money', type: 'number', min: 0, step: '10', style: { width: '120px', height: '30px', textAlign: 'right' }, value: b.limite || '', placeholder: 'Sem limite', onchange: e => saveBudget(b, e.target.value) })
    : h('span', { class: 'num muted money' }, fmt(b.gasto) + (b.limite ? ' / ' + fmt(b.limite) : ''));
  return h('div', { style: { padding: '9px 0' } },
    h('div', { style: { display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' } }, h('span', { class: 'dot', style: { background: b.cor } }), h('span', { style: { flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }, b.categoria),
      editable ? h('span', { class: 'num muted money', style: { fontSize: '12.5px' } }, fmt(b.gasto)) : null,
      b.limite ? h('span', { class: 'num', style: { fontSize: '12px', fontWeight: 600, color } }, Math.round(p * 100) + '%') : null, right),
    h('div', { class: 'bar' }, h('i', { style: { width: Math.min(100, p * 100) + '%', background: color } })),
    b.limite && editable ? h('div', { class: 'faint', style: { fontSize: '11.5px', marginTop: '4px' } }, p >= 1 ? 'Estourou ' + fmt(b.gasto - b.limite) : 'Restam ' + fmt(b.limite - b.gasto)) : null);
}
async function saveBudget(b, value) {
  const v = Number(value);
  try {
    if (!value || v <= 0) { if (b.id) { await call('orcamentos.excluir', { id: b.id }); S.orc = S.orc.filter(o => o.id !== b.id); toast('Limite removido.'); } }
    else { const r = await call('orcamentos.salvar', { mes: S.budgetMonth, categoria: b.categoria, limite: Math.round(v * 100) / 100 }); S.orc = S.orc.filter(o => o.id !== r.id).concat([r]); toast('Orçamento salvo.'); }
    rerenderView();
  } catch (e) { toast(e.message, { err: true }); }
}
function vBudget(el) {
  const mk = S.budgetMonth;
  const rows = budgetRows(mk);
  const withLim = rows.filter(r => r.limite > 0);
  const tl = withLim.reduce((a, b) => a + b.limite, 0), tg = withLim.reduce((a, b) => a + b.gasto, 0), tAll = rows.reduce((a, b) => a + b.gasto, 0);
  const prevMk = addM(mk + '-01', -1).slice(0, 7);
  el.append(h('div', { class: 'filters', style: { paddingTop: 0 } },
    h('button', { class: 'btn icon', onclick: () => { S.budgetMonth = prevMk; rerenderView(); }, 'aria-label': 'Mês anterior' }, icon('chevl')),
    h('b', { style: { fontSize: '16px', minWidth: '110px', textAlign: 'center' } }, mLabel(mk)),
    h('button', { class: 'btn icon', onclick: () => { S.budgetMonth = addM(mk + '-01', 1).slice(0, 7); rerenderView(); }, 'aria-label': 'Próximo mês' }, icon('chevr')),
    h('button', { class: 'btn sm ghost', onclick: () => { S.budgetMonth = today().slice(0, 7); rerenderView(); } }, 'Hoje'),
    h('div', { class: 'sp' }),
    canWrite() ? h('button', { class: 'btn sm', onclick: async () => { try { const r = await call('orcamentos.copiar', { de_mes: prevMk, para_mes: mk }); S.orc = S.orc.concat(r.orcamentos); toast(r.copiados ? r.copiados + ' limite(s) copiados de ' + mLabel(prevMk) + '.' : 'Nada novo para copiar.'); rerenderView(); } catch (e) { toast(e.message, { err: true }); } } }, icon('copy'), 'Copiar de ' + mLabel(prevMk)) : null));
  el.append(h('div', { class: 'grid g3' },
    miniStat('Total orçado', fmt(tl), ''), miniStat('Gasto nas categorias orçadas', fmt(tg), tg > tl && tl ? 'neg' : ''), miniStat('Gasto total no mês', fmt(tAll), '')));
  el.append(h('div', { class: 'card', style: { marginTop: '16px' } }, h('h3', null, 'Limites por categoria', h('span', { class: 'sp' }), h('small', null, canWrite() ? 'digite o limite e saia do campo para salvar' : '')),
    h('div', { class: 'grid g2', style: { gap: '4px 28px' } }, rows.sort((a, b) => (b.limite ? b.gasto / b.limite : -1) - (a.limite ? a.gasto / a.limite : -1) || b.gasto - a.gasto).map(b => budgetLine(b, true)))));
}

/* ───────────── METAS ───────────── */
function vGoals(el) {
  const goals = S.metas.filter(isActive);
  el.append(h('div', { class: 'filters', style: { paddingTop: 0 } }, h('span', { class: 'muted' }, goals.length + ' meta(s) ativa(s)'), h('div', { class: 'sp' }), canWrite() ? h('button', { class: 'btn pri sm', onclick: () => goalModal() }, icon('plus'), 'Nova meta') : null));
  if (!goals.length) { el.append(h('div', { class: 'card empty' }, 'Crie sua primeira meta — reserva de emergência, viagem, troca de carro…')); return; }
  el.append(h('div', { class: 'grid g3' }, goals.map(g => {
    const p = g.alvo ? g.atual / g.alvo : 0;
    let need = null;
    if (g.prazo && g.atual < g.alvo) { const months = Math.max(1, monthsBetween(today(), g.prazo).length - 1); need = (g.alvo - g.atual) / months; }
    return h('div', { class: 'card' },
      h('div', { class: 'goal' }, ring(p, g.cor), h('div', { style: { minWidth: 0, flex: 1 } }, h('b', { style: { fontSize: '15px' } }, g.nome),
        h('div', { class: 'money num', style: { fontSize: '18px', fontWeight: 700, margin: '4px 0' } }, fmt(g.atual)), h('div', { class: 'muted money num', style: { fontSize: '12px' } }, 'de ' + fmt(g.alvo)))),
      h('div', { class: 'muted', style: { fontSize: '12.5px', margin: '12px 0' } }, g.prazo ? 'Prazo: ' + dLabel(g.prazo) : 'Sem prazo', need ? h('span', { class: 'money' }, ' · guardar ' + fmt(need) + '/mês') : null, p >= 1 ? ' · ✅ concluída' : null),
      canWrite() ? h('div', { style: { display: 'flex', gap: '8px' } }, h('button', { class: 'btn sm', onclick: () => contribute(g) }, icon('plus'), 'Aportar'), h('button', { class: 'btn sm ghost', onclick: () => goalModal(g) }, icon('edit'), 'Editar')) : null);
  })));
}
function contribute(g) {
  const inp = h('input', { class: 'inp amount', inputmode: 'decimal', placeholder: 'R$ 0,00', autofocus: true });
  const err = h('div', { class: 'err' });
  openModal(h('form', { class: 'modal', style: { width: 'min(400px,100%)' }, onsubmit: async e => { e.preventDefault(); const v = Number(inp.value.replace(/\./g, '').replace(',', '.')); if (!isFinite(v) || v === 0) { err.textContent = 'Valor inválido (use negativo para resgatar).'; return; } try { const r = await call('metas.salvar', { id: g.id, atual: Math.max(0, Math.round((Number(g.atual) + v) * 100) / 100) }); Object.assign(g, r); closeModal(); toast('Aporte registrado.'); rerenderView(); } catch (x) { err.textContent = x.message; } } },
    h('header', null, h('h2', null, 'Aportar em “' + g.nome + '”')), h('div', { class: 'body' }, inp, h('small', { class: 'muted' }, 'Use valor negativo para registrar um resgate.'), err),
    h('footer', null, h('button', { type: 'button', class: 'btn', onclick: closeModal }, 'Cancelar'), h('button', { class: 'btn pri' }, 'Confirmar'))));
}
function goalModal(g) {
  const st = { nome: g ? g.nome : '', alvo: g ? g.alvo : '', atual: g ? g.atual : 0, prazo: g ? g.prazo : '', cor: g ? safeColor(g.cor) : '#2ECC8F' };
  const err = h('div', { class: 'err' });
  openModal(h('form', { class: 'modal', onsubmit: async e => {
    e.preventDefault();
    try {
      const p = { nome: st.nome, alvo: Number(st.alvo), atual: Number(st.atual) || 0, prazo: st.prazo || '', cor: st.cor };
      if (g) p.id = g.id;
      const r = await call('metas.salvar', p);
      if (g) Object.assign(g, r); else S.metas.push(r);
      closeModal(); toast('Meta salva.'); rerenderView();
    } catch (x) { err.textContent = x.message; }
  } }, h('header', null, h('h2', null, g ? 'Editar meta' : 'Nova meta')),
    h('div', { class: 'body' },
      h('div', { class: 'f' }, h('label', null, 'Nome'), h('input', { class: 'inp', required: true, maxlength: 60, value: st.nome, autofocus: true, oninput: e => st.nome = e.target.value })),
      h('div', { class: 'f2' }, h('div', { class: 'f' }, h('label', null, 'Valor alvo'), h('input', { class: 'inp', type: 'number', min: 1, step: '0.01', required: true, value: st.alvo, oninput: e => st.alvo = e.target.value })),
        h('div', { class: 'f' }, h('label', null, 'Já guardado'), h('input', { class: 'inp', type: 'number', min: 0, step: '0.01', value: st.atual, oninput: e => st.atual = e.target.value }))),
      h('div', { class: 'f2' }, h('div', { class: 'f' }, h('label', null, 'Prazo (opcional)'), h('input', { class: 'inp', type: 'date', value: st.prazo, oninput: e => st.prazo = e.target.value })),
        h('div', { class: 'f' }, h('label', null, 'Cor'), h('input', { class: 'inp', type: 'color', value: st.cor, oninput: e => st.cor = e.target.value }))), err),
    h('footer', null, g ? h('button', { type: 'button', class: 'btn danger ghost', onclick: async () => { if (await confirmBox('Arquivar meta?', 'Ela some da lista, mas o histórico fica na planilha.')) { try { await call('metas.salvar', { id: g.id, ativo: false }); g.ativo = ''; toast('Meta arquivada.'); rerenderView(); } catch (x) { toast(x.message, { err: true }); } } } }, 'Arquivar') : null,
      h('div', { class: 'sp' }), h('button', { type: 'button', class: 'btn', onclick: closeModal }, 'Cancelar'), h('button', { class: 'btn pri' }, 'Salvar'))));
}

/* ───────────── CONTAS ───────────── */
function vAccounts(el) {
  const bals = accountBalances();
  const act = bals.filter(isActive), arch = bals.filter(c => !isActive(c));
  const total = act.reduce((a, c) => a + c.saldo, 0);
  const assets = act.filter(c => c.saldo > 0).reduce((a, c) => a + c.saldo, 0), debts = act.filter(c => c.saldo < 0).reduce((a, c) => a + c.saldo, 0);
  el.append(h('div', { class: 'grid g3' }, miniStat('Patrimônio líquido', fmt(total), total >= 0 ? 'pos' : 'neg'), miniStat('Ativos', fmt(assets), 'pos'), miniStat('Dívidas (saldos negativos)', fmt(debts), debts < 0 ? 'neg' : '')));
  const months = monthsBetween(addM(today().slice(0, 7) + '-01', -11), today());
  const series = months.map(k => { const end = iso(new Date(+k.slice(0, 4), +k.slice(5, 7), 0)); return accountBalances(end).filter(isActive).reduce((a, c) => a + c.saldo, 0); });
  el.append(h('div', { class: 'card', style: { marginTop: '16px' } }, h('h3', null, 'Evolução do patrimônio', h('span', { class: 'sp' }), h('small', null, '12 meses')), lineChart(months.map(mLabel), [{ name: 'Patrimônio', color: 'var(--accent)', values: series }])));
  el.append(h('div', { class: 'filters' }, h('b', null, 'Suas contas'), h('div', { class: 'sp' }), canWrite() ? h('button', { class: 'btn pri sm', onclick: () => accountModal() }, icon('plus'), 'Nova conta') : null));
  el.append(h('div', { class: 'grid g3' }, act.map(c => h('div', { class: 'card', style: { borderTop: '3px solid ' + safeColor(c.cor), cursor: canWrite() ? 'pointer' : 'default' }, onclick: () => canWrite() && accountModal(c) },
    h('div', { class: 'muted', style: { fontSize: '12px' } }, TIPO_CONTA[c.tipo] || c.tipo), h('b', { style: { fontSize: '15px' } }, c.nome),
    h('div', { class: 'num money ' + (c.saldo < 0 ? 'neg' : ''), style: { fontSize: '22px', fontWeight: 750, marginTop: '8px' } }, fmt(c.saldo)),
    h('div', { class: 'faint', style: { fontSize: '12px' } }, S.tx.filter(t => t.conta === c.nome || t.conta_destino === c.nome).length + ' lançamentos')))));
  if (arch.length) el.append(h('details', { style: { marginTop: '16px' } }, h('summary', { class: 'muted', style: { cursor: 'pointer' } }, arch.length + ' conta(s) arquivada(s)'), h('div', { class: 'card', style: { marginTop: '8px' } }, arch.map(c => h('div', { class: 'row' }, h('div', { class: 't' }, h('b', null, c.nome)), money(c.saldo), canWrite() ? h('button', { class: 'btn sm', onclick: () => saveRef('contas.salvar', { id: c.id, ativo: true }, c, 'Conta reativada.') }, 'Reativar') : null)))));
}
async function saveRef(action, payload, target, msg, list) {
  try { const r = await call(action, payload); if (target) Object.assign(target, r); else if (list) list.push(r); toast(msg); closeModal(); render(); return r; }
  catch (e) { toast(e.message, { err: true }); throw e; }
}
function accountModal(c) {
  const st = { nome: c ? c.nome : '', tipo: c ? c.tipo : 'corrente', saldo_inicial: c ? c.saldo_inicial : 0, cor: c ? safeColor(c.cor) : '#3B82F6' };
  const err = h('div', { class: 'err' });
  openModal(h('form', { class: 'modal', onsubmit: async e => { e.preventDefault(); const p = { nome: st.nome, tipo: st.tipo, saldo_inicial: Number(st.saldo_inicial) || 0, cor: st.cor }; if (c) p.id = c.id; try { await saveRef('contas.salvar', p, c, 'Conta salva.', S.contas); if (c && c.nome !== st.nome) load(true); } catch (x) { err.textContent = x.message; } } },
    h('header', null, h('h2', null, c ? 'Editar conta' : 'Nova conta')),
    h('div', { class: 'body' },
      h('div', { class: 'f' }, h('label', null, 'Nome'), h('input', { class: 'inp', required: true, maxlength: 60, value: st.nome, autofocus: true, oninput: e => st.nome = e.target.value })),
      h('div', { class: 'f2' }, h('div', { class: 'f' }, h('label', null, 'Tipo'), sel(Object.keys(TIPO_CONTA), st.tipo, v => st.tipo = v, false, null, TIPO_CONTA)),
        h('div', { class: 'f' }, h('label', null, 'Saldo inicial'), h('input', { class: 'inp', type: 'number', step: '0.01', value: st.saldo_inicial, oninput: e => st.saldo_inicial = e.target.value }))),
      h('div', { class: 'f' }, h('label', null, 'Cor'), h('input', { class: 'inp', type: 'color', value: st.cor, oninput: e => st.cor = e.target.value })),
      c ? h('small', { class: 'muted' }, 'Renomear atualiza automaticamente todas as transações desta conta.') : null, err),
    h('footer', null, c ? h('button', { type: 'button', class: 'btn danger ghost', onclick: async () => { if (await confirmBox('Arquivar conta?', 'Ela deixa de aparecer nas listas; o histórico continua.')) saveRef('contas.salvar', { id: c.id, ativo: false }, c, 'Conta arquivada.').catch(() => { }); } }, 'Arquivar') : null,
      h('div', { class: 'sp' }), h('button', { type: 'button', class: 'btn', onclick: closeModal }, 'Cancelar'), h('button', { class: 'btn pri' }, 'Salvar'))));
}

/* ───────────── RELATÓRIOS ───────────── */
function vReports(el) {
  const r = range();
  const base = S.tx.filter(globalMatch);
  const cur = base.filter(t => inRange(t, r.from, r.to));
  let months = monthsBetween(r.from, r.to); if (months.length < 2) months = monthsBetween(addM(r.to.slice(0, 7) + '-01', -5), r.to); months = months.slice(-12);
  const mm = monthly(base, months);
  el.append(h('div', { class: 'card' }, h('h3', null, 'Receitas × despesas', h('span', { class: 'sp' }), h('div', { class: 'legend' }, h('span', null, h('i', { class: 'dot', style: { background: 'var(--pos)' } }), 'Receitas'), h('span', null, h('i', { class: 'dot', style: { background: 'var(--neg)' } }), 'Despesas'))),
    lineChart(months.map(mLabel), [{ name: 'Receitas', color: 'var(--pos)', values: mm.map(x => x.rec) }, { name: 'Despesas', color: 'var(--neg)', values: mm.map(x => x.desp) }])));

  // Heatmap categoria × mês
  const cats = byCategory(base.filter(t => months.includes(monthKey(t.data)))).map(c => c.name).slice(0, 15);
  const cell = new Map();
  for (const t of base) if (t.tipo === 'despesa' && months.includes(monthKey(t.data))) { const k = t.categoria + '|' + monthKey(t.data); cell.set(k, (cell.get(k) || 0) + t.valor); }
  const maxCell = Math.max(1, ...cell.values());
  el.append(h('div', { class: 'card', style: { marginTop: '16px' } }, h('h3', null, 'Mapa de gastos por categoria', h('span', { class: 'sp' }), h('small', null, 'clique numa célula para ver os lançamentos')),
    h('div', { class: 'tbl-wrap', style: { border: 0 } }, h('table', { class: 'heat' },
      h('thead', null, h('tr', null, h('th', null, 'Categoria'), months.map(k => h('th', { class: 'r' }, mLabel(k))), h('th', { class: 'r' }, 'Total'), h('th', { class: 'r' }, 'Média'))),
      h('tbody', null, cats.map(c => { const vals = months.map(k => cell.get(c + '|' + k) || 0); const tot = vals.reduce((a, b) => a + b, 0); return h('tr', null, h('td', null, h('span', { class: 'chip' }, h('span', { class: 'dot', style: { background: catColor(c, 'despesa') } }), c)),
        vals.map((v, i) => h('td', { class: 'num money', style: { background: v ? `color-mix(in srgb, var(--neg) ${Math.round(8 + 50 * v / maxCell)}%, transparent)` : '' }, title: c + ' — ' + mLabel(months[i]), onclick: e => { e.stopPropagation(); if (!v) return; S.period = 'custom'; S.custom = { from: months[i] + '-01', to: iso(new Date(+months[i].slice(0, 4), +months[i].slice(5, 7), 0)) }; store.set('period', 'custom'); store.set('custom', S.custom); Object.assign(S.txf, { cat: c, tipo: 'despesa', page: 0 }); go('tx'); } }, v ? fmtK(v) : '·')),
        h('td', { class: 'num money', style: { fontWeight: 650 } }, fmt(tot)), h('td', { class: 'num money muted' }, fmt(tot / months.length))); }))))));

  // Por membro + top despesas
  const byMember = new Map(); for (const t of cur) if (t.tipo === 'despesa') byMember.set(t.membro, (byMember.get(t.membro) || 0) + t.valor);
  const mTot = [...byMember.values()].reduce((a, b) => a + b, 0) || 1;
  const top = cur.filter(t => t.tipo === 'despesa').sort((a, b) => b.valor - a.valor).slice(0, 10);
  el.append(h('div', { class: 'grid g2', style: { marginTop: '16px' } },
    h('div', { class: 'card' }, h('h3', null, 'Despesas por membro'), [...byMember.entries()].sort((a, b) => b[1] - a[1]).map(([m, v], i) => h('div', { style: { padding: '8px 0' } },
      h('div', { style: { display: 'flex', justifyContent: 'space-between', marginBottom: '6px' } }, h('span', null, m), h('span', { class: 'num' }, h('span', { class: 'money' }, fmt(v)), h('span', { class: 'muted' }, '  ' + Math.round(v / mTot * 100) + '%'))),
      h('div', { class: 'bar' }, h('i', { style: { width: (v / mTot * 100) + '%', background: ['var(--primary)', 'var(--accent)', 'var(--pos)', 'var(--neg)'][i % 4] } })))), byMember.size ? null : h('div', { class: 'empty' }, 'Sem despesas no período.')),
    h('div', { class: 'card' }, h('h3', null, 'Maiores despesas do período'), top.length ? top.map(txRow) : h('div', { class: 'empty' }, 'Sem despesas no período.'))));
}

/* ───────────── AUDITORIA ───────────── */
async function vAudit(el) {
  const box = h('div', { class: 'card' }, h('div', { class: 'sk', style: { height: '220px' } }));
  el.append(h('p', { class: 'muted', style: { marginTop: 0 } }, 'Tudo que pessoas e agentes de IA alteram fica registrado aqui (somente leitura).'), box);
  try {
    const rows = await call('auditoria.listar', { limite: 300 });
    let q = '';
    const draw = () => {
      const f = rows.filter(r => !q || norm(Object.values(r).join(' ')).includes(norm(q)));
      fill(box,
        h('div', { class: 'filters', style: { paddingTop: 0 } }, h('input', { class: 'inp', placeholder: 'Filtrar…', value: q, style: { width: '260px' }, oninput: debounce(e => { q = e.target.value; draw(); const i = box.querySelector('input'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }, 150) }), h('span', { class: 'muted' }, f.length + ' evento(s)')),
        h('div', { class: 'tbl-wrap' }, h('table', null, h('thead', null, h('tr', null, ['Quando', 'Quem', 'Canal', 'Ação', 'Entidade', 'Detalhe'].map(t => h('th', null, t)))),
          h('tbody', null, f.map(r => h('tr', { style: { cursor: 'default' } }, h('td', { class: 'num muted' }, fmtTs(r.ts)), h('td', null, who(r.ator)), h('td', null, h('span', { class: 'chip' }, r.canal === 'api' ? icon('bot') : null, r.canal)),
            h('td', null, h('span', { class: 'badge ' + (/excluir|revogar|auth_falha/.test(r.acao) ? 'atrasado' : /criar|restaurar/.test(r.acao) ? 'pago' : 'pendente') }, r.acao)), h('td', { class: 'muted' }, r.entidade), h('td', { class: 'desc muted', title: r.resumo, style: { maxWidth: '420px' } }, r.resumo)))))));
    };
    draw();
  } catch (e) { box.replaceChildren(h('div', { class: 'empty' }, e.message)); }
}

/* ───────────── AJUSTES ───────────── */
function vSettings(el) {
  el.append(h('div', { class: 'grid g2' },
    h('div', { class: 'card' }, h('h3', null, 'Preferências'),
      h('div', { class: 'row' }, h('div', { class: 't' }, h('b', null, 'Tema'), h('small', null, 'Claro ou escuro')), h('div', { class: 'seg' }, [['dark', 'Escuro'], ['light', 'Claro']].map(([v, t]) => h('button', { class: S.theme === v ? 'on' : '', onclick: () => { S.theme = v; store.set('theme', v); render(); } }, t)))),
      h('div', { class: 'row' }, h('div', { class: 't' }, h('b', null, 'Modo privacidade'), h('small', null, 'Borra todos os valores (atalho P)')), h('input', { type: 'checkbox', checked: S.privacy, onchange: togglePrivacy })),
      h('div', { class: 'row' }, h('div', { class: 't' }, h('b', null, 'Sessão'), h('small', null, S.me ? S.me.actor : '')), h('div', { style: { display: 'flex', gap: '8px', alignItems: 'center' } }, h('span', { class: 'chip' }, S.me ? S.me.papel : ''), DEMO ? null : h('button', { class: 'btn sm', onclick: () => MFAuth.signOut() }, icon('logout'), 'Sair')))),
    h('div', { class: 'card' }, h('h3', null, 'Atalhos de teclado'),
      [['Ctrl/⌘ + K', 'Paleta de comandos'], ['N', 'Nova transação'], ['/', 'Buscar'], ['1 – 8', 'Trocar de tela'], ['P', 'Ocultar valores'], ['R', 'Atualizar dados'], ['Esc', 'Fechar janela']].map(([k, t]) => h('div', { class: 'row' }, h('div', { class: 't' }, t), h('kbd', null, k))))));
  const cats = S.cats.slice().sort((a, b) => a.tipo.localeCompare(b.tipo) || a.nome.localeCompare(b.nome, 'pt-BR'));
  el.append(h('div', { class: 'card', style: { marginTop: '16px' } }, h('h3', null, 'Categorias', h('span', { class: 'sp' }), canWrite() ? h('button', { class: 'btn sm pri', onclick: () => catModal() }, icon('plus'), 'Nova') : null),
    h('div', { class: 'grid g3', style: { gap: '0 20px' } }, cats.map(c => h('div', { class: 'row', style: { cursor: canWrite() ? 'pointer' : 'default', opacity: isActive(c) ? 1 : .5 }, onclick: () => canWrite() && catModal(c) },
      h('span', { class: 'dot', style: { background: safeColor(c.cor) } }), h('div', { class: 't' }, h('b', null, c.nome), h('small', null, c.tipo + (isActive(c) ? '' : ' · arquivada'))), canWrite() ? icon('edit', 'faint') : null)))));
}
function catModal(c) {
  const st = { nome: c ? c.nome : '', tipo: c ? c.tipo : 'despesa', cor: c ? safeColor(c.cor) : '#64748B' };
  const err = h('div', { class: 'err' });
  openModal(h('form', { class: 'modal', style: { width: 'min(420px,100%)' }, onsubmit: async e => { e.preventDefault(); const p = { nome: st.nome, tipo: st.tipo, cor: st.cor }; if (c) p.id = c.id; try { await saveRef('categorias.salvar', p, c, 'Categoria salva.', S.cats); if (c && c.nome !== st.nome) load(true); } catch (x) { err.textContent = x.message; } } },
    h('header', null, h('h2', null, c ? 'Editar categoria' : 'Nova categoria')),
    h('div', { class: 'body' },
      h('div', { class: 'f' }, h('label', null, 'Nome'), h('input', { class: 'inp', required: true, maxlength: 60, value: st.nome, autofocus: true, oninput: e => st.nome = e.target.value })),
      h('div', { class: 'f2' }, h('div', { class: 'f' }, h('label', null, 'Tipo'), sel(['despesa', 'receita'], st.tipo, v => st.tipo = v, !!c)), h('div', { class: 'f' }, h('label', null, 'Cor'), h('input', { class: 'inp', type: 'color', value: st.cor, oninput: e => st.cor = e.target.value }))), err),
    h('footer', null, c ? h('button', { type: 'button', class: 'btn ghost', onclick: () => saveRef('categorias.salvar', { id: c.id, ativo: !isActive(c) }, c, isActive(c) ? 'Categoria arquivada.' : 'Categoria reativada.').catch(() => { }) }, isActive(c) ? 'Arquivar' : 'Reativar') : null,
      h('div', { class: 'sp' }), h('button', { type: 'button', class: 'btn', onclick: closeModal }, 'Cancelar'), h('button', { class: 'btn pri' }, 'Salvar'))));
}

/* ───────────── paleta de comandos ───────────── */
function openCmdk() {
  const cmds = [].concat(
    canWrite() ? [{ t: 'Nova transação', i: 'plus', k: 'N', run: () => txModal() }, { t: 'Nova despesa recorrente', i: 'cal', run: () => txModal() }, { t: 'Nova meta', i: 'target', run: () => goalModal() }, { t: 'Nova conta', i: 'wallet', run: () => accountModal() }] : [],
    VIEWS.filter(v => !v.admin || isAdmin()).map(v => ({ t: 'Ir para ' + v.t, i: v.i, k: v.k, run: () => go(v.id) })),
    [{ t: 'Ver pendências atrasadas', i: 'alert', run: () => { S.period = 'tudo'; Object.assign(S.txf, { status: 'atrasado', page: 0 }); go('tx'); } },
     { t: 'Ver lançamentos dos agentes de IA', i: 'bot', run: () => { Object.assign(S.txf, { q: '', page: 0 }); go('tx'); setTimeout(() => toast('Dica: lançamentos de IA mostram o selo do agente na descrição.'), 100); } },
     { t: S.privacy ? 'Mostrar valores' : 'Ocultar valores', i: 'eye', k: 'P', run: togglePrivacy }, { t: 'Alternar tema', i: 'sun', run: toggleTheme }, { t: 'Atualizar dados', i: 'refresh', k: 'R', run: () => load() },
     DEMO ? null : { t: 'Sair da conta', i: 'logout', run: () => MFAuth.signOut() },
     { t: 'Exportar transações (CSV)', i: 'download', run: () => exportCsv(filteredTx()) }].filter(Boolean),
    S.cats.filter(c => c.tipo === 'despesa' && isActive(c)).map(c => ({ t: 'Filtrar: ' + c.nome, i: 'filter', run: () => { Object.assign(S.txf, { cat: c.nome, tipo: 'despesa', page: 0 }); go('tx'); } })));
  let idx = 0, list = cmds;
  const inp = h('input', { class: 'inp', placeholder: 'O que você quer fazer?', autofocus: true });
  const box = h('div', { class: 'list' });
  const draw = () => { box.replaceChildren(...list.slice(0, 40).map((c, i) => h('div', { class: 'it' + (i === idx ? ' on' : ''), onmouseenter: () => { idx = i; draw(); }, onclick: () => { closeModal(); c.run(); } }, icon(c.i), c.t, c.k ? h('small', null, h('kbd', null, c.k)) : null))); if (!list.length) box.append(h('div', { class: 'empty' }, 'Nada encontrado.')); };
  inp.addEventListener('input', () => { const q = norm(inp.value); list = cmds.filter(c => norm(c.t).includes(q)); idx = 0; draw(); });
  inp.addEventListener('keydown', e => { if (e.key === 'ArrowDown') { idx = Math.min(list.length - 1, idx + 1); draw(); e.preventDefault(); } else if (e.key === 'ArrowUp') { idx = Math.max(0, idx - 1); draw(); e.preventDefault(); } else if (e.key === 'Enter' && list[idx]) { const c = list[idx]; closeModal(); c.run(); } });
  draw();
  openModal(h('div', { class: 'modal cmdk' }, inp, box));
}

/* ───────────── toasts ───────────── */
function toast(msg, o) {
  o = o || {};
  const el = h('div', { class: 'toast' + (o.err ? ' err' : ''), role: o.err ? 'alert' : 'status' }, o.err ? icon('alert', 'neg') : icon('check', 'pos'), h('span', { class: 'sp' }, msg),
    o.action ? h('button', { class: 'btn sm', onclick: () => { el.remove(); o.onAction().catch(e => toast(e.message, { err: true })); } }, o.action) : null,
    h('button', { class: 'btn icon sm ghost', 'aria-label': 'Fechar', onclick: () => el.remove() }, icon('x')));
  $('#toasts').append(el);
  setTimeout(() => el.remove(), o.action ? 8000 : o.err ? 7000 : 3200);
}
function fatal(msg) {
  const l = $('#loading'); if (l) l.remove();
  $('#root').replaceChildren(h('div', { style: { minHeight: '100vh', display: 'grid', placeItems: 'center', padding: '20px' } }, h('div', { class: 'card', style: { maxWidth: '440px', textAlign: 'center' } },
    h('div', { class: 'logo', style: { margin: 'auto' } }, 'M'), h('h2', null, 'Não foi possível carregar'), h('p', { class: 'muted' }, msg), h('button', { class: 'btn pri', onclick: () => location.reload() }, 'Tentar de novo'))));
}

/* ───────────── teclado & auto-atualização ───────────── */
window.addEventListener('popstate', () => { if (modalEl) closeModal(); });
document.addEventListener('keydown', e => {
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); modalEl ? closeModal() : openCmdk(); return; }
  if (e.key === 'Escape') { if (modalEl) closeModal(); else if (S.sel.size) { S.sel.clear(); rerenderView(); } return; }
  if (typing || modalEl || e.ctrlKey || e.metaKey || e.altKey || !S.me) return;
  const k = e.key.toLowerCase();
  if (k === 'n' && canWrite()) { e.preventDefault(); txModal(); }
  else if (k === '/') { e.preventDefault(); if (S.view !== 'tx') go('tx'); setTimeout(() => { const i = $('#txsearch'); if (i) i.focus(); }, 0); }
  else if (k === 'p') togglePrivacy();
  else if (k === 'r') load();
  else { const v = VIEWS.find(v => v.k === k); if (v) go(v.id); }
});
setInterval(() => { if (document.visibilityState === 'visible' && !modalEl && S.me && Date.now() - S.lastSync > 120000) load(true); const b = $('#syncBtn'); if (b) b.title = syncLabel(); }, 30000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && S.me && Date.now() - S.lastSync > 60000 && !modalEl) load(true); });

/* ───────────── DEMONSTRAÇÃO (só ativa fora do Apps Script) ───────────── */
const Demo = (() => {
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const id = p => p + '_' + Array.from({ length: 20 }, () => Math.floor(rnd() * 16).toString(16)).join('');
  const now = new Date().toISOString();
  const cats = [['Moradia', 'despesa', '#6366F1'], ['Mercado', 'despesa', '#22C55E'], ['Alimentação fora', 'despesa', '#F97316'], ['Transporte', 'despesa', '#0EA5E9'], ['Saúde', 'despesa', '#EF4444'], ['Educação', 'despesa', '#8B5CF6'], ['Lazer', 'despesa', '#EC4899'], ['Assinaturas', 'despesa', '#14B8A6'], ['Contas da casa', 'despesa', '#EAB308'], ['Compras', 'despesa', '#F43F5E'], ['Pets', 'despesa', '#A16207'], ['Outros', 'despesa', '#94A3B8'],
    ['Salário', 'receita', '#16A34A'], ['Renda extra', 'receita', '#2ECC8F'], ['Rendimentos', 'receita', '#0D9488']].map(([nome, tipo, cor]) => ({ id: id('cg'), nome, tipo, cor, ativo: 'sim' }));
  const contas = [['Conta principal', 'corrente', '#3B82F6', 4200], ['Cartão de crédito', 'cartao', '#8B5CF6', 0], ['Carteira', 'dinheiro', '#22C55E', 150], ['Reserva', 'investimento', '#2ECC8F', 12000]].map(([nome, tipo, cor, s]) => ({ id: id('ct'), nome, tipo, cor, saldo_inicial: s, ativo: 'sim' }));
  const membros = ['Valtemi', 'Sara', 'Casal'];
  const tx = [];
  const T = (data, descricao, valor, tipo, categoria, conta, membro, extra) => tx.push(Object.assign({ id: id('tx'), data, descricao, valor: Math.round(valor * 100) / 100, tipo, categoria, conta, conta_destino: '', membro, status: data <= today() ? 'pago' : 'pendente', tags: '', notas: '', external_id: '', criado_em: now, criado_por: rnd() < .35 ? 'agente:jota' : 'demo@exemplo.com', atualizado_em: now, atualizado_por: 'demo@exemplo.com' }, extra || {}));
  const t0 = new Date(); const start = new Date(t0.getFullYear(), t0.getMonth() - 13, 1);
  for (let d = new Date(start); d <= new Date(t0.getFullYear(), t0.getMonth() + 1, 10); d.setMonth(d.getMonth() + 1)) {
    const y = d.getFullYear(), m = d.getMonth(); const D = n => iso(new Date(y, m, n));
    T(D(5), 'Salário', 6800 + rnd() * 200, 'receita', 'Salário', 'Conta principal', 'Valtemi');
    T(D(5), 'Salário', 4300 + rnd() * 150, 'receita', 'Salário', 'Conta principal', 'Sara');
    if (rnd() < .5) T(D(18), 'Freela contábil', 600 + rnd() * 900, 'receita', 'Renda extra', 'Conta principal', 'Valtemi', { tags: 'freela' });
    T(D(28), 'Rendimento reserva', 90 + rnd() * 40, 'receita', 'Rendimentos', 'Reserva', 'Casal');
    T(D(10), 'Aluguel', 2100, 'despesa', 'Moradia', 'Conta principal', 'Casal');
    T(D(12), 'Energia Equatorial', 230 + rnd() * 120, 'despesa', 'Contas da casa', 'Conta principal', 'Casal');
    T(D(12), 'Internet fibra', 109.9, 'despesa', 'Contas da casa', 'Conta principal', 'Casal');
    T(D(15), 'Água Casal', 80 + rnd() * 40, 'despesa', 'Contas da casa', 'Conta principal', 'Casal');
    T(D(3), 'Streaming', 55.9, 'despesa', 'Assinaturas', 'Cartão de crédito', 'Casal');
    T(D(8), 'Plano de saúde', 640, 'despesa', 'Saúde', 'Conta principal', 'Casal');
    T(D(20), 'Faculdade', 520, 'despesa', 'Educação', 'Conta principal', 'Sara');
    for (let i = 0; i < 4; i++) T(D(2 + i * 7), 'Mercado', 260 + rnd() * 240, 'despesa', 'Mercado', 'Cartão de crédito', 'Casal');
    for (let i = 0; i < 5; i++) T(D(1 + Math.floor(rnd() * 27)), ['iFood', 'Restaurante', 'Padaria', 'Lanche'][Math.floor(rnd() * 4)], 30 + rnd() * 120, 'despesa', 'Alimentação fora', 'Cartão de crédito', membros[Math.floor(rnd() * 3)]);
    for (let i = 0; i < 4; i++) T(D(1 + Math.floor(rnd() * 27)), ['Combustível', 'Uber', '99'][Math.floor(rnd() * 3)], 40 + rnd() * 160, 'despesa', 'Transporte', 'Cartão de crédito', membros[Math.floor(rnd() * 2)]);
    if (rnd() < .7) T(D(1 + Math.floor(rnd() * 27)), 'Cinema / passeio', 80 + rnd() * 200, 'despesa', 'Lazer', 'Cartão de crédito', 'Casal');
    if (rnd() < .5) T(D(1 + Math.floor(rnd() * 27)), 'Compras online', 100 + rnd() * 400, 'despesa', 'Compras', 'Cartão de crédito', membros[Math.floor(rnd() * 2)]);
    T(D(22), 'Ração e petshop', 120 + rnd() * 80, 'despesa', 'Pets', 'Cartão de crédito', 'Casal');
    T(D(25), 'Pagamento fatura cartão', 2400 + rnd() * 600, 'transferencia', '', 'Conta principal', 'Casal', { conta_destino: 'Cartão de crédito' });
    T(D(6), 'Aporte reserva', 800, 'transferencia', '', 'Conta principal', 'Casal', { conta_destino: 'Reserva' });
  }
  // Payloads maliciosos (teste de XSS): devem aparecer como TEXTO, nunca executar.
  T(iso(new Date(t0.getFullYear(), t0.getMonth(), 2)), '<img src=x onerror="window.__xss=1">Teste XSS', 13.37, 'despesa', 'Outros', 'Carteira', 'Valtemi', { tags: '<script>window.__xss=2<\/script>', notas: '"><svg onload=window.__xss=3>', criado_por: 'agente:arena' });
  (window.__MF_EXTRA_DEMO_TX || []).forEach(x => tx.push(Object.assign({ id: id('tx'), status: 'pago', criado_em: now, criado_por: 'agente:jota', membro: 'Casal', tags: '', notas: '', conta_destino: '' }, x)));
  const mk = today().slice(0, 7);
  const orc = [['Mercado', 1400], ['Alimentação fora', 500], ['Transporte', 550], ['Lazer', 300], ['Compras', 400], ['Contas da casa', 480]].map(([c, l]) => ({ id: id('or'), mes: mk, categoria: c, limite: l }));
  const metas = [{ id: id('mt'), nome: 'Reserva de emergência', alvo: 40000, atual: 18600, prazo: (t0.getFullYear() + 1) + '-12-31', cor: '#2ECC8F', ativo: 'sim' }, { id: id('mt'), nome: 'Viagem de férias', alvo: 9000, atual: 3150, prazo: (t0.getFullYear() + 1) + '-07-01', cor: '#3B82F6', ativo: 'sim' }, { id: id('mt'), nome: 'Troca do carro', alvo: 25000, atual: 4200, prazo: '', cor: '#22C55E', ativo: 'sim' }];
  const audit = [{ ts: now, ator: 'agente:jota', canal: 'api', acao: 'criar', entidade: 'transacao', entidade_id: tx[0].id, resumo: 'Mercado · 312,40' }, { ts: now, ator: 'demo@exemplo.com', canal: 'ui', acao: 'atualizar', entidade: 'orcamento', entidade_id: orc[0].id, resumo: 'Mercado: 1200 → 1400' }];
  const wait = v => new Promise(r => setTimeout(() => r(JSON.parse(JSON.stringify(v))), 120));
  return {
    call(action, p) {
      const me = { actor: 'demo@exemplo.com', nome: 'Valtemi', papel: 'admin', escopos: ['read', 'write', 'admin'], canal: 'ui' };
      switch (action) {
        case 'bootstrap': return wait({ me, membros, contas, categorias: cats, orcamentos: orc, metas, transacoes: tx });
        case 'transacoes.criar': { const out = p.itens.map(it => Object.assign({ id: id('tx'), conta_destino: '', categoria: '', tags: '', notas: '', criado_em: new Date().toISOString(), criado_por: me.actor, atualizado_em: new Date().toISOString(), atualizado_por: me.actor }, it)); tx.push(...out); return wait({ criadas: out.length, transacoes: out }); }
        case 'transacoes.atualizar': { const t = tx.find(x => x.id === p.id); Object.assign(t, p.alteracoes, { atualizado_em: new Date().toISOString(), atualizado_por: me.actor }); return wait({ transacao: t }); }
        case 'transacoes.excluir': case 'transacoes.restaurar': return wait({ processados: p.ids });
        case 'orcamentos.salvar': { let o = orc.find(x => x.mes === p.mes && x.categoria === p.categoria); if (o) o.limite = p.limite; else orc.push(o = Object.assign({ id: id('or') }, p)); return wait(o); }
        case 'orcamentos.excluir': return wait({ id: p.id });
        case 'orcamentos.copiar': return wait({ copiados: 0, orcamentos: [] });
        case 'metas.salvar': case 'contas.salvar': case 'categorias.salvar': { const list = action[0] === 'm' ? metas : action[0] === 'c' && action[1] === 'o' ? contas : cats; let o = p.id && list.find(x => x.id === p.id); if (o) Object.assign(o, p, typeof p.ativo === 'boolean' ? { ativo: p.ativo ? 'sim' : '' } : {}); else { o = Object.assign({ id: id('xx'), ativo: 'sim' }, p); list.push(o); } return wait(o); }
        case 'auditoria.listar': return wait(audit);
        default: return Promise.reject(new Error('Ação indisponível na demonstração.'));
      }
    }
  };
})();

window.addEventListener('mf:relogin', () => load(true));

/* ───────────── início ───────────── */
if (DEMO) { render(); load(); }
else MFAuth.start(() => { render(); load(); });

