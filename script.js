"use strict";

const STORAGE_KEY = "vc02-notice-workbench-v1";
const { CATEGORIES, analyzeNotice, publishNotice, filterNotices } = window.NoticeCore;
const { runNoticeTool } = window.NoticeTools;

const seedNotices = [
  { id: "seed-1", title: "本周人工智能讲座", category: "讲座", author: "张老师", date: "2026-10-30", body: "本周五 14:00 在图书馆报告厅举办人工智能讲座，欢迎对大模型应用感兴趣的师生参加。", summary: "周五下午在图书馆报告厅举行人工智能讲座。", evidence: "依据正文中的“讲座”“周五 14:00”“图书馆报告厅”。" },
  { id: "seed-2", title: "课程作业提交提醒", category: "教务", author: "李老师", date: "2026-10-28", body: "《AI氛围编程》第二次报告请于本周日 22:00 前提交，逾期系统将不再接收。", summary: "第二次报告须在本周日 22:00 前提交。", evidence: "依据正文中的“第二次报告”“提交”“本周日 22:00”。" },
  { id: "seed-3", title: "宿舍用电安全检查", category: "生活", author: "后勤服务中心", date: "2026-10-29", body: "本周四将进行宿舍用电安全检查，请勿使用违规电器，并提前整理插线板。", summary: "周四开展宿舍用电安全检查，请勿使用违规电器。", evidence: "依据正文中的“宿舍”“用电安全检查”“违规电器”。" },
  { id: "seed-4", title: "本科生科研立项申报", category: "科研", author: "科研处", date: "2026-10-27", body: "2026 年本科生科研立项申报现已开始，请有意向的同学在下周三前提交项目申请材料。", summary: "本科生科研立项申报启动，下周三前提交材料。", evidence: "依据正文中的“科研立项”“项目申请材料”“下周三”。" },
  { id: "seed-5", title: "期中考试考场安排", category: "教务", author: "教务办", date: "2026-10-26", body: "期中考试考场安排已公布，请同学们携带学生证，提前 15 分钟进入指定考场。", summary: "期中考试考场已公布，请携带学生证提前入场。", evidence: "依据正文中的“期中考试”“考场安排”“学生证”。" },
  { id: "seed-6", title: "数据科学前沿报告会", category: "讲座", author: "学院办公室", date: "2026-10-25", body: "下周二 19:00 举办数据科学前沿报告会，主讲人为陈教授，地点为明德楼 201。", summary: "下周二晚在明德楼举办数据科学前沿报告会。", evidence: "依据正文中的“报告会”“下周二 19:00”“明德楼 201”。" },
  { id: "seed-7", title: "图书馆开放时间调整", category: "生活", author: "图书馆", date: "2026-10-24", body: "因设备维护，图书馆本周六开放时间调整为 10:00 至 18:00，请合理安排借阅。", summary: "图书馆周六因维护调整为 10:00 至 18:00 开放。", evidence: "依据正文中的“图书馆”“开放时间调整”“10:00 至 18:00”。" },
  { id: "seed-8", title: "实验室创新项目招募", category: "科研", author: "智能计算实验室", date: "2026-10-23", body: "智能计算实验室招募创新项目成员，参与方向包括视觉识别与智能问答，请提交个人研究兴趣。", summary: "智能计算实验室招募创新项目成员。", evidence: "依据正文中的“实验室”“创新项目”“研究兴趣”。" },
  { id: "seed-9", title: "选课退补阶段说明", category: "教务", author: "教务办", date: "2026-10-22", body: "本学期选课退补将于下周一开启，请根据培养方案核对课程后完成操作。", summary: "选课退补下周一开启，请先核对培养方案。", evidence: "依据正文中的“选课退补”“下周一”“培养方案”。" },
  { id: "seed-10", title: "校园心理健康主题讲座", category: "讲座", author: "学生工作处", date: "2026-10-21", body: "校园心理健康主题讲座将于周三晚举行，内容包括压力识别和情绪调节方法。", summary: "周三晚举行心理健康主题讲座。", evidence: "依据正文中的“主题讲座”“周三晚”“压力识别”。" }
];

