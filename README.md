# Knowledge

Xavier Lin 的个人知识库书架，部署到 [https://awmd23.xyz](https://awmd23.xyz)。站点主体仍是静态页面；个人记录同步和访客留言由 Cloudflare Pages Functions + D1 提供。

未配置数据库或站主口令时，公开页面仍可构建和浏览。同步、登录和留言会提示暂不可用，不会让整站失效。

## 本地预览

```bash
# 仅静态页面
python3 -m http.server 8000

# 含本地 D1 与 Functions（推荐）
npx wrangler pages dev . --d1 DB --binding OWNER_SECRET=local-dev-secret
```

本地预览用的 `OWNER_SECRET` 只用于本机，不要把它写进仓库，也不要当成线上口令。

## Cloudflare 设置（简体中文）

线上项目继续使用现有 Cloudflare Pages 与域名 `awmd23.xyz`。不要把带占位数据库 ID 的 `wrangler.toml` 提交进仓库，以免覆盖现有 Pages 部署配置。

### 1. 创建 D1 数据库

1. 打开 [Cloudflare 控制台](https://dash.cloudflare.com/)，进入 **Storage & Databases → D1 SQL database**。
2. 点击 **Create database**。
3. 数据库名称填写：`knowledge`。
4. 创建完成后复制 **Database ID**，后面绑定要用。

也可以在已登录的机器上执行：

```bash
npx wrangler d1 create knowledge
```

### 2. 把数据库绑定到 Pages 项目

1. 进入 **Workers & Pages**，打开当前站点对应的 Pages 项目。
2. 打开 **Settings → Bindings**（或 **Functions → D1 database bindings**）。
3. 添加 D1 绑定：
   - Variable name / 绑定名：`DB`
   - D1 database：选择刚创建的 `knowledge`
4. 生产环境（Production）和预览环境（Preview）都要绑定同一个 `DB`，否则预览部署里同步和留言不可用。
5. 保存后重新部署一次，让 Functions 拿到绑定。

绑定名必须是 **`DB`**。Pages Functions 通过 `env.DB` 访问数据库。首次请求时会自动建表，不必手动执行 SQL。

### 3. 设置站主口令

1. 仍在该 Pages 项目中，打开 **Settings → Variables and Secrets**。
2. 新增 Secret：
   - 名称：`OWNER_SECRET`
   - 值：一段足够长的随机口令，由站主自行生成并保存。
3. 类型选择 **Secret / Encrypt**，不要用明文环境变量。
4. Production 与 Preview 都要设置。
5. 保存后重新部署。

绑定名必须是 **`OWNER_SECRET`**。登录后服务器会签发 `HttpOnly`、`SameSite=Strict` 的会话 Cookie。未设置该 Secret 时，登录接口失败关闭，任何人都不能读取私人记录或写入数据。

不要把口令写进代码、Issue、截图或聊天记录。本仓库不包含任何真实口令。

### 4. 部署与验证

1. 将本 Pull Request 合并到 `main` 之前，可先打开 Cloudflare Pages 为该 PR 生成的预览地址（若已启用预览部署）。
2. 确认公开首页、作品、博客仍可打开。
3. 打开 `/write`，用 `OWNER_SECRET` 登录。
4. 在写作台点击「迁移本机记录」，把旧的 localStorage 记录合并到云端。
5. 用另一台设备或另一个浏览器登录，确认笔记、书架和阅读规划出现。
6. 打开 `/guestbook` 发表一条留言，再用站主身份隐藏或删除。

### 绑定与密钥一览

| 名称 | 类型 | 用途 |
| --- | --- | --- |
| `DB` | D1 绑定 | 保存私人记录、公开文章状态和留言 |
| `OWNER_SECRET` | Pages Secret | 站主登录、签发会话、失败关闭 |

## 日常使用

- 公开浏览不需要登录。
- 站主在写作台登录后，笔记、书架和阅读规划会自动同步。
- 「迁移本机记录」会把当前浏览器里的旧数据合并到云端，不会清空本机原记录。
- 「导出完整备份」仍然可用。导入 JSON 会合并，不会覆盖未包含的记录。
- 写作台分为「写日记」和「写文章」。日记按日期保存，始终只留给自己，服务器不会把它放进公开列表。文章可以登录后「公开发布」或「取消公开」。
- 旧记录里分类为「随记」、或带有「日记」标签的，会归入日记；其余归入文章。导入备份时同样按这个规则整理。
- 记录默认私密。不必再粘贴 GitHub Token。
- 访客可在 `/guestbook` 和文章页留言。站主登录后可隐藏或删除。

## 新增作品

编辑 `works-data.js`，按现有字段追加一条即可。首页和作品页会一起更新。不要编造尚未完成的项目。

## 文件说明

| 文件 | 说明 |
| --- | --- |
| `index.html` | 首页 |
| `works.html` / `works-data.js` | 作品列表与作品数据 |
| `guestbook.html` | 访客留言板 |
| `write.html` | 写作台：写日记与写文章。日记始终私密，只有文章可以公开发布 |
| `assets/landscapes/` | 站点山水风景图。摄影：Dreamy Pixel、Vyacheslav Argenberg，CC BY 4.0。首页诗页暮湖：Eric Kilby，CC BY-SA 2.0。摄影署名在联系页和更新记录页页脚 |
| `assets/fonts/` | 首页竖排诗所用的霞鹜文楷子集，许可为 SIL Open Font License 1.1 |
| `functions/` | Pages Functions：登录、同步、留言 |
| `cloud.js` | 前端同步与留言客户端 |
| `theme.css` | 统一视觉主题的源文件。页面实际加载 `/fp/` 里按内容哈希命名的合并样式 |
| `scripts/fingerprint.mjs` | 修改 CSS 或 JS 后运行 `node scripts/fingerprint.mjs`，重新生成哈希文件名并更新页面引用 |
| `sw.js` | 离线外壳；不缓存 `/api/`。带哈希的 CSS/JS 可长期缓存，HTML 与 `sw.js` 每次重新验证 |

作者：Xavier Lin  
邮箱：zhangta521597@gmail.com
