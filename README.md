# Knowledge

Xavier Lin 的个人知识库书架，部署到 awmd23.xyz。纯静态站点，无构建步骤。页面组织参考开源个人站 WinterChenS/my-site（Apache-2.0）的首页/博客/作品/关于/后台结构，静态化实现，未使用其代码、图片或文案。

## 文件结构

| 文件 | 说明 |
| --- | --- |
| `index.html` | 首页（黑洞 Hero、个人经历、精选项目、个人优势、最新文章、个人收藏与整屏联系） |
| `blog.html` | 博客列表（分类/标签筛选、搜索、排序、分页） |
| `article.html` | 文章详情（`?id=guide-xx`，含上下篇、相关文章、本机留言） |
| `works.html` | 作品页（三大作品 + 六大主题书架） |
| `about.html` | 关于页（个人卡、能力标签、建站路径、联系方式） |
| `site.css` / `site.js` | 博客站版式与逻辑（列表、详情、留言、侧栏） |
| `write.html` + `write.css` / `write.js` | 写作台（Markdown 编辑/预览、自动保存草稿、我的记录、今日记录、发布到本机书架、Markdown 导出；记录存浏览器 localStorage，JSON 备份包含写作记录） |
| `workspace.html` | 知识工作台（概览 / 情报雷达 / 知识收藏 / 标签索引 / 订阅目录） |
| `project.html` + `project.js` | 作品详情页（`?work=workspace|radar|shelf`） |
| `updates.html` | 更新记录 |
| `feed.xml` | RSS 订阅，由已发布导读生成 |
| `data.js` | 公开导读数据（`window.FIELDNOTES_DATA`，含编辑精选标记） |
| `posts.js` | Xavier Lin 通过写作台发布的公开文章（`window.FIELDNOTES_POSTS`） |
| `publish.js` | 公开文章包、GitHub 一键发布、完整备份与 AES-GCM 加密同步 |
| `nav.css` / `nav.js` | Halden 风格玻璃动态导航：探索 / 项目 / 书架、键盘与移动端菜单 |
| `sw.js` | 离线外壳：HTML/数据网络优先，版本化资源后台更新 |
| `sources.js` | 订阅来源目录（`window.FIELDNOTES_SOURCES` / `FIELDNOTES_DOMAINS`） |
| `app.js` | 工作台逻辑（路由、筛选、搜索、条目详情） |
| `portfolio.js` | 首页逻辑（marquee 卡带、收藏画廊与筛选、导航高亮、滚动 reveal） |
| `styles.css` | 工作台样式 |
| `portfolio.css` | 首页 / 作品页 / 更新记录样式 |
| `fx.css` / `fx.js` | v9 视觉增强层（极光背景、噪点、粒子、光标、tilt、磁吸、bento、分类 SVG 封面）；素材全部自生成（SVG / CSS / Canvas），无外部图片与字体依赖，`prefers-reduced-motion` 与触屏自动降级 |
| `cosmos.css` / `cosmos.js` | v15 四图宇宙主题层（黑洞、蓝色光环、银色星尘浪潮、星尘漩涡；全站与工作台黑蓝银玻璃体系、克制星空视差） |
| `assets/cosmos-*.svg` | Xavier Lin 提供的四张宇宙图片及横向裁切版本，用于章节背景 |
| `assets/interface-*.svg` | 工作台、情报雷达与知识书架界面预览，用于项目展示 |
| `robots.txt` / `sitemap.xml` / `404.html` / `manifest.webmanifest` / `_headers` | 搜索收录、站点地图、错误页、PWA 信息与 Cloudflare 响应头 |

## 本地预览

```bash
python3 -m http.server 8000
# 打开 http://localhost:8000/
```

## 部署（Cloudflare）

站点是静态文件，可直接部署到 Cloudflare Pages 或 Workers 静态资源：