const defaultState = () => ({
  notices: seedNotices.map((notice) => addAssistantRecord(notice)),
  subscriptions: ["讲座"],
  readIds: [],
  toolCalls: [],
  reviews: Object.fromEntries(seedNotices.map((notice) => [notice.id, { category: "待复核", summary: "待复核" }]))
});

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!saved || !Array.isArray(saved.notices)) return defaultState();
    return {
      notices: saved.notices.map((notice) => addAssistantRecord(notice)),
      subscriptions: Array.isArray(saved.subscriptions) ? saved.subscriptions : [],
      readIds: Array.isArray(saved.readIds) ? saved.readIds : [],
      toolCalls: Array.isArray(saved.toolCalls) ? saved.toolCalls.slice(0, 20) : [],
      reviews: saved.reviews && typeof saved.reviews === "object" ? saved.reviews : {}
    };
  } catch {
    return defaultState();
  }
}

function addAssistantRecord(notice) {
  if (notice.assistant) return notice;
  return {
    ...notice,
    assistant: {
      material: { type: "notice_body", text: notice.body },
      question: "请为这条通知给出类别建议、短摘要和判断依据。",
      answer: { category: notice.category, summary: notice.summary },
      evidence: notice.evidence,
      status: "seed-example"
    }
  };
}

let state = loadState();
let latestAnalysis = null;
let openNoticeId = null;

const byId = (id) => document.getElementById(id);
const elements = {
  storageStatus: byId("storageStatus"),
  resetButton: byId("resetButton"),
  noticeList: byId("noticeList"),
  listSummary: byId("listSummary"),
  subscriptionOptions: byId("subscriptionOptions"),
  searchInput: byId("searchInput"),
  categoryFilter: byId("categoryFilter"),
  listMode: byId("listMode"),
  publishForm: byId("publishForm"),
  authorInput: byId("authorInput"),
  dateInput: byId("dateInput"),
  titleInput: byId("titleInput"),
  bodyInput: byId("bodyInput"),
  publishCategory: byId("publishCategory"),
  analyzeButton: byId("analyzeButton"),
  formMessage: byId("formMessage"),
  assistantHeading: byId("assistantHeading"),
  assistantHint: byId("assistantHint"),
  assistantResult: byId("assistantResult"),
  assistantCategory: byId("assistantCategory"),
  assistantSummary: byId("assistantSummary"),
  assistantEvidence: byId("assistantEvidence"),
  assistantSource: byId("assistantSource"),
  reviewTableBody: byId("reviewTableBody"),
  questionForm: byId("questionForm"),
  questionInput: byId("questionInput"),
  questionResult: byId("questionResult"),
  questionStatus: byId("questionStatus"),
  questionAnswer: byId("questionAnswer"),
  questionEvidenceWrap: byId("questionEvidenceWrap"),
  questionEvidence: byId("questionEvidence"),
  detailDialog: byId("detailDialog"),
  closeDialog: byId("closeDialog"),
  detailCategory: byId("detailCategory"),
  detailTitle: byId("detailTitle"),
  detailMeta: byId("detailMeta"),
  detailSummary: byId("detailSummary"),
  detailBody: byId("detailBody"),
  detailEvidence: byId("detailEvidence"),
  markReadButton: byId("markReadButton")
};

function saveState(message = "已保存到本机") {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  elements.storageStatus.textContent = message;
  window.setTimeout(() => { elements.storageStatus.textContent = "本地数据已加载"; }, 1800);
}

function localDateValue() {
  const date = new Date();
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60_000).toISOString().slice(0, 10);
}

function escapeHtml(value) {
  return String(value).replace(/[&<>'"]/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#039;", '"': "&quot;"
  }[character]));
}

function isRead(notice) { return state.readIds.includes(notice.id); }
function isSubscribed(notice) { return state.subscriptions.includes(notice.category); }

function renderSubscriptions() {
  elements.subscriptionOptions.innerHTML = CATEGORIES.map((category) => `
    <label class="checkbox-chip">
      <input type="checkbox" value="${category}" ${state.subscriptions.includes(category) ? "checked" : ""} />
      ${category}
    </label>
  `).join("");

  elements.subscriptionOptions.querySelectorAll("input").forEach((input) => {
    input.addEventListener("change", () => {
      state.subscriptions = Array.from(elements.subscriptionOptions.querySelectorAll("input:checked"), (checked) => checked.value);
      saveState("订阅设置已保存");
      renderNoticeList();
    });
  });
}

function filteredNotices() {
  return filterNotices(state.notices, {
    query: elements.searchInput.value,
    category: elements.categoryFilter.value,
    mode: elements.listMode.value,
    subscriptions: state.subscriptions,
    readIds: state.readIds
  });
}

