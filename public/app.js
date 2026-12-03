// Growth OS portal — Founder portal (outcomes only) + Agency console (all clients, setup, runs, quality).
// Vanilla JS, no build step. Every server/LLM string goes through esc() before it touches the DOM.
"use strict";

const S = {
  auth: JSON.parse(localStorage.getItem("gos_auth") || "null"), // {role: "agency"|"founder", key}
  tenantId: localStorage.getItem("gos_tenant") || "",
  asFounder: false, page: "", meta: null, me: null, tenants: [], pending: 0,
  runId: "", sel: "", qtab: "all", editing: "", showNew: false, flash: "", poll: null, animate: true,
};
const app = document.getElementById("app");
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const KIND = { post: "Post", profile_update: "Profile update", outreach: "First-touch message", meeting_proposal: "Meeting reply" };

// ---- icons (inline SVG, stroke) ---------------------------------------------------------------
const ICONS = {
  inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  chart: '<path d="M3 3v18h18"/><path d="M18 17V9M13 17V5M8 17v-3"/>',
  user: '<circle cx="12" cy="7" r="4"/><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8"/>',
  zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',
  target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  edit: '<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>',
  alert: '<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  sparkle: '<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/>',
  trend: '<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
  play: '<path d="m6 3 14 9-14 9V3z"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5M12 3v12"/>',
  reply: '<path d="m9 17-5-5 5-5"/><path d="M20 18v-2a4 4 0 0 0-4-4H4"/>',
  key: '<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/>',
  cpu: '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M15 2v2M15 20v2M2 15h2M2 9h2M20 15h2M20 9h2M9 2v2M9 20v2"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
};
const I = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ""}</svg>`;
const X_LOGO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.65l-5.21-6.82-5.97 6.82H1.68l7.73-8.84L1.25 2.25h6.83l4.71 6.23zm-1.16 17.52h1.83L7.08 4.13H5.12z"/></svg>';
const glyph = (c) => c === "x" ? `<span class="glyph" title="X">${X_LOGO}</span>` : c === "linkedin" ? `<span class="glyph" title="LinkedIn">in</span>` : `<span class="glyph">${esc((c || "?")[0])}</span>`;
const initials = (n) => String(n || "?").split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();

const TONE = {
  running: "blue", completing: "blue", awaiting_approval: "amber", completed: "green", failed: "red",
  pending: "amber", approved: "blue", scheduled: "blue", published: "green", rejected: "", blocked: "red",
  new: "", qualified: "blue", contacted: "blue", replied: "amber", meeting_proposed: "amber", meeting: "green", won: "green", disqualified: "",
  hot: "red", warm: "amber",
};
const LABEL = { awaiting_approval: "Awaiting approval", meeting_proposed: "Meeting proposed", completing: "Finishing" };
const st = (s, live) => `<span class="st ${TONE[s] ?? ""} ${live || s === "running" || s === "completing" ? "live" : ""}">${esc(LABEL[s] || (s ? s[0].toUpperCase() + s.slice(1).replace(/_/g, " ") : ""))}</span>`;
const pct = (v) => (v === null || v === undefined ? "—" : v + "%");
const ago = (t) => { const s = Date.now() / 1000 - t; return s < 60 ? "just now" : s < 3600 ? `${Math.round(s / 60)}m ago` : s < 86400 ? `${Math.round(s / 3600)}h ago` : `${Math.round(s / 86400)}d ago`; };
const formData = (e) => { e.preventDefault(); return Object.fromEntries(new FormData(e.target)); };
const lines = (s) => String(s || "").split(/\n/).map((x) => x.trim()).filter(Boolean);
const list = (s) => String(s || "").split(/[,\n]/).map((x) => x.trim()).filter(Boolean);
const founderView = () => !!S.auth && (S.auth.role === "founder" || S.asFounder);
const scoreBar = (v) => v == null ? "" : `<span class="scorebar" title="Quality ${v}/10"><i><b style="width:${Math.max(4, v * 10)}%"></b></i><span class="num">${v}</span></span>`;
const head = (title, sub, actions = "") => `<div class="page-head"><div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ""}</div>${actions ? `<div class="actions">${actions}</div>` : ""}</div>`;
const emptyState = (icon, title, text, action = "") => `<div class="empty"><div class="em-icon">${I(icon)}</div><h2>${esc(title)}</h2><p>${esc(text)}</p>${action}</div>`;
const skeleton = () => `<div class="skel"><i class="h"></i><i style="width:40%"></i><i class="b"></i><i class="b" style="height:120px"></i></div>`;

// ---- api ---------------------------------------------------------------------------------------
async function api(path, { method = "GET", body } = {}) {
  const headers = { "content-type": "application/json" };
  if (S.auth.role === "agency") {
    headers["X-Admin-Key"] = S.auth.key;
    if (S.tenantId) headers["X-Tenant-Id"] = S.tenantId;
  } else headers["X-API-Key"] = S.auth.key;
  const res = await fetch("/api" + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(errText(data, res.status));
  return data;
}

function errText(data, status) {
  const d = data && data.detail;
  if (Array.isArray(d)) return d.map((e) => `${e.loc.slice(1).join(" ")}: ${e.msg}`).join("; ");
  if (d && d.violations) return "Blocked by guardrails: " + d.violations.join(", ");
  if (d && d.message) return d.message;
  if (status === 502) return "Can't reach the Growth OS backend. Is it running?";
  return typeof d === "string" ? d : `Something went wrong (${status})`;
}

function toast(msg, err = false) {
  const t = document.getElementById("toast");
  t.innerHTML = `${I(err ? "alert" : "check")}<span>${esc(msg)}</span>`;
  t.className = "show" + (err ? " err" : "");
  clearTimeout(t._h);
  t._h = setTimeout(() => (t.className = ""), err ? 5000 : 3000);
}

async function act(fn, ok) { // busy button + toast + quiet re-render
  const btn = document.activeElement && document.activeElement.tagName === "BUTTON" ? document.activeElement : null;
  if (btn) btn.disabled = true;
  try { await fn(); await render(); if (ok) toast(ok); }  // confirm once the screen shows the result
  catch (e) { toast(e.message, true); if (btn) btn.disabled = false; }
}

// ---- shell + routing ---------------------------------------------------------------------------
const NAV = {
  founder: [["", [["approvals", "Approvals", "inbox"], ["calendar", "Calendar", "calendar"], ["results", "Results", "chart"], ["brand", "Your brand", "user"]]]],
  agency: [["Workspace", [["clients", "All clients", "users"], ["settings", "AI model", "cpu"]]],
           ["Client", [["setup", "Setup", "sliders"], ["brand", "Strategy brief", "file"], ["runs", "Runs", "zap"], ["approvals", "Inbox", "inbox"],
                       ["calendar", "Calendar", "calendar"], ["leads", "Leads", "target"], ["results", "Results", "chart"], ["quality", "Quality", "shield"]]]],
};
const navItems = () => (founderView() ? NAV.founder : NAV.agency).flatMap(([, items]) => items);

function go(page) { S.page = page; S.animate = true; S.editing = ""; render({ skeleton: true }); }

async function loadContext() {
  S.meta = S.meta || (await api("/meta"));
  if (S.auth.role === "agency") {
    S.tenants = await api("/admin/tenants");
    if (S.tenantId && !S.tenants.some((t) => t.id === S.tenantId)) S.tenantId = "";
  }
  S.me = S.auth.role === "founder" || S.tenantId ? await api("/me") : null;
  S.pending = S.me ? (await api("/items?status=pending")).length : 0;
}

async function render(opts = {}) {
  if (!S.auth) return renderLogin();
  const seq = S.seq = (S.seq || 0) + 1;  // only the newest render may touch the screen
  S.loading = true;
  try { await loadContext(); } catch (e) {
    if (seq !== S.seq) return;
    S.loading = false;
    if (/X-API-Key|admin key required/.test(e.message)) { toast("Your session expired. Please sign in again.", true); return logout(); }
    app.innerHTML = `<div class="login-form" style="min-height:100vh">${emptyState("alert", "Can't load Growth OS", e.message, `<button class="btn" onclick="A.reload()">Try again</button>`)}</div>`;
    return;
  }
  if (seq !== S.seq) return;  // a newer render started meanwhile
  if (!S.auth) { S.loading = false; return; }  // signed out while this render was loading
  const items = navItems();
  if (!items.some(([p]) => p === S.page)) S.page = items[0][0];
  if (S.auth.role === "agency" && !S.tenantId && !founderView() && S.page !== "settings") S.page = "clients";
  const y = window.scrollY;
  if (opts.skeleton) app.innerHTML = shell(skeleton());
  let body;
  try { body = await PAGE[S.page](); } catch (e) { body = emptyState("alert", "This page couldn't load", e.message, `<button class="btn" onclick="A.reload()">Try again</button>`); }
  if (seq !== S.seq) return;
  if (!S.auth) { S.loading = false; return; }
  app.innerHTML = shell(S.flash + body);
  S.loading = false;  // flash (e.g. a one-time key) stays until dismissed
  S.animate = false;
  if (!opts.skeleton) window.scrollTo(0, y);
  const ed = document.querySelector("[data-autofocus]");
  if (ed) { ed.focus(); if (ed.setSelectionRange) ed.setSelectionRange(ed.value.length, ed.value.length); }
}

function shell(body) {
  const agency = S.auth.role === "agency";
  const noTenant = agency && !S.tenantId;
  const groups = founderView() ? NAV.founder : NAV.agency;
  const label = (navItems().find(([p]) => p === S.page) || [, ""])[1];
  const who = agency ? { name: "Agency team", sub: "Operator" } : { name: S.me?.profile?.name || S.me?.name || "Founder", sub: S.me?.profile?.company || "Founder" };
  const autopilot = S.me && S.me.settings ? S.me.settings.autopilot : false;
  return `<div class="app"><aside class="side">
      <div class="brand"><span class="mark">${I("trend")}</span>Growth OS</div>
      ${agency ? `<div class="ws"><label class="sr-only" for="client">Client</label>
        <select id="client" onchange="A.pickTenant(this.value)"><option value="">All clients</option>
        ${S.tenants.map((t) => `<option value="${esc(t.id)}" ${t.id === S.tenantId ? "selected" : ""}>${esc(t.name)}</option>`).join("")}</select></div>` : ""}
      ${groups.map(([g, items]) => `${g ? `<div class="nav-label">${g}</div>` : ""}<nav class="nav" aria-label="${esc(g || "Main")}">${items.map(([p, l, ic]) => {
        const off = noTenant && !['clients', 'settings'].includes(p) && !founderView();
        return `<button class="${S.page === p ? "on" : ""}" ${off ? "disabled" : ""} ${S.page === p ? 'aria-current="page"' : ""} onclick="A.go('${p}')">${I(ic)}<span>${esc(l)}</span>${p === "approvals" && S.pending ? `<span class="count">${S.pending}</span>` : ""}</button>`;
      }).join("")}</nav>`).join("")}
      <div class="side-foot">
        ${S.meta && agency ? `<div class="model">Writer · ${esc(S.meta.llm.writer)}<br>Judge · ${esc(S.meta.llm.judge)}</div>` : ""}
        <div class="me"><span class="avatar">${esc(initials(who.name))}</span><div class="who"><b>${esc(who.name)}</b><span>${esc(who.sub)}</span></div>
          <button class="iconbtn" title="Sign out" aria-label="Sign out" onclick="A.logout()">${I("logout")}</button></div>
      </div></aside>
    <div class="main"><header class="topbar"><div class="crumbs">
        ${agency ? `<span>Agency</span><span class="sep">/</span>${S.me ? `<span>${esc(S.me.name)}</span><span class="sep">/</span>` : ""}` : `<span>${esc(S.me?.profile?.company || "Growth OS")}</span><span class="sep">/</span>`}
        <b>${esc(founderView() && agency ? label + " · founder view" : label)}</b></div>
      <div class="right">
        ${S.me && agency && !founderView() ? (autopilot ? `<span class="st green">Autopilot on</span>` : `<span class="st">Autopilot off</span>`) : ""}
        ${agency && S.tenantId ? `<label class="viewas">View as founder
          <span class="switch"><input type="checkbox" ${S.asFounder ? "checked" : ""} onchange="A.toggleFounder(this.checked)"><i></i></span></label>` : ""}
      </div></header>
      <main class="view" style="${S.animate ? "" : "animation:none"}">${body}</main></div></div>`;
}

async function renderLogin() {
  let demo = { enabled: false, accounts: [] };
  try { demo = await (await fetch("/api/demo")).json(); } catch (e) { /* backend down: the key form still shows */ }
  S.demo = demo.accounts;
  app.innerHTML = `<div class="login">
    <section class="login-art">
      <div class="brand"><span class="mark">${I("trend")}</span>Growth OS</div>
      <h1>Your voice, your pipeline, on autopilot.</h1>
      <p>Your agency team and its AI agents research, write, schedule and prospect for you. You approve in a couple of minutes a week.</p>
      <ul><li>${I("check")} Posts and outreach drafted in your own voice</li>
        <li>${I("check")} Nothing goes out until you approve it</li>
        <li>${I("check")} Weekly calendar and lead pipeline, handled</li></ul>
    </section>
    <section class="login-form"><div class="login-box">
      <h2>Sign in</h2><p class="lead">${demo.enabled ? "Pick a demo account to look around." : "Use the access key from your agency."}</p>
      ${demo.enabled ? `<div class="demo-list">${demo.accounts.map((a, i) => `<button type="button" class="demo-acc" onclick="A.demoLogin(${i})">
          <span class="avatar ${a.role === "agency" ? "sq agency" : ""}">${a.role === "agency" ? I("users") : esc(initials(a.name))}</span>
          <span class="who"><b>${esc(a.name)}</b><span>${a.role === "agency" ? "Agency console" : "Founder"} · ${esc(a.about)}</span></span>
          <svg class="i go" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg></button>`).join("")}</div>
        <div class="or"><span>or use an access key</span></div>` : ""}
      <form onsubmit="A.login(event)"><label class="field"><span class="${demo.enabled ? "sr-only" : ""}">Access key</span>
          <input id="key" name="key" type="password" required autocomplete="off" placeholder="Paste your access key"></label>
        <button class="btn ${demo.enabled ? "" : "primary"} lg block" style="margin-top:12px">Continue</button></form>
    </div></section></div>`;
  if (!demo.enabled) document.getElementById("key").focus();
}

function logout() { localStorage.removeItem("gos_auth"); S.auth = null; S.page = ""; S.asFounder = false; renderLogin(); }

// ---- pages -------------------------------------------------------------------------------------
const PAGE = {};

PAGE.approvals = async () => {
  if (!S.me.profile || !S.me.profile.name) return onboarding(true);
  const [items, brief, runs, leads] = await Promise.all([api("/items"), api("/brief"), api("/runs"), api("/leads")]);
  const leadsById = Object.fromEntries(leads.map((l) => [l.id, l]));
  const pending = items.filter((i) => i.status === "pending");
  const groups = { all: pending, post: pending.filter((i) => i.kind === "post"), profile_update: pending.filter((i) => i.kind === "profile_update"),
                   msg: pending.filter((i) => i.kind === "outreach" || i.kind === "meeting_proposal") };
  if (!groups[S.qtab] || !groups[S.qtab].length) S.qtab = "all";
  const shown = groups[S.qtab];
  if (!shown.some((i) => i.id === S.sel)) S.sel = shown[0] ? shown[0].id : "";
  const sel = shown.find((i) => i.id === S.sel);
  const open = runs.find((r) => r.status === "awaiting_approval");
  const working = runs.find((r) => r.status === "running" || r.status === "completing");
  const blocked = items.filter((i) => i.status === "blocked").slice(0, 10);
  watchRuns(!!working);
  const first = (S.me.profile.name || "").split(" ")[0];
  const mins = Math.max(1, Math.round(pending.length * 0.3));
  return `${head(founderView() ? `Good to see you, ${esc(first)}` : "Inbox",
      pending.length ? `${pending.length} draft${pending.length > 1 ? "s" : ""} waiting · about ${mins} minute${mins > 1 ? "s" : ""}. Nothing goes out until you approve it.` : "You're all caught up.",
      pending.length > 1 ? `<button class="btn primary" onclick="A.approveAll()">${I("check")} Approve all ${pending.length}</button>` : "")}
    ${brief && !brief.confirmed ? briefBanner(brief) : ""}
    ${working ? `<div class="banner neutral">${I("sparkle")}<div class="body"><b>Your team is preparing new drafts</b><p>Research, writing and quality checks are running. This page updates on its own.</p></div>${st("running")}</div>` : ""}
    ${open && pending.length ? `<div class="panel summary-box" style="margin-bottom:16px"><div style="display:flex;justify-content:space-between;gap:12px;align-items:center;margin-bottom:6px"><h2>This week's summary</h2><span class="muted small">${esc(ago(open.updated))}</span></div>
        <details class="inline summary-more"><summary><p class="pre clamp2">${esc(open.summary)}</p><span class="more">Read full summary · request changes</span></summary>
          <p class="pre full">${esc(open.summary)}</p>
          <form onsubmit="A.revise(event,'${esc(open.id)}')" style="margin-top:12px"><label class="field"><span>Request changes to this batch</span><textarea name="feedback" required placeholder="e.g. Fewer opinions, more customer stories. Keep posts under 150 words."></textarea></label>
          <div class="form-actions"><button class="btn">Send to your team</button><span class="muted small">Drafts are rewritten with your feedback. Approved ones stay.</span></div></form></details></div>` : ""}
    ${pending.length ? `<div class="queue">
      <div class="panel qlist"><div class="qtabs" role="tablist">${[["all", "All"], ["post", "Posts"], ["profile_update", "Profile"], ["msg", "Messages"]].filter(([k]) => k === "all" || groups[k].length)
        .map(([k, l]) => `<button role="tab" aria-selected="${S.qtab === k}" class="${S.qtab === k ? "on" : ""}" onclick="A.qtab('${k}')">${l}<span>${groups[k].length}</span></button>`).join("")}</div>
        ${shown.map((i) => `<button class="qitem ${i.id === S.sel ? "on" : ""}" data-id="${esc(i.id)}" onclick="A.select('${esc(i.id)}')">${glyph(i.channel)}<span class="k">${esc(kindLabel(i, leadsById))}</span><span class="score num">${i.score ?? ""}</span><span class="snip">${esc(i.body)}</span></button>`).join("")}</div>
      ${sel ? preview(sel, leadsById) : ""}</div>`
    : emptyState("check", "You're all caught up", "New drafts arrive with the next weekly cycle. Approved posts are already on your calendar.", `<button class="btn" onclick="A.go('calendar')">${I("calendar")} View calendar</button>`)}
    ${!founderView() && blocked.length ? `<div class="panel" style="margin-top:16px"><div class="panel-head"><div><h2>Blocked by guardrails</h2><p>Never shown to the founder. Each failed the policy after up to 2 automatic rewrites.</p></div><span class="st red">${blocked.length}</span></div>
      <div class="mini-items">${blocked.map((i) => `<div class="mi">${glyph(i.channel)}<span class="small ink2">${esc(KIND[i.kind])}</span><p title="${esc(i.body)}">${esc(i.body)}</p><span class="small" style="color:var(--bad)">${esc((i.violations || []).join(" · "))}</span></div>`).join("")}</div></div>` : ""}`;
};

function kindLabel(i, leads) {
  if (i.kind === "outreach" || i.kind === "meeting_proposal") return `${i.kind === "outreach" ? "Message" : "Reply"} to ${(leads[i.lead_id] || {}).name || "lead"}`;
  if (i.kind === "profile_update") return `Profile · ${i.theme}`;
  return i.theme ? `Post · ${i.theme}` : "Post";
}

function preview(i, leads) {
  const p = S.me.profile || {};
  const lead = leads[i.lead_id] || {};
  const editing = S.editing === i.id;
  const isMsg = i.kind === "outreach" || i.kind === "meeting_proposal";
  const limit = i.kind === "post" ? (S.meta.channels[i.channel] || {}).post_limit : null;
  const text = editing ? `<label class="sr-only" for="edit-body">Edit draft</label><textarea id="edit-body" data-autofocus>${esc(i.body)}</textarea>`
    : isMsg ? `<div class="text dm">${esc(i.body)}</div>` : `<div class="text">${esc(i.body)}</div>`;
  return `<section class="panel preview" aria-label="Draft preview">
    <div class="post-mock">
      <div class="author">${isMsg ? `<span class="avatar lg">${esc(initials(lead.name))}</span><div><b>To ${esc(lead.name || "lead")}</b><span>${esc([lead.title, lead.company].filter(Boolean).join(" · "))}</span></div>`
        : `<span class="avatar lg">${esc(initials(p.name))}</span><div><b>${esc(p.name)}</b><span>${i.kind === "profile_update" ? `New ${esc(i.theme)}` : p.name && p.name === p.company ? "Company page" : `Founder · ${esc(p.company)}`}</span></div>`}
        ${glyph(i.channel)}</div>
      ${text}</div>
    <div class="post-meta">${i.score != null ? `${scoreBar(i.score)}<span>quality</span><span class="dot"></span>` : ""}
      ${i.scores && i.scores.revisions ? `<span>Rewritten ${i.scores.revisions}× by the editor</span><span class="dot"></span>` : ""}
      <span class="num">${i.body.length}${limit ? ` / ${limit}` : ""} chars</span>
      ${i.degraded ? `<span class="dot"></span><span class="st amber" title="The AI model returned unusable output, so a template was used">Template draft</span>` : ""}</div>
    <div class="decide">${editing
      ? `<button class="btn ghost" onclick="A.cancelEdit()">Cancel</button><span class="spacer"></span><button class="btn primary" onclick="A.saveEdit('${esc(i.id)}')">${I("check")} Save &amp; approve</button>`
      : `<button class="btn danger" onclick="A.decide('${esc(i.id)}','reject')">${I("x")} Reject <kbd>R</kbd></button>
         <button class="btn" onclick="A.edit('${esc(i.id)}')">${I("edit")} Edit <kbd>E</kbd></button>
         <span class="spacer"></span><span class="muted small hint-keys"><kbd>J</kbd> <kbd>K</kbd> to move</span>
         <button class="btn primary" onclick="A.decide('${esc(i.id)}','approve')">${I("check")} Approve <kbd>A</kbd></button>`}</div></section>`;
}

function briefBanner(b) {
  const x = b.brief || {};
  return `<div class="banner">${I("sparkle")}<div class="body"><b>Does this sound like you?</b><p>We researched your profile and market. Confirm once and your weekly calendar runs on autopilot.</p>
    <dl class="brief-facts"><div><dt>Voice</dt><dd>${esc(x.voice)}</dd></div><div><dt>Pillars</dt><dd>${esc((x.pillars || []).join(" · "))}</dd></div>
      <div><dt>Who we'll reach</dt><dd>${esc(((x.icp || {}).titles || []).join(", ") || x.audience)}</dd></div></dl>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn primary" onclick="A.confirmBrief()">${I("check")} Looks right</button><button class="btn" onclick="A.go('brand')">Adjust priorities</button></div></div></div>`;
}