- Cloudflare Pages：连接 Git 仓库或直接上传本目录，构建命令留空，输出目录为仓库根目录。
- 自定义域名 `awmd23.xyz` 在 Cloudflare 控制台绑定到该 Pages 项目。
- 更新内容后重新部署即可；HTML 引用的 CSS/JS 带版本号参数（如 `app.js?v=20261230-v37`），改动脚本后记得同步提升版本号以刷新缓存。

## 内容维护

- 新增导读：在 `data.js` 的 `entries` 中按现有字段添加一条（`published: true` 才会公开显示），并同步更新 `feed.xml` 与 `updates.html`。
- 公开笔记写在条目的 `publicNotes` 字段；私人笔记只存在本机工作区（浏览器 localStorage），不要写进 `data.js`。
- 新增订阅来源：在 `sources.js` 添加条目，有公开 RSS/Atom 时填 `feed` 字段。

## 模式说明

- 公开浏览：`workspace.html#overview`，只读展示已发布导读。
- 本机工作区：`workspace.html?workspace=personal#overview`，收藏与笔记保存在当前浏览器，可在「工作流与备份」中导出/导入 JSON。

## 个人知识库（本机工作区）

打开本机工作区后，侧边栏会出现个人功能：

- **我的书架**：按六大分类陈列全部条目，可按想读 / 在读 / 读完筛选；卡片显示星级评分与阅读进度条。
- **条目字段**：整理条目时可填评分（0–5 星）、阅读进度（0–100%）、摘录（每行一条金句）、开始/完成日期。进度到 100% 自动标记为读完并填完成日期；在读时自动填开始日期。
- **快速收藏**：收藏链接时自动查重（忽略末尾斜杠与 `utm_*` 等追踪参数），重复会提示并可打开已有条目；标题留空会按域名与路径自动生成，可再修改。
- **Markdown 导出**：书架页或「工作流与备份」中可把全部笔记导出为一个 `.md` 文件（含分类、标签、评分、进度、摘要、私人笔记、摘录与原文链接）。
- **学习概览**：本月读完数、平均评分、摘录总数、各分类完成率。
- **随机翻一条**：概览与书架页的按钮，优先随机打开有笔记或摘录的条目。
- **搜索高亮**：搜索结果中命中的关键词会高亮显示。

这些字段（`rating` / `progress` / `excerpts` / `startedAt` / `finishedAt`）随条目一起保存在浏览器 localStorage，并包含在 JSON 备份中；旧备份仍可正常导入，缺失字段按未评分、进度 0 处理。公开页面不会显示这些私人字段。

## 视觉设计

v20 首页为液态金属实验室视觉系统、高级、克制的单页作品集：整屏黑洞 Hero 仅保留 XAVIER LIN；随后为个人经历、使用真实界面预览的精选项目、个人优势、最新文章与编辑精选收藏，底部联系方式为整屏星尘漩涡收尾，并提供邮箱、X 与 GitHub。PC 版心最大 1700px。四张宇宙图片分别承担 Hero、项目/导航、阅读/工作台、人物/写作/联系视觉，统一黑、深蓝、银白与克制金色。工作台侧栏使用蓝色光环，概览 Hero 使用星尘漩涡，主区域使用银色星尘浪潮，卡片为黑蓝玻璃。动效包括 Hero 图片缓慢漂移、星空视差、滚动 reveal 与卡片悬停；均在 `prefers-reduced-motion` 下降级。

## 页面结构（v8）

- 首页 `index.html`：个人主页式，Hero + 最新文章列表 + 个人卡/分类/标签侧栏。
- 博客 `blog.html` → 文章 `article.html?id=guide-xx`：30 篇导读的列表与详情；留言为本机留言（localStorage，仅当前浏览器可见），无服务器评论。
- 作品 `works.html` → 详情 `project.html?work=...`；关于 `about.html`。
- 后台即本机工作区 `workspace.html?workspace=personal#overview`，功能见下。
- 旧链接兼容：`workspace.html#entry=guide-xx`、`project.html?work=...`、首页 `#collection` 等锚点仍有效。