function renderNoticeList() {
  const notices = filteredNotices();
  const query = elements.searchInput.value.trim();
  elements.listSummary.textContent = query
    ? `检索“${query}”得到 ${notices.length} 条结果。`
    : `当前显示 ${notices.length} 条通知；已订阅类别会优先排列。`;

  if (notices.length === 0) {
    elements.noticeList.innerHTML = '<div class="empty-state"><strong>未找到相关通知</strong><br />请更换关键词、类别或显示范围后再试。</div>';
    return;
  }

  elements.noticeList.innerHTML = notices.map((notice) => {
    const read = isRead(notice);
    const subscribed = isSubscribed(notice);
    return `
      <article class="notice-card ${read ? "" : "is-unread"} ${subscribed ? "is-subscribed" : ""}">
        <div class="notice-card-top">
          <span class="category-tag">${escapeHtml(notice.category)}</span>
          ${read ? '<span class="read-badge">已读</span>' : '<span class="unread-text">未读</span>'}
        </div>
        <h3>${escapeHtml(notice.title)}</h3>
        <p class="notice-summary">${escapeHtml(notice.summary)}</p>
        <p class="notice-meta">${escapeHtml(notice.author)} · ${escapeHtml(notice.date)}${subscribed ? " · 已订阅" : ""}</p>
        <button class="button" type="button" data-detail-id="${notice.id}">查看详情</button>
      </article>
    `;
  }).join("");

  elements.noticeList.querySelectorAll("[data-detail-id]").forEach((button) => {
    button.addEventListener("click", () => openDetails(button.dataset.detailId));
  });
}

function showAnalysis(analysis) {
  latestAnalysis = analysis;
  elements.assistantHeading.textContent = analysis.category === "无法确定" ? "信息不足" : "已生成建议";
  elements.assistantHint.textContent = "以下为临时关键词规则结果，不是已接入的真实模型调用。发布者必须确认或修改类别。";
  elements.assistantCategory.textContent = analysis.category;
  elements.assistantSummary.textContent = analysis.summary;
  elements.assistantEvidence.textContent = analysis.evidence;
  const sourceLabel = {
    "temporary-rule": "临时关键词规则（不是已接入的真实模型调用）",
    unknown: "信息不足，需发布者人工确认"
  };
  elements.assistantSource.textContent = sourceLabel[analysis.status] || "临时关键词规则（不是已接入的真实模型调用）";
  elements.assistantResult.hidden = false;
  elements.publishCategory.value = CATEGORIES.includes(analysis.category) ? analysis.category : "";
}

function resetAnalysis() {
  latestAnalysis = null;
  elements.assistantHeading.textContent = "等待分析";
  elements.assistantHint.textContent = "填写正文后点击“生成类别与摘要”。当前结果由关键词规则生成，后续可替换为课程允许的助手调用。";
  elements.assistantResult.hidden = true;
}

function openDetails(id) {
  const notice = state.notices.find((item) => item.id === id);
  if (!notice) return;
  openNoticeId = id;
  elements.detailCategory.textContent = notice.category;
  elements.detailTitle.textContent = notice.title;
  elements.detailMeta.textContent = `${notice.author} · ${notice.date}`;
  elements.detailSummary.textContent = notice.summary;
  elements.detailBody.textContent = notice.body;
  elements.detailEvidence.textContent = notice.evidence || "暂无依据记录。";
  elements.markReadButton.textContent = isRead(notice) ? "已标记为已读" : "标记为已读";
  elements.markReadButton.disabled = isRead(notice);
  elements.detailDialog.showModal();
}

function renderReviewTable() {
  const notices = state.notices.slice(0, 10);
  elements.reviewTableBody.innerHTML = notices.map((notice) => {
    const review = state.reviews[notice.id] || { category: "待复核", summary: "待复核" };
    return `
      <tr>
        <td>${escapeHtml(notice.title)}</td>
        <td>${escapeHtml(notice.category)}</td>
        <td>${escapeHtml(notice.summary)}</td>
        <td><select data-review-id="${notice.id}" data-review-field="category">${reviewOptions(review.category)}</select></td>
        <td><select data-review-id="${notice.id}" data-review-field="summary">${reviewOptions(review.summary)}</select></td>
      </tr>
    `;
  }).join("");
  elements.reviewTableBody.querySelectorAll("select").forEach((select) => {
    select.addEventListener("change", () => {
      const id = select.dataset.reviewId;
      const field = select.dataset.reviewField;
      state.reviews[id] = state.reviews[id] || { category: "待复核", summary: "待复核" };
      state.reviews[id][field] = select.value;
      saveState("复核结果已保存");
    });
  });
}