function onboarding(founder) {
  const p = (S.me && S.me.profile) || {};
  const src = p.source || {};
  const form = `<form id="onboard" onsubmit="A.onboard(event)">
      <label class="field"><span>LinkedIn, X or company website link</span>
        <div class="inline-add"><input name="profile_url" id="profile_url" type="url" required placeholder="https://www.linkedin.com/company/… or /in/…" value="${esc(p.profile_url)}">
          <button type="button" class="btn" id="read-btn" onclick="A.readLink()">${I("sparkle")} Read link</button></div>
        <span class="hint">We read the public page once, like a link preview, and fill in the rest. You review it before anything is written.</span></label>
      <div id="link-status">${src.kind && src.kind !== "onboarding form" ? `<div class="readout ${src.blocked ? "warn" : ""}">${I(src.blocked ? "alert" : "check")}<span>Last read: ${esc(SOURCE[src.kind] || src.kind)}${src.posts_found ? ` · ${src.posts_found} posts` : ""}${src.read_at ? ` · ${esc(ago(src.read_at))}` : ""}</span></div>` : ""}</div>
      <div class="row" style="margin-top:14px"><label class="field"><span>Name <em>(person or brand)</em></span><input name="name" required value="${esc(p.name)}" autocomplete="name"></label>
        <label class="field"><span>Company</span><input name="company" required value="${esc(p.company)}" autocomplete="organization"></label></div>
      <label class="field"><span>Short bio</span><textarea name="bio" required rows="2" placeholder="What you do and who you do it for, in a sentence or two.">${esc(p.bio)}</textarea></label>
      <details class="inline" id="more" style="margin-top:16px" ${founder && !p.profile_text ? "" : "open"}><summary>${I("plus")} What we learn your voice from</summary>
        <label class="field"><span>About / profile text</span><textarea name="profile_text" rows="5">${esc(p.profile_text)}</textarea></label>
        <label class="field"><span>Real posts <em>(separated by a line containing ---)</em></span><textarea name="posts" rows="6">${esc((p.posts || []).join(POST_SEP))}</textarea></label>
        <label class="field"><span>Current priorities <em>(one per line)</em></span><textarea name="priorities" rows="3">${esc(p.priorities)}</textarea></label>
        <label class="field"><span>Who you want to reach <em>(titles, comma-separated)</em></span><input name="target_customers" value="${esc(p.target_customers)}" placeholder="e.g. COO, VP Engineering"></label>
      </details>
      <div class="form-actions"><button class="btn primary">${founder ? "Build my brand profile" : "Save & run research"}</button><span class="muted small">The Research Agent turns this into the Strategy Brief every draft follows.</span></div></form>`;
  if (!founder) return form;
  return `<div style="max-width:660px">${head("Welcome to Growth OS", "Paste your LinkedIn, X or company link. We read it, learn your voice from your real posts, and show you what we found before anything is written.")}
    <div class="panel panel-body">${form}</div></div>`;
}