## 写作台（我的记录）

- 入口：全站导航「写作」，或工作台侧边栏「写作台」。
- 在 `write.html` 写文章/日记/复盘：标题、分类（六大分类 + 随记）、标签、正文 Markdown，编辑/分栏/预览切换，输入自动保存到当前浏览器（刷新不丢失）。
- 「今日记录」按日期建一篇日记模板；左侧列表可搜索、按分类筛选，支持新建、复制、删除。
- 「发布到书架」把记录写入本机工作区条目，在工作台「我的书架 / 我的笔记」可见，可撤回为草稿。
- 导出：单篇或全部记录导出 Markdown；工作台「工作流与备份」的 JSON 导出/导入也包含写作记录。内容只在本机，换设备前务必导出。


## 公开文章发布与加密同步（v18）

- 在写作台写完标题和正文后，可「生成公开文章包」下载 JSON；包内包含公开条目、Markdown、RSS item 与 sitemap 地址。
- 也可在「数据、发布与加密同步」中填写对 `xinistark/fieldnotes` 具有 Contents 读写权限的细粒度 GitHub Token，再点「发布到公开网站」。Token 只保存在当前浏览器会话的 `sessionStorage`，不会写入仓库或备份。
- 一键发布会原子更新 `posts.js`、`feed.xml`、`sitemap.xml` 与 `updates.html`。公开文章在博客、首页、工作台与文章详情中与导读合并展示，正文按安全 Markdown 渲染。
- 「导出完整备份」生成 v5 JSON，包含写作记录、书架条目、阅读规划与本机留言；导入时按更新时间和私人内容合并。
- 「加密同步到 GitHub」使用 PBKDF2-SHA256（210,000 次）派生密钥和 AES-GCM-256 加密完整备份，只把密文写入 `sync/knowledge-encrypted-backup.json`。口令至少 12 个字符且不会保存；忘记口令将无法恢复密文，请同时保留一份本地完整备份。
- 每日自动更新导读时必须保留 `posts.js`、`publish.js`、`sw.js` 与 `sync/`，不要用旧版本文件覆盖它们。


## Halden 风格导航（v19）

公开页面共用 `nav.css` / `nav.js`：探索、项目、书架三个入口共用一个玻璃动态面板。桌面端悬停预览、点击固定、再次点击关闭；键盘可用方向键、Home、End 与 Escape，关闭后焦点返回触发按钮。移动端使用可滚动玻璃菜单和手风琴分区。工作台继续使用侧栏，不受顶部导航影响。每日自动更新时必须保留 `nav.css` 与 `nav.js`。

作者：Xavier Lin  
邮箱：zhangta521597@gmail.com


## 液态金属实验室（v20）

全站视觉系统为 Liquid Metal Lab：石墨黑、铬银、酸性信号绿、非对称编辑网格与液态金属形体。宇宙图片只作为金属物体和人物视觉的材料，不再作为整站壁纸。首页包含 Visual Designer 身份、坐标读数、本地时间、横向实验项目轨道、工作方法索引、知识索引与材料库。每日自动更新时必须保留 `lab.css`、`lab.js`、`nav.css` 与 `nav.js`。


## 自然观测站（v21）

自然风景是 v20 液态金属实验室的材料层：`assets/nature-ridge.svg`（雾气山峦）、`assets/nature-forest.svg`（古老森林）、`assets/nature-coast.svg`（黑色海岸）、`assets/nature-lake.svg`（高山湖泊）。首屏、液态金属形体、个人视觉、自然横幅、联系结尾、导航面板、子页面标题区、工作台侧栏与写作台分别使用这些图片；内容区保持克制。每日自动更新时必须保留 `nature.css` 与四张 nature 图片。


## 流畅度优化（v22）

