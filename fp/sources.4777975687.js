// Curated reading channels. Sources with a feed field offer a public RSS/Atom feed (verified 2026-12-30);
// sources without one are accessed via their website or newsletter signup.
window.FIELDNOTES_DOMAINS = [
  "科技与工程", "商业与产品", "经济与社会", "科学与自然", "人与组织", "文化与历史"
];
window.FIELDNOTES_SOURCES = [
  { id: "openai", name: "OpenAI News", domain: "科技与工程", kind: "RSS", url: "https://openai.com/news/", feed: "https://openai.com/news/rss.xml", note: "模型、产品与研究进展。适合追踪第一方发布。" },
  { id: "hf", name: "Hugging Face Blog", domain: "科技与工程", kind: "RSS", url: "https://huggingface.co/blog", feed: "https://huggingface.co/blog/feed.xml", note: "开源模型、数据集和实践教程。" },
  { id: "github", name: "GitHub Blog", domain: "科技与工程", kind: "RSS", url: "https://github.blog/", feed: "https://github.blog/feed/", note: "开发工具、开源协作和工程实践。" },
  { id: "arxiv", name: "arXiv AI", domain: "科技与工程", kind: "RSS", url: "https://arxiv.org/list/cs.AI/recent", feed: "https://rss.arxiv.org/rss/cs.AI", note: "人工智能论文预印本。阅读时留意尚未同行评审的情况。" },
  { id: "jiqizhixin", name: "机器之心", domain: "科技与工程", kind: "网站", url: "https://www.jiqizhixin.com/", note: "中文 AI 行业动态与专题，适合快速了解国内讨论。" },
  { id: "lenny", name: "Lenny’s Newsletter", domain: "商业与产品", kind: "RSS", url: "https://www.lennysnewsletter.com/", feed: "https://www.lennysnewsletter.com/feed", note: "产品管理、增长和团队实践，部分内容需要订阅。" },
  { id: "nng", name: "Nielsen Norman Group", domain: "商业与产品", kind: "RSS", url: "https://www.nngroup.com/articles/", feed: "https://www.nngroup.com/feed/rss/", note: "用户研究、可用性和交互设计方法。" },
  { id: "sspai", name: "少数派", domain: "商业与产品", kind: "RSS", url: "https://sspai.com/", feed: "https://sspai.com/feed", note: "数字工具与工作流体验，提供中文产品使用视角。" },
  { id: "oecd", name: "OECD Topics", domain: "经济与社会", kind: "网站", url: "https://www.oecd.org/en/topics.html", note: "经济、教育、就业等主题的跨国数据与政策研究。" },
  { id: "owid", name: "Our World in Data", domain: "经济与社会", kind: "RSS", url: "https://ourworldindata.org/", feed: "https://ourworldindata.org/atom.xml", note: "用数据观察人口、贫困、教育和长期社会变化。" },
  { id: "brookings", name: "Brookings Newsletters", domain: "经济与社会", kind: "通讯", url: "https://www.brookings.edu/newsletters/", note: "按议题订阅政策研究，注意研究背景和地区视角。" },
  { id: "quanta", name: "Quanta Weekly Digest", domain: "科学与自然", kind: "RSS", url: "https://www.quantamagazine.org/newsletters/", feed: "https://www.quantamagazine.org/feed/", note: "数学、物理、生命科学和计算机科学的科普报道。" },
  { id: "nature", name: "Nature", domain: "科学与自然", kind: "RSS", url: "https://www.nature.com/nature/", feed: "https://www.nature.com/nature.rss", note: "科研论文与科学新闻，部分文章需要订阅。" },
  { id: "carbon", name: "Carbon Brief", domain: "科学与自然", kind: "RSS", url: "https://www.carbonbrief.org/", feed: "https://www.carbonbrief.org/feed/", note: "气候科学、能源与政策分析，可从站内订阅通讯。" },
  { id: "behavior", name: "Behavioral Scientist", domain: "人与组织", kind: "RSS", url: "https://behavioralscientist.org/", feed: "https://behavioralscientist.org/feed/", note: "行为科学、决策与社会实践的观察。" },
  { id: "sloan", name: "MIT Sloan Management Review", domain: "人与组织", kind: "网站", url: "https://sloanreview.mit.edu/", note: "组织管理、技术应用与协作实践，部分内容收费。" },
  { id: "met", name: "The Met Perspectives", domain: "文化与历史", kind: "网站", url: "https://www.metmuseum.org/perspectives", note: "从馆藏、艺术史和策展人的视角理解文化。" },
  { id: "jstor", name: "JSTOR Daily", domain: "文化与历史", kind: "RSS", url: "https://daily.jstor.org/", feed: "https://daily.jstor.org/feed/", note: "以学术研究为背景的历史、文化与社会文章。" }
];