const POST_SEP = "\n---\n";

// one-time key + ready-to-send invite; stays on screen until "Done" (render() keeps S.flash)
function inviteBanner(name, key, title, text, invite) {
  S.invite = invite;
  S.flash = `<div class="banner ok">${I("check")}<div class="body"><b>${esc(title)}</b><p>${esc(text)}</p>
    <div class="keybox"><code id="newkey">${esc(key)}</code><button class="btn sm" onclick="A.copyInvite()">${I("copy")} Copy invite</button>
      <button class="btn sm ghost" onclick="A.dismissFlash()">Done, I've sent it</button></div></div></div>`;
}
const SOURCE = { linkedin_company: "LinkedIn company page", linkedin_profile: "LinkedIn profile", x: "X profile", website: "website", "pasted posts": "pasted posts", "link preview": "link + your edits" };

PAGE.calendar = async () => {
  if (!S.me.services.includes("content")) return `${head("Content calendar", "")}<div class="panel">${emptyState("calendar", "Content isn't part of this plan", founderView() ? "Your plan covers other services. Ask your agency if you'd like posts scheduled too." : "Turn on the Content service in Setup to plan and schedule posts.")}</div>`;
  const c = await api("/calendar");
  const tz = c.timezone || "UTC";
  const key = (t) => new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(t * 1000);
  const wd = (t) => DAYS.indexOf(new Intl.DateTimeFormat("en-US", { timeZone: tz, weekday: "short" }).format(t * 1000));
  const now = Date.now() / 1000, today = key(now), start = now - wd(now) * 86400;
  const byDay = {};
  c.slots.forEach((s) => (byDay[key(s.at)] ||= []).push(s));
  const days = Array.from({ length: 14 }, (_, i) => start + i * 86400);
  const planned = Object.values(c.plan).reduce((a, b) => a + b, 0);
  const sched = Object.values(c.scheduled_next_7d).reduce((a, b) => a + b, 0);
  const time = (t) => new Date(t * 1000).toLocaleTimeString([], { timeZone: tz, hour: "2-digit", minute: "2-digit" });
  const week = (ds) => `<div class="week">${ds.map((d) => {
    const k = key(d), slots = (byDay[k] || []).sort((a, b) => a.at - b.at);
    return `<div class="day ${k === today ? "today" : ""} ${k < today ? "past" : ""}"><header><span>${DAYS[wd(d)]}</span><b>${new Intl.DateTimeFormat("en-US", { timeZone: tz, day: "numeric" }).format(d * 1000)}</b></header>
      ${slots.map((s) => `<div class="slot ${esc(s.status)}" title="${esc(s.item ? s.item.body : "")}"><div class="t">${glyph(s.channel)}${esc(time(s.at))}</div>
        <p>${s.item ? esc(s.item.body) : s.status === "missed" ? "Missed slot" : "Open slot"}</p></div>`).join("")}</div>`;
  }).join("")}</div>`;
  return `${head("Content calendar", `Approved posts fill the next open slot automatically. Times in ${esc(tz)}.`)}
    <div class="kpis"><div class="kpi"><span>Scheduled this week</span><b>${sched}<small class="unit"> / ${planned}</small></b></div>
      <div class="kpi"><span>Cadence health</span><b>${pct(c.health)}</b></div>
      <div class="kpi"><span>Content buffer</span><b>${c.buffer_days}<small class="unit"> days</small></b></div>
      <div class="kpi"><span>Published on time</span><b>${pct(c.adherence)}</b></div></div>
    <div class="section-bar"><h2>This week and next</h2>
      <div class="legend"><span><i class="s"></i>Scheduled</span><span><i class="p"></i>Published</span><span><i class="o"></i>Open</span></div></div>
    ${c.slots.length ? week(days.slice(0, 7)) + week(days.slice(7)) : `<div class="panel">${emptyState("calendar", "No posting slots yet", "Set a posting cadence in Setup and slots appear here.")}</div>`}`;
};

