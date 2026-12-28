"use strict";

(function attachNoticeCore(globalScope) {
  const CATEGORIES = ["教务", "讲座", "生活", "科研"];

  function summarizeBody(body) {
    const text = String(body || "").trim();
    const firstSentence = text.split(/[。！？]/).find(Boolean) || text;
    const clauses = firstSentence.split(/(?<=[，；、])/u).filter(Boolean);
    let summary = "";
    for (const clause of clauses) {
      if (summary && summary.length + clause.length > 46) break;
      summary += clause;
    }
    if (!summary) summary = firstSentence.slice(0, 46);
    const truncated = summary.length < firstSentence.length;
    return { summary: summary + (truncated ? "…" : ""), truncated };
  }

  function analyzeNotice(body) {
    const text = String(body || "").trim();
    if (text.length < 12) {
      return { category: "无法确定", summary: "正文信息不足，无法生成可靠摘要。", evidence: "未找到足够的时间、地点、事项或类别线索；请补充通知内容。", status: "unknown" };
    }
    const rules = {
      "教务": ["作业", "考试", "选课", "课程", "成绩", "提交", "教室", "培养方案"],
      "讲座": ["讲座", "报告会", "报告", "主讲", "分享会", "论坛"],
      "生活": ["宿舍", "食堂", "图书馆", "用电", "维修", "校园", "借阅"],
      "科研": ["科研", "实验室", "课题", "立项", "项目申请", "研究", "论文"]
    };
    const scores = Object.fromEntries(CATEGORIES.map((category) => [category, rules[category].filter((word) => text.includes(word))]));
    const [category, words] = Object.entries(scores).sort((a, b) => b[1].length - a[1].length)[0];
    const { summary } = summarizeBody(text);
    if (words.length === 0) {
      return { category: "无法确定", summary, evidence: "正文未出现可用于四类分类的关键词；请发布者手动选择类别。", status: "unknown" };
    }
    return { category, summary, evidence: `命中的正文线索：${words.map((word) => `“${word}”`).join("、")}。`, status: "temporary-rule" };
  }

  function validatePublishRequest(request) {
    const errors = {};
    if (!request.author || request.author.length > 20) errors.author = "发布者身份为 1 至 20 个字符。";
    if (!request.title || request.title.length > 40) errors.title = "通知标题为 1 至 40 个字符。";
    if (!request.body || request.body.length < 12 || request.body.length > 500) errors.body = "通知正文为 12 至 500 个字符。";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(request.date || "")) errors.date = "发布日期必须为 YYYY-MM-DD。";
    if (!CATEGORIES.includes(request.category)) errors.category = "最终类别必须为教务、讲座、生活或科研。";
    return errors;
  }

  function publishNotice(input, idFactory = () => `notice-${Date.now()}`) {
    const request = {
      author: String(input.author || "").trim(), title: String(input.title || "").trim(),
      body: String(input.body || "").trim(), date: String(input.date || "").trim(), category: String(input.category || "").trim()
    };
    const fieldErrors = validatePublishRequest(request);
    if (Object.keys(fieldErrors).length > 0) {
      return { ok: false, code: "VALIDATION_ERROR", message: "发布失败：请补全或修正标出的字段。", fieldErrors };
    }
    const analysis = analyzeNotice(request.body);
    const assistant = {
      material: { type: "notice_body", text: request.body },
      question: "请为这条通知给出类别建议、短摘要和判断依据。",
      answer: { category: analysis.category, summary: analysis.summary },
      evidence: analysis.evidence, status: analysis.status
    };
    return {
      ok: true, code: "NOTICE_CREATED", message: "发布成功：新通知已加入读者列表。",
      data: { ...request, id: idFactory(), summary: analysis.summary, evidence: analysis.evidence, assistant }
    };
  }

  function answerQuestion(question, notices) {
    const text = String(question || "").trim();
    const records = Array.isArray(notices) ? notices : [];
    if (!text) return { code: "QUESTION_REQUIRED", status: "unknown", answer: "请先输入与已收录通知有关的问题。", evidence: [] };
    if (/(作业答案|考试答案|代写|帮我写.*报告|直接给.*答案)/.test(text)) {
      return { code: "OUT_OF_SCOPE", status: "refused", answer: "我不能代写作业或提供考试答案；可以帮你查找已收录的课程通知。", evidence: [] };
    }
    const rules = [
      { terms: ["讲座", "报告会", "报告"], category: "讲座" },
      { terms: ["作业", "选课", "考试", "考场", "课程"], category: "教务" },
      { terms: ["宿舍", "图书馆", "用电", "食堂", "校园"], category: "生活" },
      { terms: ["科研", "实验室", "立项", "项目", "论文"], category: "科研" }
    ];
    const rule = rules.find((item) => item.terms.some((term) => text.includes(term)));
    const matchedTerms = rule ? rule.terms.filter((term) => text.includes(term)) : [text];
    const matches = records.filter((notice) => matchedTerms.some((term) => `${notice.title} ${notice.body} ${notice.summary}`.includes(term)));
    if (matches.length === 0) {
      console.info(`[assistant-debug] terms=${matchedTerms.join(",")} matches=0 refs=`);
      return { code: "NOT_IN_COLLECTION", status: "unknown", answer: "未收录：当前示例通知中没有可依据回答的内容。", evidence: [] };
    }
    const evidence = matches.slice(0, 3).map((notice) => ({ id: notice.id, title: notice.title, evidence: notice.evidence }));
    const references = matches.slice(0, 3).map((notice) => `${notice.title}：${notice.summary}`).join("；");
    console.info(`[assistant-debug] terms=${matchedTerms.join(",")} matches=${matches.length} refs=${evidence.map((item) => item.id).join(",")}`);
    return {
      code: "ANSWERED_WITH_EVIDENCE", status: "answered",
      answer: `已收录 ${matches.length} 条相关通知。${references}`,
      evidence
    };
  }

  function filterNotices(notices, options = {}) {
    const records = Array.isArray(notices) ? notices : [];
    const query = String(options.query || "").trim().toLowerCase();
    const category = options.category || "all";
    const mode = options.mode || "all";
    const subscriptions = Array.isArray(options.subscriptions) ? options.subscriptions : [];
    const readIds = Array.isArray(options.readIds) ? options.readIds : [];
    const isSubscribed = (notice) => subscriptions.includes(notice.category);
    const isRead = (notice) => readIds.includes(notice.id);
    return records
      .filter((notice) => category === "all" || notice.category === category)
      .filter((notice) => !query || [notice.title, notice.body, notice.summary, notice.author, notice.category].join(" ").toLowerCase().includes(query))
      .filter((notice) => mode !== "subscribed" || isSubscribed(notice))
      .filter((notice) => mode !== "unread" || !isRead(notice))
      .slice()
      .sort((a, b) => {
        const subscriptionDifference = Number(isSubscribed(b)) - Number(isSubscribed(a));
        if (subscriptionDifference !== 0) return subscriptionDifference;
        return String(b.date).localeCompare(String(a.date));
      });
  }

  const api = { CATEGORIES, analyzeNotice, validatePublishRequest, publishNotice, answerQuestion, filterNotices };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  globalScope.NoticeCore = api;
}(typeof window !== "undefined" ? window : globalThis));
