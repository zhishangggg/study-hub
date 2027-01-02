function renderAll() {
renderSubjectChrome();
const curView = document.body.dataset.view || (document.body.classList.contains("view-home") ? "home" : "practice");
if (curView === "subjects") {
document.title = "选择科目 · 期末速成 Study Hub";
} else if (curView === "wrong") {
document.title = "错题本汇总 · 期末速成 Study Hub";
} else if (curView === "mine") {
document.title = "我的账号 · 期末速成 Study Hub";
} else if (curView === "practice") {
document.title = `${SUBJECTS[state.subject].shortName} · 期末速成 Study Hub`;
} else {
document.title = "期末速成 · Study Hub — 高校期末刷题与思维导图平台";
}
document.querySelectorAll("#quizModeTabs .mode-btn").forEach(b => {
b.classList.toggle("active", b.dataset.mode === state.mode);
});
document.querySelectorAll("#essayModeTabs .mode-btn").forEach(b => {
b.classList.toggle("active", b.dataset.essayMode === state.essayMode);
});
renderSidebar();
renderQuestions();
if (typeof renderHubViews === "function") renderHubViews();
}
function triggerContentSwap() {
const el = document.getElementById("questionContainer");
if (!el) return;
el.classList.remove("content-swap-in");
void el.offsetWidth;
el.classList.add("content-swap-in");
clearTimeout(el._swapTimer);
el._swapTimer = setTimeout(() => el.classList.remove("content-swap-in"), 340);
}
document.getElementById("chapterList").addEventListener("click", e => {
if (e.target.closest(".ch-item")) triggerContentSwap();
});
document.querySelectorAll(".subject-tab[data-course]").forEach(btn => {
btn.addEventListener("click", () => {
const nextCourse = btn.dataset.course;
const curCourse = getCourseIdForSubject(state.subject);
if (nextCourse === curCourse) return;
const target = lastSubByCourse[nextCourse] || COURSES[nextCourse].branches[0];
state.subject = target.subject;
state.scope = target.scope || "all";
state.examSubmitted = false;
state.wrongViewKeep = {};
state.focusedUid = null;
window._pendingRestoreScrollY = 0;
savePrefs();
if (typeof saveSessionView === "function") saveSessionView({ scrollY: 0 });
renderAll();
triggerContentSwap();
window.scrollTo({ top: 0, behavior: "smooth" });
});
});
document.querySelectorAll("#quizModeTabs .mode-btn").forEach(btn => {
btn.addEventListener("click", () => {
state.mode = btn.dataset.mode;
state.examSubmitted = false;
if (typeof saveSessionView === "function") saveSessionView();
renderAll();
triggerContentSwap();
});
});
document.querySelectorAll("#essayModeTabs .mode-btn").forEach(btn => {
btn.addEventListener("click", () => {
state.essayMode = btn.dataset.essayMode;
state.essayCollapsed = {};
state.essayClozeOpen = {};
savePrefs();
if (typeof saveSessionView === "function") saveSessionView();
renderAll();
triggerContentSwap();
});
});
document.getElementById("chkShuffle").addEventListener("change", e => {
state.shuffle = e.target.checked;
if (state.shuffle) {
const allSubj = getCurrentSubjectQuestions();
state.shuffleOrders[state.subject] = allSubj.map(q => q.uid).sort(() => Math.random() - 0.5);
}
renderQuestions();
});
document.getElementById("chkUnanswered").addEventListener("change", e => {
state.onlyUnanswered = e.target.checked;
renderQuestions();
});
document.getElementById("chkShowOrigTag").addEventListener("change", e => {
state.showOrigTag = e.target.checked;
renderQuestions();
});
document.getElementById("btnSubmitExam").addEventListener("click", () => {
const scopeQs = getBaseScopeQuestions();
scopeQs.forEach(q => {
if (q.type === "mcq" || q.type === "multi" || q.type === "tf") {
const a = state.answers[q.uid];
if (a && a !== q.answer) state.wrongSet[q.uid] = true;
else if (a && a === q.answer) delete state.wrongSet[q.uid];
} else {
state.revealedCalc[q.uid] = true;
}
});
state.examSubmitted = true;
saveState();
if (typeof saveSessionView === "function") saveSessionView({ scrollY: 0 });
renderAll();
window.scrollTo({ top: 0, behavior: "smooth" });
});
document.getElementById("btnRedoExam").addEventListener("click", () => {
const scopeQs = getBaseScopeQuestions();
scopeQs.forEach(q => {
delete state.answers[q.uid];
delete state.multiDrafts[q.uid];
delete state.revealedCalc[q.uid];
});
state.examSubmitted = false;
saveState();
if (typeof saveSessionView === "function") saveSessionView();
renderAll();
});
document.getElementById("btnResetScope").addEventListener("click", () => {
const scopeQs = getBaseScopeQuestions();
if (!confirm(`确定清空「${SUBJECTS[state.subject].shortName} · ${getScopeName()}」的作答记录并重新开始吗？`)) return;
scopeQs.forEach(q => {
delete state.answers[q.uid];
delete state.multiDrafts[q.uid];
delete state.revealedCalc[q.uid];
});
state.examSubmitted = false;
saveState();
renderAll();
});
document.getElementById("btnReset").addEventListener("click", () => {
const subjName = SUBJECTS[state.subject].shortName;
const extraMsg = "（不影响其他学科进度）";
if (!confirm(`确定清空「${subjName}」的全部作答进度与错题本吗？${extraMsg}`)) return;
getCurrentSubjectQuestions().forEach(q => {
delete state.answers[q.uid];
delete state.multiDrafts[q.uid];
delete state.wrongSet[q.uid];
delete state.revealedCalc[q.uid];
});
state.examSubmitted = false;
saveState();
renderAll();
});
document.getElementById("btnPrintBlank").addEventListener("click", () => {
document.getElementById("printAnswerKey").style.display = "none";
window.print();
});
document.getElementById("btnPrintWithKey").addEventListener("click", () => {
document.getElementById("printAnswerKey").style.display = "block";
window.print();
});
function setFocusedQuestion(uid, shouldScroll) {
state.focusedUid = uid;
if (typeof saveSessionView === "function") saveSessionView();
document.querySelectorAll(".q-card").forEach(el => {
el.classList.toggle("focused", el.dataset.uid === uid);
});
if (shouldScroll) {
const el = document.getElementById(`card-${uid}`);
if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
}
}
document.getElementById("btnRedoWrongList").addEventListener("click", () => {
state.wrongViewKeep = {};
const scopeQs = getBaseScopeQuestions();
scopeQs.forEach(q => {
delete state.answers[q.uid];
delete state.multiDrafts[q.uid];
delete state.revealedCalc[q.uid];
});
state.mode = "practice";
state.examSubmitted = false;
saveState();
if (typeof saveSessionView === "function") saveSessionView({ scrollY: 0 });
renderAll();
window.scrollTo({ top: 0, behavior: "smooth" });
});
document.getElementById("btnStudyWrongList").addEventListener("click", () => {
state.mode = (state.mode === "study") ? "practice" : "study";
state.examSubmitted = false;
if (typeof saveSessionView === "function") saveSessionView();
renderAll();
});
document.getElementById("btnRefreshWrongList").addEventListener("click", () => {
state.wrongViewKeep = {};
renderAll();
});
document.getElementById("btnBackToPractice").addEventListener("click", () => {
state.mode = "practice";
state.examSubmitted = false;
if (typeof saveSessionView === "function") saveSessionView();
renderAll();
});
function selectOption(uid, chosen) {
if (state.mode === "study") return;
if (state.mode === "exam" && state.examSubmitted) return;
const q = QUESTION_MAP[uid];
if (!q || (q.type !== "mcq" && q.type !== "multi" && q.type !== "tf")) return;
state.focusedUid = uid;
if (q.type === "multi") {
if (state.mode === "practice") {
if (state.answers[uid]) return;
const cur = new Set((state.multiDrafts[uid] || "").split("").filter(Boolean));
if (cur.has(chosen)) cur.delete(chosen);
else cur.add(chosen);
const next = ["A", "B", "C", "D"].filter(l => cur.has(l)).join("");
if (next) state.multiDrafts[uid] = next;
else delete state.multiDrafts[uid];
renderQuestions();
return;
}
const cur = new Set((state.answers[uid] || "").split("").filter(Boolean));
if (cur.has(chosen)) cur.delete(chosen);
else cur.add(chosen);
const next = ["A", "B", "C", "D"].filter(l => cur.has(l)).join("");
if (next) state.answers[uid] = next;
else delete state.answers[uid];
saveState();
renderSidebar();
renderQuestions();
return;
}
state.answers[uid] = chosen;
if (state.mode === "practice") {
if (chosen !== q.answer) {
state.wrongSet[uid] = true;
delete state.wrongViewKeep[uid];
} else {
if (state.scope === "wrong" && state.wrongSet[uid]) {
state.wrongViewKeep[uid] = true;
}
delete state.wrongSet[uid];
}
}
saveState();
renderSidebar();
renderQuestions();
if (typeof renderHubViews === "function") renderHubViews();
}
function submitMultiOption(uid) {
if (state.mode !== "practice") return;
const q = QUESTION_MAP[uid];
if (!q || q.type !== "multi") return;
const chosen = state.multiDrafts[uid] || "";
if (!chosen) return;
state.focusedUid = uid;
state.answers[uid] = chosen;
delete state.multiDrafts[uid];
if (chosen !== q.answer) {
state.wrongSet[uid] = true;
delete state.wrongViewKeep[uid];
} else {
if (state.scope === "wrong" && state.wrongSet[uid]) {
state.wrongViewKeep[uid] = true;
}
delete state.wrongSet[uid];
}
saveState();
renderSidebar();
renderQuestions();
if (typeof renderHubViews === "function") renderHubViews();
}
document.addEventListener("keydown", e => {
if (document.body.classList.contains("view-home")) return;
if (e.ctrlKey || e.metaKey || e.altKey) return;
const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : "";
if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
const qs = getDisplayQuestions();
if (!qs.length) return;
const keyToIdx = { "1": 0, "2": 1, "3": 2, "4": 3 };
const codeToIdx = {
"Digit1": 0, "Digit2": 1, "Digit3": 2, "Digit4": 3,
"Numpad1": 0, "Numpad2": 1, "Numpad3": 2, "Numpad4": 3
};
const optIdx = (e.key in keyToIdx) ? keyToIdx[e.key] : (e.code in codeToIdx ? codeToIdx[e.code] : -1);
if (optIdx >= 0) {
const uid = state.focusedUid && qs.some(q => q.uid === state.focusedUid)
? state.focusedUid
: qs[0].uid;
const q = QUESTION_MAP[uid];
if (q && (q.type === "mcq" || q.type === "multi" || q.type === "tf") && optIdx < q.options.length) {
e.preventDefault();
const keys = q.type === "tf" ? ["T", "F"] : ["A", "B", "C", "D"];
selectOption(uid, keys[optIdx]);
}
return;
}
if (e.key === "Enter") {
const uid = state.focusedUid && qs.some(q => q.uid === state.focusedUid) ? state.focusedUid : qs[0].uid;
const q = QUESTION_MAP[uid];
if (q && q.type === "multi" && state.mode === "practice" && !state.answers[uid] && state.multiDrafts[uid]) {
e.preventDefault();
submitMultiOption(uid);
return;
}
}
if (e.key === "ArrowDown" || e.key === "ArrowRight" || e.key === "Enter") {
e.preventDefault();
const idx = qs.findIndex(q => q.uid === state.focusedUid);
const nextIdx = idx < 0 ? 0 : Math.min(qs.length - 1, idx + 1);
setFocusedQuestion(qs[nextIdx].uid, true);
} else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
e.preventDefault();
const idx = qs.findIndex(q => q.uid === state.focusedUid);
const prevIdx = idx <= 0 ? 0 : idx - 1;
setFocusedQuestion(qs[prevIdx].uid, true);
}
});
function openAuthModal() {
document.getElementById("authFormMsg").className = "form-msg";
document.getElementById("redeemFormMsg").className = "form-msg";
updateAuthUI();
document.getElementById("authModalBackdrop").classList.add("open");
}
function closeAuthModal() {
document.getElementById("authModalBackdrop").classList.remove("open");
}
const _elAcct = document.getElementById("btnOpenAccount");
if (_elAcct) _elAcct.addEventListener("click", openAuthModal);
const _elRedeem = document.getElementById("btnOpenRedeem");
if (_elRedeem) _elRedeem.addEventListener("click", openAuthModal);
const _elPaywall = document.getElementById("btnPaywallUnlock");
if (_elPaywall) _elPaywall.addEventListener("click", openAuthModal);
document.getElementById("btnCloseAuthModal").addEventListener("click", closeAuthModal);
document.getElementById("authModalBackdrop").addEventListener("click", e => {
if (e.target === e.currentTarget) closeAuthModal();
});
document.querySelectorAll("[data-auth-tab]").forEach(btn => {
btn.addEventListener("click", () => {
authState.authTab = btn.dataset.authTab;
document.querySelectorAll("[data-auth-tab]").forEach(b => b.classList.toggle("active", b === btn));
document.getElementById("btnSubmitAuth").textContent = authState.authTab === "login" ? "立即登录" : "创建账号并登录";
document.getElementById("authFormMsg").className = "form-msg";
});
});
document.getElementById("btnSubmitAuth").addEventListener("click", async () => {
const u = document.getElementById("inpUsername").value.trim();
const p = document.getElementById("inpPassword").value;
const msg = document.getElementById("authFormMsg");
msg.className = "form-msg";
if (!u || !p) {
msg.textContent = "请填写账号和密码";
msg.className = "form-msg err";
return;
}
const btn = document.getElementById("btnSubmitAuth");
btn.disabled = true;
const fn = authState.authTab === "login" ? "api_login" : "api_register";
const r = await rpcCall(fn, {
p_username: u,
p_password: p,
p_device_id: getOrCreateDeviceId(),
p_device_name: getDeviceFriendlyName()
});
btn.disabled = false;
if (!r.ok) {
msg.textContent = r.error || "操作失败，请检查网络或配置";
msg.className = "form-msg err";
return;
}
authState.token = r.token;
authState.username = r.user.username;
saveAuthLocal();
document.getElementById("inpPassword").value = "";
await bootstrapCloudSession();
});
document.getElementById("btnLogout").addEventListener("click", () => {
if (!confirm("确定退出当前账号吗？（不会解绑本机名额，下次可直接重新登录）")) return;
authState.token = "";
authState.username = "";
authState.devices = [];
saveAuthLocal();
if (typeof clearAllCachedBanks === "function") clearAllCachedBanks();
applyUnlocksAndBanks({}, {}, {});
if (typeof validateCurrentScope === "function" && validateCurrentScope()) renderAll();
if (typeof saveSessionView === "function") saveSessionView({ scrollY: 0 });
setSyncBadge("", "试刷模式");
updateAuthUI();
});
document.getElementById("btnDoRedeem").addEventListener("click", async () => {
const code = document.getElementById("inpRedeemCode").value.trim().toUpperCase();
const msg = document.getElementById("redeemFormMsg");
msg.className = "form-msg";
if (!code) {
msg.textContent = "请输入兑换码";
msg.className = "form-msg err";
return;
}
const btn = document.getElementById("btnDoRedeem");
btn.disabled = true;
const r = await rpcCall("api_redeem_code", {
p_token: authState.token,
p_device_id: getOrCreateDeviceId(),
p_code: code
});
btn.disabled = false;
if (!r.ok) {
msg.textContent = r.error || "兑换失败";
msg.className = "form-msg err";
return;
}
const MOD_NAMES = {
history: "📚 近代史单选（431题）",
essay: "🧠 历史大题导图（28题）",
econ: "📈 微观经济章节题（104题）",
econ_exam: "📄 微观经济往年真题卷（34题）",
daofa: "⚖️ 道法客观题（209题）",
daofa_essay: "🗺️ 道法大题导图（71题）",
xigai_essay: "🏛️ 大二习概重点导图（6专题）",
yuwen_essay: "📖 大学语文复习导图（24考点）",
python_essay: "🐍 Python基础导图（21考点）"
};
const modsArr = Array.isArray(r.unlocked_modules) && r.unlocked_modules.length ? r.unlocked_modules : [r.unlocked_module];
const modLabel = modsArr.map(m => MOD_NAMES[m] || ((window.DYNAMIC_CATALOG_MAP || {})[m] || {}).module_label || m).join(" + ");
msg.textContent = `🎉 核销成功！已永久解锁【${modLabel}】，该兑换码已自动失效。`;
msg.className = "form-msg ok";
document.getElementById("inpRedeemCode").value = "";
state.subject = r.unlocked_module;
state.scope = "all";
savePrefs();
await bootstrapCloudSession();
if (typeof ensureModuleBankLoaded === "function") await ensureModuleBankLoaded(r.unlocked_module);
if (document.body.classList.contains("view-home")) enterPractice(r.unlocked_module, "all");
});
if (/MicroMessenger|QQ\//i.test(navigator.userAgent || "")) {
const g = document.getElementById("wxGuard");
if (g) g.style.display = "block";
}
const SUBJECT_THEME_COLORS = {
history: "#1d3b66",
essay: "#8b2635",
econ: "#0f5c52",
econ_exam: "#0b4f5c",
daofa: "#4c3b8a",
daofa_essay: "#9c4221",
xigai_essay: "#a61b29",
yuwen_essay: "#6b4423",
python_essay: "#1e4e8c"
};
let mobileHeaderHidden = false;
let lastMobileScrollY = window.scrollY || 0;
function updateThemeColor() {
const meta = document.getElementById("metaThemeColor");
if (!meta) return;
if (document.body.classList.contains("view-home")) {
meta.setAttribute("content", "#eff8f3");
return;
}
const isMobile = window.innerWidth <= 900;
meta.setAttribute("content", (isMobile && mobileHeaderHidden) ? "#f6f5f0" : (SUBJECT_THEME_COLORS[state.subject] || "#1d3b66"));
}
let viewSwitchTimer = null;
function playStageAnim(el, cls) {
if (!el) return;
clearTimeout(el._stageTimer);
el.classList.remove("stage-enter", "stage-leave");
void el.offsetWidth;
el.classList.add(cls);
if (cls === "stage-enter") {
el._stageTimer = setTimeout(() => el.classList.remove("stage-enter"), 400);
}
}
function enterHome() {
if (document.body.classList.contains("view-home")) return;
clearTimeout(viewSwitchTimer);
closeMobileDrawer();
setMobileHeaderHidden(false);
const appEl = document.getElementById("appView");
const homeEl = document.getElementById("homeView");
playStageAnim(appEl, "stage-leave");
viewSwitchTimer = setTimeout(() => {
document.body.classList.add("view-home");
if (appEl) appEl.classList.remove("stage-leave");
document.title = "期末速成 · Study Hub — 高校期末刷题与思维导图平台";
updateThemeColor();
if (location.hash) history.replaceState(null, "", location.pathname + location.search);
window.scrollTo({ top: 0, behavior: "instant" });
playStageAnim(homeEl, "stage-enter");
}, 145);
}
function enterPractice(subj, scope, instant) {
clearTimeout(viewSwitchTimer);
if (subj && SUBJECTS[subj]) {
state.subject = subj;
}
if (scope) {
state.scope = scope;
state.examSubmitted = false;
state.wrongViewKeep = {};
}
const doShow = () => {
const homeEl = document.getElementById("homeView");
const appEl = document.getElementById("appView");
document.body.classList.remove("view-home");
if (homeEl) homeEl.classList.remove("stage-leave");
savePrefs();
renderAll();
if (typeof ensureModuleBankLoaded === "function") ensureModuleBankLoaded(state.subject);
syncHeaderHeight();
updateThemeColor();
window.scrollTo({ top: 0, behavior: "instant" });
if (!instant) playStageAnim(appEl, "stage-enter");
};
if (instant || !document.body.classList.contains("view-home")) {
doShow();
return;
}
playStageAnim(document.getElementById("homeView"), "stage-leave");
viewSwitchTimer = setTimeout(doShow, 145);
}
function openDonateModal(payType) {
const modal = document.getElementById("donateModalCard");
const backdrop = document.getElementById("donateModalBackdrop");
if (!modal || !backdrop) return;
setDonatePay(payType || modal.dataset.pay || "wechat");
backdrop.classList.add("open");
}
function closeDonateModal() {
const backdrop = document.getElementById("donateModalBackdrop");
if (backdrop) backdrop.classList.remove("open");
}
function setDonatePay(pay) {
const modal = document.getElementById("donateModalCard");
if (!modal) return;
modal.dataset.pay = pay;
document.querySelectorAll("[data-pay-tab]").forEach(b => {
b.classList.toggle("active", b.dataset.payTab === pay);
});
const cap = document.getElementById("donateQrCaption");
const sub = document.getElementById("donateQrSubhint");
if (cap) cap.textContent = pay === "alipay" ? "支付宝扫一扫 · 感谢支持" : "微信扫一扫 · 感谢支持";
if (sub) sub.textContent = pay === "alipay" ? "手机端可截图或长按保存后，在支付宝内扫一扫" : "手机端可截图或长按保存后，在微信内扫一扫";
}
document.querySelectorAll("[data-open-donate]").forEach(btn => {
btn.addEventListener("click", () => openDonateModal());
});
document.querySelectorAll("[data-pay-tab]").forEach(btn => {
btn.addEventListener("click", () => setDonatePay(btn.dataset.payTab));
});
document.getElementById("btnCloseDonateModal").addEventListener("click", closeDonateModal);
document.getElementById("donateModalBackdrop").addEventListener("click", e => {
if (e.target === e.currentTarget) closeDonateModal();
});
const _elHStart = document.getElementById("btnHomeStart");
if (_elHStart) _elHStart.addEventListener("click", () => enterPractice(state.subject, null));
const _elHRedeem = document.getElementById("btnHomeRedeem");
if (_elHRedeem) _elHRedeem.addEventListener("click", openAuthModal);
const _elHRedeemIcon = document.getElementById("btnHomeRedeemIcon");
if (_elHRedeemIcon) _elHRedeemIcon.addEventListener("click", openAuthModal);
const _elHLogin = document.getElementById("btnHomeLogin");
if (_elHLogin) _elHLogin.addEventListener("click", openAuthModal);
const _elBackHome = document.getElementById("btnBackHome");
if (_elBackHome) _elBackHome.addEventListener("click", enterHome);
document.querySelectorAll("[data-home-enter]").forEach(btn => {
btn.addEventListener("click", () => enterPractice(btn.dataset.homeEnter, "all"));
});
document.querySelectorAll("[data-home-wrong]").forEach(btn => {
btn.addEventListener("click", () => enterPractice(isEssaySubject(state.subject) ? "history" : state.subject, "wrong"));
});
function setMobileHeaderHidden(hidden) {
const isMobile = window.innerWidth <= 900;
const next = isMobile ? hidden : false;
if (mobileHeaderHidden === next) return;
mobileHeaderHidden = next;
const hdr = document.getElementById("stickyHeader");
if (hdr) hdr.classList.toggle("mobile-hidden", next);
syncHeaderHeight();
updateThemeColor();
}
function syncHeaderHeight() {
const hdr = document.getElementById("stickyHeader");
if (!hdr) return;
const h = hdr.offsetHeight;
const isMobile = window.innerWidth <= 900;
document.documentElement.style.setProperty("--header-h", h + "px");
document.documentElement.style.setProperty("--visible-header-h", (isMobile && mobileHeaderHidden) ? "0px" : h + "px");
}
let sessionScrollSaveTimer = null;
function scheduleSessionScrollSave() {
if (typeof saveSessionView !== "function") return;
clearTimeout(sessionScrollSaveTimer);
sessionScrollSaveTimer = setTimeout(() => {
if (!window._pendingRestoreScrollY) saveSessionView();
}, 250);
}
["wheel", "touchstart"].forEach(ev => {
window.addEventListener(ev, () => { window._pendingRestoreScrollY = 0; }, { passive: true });
});
window.addEventListener("pagehide", () => {
if (typeof saveSessionView === "function" && !window._pendingRestoreScrollY) saveSessionView();
});
window.addEventListener("scroll", () => {
scheduleSessionScrollSave();
if (window.innerWidth > 900) {
if (mobileHeaderHidden) setMobileHeaderHidden(false);
return;
}
const curY = Math.max(0, window.scrollY || 0);
const delta = curY - lastMobileScrollY;
if (curY <= 36) {
setMobileHeaderHidden(false);
} else if (delta > 8 && curY > 80) {
setMobileHeaderHidden(true);
} else if (delta < -6) {
setMobileHeaderHidden(false);
}
lastMobileScrollY = curY;
}, { passive: true });
window.addEventListener("resize", () => {
if (window.innerWidth > 900 && mobileHeaderHidden) setMobileHeaderHidden(false);
syncHeaderHeight();
});
if (typeof ResizeObserver !== "undefined") {
const hdr = document.getElementById("stickyHeader");
if (hdr) new ResizeObserver(syncHeaderHeight).observe(hdr);
}
function openMobileDrawer(tab) {
const drawer = document.getElementById("sidebarDrawer");
const backdrop = document.getElementById("mobileDrawerBackdrop");
if (!drawer || !backdrop) return;
drawer.dataset.mobileTab = tab;
drawer.classList.add("drawer-open");
backdrop.classList.add("open");
document.querySelectorAll(".drawer-switch-btn").forEach(b => {
b.classList.toggle("active", b.dataset.drawerTab === tab);
});
}
function closeMobileDrawer() {
const drawer = document.getElementById("sidebarDrawer");
const backdrop = document.getElementById("mobileDrawerBackdrop");
if (drawer) drawer.classList.remove("drawer-open");
if (backdrop) backdrop.classList.remove("open");
}
document.getElementById("btnEdgeScope").addEventListener("click", () => openMobileDrawer("scope"));
document.getElementById("btnEdgeSheet").addEventListener("click", () => openMobileDrawer("sheet"));
document.getElementById("btnCloseMobileDrawer").addEventListener("click", closeMobileDrawer);
document.getElementById("mobileDrawerBackdrop").addEventListener("click", closeMobileDrawer);
document.querySelectorAll(".drawer-switch-btn").forEach(btn => {
btn.addEventListener("click", () => openMobileDrawer(btn.dataset.drawerTab));
});
document.getElementById("btnExpandSheet").addEventListener("click", () => {
closeMobileDrawer();
document.getElementById("sheetModalBackdrop").classList.add("open");
});
document.getElementById("btnCloseSheetModal").addEventListener("click", () => {
document.getElementById("sheetModalBackdrop").classList.remove("open");
});
document.getElementById("sheetModalBackdrop").addEventListener("click", e => {
if (e.target === e.currentTarget) e.currentTarget.classList.remove("open");
});
document.addEventListener("keydown", e => {
if (e.key === "Escape") {
closeMobileDrawer();
closeAuthModal();
closeDonateModal();
document.getElementById("sheetModalBackdrop").classList.remove("open");
}
});
loadState();
updateAuthUI();
renderAll();
const initHash = (location.hash || "").replace(/^#/, "");
if (initHash === "practice" || SUBJECTS[initHash]) {
document.body.dataset.view = "practice";
enterPractice(initHash === "practice" ? state.subject : initHash, "all", true);
} else {
updateThemeColor();
}
syncHeaderHeight();
if (isSupabaseConfigured()) {
bootstrapCloudSession();
syncTimer = setInterval(() => pullRemoteState(false), 5000);
document.addEventListener("visibilitychange", () => {
if (document.hidden) {
if (typeof saveSessionView === "function" && !window._pendingRestoreScrollY) saveSessionView();
} else {
pullRemoteState(false);
}
});
window.addEventListener("focus", () => pullRemoteState(false));
window.addEventListener("online", () => pullRemoteState(false));
} else {
setSyncBadge("", "待配置云端");
document.addEventListener("visibilitychange", () => {
if (document.hidden && typeof saveSessionView === "function" && !window._pendingRestoreScrollY) saveSessionView();
});
}