PAGE.results = async () => {
  const m = await api("/metrics");
  const order = ["new", "qualified", "contacted", "replied", "meeting_proposed", "meeting", "won"];
  const reached = order.map((s, i) => [s, order.slice(i).reduce((a, k) => a + (m.funnel[k] || 0), 0)]);
  const top = Math.max(1, reached[0][1]);
  return `${head("Results", "What the system delivered, and how much of your time it took.")}
    <div class="kpis"><div class="kpi"><span>Published</span><b>${m.counts.published}</b><small>posts, profile updates and messages</small></div>
      <div class="kpi"><span>Approved as written</span><b>${pct(m.rates.approval == null ? null : m.rates.approval - (m.rates.edit || 0))}</b><small>${pct(m.rates.edit)} edited first</small></div>
      <div class="kpi"><span>Average quality</span><b>${m.avg_quality ?? "—"}<small class="unit"> / 10</small></b><small>editor score</small></div>
      <div class="kpi"><span>Meetings</span><b>${(m.funnel.meeting || 0) + (m.funnel.won || 0)}</b><small>${pct(m.rates.reply)} reply rate</small></div></div>
    <div class="split"><section class="panel"><div class="panel-head"><div><h2>Outbound pipeline</h2><p>Leads that reached each stage</p></div></div>
      <div class="panel-body bars">${reached.map(([s, n], i) => `<div class="barrow"><span class="lbl">${esc(LABEL[s] || s[0].toUpperCase() + s.slice(1))}</span><div class="track"><b style="width:${(100 * n) / top}%"></b></div>
        <span class="val">${n}${i && reached[i - 1][1] ? `<small>${Math.round((100 * n) / reached[i - 1][1])}%</small>` : ""}</span></div>`).join("")}
        <p class="muted small">${m.funnel.disqualified || 0} leads screened out by the ICP filter, kept for audit.</p></div></section>
    ${!S.me.services.includes("content") ? (founderView() ? "" : `<section class="panel"><div class="panel-head"><h2>Quality &amp; effort</h2></div><div class="panel-body"><dl class="kv"><dt>Rejected</dt><dd>${pct(m.rates.reject)} of decisions</dd>
      <dt>Blocked by guardrails</dt><dd>${pct(m.rates.block)} of ${m.counts.generated} drafts</dd><dt>Template fallback</dt><dd>${pct(m.rates.degraded)} of drafts</dd></dl></div></section>`) : `<section class="panel"><div class="panel-head"><div><h2>Posting cadence</h2><p>Scheduled for the next 7 days vs. plan</p></div></div>
      <div class="panel-body bars">${Object.entries(m.cadence.plan).map(([ch, n]) => { const s = m.cadence.scheduled_next_7d[ch] || 0;
        return `<div class="barrow"><span class="lbl chan-lbl">${glyph(ch)}${esc((S.meta.channels[ch] || {}).name || ch)}</span><div class="track"><b class="${s >= n ? "green" : "amber"}" style="width:${n ? Math.min(100, (100 * s) / n) : 0}%"></b></div><span class="val">${s}<small>/ ${n}</small></span></div>`; }).join("")}
        <div class="barrow"><span class="lbl">Buffer</span><div class="track"><b class="${m.cadence.buffer_days >= 7 ? "green" : "amber"}" style="width:${Math.min(100, (100 * m.cadence.buffer_days) / 14)}%"></b></div><span class="val">${m.cadence.buffer_days}<small>days</small></span></div>
        ${founderView() ? "" : `<h3 style="margin-top:8px">Quality &amp; effort</h3><dl class="kv"><dt>Rejected</dt><dd>${pct(m.rates.reject)} of decisions</dd>
          <dt>Blocked by guardrails</dt><dd>${pct(m.rates.block)} of ${m.counts.generated} drafts</dd><dt>Template fallback</dt><dd>${pct(m.rates.degraded)} of drafts</dd></dl>`}</div></section>`}</div>`;
};

PAGE.brand = async () => {
  if (!S.me.profile || !S.me.profile.name) return founderView() ? onboarding(true) : `${head("Strategy brief", "This client hasn't been onboarded yet.")}<div class="panel panel-body">${onboarding(false)}</div>`;
  const [b, brand, policy] = await Promise.all([api("/brief"), api("/services/brand"), api("/policy")]);
  const x = (b && b.brief) || {}, icp = x.icp || {};
  watchRuns(!b);  // research runs in the background after a new client: refresh until the brief lands
  const profiles = brand.items.filter((i) => i.status === "published").slice(0, 6);
  const text = (v) => typeof v === "object" && v ? (Array.isArray(v) ? v.map(text).join(", ") : Object.entries(v).map(([k, x]) => `${k.replace(/_/g, " ")}: ${text(x)}`).join("; ")) : String(v ?? "");
  const row = (k, v) => (v && (!Array.isArray(v) || v.length) && (typeof v !== "object" || Object.keys(v).length) ? `<dt>${esc(k)}</dt><dd>${Array.isArray(v)
    ? `<div class="tags">${v.map((t) => `<span class="tag">${esc(text(t))}</span>`).join("")}</div>` : esc(text(v))}</dd>` : "");
  return `${head(founderView() ? "Your brand" : "Strategy brief", b ? `Version ${b.version} · ${b.confirmed ? "confirmed" : "waiting for the founder to confirm"} · every draft follows this brief.` : "Research is running…")}
    ${b && !b.confirmed ? briefBanner(b) : ""}
    ${!b ? `<div class="panel">${emptyState("sparkle", "Researching", "The Research Agent is reading the profile and market. This takes about a minute.")}</div>` : `
    <div class="split"><section class="panel"><div class="panel-head"><h2>How we write for you</h2></div><div class="panel-body"><dl class="kv">
      ${row("Voice", x.voice)}${row("Tone rules", x.tone_rules)}${row("Pillars", x.pillars)}${row("Themes", x.content_themes)}${row("Priorities", x.strategic_priorities)}
      ${row("Trends", x.industry_trends)}${row("Proof points", x.proof_points)}${row("We avoid", x.avoid)}</dl></div></section>
    <section class="panel"><div class="panel-head"><h2>Who we reach</h2></div><div class="panel-body"><dl class="kv">${row("Audience", x.audience)}${row("Titles", icp.titles)}
      ${row("Industries", icp.industries)}${row("Pains", icp.pains)}${row("Competitors", x.competitors)}</dl>
      ${brand.kit ? `<h3 class="sub-h">Positioning</h3><p>${esc(brand.kit.positioning)}</p>` : ""}
      ${profiles.map((i) => `<h3 class="sub-h chan-lbl">${glyph(i.channel)} ${esc(i.theme)}</h3><p class="pre small ink2">${esc(i.body)}</p>`).join("")}</div></section></div>`}
    <div class="split" style="margin-top:16px"><form class="panel" onsubmit="A.priorities(event)"><div class="panel-head"><div><h2>Change priorities</h2><p>We'll re-research and publish a new brief version.</p></div></div>
      <div class="panel-body"><label class="field"><span class="sr-only">Priorities</span><textarea name="priorities" required rows="4">${esc((S.me.profile || {}).priorities)}</textarea></label>
      <div class="form-actions"><button class="btn">Update brief</button></div></div></form>
    <form class="panel" onsubmit="A.denyTerms(event)"><div class="panel-head"><div><h2>Words we never use</h2><p>Enforced by code on every draft, not just requested.</p></div></div>
      <div class="panel-body"><div class="tags" style="margin-bottom:14px">${(policy.deny_terms || []).map((t) => `<span class="tag deny">${esc(t)}</span>`).join("") || '<span class="muted small">None yet</span>'}</div>
      <div class="inline-add"><label class="sr-only" for="terms">Add words</label><input id="terms" name="terms" placeholder="e.g. crypto, guaranteed" required><button class="btn">Add</button></div></div></form></div>`;
};

PAGE.clients = async () => {
  const [rows, setup] = await Promise.all([api("/admin/overview"), api("/admin/setup-status")]);
  const pendingAll = rows.reduce((a, r) => a + r.items.pending, 0), blockedAll = rows.reduce((a, r) => a + r.items.blocked, 0);
  const health = (h) => h == null ? '<span class="muted">—</span>' : `<span class="mini"><span class="track"><b class="${h >= 95 ? "green" : h >= 50 ? "amber" : "red"}" style="width:${h}%"></b></span><span class="num small">${h}%</span></span>`;
  return `${head("All clients", rows.length ? `${rows.length} client${rows.length === 1 ? "" : "s"} · ${pendingAll} drafts waiting on founders · ${blockedAll} blocked by guardrails` : "Set up your agency in four steps. After that, every client runs on autopilot.",
      `<button class="btn primary" onclick="A.toggleNew()">${I("plus")} New client</button>`)}
    ${Object.values(setup).every(Boolean) ? "" : gettingStarted(setup)}
    ${S.showNew ? newClientForm() : ""}
    <section class="panel"><div class="table-wrap"><table><thead><tr><th>Client</th><th>Services</th><th>Brief</th><th>Inbox</th><th>Posts</th><th>Pipeline</th><th>Cadence</th><th>Last run</th></tr></thead><tbody>
    ${rows.map((r) => `<tr class="click" onclick="A.pickTenant('${esc(r.id)}','approvals')" tabindex="0" onkeydown="if(event.key==='Enter')this.click()">
      <td><div class="who"><span class="avatar sq">${esc(initials(r.name))}</span><div><b>${esc(r.name)}</b><span>${esc(r.company || "Not onboarded")}</span></div></div></td>
      <td><span class="svc">${(r.services || []).map((s) => esc(s[0].toUpperCase() + s.slice(1))).join(" · ")}</span></td>
      <td>${!r.onboarded ? st("Not onboarded") : r.brief_confirmed ? '<span class="st green">Confirmed</span>' : '<span class="st amber">To confirm</span>'}</td>
      <td class="stack"><b class="num">${r.items.pending}</b> waiting${r.items.blocked ? `<span class="bad">${r.items.blocked} blocked</span>` : "<span>&nbsp;</span>"}</td>
      <td class="stack"><b class="num">${r.items.scheduled}</b> scheduled<span>${r.items.published} published</span></td>
      <td class="stack"><b class="num">${r.leads.qualified + r.leads.contacted + r.leads.replied + r.leads.meeting_proposed}</b> active<span>${r.leads.meeting + r.leads.won} meetings</span></td>
      <td>${health(r.cadence_health)}</td><td>${r.last_run ? st(r.last_run) : '<span class="muted">—</span>'}</td></tr>`).join("")
      || `<tr><td colspan="8">${emptyState("users", "No clients yet", "Create your first client to start onboarding.")}</td></tr>`}</tbody></table></div></section>`;
};

