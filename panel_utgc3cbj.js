const ADMIN_SESSION_KEY = "study_cloud_admin_key_session";
let adminKey = sessionStorage.getItem(ADMIN_SESSION_KEY) || "";
let lastGenTag = "codes";
let allUsersCache = [];
let allCodesCache = [];
let allOrdersCache = [];
let orderLimit = 15;
let lastKnownPendingOrders = -1;
let autoPollTimer = null;
function playDingSound() {
try {
const Ctx = window.AudioContext || window.webkitAudioContext;
if (!Ctx) return;
const ctx = new Ctx();
[[880, 0, 0.14], [1174.66, 0.13, 0.22]].forEach(([freq, start, dur]) => {
const osc = ctx.createOscillator();
const gain = ctx.createGain();
osc.type = "sine";
osc.frequency.value = freq;
gain.gain.setValueAtTime(0.18, ctx.currentTime + start);
gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + dur);
osc.connect(gain);
gain.connect(ctx.destination);
osc.start(ctx.currentTime + start);
osc.stop(ctx.currentTime + start + dur);
});
} catch (_) {}
}
function startAdminAutoPoll() {
if (autoPollTimer) return;
autoPollTimer = setInterval(() => {
if (adminKey && document.getElementById("dashArea").style.display !== "none" && !document.hidden) {
loadDashboard();
}
}, 25000);
}
function stopAdminAutoPoll() {
if (autoPollTimer) { clearInterval(autoPollTimer); autoPollTimer = null; }
document.title = "管理员后台 · 卡密与用户管理";
lastKnownPendingOrders = -1;
}
function fmtYuan(cents) {
return (Number(cents || 0) / 100).toFixed(1).replace(/\.0$/, "");
}
function renderOrderStatusPill(st) {
if (st === "pending") return `<span class="pill warn">⏳ 待核验</span>`;
if (st === "approved") return `<span class="pill ok">✅ 已开通</span>`;
if (st === "rejected") return `<span class="pill bad">❌ 已驳回</span>`;
return `<span class="pill muted">已取消</span>`;
}
function getFilteredOrders() {
const st = document.getElementById("fltOrderStatus").value;
const pay = document.getElementById("fltOrderPay").value;
const q = document.getElementById("inpOrderSearch").value.trim().toLowerCase();
return allOrdersCache.filter(o => {
if (st !== "all" && o.status !== st) return false;
if (pay !== "all" && o.pay_method !== pay) return false;
if (q) {
const hay = `${o.order_no || ""} ${o.username || ""} ${o.payer_note || ""} ${o.admin_note || ""}`.toLowerCase();
if (!hay.includes(q)) return false;
}
return true;
});
}
function renderOrdersView() {
const list = getFilteredOrders();
document.getElementById("ordersCountBadge").textContent = `${list.length} / ${allOrdersCache.length} 条`;
const slice = list.slice(0, orderLimit);
const modsHtml = o => `<div class="tags">${(o.modules || []).map(m => `<span class="pill ok">${esc(MOD_SHORT[m] || m)}</span>`).join("")}</div>`;
const payHtml = o => o.pay_method === "alipay"
? `<span class="pill" style="background:#eff6ff;color:#1d4ed8;">💙 支付宝 ¥${fmtYuan(o.amount_cents)}</span>`
: `<span class="pill ok">💚 微信 ¥${fmtYuan(o.amount_cents)}</span>`;
const opsHtml = o => o.status === "pending"
? `<button class="btn btn-sm btn-primary" data-ord-approve="${o.id}" data-ord-user="${esc(o.username)}">✅ 确认收款并解锁</button><button class="btn btn-sm btn-danger" data-ord-reject="${o.id}">驳回</button>`
: `<span style="font-size:11.5px;color:var(--muted);">${o.reviewed_at ? fmtTime(o.reviewed_at) : "-"}</span>`;

document.getElementById("ordersTbody").innerHTML = slice.length ? slice.map(o => `<tr>
<td><span class="code-mono">${esc(o.order_no)}</span></td>
<td><strong>${esc(o.username)}</strong></td>
<td>${modsHtml(o)}</td>
<td>${payHtml(o)}</td>
<td style="max-width:170px;word-break:break-word;">${esc(o.payer_note || "-")}${o.admin_note ? `<div style="font-size:11px;color:var(--bad);">备注:${esc(o.admin_note)}</div>` : ""}</td>
<td>${renderOrderStatusPill(o.status)}<br><span style="font-size:11px;color:var(--muted)">${fmtTime(o.created_at)}</span></td>
<td><div class="row" style="gap:5px;flex-wrap:nowrap;">${opsHtml(o)}</div></td>
</tr>`).join("") : `<tr><td colspan="7" style="text-align:center;color:var(--muted);padding:18px;">暂无符合条件的直购订单</td></tr>`;

document.getElementById("ordersCards").innerHTML = slice.length ? slice.map(o => `<div class="m-item">
<div class="m-top">
<div><span class="code-mono">${esc(o.order_no)}</span> · <strong>${esc(o.username)}</strong></div>
${renderOrderStatusPill(o.status)}
</div>
<div style="margin:6px 0;display:flex;flex-wrap:wrap;gap:6px;align-items:center;">${payHtml(o)}${modsHtml(o)}</div>
<div class="m-meta">下单：${fmtTime(o.created_at)}${o.payer_note ? ` · 付款备注：${esc(o.payer_note)}` : ""}</div>
${o.admin_note ? `<div class="m-meta" style="color:var(--bad);">处理备注：${esc(o.admin_note)}</div>` : ""}
${o.status === "pending" ? `<div class="m-ops">${opsHtml(o)}</div>` : ""}
</div>`).join("") : `<div style="text-align:center;color:var(--muted);padding:18px;font-size:13px;">暂无符合条件的直购订单</div>`;

const pager = document.getElementById("ordersPager");
if (list.length > 15) {
const more = list.length > orderLimit;
pager.innerHTML = `<span>已显示 ${slice.length} / ${list.length} 条</span><div class="row">
${more ? `<button class="btn btn-sm" id="btnMoreOrders">展开更多 (+15)</button><button class="btn btn-sm" id="btnAllOrders">显示全部</button>` : `<button class="btn btn-sm" id="btnCollapseOrders">收起为 15 条</button>`}
</div>`;
const bm = document.getElementById("btnMoreOrders"); if (bm) bm.onclick = () => { orderLimit += 15; renderOrdersView(); };
const ba = document.getElementById("btnAllOrders"); if (ba) ba.onclick = () => { orderLimit = list.length; renderOrdersView(); };
const bc = document.getElementById("btnCollapseOrders"); if (bc) bc.onclick = () => { orderLimit = 15; renderOrdersView(); };
} else {
pager.innerHTML = list.length ? `<span>共 ${list.length} 笔订单</span>` : "";
}

document.querySelectorAll("#secOrders [data-ord-approve]").forEach(b => {
b.onclick = async () => {
if (!confirm(`确认已收到账号「${b.dataset.ordUser}」的转账，并立即为其永久解锁所购模块吗？`)) return;
b.disabled = true;
const res = await rpc("ops_qx9ypc_review_order", { p_admin_key: adminKey, p_order_id: b.dataset.ordApprove, p_action: "approve", p_admin_note: "" });
if (!res.ok) { alert(res.error || "操作失败"); b.disabled = false; return; }
showToast(`✅ 已为 ${b.dataset.ordUser} 解锁模块！`);
loadDashboard();
};
});
document.querySelectorAll("#secOrders [data-ord-reject]").forEach(b => {
b.onclick = async () => {
const reason = prompt("请输入驳回原因（留空则使用默认提示）：", "未核实到对应收款，请核对后联系管理员 QQ：3832914022");
if (reason === null) return;
b.disabled = true;
const res = await rpc("ops_qx9ypc_review_order", { p_admin_key: adminKey, p_order_id: b.dataset.ordReject, p_action: "reject", p_admin_note: reason });
if (!res.ok) { alert(res.error || "操作失败"); b.disabled = false; return; }
showToast("已驳回该订单");
loadDashboard();
};
});
}

