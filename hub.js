/* =========================================================================
Global 4-Tab Router + Subjects (大一/大二/大三) + Wrong-Book Hub + Mine View
========================================================================= */
(function () {
const COURSE_LABELS = {
history_group: "📚 近现代史",
econ_group: "📈 微观经济",
daofa_group: "⚖️ 道德与法治",
yuwen_group: "📖 大学语文",
python_group: "🐍 Python 基础",
xigai_group: "🏛️ 习概（大二）"
};
const GRADE_CATALOG = {
freshman: [
{
courseId: "history_group",
subject: "history",
title: "📚 中国近现代史纲要",
desc: "全 10 章高频单选精校解析 + 第 1–7 章 28 道核心大题思维导图挖空",
ribbon: "经典王牌",
ribbonCls: "",
modules: ["history", "essay"],
pills: ["431 道单选", "28 道大题导图"]
},
{
courseId: "econ_group",
subject: "econ",
title: "📈 微观经济学",
desc: "全 6 章单选与 10 道步骤计算大题 + 杭电 34 题往年真题卷（含作图）",
ribbon: "含往年真题卷",
ribbonCls: "hot",
modules: ["econ", "econ_exam"],
pills: ["104 道章节题", "34 题往年真题"]
},
{
courseId: "daofa_group",
subject: "daofa",
title: "⚖️ 思想道德与法治",
desc: "全 7 章 209 道客观题（单选+多选+判断）+ 71 道核心考点大题导图",
ribbon: "全新上线",
ribbonCls: "new",
modules: ["daofa", "daofa_essay"],
pills: ["209 道客观题", "71 道大题导图"]
},
{
courseId: "yuwen_group",
subject: "yuwen_essay",
title: "📖 大学语文",
desc: "去年期末复习提纲全 24 项核心考点、文学常识、名句默写与字词精解导图",
ribbon: "新增导图",
ribbonCls: "new",
modules: ["yuwen_essay"],
pills: ["5 大章节", "24 道考点导图"]
},
{
courseId: "python_group",
subject: "python_essay",
title: "🐍 Python 基础（人文类）",
desc: "全 11 章 PPT 纠错整理与代码模板补充：语法/组合类型/NumPy/Pandas/绘图/ML",
ribbon: "人文专享",
ribbonCls: "new",
modules: ["python_essay"],
pills: ["全 11 章", "21 道核心导图"]
}
],
sophomore: [
{
courseId: "xigai_group",
subject: "xigai_essay",
title: "🏛️ 习近平新时代中国特色社会主义思想概论",
desc: "大二期末考试重中之重 6 大必背核心专题，支持导图精读、骨架背诵与挖空自测",
ribbon: "重中之重",
ribbonCls: "hot",
modules: ["xigai_essay"],
pills: ["3 大专题", "6 道必背重点"]
},
{ dev: true, title: "📕 马克思主义基本原理", desc: "全章节客观题（单选/多选/判断）与核心大题导图筹备中", ribbon: "开发中" },
{ dev: true, title: "📊 宏观经济学", desc: "国民收入核算、IS-LM 模型、计算大题与真题整理中", ribbon: "开发中" },
{ dev: true, title: "🎲 概率论与数理统计", desc: "高频公式梳理、典型大题分步详解筹备中", ribbon: "开发中" },
{ dev: true, title: "📜 毛泽东思想和中国特色社会主义理论体系概论", desc: "期末高频选择题与主观题背诵导图整理中", ribbon: "开发中" }
],
junior: [
{ dev: true, title: "💼 经管 / 理工专业核心课", desc: "按期末高频需求持续整理收录中，欢迎反馈需要的课程", ribbon: "敬请期待" },
{ dev: true, title: "🎓 考研公共课刷题专区", desc: "政治高频考点与核心真题模块规划筹备中", ribbon: "敬请期待" }
]
};
const WRONG_MODULES = [
{ key: "history", course: "history_group", name: "近代史单选", icon: "📘", iconBg: "#e8effa", desc: "答错与原卷错题汇总，支持 1234 键专项重刷与背解析", isEssay: false },
{ key: "essay", course: "history_group", name: "历史大题导图", icon: "🧠", iconBg: "#fdecef", desc: "标记为「重点再背」的历史核心大题，一键进挖空自测", isEssay: true },
{ key: "econ", course: "econ_group", name: "微观经济章节", icon: "📗", iconBg: "#e6f4f1", desc: "微观单选与计算大题错题汇总，攻克易错公式与推导", isEssay: false },
{ key: "econ_exam", course: "econ_group", name: "微观往年真题卷", icon: "📄", iconBg: "#e6f3f6", desc: "杭电 A 卷单选、判断、名解、计算与论述作图错题集", isEssay: false },
{ key: "daofa", course: "daofa_group", name: "道法客观题库", icon: "📙", iconBg: "#f1eefc", desc: "道法单选、多选与判断易错题汇总，查漏补缺", isEssay: false },
{ key: "daofa_essay", course: "daofa_group", name: "道法大题导图", icon: "🗺️", iconBg: "#fef3ec", desc: "标记为「重点再背」的道法大题考点，快速复盘背诵", isEssay: true },
{ key: "yuwen_essay", course: "yuwen_group", name: "大学语文导图", icon: "📖", iconBg: "#f8f2ec", desc: "标记为「重点再背」的语文文学常识、论述题与重点字词", isEssay: true },
{ key: "python_essay", course: "python_group", name: "Python基础导图", icon: "🐍", iconBg: "#edf3fb", desc: "标记为「重点再背」的 Python 语法、NumPy/Pandas 与代码模板", isEssay: true },
{ key: "xigai_essay", course: "xigai_group", name: "大二习概重点", icon: "🏛️", iconBg: "#fdf0f1", desc: "标记为「重点再背」的大二习概重中之重必背专题", isEssay: true }
];
const UNLOCK_MODULES = [
{ key: "history", label: "📚 近代史单选", prefix: "HS-" },
{ key: "essay", label: "🧠 历史大题导图", prefix: "HM-" },
{ key: "econ", label: "📈 微观经济章节", prefix: "EC-" },
{ key: "econ_exam", label: "📄 微观往年真题", prefix: "EE-" },
{ key: "daofa", label: "⚖️ 道法客观题", prefix: "DF-" },
{ key: "daofa_essay", label: "🗺️ 道法大题导图", prefix: "DM-" },
{ key: "yuwen_essay", label: "📖 大学语文导图", prefix: "YW-" },
{ key: "python_essay", label: "🐍 Python基础导图", prefix: "PY-" },
{ key: "xigai_essay", label: "🏛️ 大二习概重点", prefix: "XG-" }
];
let activeGrade = "freshman";
let wrongFilter = "all";
let prevMainView = "home";
let practiceOrigin = "subjects"; // "home" | "subjects" | "wrong" | "mine"
function getViewEl(v) {
if (v === "home") return document.getElementById("homeView");
if (v === "subjects") return document.getElementById("subjectsView");
if (v === "wrong") return document.getElementById("wrongHubView");
if (v === "mine") return document.getElementById("mineView");
return document.getElementById("appView");
}
function updateGlobalNavUI() {
const cur = document.body.dataset.view || "home";
document.querySelectorAll(".gnav-tab[data-nav-view]").forEach(btn => {
btn.classList.toggle("active", btn.dataset.navView === cur);
});
const dot = document.getElementById("gnavUserDot");
if (dot) dot.classList.toggle("on", Boolean(authState && authState.token));
function countWrongForModule(modKey) {
if (window.LOADED_FULL_MODULES && window.LOADED_FULL_MODULES[modKey]) {
return (QUESTIONS_BY_SUBJECT[modKey] || []).filter(q => state.wrongSet[q.uid]).length;
}
const prefix = modKey === "history" ? "ch" : (modKey.replace(/_/g, "-") + "-ch");
return Object.keys(state.wrongSet || {}).filter(uid => state.wrongSet[uid] && uid.startsWith(prefix)).length;
}
let totalWrong = 0;
WRONG_MODULES.forEach(m => { totalWrong += countWrongForModule(m.key); });
const wb = document.getElementById("gnavWrongBadge");
if (wb) {
if (totalWrong > 0) {
wb.textContent = totalWrong > 99 ? "99+" : String(totalWrong);
wb.style.display = "inline-block";
} else {
wb.style.display = "none";
}
}
}
function updatePracticeHeaderNav() {
const courseId = getCourseIdForSubject(state.subject);
const courseEl = document.getElementById("practiceCourseName");
if (courseEl) courseEl.textContent = COURSE_LABELS[courseId] || "📚 刷题";
const backBtn = document.getElementById("btnBackHome");
if (backBtn) {
backBtn.textContent = practiceOrigin === "wrong" ? "‹ 错题本" : "‹ 科目";
backBtn.title = practiceOrigin === "wrong" ? "返回错题本汇总" : "返回科目列表";
}
}
function switchView(nextView, opts) {
opts = opts || {};
const cur = document.body.dataset.view || "home";
if (nextView !== "practice" && cur !== "practice" && cur !== nextView) {
prevMainView = cur;
}
if (nextView !== "practice") {
if (typeof closeMobileDrawer === "function") closeMobileDrawer();
if (typeof setMobileHeaderHidden === "function") setMobileHeaderHidden(false);
}
const doApply = () => {
document.body.dataset.view = nextView;
document.body.classList.toggle("view-home", nextView !== "practice");
if (nextView === "home") {
document.title = "期末速成 · Study Hub — 高校期末刷题与思维导图平台";
} else if (nextView === "subjects") {
document.title = "选择科目 · 期末速成 Study Hub";
renderSubjectsView();
} else if (nextView === "wrong") {
document.title = "错题本汇总 · 期末速成 Study Hub";
renderWrongHubView();
} else if (nextView === "mine") {
document.title = "我的账号 · 期末速成 Study Hub";
renderMineView();
} else if (nextView === "practice") {
updatePracticeHeaderNav();
}
updateGlobalNavUI();
if (typeof updateThemeColor === "function") updateThemeColor();
if (typeof syncHeaderHeight === "function" && nextView === "practice") syncHeaderHeight();
if (!opts.preserveScroll) {
window._pendingRestoreScrollY = 0;
window.scrollTo({ top: 0, behavior: "instant" });
}
if (typeof saveSessionView === "function") {
const payload = { view: nextView, activeGrade, wrongFilter, practiceOrigin, prevMainView };
if (opts.preserveScroll) payload.preserveScroll = true;
else payload.scrollY = 0;
saveSessionView(payload);
}
if (!opts.instant && typeof playStageAnim === "function") {
const targetEl = getViewEl(nextView);
if (targetEl) {
targetEl.classList.remove("stage-leave");
playStageAnim(targetEl, "stage-enter");
}
}
};
if (opts.instant || cur === nextView) {
doApply();
return;
}
const oldEl = getViewEl(cur);
if (oldEl && typeof playStageAnim === "function") {
clearTimeout(window._hubSwitchTimer);
playStageAnim(oldEl, "stage-leave");
window._hubSwitchTimer = setTimeout(() => {
oldEl.classList.remove("stage-leave");
doApply();
}, 135);
} else {
doApply();
}
}
function getCourseUnlockRank(item) {
if (item.dev) return 3;
const mods = item.modules || [];
const cnt = mods.filter(m => authState && authState.unlocks && authState.unlocks[m]).length;
if (mods.length > 0 && cnt === mods.length) return 0;
if (cnt > 0) return 1;
return 2;
}
function sortCoursesByUnlock(arr) {
return (arr || []).map((it, idx) => ({ it, idx }))
.sort((a, b) => getCourseUnlockRank(a.it) - getCourseUnlockRank(b.it) || a.idx - b.idx)
.map(x => x.it);
}
function renderSubjectsView() {
document.querySelectorAll(".grade-tab[data-grade]").forEach(btn => {
btn.classList.toggle("active", btn.dataset.grade === activeGrade);
});
const grid = document.getElementById("subjectsGrid");
if (!grid) return;
const list = sortCoursesByUnlock(GRADE_CATALOG[activeGrade] || []);
grid.innerHTML = list.map(item => {
if (item.dev) {
return `<div class="subj-card is-dev">
<span class="subj-card-ribbon dev">${escapeHtml(item.ribbon)}</span>
<div>
<div class="subj-card-top"><h3 class="subj-card-title">${escapeHtml(item.title)}</h3></div>
<p class="subj-card-desc">${escapeHtml(item.desc)}</p>
</div>
<div class="subj-card-foot">
<span style="font-size:12px;color:#b45309;font-weight:600;">持续整理更新中</span>
<button type="button" class="subj-btn-soon" disabled>敬请期待</button>
</div>
</div>`;
}
const unlockedCnt = item.modules.filter(m => authState && authState.unlocks && authState.unlocks[m]).length;
const allOk = unlockedCnt === item.modules.length;
const anyOk = unlockedCnt > 0;
const lockCls = allOk ? "ok" : (anyOk ? "part" : "");
const lockTxt = allOk ? "✅ 已解锁" : (anyOk ? "🔓 部分解锁" : "🔒 试刷");
let wrongCnt = 0;
item.modules.forEach(m => {
const prefix = m === "history" ? "ch" : (m.replace(/_/g, "-") + "-ch");
wrongCnt += (window.LOADED_FULL_MODULES && window.LOADED_FULL_MODULES[m]) ? (QUESTIONS_BY_SUBJECT[m] || []).filter(q => state.wrongSet[q.uid]).length : Object.keys(state.wrongSet || {}).filter(uid => state.wrongSet[uid] && uid.startsWith(prefix)).length;
});
return `<div class="subj-card" data-open-course="${item.subject}" data-course-id="${item.courseId}">
<span class="subj-card-ribbon ${item.ribbonCls}">${escapeHtml(item.ribbon)}</span>
<div>
<div class="subj-card-top">
<h3 class="subj-card-title">${escapeHtml(item.title)}</h3>
<span class="subj-card-lock ${lockCls}">${lockTxt}</span>
</div>
<p class="subj-card-desc">${escapeHtml(item.desc)}</p>
<div class="subj-card-subpills">${item.pills.map(p => `<span class="subj-subpill">${escapeHtml(p)}</span>`).join("")}</div>
</div>
<div class="subj-card-foot">
<button type="button" class="subj-btn-sec" data-open-course-wrong="${item.courseId}">📋 错题本${wrongCnt ? ` (${wrongCnt})` : ""}</button>
<button type="button" class="subj-btn-enter" data-enter-subj="${item.subject}">⚡ 进入</button>
</div>
</div>`;
}).join("");
grid.querySelectorAll(".subj-card[data-open-course]").forEach(card => {
card.addEventListener("click", e => {
if (e.target.closest("[data-open-course-wrong]")) return;
practiceOrigin = "subjects";
enterPractice(card.dataset.openCourse, "all");
});
});
grid.querySelectorAll("[data-open-course-wrong]").forEach(btn => {
btn.addEventListener("click", e => {
e.stopPropagation();
wrongFilter = btn.dataset.openCourseWrong;
switchView("wrong");
});
});
}
function renderWrongHubView() {
document.querySelectorAll(".wrong-flt-btn[data-wrong-flt]").forEach(btn => {
btn.classList.toggle("active", btn.dataset.wrongFlt === wrongFilter);
});
const grid = document.getElementById("wrongHubGrid");
if (!grid) return;
let totalAllWrong = 0;
const cardsData = WRONG_MODULES.map(m => {
const isLoaded = Boolean(window.LOADED_FULL_MODULES && window.LOADED_FULL_MODULES[m.key]);
const qs = QUESTIONS_BY_SUBJECT[m.key] || [];
const prefix = m.key === "history" ? "ch" : (m.key.replace(/_/g, "-") + "-ch");
const wrongCount = isLoaded ? qs.filter(q => state.wrongSet[q.uid]).length : Object.keys(state.wrongSet || {}).filter(uid => state.wrongSet[uid] && uid.startsWith(prefix)).length;
totalAllWrong += wrongCount;
let mastered = 0;
if (isLoaded) {
qs.forEach(q => {
const a = state.answers[q.uid];
if (!a) return;
if (m.isEssay || q.type === "calc") { if (a === "SELF_OK") mastered++; }
else if (a === q.answer) mastered++;
});
} else {
Object.keys(state.answers || {}).forEach(uid => {
if (!uid.startsWith(prefix)) return;
if (!state.wrongSet[uid] && state.answers[uid]) mastered++;
});
}
const totalDenom = isLoaded ? qs.length : ((SUBJECTS[m.key] && SUBJECTS[m.key].totalCount) || qs.length || 0);
const pct = totalDenom ? Math.min(100, Math.round((mastered / totalDenom) * 100)) : 0;
return Object.assign({}, m, { total: qs.length, wrongCount, pct });
});
const sumEl = document.getElementById("wrongTotalSummary");
if (sumEl) sumEl.textContent = `全站共 ${totalAllWrong} 题待复习`;
const filtered = cardsData.filter(item => {
if (wrongFilter === "all") return true;
if (wrongFilter === "has_wrong") return item.wrongCount > 0;
return item.course === wrongFilter;
});
grid.innerHTML = filtered.length ? filtered.map(item => `
<button type="button" class="wrong-mod-card" data-open-wrong-mod="${item.key}">
<div>
<div class="wrong-mod-head">
<div class="wrong-mod-title-wrap">
<span class="wrong-book-icon" style="background:${item.iconBg};">${item.icon}</span>
<span class="wrong-mod-name">${escapeHtml(item.name)}</span>
</div>
<span class="wrong-mod-tag ${item.isEssay ? "essay" : ""}">${item.isEssay ? "生疏本" : "错题本"}</span>
</div>
<p class="wrong-mod-desc">${escapeHtml(item.desc)}</p>
</div>
<div class="wrong-mod-foot">
<div class="wrong-metrics">
<div class="wrong-metric-box">
<span class="wrong-metric-lbl">${item.isEssay ? "重点再背" : "待复习错题"}</span>
<span class="wrong-metric-val ${item.wrongCount > 0 ? "bad" : ""}">${item.wrongCount}</span>
</div>
<span class="wrong-metric-sep"></span>
<div class="wrong-metric-box">
<span class="wrong-metric-lbl">模块掌握率</span>
<span class="wrong-metric-val ok">${item.pct}%</span>
</div>
</div>
<span class="wrong-go">进入练习 →</span>
</div>
</button>
`).join("") : `<div style="grid-column:1/-1;text-align:center;padding:42px 16px;color:#64748b;background:#fff;border-radius:16px;border:1px dashed #cbd5e1;">🎉 当前筛选下暂无待复习的错题或生疏考点！</div>`;
grid.querySelectorAll("[data-open-wrong-mod]").forEach(btn => {
btn.addEventListener("click", () => {
practiceOrigin = "wrong";
enterPractice(btn.dataset.openWrongMod, "wrong");
});
});
}
function renderMineView() {
const isLogged = Boolean(authState && authState.token);
const guestBox = document.getElementById("mineGuestBox");
const loggedProf = document.getElementById("mineLoggedProfile");
const loggedBox = document.getElementById("mineLoggedBox");
if (guestBox) guestBox.style.display = isLogged ? "none" : "block";
if (loggedProf) loggedProf.style.display = isLogged ? "block" : "none";
if (loggedBox) loggedBox.style.display = isLogged ? "block" : "none";
const fbGate = document.getElementById("mineFbGuestGate");
const fbWrap = document.getElementById("mineFbFormWrap");
const fbUserTag = document.getElementById("fbUserTag");
if (fbGate) fbGate.style.display = isLogged ? "none" : "block";
if (fbWrap) fbWrap.style.display = isLogged ? "block" : "none";
if (fbUserTag) fbUserTag.textContent = isLogged ? `当前账号：${authState.username}` : "仅限登录用户";
const unlockGrid = document.getElementById("mineUnlockGrid");
if (unlockGrid) {
unlockGrid.innerHTML = UNLOCK_MODULES.map(m => {
const ok = Boolean(authState && authState.unlocks && authState.unlocks[m.key]);
return `<div class="mine-unlock-item ${ok ? "on" : ""}" data-mine-enter="${m.key}">
<span class="mine-unlock-name">${m.label}</span>
<span class="mine-unlock-st">${ok ? "✅ 已永久解锁" : `🔒 试刷 (${m.prefix})`}</span>
</div>`;
}).join("");
unlockGrid.querySelectorAll("[data-mine-enter]").forEach(el => {
el.addEventListener("click", () => {
practiceOrigin = "mine";
enterPractice(el.dataset.mineEnter, "all");
});
});
}
if (isLogged) {
const av = document.getElementById("mineAvatar");
const nm = document.getElementById("mineUserName");
const sb = document.getElementById("mineUserSub");
if (av) av.textContent = (authState.username || "U").slice(0, 1).toUpperCase();
if (nm) nm.textContent = authState.username;
const dCnt = authState.deviceCount || (authState.devices ? authState.devices.length : 1) || 1;
if (sb) sb.textContent = `已绑定 ${dCnt} / 2 台设备 · 云端实时同步已开启`;
const devBox = document.getElementById("mineDeviceList");
if (devBox) {
if (!authState.devices || !authState.devices.length) {
devBox.innerHTML = `<div class="device-row"><span>加载设备列表中...</span></div>`;
} else {
devBox.innerHTML = authState.devices.map(d => `
<div class="device-row">
<span>${escapeHtml(d.device_name)}${d.is_current ? ' <strong style="color:var(--ok)">(本机)</strong>' : ''}</span>
<button class="mini-btn" data-mine-unbind="${d.id}" type="button">解绑</button>
</div>
`).join("");
devBox.querySelectorAll("[data-mine-unbind]").forEach(btn => {
btn.addEventListener("click", async () => {
if (!confirm("确定解绑该设备吗？（自助解绑每 7 天仅限 1 次）")) return;
const r = await rpcCall("api_unbind_device", {
p_token: authState.token,
p_device_id: getOrCreateDeviceId(),
p_target_device_uuid: btn.dataset.mineUnbind
});
if (!r.ok) { alert(r.error || "解绑失败"); return; }
alert("设备解绑成功！");
await bootstrapCloudSession();
});
});
}
}
const hint = document.getElementById("mineBuyHint");
if (hint) hint.textContent = (window.APP_CONFIG && window.APP_CONFIG.BUY_HINT) || "";
}
}
function renderHomeSubjectsRail() {
const rail = document.getElementById("homeSubjectsRail");
if (!rail) return;
const gradeMeta = [
{ key: "freshman", label: "大一", cls: "g1" },
{ key: "sophomore", label: "大二", cls: "g2" },
{ key: "junior", label: "大三", cls: "g3" }
];
const allLive = [];
gradeMeta.forEach(g => {
(GRADE_CATALOG[g.key] || []).forEach(c => {
if (!c.dev) allLive.push(Object.assign({ gradeLabel: g.label, gradeCls: g.cls }, c));
});
});
const sortedLive = sortCoursesByUnlock(allLive);
const titleEl = document.getElementById("homeShelfTitle");
if (titleEl) titleEl.textContent = `📚 ${sortedLive.length} 门学科已上线 · 左右滑动直达`;
rail.innerHTML = sortedLive.map(c => {
const unlockedCnt = (c.modules || []).filter(m => authState && authState.unlocks && authState.unlocks[m]).length;
const allOk = c.modules && c.modules.length && unlockedCnt === c.modules.length;
const anyOk = unlockedCnt > 0;
const badgeTxt = allOk ? "✅ 已解锁" : (anyOk ? "🔓 部分" : "🔒 试刷");
const color = (typeof SUBJECT_THEME_COLORS !== "undefined" && SUBJECT_THEME_COLORS[c.subject]) || "#1d3b66";
const shortTitle = (COURSE_LABELS[c.courseId] || c.title || "").replace(/^\S+\s+/, "") || c.title;
const metaTxt = (c.pills || []).join(" · ");
return `<button class="home-subj-card" type="button" data-rail-enter="${escapeHtml(c.subject)}">
<span class="home-subj-bar" style="background:${escapeHtml(color)};"></span>
<div class="home-subj-body">
<div class="home-subj-top">
<span class="home-subj-grade ${c.gradeCls}">${c.gradeLabel}</span>
<span class="home-subj-badge ${anyOk ? "unlocked" : ""}">${badgeTxt}</span>
</div>
<div class="home-subj-name" title="${escapeHtml(c.title)}">${escapeHtml(shortTitle)}</div>
<div class="home-subj-meta" title="${escapeHtml(metaTxt)}">${escapeHtml(metaTxt)}</div>
</div>
</button>`;
}).join("");
rail.querySelectorAll("[data-rail-enter]").forEach(btn => {
btn.addEventListener("click", () => {
practiceOrigin = "home";
enterPractice(btn.dataset.railEnter, "all");
});
});
}
function renderHubViews() {
updateGlobalNavUI();
updatePracticeHeaderNav();
renderHomeSubjectsRail();
const cur = document.body.dataset.view || "home";
if (cur === "subjects") renderSubjectsView();
else if (cur === "wrong") renderWrongHubView();
else if (cur === "mine") renderMineView();
}
window.switchView = switchView;
window.renderHubViews = renderHubViews;
window.updatePracticeHeaderNav = updatePracticeHeaderNav;
window.enterHome = function () {
switchView("home");
};
window.enterPractice = function (subj, scope, instant) {
if (subj && SUBJECTS[subj]) state.subject = subj;
if (scope) {
state.scope = scope;
state.examSubmitted = false;
state.wrongViewKeep = {};
}
savePrefs();
renderAll();
switchView("practice", { instant: Boolean(instant) });
if (typeof ensureModuleBankLoaded === "function") ensureModuleBankLoaded(state.subject);
};
document.querySelectorAll(".gnav-tab[data-nav-view]").forEach(btn => {
btn.addEventListener("click", () => switchView(btn.dataset.navView));
});
const gBack = document.getElementById("gnavBackBtn");
if (gBack) {
gBack.addEventListener("click", () => {
const cur = document.body.dataset.view || "home";
if (cur !== "home") switchView(prevMainView && prevMainView !== cur ? prevMainView : "home");
});
}
document.querySelectorAll(".grade-tab[data-grade]").forEach(btn => {
btn.addEventListener("click", () => {
activeGrade = btn.dataset.grade;
if (typeof saveSessionView === "function") saveSessionView({ activeGrade });
renderSubjectsView();
});
});
document.querySelectorAll(".wrong-flt-btn[data-wrong-flt]").forEach(btn => {
btn.addEventListener("click", () => {
wrongFilter = btn.dataset.wrongFlt;
if (typeof saveSessionView === "function") saveSessionView({ wrongFilter });
renderWrongHubView();
});
});
const wBack = document.getElementById("btnWrongBack");
if (wBack) wBack.addEventListener("click", () => switchView("home"));
const pBack = document.getElementById("btnBackHome");
if (pBack) {
const freshBack = pBack.cloneNode(true);
pBack.parentNode.replaceChild(freshBack, pBack);
freshBack.addEventListener("click", () => {
switchView(practiceOrigin === "wrong" ? "wrong" : "subjects");
});
}
document.querySelectorAll("[data-practice-nav]").forEach(btn => {
btn.addEventListener("click", () => switchView(btn.dataset.practiceNav));
});
const homeStart = document.getElementById("btnHomeStart");
if (homeStart) {
const freshStart = homeStart.cloneNode(true);
homeStart.parentNode.replaceChild(freshStart, homeStart);
freshStart.addEventListener("click", () => switchView("subjects"));
}
const hPrev = document.getElementById("homeShelfPrev");
const hNext = document.getElementById("homeShelfNext");
const hRail = document.getElementById("homeSubjectsRail");
if (hPrev && hRail) hPrev.addEventListener("click", () => hRail.scrollBy({ left: -240, behavior: "smooth" }));
if (hNext && hRail) hNext.addEventListener("click", () => hRail.scrollBy({ left: 240, behavior: "smooth" }));
const hAll = document.getElementById("btnHomeAllSubjects");
if (hAll) hAll.addEventListener("click", () => switchView("subjects"));
const mLogin = document.getElementById("btnMineOpenLogin");
if (mLogin) mLogin.addEventListener("click", () => { authState.authTab = "login"; openAuthModal(); });
const mReg = document.getElementById("btnMineOpenReg");
if (mReg) mReg.addEventListener("click", () => { authState.authTab = "register"; openAuthModal(); });
const fbLogin = document.getElementById("btnFbLogin");
if (fbLogin) fbLogin.addEventListener("click", () => { authState.authTab = "login"; openAuthModal(); });
const fbReg = document.getElementById("btnFbReg");
if (fbReg) fbReg.addEventListener("click", () => { authState.authTab = "register"; openAuthModal(); });
const mLogout = document.getElementById("btnMineLogout");
if (mLogout) mLogout.addEventListener("click", () => {
const orig = document.getElementById("btnLogout");
if (orig) orig.click();
});
const mRedeem = document.getElementById("btnMineRedeem");
if (mRedeem) {
mRedeem.addEventListener("click", async () => {
const inp = document.getElementById("inpMineRedeem");
const msg = document.getElementById("mineRedeemMsg");
const code = (inp ? inp.value : "").trim().toUpperCase();
msg.className = "form-msg";
if (!code) { msg.textContent = "请输入兑换码"; msg.className = "form-msg err"; return; }
mRedeem.disabled = true;
const r = await rpcCall("api_redeem_code", { p_token: authState.token, p_device_id: getOrCreateDeviceId(), p_code: code });
mRedeem.disabled = false;
if (!r.ok) { msg.textContent = r.error || "兑换失败"; msg.className = "form-msg err"; return; }
const MOD_NAMES = {
history: "📚 近代史单选（431题）", essay: "🧠 历史大题导图（28题）",
econ: "📈 微观经济章节题（104题）", econ_exam: "📄 微观经济往年真题卷（34题）",
daofa: "⚖️ 道法客观题（209题）", daofa_essay: "🗺️ 道法大题导图（71题）",
yuwen_essay: "📖 大学语文导图（24考点）", python_essay: "🐍 Python基础导图（21考点）",
xigai_essay: "🏛️ 大二习概重点（6专题）"
};
const modsArr = Array.isArray(r.unlocked_modules) && r.unlocked_modules.length ? r.unlocked_modules : [r.unlocked_module];
msg.textContent = `🎉 核销成功！已永久解锁【${modsArr.map(m => MOD_NAMES[m] || ((window.DYNAMIC_CATALOG_MAP || {})[m] || {}).module_label || m).join(" + ")}】`;
msg.className = "form-msg ok";
if (inp) inp.value = "";
await bootstrapCloudSession();
});
}
let fbCategory = "subject";
let fbGrade = "大一";
const FB_PLACEHOLDERS = {
subject: "写下你想加的科目名称、题型需求（如：选择题/大题导图/往年真题）或其他说明...",
bug: "请说明是哪一科第几题有误，或者遇到了什么页面显示/操作问题...",
idea: "说说你希望增加或优化的功能，任何想法都欢迎！"
};
document.querySelectorAll("[data-fb-cat]").forEach(btn => {
btn.addEventListener("click", () => {
fbCategory = btn.dataset.fbCat;
document.querySelectorAll("[data-fb-cat]").forEach(b => b.classList.toggle("active", b === btn));
const gRow = document.getElementById("fbGradeRow");
if (gRow) gRow.style.display = fbCategory === "subject" ? "flex" : "none";
const ta = document.getElementById("inpFbContent");
if (ta) ta.placeholder = FB_PLACEHOLDERS[fbCategory] || FB_PLACEHOLDERS.subject;
});
});
document.querySelectorAll("[data-fb-grade]").forEach(btn => {
btn.addEventListener("click", () => {
fbGrade = btn.dataset.fbGrade;
document.querySelectorAll("[data-fb-grade]").forEach(b => b.classList.toggle("active", b === btn));
});
});
const fbTa = document.getElementById("inpFbContent");
const fbCnt = document.getElementById("fbCharCount");
if (fbTa && fbCnt) {
fbTa.addEventListener("input", () => { fbCnt.textContent = `${fbTa.value.length} / 500`; });
}
const fbBtn = document.getElementById("btnSubmitFeedback");
if (fbBtn) {
fbBtn.addEventListener("click", async () => {
const ta = document.getElementById("inpFbContent");
const ct = document.getElementById("inpFbContact");
const msg = document.getElementById("fbFormMsg");
const content = (ta ? ta.value : "").trim();
const contact = (ct ? ct.value : "").trim();
msg.className = "form-msg";
if (!authState || !authState.token) { msg.textContent = "请先登录账号后再提交建议与反馈"; msg.className = "form-msg err"; openAuthModal(); return; }
if (content.length < 2) { msg.textContent = "请至少输入 2 个字的具体内容再提交"; msg.className = "form-msg err"; return; }
fbBtn.disabled = true;
fbBtn.textContent = "提交中...";
const r = await rpcCall("api_submit_feedback", {
p_category: fbCategory,
p_content: content,
p_grade: fbCategory === "subject" ? fbGrade : "",
p_contact: contact,
p_token: (authState && authState.token) ? authState.token : null,
p_device_id: typeof getOrCreateDeviceId === "function" ? getOrCreateDeviceId() : ""
});
fbBtn.disabled = false;
fbBtn.textContent = "📨 提交反馈";
if (!r.ok) { msg.textContent = r.error || "提交失败，请稍后重试"; msg.className = "form-msg err"; return; }
msg.textContent = "✅ 感谢你的反馈！作者已收到，会尽快查看并安排更新。";
msg.className = "form-msg ok";
if (ta) ta.value = "";
if (fbCnt) fbCnt.textContent = "0 / 500";
});
}
const DEV_FALLBACKS = {
freshman: [],
sophomore: GRADE_CATALOG.sophomore.filter(x => x.dev),
junior: GRADE_CATALOG.junior.filter(x => x.dev)
};
window.applyDynamicCatalogToHub = function (modules) {
if (!Array.isArray(modules) || !modules.length) return;
const courseMap = {};
const gradeCourses = { freshman: [], sophomore: [], junior: [] };
modules.forEach(m => {
COURSE_LABELS[m.course_id] = m.course_short || m.course_title;
if (!courseMap[m.course_id]) {
courseMap[m.course_id] = {
courseId: m.course_id, subject: m.module_key, grade: m.grade || "freshman",
title: m.course_title, desc: m.course_desc || "", ribbon: m.course_ribbon || "",
ribbonCls: m.course_ribbon_cls || "", modules: [], pills: []
};
if (gradeCourses[m.grade]) gradeCourses[m.grade].push(courseMap[m.course_id]);
}
const c = courseMap[m.course_id];
c.modules.push(m.module_key);
c.pills.push(`${m.total_count || 0} ${m.is_essay ? "道导图" : "题"} · ${m.module_short}`);
});
["freshman", "sophomore", "junior"].forEach(g => {
const live = gradeCourses[g] || [];
GRADE_CATALOG[g] = live.concat(DEV_FALLBACKS[g] || []);
const gBtn = document.querySelector(`.grade-tab[data-grade="${g}"]`);
if (gBtn) {
const name = g === "freshman" ? "大一" : g === "sophomore" ? "大二" : "大三";
gBtn.innerHTML = live.length ? `${name}<span class="grade-tab-tag">${live.length}科已上线</span>` : name;
}
});
WRONG_MODULES.length = 0;
UNLOCK_MODULES.length = 0;
let sumTotal = 0;
modules.forEach(m => {
sumTotal += Number(m.total_count || 0);
WRONG_MODULES.push({
key: m.module_key, course: m.course_id, name: m.module_short || m.module_label,
icon: m.icon || "📘", iconBg: m.icon_bg || "#e8effa",
desc: m.wrong_desc || (m.is_essay ? "标记为「重点再背」的核心考点" : "错题汇总，一键专项重刷"),
isEssay: Boolean(m.is_essay)
});
UNLOCK_MODULES.push({ key: m.module_key, label: m.module_label || m.module_short, prefix: (m.code_prefix || "MX") + "-" });
});
const fltBar = document.getElementById("wrongFiltersBar");
if (fltBar) {
const seen = new Set();
const btns = [`<button class="wrong-flt-btn ${wrongFilter === "all" ? "active" : ""}" type="button" data-wrong-flt="all">全部模块</button>`];
modules.forEach(m => {
if (seen.has(m.course_id)) return; seen.add(m.course_id);
const lbl = (m.course_short || m.course_title).replace(/^\S+\s+/, "");
btns.push(`<button class="wrong-flt-btn ${wrongFilter === m.course_id ? "active" : ""}" type="button" data-wrong-flt="${m.course_id}">${escapeHtml(lbl)}</button>`);
});
btns.push(`<button class="wrong-flt-btn ${wrongFilter === "has_wrong" ? "active" : ""}" type="button" data-wrong-flt="has_wrong">仅看待复习</button>`);
fltBar.innerHTML = btns.join("");
fltBar.querySelectorAll(".wrong-flt-btn[data-wrong-flt]").forEach(btn => {
btn.addEventListener("click", () => {
wrongFilter = btn.dataset.wrongFlt;
if (typeof saveSessionView === "function") saveSessionView({ wrongFilter });
renderWrongHubView();
});
});
}
const livePill = document.querySelector(".home-live-pill span:last-child");
if (livePill && sumTotal > 0) livePill.textContent = `${sumTotal}+ 题与导图已收录 · 覆盖 ${Object.keys(courseMap).length} 门学科 · 持续更新中`;
renderHubViews();
};
const VALID_VIEWS = ["home", "subjects", "wrong", "mine", "practice"];
const hasExplicitHash = Boolean(location.hash && location.hash.length > 1);
const restored = (!hasExplicitHash && typeof readSessionView === "function") ? readSessionView() : null;
if (restored) {
if (restored.activeGrade && GRADE_CATALOG[restored.activeGrade]) activeGrade = restored.activeGrade;
if (restored.wrongFilter && typeof restored.wrongFilter === "string") wrongFilter = restored.wrongFilter;
if (restored.practiceOrigin && typeof restored.practiceOrigin === "string") practiceOrigin = restored.practiceOrigin;
if (restored.prevMainView && VALID_VIEWS.includes(restored.prevMainView)) prevMainView = restored.prevMainView;
}
const initView = (restored && VALID_VIEWS.includes(restored.view))
? restored.view
: (document.body.dataset.view || (document.body.classList.contains("view-home") ? "home" : "practice"));
switchView(initView, { instant: true, preserveScroll: true });
renderHomeSubjectsRail();
if (initView !== "practice" || !authState || !authState.token || (window.LOADED_FULL_MODULES && window.LOADED_FULL_MODULES[state.subject])) {
if (typeof flushPendingScrollRestore === "function") flushPendingScrollRestore();
}
})();