function gettingStarted(s) {
  const steps = [
    ["model", "Connect an AI model", "Choose local Ollama or OpenRouter and run a quick test.", `<button class="btn sm" onclick="A.go('settings')">Open AI model</button>`],
    ["client", "Add your first client", "Paste their LinkedIn, X or website link and pick what they bought. Research starts on its own.", `<button class="btn sm" onclick="A.toggleNew(true)">New client</button>`],
    ["brief", "Founder confirms their brief", "Send the founder their invite. They check the brief once, which takes about 2 minutes.", ""],
    ["shipped", "First drafts approved", "After that, autopilot drafts, schedules and refills the calendar every week.", ""],
  ];
  const next = steps.findIndex(([k]) => !s[k]);
  return `<section class="panel steps-panel"><div class="panel-head"><div><h2>Get started</h2><p>${steps.filter(([k]) => s[k]).length} of 4 done</p></div></div>
    <ol class="steps">${steps.map(([k, t, d, action], i) => `<li class="${s[k] ? "done" : i === next ? "now" : ""}"><span class="dot">${s[k] ? I("check") : i + 1}</span>
      <div><b>${esc(t)}</b><p>${esc(d)}</p></div>${!s[k] && i === next ? action : ""}</li>`).join("")}</ol></section>`;
}

function newClientForm() {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  return `<form class="panel" id="new-client" style="margin-bottom:16px" onsubmit="A.createClient(event)"><div class="panel-head"><div><h2>New client</h2><p>One link and what they bought. We read the profile, build the brief and set up the calendar.</p></div>
      <button type="button" class="iconbtn" aria-label="Close" onclick="A.toggleNew()">${I("x")}</button></div>
    <div class="panel-body">
      <label class="field"><span>Their LinkedIn, X or website link</span><input name="link" type="url" required placeholder="https://www.linkedin.com/company/… or /in/…" data-autofocus></label>
      <div class="row" style="margin-top:14px"><label class="field"><span>Name <em>(optional, read from the link)</em></span><input name="name" maxlength="80" placeholder="Read from the link"></label>
        <label class="field"><span>Timezone</span><input name="timezone" value="${esc(tz)}" required></label></div>
      <div class="split" style="margin-top:18px"><div><h3 style="margin-bottom:6px">Services they bought</h3>${Object.entries(S.meta.services).map(([s, d]) => toggle("svc_" + s, true, s[0].toUpperCase() + s.slice(1), d)).join("")}</div>
      <div><h3 style="margin-bottom:6px">Channels</h3>${Object.entries(S.meta.channels).map(([k, c]) => toggle("ch_" + k, true, c.name, `Up to ${c.post_limit} characters per post`)).join("")}</div></div>
      <div class="form-actions"><button class="btn primary" id="create-btn">Create client</button><button type="button" class="btn ghost" onclick="A.toggleNew()">Cancel</button>
        <span class="muted small">Autopilot is on by default. Nothing is posted until the founder approves.</span></div></div></form>`;
}