let allFeedbackCache = [];
let catalogCache = [];
let codeLimit = 15;
let userLimit = 15;
let fbLimit = 15;
const FB_CAT_LABEL = { subject: "📚 申请加科", bug: "🐛 题目/Bug", idea: "✨ 功能建议" };
let searchTimer = null;
const MOD_LABEL = {
history: "📚 近代史单选",
essay: "🧠 历史导图",
econ: "📈 微观章节",
econ_exam: "📄 微观真题",
daofa: "⚖️ 道法客观",
daofa_essay: "🗺️ 道法导图",
yuwen_essay: "📖 大学语文",
python_essay: "🐍 Python基础",
xigai_essay: "🏛️ 大二习概",
bundle: "🎁 多科组合"
};
const MOD_SHORT = {
history: "近代史单选",
essay: "历史导图",
econ: "微观章节",
econ_exam: "微观真题",
daofa: "道法客观",
daofa_essay: "道法导图",
yuwen_essay: "大学语文",
python_essay: "Python基础",
xigai_essay: "大二习概"
};
const PREFIX_MAP = { history: "HS", essay: "HM", econ: "EC", econ_exam: "EE", daofa: "DF", daofa_essay: "DM", yuwen_essay: "YW", python_essay: "PY", xigai_essay: "XG" };
function esc(s) {
return String(s == null ? "" : s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
}
function fmtTime(t) {
if (!t) return "-";
const d = new Date(t);
if (isNaN(d)) return t;
const p = n => String(n).padStart(2, "0");
return `${d.getMonth()+1}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}
let toastTimer = null;
function showToast(txt) {
const el = document.getElementById("toast");
el.textContent = txt;
el.classList.add("show");
clearTimeout(toastTimer);
toastTimer = setTimeout(() => el.classList.remove("show"), 1800);
}
async function copyText(text, btnEl) {
let ok = false;
try {
if (navigator.clipboard && window.isSecureContext) {
await navigator.clipboard.writeText(text);
ok = true;
}
} catch (_) {}
if (!ok) {
const ta = document.createElement("textarea");
ta.value = text;
ta.style.cssText = "position:fixed;left:-9999px;top:0";
document.body.appendChild(ta);
ta.select();
try { ok = document.execCommand("copy"); } catch (_) {}
document.body.removeChild(ta);
}
showToast(ok ? `已复制：${text.length > 24 ? text.slice(0, 24) + "..." : text}` : "复制失败，请手动复制");
if (ok && btnEl) {
const old = btnEl.textContent;
btnEl.textContent = "✓ 已复制";
btnEl.classList.add("btn-ok");
setTimeout(() => { btnEl.textContent = old; btnEl.classList.remove("btn-ok"); }, 1200);
}
}
function jumpToSection(secId, hint) {
const el = document.getElementById(secId);
if (!el) return;
el.scrollIntoView({ behavior: "smooth", block: "start" });
el.classList.remove("flash");
void el.offsetWidth;
el.classList.add("flash");
setTimeout(() => el.classList.remove("flash"), 1400);
if (hint) showToast(hint);
}
async function rpc(fn, params) {
const cfg = window.APP_CONFIG || {};
if (!cfg.SUPABASE_URL) return { ok: false, error: "缺少 config.js 配置" };
const res = await fetch(`${cfg.SUPABASE_URL.replace(/\/$/, "")}/rest/v1/rpc/${fn}`, {
method: "POST",
headers: {
"Content-Type": "application/json",
"apikey": cfg.SUPABASE_ANON_KEY,
"Authorization": `Bearer ${cfg.SUPABASE_ANON_KEY}`
},
body: JSON.stringify(params || {})
});
const data = await res.json().catch(() => ({}));
if (!res.ok) return { ok: false, error: data.message || `HTTP ${res.status}` };
return data;
}
function getSelectedModules() {
return Array.from(document.querySelectorAll('#modPicker input[type="checkbox"]:checked')).map(i => i.value);
}
function syncModPickerUI() {
document.querySelectorAll("#modPicker .mod-chip").forEach(lbl => {
const cb = lbl.querySelector("input");
lbl.classList.toggle("on", cb.checked);
});
const mods = getSelectedModules();
const prev = document.getElementById("genModePreview");
if (!mods.length) {
prev.textContent = "请至少勾选 1 个模块";
prev.className = "mode-preview";
} else if (mods.length === 1) {
prev.textContent = `单科卡密 · 前缀 ${PREFIX_MAP[mods[0]]}-`;
prev.className = "mode-preview";
} else {
prev.textContent = `多科组合 (${mods.length} 项) · 前缀 MX-`;
prev.className = "mode-preview mx";
}
}
function applyDynamicAdminCatalog(cat) {
if (!Array.isArray(cat) || !cat.length) return;
catalogCache = cat;
cat.forEach(m => {
MOD_LABEL[m.module_key] = m.module_label || m.module_short;
MOD_SHORT[m.module_key] = m.module_short || m.module_key;
PREFIX_MAP[m.module_key] = m.code_prefix || "MX";
});
const prevChecked = new Set(getSelectedModules());
const picker = document.getElementById("modPicker");
if (picker) {
picker.innerHTML = cat.map((m, i) => {
const chk = prevChecked.size ? prevChecked.has(m.module_key) : (i === 0);
return `<label class="mod-chip ${chk ? "on" : ""}"><input type="checkbox" value="${esc(m.module_key)}" ${chk ? "checked" : ""} /><span class="ck">✓</span>${esc(m.module_label)}</label>`;
}).join("");
picker.querySelectorAll('input[type="checkbox"]').forEach(cb => cb.addEventListener("change", syncModPickerUI));
}
const fltM = document.getElementById("fltModule");
if (fltM) {
const cur = fltM.value || "all";
fltM.innerHTML = `<option value="all">全部模块</option><option value="bundle">🎁 多科组合卡 (MX)</option>` + cat.map(m => `<option value="${esc(m.module_key)}">${esc(m.module_label)} (${esc(m.code_prefix)})</option>`).join("");
fltM.value = cur;
}
const fltUM = document.getElementById("fltUserModule");
if (fltUM) {
const curU = fltUM.value || "all";
fltUM.innerHTML = `<option value="all">全部已解锁模块</option>` + cat.map(m => `<option value="${esc(m.module_key)}">已解锁 · ${esc(m.module_short)}</option>`).join("") + `<option value="all_mods">🌟 全部模块已解锁 (${cat.length})</option>`;
fltUM.value = curU;
}
syncModPickerUI();
}
document.querySelectorAll('#modPicker input[type="checkbox"]').forEach(cb => cb.addEventListener("change", syncModPickerUI));
document.querySelectorAll("[data-preset]").forEach(btn => {
btn.addEventListener("click", () => {
const p = btn.dataset.preset;
const mods = catalogCache.length ? catalogCache : Object.keys(PREFIX_MAP).map(k => ({ module_key: k, grade: k === "xigai_essay" ? "sophomore" : "freshman" }));
const set = p === "all" ? mods.map(m => m.module_key)
: (p === "freshman" || p === "sophomore" || p === "junior") ? mods.filter(m => m.grade === p).map(m => m.module_key)
: [];
document.querySelectorAll('#modPicker input[type="checkbox"]').forEach(cb => { cb.checked = set.includes(cb.value); });
syncModPickerUI();
});
});
function renderCodeModules(c) {
const mods = Array.isArray(c.modules) && c.modules.length ? c.modules : [c.module];
if (mods.length > 1) {
return `<div class="tags"><span class="pill mx">组合 ${mods.length} 科</span>${mods.map(m => `<span class="pill muted">${esc(MOD_SHORT[m] || m)}</span>`).join("")}</div>`;
}
return `<span class="pill muted">${esc(MOD_LABEL[mods[0]] || mods[0])}</span>`;
}
function renderStatusPill(status) {
if (status === "unused") return `<span class="pill ok">未使用</span>`;
if (status === "used") return `<span class="pill muted">已用失效</span>`;
return `<span class="pill bad">已作废</span>`;
}
function renderCodesView() {
const list = allCodesCache;
document.getElementById("codesCountBadge").textContent = `${list.length} 条`;
const slice = list.slice(0, codeLimit);
document.getElementById("codesTbody").innerHTML = slice.length ? slice.map(c => {
const revBtn = c.status === "unused"
? `<button class="btn btn-sm btn-danger" data-revoke="${esc(c.code)}">作废</button>` : "";
return `<tr>
<td><span class="code-mono">${esc(c.code)}</span></td>
<td>${renderCodeModules(c)}</td>
<td>${renderStatusPill(c.status)}</td>
<td>${c.used_by_username ? `<strong>${esc(c.used_by_username)}</strong><br><span style="font-size:11px;color:var(--muted)">${fmtTime(c.used_at)}</span>` : "-"}</td>
<td style="max-width:160px;word-break:break-word;">${esc(c.note || "-")}</td>
<td style="font-size:11.5px;color:var(--muted);white-space:nowrap;">${fmtTime(c.created_at)}</td>
<td><div class="row" style="gap:5px;flex-wrap:nowrap;">
<button class="btn btn-sm" data-copy="${esc(c.code)}">复制</button>${revBtn}
</div></td>
</tr>`;
}).join("") : `<tr><td colspan="7" style="text-align:center;color:var(--muted);padding:18px;">暂无符合条件的卡密</td></tr>`;
document.getElementById("codesCards").innerHTML = slice.length ? slice.map(c => {
const revBtn = c.status === "unused"
? `<button class="btn btn-sm btn-danger" data-revoke="${esc(c.code)}">作废</button>` : "";
return `<div class="m-item">
<div class="m-top">
<span class="code-mono">${esc(c.code)}</span>
${renderStatusPill(c.status)}
</div>
<div style="margin:6px 0;">${renderCodeModules(c)}</div>
<div class="m-meta">创建：${fmtTime(c.created_at)}${c.note ? ` · 备注：${esc(c.note)}` : ""}</div>
${c.used_by_username ? `<div class="m-meta">核销：<strong>${esc(c.used_by_username)}</strong>（${fmtTime(c.used_at)}）</div>` : ""}
<div class="m-ops">
<button class="btn btn-sm" data-copy="${esc(c.code)}">📋 复制兑换码</button>
${revBtn}
</div>
</div>`;
}).join("") : `<div style="text-align:center;color:var(--muted);padding:18px;font-size:13px;">暂无符合条件的卡密</div>`;
const pager = document.getElementById("codesPager");
if (list.length > 15) {
const more = list.length > codeLimit;
pager.innerHTML = `<span>已显示 ${slice.length} / ${list.length} 条</span><div class="row">
${more ? `<button class="btn btn-sm" id="btnMoreCodes">展开更多 (+15)</button><button class="btn btn-sm" id="btnAllCodes">显示全部</button>` : `<button class="btn btn-sm" id="btnCollapseCodes">收起为 15 条</button>`}
</div>`;
const bm = document.getElementById("btnMoreCodes");
if (bm) bm.onclick = () => { codeLimit += 15; renderCodesView(); };
const ba = document.getElementById("btnAllCodes");
if (ba) ba.onclick = () => { codeLimit = list.length; renderCodesView(); };
const bc = document.getElementById("btnCollapseCodes");
if (bc) bc.onclick = () => { codeLimit = 15; renderCodesView(); };
} else {
pager.innerHTML = list.length ? `<span>共 ${list.length} 条记录</span>` : "";
}
document.querySelectorAll("#secCodes [data-copy]").forEach(b => {
b.onclick = () => copyText(b.dataset.copy, b);
});
document.querySelectorAll("#secCodes [data-revoke]").forEach(b => {
b.onclick = async () => {
if (!confirm(`确定作废卡密 ${b.dataset.revoke} 吗？`)) return;
const res = await rpc("ops_qx9ypc_revoke_code", { p_admin_key: adminKey, p_code: b.dataset.revoke });
if (!res.ok) alert(res.error || "操作失败");
else { showToast("已作废卡密"); loadDashboard(); }
};
});
}
function getUserUnlockedList(u) {
if (Array.isArray(u.unlocked_modules)) return u.unlocked_modules;
return Object.keys(MOD_SHORT).filter(k => u["unlock_" + k]);
}
function getFilteredUsers() {
const st = document.getElementById("fltUserStatus").value;
const mod = document.getElementById("fltUserModule").value;
const q = document.getElementById("inpUserSearch").value.trim().toLowerCase();
const totalMods = catalogCache.length || Object.keys(MOD_SHORT).length;
return allUsersCache.filter(u => {
const uMods = getUserUnlockedList(u);
const isPaid = uMods.length > 0;
const isAll = uMods.length >= totalMods && totalMods > 0;
if (st === "paid" && (u.banned || !isPaid)) return false;
if (st === "trial" && (u.banned || isPaid)) return false;
if (st === "normal" && u.banned) return false;
if (st === "banned" && !u.banned) return false;
if (st === "full_dev" && (u.device_count || 0) < 2) return false;
if (mod === "all_mods" || mod === "all9") { if (!isAll) return false; }
else if (mod !== "all" && !uMods.includes(mod)) return false;
if (q && !String(u.username || "").toLowerCase().includes(q)) return false;
return true;
});
}
function renderUsersView() {
const list = getFilteredUsers();
document.getElementById("usersCountBadge").textContent = `${list.length} / ${allUsersCache.length} 人`;
const slice = list.slice(0, userLimit);
const buildTags = u => {
const uMods = getUserUnlockedList(u);
return uMods.length ? `<div class="tags">${uMods.map(m => `<span class="pill ok">${esc(MOD_SHORT[m] || m)}</span>`).join("")}</div>` : `<span class="pill muted">试刷用户</span>`;
};
document.getElementById("usersTbody").innerHTML = slice.length ? slice.map(u => `<tr>
<td><strong>${esc(u.username)}</strong></td>
<td>${buildTags(u)}</td>
<td><span class="pill ${u.device_count >= 2 ? "warn" : "muted"}">${u.device_count} / 2</span></td>
<td>${u.banned ? '<span class="pill bad">已封禁</span>' : '<span class="pill ok">正常</span>'}</td>
<td style="font-size:11.5px;color:var(--muted);white-space:nowrap;">${fmtTime(u.created_at)}</td>
<td><div class="row" style="gap:5px;flex-wrap:nowrap;">
<button class="btn btn-sm" data-reset-dev="${u.id}">重置设备</button>
<button class="btn btn-sm btn-danger" data-ban="${u.id}" data-to="${!u.banned}">${u.banned ? "解封" : "封禁"}</button>
</div></td>
</tr>`).join("") : `<tr><td colspan="6" style="text-align:center;color:var(--muted);padding:18px;">暂无符合条件的用户</td></tr>`;
document.getElementById("usersCards").innerHTML = slice.length ? slice.map(u => `<div class="m-item">
<div class="m-top">
<strong style="font-size:14px;word-break:break-all;">${esc(u.username)}</strong>
<div class="row" style="gap:4px;">
<span class="pill ${u.device_count >= 2 ? "warn" : "muted"}">${u.device_count}/2 台</span>
${u.banned ? '<span class="pill bad">已封禁</span>' : '<span class="pill ok">正常</span>'}
</div>
</div>
<div style="margin:6px 0;">${buildTags(u)}</div>
<div class="m-meta">注册时间：${fmtTime(u.created_at)}</div>
<div class="m-ops">
<button class="btn btn-sm" data-reset-dev="${u.id}">📱 重置设备</button>
<button class="btn btn-sm btn-danger" data-ban="${u.id}" data-to="${!u.banned}">${u.banned ? "解除封禁" : "封禁账号"}</button>
</div>
</div>`).join("") : `<div style="text-align:center;color:var(--muted);padding:18px;font-size:13px;">暂无符合条件的用户</div>`;
const pager = document.getElementById("usersPager");
if (list.length > 15) {
const more = list.length > userLimit;
pager.innerHTML = `<span>已显示 ${slice.length} / ${list.length} 人</span><div class="row">
${more ? `<button class="btn btn-sm" id="btnMoreUsers">展开更多 (+15)</button><button class="btn btn-sm" id="btnAllUsers">显示全部</button>` : `<button class="btn btn-sm" id="btnCollapseUsers">收起为 15 人</button>`}
</div>`;
const bm = document.getElementById("btnMoreUsers");
if (bm) bm.onclick = () => { userLimit += 15; renderUsersView(); };
const ba = document.getElementById("btnAllUsers");
if (ba) ba.onclick = () => { userLimit = list.length; renderUsersView(); };
const bc = document.getElementById("btnCollapseUsers");
if (bc) bc.onclick = () => { userLimit = 15; renderUsersView(); };
} else {
pager.innerHTML = list.length ? `<span>共 ${list.length} 位用户</span>` : "";
}
document.querySelectorAll("#secUsers [data-reset-dev]").forEach(b => {
b.onclick = async () => {
if (!confirm("确定清空该用户的全部绑定设备并重置冷却时间吗？")) return;
const res = await rpc("ops_qx9ypc_reset_devices", { p_admin_key: adminKey, p_user_id: b.dataset.resetDev });
if (!res.ok) alert(res.error || "失败");
else { showToast("已重置设备绑定"); loadDashboard(); }
};
});
document.querySelectorAll("#secUsers [data-ban]").forEach(b => {
b.onclick = async () => {
const toBan = b.dataset.to === "true";
if (!confirm(toBan ? "确定封禁该账号并踢下线？" : "确定解封该账号？")) return;
const res = await rpc("ops_qx9ypc_toggle_ban", { p_admin_key: adminKey, p_user_id: b.dataset.ban, p_banned: toBan });
if (!res.ok) alert(res.error || "失败");
else { showToast(toBan ? "已封禁账号" : "已解封账号"); loadDashboard(); }
};
});
}
async function loadDashboard() {
const r = await rpc("ops_qx9ypc_dashboard", {
p_admin_key: adminKey,
p_module_filter: document.getElementById("fltModule").value,
p_status_filter: document.getElementById("fltStatus").value,
p_search: document.getElementById("inpSearch").value.trim()
});
if (!r.ok) {
document.getElementById("loginCard").style.display = "block";
document.getElementById("dashArea").style.display = "none";
document.getElementById("btnAdminLogout").style.display = "none";
document.getElementById("btnTopRefresh").style.display = "none";
document.getElementById("loginMsg").textContent = "❌ " + (r.error || "验证失败");
document.getElementById("loginMsg").style.color = "var(--bad)";
return false;
}
sessionStorage.setItem(ADMIN_SESSION_KEY, adminKey);
document.getElementById("loginCard").style.display = "none";
document.getElementById("dashArea").style.display = "block";
document.getElementById("btnAdminLogout").style.display = "inline-flex";
document.getElementById("btnTopRefresh").style.display = "inline-flex";
if (Array.isArray(r.catalog) && r.catalog.length) applyDynamicAdminCatalog(r.catalog);
const st = r.stats || {};
const pCnt = st.orders_pending || 0;
if (lastKnownPendingOrders >= 0 && pCnt > lastKnownPendingOrders) {
playDingSound();
showToast(`🔔 收到 ${pCnt - lastKnownPendingOrders} 笔新直购订单待核验！`);
}
lastKnownPendingOrders = pCnt;
document.title = pCnt > 0 ? `【🔔 ${pCnt} 笔待核验】管理员后台` : "管理员后台 · 卡密与用户管理";
startAdminAutoPoll();
const navBadge = document.getElementById("navPendingBadge");
if (navBadge) { navBadge.textContent = String(pCnt); navBadge.style.display = pCnt > 0 ? "inline-block" : "none"; }
document.getElementById("orderStatsGrid").innerHTML = [
{ k: "pending", cls: pCnt > 0 ? "st-bad" : "", num: pCnt, lbl: "待核验直购订单" },
{ k: "approved", cls: "st-ok", num: st.orders_approved || 0, lbl: "已开通直购订单" },
{ k: "all", cls: "st-mx", num: "¥" + fmtYuan(st.orders_revenue_cents || 0), lbl: "站内直购总收款" }
].map(x => `<button type="button" class="stat ${x.cls}" data-jump-order="${x.k}" data-lbl="${x.lbl}">
<span class="arrow">↗</span><div class="num">${x.num}</div><div class="lbl">${x.lbl}</div>
</button>`).join("");
document.querySelectorAll("[data-jump-order]").forEach(b => {
b.onclick = () => {
document.getElementById("fltOrderStatus").value = b.dataset.jumpOrder;
document.getElementById("fltOrderPay").value = "all";
document.getElementById("inpOrderSearch").value = "";
orderLimit = 15;
renderOrdersView();
jumpToSection("secOrders", `已跳转：${b.dataset.lbl}`);
};
});
document.getElementById("userStatsGrid").innerHTML = [
{ k: "all", cls: "", num: st.total_users || 0, lbl: "总注册用户" },
{ k: "paid", cls: "st-ok", num: st.users_paid || 0, lbl: "已付费用户" },
{ k: "trial", cls: "", num: st.users_trial || 0, lbl: "仅试刷用户" },
{ k: "banned", cls: "st-bad", num: st.users_banned || 0, lbl: "已封禁用户" }
].map(x => `<button type="button" class="stat ${x.cls}" data-jump-user="${x.k}" data-lbl="${x.lbl}">
<span class="arrow">↗</span><div class="num">${x.num}</div><div class="lbl">${x.lbl}</div>
</button>`).join("") + `<button type="button" class="stat ${(st.feedback_pending || 0) > 0 ? "st-warn" : ""}" id="btnJumpFbStat"><span class="arrow">↗</span><div class="num">${st.feedback_pending || 0}</div><div class="lbl">待处理反馈 (${st.feedback_total || 0})</div></button>`;
const ms = st.module_stats || {};
const statCards = (catalogCache.length ? catalogCache : Object.keys(MOD_SHORT).map(k => ({ module_key: k, module_short: MOD_SHORT[k], code_prefix: PREFIX_MAP[k] }))).map(m => {
const s = ms[m.module_key] || {};
return { k: m.module_key, cls: "", u: Number(s.used || 0), un: Number(s.unused || 0), lbl: `${m.module_short} (${m.code_prefix})` };
});
const mxS = ms.bundle || {};
statCards.push({ k: "bundle", cls: "st-mx", u: Number(mxS.used || 0), un: Number(mxS.unused || 0), lbl: "多科组合卡 (MX)" });
document.getElementById("codeStatsGrid").innerHTML = statCards.map(x => `<button type="button" class="stat ${x.cls}" data-jump-code="${esc(x.k)}" data-lbl="${esc(x.lbl)}">
<span class="arrow">↗</span><div class="num">${x.u} / ${x.u + x.un}</div><div class="lbl">${esc(x.lbl)}</div>
</button>`).join("");
document.querySelectorAll("[data-jump-user]").forEach(b => {
b.onclick = () => {
document.getElementById("fltUserStatus").value = b.dataset.jumpUser;
document.getElementById("fltUserModule").value = "all";
document.getElementById("inpUserSearch").value = "";
userLimit = 15;
renderUsersView();
jumpToSection("secUsers", `已跳转：${b.dataset.lbl}`);
};
});
const btnJumpFb = document.getElementById("btnJumpFbStat");
if (btnJumpFb) btnJumpFb.onclick = () => {
document.getElementById("fltFbCat").value = "all";
document.getElementById("fltFbStatus").value = (st.feedback_pending || 0) > 0 ? "pending" : "all";
document.getElementById("inpFbSearch").value = "";
fbLimit = 15;
renderFeedbackView();
jumpToSection("secFeedback", "已跳转：用户反馈与加课需求");
};
document.querySelectorAll("[data-jump-code]").forEach(b => {
b.onclick = async () => {
document.getElementById("fltModule").value = b.dataset.jumpCode;
document.getElementById("fltStatus").value = "all";
document.getElementById("inpSearch").value = "";
codeLimit = 15;
await loadDashboard();
jumpToSection("secCodes", `已跳转：${b.dataset.lbl}`);
};
});
const loaded = (st.banks_loaded || []).map(m => MOD_LABEL[m] || m).join("、") || "⚠️ 尚未导入题库";
document.getElementById("bankStatusNote").textContent = "已入库题库：" + loaded;
allCodesCache = r.codes || [];
allUsersCache = r.users || [];
allFeedbackCache = r.feedback || [];
allOrdersCache = r.orders || [];
renderOrdersView();
renderCodesView();
renderUsersView();
renderFeedbackView();
return true;
}
document.getElementById("btnAdminLogin").onclick = () => {
adminKey = document.getElementById("inpAdminKey").value.trim();
if (adminKey) loadDashboard();
};
document.getElementById("inpAdminKey").addEventListener("keydown", e => {
if (e.key === "Enter") document.getElementById("btnAdminLogin").click();
});
document.getElementById("btnTopRefresh").onclick = async () => {
await loadDashboard();
showToast("数据已刷新");
};
document.getElementById("btnAdminLogout").onclick = () => {
stopAdminAutoPoll();
adminKey = "";
sessionStorage.removeItem(ADMIN_SESSION_KEY);
document.getElementById("loginCard").style.display = "block";
document.getElementById("dashArea").style.display = "none";
document.getElementById("btnAdminLogout").style.display = "none";
document.getElementById("btnTopRefresh").style.display = "none";
};
document.getElementById("btnGenCodes").onclick = async () => {
const mods = getSelectedModules();
const msg = document.getElementById("genMsg");
if (!mods.length) {
msg.textContent = "❌ 请至少勾选 1 个要解锁的模块";
msg.style.color = "var(--bad)";
return;
}
const cnt = parseInt(document.getElementById("inpCount").value, 10) || 10;
const note = document.getElementById("inpNote").value.trim();
msg.textContent = "生成中...";
msg.style.color = "var(--muted)";
const r = await rpc("ops_qx9ypc_generate_codes", {
p_admin_key: adminKey,
p_module: mods.length === 1 ? mods[0] : "bundle",
p_count: cnt,
p_note: note,
p_modules: mods
});
if (!r.ok) {
msg.textContent = "❌ " + (r.error || "生成失败");
msg.style.color = "var(--bad)";
return;
}
const names = mods.map(m => MOD_SHORT[m] || m).join(" + ");
lastGenTag = mods.length === 1 ? mods[0] : `组合_${mods.length}科`;
msg.textContent = `✅ 已生成 ${r.count} 个【${names}】一次性兑换码！`;
msg.style.color = "var(--ok)";
document.getElementById("txtGenCodes").value = (r.codes || []).join("\n");
document.getElementById("genResultWrap").style.display = "block";
codeLimit = 15;
loadDashboard();
};
document.getElementById("btnCopyCodes").onclick = e => copyText(document.getElementById("txtGenCodes").value, e.currentTarget);
document.getElementById("btnDownloadTxt").onclick = () => {
const blob = new Blob([document.getElementById("txtGenCodes").value], { type: "text/plain;charset=utf-8" });
const a = document.createElement("a");
a.href = URL.createObjectURL(blob);
a.download = `卡密_${lastGenTag}_${new Date().toISOString().slice(0,10)}.txt`;
a.click();
};
document.getElementById("fltModule").onchange = () => { codeLimit = 15; loadDashboard(); };
document.getElementById("fltStatus").onchange = () => { codeLimit = 15; loadDashboard(); };
document.getElementById("inpSearch").oninput = () => {
clearTimeout(searchTimer);
searchTimer = setTimeout(() => { codeLimit = 15; loadDashboard(); }, 280);
};
document.getElementById("fltUserStatus").onchange = () => { userLimit = 15; renderUsersView(); };
document.getElementById("fltUserModule").onchange = () => { userLimit = 15; renderUsersView(); };
function getFilteredFeedback() {
const cat = document.getElementById("fltFbCat").value;
const st = document.getElementById("fltFbStatus").value;
const q = document.getElementById("inpFbSearch").value.trim().toLowerCase();
return allFeedbackCache.filter(f => {
if (cat !== "all" && f.category !== cat) return false;
if (st !== "all" && f.status !== st) return false;
if (q && !(`${f.content || ""} ${f.username || ""} ${f.contact || ""} ${f.grade || ""}`).toLowerCase().includes(q)) return false;
return true;
});
}
function renderFeedbackView() {
const list = getFilteredFeedback();
const bEl = document.getElementById("fbCountBadge");
if (bEl) bEl.textContent = `${list.length} / ${allFeedbackCache.length} 条`;
const slice = list.slice(0, fbLimit);
const stPill = s => s === "pending" ? '<span class="pill warn">待处理</span>' : s === "done" ? '<span class="pill ok">已处理</span>' : '<span class="pill muted">已忽略</span>';
const who = f => [f.username ? `👤 ${esc(f.username)}` : "访客", f.contact ? `📞 ${esc(f.contact)}` : ""].filter(Boolean).join("<br>");
const catHtml = f => `<span class="pill ${f.category === "subject" ? "mx" : f.category === "bug" ? "bad" : "muted"}">${FB_CAT_LABEL[f.category] || esc(f.category)}</span>${f.grade ? ` <span class="pill muted">${esc(f.grade)}</span>` : ""}`;
const opsHtml = f => `
${f.status !== "done" ? `<button class="btn btn-sm btn-ok" data-fb-act="done" data-fb-id="${f.id}">已处理</button>` : `<button class="btn btn-sm" data-fb-act="pending" data-fb-id="${f.id}">重开</button>`}
${f.status !== "ignored" ? `<button class="btn btn-sm" data-fb-act="ignored" data-fb-id="${f.id}">忽略</button>` : ""}
<button class="btn btn-sm btn-danger" data-fb-act="delete" data-fb-id="${f.id}">删除</button>`;
document.getElementById("fbTbody").innerHTML = slice.length ? slice.map(f => `<tr>
<td style="white-space:nowrap;">${catHtml(f)}</td>
<td style="max-width:360px;white-space:pre-wrap;word-break:break-word;">${esc(f.content)}</td>
<td style="font-size:12px;">${who(f)}</td>
<td>${stPill(f.status)}</td>
<td style="font-size:11.5px;color:var(--muted);white-space:nowrap;">${fmtTime(f.created_at)}</td>
<td><div class="row" style="gap:5px;flex-wrap:nowrap;">${opsHtml(f)}</div></td>
</tr>`).join("") : `<tr><td colspan="6" style="text-align:center;color:var(--muted);padding:18px;">暂无用户反馈</td></tr>`;
document.getElementById("fbCards").innerHTML = slice.length ? slice.map(f => `<div class="m-item">
<div class="m-top"><div>${catHtml(f)}</div>${stPill(f.status)}</div>
<div style="font-size:13.5px;margin:6px 0;white-space:pre-wrap;word-break:break-word;">${esc(f.content)}</div>
<div class="m-meta">${who(f).replace(/<br>/g, " · ")} · ${fmtTime(f.created_at)}</div>
<div class="m-ops">${opsHtml(f)}</div>
</div>`).join("") : `<div style="text-align:center;color:var(--muted);padding:18px;font-size:13px;">暂无用户反馈</div>`;
const pager = document.getElementById("fbPager");
if (list.length > 15) {
const more = list.length > fbLimit;
pager.innerHTML = `<span>已显示 ${slice.length} / ${list.length} 条</span><div class="row">${more ? `<button class="btn btn-sm" id="btnMoreFb">展开更多 (+15)</button><button class="btn btn-sm" id="btnAllFb">显示全部</button>` : `<button class="btn btn-sm" id="btnCollapseFb">收起为 15 条</button>`}</div>`;
const bm = document.getElementById("btnMoreFb"); if (bm) bm.onclick = () => { fbLimit += 15; renderFeedbackView(); };
const ba = document.getElementById("btnAllFb"); if (ba) ba.onclick = () => { fbLimit = list.length; renderFeedbackView(); };
const bc = document.getElementById("btnCollapseFb"); if (bc) bc.onclick = () => { fbLimit = 15; renderFeedbackView(); };
} else {
pager.innerHTML = list.length ? `<span>共 ${list.length} 条反馈</span>` : "";
}
document.querySelectorAll("#secFeedback [data-fb-act]").forEach(b => {
b.onclick = async () => {
const act = b.dataset.fbAct;
if (act === "delete" && !confirm("确定永久删除这条用户反馈吗？")) return;
const res = await rpc("ops_qx9ypc_update_feedback", { p_admin_key: adminKey, p_id: Number(b.dataset.fbId), p_action: act });
if (!res.ok) alert(res.error || "操作失败");
else { showToast(act === "delete" ? "已删除反馈" : "状态已更新"); loadDashboard(); }
};
});
}
document.getElementById("fltFbCat").onchange = () => { fbLimit = 15; renderFeedbackView(); };
document.getElementById("fltFbStatus").onchange = () => { fbLimit = 15; renderFeedbackView(); };
document.getElementById("inpFbSearch").oninput = () => { fbLimit = 15; renderFeedbackView(); };
document.getElementById("inpUserSearch").oninput = () => { userLimit = 15; renderUsersView(); };
document.getElementById("fltOrderStatus").onchange = () => { orderLimit = 15; renderOrdersView(); };
document.getElementById("fltOrderPay").onchange = () => { orderLimit = 15; renderOrdersView(); };
document.getElementById("inpOrderSearch").oninput = () => { orderLimit = 15; renderOrdersView(); };
syncModPickerUI();
if (adminKey) loadDashboard();
