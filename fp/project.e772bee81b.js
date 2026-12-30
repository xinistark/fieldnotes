(function () {
  "use strict";
  const publicEntries = [
    ...(((window.FIELDNOTES_DATA || {}).entries) || []),
    ...(Array.isArray(window.FIELDNOTES_POSTS) ? window.FIELDNOTES_POSTS : [])
  ].filter((entry, index, rows) => entry && entry.id &&
    rows.findIndex(row => row && row.id === entry.id) === index);
  const entryCount = publicEntries.filter(entry => entry.published === true).length || 30;
  const featuredCount = publicEntries.filter(entry => entry.featured === true).length || 6;
  const projects = {
    workspace: {
      label: "PROJECT / 01", title: "个人知识工作台",
      summary: "把收藏、阅读、笔记和主题检索放进同一个工作空间。",
      tags: ["知识管理", "个人工作流", "静态网站"],
      meta: [["类型", "独立作品（站点主体）"], ["状态", "持续更新"], ["年份", "2026"],
        ["技术栈", "原生 HTML / CSS / JavaScript，静态部署"], ["角色", "Xavier 独立设计与开发"]],
      goal: "让零散的文章和阅读记录能够按主题整理，方便在需要时重新找到，并把整理结果公开成可读的导读。",
      method: "公开站点是纯静态页面：导读数据以结构化文件随站发布，分类、标签、搜索与详情都在浏览器内完成；收藏与私人笔记只保存在本机工作区，不进入公开数据。",
      challenge: "公开内容与私人收藏要共用一套界面又不能互相污染。解法是把公开浏览与本机工作区分成两种模式：公开模式只读已发布导读，本机模式才开放编辑与私人笔记，数据互不写入对方。",
      outcome: "已发布 " + entryCount + " 条公开内容、6 个主题分类、18 个订阅来源；支持全文搜索、分类与标签筛选、条目详情、RSS、写作发布、完整备份与加密同步。",
      relation: "模块关系：情报雷达负责收集线索，知识书架负责沉淀导读，工作台把两者与搜索、标签索引、订阅目录组织在同一界面中。",
      action: "workspace.html#overview", actionLabel: "体验知识工作台 ↗", preview: "/assets/landscapes/lake-mirror.webp", previewAlt: "湖面倒映的雪山",
      steps: [
        ["收藏线索", "填写原文链接和标题，选择主分类并添加主题标签。"],
        ["整理阅读", "记录自己的理解与阅读状态，按需补充公开笔记。"],
        ["检索回看", "通过分类、标签和全文搜索定位已保存的条目。"]
      ]
    },
    radar: {
      label: "MODULE / 02 · 工作台模块", title: "前沿情报雷达",
      summary: "把不同领域的订阅来源整理成可浏览的阅读线索。",
      tags: ["RSS", "信息聚合", "订阅目录"],
      meta: [["类型", "工作台模块"], ["状态", "持续更新"], ["年份", "2026"],
        ["技术栈", "原生 JavaScript，静态数据"], ["角色", "Xavier 独立设计与开发"]],
      goal: "减少在多个站点之间来回切换的时间，为值得深入阅读的内容建立入口。",
      method: "订阅目录收录 18 个跨领域来源，其中 13 个提供公开 RSS/Atom 订阅；雷达按收录时间呈现已整理线索，支持近 7 天、近 30 天与全部范围切换。",
      challenge: "内容更新节奏不稳定时，按固定时间窗筛选容易出现空页面。解法是当所选时间窗内无内容时自动回退显示全部条目，并明确提示最近收录日期，避免访客看到空白。",
      outcome: "18 个来源按 6 个领域组织，13 个可直接 RSS 订阅，其余标注网站访问或邮件通讯方式。",
      relation: "模块关系：雷达是工作台的入口模块，线索经整理后进入知识书架成为导读；订阅目录为雷达提供来源清单。",
      action: "workspace.html#radar", actionLabel: "打开情报雷达 ↗", preview: "/assets/landscapes/lake-mist.webp", previewAlt: "雾中的湖面与松林倒影",
      steps: [
        ["查看来源", "从订阅目录选择关注的领域和来源。"],
        ["筛选线索", "按时间范围与领域筛选近期收录内容。"],
        ["转入整理", "打开线索，核对来源并记录摘要和个人理解。"]
      ]
    },
    shelf: {
      label: "MODULE / 03 · 工作台模块", title: "跨领域知识书架",
      summary: "以主题导读组织跨领域知识，为阅读提供要点与实践线索。",
      tags: ["主题阅读", "知识导读", "分类检索"],
      meta: [["类型", "工作台模块"], ["状态", "持续更新"], ["年份", "2026"],
        ["技术栈", "原生 JavaScript，静态数据"], ["角色", "Xavier 独立设计与开发"]],
      goal: "让陌生领域拥有清晰的阅读起点，并让相关主题之间可以继续跳转。",
      method: "导读按 6 个主分类与主题标签组织；每条包含摘要、核心要点、公开笔记、实践建议、思考问题与原文链接，并提供 RSS 订阅。",
      challenge: "跨领域内容容易变成互不相连的收藏。解法是统一导读结构（摘要—要点—笔记—实践—问题），并用分类、标签合并与同领域关联条目把它们连接起来。",
      outcome: "6 个书架共 " + entryCount + " 条公开内容，其中 " + featuredCount + " 条为编辑精选；导读保留公开笔记与原文出处，我的文章保留完整正文。",
      relation: "模块关系：书架是工作台的沉淀模块，承接雷达收集的线索；首页知识书架与 RSS 都从这里的已发布导读生成。",
      action: "workspace.html#library", actionLabel: "浏览知识书架 ↗", preview: "/assets/landscapes/peaks-snow.webp", previewAlt: "覆雪的山峰与松林",
      steps: [
        ["选择领域", "从科技、商业、经济、科学、组织或文化分类开始。"],
        ["阅读导读", "查看摘要与要点，沿来源链接阅读原始资料。"],
        ["建立联系", "浏览同领域条目，并写下自己的问题与笔记。"]
      ]
    }
  };
  const key = new URLSearchParams(location.search).get("work") || "workspace";
  const project = Object.hasOwn(projects, key) ? projects[key] : null;
  const set = (id, value) => { document.getElementById(id).textContent = value; };
  if (!project) {
    set("project-title", "未找到该作品");
    set("project-summary", "这个链接指向的作品不存在。请返回作品集选择一个已有项目。");
    document.getElementById("project-action").href = "/#works";
    set("project-action", "返回作品集");
    document.getElementById("project-story").hidden = true;
    document.getElementById("project-meta").hidden = true;
    return;
  }
  document.body.dataset.work = key;
  const preview = document.getElementById("project-preview");
  if (preview && project.preview) { preview.src = project.preview; preview.alt = project.previewAlt; }
  const previewCaption = document.getElementById("project-preview-caption");
  if (previewCaption) previewCaption.textContent = project.previewAlt || project.title;
  document.title = project.title + " · Knowledge";
  for (const field of ["label", "title", "summary", "goal", "method", "challenge", "outcome", "relation"]) {
    set("project-" + field, project[field]);
  }
  const action = document.getElementById("project-action");
  action.href = project.action;
  action.textContent = project.actionLabel;
  for (const tag of project.tags) {
    const item = document.createElement("span");
    item.textContent = tag;
    document.getElementById("project-tags").append(item);
  }
  const metaList = document.getElementById("project-meta");
  for (const [term, value] of project.meta) {
    const row = document.createElement("div");
    const dt = document.createElement("dt"); dt.textContent = term;
    const dd = document.createElement("dd"); dd.textContent = value;
    row.append(dt, dd);
    metaList.append(row);
  }
  project.steps.forEach(([title, description], index) => {
    const card = document.createElement("article");
    const number = document.createElement("span");
    number.className = "card-index";
    number.textContent = "STEP / 0" + (index + 1);
    const heading = document.createElement("h3");
    heading.textContent = title;
    const text = document.createElement("p");
    text.textContent = description;
    card.append(number, heading, text);
    document.getElementById("project-process").append(card);
  });
})();