PAGE.settings = async () => {
  const s = await api("/admin/llm");
  const v = s.verified;
  const choice = (val, title, sub, icon) => `<label class="choice"><input type="radio" name="provider" value="${val}" ${s.provider === val ? "checked" : ""} onchange="A.llmProvider('${val}')">
    <span class="choice-body">${I(icon)}<b>${title}</b><span>${sub}</span></span></label>`;
  return `${head("AI model", "One setup for every client. Changes apply from the next agent step.",
      v ? `<span class="st green">Tested · ${esc(v.writer)} · ${esc(ago(v.at))}</span>` : `<span class="st amber">Not tested yet</span>`)}
    <form class="panel panel-body" id="llm-form" data-p="${esc(s.provider)}" onsubmit="A.saveLLM(event)">
      <div class="settings"><header><h2>Writer model</h2><p>Writes the briefs, posts, profiles and outreach.</p></header><div>
        <div class="choices">${choice("openrouter", "OpenRouter", "Cloud. Hundreds of models with one key. Best quality and speed.", "sparkle")}
          ${choice("ollama", "Ollama", "Local and private. Free, but slower on a laptop.", "cpu")}
          ${choice("mock", "Offline demo", "No AI. Templates only, for testing the flow.", "file")}</div>
        <div class="only-openrouter">
          <label class="field" style="margin-top:16px"><span>OpenRouter API key</span>
            <input name="openrouter_key" type="password" autocomplete="off" placeholder="${s.openrouter_key_set ? `Saved key ${esc(s.openrouter_key_hint)}. Leave blank to keep it.` : "sk-or-v1-…"}">
            <span class="hint">Get one at <a href="https://openrouter.ai/keys" target="_blank" rel="noopener">openrouter.ai/keys</a>. It's stored on your server and never shown again.${s.openrouter_key_set ? ` <button type="button" class="linkbtn" onclick="A.clearKey()">Remove saved key</button>` : ""}</span></label>
          <label class="field"><span>Model</span><input name="model_openrouter" list="or-models" value="${esc(s.provider === "openrouter" ? s.model : "")}" placeholder="${esc(s.defaults.openrouter)}" onfocus="A.loadORModels()">
            <span class="hint">Any OpenRouter model id. Start typing to search the live catalogue.</span></label>
          <datalist id="or-models"></datalist></div>
        <div class="only-ollama">
          <label class="field" style="margin-top:16px"><span>Ollama server</span><input name="ollama_url" value="${esc(s.ollama_url)}"></label>
          <label class="field"><span>Model</span>${s.ollama_models.length
            ? `<select class="input" name="model_ollama">${s.ollama_models.map((m) => `<option ${m === s.model ? "selected" : ""}>${esc(m)}</option>`).join("")}</select>`
            : `<input name="model_ollama" value="${esc(s.provider === "ollama" ? s.model : "")}" placeholder="${esc(s.defaults.ollama)}"><span class="hint">Ollama isn't reachable at this address, so type the model name.</span>`}</label></div>
      </div></div>
      <div class="settings"><header><h2>Quality judge</h2><p>Scores and rewrites drafts before founders see them. Small local models judge poorly, so a stronger judge raises quality.</p></header><div>
        <div class="row"><label class="field"><span>Judge provider</span><select class="input" name="judge_provider">
            ${[["", "Same as writer"], ["openrouter", "OpenRouter"], ["ollama", "Ollama"]].map(([k, l]) => `<option value="${k}" ${s.judge_provider === k ? "selected" : ""}>${l}</option>`).join("")}</select></label>
          <label class="field"><span>Judge model <em>(optional)</em></span><input name="judge_model" list="or-models" value="${esc(s.judge_model)}" placeholder="Same as writer"></label></div></div></div>
      <div class="form-actions end"><span class="muted small" style="margin-right:auto">Active now: writer ${esc(s.active.writer)} · judge ${esc(s.active.judge)}</span>
        <button class="btn" name="mode" value="save">Save</button><button class="btn primary" name="mode" value="test">${I("zap")} Save &amp; test</button></div>
      <div id="llm-test"></div></form>`;
};

const toggle = (name, on, title, sub) => `<label class="toggle-row"><div><b>${esc(title)}</b>${sub ? `<span>${esc(sub)}</span>` : ""}</div><span class="switch"><input type="checkbox" name="${esc(name)}" ${on ? "checked" : ""}><i></i></span></label>`;

PAGE.setup = async () => {
  const t = S.me, s = t.settings || {}, pol = await api("/policy");
  const cad = (k) => (t.cadence || {})[k] || S.meta.channels[k].cadence;
  return `${head(`${esc(t.name)} · Setup`, "Services are plug-ins: switch one off and the supervisor simply skips it.")}
    <form class="panel panel-body" onsubmit="A.saveSettings(event)">
      <div class="settings"><header><h2>Services</h2><p>What this client bought. Research always runs underneath.</p></header>
        <div>${Object.entries(S.meta.services).map(([k, d]) => toggle("svc_" + k, t.services.includes(k), k[0].toUpperCase() + k.slice(1), d)).join("")}</div></div>
      <div class="settings"><header><h2>Channels &amp; cadence</h2><p>Approved posts fill these slots in the client's timezone.</p></header>
        <div>${Object.entries(S.meta.channels).map(([k, c]) => `<div class="channel-box"><header>${glyph(k)}<b>${esc(c.name)}</b><span class="switch" style="margin-left:auto"><input type="checkbox" name="ch_${k}" aria-label="Use ${esc(c.name)}" ${t.channels.includes(k) ? "checked" : ""}><i></i></span></header>
          <div class="cfg"><label class="field"><span>Posts / week</span><input type="number" name="pw_${k}" min="0" max="7" value="${cad(k).per_week}"></label>
            <div class="field"><span>Days</span><div class="days">${DAYS.map((d, i) => `<label><input type="checkbox" name="d_${k}_${i}" ${cad(k).days.includes(i) ? "checked" : ""}><span>${d}</span></label>`).join("")}</div></div>
            <label class="field"><span>Time</span><input type="time" name="tm_${k}" value="${esc(cad(k).time)}"></label></div></div>`).join("")}
          <label class="field" style="margin-top:14px"><span>Timezone</span><input name="timezone" value="${esc(t.timezone)}" required></label></div></div>
      <div class="settings"><header><h2>Goal &amp; lead targeting</h2><p>Hybrid score: ICP fit 40, pain 25, intent 20, reach 15.</p></header>
        <div><label class="field"><span>Goal</span><input name="goal" value="${esc(s.goal)}" placeholder="e.g. Book 6 meetings a month with hospital COOs"></label>
          <div class="row" style="margin-top:14px"><label class="field"><span>Qualify at score ≥</span><input type="number" name="min_score" min="0" max="100" value="${s.min_score ?? 60}"></label>
            <label class="field"><span>Max leads per cycle</span><input type="number" name="max_leads" min="1" max="200" value="${s.max_leads ?? 25}"></label></div></div></div>
      <div class="settings"><header><h2>Autopilot</h2><p>Starts a cycle when less than 7 days of content is queued, once the founder has confirmed the brief.</p></header>
        <div>${toggle("autopilot", s.autopilot, "Run on autopilot", "At most one automatic cycle per day.")}</div></div>
      <div class="form-actions end"><button class="btn primary">Save setup</button></div></form>
    <form class="panel panel-body" onsubmit="A.savePolicy(event)">
      <div class="settings"><header><h2>Guardrails</h2><p>Deny rules are enforced in code on every draft. Saving re-checks all pending drafts.</p></header>
        <div><label class="field"><span>Never use <em>(comma-separated)</em></span><textarea name="deny_terms" rows="2">${esc((pol.deny_terms || []).join(", "))}</textarea></label>
          <label class="field"><span>Stay on topics <em>(comma-separated)</em></span><textarea name="allow_topics" rows="2">${esc((pol.allow_topics || []).join(", "))}</textarea></label>
          <label class="field"><span>Deny patterns <em>(regex, one per line)</em></span><textarea name="deny_patterns" rows="2" class="mono">${esc((pol.deny_patterns || []).join("\n"))}</textarea></label>
          <div style="margin-top:14px">${toggle("no_promotional", pol.rules.no_promotional, "Never promotional", "An LLM judge flags sales language.")}
            ${toggle("no_competitor_mentions", pol.rules.no_competitor_mentions, "No competitor mentions", "Uses the competitors found by research.")}
            ${toggle("no_emojis", pol.rules.no_emojis, "No emojis", "")}</div>
          <label class="field" style="max-width:180px"><span>Max hashtags</span><input type="number" name="max_hashtags" min="0" max="10" value="${pol.rules.max_hashtags}"></label></div></div>
      <div class="form-actions end"><button class="btn primary">Save guardrails</button></div></form>
    <section class="panel panel-body"><div class="settings"><header><h2>Founder access</h2><p>Lost or shared key? Issue a new one. The old key stops working immediately.</p></header>
      <div class="access-row"><div><b>Access key</b><span>Shown only once, when it's created. We store just a hash.</span></div>
        <button type="button" class="btn" onclick="A.resetKey()">${I("key")} Reset key &amp; new invite</button></div></div></section>
    <section class="panel panel-body"><div class="settings"><header><h2>Founder profile</h2><p>Saving re-runs the Research Agent and asks the founder to confirm the new brief.</p></header><div>${onboarding(false)}</div></div></section>`;
};

PAGE.runs = async () => {
  const runs = await api("/runs");
  const working = runs.some((r) => r.status === "running" || r.status === "completing");
  watchRuns(working);
  if (!runs.some((r) => r.id === S.runId)) S.runId = runs[0] ? runs[0].id : "";
  const run = S.runId ? await api(`/runs/${S.runId}`) : null;
  const leads = run ? Object.fromEntries((await api("/leads")).map((l) => [l.id, l])) : {};
  const res = (run && run.result) || {};
  const live = run ? run.items.filter((i) => i.status !== "rejected") : [];
  return `${head("Runs", "Each cycle: research → supervisor → enabled plug-ins → quality gate → summary → founder approval.",
      `<div class="days" role="group" aria-label="Services for this run">${Object.keys(S.meta.services).map((s) => `<label><input type="checkbox" id="run_${s}" ${S.me.services.includes(s) ? "checked" : ""}><span class="wide">${esc(s)}</span></label>`).join("")}</div>
       <button class="btn primary" ${working ? "disabled" : ""} onclick="A.startRun()">${I("play")} ${working ? "Cycle running…" : "Start cycle"}</button>`)}
    ${runs.length ? `<div class="runs"><section class="panel runlist" aria-label="Runs">${runs.map((r) => `<button class="${r.id === S.runId ? "on" : ""}" onclick="A.pickRun('${esc(r.id)}')">
        <span class="when"><b>${esc(new Date(r.created * 1000).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }))}</b><span>${esc((r.services || []).join(" · "))}</span></span>${st(r.status)}</button>`).join("")}</section>
      <div>${run ? `<section class="panel"><div class="panel-head"><div><h2>Cycle ${st(run.status)}</h2><p>Started ${esc(ago(run.created))}${run.summary === "Started by autopilot" ? " by autopilot" : ""}</p></div>
          ${run.status === "awaiting_approval" ? `<button class="btn" onclick="A.go('approvals')">${I("inbox")} Open inbox</button>` : ""}</div>
        ${pipeline(run)}
        ${run.error ? `<div class="banner bad" style="margin:0 18px 18px">${I("alert")}<div class="body"><b>Run failed</b><p>${esc(run.error)}</p></div></div>` : ""}
        ${res.cycle || res.kit || (run.summary && run.summary !== "Started by autopilot") ? `<div class="panel-body divided"><dl class="kv">
          ${res.cycle ? `<dt>Supervisor plan</dt><dd>${esc(res.cycle)}</dd>` : ""}
          ${run.summary && run.summary !== "Started by autopilot" ? `<dt>Founder summary</dt><dd class="pre">${esc(run.summary)}</dd>` : ""}
          ${res.kit ? `<dt>Positioning</dt><dd><b>${esc(res.kit.positioning)}</b></dd><dt>Pillars</dt><dd><div class="tags">${(res.kit.pillars || []).map((p) => `<span class="tag">${esc(p)}</span>`).join("")}</div></dd>` : ""}
          ${res.errors && Object.keys(res.errors).length ? `<dt>Failed plug-ins</dt><dd class="bad">${Object.entries(res.errors).map(([k, v]) => `${esc(k)}: ${esc(v)}`).join("<br>")}<br><span class="muted small">Other plug-ins still delivered.</span></dd>` : ""}</dl>
          ${run.status === "awaiting_approval" ? `<details class="inline" style="margin-top:14px"><summary>${I("reply")} Request changes (re-runs the plug-ins with feedback)</summary>
            <form onsubmit="A.revise(event,'${esc(run.id)}')"><textarea name="feedback" required></textarea><div class="form-actions"><button class="btn">Revise drafts</button></div></form></details>` : ""}</div>` : ""}
        ${live.length ? `<div class="mini-items">${live.map((i) => `<div class="mi">${glyph(i.channel)}<span class="small ink2">${esc(kindLabel(i, leads))}</span><p title="${esc(i.body)}">${esc(i.body)}</p><span class="mi-end">${scoreBar(i.score)}${st(i.status)}</span></div>`).join("")}</div>` : ""}
      </section>` : ""}</div></div>`
    : `<div class="panel">${emptyState("zap", "No cycles yet", "Start a cycle to research, draft and quality-check this week's content and outreach.")}</div>`}`;
};

function pipeline(run) {
  const plugins = run.services || [];
  const steps = ["Research", "Plan", ...plugins.map((p) => p[0].toUpperCase() + p.slice(1)), "Quality gate", "Summary", "Approval", "Done"];
  const errors = (run.result || {}).errors || {};
  const iApproval = steps.length - 2, failAt = run.items.length ? iApproval - 1 : 0;
  const state = (i) => {
    const plug = plugins[i - 2];
    if (plug && errors[plug]) return "failed";
    switch (run.status) {
      case "completed": return "done";
      case "completing": return i < steps.length - 1 ? "done" : "active";
      case "awaiting_approval": return i < iApproval ? "done" : i === iApproval ? "active" : "";
      case "failed": return i === failAt ? "failed" : i < failAt ? "done" : "skip";
      default: return i < iApproval - 1 ? "active" : ""; // running: the agents work through these steps
    }
  };
  return `<div class="pipeline" aria-label="Pipeline progress">${steps.map((n, i) => { const c = state(i);
    return `<div class="step ${c}"><span class="node">${c === "done" ? I("check") : c === "failed" ? I("x") : ""}</span><span>${esc(n)}</span></div>`; }).join("")}</div>`;
}

PAGE.leads = async () => {
  const [leads, items] = await Promise.all([api("/leads"), api("/items?service=leadgen")]);
  const msg = {};
  items.filter((i) => i.status !== "rejected").forEach((i) => (msg[i.lead_id] ||= i));
  return `${head("Leads", "Hard filter, then a hybrid score: rules for fit and reach, the LLM for pain and intent. Hot ≥ 80, warm ≥ threshold.",
      `<button class="btn" onclick="document.getElementById('csv').focus()">${I("upload")} Import CSV</button>`)}
    <section class="panel"><div class="table-wrap"><table><thead><tr><th>Lead</th><th>Score</th><th>Why this score</th><th>Latest message</th><th>Stage</th></tr></thead><tbody>
    ${leads.map((l) => `<tr><td><div class="who"><span class="avatar">${esc(initials(l.name))}</span><div><b>${esc(l.name)}</b><span>${esc([l.title, l.company].filter(Boolean).join(" · "))}</span></div></div></td>
      <td><div class="score-cell">${l.score != null ? `<b>${l.score}</b><span class="track" style="width:56px"><b class="${l.tier === "hot" ? "" : l.tier === "warm" ? "amber" : "grey"}" style="width:${l.score}%"></b></span>${l.tier ? st(l.tier) : ""}` : '<span class="muted small">Not scored</span>'}</div></td>
      <td><span class="clamp small" title="${esc(l.reason)}">${esc(l.reason) || '<span class="muted">—</span>'}</span></td>
      <td>${msg[l.id] ? `<div class="msg-cell">${st(msg[l.id].status)}<span class="clamp small" title="${esc(msg[l.id].body)}">${esc(msg[l.id].body)}</span></div>` : '<span class="muted small">—</span>'}</td>
      <td><div class="stage-cell">${founderView() ? st(l.stage) : `<label class="sr-only" for="stage-${esc(l.id)}">Stage</label><select class="input" id="stage-${esc(l.id)}" onchange="A.stage('${esc(l.id)}', this.value)">${S.meta.funnel.map((s) => `<option value="${s}" ${s === l.stage ? "selected" : ""}>${esc(LABEL[s] || s[0].toUpperCase() + s.slice(1).replace(/_/g, " "))}</option>`).join("")}</select>`}
        ${["contacted", "meeting_proposed"].includes(l.stage) ? `<button class="btn sm" onclick="A.reply('${esc(l.id)}')">${I("reply")} Simulate reply</button>` : ""}</div></td></tr>`).join("")
      || `<tr><td colspan="5">${emptyState("target", "No leads yet", "Import a CSV below. Apollo and Sales Navigator exports work the same way.")}</td></tr>`}</tbody></table></div></section>
    <form class="panel" onsubmit="A.importLeads(event)"><div class="panel-head"><div><h2>Import leads</h2><p>CSV with a header row: name, title, company, industry, channel (linkedin or x), handle, notes</p></div></div>
      <div class="panel-body"><label class="sr-only" for="csv">CSV</label><textarea id="csv" name="csv" rows="5" required class="mono" placeholder="name,title,company,industry,channel,handle,notes&#10;Dana Whitfield,VP Engineering,Northwind SaaS,SaaS,linkedin,linkedin.com/in/dana,Hiring platform engineers"></textarea>
      <div class="form-actions"><button class="btn primary">${I("upload")} Import</button><span class="muted small">New leads are scored on the next cycle.</span></div></div></form>`;
};

PAGE.quality = async () => {
  const [evRaw, events] = await Promise.all([api("/evals"), api("/events")]);
  const ev = evRaw && evRaw.table ? evRaw : null;  // running/failed evals have no table yet
  const delta = (r) => { const d = r.metric === "violations" ? r.baseline - r.improved : r.improved - r.baseline;
    return `<span class="delta ${d > 0 ? "up" : d < 0 ? "down" : ""}">${d > 0 ? "+" : ""}${+d.toFixed(2)}</span>`; };
  const bar = (v, r) => r.metric === "violations" ? `<span class="num">${v}</span>` : `<span class="mini"><span class="track" style="width:90px"><b style="width:${r.metric.includes("%") ? v : v * 10}%"></b></span><span class="num">${v}</span></span>`;
  const tone = { blocked: "red", reject: "red", approve: "green", edit: "amber", publish: "green", revised: "blue", superseded: "", reply: "amber" };
  return `${head("Quality", "Does the quality gate (guardrails → critic → reviser) actually improve drafts? Measured, not assumed.",
      `<button class="btn primary" onclick="A.runEval()">${I("play")} Run eval</button>`)}
    <section class="panel"><div class="panel-head"><div><h2>Baseline vs. quality gate</h2><p>${ev ? `${ev.n} ${esc(ev.channel)} drafts · ${esc(ago(ev.created))} · the same critic scores both, 1–10` : "Drafts posts from the brief twice, raw and gated, and scores both."}</p></div></div>
      ${ev ? `<div class="table-wrap"><table><thead><tr><th>Metric</th><th>Baseline</th><th>With quality gate</th><th class="r">Change</th></tr></thead><tbody>
        ${ev.table.map((r) => `<tr><td>${esc(r.metric.replace("_", " "))}</td><td>${bar(r.baseline, r)}</td><td>${bar(r.improved, r)}</td><td class="r">${delta(r)}</td></tr>`).join("")}</tbody></table></div>
        <div class="panel-body divided"><details class="inline"><summary>Compare drafts side by side</summary>
          ${ev.rows.map((r) => `<div class="cmp"><div class="col"><h3>Baseline</h3>${esc(r.baseline_body)}</div><div class="col"><h3>After gate · ${r.revisions}× revised${r.blocked ? " · blocked" : ""}</h3>${esc(r.improved_body)}</div></div>`).join("")}</details></div>`
      : evRaw && evRaw.status === "failed" ? emptyState("alert", "The last eval failed", evRaw.error || "Unknown error")
      : evRaw && evRaw.status === "running" ? emptyState("sparkle", "Eval running", "Drafting and scoring posts. Refresh in a minute.")
      : emptyState("shield", "No eval yet", "Run one to see whether the critic and reviser loop improves voice, specificity and compliance for this client.")}</section>
    <section class="panel"><div class="panel-head"><div><h2>Audit log</h2><p>Every block, decision and publish, newest first</p></div></div>
      <div class="table-wrap"><table><thead><tr><th>When</th><th>Event</th><th>Detail</th></tr></thead><tbody>
      ${events.slice(0, 60).map((e) => `<tr><td class="small muted nowrap">${esc(ago(e.created))}</td><td><span class="st ${tone[e.kind] ?? ""}">${esc(e.kind)}</span></td>
        <td><span class="clamp small">${esc(e.detail.violations ? e.detail.violations.join(", ") : e.detail.reason || e.detail.feedback || e.detail.after || e.detail.text || (e.detail.external_id ? `${e.detail.item_kind || ""} → ${e.detail.external_id}` : "") || (e.detail.by ? `by ${e.detail.by}` : ""))}</span></td></tr>`).join("")
        || `<tr><td colspan="3">${emptyState("file", "Nothing logged yet", "Blocks, approvals, edits and publishes appear here.")}</td></tr>`}</tbody></table></div></section>`;
};

// ---- live updates + keyboard -------------------------------------------------------------------
function watchRuns(on) {
  if (on && !S.poll) S.poll = setInterval(() => {
    if (["runs", "approvals", "brand"].includes(S.page) && !document.querySelector("textarea:focus, input:focus, select:focus") && !S.editing) render();
  }, 3000);
  if (!on && S.poll) { clearInterval(S.poll); S.poll = null; }
}

const queueIds = () => [...document.querySelectorAll(".qitem")].map((b) => b.dataset.id);
const nextAfter = (id) => { const ids = queueIds(), i = ids.indexOf(id); return ids[i + 1] || ids[i - 1] || ""; };

document.addEventListener("keydown", (e) => {
  if (!S.auth || S.page !== "approvals" || S.editing || e.metaKey || e.ctrlKey || e.altKey) return;
  if (/^(INPUT|TEXTAREA|SELECT|SUMMARY)$/.test(document.activeElement.tagName)) return;
  const ids = queueIds(), i = ids.indexOf(S.sel), k = e.key.toLowerCase();
  if ((k === "j" || k === "arrowdown") && i < ids.length - 1) { e.preventDefault(); A.select(ids[i + 1]); }
  else if ((k === "k" || k === "arrowup") && i > 0) { e.preventDefault(); A.select(ids[i - 1]); }
  else if (k === "a" && S.sel) A.decide(S.sel, "approve");
  else if (k === "r" && S.sel) A.decide(S.sel, "reject");
  else if (k === "e" && S.sel) { e.preventDefault(); A.edit(S.sel); }
});

// ---- actions -----------------------------------------------------------------------------------
const A = {
  go, logout,
  reload: () => render({ skeleton: true }),
  async login(e) { const { key } = formData(e); return A.signIn(key.trim()); },
  demoLogin(i) { const a = S.demo[i]; return A.signIn(a.key, a.role); },
  async signIn(key, role) {
    // one field for everyone: a founder key opens the founder portal, the admin key opens the agency console
    for (const r of role ? [role] : ["founder", "agency"]) {
      S.auth = { role: r, key };
      try {
        await (r === "agency" ? api("/admin/tenants") : api("/me"));
        localStorage.setItem("gos_auth", JSON.stringify(S.auth)); S.page = ""; S.tenantId = r === "agency" ? S.tenantId : "";
        return render({ skeleton: true });
      } catch (err) { if (/backend/.test(err.message)) { S.auth = null; return toast(err.message, true); } }
    }
    S.auth = null; toast("That key didn't work. Check it and try again.", true);
  },
  pickTenant(id, page) { S.flash = ""; S.tenantId = id; S.runId = ""; S.sel = ""; S.asFounder = false; localStorage.setItem("gos_tenant", id); go(page || (id ? "approvals" : "clients")); },
  toggleFounder(on) { S.asFounder = on; go(on ? "approvals" : "setup"); },
  toggleNew(open) { S.showNew = open === true ? true : !S.showNew; render(); },
  pickRun(id) { S.runId = id; render(); },
  qtab(k) { S.qtab = k; S.sel = ""; render(); },
  select(id) { S.sel = id; S.editing = ""; render(); },
  decide(id, action) {
    const next = nextAfter(id);
    return act(async () => { await api(`/items/${id}/decision`, { method: "POST", body: { action } }); S.sel = next; },
      action === "approve" ? "Approved. It's on the calendar." : "Rejected. We'll learn from it.");
  },
  edit(id) { S.sel = id; S.editing = id; render(); },
  cancelEdit() { S.editing = ""; render(); },
  saveEdit(id) {
    const body = document.getElementById("edit-body").value, next = nextAfter(id);
    return act(async () => { await api(`/items/${id}/decision`, { method: "POST", body: { action: "edit", body } }); S.editing = ""; S.sel = next; }, "Saved and approved");
  },
  approveAll: () => act(async () => { const r = await api("/items/approve-all", { method: "POST" }); toast(`Approved ${r.approved} drafts`); }),
  revise: (e, id) => { const f = formData(e); return act(() => api(`/runs/${id}/revise`, { method: "POST", body: f }), "Sent. Revised drafts are on the way."); },
  confirmBrief: () => act(() => api("/brief/confirm", { method: "POST" }), "Confirmed. Autopilot can take it from here."),
  onboard(e) {
    const f = formData(e);
    f.posts = String(f.posts || "").split(/\n-{3,}\n/).map((p) => p.trim()).filter(Boolean);
    toast("Researching your profile…");
    return act(() => api("/onboarding", { method: "POST", body: f }), "Your brief is ready. Take a look.");
  },
  async readLink() {
    const url = document.getElementById("profile_url").value.trim(), btn = document.getElementById("read-btn"), box = document.getElementById("link-status");
    if (!/^https?:\/\//.test(url)) return toast("Paste a full link starting with https://", true);
    btn.disabled = true; btn.innerHTML = `${I("sparkle")} Reading…`;
    box.innerHTML = `<div class="readout">${I("sparkle")}<span>Reading the public page…</span></div>`;
    try {
      const r = await api("/sources/preview", { method: "POST", body: { url } });
      const f = document.getElementById("onboard"), set = (n, v) => { if (v && f.elements[n]) f.elements[n].value = v; };
      if (!r.blocked) {
        set("name", r.profile.name); set("company", r.profile.company); set("bio", r.profile.bio);
        set("profile_text", r.profile.profile_text); set("posts", r.profile.posts.join(POST_SEP));
        document.getElementById("more").open = true;
      }
      const found = [SOURCE[r.source] || r.source, r.found.posts ? `${r.found.posts} recent posts` : "", r.found.industry, r.found.size].filter(Boolean).join(" · ");
      box.innerHTML = r.blocked ? `<div class="readout warn">${I("alert")}<span>${esc(r.note)}</span></div>`
        : `<div class="readout ok">${I("check")}<span><b>Read ${esc(found)}.</b> Review the fields below, then build the brief.</span></div>`;
    } catch (e) { box.innerHTML = `<div class="readout warn">${I("alert")}<span>${esc(e.message)}</span></div>`; }
    btn.disabled = false; btn.innerHTML = `${I("sparkle")} Read link`;
  },
  priorities: (e) => { const f = formData(e); toast("Re-researching…"); return act(() => api("/brief", { method: "PUT", body: f }), "Brief updated"); },
  denyTerms: (e) => { const f = formData(e); return act(() => api("/policy", { method: "PUT", body: { deny_terms: list(f.terms) } }), "Added. We'll never use those."); },
  createClient(e) {
    const f = formData(e);
    const body = { link: f.link, name: f.name || "", timezone: f.timezone, services: Object.keys(S.meta.services).filter((s) => f["svc_" + s]),
                   channels: Object.keys(S.meta.channels).filter((c) => f["ch_" + c]) };
    if (!body.services.length) return toast("Pick at least one service", true);
    const btn = document.getElementById("create-btn");
    btn.disabled = true; btn.textContent = "Reading link & setting up…";
    return api("/admin/clients", { method: "POST", body }).then((t) => {
      S.tenantId = t.id; localStorage.setItem("gos_tenant", t.id); S.page = "brand"; S.showNew = false; S.animate = true;
      inviteBanner(t.name, t.api_key, `${t.name} is set up.${t.read.blocked ? "" : ` We read ${SOURCE[t.read.source] || t.read.source}${t.read.posts ? ` and ${t.read.posts} real posts` : ""}.`}`,
        `${t.read.blocked ? t.read.note + " Research is running with what we have; you can add text in Setup." : "The Research Agent is building their brief now."} Send the founder this invite. The key is shown only once.`,
        `Hi ${t.name}, your Growth OS portal is ready: ${location.origin}\nSign in with this access key: ${t.api_key}\nIt takes 2 minutes: confirm your brand brief, then approve drafts once a week.`);
      render({ skeleton: true });
    }).catch((err) => { toast(err.message, true); btn.disabled = false; btn.textContent = "Create client";
      if (/name/i.test(err.message)) document.querySelector('#new-client [name="name"]').focus(); });
  },
  dismissFlash() { S.flash = ""; S.invite = ""; render(); },
  resetKey() {
    const name = S.me.name;
    if (!confirm(`Reset ${name}'s access key?\n\nTheir current key stops working immediately, and they'll need the new invite to sign in.`)) return;
    return act(async () => {
      const r = await api(`/admin/tenants/${S.tenantId}/reset-key`, { method: "POST" });
      inviteBanner(name, r.api_key, `New key issued for ${name}.`, "The old key no longer works. Send this new invite. The key is shown only once.",
        `Hi ${name}, here's your new Growth OS access: ${location.origin}\nSign in with this access key: ${r.api_key}\n(Your previous key no longer works.)`);
      S.animate = true; window.scrollTo(0, 0);
    }, "Key reset. The old key is revoked.");
  },
  copyInvite: () => navigator.clipboard.writeText(S.invite || "").then(() => toast("Invite copied. Paste it into an email or DM."), () => toast("Couldn't copy. Select the key and copy it manually.", true)),
  llmProvider(p) { document.getElementById("llm-form").dataset.p = p; },
  async loadORModels() {
    const dl = document.getElementById("or-models");
    if (dl.childElementCount) return;
    const ids = await api("/admin/llm/openrouter-models").catch(() => []);
    dl.innerHTML = ids.map((id) => `<option value="${esc(id)}">`).join("");
  },
  clearKey: () => act(async () => { const s = await api("/admin/llm"); await api("/admin/llm", { method: "PUT", body: { provider: s.provider === "openrouter" ? "ollama" : s.provider, model: s.provider === "openrouter" ? "" : s.model, ollama_url: s.ollama_url, judge_provider: s.judge_provider === "openrouter" ? "" : s.judge_provider, judge_model: s.judge_model, clear_key: true } }); S.meta = null; }, "Saved key removed"),
  async saveLLM(e) {
    const mode = e.submitter ? e.submitter.value : "save";
    const f = formData(e);
    const body = { provider: f.provider, model: (f.provider === "openrouter" ? f.model_openrouter : f.provider === "ollama" ? f.model_ollama : "") || "",
                   ollama_url: f.ollama_url || "http://localhost:11434", openrouter_key: f.openrouter_key || "",
                   judge_provider: f.judge_provider || "", judge_model: f.judge_model || "" };
    const out = document.getElementById("llm-test");
    try {
      await api("/admin/llm", { method: "PUT", body });
      S.meta = null;
      if (mode !== "test") return act(async () => {}, "AI model saved");
      out.innerHTML = `<div class="readout">${I("sparkle")}<span>Testing writer and judge… a local model can take up to a minute.</span></div>`;
      const r = await api("/admin/llm/test", { method: "POST" });
      const line = (role, x) => `<div class="readout ${x.ok ? "ok" : "warn"}">${I(x.ok ? "check" : "alert")}<span><b>${role}:</b> ${x.ok ? `working · ${(x.ms / 1000).toFixed(1)}s · said "${esc(x.sample)}"` : esc(x.error)}</span></div>`;
      out.innerHTML = line("Writer", r.writer) + line("Judge", r.judge);
      if (r.writer.ok && r.judge.ok) { toast("AI model connected"); setTimeout(() => render(), 1200); }
    } catch (err) { toast(err.message, true); }
  },
  saveSettings(e) {
    const f = formData(e);
    const channels = Object.keys(S.meta.channels).filter((c) => f["ch_" + c]);
    const cadence = Object.fromEntries(channels.map((c) => [c, { per_week: +f["pw_" + c], time: f["tm_" + c], days: DAYS.map((_, i) => i).filter((i) => f[`d_${c}_${i}`]) }]));
    const body = { services: Object.keys(S.meta.services).filter((s) => f["svc_" + s]), channels, cadence, timezone: f.timezone,
                   goal: f.goal, min_score: +f.min_score, max_leads: +f.max_leads, autopilot: !!f.autopilot };
    return act(() => api("/settings", { method: "PUT", body }), "Setup saved");
  },
  savePolicy(e) {
    const f = formData(e);
    const body = { deny_terms: list(f.deny_terms), allow_topics: list(f.allow_topics), deny_patterns: lines(f.deny_patterns),
                   rules: { no_promotional: !!f.no_promotional, no_competitor_mentions: !!f.no_competitor_mentions, no_emojis: !!f.no_emojis, max_hashtags: +f.max_hashtags } };
    return act(async () => { const r = await api("/policy", { method: "PUT", body }); toast(`Guardrails saved${r.rechecked_blocked ? ` · ${r.rechecked_blocked} pending drafts now blocked` : ""}`); });
  },
  startRun() {
    const services = Object.keys(S.meta.services).filter((s) => document.getElementById("run_" + s)?.checked);
    if (!services.length) return toast("Pick at least one service", true);
    return act(async () => { const r = await api("/runs", { method: "POST", body: { services } }); S.runId = r.id; }, "Cycle started");
  },
  stage: (id, stage) => act(() => api(`/leads/${id}`, { method: "PATCH", body: { stage } }), "Stage updated"),
  reply(id) {
    const text = prompt("Simulate the lead's reply:", "Thanks for reaching out. This is relevant for us right now, tell me more?");
    if (text) return act(() => api(`/leads/${id}/reply`, { method: "POST", body: { text } }), "Meeting reply drafted. It's in the inbox.");
  },
  importLeads(e) {
    const rows = lines(formData(e).csv);
    const headRow = rows.shift().split(",").map((h) => h.trim().toLowerCase());
    // ponytail: naive CSV (no quoted commas); use a CSV parser if real exports need it
    const leads = rows.map((r) => Object.fromEntries(r.split(",").map((v, i) => [headRow[i], v.trim()]))).map((l) => ({ ...l, channel: l.channel || "linkedin" }));
    return act(() => api("/leads", { method: "POST", body: leads }), `Imported ${leads.length} lead${leads.length === 1 ? "" : "s"}`);
  },
  runEval: () => act(async () => { await api("/evals", { method: "POST" }); toast("Eval started. With a local model it takes a few minutes."); }),
};
window.A = A;
render({ skeleton: true });
