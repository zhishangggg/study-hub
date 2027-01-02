function getCurrentSubjectQuestions() {
return QUESTIONS_BY_SUBJECT[state.subject] || [];
}
function getBaseScopeQuestions() {
const all = getCurrentSubjectQuestions();
if (state.scope === "all") return all.slice();
if (state.scope === "wrong") return all.filter(q => state.wrongSet[q.uid] || state.wrongViewKeep[q.uid]);
if (state.scope === "orig_wrong") return all.filter(q => q.origTag === "原错题");
if (state.scope === "mcq_only") return all.filter(q => q.type === "mcq");
if (state.scope === "multi_only") return all.filter(q => q.type === "multi");
if (state.scope === "tf_only") return all.filter(q => q.type === "tf");
if (state.scope === "calc_only") return all.filter(q => q.type === "calc");
if (state.scope === "mastered") return all.filter(q => state.answers[q.uid] === "SELF_OK");
if (state.scope === "unmastered") return all.filter(q => state.answers[q.uid] !== "SELF_OK");
if (state.scope.startsWith("ch")) {
const cid = parseInt(state.scope.slice(2), 10);
return all.filter(q => q.chapterId === cid);
}
return all.slice();
}
function getDisplayQuestions() {
let list = getBaseScopeQuestions();
if (state.onlyUnanswered) {
list = list.filter(q => isEssaySubject(state.subject) ? state.answers[q.uid] !== "SELF_OK" : !state.answers[q.uid]);
}
if (state.shuffle) {
const allSubj = getCurrentSubjectQuestions();
if (!state.shuffleOrders[state.subject] || state.shuffleOrders[state.subject].length !== allSubj.length) {
state.shuffleOrders[state.subject] = allSubj.map(q => q.uid).sort(() => Math.random() - 0.5);
}
const orderMap = new Map(state.shuffleOrders[state.subject].map((u, i) => [u, i]));
list.sort((a, b) => (orderMap.get(a.uid) ?? 0) - (orderMap.get(b.uid) ?? 0));
}
return list;
}
function getScopeName() {
const subj = SUBJECTS[state.subject];
if (state.scope === "all") return state.subject === "econ_exam" ? "完整真题卷" : `全部 ${subj.chapters.length} 章`;
if (state.scope === "wrong") {
if (state.subject === "history") return "历史错题本";
if (isEssaySubject(state.subject)) return "重点再背大题";
if (state.subject === "daofa") return "道法错题本";
if (state.subject === "econ_exam") return "真题错题本";
return "微观经济错题本";
}
if (state.scope === "orig_wrong") return "原卷历史错题";
if (state.scope === "mcq_only") return "仅单项选择题";
if (state.scope === "multi_only") return "仅多项选择题";
if (state.scope === "tf_only") return "仅判断题";
if (state.scope === "calc_only") return "仅计算题大题";
if (state.scope === "mastered") return "已背熟大题";
if (state.scope === "unmastered") return "未背熟大题";
const cid = parseInt(state.scope.slice(2), 10);
const ch = subj.chapters.find(c => c.id === cid);
if (!ch) return "全部";
if (state.subject === "econ_exam") return `第 ${cid} 部分`;
if (state.subject === "xigai_essay") return `第 ${cid} 专题`;
return cid === 0 ? "绪论" : `第 ${cid} 章`;
}
const COURSES = {
history_group: {
label: "近现代史",
branches: [
{ id: "history", subject: "history", scope: "all", label: "📝 客观单选", count: 431 },
{ id: "essay", subject: "essay", scope: "all", label: "🧠 大题思维导图", count: 28 }
]
},
econ_group: {
label: "微观经济",
branches: [
{ id: "econ_all", subject: "econ", scope: "all", label: "📘 综合练习", count: 104 },
{ id: "econ_mcq", subject: "econ", scope: "mcq_only", label: "📝 单选题", count: 94 },
{ id: "econ_calc", subject: "econ", scope: "calc_only", label: "🧮 计算大题", count: 10 },
{ id: "econ_exam", subject: "econ_exam", scope: "all", label: "📄 往年真题卷", count: 34 }
]
},
daofa_group: {
label: "道德与法治",
branches: [
{ id: "daofa", subject: "daofa", scope: "all", label: "📝 客观题库", count: 209 },
{ id: "daofa_essay", subject: "daofa_essay", scope: "all", label: "🗺️ 大题思维导图", count: 71 }
]
},
yuwen_group: {
label: "大学语文",
branches: [
{ id: "yuwen_essay", subject: "yuwen_essay", scope: "all", label: "📖 复习提纲导图", count: 24 }
]
},
python_group: {
label: "Python 基础",
branches: [
{ id: "python_essay", subject: "python_essay", scope: "all", label: "🐍 全 11 章思维导图", count: 21 }
]
},
xigai_group: {
label: "习概（大二）",
branches: [
{ id: "xigai_essay", subject: "xigai_essay", scope: "all", label: "🏛️ 重中之重导图", count: 6 }
]
}
};
const lastSubByCourse = {
history_group: { subject: "history", scope: "all" },
econ_group: { subject: "econ", scope: "all" },
daofa_group: { subject: "daofa", scope: "all" },
yuwen_group: { subject: "yuwen_essay", scope: "all" },
python_group: { subject: "python_essay", scope: "all" },
xigai_group: { subject: "xigai_essay", scope: "all" }
};
function applyDynamicCatalogToCourses(modules) {
if (!Array.isArray(modules) || !modules.length) return;
const byCourse = {};
modules.forEach(m => {
const cid = m.course_id || (m.module_key + "_group");
if (!byCourse[cid]) byCourse[cid] = { label: (m.course_short || m.course_title || cid).replace(/^\S+\s+/, ""), items: [] };
byCourse[cid].items.push(m);
});
Object.keys(byCourse).forEach(cid => {
if (cid === "econ_group") return;
const group = byCourse[cid];
COURSES[cid] = {
label: group.label,
branches: group.items.map(m => ({ id: m.module_key, subject: m.module_key, scope: "all", label: m.branch_label || m.module_label, count: m.total_count || 0 }))
};
if (!lastSubByCourse[cid] && group.items[0]) lastSubByCourse[cid] = { subject: group.items[0].module_key, scope: "all" };
});
}
window.applyDynamicCatalogToCourses = applyDynamicCatalogToCourses;
function getCourseIdForSubject(subj) {
const dm = (window.DYNAMIC_CATALOG_MAP || {})[subj];
if (dm && dm.course_id) return dm.course_id;
if (subj === "history" || subj === "essay") return "history_group";
if (subj === "econ" || subj === "econ_exam") return "econ_group";
if (subj === "yuwen_essay") return "yuwen_group";
if (subj === "python_essay") return "python_group";
if (subj === "xigai_essay") return "xigai_group";
return "daofa_group";
}
function renderSubnav() {
const courseId = getCourseIdForSubject(state.subject);
const course = COURSES[courseId];
const box = document.getElementById("subnavTabs");
if (!box || !course) return;
box.innerHTML = `<span class="subnav-label">${course.label} ▸</span>` + course.branches.map(br => {
const isActive = courseId === "econ_group"
? (br.subject === "econ_exam"
? state.subject === "econ_exam"
: (state.subject === "econ" && (br.scope === "all" ? (state.scope !== "mcq_only" && state.scope !== "calc_only") : state.scope === br.scope)))
: (state.subject === br.subject);
const unlocked = Boolean(authState && authState.unlocks && authState.unlocks[br.subject]);
const showLock = !(courseId === "econ_group" && br.subject === "econ" && br.scope !== "all");
const prefix = showLock ? (unlocked ? "✅ " : "🔒 ") : "";
return `<button class="subnav-tab ${isActive ? "active" : ""}" data-sub-subject="${br.subject}" data-sub-scope="${br.scope}" type="button"><span>${br.label}</span><span class="subject-count">${prefix}${br.count}</span></button>`;
}).join("");
box.querySelectorAll(".subnav-tab").forEach(btn => {
btn.addEventListener("click", () => {
const nextSubj = btn.dataset.subSubject;
const nextScope = btn.dataset.subScope;
if (nextSubj === state.subject && nextScope === state.scope) return;
state.subject = nextSubj;
state.scope = nextScope;
state.examSubmitted = false;
state.wrongViewKeep = {};
state.focusedUid = null;
lastSubByCourse[courseId] = { subject: nextSubj, scope: nextScope };
savePrefs();
renderAll();
if (typeof ensureModuleBankLoaded === "function") ensureModuleBankLoaded(nextSubj);
if (typeof triggerContentSwap === "function") triggerContentSwap();
window.scrollTo({ top: 0, behavior: "smooth" });
});
});
}
function renderSubjectChrome() {
document.body.dataset.subject = state.subject;
const subj = SUBJECTS[state.subject];
const isEssay = isEssaySubject(state.subject);
const courseId = getCourseIdForSubject(state.subject);
lastSubByCourse[courseId] = {
subject: state.subject,
scope: courseId === "econ_group" ? (state.scope === "mcq_only" || state.scope === "calc_only" ? state.scope : "all") : "all"
};
if (!document.body.classList.contains("view-home")) {
document.title = `${subj.shortName} · 期末速成 Study Hub`;
}
document.getElementById("printTitle").textContent = subj.printTitle;
document.getElementById("lblOrigTag").style.display = state.subject === "history" ? "inline-flex" : "none";
document.getElementById("quizModeTabs").style.display = isEssay ? "none" : "flex";
document.getElementById("essayModeTabs").style.display = isEssay ? "flex" : "none";
document.getElementById("lblStat1").textContent = isEssay ? "已标记" : "已答";
document.getElementById("lblStat2").textContent = isEssay ? "已背熟" : "答对";
document.getElementById("lblStat3").textContent = isEssay ? "重点再背" : "答错";
document.getElementById("sheetCardTitleText").textContent = isEssay ? "背诵目录" : "答题卡";
document.getElementById("btnExpandSheet").textContent = isEssay ? "全屏目录" : "展开全卡";
document.getElementById("btnEdgeSheet").textContent = isEssay ? "背诵目录" : "答题卡";
const drawerSheetTab = document.querySelector('[data-drawer-tab="sheet"]');
if (drawerSheetTab) drawerSheetTab.textContent = isEssay ? "背诵目录" : "答题卡";
const egCard = document.getElementById("examGuideCard");
if (egCard) {
const eg = subj && subj.examGuide;
if (eg && Array.isArray(eg.items) && eg.items.length) {
egCard.innerHTML = `<div class="exam-guide-head"><span class="exam-guide-title">${escapeHtml(eg.title || "📋 考试题型与分值分布")}</span></div><div class="exam-guide-pills">${eg.items.map(it => `<span class="exam-guide-pill">${escapeHtml(it)}</span>`).join("")}</div>`;
egCard.style.display = "block";
} else {
egCard.style.display = "none";
egCard.innerHTML = "";
}
}
document.getElementById("lblUnanswered").textContent = isEssay ? "仅看未背熟" : "仅看未答题目";
document.getElementById("btnResetScope").textContent = isEssay ? "重置本范围标记" : "重做当前范围";
document.querySelectorAll(".subject-tab[data-course]").forEach(btn => {
btn.classList.toggle("active", btn.dataset.course === courseId);
});
renderSubnav();
if (typeof updatePracticeHeaderNav === "function") updatePracticeHeaderNav();
updateThemeColor();
if (typeof updateAuthUI === 'function') updateAuthUI();
}
function renderSidebar() {
const listEl = document.getElementById("chapterList");
const subj = SUBJECTS[state.subject];
const allSubj = getCurrentSubjectQuestions();
const wrongCount = allSubj.filter(q => state.wrongSet[q.uid]).length;
let items = [];
if (state.subject === "history") {
const origWrongCount = allSubj.filter(q => q.origTag === "原错题").length;
items = [
{ key: "all", label: `全部 ${subj.chapters.length} 章练习`, count: allSubj.length },
{ key: "wrong", label: "历史错题本（含原错题）", count: wrongCount },
{ key: "orig_wrong", label: "原 PDF 错题专项", count: origWrongCount },
];
} else if (isEssaySubject(state.subject)) {
const masteredCount = allSubj.filter(q => state.answers[q.uid] === "SELF_OK").length;
const unmasteredCount = allSubj.length - masteredCount;
items = [
{ key: "all", label: `全部 ${subj.chapters.length} 章大题导图`, count: allSubj.length },
{ key: "wrong", label: "🔥 重点再背（生疏本）", count: wrongCount },
{ key: "unmastered", label: "⏳ 尚未背熟", count: unmasteredCount },
{ key: "mastered", label: "✅ 已背熟", count: masteredCount },
];
} else if (state.subject === "daofa") {
const mcqCount = allSubj.filter(q => q.type === "mcq").length;
const multiCount = allSubj.filter(q => q.type === "multi").length;
const tfCount = allSubj.filter(q => q.type === "tf").length;
items = [
{ key: "all", label: `全部 ${subj.chapters.length} 章客观题`, count: allSubj.length },
{ key: "wrong", label: "道法错题本", count: wrongCount },
{ key: "mcq_only", label: "仅单项选择题", count: mcqCount },
{ key: "multi_only", label: "仅多项选择题", count: multiCount },
{ key: "tf_only", label: "仅判断题", count: tfCount },
];
} else if (state.subject === "econ_exam") {
items = [
{ key: "all", label: "完整真题卷（全 5 大题）", count: allSubj.length },
{ key: "wrong", label: "真题错题本", count: wrongCount },
];
} else {
const mcqCount = allSubj.filter(q => q.type === "mcq").length;
const calcCount = allSubj.filter(q => q.type === "calc").length;
items = [
{ key: "all", label: `全部 ${subj.chapters.length} 章练习`, count: allSubj.length },
{ key: "wrong", label: "微观经济错题本", count: wrongCount },
{ key: "mcq_only", label: "仅单项选择题", count: mcqCount },
{ key: "calc_only", label: "仅计算题（大题）", count: calcCount },
];
}
subj.chapters.forEach(ch => {
const cn = CN_NUMS[ch.id - 1] || String(ch.id);
const chLabel = state.subject === "econ_exam"
? `第${cn}部分`
: state.subject === "xigai_essay"
? `第${cn}专题`
: (ch.id === 0 ? "绪论" : `第${cn}章`);
const sub = ch.title.replace(/^(绪论|第[一二三四五六七八九十]+(章|部分|专题))\s*/, "").replace(/（.*）/, "");
items.push({
key: `ch${ch.id}`,
label: chLabel,
sub,
count: ch.questions.length
});
});
listEl.innerHTML = items.map(it => `
<button class="ch-item ${state.scope === it.key ? "active" : ""}" data-scope="${it.key}">
<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${it.sub ? it.label + " " + it.sub : it.label}">
${it.label}${it.sub ? ` · ${it.sub}` : ""}
</span>
<span class="ch-badge">${it.count}</span>
</button>
`).join("");
listEl.querySelectorAll(".ch-item").forEach(btn => {
btn.addEventListener("click", () => {
state.scope = btn.dataset.scope;
state.examSubmitted = false;
state.wrongViewKeep = {};
closeMobileDrawer();
renderAll();
window.scrollTo({ top: 0, behavior: "smooth" });
});
});
const scopeQs = getBaseScopeQuestions();
let answered = 0, correct = 0, wrong = 0;
const reveal = state.mode === "practice" || state.mode === "study" || state.examSubmitted;
scopeQs.forEach(q => {
const a = state.answers[q.uid];
if (a) {
answered++;
if (reveal) {
if (isAnswerCorrect(q, a)) correct++;
else wrong++;
}
}
});
document.getElementById("scopeLabel").textContent = `${getScopeName()}（${scopeQs.length}题）`;
document.getElementById("statAnswered").textContent = answered;
document.getElementById("statCorrect").textContent = reveal ? correct : "-";
document.getElementById("statWrong").textContent = reveal ? wrong : "-";
const mScope = document.getElementById("mobileScopeText");
const mStat = document.getElementById("mobileStatText");
if (mScope) mScope.innerHTML = `<strong>${escapeHtml(getScopeName())}</strong>（${scopeQs.length}题）`;
if (mStat) {
if (isEssaySubject(state.subject)) {
mStat.innerHTML = `<span style="color:var(--ok)">已背熟 <strong>${correct}</strong></span> · <span style="color:var(--bad)">重点 ${wrong}</span>`;
} else {
mStat.innerHTML = `已答 <strong>${answered}</strong> · <span style="color:var(--ok)">对 ${reveal ? correct : "-"}</span> · <span style="color:var(--bad)">错 ${reveal ? wrong : "-"}</span>`;
}
}
}
function escapeHtml(str) {
return String(str)
.replace(/&/g, "&amp;")
.replace(/</g, "&lt;")
.replace(/>/g, "&gt;")
.replace(/"/g, "&quot;");
}
function renderRichText(raw, uid, bi, ii, isClozeMode) {
let kIdx = 0;
return escapeHtml(raw).replace(/\{\{([^}]+)\}\}/g, (_, kw) => {
const key = `${uid}-b${bi}-i${ii}-k${kIdx++}`;
if (!isClozeMode) {
return `<span class="kw-hl">${kw}</span>`;
}
const opened = Boolean(state.essayClozeOpen[key]);
return `<button type="button" class="kw-blank ${opened ? "revealed" : ""}" data-cloze="${key}" data-uid="${uid}">${kw}</button>`;
});
}
function renderQuestions() {
const qs = getDisplayQuestions();
const container = document.getElementById("questionContainer");
const sheetGrid = document.getElementById("sheetGrid");
const isStudy = state.mode === "study";
const reveal = state.mode === "practice" || isStudy || state.examSubmitted;
document.getElementById("sheetCount").textContent = `共 ${qs.length} 题`;
document.getElementById("printSubtitle").textContent = `范围：${getScopeName()} · 共 ${qs.length} 题`;
const isEssaySubj = isEssaySubject(state.subject);
const isWrongScope = !isEssaySubj && (state.scope === "wrong" || state.scope === "orig_wrong");
const wrongBanner = document.getElementById("wrongBanner");
wrongBanner.style.display = isWrongScope ? "flex" : "none";
if (isWrongScope) {
const keepCount = Object.keys(state.wrongViewKeep).length;
const btnRefresh = document.getElementById("btnRefreshWrongList");
btnRefresh.style.display = (state.scope === "wrong" && keepCount > 0) ? "inline-block" : "none";
document.getElementById("btnStudyWrongList").textContent = isStudy ? "✏️ 切回刷题重做" : "📖 背这些错题（看答案）";
}
document.getElementById("studyBanner").style.display = (!isEssaySubj && isStudy) ? "flex" : "none";
document.getElementById("examBanner").style.display = (!isEssaySubj && state.mode === "exam" && !state.examSubmitted) ? "flex" : "none";
document.getElementById("btnSubmitExam").style.display = (!isEssaySubj && state.mode === "exam" && !state.examSubmitted) ? "inline-block" : "none";
const resultBanner = document.getElementById("resultBanner");
if (state.mode === "exam" && state.examSubmitted) {
const scopeQs = getBaseScopeQuestions();
let ok = 0, done = 0;
scopeQs.forEach(q => {
const a = state.answers[q.uid];
if (a) {
done++;
if (isAnswerCorrect(q, a)) ok++;
}
});
const pct = scopeQs.length ? Math.round((ok / scopeQs.length) * 1000) / 10 : 0;
document.getElementById("resultScore").textContent = `${pct} 分`;
document.getElementById("resultDetail").innerHTML = `共 <strong>${scopeQs.length}</strong> 题，已答/自评 <strong>${done}</strong> 题，答对 <strong style="color:var(--ok)">${ok}</strong> 题，答错/未答 <strong style="color:var(--bad)">${scopeQs.length - ok}</strong> 题。`;
resultBanner.style.display = "flex";
} else {
resultBanner.style.display = "none";
}
if (qs.length === 0) {
state.focusedUid = null;
container.innerHTML = `<div class="empty-state">当前筛选条件下暂无题目。${state.scope === "wrong" ? "（本学科目前没有错题，继续保持！）" : ""}</div>`;
sheetGrid.innerHTML = "";
return;
}
if (!state.focusedUid || !qs.some(q => q.uid === state.focusedUid)) {
state.focusedUid = qs[0].uid;
}
const modalGrid = document.getElementById("sheetModalGrid");
const modalTitle = document.getElementById("sheetModalTitle");
sheetGrid.classList.toggle("essay-index-list", isEssaySubj);
if (modalGrid) modalGrid.classList.toggle("essay-index-list", isEssaySubj);
const sheetHtml = qs.map((q, idx) => {
const a = state.answers[q.uid];
if (isEssaySubj) {
let cls = "essay-index-item";
let icon = "";
if (a === "SELF_OK") { cls += " correct"; icon = "✅ "; }
else if (a === "SELF_BAD") { cls += " wrong"; icon = "🔥 "; }
return `<button class="${cls}" data-jump="${q.uid}" title="${escapeHtml(q.title)}"><span class="essay-index-num">${idx + 1}.</span><span class="essay-index-text">${icon}${escapeHtml(q.title)}</span></button>`;
}
let cls = "sheet-dot" + (q.type === "calc" ? " calc-dot" : "");
if (a) {
if (reveal) cls += (isAnswerCorrect(q, a) ? " correct" : " wrong");
else cls += " answered";
}
return `<button class="${cls}" data-jump="${q.uid}" title="第 ${idx + 1} 题${q.type === "calc" ? "（计算题）" : ""}">${idx + 1}</button>`;
}).join("");
sheetGrid.innerHTML = sheetHtml;
if (modalGrid) modalGrid.innerHTML = sheetHtml;
if (modalTitle) {
modalTitle.textContent = isEssaySubj
? `${SUBJECTS[state.subject].shortName} · ${getScopeName()} 背诵目录（共 ${qs.length} 题）`
: `${SUBJECTS[state.subject].shortName} · ${getScopeName()} 答题卡（共 ${qs.length} 题）`;
}
sheetGrid.querySelectorAll("[data-jump]").forEach(btn => {
btn.addEventListener("click", () => {
closeMobileDrawer();
setFocusedQuestion(btn.dataset.jump, true);
});
});
if (modalGrid) {
modalGrid.querySelectorAll("[data-jump]").forEach(btn => {
btn.addEventListener("click", () => {
document.getElementById("sheetModalBackdrop").classList.remove("open");
setFocusedQuestion(btn.dataset.jump, true);
});
});
}
container.innerHTML = qs.map((q, idx) => {
const userAns = state.answers[q.uid];
const isAnswered = Boolean(userAns);
const isFocused = state.focusedUid === q.uid;
const origNoStr = (q.origNo && q.type === "mcq") ? ` · 原第${q.origNo}题` : "";
const chShort = q.chapterTitle.split(" ")[0];
const inWrong = Boolean(state.wrongSet[q.uid]);
const pinBtnHtml = `<button class="mini-btn ${inWrong ? "pinned" : ""}" data-pin-wrong="${q.uid}" type="button" title="${inWrong ? "点击移出错题本" : "点击加入错题本"}">${inWrong ? "★ 错题本中" : "+ 加错题本"}</button>`;
const redoBtnHtml = (isAnswered && !isStudy && !(state.mode === "exam" && state.examSubmitted))
? `<button class="mini-btn" data-redo-one="${q.uid}" type="button" title="清空本题已选答案重新做">↺ 重做</button>`
: "";
if (q.type === "essay") {
const isCloze = state.essayMode === "cloze";
const isSkeleton = state.essayMode === "skeleton";
const statusBadge = userAns === "SELF_OK"
? `<span class="q-tag" style="background:var(--ok-bg);border-color:#a9dec0;color:var(--ok);">✅ 已背熟</span>`
: userAns === "SELF_BAD"
? `<span class="q-tag orig-wrong">🔥 重点再背</span>`
: `<span class="q-tag">待背诵</span>`;
const branchesHtml = q.branches.map((br, bi) => {
const bKey = `${q.uid}-b${bi}`;
const collapsed = (bKey in state.essayCollapsed) ? state.essayCollapsed[bKey] : isSkeleton;
const toneCls = `tone-${br.tone || "blue"}`;
const leavesHtml = br.items.map((it, ii) =>
`<div class="mm-leaf">${renderRichText(it, q.uid, bi, ii, isCloze)}</div>`
).join("");
return `
<div class="mm-branch ${toneCls} ${collapsed ? "collapsed" : ""}" data-branch-key="${bKey}">
<button type="button" class="mm-branch-head" data-toggle-branch="${bKey}">
<span class="mm-branch-title"><span class="mm-branch-dot"></span><span>${escapeHtml(br.label)}</span></span>
<span class="mm-branch-chev">▾</span>
</button>
<div class="mm-leaves">${leavesHtml}</div>
</div>
`;
}).join("");
const clozeCtrlHtml = isCloze
? `<button type="button" class="btn" data-essay-reveal-all="${q.uid}">👁 揭晓本题全部空</button>
<button type="button" class="btn" data-essay-hide-all="${q.uid}">🙈 重新盖住</button>`
: `<button type="button" class="btn" data-essay-expand-all="${q.uid}">全部展开</button>
<button type="button" class="btn" data-essay-fold-all="${q.uid}">只看一级主干</button>`;
return `
<article class="q-card ${isFocused ? "focused" : ""}" id="card-${q.uid}" data-uid="${q.uid}">
<div class="q-meta">
<span>第 ${idx + 1} 题 · ${chShort} 大题 ${q.no}</span>
<span class="q-meta-right">${statusBadge}</span>
</div>
<p class="q-stem">${idx + 1}. ${escapeHtml(q.title)}</p>
${q.mnemonic ? `<div class="mm-mnemonic">⚡ ${escapeHtml(q.mnemonic)}</div>` : ""}
<div class="mm-tree">${branchesHtml}</div>
<div class="mm-footer">
<div class="mm-footer-left">${clozeCtrlHtml}</div>
<div class="mm-footer-right">
<button type="button" class="btn btn-ok ${userAns === "SELF_OK" ? "active" : ""}" data-calc-grade="${q.uid}" data-val="SELF_OK">✅ 已背熟</button>
<button type="button" class="btn btn-danger ${userAns === "SELF_BAD" ? "active" : ""}" data-calc-grade="${q.uid}" data-val="SELF_BAD">🔥 重点再背</button>
</div>
</div>
</article>
`;
}
if (q.type === "calc") {
const showSol = isStudy || state.examSubmitted || Boolean(state.revealedCalc[q.uid]);
const draftVal = state.calcDrafts[q.uid] || "";
const selfStatusHtml = userAns === "SELF_OK"
? `<span style="color:var(--ok);font-weight:700;font-size:12.5px;">已自评：做对了</span>`
: userAns === "SELF_BAD"
? `<span style="color:var(--bad);font-weight:700;font-size:12.5px;">已记入错题本</span>`
: "";
const toggleDisabled = (state.mode === "exam" && !state.examSubmitted);
const tagLabel = q.tag || "计算大题";
const diagramHtml = q.diagram === "pc_short_run" ? `
<div class="calc-diagram-box">
<svg viewBox="0 0 760 270" width="760" height="270" xmlns="http://www.w3.org/2000/svg" aria-label="完全竞争厂商短期均衡示意图">
  <rect x="0" y="0" width="760" height="270" fill="#ffffff"/>
  <text x="185" y="20" text-anchor="middle" font-size="13" font-weight="700" fill="#1e293b">（1）利润最大化均衡：MR = SMC（且 SMC 上升）</text>
  <line x1="48" y1="230" x2="345" y2="230" stroke="#334155" stroke-width="1.6"/>
  <line x1="48" y1="230" x2="48" y2="38" stroke="#334155" stroke-width="1.6"/>
  <text x="350" y="234" font-size="12" fill="#334155">Q</text>
  <text x="36" y="42" font-size="12" fill="#334155">P,C</text>
  <text x="34" y="242" font-size="11" fill="#64748b">O</text>
  <line x1="48" y1="115" x2="330" y2="115" stroke="#0b4f5c" stroke-width="2"/>
  <text x="334" y="119" font-size="11" font-weight="700" fill="#0b4f5c">d (P=AR=MR)</text>
  <text x="24" y="119" font-size="11" font-weight="700" fill="#0b4f5c">P*</text>
  <path d="M 85 165 Q 130 215 175 165 T 275 55" fill="none" stroke="#dc2626" stroke-width="2.2"/>
  <text x="280" y="60" font-size="11.5" font-weight="700" fill="#dc2626">SMC</text>
  <circle cx="222" cy="115" r="4" fill="#0b4f5c"/>
  <text x="229" y="108" font-size="12" font-weight="700" fill="#0b4f5c">E</text>
  <line x1="222" y1="115" x2="222" y2="230" stroke="#94a3b8" stroke-dasharray="4 3" stroke-width="1.2"/>
  <text x="216" y="245" font-size="11" font-weight="700" fill="#0b4f5c">Q*</text>
  <line x1="150" y1="115" x2="150" y2="230" stroke="#cbd5e1" stroke-dasharray="3 3" stroke-width="1"/>
  <text x="143" y="245" font-size="11" fill="#64748b">Q₁</text>
  <text x="128" y="260" font-size="10.5" fill="#15803d">MR&gt;SMC 增产→</text>
  <line x1="265" y1="73" x2="265" y2="230" stroke="#cbd5e1" stroke-dasharray="3 3" stroke-width="1"/>
  <text x="259" y="245" font-size="11" fill="#64748b">Q₂</text>
  <text x="235" y="260" font-size="10.5" fill="#b91c1c">←MR&lt;SMC 减产</text>
  <text x="565" y="20" text-anchor="middle" font-size="13" font-weight="700" fill="#1e293b">（2）短期均衡五种情形（P₁～P₅）</text>
  <line x1="420" y1="230" x2="735" y2="230" stroke="#334155" stroke-width="1.6"/>
  <line x1="420" y1="230" x2="420" y2="38" stroke="#334155" stroke-width="1.6"/>
  <text x="740" y="234" font-size="12" fill="#334155">Q</text>
  <text x="408" y="42" font-size="12" fill="#334155">P,C</text>
  <path d="M 455 170 Q 535 215 620 175 T 695 130" fill="none" stroke="#2563eb" stroke-width="2"/>
  <text x="698" y="134" font-size="11" font-weight="700" fill="#2563eb">AVC</text>
  <path d="M 455 95 Q 555 182 655 110 T 705 68" fill="none" stroke="#7c3aed" stroke-width="2"/>
  <text x="708" y="72" font-size="11" font-weight="700" fill="#7c3aed">SAC</text>
  <path d="M 465 185 Q 505 225 545 191 Q 585 152 630 55" fill="none" stroke="#dc2626" stroke-width="2.2"/>
  <text x="634" y="60" font-size="11" font-weight="700" fill="#dc2626">SMC</text>
  <line x1="420" y1="78" x2="700" y2="78" stroke="#15803d" stroke-width="1.2" stroke-dasharray="3 2"/>
  <text x="398" y="82" font-size="10.5" font-weight="700" fill="#15803d">P₅</text>
  <text x="645" y="74" font-size="10" fill="#15803d">超额利润(P&gt;SAC)</text>
  <line x1="420" y1="146" x2="700" y2="146" stroke="#0b4f5c" stroke-width="1.3"/>
  <text x="398" y="150" font-size="10.5" font-weight="700" fill="#0b4f5c">P₄</text>
  <circle cx="575" cy="146" r="3.5" fill="#7c3aed"/>
  <text x="582" y="142" font-size="10" fill="#7c3aed">收支相抵点(π=0)</text>
  <line x1="420" y1="168" x2="700" y2="168" stroke="#d97706" stroke-width="1.2" stroke-dasharray="3 2"/>
  <text x="398" y="172" font-size="10.5" font-weight="700" fill="#d97706">P₃</text>
  <text x="615" y="164" font-size="10" fill="#d97706">亏损但继续生产</text>
  <line x1="420" y1="191" x2="700" y2="191" stroke="#b91c1c" stroke-width="1.3"/>
  <text x="398" y="195" font-size="10.5" font-weight="700" fill="#b91c1c">P₂</text>
  <circle cx="545" cy="191" r="3.5" fill="#2563eb"/>
  <text x="552" y="205" font-size="10" fill="#b91c1c">停止营业点(P=min AVC)</text>
  <line x1="420" y1="212" x2="700" y2="212" stroke="#64748b" stroke-width="1.2" stroke-dasharray="3 2"/>
  <text x="398" y="216" font-size="10.5" font-weight="700" fill="#64748b">P₁</text>
  <text x="618" y="224" font-size="10" fill="#64748b">停产(P&lt;AVC)</text>
</svg>
</div>` : "";
const solHtml = showSol ? `
<div class="calc-solution-box">
<div style="font-weight:700;color:var(--primary);margin-bottom:6px;">参考解答步骤：</div>
${diagramHtml}
<div class="calc-solution-steps">${escapeHtml(q.solution)}</div>
<div class="calc-note"><strong>要点解析：</strong>${escapeHtml(q.note)}</div>
</div>
` : "";
return `
<article class="q-card ${isFocused ? "focused" : ""}" id="card-${q.uid}" data-uid="${q.uid}">
<div class="q-meta">
<span>第 ${idx + 1} 题 · ${chShort} ${escapeHtml(tagLabel)} ${q.origNo || ""}</span>
<span class="q-meta-right">
<span class="q-tag calc-tag">${escapeHtml(tagLabel)}</span>
${redoBtnHtml}
${pinBtnHtml}
</span>
</div>
<p class="q-stem">${idx + 1}. ${escapeHtml(q.stem)}</p>
${isStudy ? "" : `<textarea class="calc-draft" data-draft="${q.uid}" placeholder="可在此写出计算过程或最终结果（草稿自动保存在本机）...">${escapeHtml(draftVal)}</textarea>`}
<div class="calc-controls">
${isStudy
? `<span style="font-size:12.5px;color:var(--ok);font-weight:600;">📖 背题模式：已自动展开标准解答与要点解析</span>`
: toggleDisabled
? `<span style="font-size:12.5px;color:var(--muted);">模考中：交卷后自动展开标准步骤</span>`
: `<button class="btn btn-primary" data-toggle-sol="${q.uid}">${showSol ? "收起标准步骤" : "查看标准步骤与解析"}</button>
<button class="btn btn-ok ${userAns === "SELF_OK" ? "active" : ""}" data-calc-grade="${q.uid}" data-val="SELF_OK">✅ 我做对了</button>
<button class="btn btn-danger ${userAns === "SELF_BAD" ? "active" : ""}" data-calc-grade="${q.uid}" data-val="SELF_BAD">❌ 记入错题本</button>
${selfStatusHtml}`
}
</div>
${solHtml}
</article>
`;
}
const isMulti = q.type === "multi";
const isTf = q.type === "tf";
const showFeedback = isStudy || (reveal && (isAnswered || state.examSubmitted));
const isRight = userAns === q.answer;
const draftMulti = state.multiDrafts[q.uid] || "";
const activeChoice = isAnswered ? userAns : draftMulti;
const formatAns = a => {
if (!a) return "";
if (isTf) return a === "T" ? "正确 (T)" : "错误 (F)";
return a;
};
const tagCls = q.origTag === "原错题" ? "orig-wrong" : (q.origTag ? "orig-key" : "");
const origTagHtml = (state.subject === "history" && state.showOrigTag && q.origTag)
? `<span class="q-tag ${tagCls}">${q.origTag}</span>`
: "";
const typeTagHtml = isMulti
? `<span class="q-tag multi-tag">多选题</span>`
: isTf
? `<span class="q-tag tf-tag">判断题</span>`
: ((state.subject === "daofa" || state.subject === "econ_exam") ? `<span class="q-tag mcq-tag">单选题</span>` : "");
const optKeys = isTf ? ["T", "F"] : ["A", "B", "C", "D"];
const optsHtml = q.options.map((opt, oi) => {
const letter = optKeys[oi];
let cls = "opt-btn";
if (showFeedback) {
const inAnswer = isMulti ? q.answer.includes(letter) : (letter === q.answer);
const inUser = !isStudy && activeChoice && (isMulti ? activeChoice.includes(letter) : (letter === activeChoice));
if (inAnswer) cls += " correct";
else if (inUser) cls += " wrong";
} else if (activeChoice && (isMulti ? activeChoice.includes(letter) : (letter === activeChoice))) {
cls += " selected";
}
const btnDisabled = isStudy || (isMulti && state.mode === "practice" && isAnswered);
return `<button class="${cls}" data-uid="${q.uid}" data-ans="${letter}" ${btnDisabled ? "disabled" : ""}><span class="kbd-badge">${oi + 1}</span><span>${escapeHtml(opt)}</span></button>`;
}).join("");
const multiSubmitHtml = (isMulti && state.mode === "practice" && !isAnswered)
? `<div class="multi-submit-bar"><button type="button" class="btn btn-primary" data-submit-multi="${q.uid}" ${draftMulti ? "" : "disabled"}>✅ 确认提交多选${draftMulti ? `（已选：${draftMulti.split("").join("、")}）` : ""}</button><span class="multi-submit-hint">可多选（快捷键 1–4 勾选，回车提交）</span></div>`
: "";
let fbHtml = "";
if (showFeedback) {
let statusText = "";
let fbCls = "ok";
const ansDisp = formatAns(q.answer);
const userDisp = formatAns(userAns);
if (isStudy) {
statusText = `正确答案：${ansDisp}`;
fbCls = "ok";
} else if (!isAnswered) {
statusText = `未作答 · 正确答案：${ansDisp}`;
fbCls = "bad";
} else if (isRight) {
statusText = state.wrongViewKeep[q.uid]
? `回答正确！答案：${ansDisp}（已掌握并移出错题本）`
: `回答正确！答案：${ansDisp}`;
fbCls = "ok";
} else {
statusText = `回答错误（你的选择：${userDisp}）· 正确答案：${ansDisp}`;
fbCls = "bad";
}
const noteHtml = q.note ? `<div class="note-line">解析：${escapeHtml(q.note)}</div>` : "";
fbHtml = `<div class="q-feedback ${fbCls}"><div class="ans-line">${statusText}</div>${noteHtml}</div>`;
}
return `
<article class="q-card ${isFocused ? "focused" : ""}" id="card-${q.uid}" data-uid="${q.uid}">
<div class="q-meta">
<span>第 ${idx + 1} 题 · ${chShort} 第${q.no}题${origNoStr}</span>
<span class="q-meta-right">
${typeTagHtml}
${origTagHtml}
${redoBtnHtml}
${pinBtnHtml}
</span>
</div>
<p class="q-stem">${idx + 1}. ${escapeHtml(q.stem)}</p>
<div class="q-options">${optsHtml}</div>
${multiSubmitHtml}
${fbHtml}
</article>
`;
}).join("");
if (!authState.unlocks[state.subject]) {
const totals = {
history: "431 道全十章单选题与逐题解析",
essay: "28 道全七章大题思维导图与挖空背诵",
econ: "94 道单选 + 10 道计算题与详细步骤",
econ_exam: "34 道往年真题（15 单选 + 10 判断 + 5 名解 + 3 计算 + 1 论述作图）",
daofa: "209 道全七章客观题（单选+多选+判断）与逐题解析",
daofa_essay: "71 道全七章道法大题思维导图与挖空背诵",
xigai_essay: "6 大必背专题大二习概核心重点思维导图与挖空背诵",
yuwen_essay: "24 项大一《大学语文》复习提纲思维导图、必背名句与重点字词精解",
python_essay: "全 11 章 21 道大一《Python 基础（人文类）》思维导图、纠错详解与代码模板"
};
const prefixes = { history: "HS-", essay: "HM-", econ: "EC-", econ_exam: "EE-", daofa: "DF-", daofa_essay: "DM-", xigai_essay: "XG-", yuwen_essay: "YW-", python_essay: "PY-" };
container.insertAdjacentHTML("beforeend", `
<div class="paywall-end-card">
<h3>🔒 以上为免费试刷内容</h3>
<p>完整版包含 <strong>${totals[state.subject] || (((window.DYNAMIC_CATALOG_MAP || {})[state.subject] || {}).total_count + " 题完整内容")}</strong>，支持 1/2/3/4 快捷键、错题重刷、手机电脑 2 台设备云同步。<br/>请使用 <strong>${prefixes[state.subject] || ((((window.DYNAMIC_CATALOG_MAP || {})[state.subject] || {}).code_prefix || "MX") + "-")}</strong> 开头的一次性兑换码解锁本模块。</p>
<button class="btn btn-primary" id="btnEndUnlock" type="button" style="padding:10px 22px;font-size:14.5px;font-weight:700;">🔑 立即登录 / 核销兑换码解锁</button>
</div>
`);
const endBtn = document.getElementById("btnEndUnlock");
if (endBtn) endBtn.addEventListener("click", () => openAuthModal());
}
container.querySelectorAll(".q-card").forEach(card => {
card.addEventListener("click", () => {
if (state.focusedUid !== card.dataset.uid) {
setFocusedQuestion(card.dataset.uid, false);
}
});
});
container.querySelectorAll(".opt-btn").forEach(btn => {
btn.addEventListener("click", e => {
e.stopPropagation();
selectOption(btn.dataset.uid, btn.dataset.ans);
});
});
container.querySelectorAll("[data-submit-multi]").forEach(btn => {
btn.addEventListener("click", e => {
e.stopPropagation();
submitMultiOption(btn.dataset.submitMulti);
});
});
container.querySelectorAll(".calc-draft").forEach(ta => {
ta.addEventListener("input", () => {
state.calcDrafts[ta.dataset.draft] = ta.value;
savePrefs();
});
});
container.querySelectorAll("[data-toggle-sol]").forEach(btn => {
btn.addEventListener("click", e => {
e.stopPropagation();
const uid = btn.dataset.toggleSol;
state.focusedUid = uid;
state.revealedCalc[uid] = !state.revealedCalc[uid];
renderQuestions();
});
});
container.querySelectorAll("[data-pin-wrong]").forEach(btn => {
btn.addEventListener("click", e => {
e.stopPropagation();
const uid = btn.dataset.pinWrong;
if (state.wrongSet[uid]) {
delete state.wrongSet[uid];
if (state.scope === "wrong") state.wrongViewKeep[uid] = true;
} else {
state.wrongSet[uid] = true;
delete state.wrongViewKeep[uid];
}
saveState();
renderSidebar();
renderQuestions();
});
});
container.querySelectorAll("[data-redo-one]").forEach(btn => {
btn.addEventListener("click", e => {
e.stopPropagation();
const uid = btn.dataset.redoOne;
delete state.answers[uid];
delete state.multiDrafts[uid];
delete state.revealedCalc[uid];
state.focusedUid = uid;
saveState();
renderSidebar();
renderQuestions();
});
});
container.querySelectorAll("[data-toggle-branch]").forEach(btn => {
btn.addEventListener("click", e => {
e.stopPropagation();
const key = btn.dataset.toggleBranch;
const box = btn.closest(".mm-branch");
const nowCollapsed = !box.classList.contains("collapsed");
box.classList.toggle("collapsed", nowCollapsed);
state.essayCollapsed[key] = nowCollapsed;
});
});
container.querySelectorAll("[data-cloze]").forEach(btn => {
btn.addEventListener("click", e => {
e.stopPropagation();
const key = btn.dataset.cloze;
const nowOpen = !btn.classList.contains("revealed");
btn.classList.toggle("revealed", nowOpen);
if (nowOpen) state.essayClozeOpen[key] = true;
else delete state.essayClozeOpen[key];
});
});
container.querySelectorAll("[data-essay-reveal-all]").forEach(btn => {
btn.addEventListener("click", e => {
e.stopPropagation();
const uid = btn.dataset.essayRevealAll;
const card = document.getElementById(`card-${uid}`);
if (!card) return;
card.querySelectorAll("[data-cloze]").forEach(b => {
b.classList.add("revealed");
state.essayClozeOpen[b.dataset.cloze] = true;
});
});
});
container.querySelectorAll("[data-essay-hide-all]").forEach(btn => {
btn.addEventListener("click", e => {
e.stopPropagation();
const uid = btn.dataset.essayHideAll;
const card = document.getElementById(`card-${uid}`);
if (!card) return;
card.querySelectorAll("[data-cloze]").forEach(b => {
b.classList.remove("revealed");
delete state.essayClozeOpen[b.dataset.cloze];
});
});
});
container.querySelectorAll("[data-essay-expand-all]").forEach(btn => {
btn.addEventListener("click", e => {
e.stopPropagation();
const uid = btn.dataset.essayExpandAll;
const card = document.getElementById(`card-${uid}`);
if (!card) return;
card.querySelectorAll(".mm-branch").forEach(box => {
box.classList.remove("collapsed");
state.essayCollapsed[box.dataset.branchKey] = false;
});
});
});
container.querySelectorAll("[data-essay-fold-all]").forEach(btn => {
btn.addEventListener("click", e => {
e.stopPropagation();
const uid = btn.dataset.essayFoldAll;
const card = document.getElementById(`card-${uid}`);
if (!card) return;
card.querySelectorAll(".mm-branch").forEach(box => {
box.classList.add("collapsed");
state.essayCollapsed[box.dataset.branchKey] = true;
});
});
});
container.querySelectorAll("[data-calc-grade]").forEach(btn => {
btn.addEventListener("click", e => {
e.stopPropagation();
const uid = btn.dataset.calcGrade;
const val = btn.dataset.val;
state.focusedUid = uid;
state.answers[uid] = val;
state.revealedCalc[uid] = true;
if (val === "SELF_BAD") {
state.wrongSet[uid] = true;
delete state.wrongViewKeep[uid];
} else {
if (state.scope === "wrong" && state.wrongSet[uid]) state.wrongViewKeep[uid] = true;
delete state.wrongSet[uid];
}
saveState();
renderSidebar();
renderQuestions();
});
});
const keyEl = document.getElementById("printAnswerKey");
const mcqParts = [];
const calcParts = [];
qs.forEach((q, idx) => {
if (q.type === "mcq" || q.type === "multi" || q.type === "tf") {
const disp = q.type === "tf" ? (q.answer === "T" ? "正确" : "错误") : q.answer;
mcqParts.push(`${idx + 1}.${disp}`);
} else if (q.type === "calc") {
calcParts.push(`<div style="margin:10px 0;white-space:pre-line;font-size:10pt;"><strong>第 ${idx + 1} 题（计算题）参考解答：</strong>\n${escapeHtml(q.solution)}</div>`);
}
});
const keyRows = [];
for (let i = 0; i < mcqParts.length; i += 10) {
keyRows.push(`<p style="margin:6px 0;font-family:monospace;font-size:10.5pt;">${mcqParts.slice(i, i + 10).join(" &nbsp;&nbsp; ")}</p>`);
}
keyEl.innerHTML = `<h3 style="border-bottom:1px solid #000;padding-bottom:6px;">参考答案（${SUBJECTS[state.subject].shortName} · ${getScopeName()}，共 ${qs.length} 题）</h3>${keyRows.join("")}${calcParts.join("")}`;
}