function reviewOptions(selected) {
  return ["待复核", "合适", "不合适"].map((value) => `<option value="${value}" ${value === selected ? "selected" : ""}>${value}</option>`).join("");
}

function setActiveView(view) {
  document.querySelectorAll(".tab-button").forEach((button) => button.classList.toggle("is-active", button.dataset.view === view));
  document.querySelectorAll(".view-panel").forEach((panel) => panel.classList.toggle("is-active", panel.id === `${view}View`));
}

function renderQuestionResult(result) {
  elements.questionResult.hidden = false;
  const statusLabel = { answered: "已依据通知回答", unknown: "未收录／无法确定", refused: "超出公告助手范围" };
  elements.questionStatus.textContent = `${statusLabel[result.status] || result.status} · ${result.code}`;
  elements.questionAnswer.textContent = result.answer;
  const hasEvidence = result.evidence && result.evidence.length > 0;
  elements.questionEvidenceWrap.hidden = !hasEvidence;
  elements.questionEvidence.innerHTML = hasEvidence
    ? result.evidence.map((item) => `<li><strong>${escapeHtml(item.title)}</strong>：${escapeHtml(item.evidence)}</li>`).join("")
    : "";
}

function setupEvents() {
  document.querySelectorAll(".tab-button").forEach((button) => button.addEventListener("click", () => setActiveView(button.dataset.view)));
  [elements.searchInput, elements.categoryFilter, elements.listMode].forEach((element) => element.addEventListener("input", renderNoticeList));
  elements.analyzeButton.addEventListener("click", () => {
    if (!elements.bodyInput.value.trim()) {
      elements.formMessage.textContent = "请先填写通知正文，再生成类别与摘要。";
      elements.formMessage.classList.remove("is-success");
      return;
    }
    elements.formMessage.textContent = "";
    showAnalysis(analyzeNotice(elements.bodyInput.value));
  });
  elements.questionForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const toolCall = runNoticeTool({ tool: "search_notices", args: { question: elements.questionInput.value } }, state.notices);
    state.toolCalls.unshift(toolCall.audit);
    state.toolCalls = state.toolCalls.slice(0, 20);
    saveState("已记录公告助手工具调用");
    renderQuestionResult(toolCall.result || {
      status: "unknown",
      code: toolCall.code,
      answer: toolCall.message,
      evidence: []
    });
  });
  elements.bodyInput.addEventListener("input", () => { if (latestAnalysis) resetAnalysis(); });
  elements.publishForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const author = elements.authorInput.value.trim();
    const title = elements.titleInput.value.trim();
    const body = elements.bodyInput.value.trim();
    const category = elements.publishCategory.value;
    const result = publishNotice({ author, title, body, date: elements.dateInput.value, category });
    if (!result.ok) {
      elements.formMessage.textContent = `发布失败：${Object.values(result.fieldErrors).join("；")}`;
      elements.formMessage.classList.remove("is-success");
      return;
    }
    state.notices.unshift(result.data);
    saveState("新通知已保存");
    elements.publishForm.reset();
    elements.dateInput.value = localDateValue();
    resetAnalysis();
    elements.formMessage.textContent = result.message;
    elements.formMessage.classList.add("is-success");
    renderNoticeList();
    renderReviewTable();
  });
  elements.closeDialog.addEventListener("click", () => elements.detailDialog.close());
  elements.detailDialog.addEventListener("click", (event) => { if (event.target === elements.detailDialog) elements.detailDialog.close(); });
  elements.markReadButton.addEventListener("click", () => {
    if (!openNoticeId || state.readIds.includes(openNoticeId)) return;
    state.readIds.push(openNoticeId);
    saveState("已读状态已保存");
    elements.markReadButton.textContent = "已标记为已读";
    elements.markReadButton.disabled = true;
    renderNoticeList();
  });
  elements.resetButton.addEventListener("click", () => {
    if (!window.confirm("恢复示例数据会删除本机新发布的通知、订阅和复核记录，是否继续？")) return;
    state = defaultState();
    saveState("已恢复示例数据");
    renderAll();
  });
}

function renderAll() {
  renderSubscriptions();
  renderNoticeList();
  renderReviewTable();
}

function init() {
  elements.dateInput.value = localDateValue();
  setupEvents();
  renderAll();
}

init();