页面不再加载旧 `fx.js` / `cosmos.js` 特效引擎；`lab.js` 只保留桌面端轻量位移、坐标读数、时钟、复制邮箱、跑马灯暂停与 Service Worker 注册。`perf.css` 关闭大面积混合模式、移动端背景模糊和形体轮廓动画，并启用 `content-visibility`。每日自动更新时必须保留 `perf.css`，不要重新引入粒子/星场脚本。


## 首页精简（v23）

首页结构固定为：首屏 / 个人宣言 / 实验项目 / 知识索引 / 联系结尾。旧宇宙图片、`fx.js`、`cosmos.js`、`fx.css` 已删除，不要在每日更新中恢复。知识索引默认展示 6 条，完整内容进入博客。


## 自然观测站（v24）

当前视觉方向为 Alpine Observatory（自然观测站）：哑光黑、暖白、鼠尾草绿、少量铜色，衬线展示字体、细线边框、拱形观测窗与自然风景。不要恢复液态金属、铬字、酸性绿或旧宇宙特效。每日更新必须保留 `observatory.css`。


## 纯自然首屏（v25）

首页首屏只保留导航与整屏山峦风景，不放拱形窗、姓名、身份信息或数据条。姓名与邮箱保留在个人宣言、联系结尾、关于页和元数据中。


## Apple 官网式编辑排版（v27）

当前视觉方向为 Apple 官网式大图、大标题、极简留白：白色/浅灰内容区、居中标题、自然风景大图、克制蓝色链接。不要恢复 iOS 分组卡片、底部标签栏、液态金属或拱形窗。每日更新必须保留 `apple.css`。


## Bounce In 首屏动画（v28）

首页标题、副标题和进一步了解链接使用 Animate.css 4.1.1 Bounce In（MIT），依次延迟 0 / 0.14 / 0.28 秒。保留 reduced-motion 降级。


## 沉浸式海洋首页（v29）

首页首屏为原创生成的深海透明水体光柱视觉，左侧大标题、右下滚动提示、白色胶囊按钮；保留 Bounce In 与下方 Apple 式内容区。每日更新必须保留 `ocean.css` 与 `assets/ocean-cube.svg`。


## 鱼群游动动效（v30）

`ocean.js` 在首页深海光柱内绘制 18 条游动小鱼与上升气泡，带尾巴摆动、边界转向、离屏/后台暂停和 reduced-motion 降级。每日更新必须保留。


## 蓝色海洋大鱼缸（v31）

首页为明亮蓝色海洋自然风景，右侧大玻璃鱼缸内有 26 条游动小鱼、上升气泡、水面闪光与光线流动；鼠标靠近鱼群时小鱼会躲开。每日更新必须保留 `ocean.css`、`ocean.js` 与 `assets/ocean-tank.svg`。


## 矩形条加载动画（v32）

全站使用 Uiverse `loaderRectangle`（abrahamcalsin，MIT）改编的五根矩形条加载动画，蓝色海洋渐变背景，加载完成后淡出。


## 高级自然动态系统（v33）

全站使用 `motion.css` / `motion.js`：流动海洋极光、水波纹背景、半透明玻璃内容区、滚动进度、内容浮现、卡片 3D 倾斜、鼠标光晕、首屏轻视差与按钮流光。保留移动端和 reduced-motion 降级。


## 首页背景可读性修复（v34）

首页背景左侧为平静深蓝负空间，右侧为大鱼缸；白色标题、文案阴影与左侧渐变遮罩保证可读性。


## 深海首屏与居中导航（v35）

首屏为深海光束图、无可见文字；导航居中，探索为文章/精选/前沿，无项目模块，保留书架与写作，联系页为 Xavier Lin 名片。


## 首屏原图直显修复（v36）

用户提供的深海光束图以 `deep-sea-img` 图片元素全屏直显，不再只依赖 CSS 背景层。


## 五彩斑斓的亮黑主题（v37）

全站使用 `theme.css` 统一为高级亮黑：黑色玻璃、虹彩渐变、流动光晕与暗色图片处理。每日更新必须保留。
