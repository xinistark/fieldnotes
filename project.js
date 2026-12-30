(function () {
  "use strict";
  const projects = {
    workspace: {
      label: "PROJECT / 01", title: "个人知识工作台",
      summary: "把收藏、阅读、笔记和主题检索放进同一个工作空间。",
      tags: ["知识管理", "个人工作流", "静态网站"],
      goal: "让零散的文章和阅读记录能够按主题整理，方便在需要时重新找到。",
      method: "工作台使用浏览器本地存储保存演示笔记。正式发布流程可通过项目中的 Notion 同步脚本整理已审核内容。",
      action: "workspace.html#overview", actionLabel: "体验知识工作台 ↗",
      steps: [
        ["收藏线索", "填写原文链接和标题，选择主分类并添加主题标签。"],
        ["整理阅读", "记录自己的理解与阅读状态，按需补充公开笔记。"],
        ["检索回看", "通过分类、标签和全文搜索定位已保存的条目。"]
      ]
    },
    radar: {
      label: "MODULE / 02", title: "前沿情报雷达",
      summary: "把不同领域的订阅来源整理成可浏览的阅读线索。",
      tags: ["RSS", "信息聚合", "订阅目录"],
      goal: "减少在多个站点之间来回切换的时间，为值得深入阅读的内容建立入口。",
      method: "订阅目录标记已有 RSS 来源。采集脚本可在配置 Notion 后读取订阅，按链接去重并筛选近期内容。",
      action: "workspace.html#radar", actionLabel: "打开情报雷达 ↗",
      steps: [
        ["查看来源", "从订阅目录选择关注的领域和来源。"],
        ["筛选线索", "采集流程根据时间、关键词和已有链接筛选新条目。"],
        ["转入整理", "打开线索，核对来源并记录摘要和个人理解。"]
      ]
    },
    shelf: {
      label: "MODULE / 03", title: "跨领域知识书架",
      summary: "以主题导读组织跨领域知识，为阅读提供要点与实践线索。",
      tags: ["主题阅读", "知识导读", "分类检索"],
      goal: "让陌生领域拥有清晰的阅读起点，并让相关主题之间可以继续跳转。",
      method: "导读按主分类和标签组织。详情展示核心要点、实践建议、思考问题及来源链接。",
      action: "workspace.html#library", actionLabel: "浏览知识书架 ↗",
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
    set("project-summary", "请返回作品集选择一个已有项目。");
    document.getElementById("project-action").href = "index.html#works";
    set("project-action", "返回作品集");
    return;
  }
  document.body.dataset.work = key;
  document.title = project.title + " · Fieldnotes";
  for (const field of ["label", "title", "summary", "goal", "method"]) set("project-" + field, project[field]);
  const action = document.getElementById("project-action");
  action.href = project.action;
  action.textContent = project.actionLabel;
  for (const tag of project.tags) {
    const item = document.createElement("span");
    item.textContent = tag;
    document.getElementById("project-tags").append(item);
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
