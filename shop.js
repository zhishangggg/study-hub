/* =========================================================================
Direct Fixed-Amount QR Purchase Flow (1 mod ¥6.9 / 2 mods ¥11.9, max 2/order)
+ Order Status Polling + Admin QQ Contact Modal (QQ: 3832914022)
========================================================================= */
(function () {
const ADMIN_QQ = "3832914022";
const DEFAULT_SHOP_MODULES = [
{ key: "history", grade: "freshman", label: "📚 近代史单选", sub: "全 10 章 431 道单选 · 逐题解析" },
{ key: "essay", grade: "freshman", label: "🧠 历史大题导图", sub: "第 1–7 章 28 道核心大题挖空" },
{ key: "econ", grade: "freshman", label: "📈 微观经济章节", sub: "94 单选 + 10 道分步计算大题" },
{ key: "econ_exam", grade: "freshman", label: "📄 微观往年真题", sub: "杭电 A 卷 34 题 · 含 SVG 作图" },
{ key: "daofa", grade: "freshman", label: "⚖️ 道法客观题库", sub: "全 7 章 209 题（单选+多选+判断）" },
{ key: "daofa_essay", grade: "freshman", label: "🗺️ 道法大题导图", sub: "全 7 章 71 道核心考点导图" },
{ key: "yuwen_essay", grade: "freshman", label: "📖 大学语文导图", sub: "去年提纲全 24 项考点与字词精解" },
{ key: "python_essay", grade: "freshman", label: "🐍 Python基础导图", sub: "人文类全 11 章纠错与代码模板" },
{ key: "xigai_essay", grade: "sophomore", label: "🏛️ 大二习概重点", sub: "大二考试重中之重 6 大必背专题" }
];
function getShopModules() {
const defMap = {};
DEFAULT_SHOP_MODULES.forEach(m => { defMap[m.key] = m; });
if (Array.isArray(window.DYNAMIC_CATALOG) && window.DYNAMIC_CATALOG.length) {
return window.DYNAMIC_CATALOG.map(c => {
const d = defMap[c.module_key];
return {
key: c.module_key,
grade: c.grade || (d ? d.grade : "freshman"),
label: c.module_label || (d ? d.label : c.module_short || c.module_key),
sub: (d && d.sub) || (c.wrong_desc || `${c.total_count || 0} 题完整内容`)
};
});
}
return DEFAULT_SHOP_MODULES;
}
function getModLabel(k) {
const found = getShopModules().find(m => m.key === k);
return found ? found.label : k;
}

const QR_MAP = {
"690_wechat": "./pay_wechat_69.webp",
"690_alipay": "./pay_alipay_69.webp",
"1190_wechat": "./pay_wechat_119.webp",
"1190_alipay": "./pay_alipay_119.webp"
};

let shopStep = 1; // 1: select modules, 2: scan fixed QR, 3: submitted
let selectedMods = [];
let shopPayMethod = "wechat";
let currentOrder = null;
let orderPollTimer = null;
let pendingReopenShopAfterAuth = false;
let myOrdersCache = [];
let mineOrdersExpanded = false;

function fmtMoney(cents) {
return (Number(cents || 0) / 100).toFixed(1).replace(/\.0$/, "");
}

function fmtOrderTime(iso) {
if (!iso) return "";
const d = new Date(iso);
if (isNaN(d)) return iso;
const p = n => String(n).padStart(2, "0");
return `${d.getMonth() + 1}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

async function copyQQ(btnEl) {
let ok = false;
try {
if (navigator.clipboard && window.isSecureContext) {
await navigator.clipboard.writeText(ADMIN_QQ);
ok = true;
}
} catch (_) {}
if (!ok) {
const ta = document.createElement("textarea");
ta.value = ADMIN_QQ;
ta.style.cssText = "position:fixed;left:-9999px;top:0";
document.body.appendChild(ta);
ta.select();
try { ok = document.execCommand("copy"); } catch (_) {}
document.body.removeChild(ta);
}
if (btnEl) {
const orig = btnEl.dataset.origText || btnEl.textContent;
btnEl.dataset.origText = orig;
btnEl.textContent = ok ? `✓ 已复制 QQ：${ADMIN_QQ}` : `请手动复制：${ADMIN_QQ}`;
setTimeout(() => { btnEl.textContent = orig; }, 2200);
}
}

function openContactModal() {
const el = document.getElementById("contactModalBackdrop");
if (el) el.classList.add("open");
}

function closeContactModal() {
const el = document.getElementById("contactModalBackdrop");
if (el) el.classList.remove("open");
}

function stopOrderPoll() {
if (orderPollTimer) {
clearInterval(orderPollTimer);
orderPollTimer = null;
}
}

function closeShopModal() {
stopOrderPoll();
const el = document.getElementById("shopModalBackdrop");
if (el) el.classList.remove("open");
}

function openShopModal(preselectKey) {
stopOrderPoll();
shopStep = 1;
currentOrder = null;
selectedMods = [];
if (preselectKey && getShopModules().some(m => m.key === preselectKey)) {
const already = Boolean(authState && authState.unlocks && authState.unlocks[preselectKey]);
if (!already) selectedMods = [preselectKey];
}
renderShopModal();
const el = document.getElementById("shopModalBackdrop");
if (el) el.classList.add("open");
}

function renderShopModal() {
const body = document.getElementById("shopBody");
const foot = document.getElementById("shopFoot");
if (!body || !foot) return;

const isLogged = Boolean(authState && authState.token);
if (!isLogged) {
foot.style.display = "none";
body.innerHTML = `
<div class="shop-guest-box">
<h3>👤 请先登录或 3 秒注册账号</h3>
<p>购买后将直接永久开通到你的账号，支持<strong>手机 + 电脑任意 2 台设备</strong>云同步做题与错题本。<br/>任意 1 个模块 <strong>¥6.9</strong> · 任意 2 个模块 <strong>¥11.9</strong></p>
<div class="shop-guest-btns">
<button type="button" class="btn btn-primary" id="shopGoLogin" style="padding:10px 22px;font-weight:800;">立即登录</button>
<button type="button" class="btn" id="shopGoReg" style="padding:10px 20px;font-weight:800;">3 秒注册新账号</button>
</div>
<div style="margin-top:14px;font-size:12px;color:#64748b;">
遇到问题？<button type="button" class="shop-link-btn" data-open-contact="1">查看管理员联系方式（QQ）</button>
</div>
</div>`;
const gl = document.getElementById("shopGoLogin");
const gr = document.getElementById("shopGoReg");
if (gl) gl.onclick = () => { pendingReopenShopAfterAuth = true; closeShopModal(); authState.authTab = "login"; openAuthModal(); };
if (gr) gr.onclick = () => { pendingReopenShopAfterAuth = true; closeShopModal(); authState.authTab = "register"; openAuthModal(); };
body.querySelectorAll("[data-open-contact]").forEach(b => b.addEventListener("click", openContactModal));
return;
}

// Clean any already-unlocked selections
selectedMods = selectedMods.filter(k => !(authState.unlocks && authState.unlocks[k]));

if (shopStep === 1) {
foot.style.display = "flex";
const allShopMods = getShopModules();
const freshman = allShopMods.filter(m => m.grade === "freshman");
const sophomore = allShopMods.filter(m => m.grade === "sophomore");
const junior = allShopMods.filter(m => m.grade === "junior");
const lockedLeft = allShopMods.filter(m => !(authState.unlocks && authState.unlocks[m.key])).length;

const renderGroup = list => list.map(m => {
const unlocked = Boolean(authState.unlocks && authState.unlocks[m.key]);
const picked = selectedMods.includes(m.key);
return `<button type="button" class="shop-mod-card ${unlocked ? "unlocked" : ""} ${picked ? "selected" : ""}" data-pick-mod="${m.key}" ${unlocked ? "disabled" : ""}>
<span class="shop-mod-ck">${unlocked || picked ? "✓" : ""}</span>
<div class="shop-mod-info">
<div class="shop-mod-name">${escapeHtml(m.label)}</div>
<div class="shop-mod-sub">${escapeHtml(m.sub)}</div>
</div>
<span class="shop-mod-tag">${unlocked ? "已解锁" : (picked ? "已选" : "¥6.9")}</span>
</button>`;
}).join("");

if (lockedLeft === 0) {
foot.style.display = "none";
body.innerHTML = `<div class="shop-done-box">
<div class="shop-done-icon">🎉</div>
<h3>你已解锁全站全部 9 个模块！</h3>
<p style="font-size:13px;color:#64748b;">当前账号 <strong>${escapeHtml(authState.username)}</strong> 已拥有全站所有题库与思维导图，无需重复购买。</p>
<button type="button" class="btn btn-primary" id="shopAllDoneClose" style="padding:9px 22px;font-weight:700;">返回刷题</button>
</div>`;
const cb = document.getElementById("shopAllDoneClose");
if (cb) cb.onclick = closeShopModal;
return;
}

body.innerHTML = `
<div class="shop-sec-label"><span>大一模块（点击勾选，单次最多选 2 个）</span><span>已选 ${selectedMods.length} / 2</span></div>
<div class="shop-mod-grid">${renderGroup(freshman)}</div>
<div class="shop-sec-label"><span>大二模块</span><span>重中之重</span></div>
<div class="shop-mod-grid">${renderGroup(sophomore)}</div>
${junior.length ? `<div class="shop-sec-label"><span>大三模块</span><span>持续上新</span></div><div class="shop-mod-grid">${renderGroup(junior)}</div>` : ""}
<div class="shop-limit-tip" id="shopLimitTip">💡 收费标准：任意 1 个模块 <strong>¥6.9</strong>，任意 2 个模块 <strong>¥11.9</strong>。单次最多购买 2 个模块，如需购买更多，请分批购买。</div>
<div class="shop-alt-row">
<span>有问题？<button type="button" class="shop-link-btn" data-open-contact="1">点击查看管理员联系方式（QQ）</button></span>
<button type="button" class="shop-link-btn" id="shopUseCodeBtn">已有兑换码？点此核销 →</button>
</div>`;

const cnt = selectedMods.length;
const priceStr = cnt === 1 ? "6.9" : (cnt === 2 ? "11.9" : "0");
foot.innerHTML = `
<div class="shop-total-box">
<div class="shop-total-price"><span class="yen">¥</span>${priceStr}</div>
<div class="shop-total-sub">${cnt === 0 ? "请选择 1～2 个要解锁的模块" : (cnt === 1 ? "再加选 1 个仅需 ¥11.9" : "已达单次上限 2 个模块，更多请分批购买")}</div>
</div>
<button type="button" class="shop-pay-btn" id="shopNextPayBtn" ${cnt === 0 ? "disabled" : ""}>${cnt === 0 ? "请先选择模块" : `去扫码支付 ¥${priceStr} →`}</button>`;

body.querySelectorAll("[data-pick-mod]").forEach(btn => {
btn.addEventListener("click", () => {
const k = btn.dataset.pickMod;
const idx = selectedMods.indexOf(k);
if (idx >= 0) {
selectedMods.splice(idx, 1);
renderShopModal();
} else if (selectedMods.length >= 2) {
const tip = document.getElementById("shopLimitTip");
if (tip) {
tip.style.background = "#fef2f2";
tip.style.borderColor = "#fca5a5";
tip.style.color = "#b91c1c";
tip.innerHTML = "⚠️ 单次最多购买 <strong>2 个模块</strong>（¥11.9），如需购买更多请先完成本次购买后再<strong>分批购买</strong>。";
}
} else {
selectedMods.push(k);
renderShopModal();
}
});
});
body.querySelectorAll("[data-open-contact]").forEach(b => b.addEventListener("click", openContactModal));
const codeBtn = document.getElementById("shopUseCodeBtn");
if (codeBtn) codeBtn.onclick = () => { closeShopModal(); openAuthModal(); };
const nextBtn = document.getElementById("shopNextPayBtn");
if (nextBtn) nextBtn.onclick = () => { shopStep = 2; renderShopModal(); };
return;
}

if (shopStep === 2) {
foot.style.display = "none";
const amtCents = selectedMods.length === 2 ? 1190 : 690;
const amtText = fmtMoney(amtCents);
const qrUrl = QR_MAP[`${amtCents}_${shopPayMethod}`];
const isAli = shopPayMethod === "alipay";

body.innerHTML = `
<div class="shop-order-summary">
<div>
<div style="font-size:11.5px;color:#64748b;margin-bottom:5px;font-weight:700;">购买账号：${escapeHtml(authState.username)} · 已选 ${selectedMods.length} 个模块</div>
<div class="shop-sum-mods">${selectedMods.map(k => `<span class="shop-sum-pill">${escapeHtml(getModLabel(k))}</span>`).join("")}</div>
</div>
<div style="text-align:right;">
<div class="shop-sum-amt">¥${amtText}</div>
<button type="button" class="shop-link-btn" id="shopBackStep1">← 修改模块</button>
</div>
</div>
<div class="shop-pay-switch" role="tablist">
<button type="button" class="shop-pay-tab ${!isAli ? "active" : ""}" data-shop-pay="wechat">💚 微信支付 ¥${amtText}</button>
<button type="button" class="shop-pay-tab ${isAli ? "active" : ""}" data-shop-pay="alipay">💙 支付宝 ¥${amtText}</button>
</div>
<div class="shop-qr-card">
<div class="shop-qr-badge ${isAli ? "alipay" : ""}">✨ 定额收款码 · 扫码自动弹出 ¥${amtText} 无需手输金额</div>
<img class="shop-qr-img" src="${qrUrl}" alt="${isAli ? "支付宝" : "微信"} ¥${amtText} 收款码" />
<p class="shop-qr-hint">
请使用 <strong>${isAli ? "支付宝" : "微信"}</strong> 扫一扫支付 <strong>¥${amtText}</strong>（手机端可截图或长按保存后扫码）<br/>
建议付款备注你的账号 <strong>${escapeHtml(authState.username)}</strong>，付完后点击下方按钮提交开通！
</p>
</div>
<div class="form-group" style="margin-bottom:10px;">
<label for="inpShopPayerNote" style="font-size:12px;">付款人昵称 / 备注 / 交易单号后4位（选填，填写后管理员核对更快）</label>
<input class="form-input" id="inpShopPayerNote" type="text" maxlength="100" placeholder="例如：微信昵称小明 / 已备注账号" />
</div>
<div class="form-msg" id="shopSubmitMsg"></div>
<button type="button" class="shop-pay-btn" id="btnSubmitShopOrder" style="width:100%;padding:12px;">✅ 我已完成 ¥${amtText} 支付，提交审核开通</button>
<div class="shop-alt-row" style="margin-top:10px;">
<button type="button" class="shop-link-btn" id="shopBackStep1B">← 返回重新选课</button>
<button type="button" class="shop-link-btn" data-open-contact="1">💬 支付遇到问题？联系管理员 QQ</button>
</div>`;

body.querySelectorAll("[data-shop-pay]").forEach(btn => {
btn.addEventListener("click", () => {
shopPayMethod = btn.dataset.shopPay;
renderShopModal();
});
});
const backFn = () => { shopStep = 1; renderShopModal(); };
const b1 = document.getElementById("shopBackStep1");
const b1b = document.getElementById("shopBackStep1B");
if (b1) b1.onclick = backFn;
if (b1b) b1b.onclick = backFn;
body.querySelectorAll("[data-open-contact]").forEach(b => b.addEventListener("click", openContactModal));

const subBtn = document.getElementById("btnSubmitShopOrder");
if (subBtn) {
subBtn.onclick = async () => {
const msg = document.getElementById("shopSubmitMsg");
const note = (document.getElementById("inpShopPayerNote") || {}).value || "";
msg.className = "form-msg";
subBtn.disabled = true;
subBtn.textContent = "提交中...";
const r = await rpcCall("api_create_order", {
p_token: authState.token,
p_device_id: getOrCreateDeviceId(),
p_modules: selectedMods,
p_pay_method: shopPayMethod,
p_payer_note: note.trim()
});
subBtn.disabled = false;
if (!r.ok) {
subBtn.textContent = `✅ 我已完成 ¥${amtText} 支付，提交审核开通`;
msg.textContent = r.error || "提交失败，请重试或联系管理员 QQ：3832914022";
msg.className = "form-msg err";
return;
}
currentOrder = r.order;
shopStep = 3;
renderShopModal();
loadMyOrders();
startOrderPoll();
};
}
return;
}

// Step 3: Submitted & Status Check
foot.style.display = "none";
const ord = currentOrder || {};
const st = ord.status || "pending";
const modsText = (ord.modules || []).map(k => getModLabel(k)).join(" + ");
const amtText = fmtMoney(ord.amount_cents);
const stCls = st === "approved" ? "ok" : (st === "rejected" ? "bad" : "");
const stMsg = st === "approved"
? "🎉 管理员已核验通过！所购模块已永久解锁到你的账号，现在即可直接刷题。"
: st === "rejected"
? `❌ 订单未核实通过：${ord.admin_note || "请核对付款记录并联系管理员 QQ：3832914022"}`
: "⏳ 订单已提交，等待管理员核对收款后即可一键开通（页面每 10 秒自动检查状态，也可随时手动刷新）。";

body.innerHTML = `
<div class="shop-done-box">
<div class="shop-done-icon">${st === "approved" ? "✅" : (st === "rejected" ? "⚠️" : "⏳")}</div>
<h3>${st === "approved" ? "解锁成功！" : (st === "rejected" ? "订单待核实" : "付款申请已提交")}</h3>
<div class="shop-ono-pill">订单号：${escapeHtml(ord.order_no || "")}</div>
<div style="font-size:13px;color:#475569;margin-bottom:4px;"><strong>${escapeHtml(modsText)}</strong> · ¥${amtText}（${ord.pay_method === "alipay" ? "支付宝" : "微信支付"}）</div>
<div class="shop-done-status ${stCls}">${escapeHtml(stMsg)}</div>
<div class="shop-done-actions">
${st === "approved"
? `<button type="button" class="shop-pay-btn" id="shopStartNowBtn">⚡ 立即进入学习</button>`
: `<button type="button" class="btn btn-primary" id="shopCheckNowBtn" style="padding:9px 18px;font-weight:700;">🔄 刷新开通状态</button>`}
<button type="button" class="btn" id="shopBuyMoreBtn" style="padding:9px 16px;font-weight:700;">➕ 继续分批购买其他模块</button>
<button type="button" class="btn" data-open-contact="1" style="padding:9px 16px;font-weight:700;color:#1d3b66;border-color:#bfdbfe;background:#eff6ff;">💬 急用/有问题？联系管理员 QQ</button>
</div>
</div>`;

body.querySelectorAll("[data-open-contact]").forEach(b => b.addEventListener("click", openContactModal));
const chkBtn = document.getElementById("shopCheckNowBtn");
if (chkBtn) chkBtn.onclick = () => checkCurrentOrderStatus(chkBtn);
const moreBtn = document.getElementById("shopBuyMoreBtn");
if (moreBtn) moreBtn.onclick = () => openShopModal();
const goBtn = document.getElementById("shopStartNowBtn");
if (goBtn) goBtn.onclick = () => {
const target = (ord.modules && ord.modules[0]) || state.subject;
closeShopModal();
enterPractice(target, "all");
};
}

async function checkCurrentOrderStatus(btnEl) {
if (!authState || !authState.token || !currentOrder) return;
if (btnEl) { btnEl.disabled = true; btnEl.textContent = "查询中..."; }
await loadMyOrders();
const matched = myOrdersCache.find(o => o.id === currentOrder.id);
if (matched) {
const wasPending = currentOrder.status === "pending";
currentOrder = matched;
if (matched.status === "approved") {
stopOrderPoll();
if (wasPending) await bootstrapCloudSession();
}
}
if (shopStep === 3) renderShopModal();
}

function startOrderPoll() {
stopOrderPoll();
orderPollTimer = setInterval(() => {
if (shopStep === 3 && currentOrder && currentOrder.status === "pending") {
checkCurrentOrderStatus();
} else {
stopOrderPoll();
}
}, 10000);
}

async function loadMyOrders() {
const box = document.getElementById("mineOrdersList");
if (!authState || !authState.token) {
myOrdersCache = [];
if (box) box.innerHTML = "";
return;
}
const r = await rpcCall("api_my_orders", { p_token: authState.token, p_device_id: getOrCreateDeviceId() });
if (!r.ok) return;
myOrdersCache = r.orders || [];
renderMineOrders();
}

function renderMineOrders() {
const box = document.getElementById("mineOrdersList");
if (!box) return;
if (!myOrdersCache.length) {
box.innerHTML = `<div style="font-size:12.5px;color:#64748b;padding:10px 4px;">暂无站内购买记录。单模块 ¥6.9 / 任选两模块 ¥11.9，点击上方按钮即可选购。</div>`;
return;
}
const ST_TEXT = { pending: "⏳ 待核验开通", approved: "✅ 已核验解锁", rejected: "❌ 未核实已驳回", cancelled: "已取消" };
const hasMore = myOrdersCache.length > 2;
const visibleOrders = (hasMore && !mineOrdersExpanded) ? myOrdersCache.slice(0, 2) : myOrdersCache;
const toggleHtml = hasMore
? `<button type="button" class="btn" id="btnToggleMineOrders" style="width:100%;margin-top:4px;font-size:12.5px;font-weight:700;color:#475569;background:#f8fafc;">${mineOrdersExpanded ? "收起历史订单 ▴" : `展开其余 ${myOrdersCache.length - 2} 条订单（共 ${myOrdersCache.length} 条） ▾`}</button>`
: "";
box.innerHTML = visibleOrders.map(o => {
const mods = (o.modules || []).map(k => getModLabel(k)).join(" + ");
const amt = fmtMoney(o.amount_cents);
const cancelBtn = o.status === "pending"
? `<button type="button" class="mini-btn" data-cancel-ord="${o.id}" style="margin-left:8px;">取消订单</button>` : "";
const noteLine = o.admin_note ? `<div style="color:#b91c1c;margin-top:3px;">管理员说明：${escapeHtml(o.admin_note)}</div>` : "";
return `<div class="mine-order-row">
<div class="mine-order-top">
<span class="mine-order-no">${escapeHtml(o.order_no)}</span>
<span class="mine-order-st ${o.status}">${ST_TEXT[o.status] || o.status}</span>
</div>
<div class="mine-order-meta">
<strong>${escapeHtml(mods)}</strong> · ¥${amt}（${o.pay_method === "alipay" ? "支付宝" : "微信"}）· ${fmtOrderTime(o.created_at)}${cancelBtn}
${noteLine}
</div>
</div>`;
}).join("") + toggleHtml;

const togBtn = document.getElementById("btnToggleMineOrders");
if (togBtn) togBtn.onclick = () => { mineOrdersExpanded = !mineOrdersExpanded; renderMineOrders(); };

box.querySelectorAll("[data-cancel-ord]").forEach(btn => {
btn.onclick = async () => {
if (!confirm("确定取消这笔待核验订单吗？")) return;
const r = await rpcCall("api_cancel_order", { p_token: authState.token, p_device_id: getOrCreateDeviceId(), p_order_id: btn.dataset.cancelOrd });
if (!r.ok) alert(r.error || "取消失败");
else loadMyOrders();
};
});
}

// Hook buttons across the app
window.openShopModal = openShopModal;
window.openContactModal = openContactModal;
window.loadMyOrders = loadMyOrders;

document.addEventListener("click", e => {
const shopBtn = e.target.closest("[data-open-shop]");
if (shopBtn) {
e.preventDefault();
openShopModal(shopBtn.dataset.openShop || "");
return;
}
const contactBtn = e.target.closest("[data-open-contact]");
if (contactBtn) {
e.preventDefault();
openContactModal();
return;
}
});

const sc = document.getElementById("btnCloseShopModal");
if (sc) sc.onclick = closeShopModal;
const sb = document.getElementById("shopModalBackdrop");
if (sb) sb.addEventListener("click", e => { if (e.target === e.currentTarget) closeShopModal(); });

const cc = document.getElementById("btnCloseContactModal");
if (cc) cc.onclick = closeContactModal;
const cb = document.getElementById("contactModalBackdrop");
if (cb) cb.addEventListener("click", e => { if (e.target === e.currentTarget) closeContactModal(); });
const copyBtn = document.getElementById("btnCopyAdminQQ");
if (copyBtn) copyBtn.onclick = () => copyQQ(copyBtn);

const refOrdBtn = document.getElementById("btnRefreshMyOrders");
if (refOrdBtn) refOrdBtn.onclick = async () => {
refOrdBtn.disabled = true;
await loadMyOrders();
await bootstrapCloudSession();
refOrdBtn.disabled = false;
};

// Re-wire homepage CTA & paywall unlock buttons cleanly to open Shop Modal!
const homeRedeem = document.getElementById("btnHomeRedeem");
if (homeRedeem) {
const fresh = homeRedeem.cloneNode(true);
homeRedeem.parentNode.replaceChild(fresh, homeRedeem);
fresh.addEventListener("click", () => openShopModal());
}
const pwBtn = document.getElementById("btnPaywallUnlock");
if (pwBtn) {
const freshPw = pwBtn.cloneNode(true);
pwBtn.parentNode.replaceChild(freshPw, pwBtn);
freshPw.addEventListener("click", () => openShopModal(state.subject));
}

// Intercept end-of-preview unlock button dynamically (rendered by app_2.js)
document.addEventListener("click", e => {
const endBtn = e.target.closest("#btnEndUnlock");
if (endBtn) {
e.stopImmediatePropagation();
openShopModal(state.subject);
}
}, true);

// When login succeeds inside auth modal while user came from shop, reopen shop automatically
const origUpdateAuth = window.updateAuthUI;
if (typeof origUpdateAuth === "function") {
window.updateAuthUI = function () {
origUpdateAuth.apply(this, arguments);
if (pendingReopenShopAfterAuth && authState && authState.token) {
pendingReopenShopAfterAuth = false;
if (typeof closeAuthModal === "function") closeAuthModal();
openShopModal();
}
if (authState && authState.token && document.body.dataset.view === "mine") {
loadMyOrders();
}
};
}

// Also load orders whenever switching to Mine view
const origSwitchView = window.switchView;
if (typeof origSwitchView === "function") {
window.switchView = function (v, opts) {
origSwitchView.apply(this, arguments);
if (v === "mine" && authState && authState.token) {
loadMyOrders();
}
};
}

document.addEventListener("keydown", e => {
if (e.key === "Escape") {
closeShopModal();
closeContactModal();
}
});
})();
