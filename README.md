# 个人博客

静态单页博客 + 站内文章详情页，架构参考 [Lain-Ego0.github.io](https://github.com/Lain-Ego0/Lain-Ego0.github.io)：
纯 HTML/CSS/JavaScript，零构建、零依赖、无外部 CDN，可直接托管在 GitHub Pages。

当前是**空骨架**：所有内容数据为空，区块与渲染逻辑已就绪，填入数据即生效。

## 目录结构

```
personal-blog/
├─ index.html              # 首页：Intro / 项目 / 文章 / 时间轴 / 技术栈
├─ post.html               # 文章详情页模板：post.html?slug=<slug>
├─ assets/
│  ├─ css/style.css        # 设计变量、明暗主题、组件与响应式
│  └─ js/
│     ├─ i18n.js           # 读取 lang/*.json、语言切换
│     ├─ main.js           # 首页数据数组与渲染
│     ├─ markdown.js       # 轻量 Markdown 渲染器
│     └─ post.js           # 详情页：读清单 + 渲染正文
├─ lang/
│  ├─ zh.json              # 中文文案
│  └─ en.json              # 英文文案
├─ posts/
│  ├─ index.json           # 文章清单（当前为空数组）
│  └─ <slug>.md            # 正文（命名见下文）
└─ README.md
```

## 本地预览

页面通过 `fetch` 读取 JSON 与 Markdown，**必须用 HTTP 服务打开**，直接双击 `index.html` 会被浏览器的同源策略拦住。

```powershell
cd personal-blog
python -m http.server 8000
# 打开 http://localhost:8000/
```

也可以用 VS Code 的 Live Server 扩展。

## 填写内容

### 1. 站点与个人文案 → `lang/zh.json`、`lang/en.json`

两份文件的键必须一致，只改值：

| 键 | 位置 |
| --- | --- |
| `meta.title` | 浏览器标题；留空则显示 `Blog` |
| `brand.user` / `brand.host` | 左上角终端 logo，现在为 `user@host` |
| `intro.title` / `intro.desc` | 首屏标题与介绍；留空则整块隐藏 |
| `projects.title` 等 | 各区块标题 |
| `footer.copyright` | 页脚版权；留空则隐藏文字 |

首屏头像：当前不使用头像（容器已移除）。如需启用，在 `index.html` 的 `.intro` 容器中加回
`<div class="avatar-container"><img class="avatar" src="assets/images/avatar.jpg" alt=""></div>`。

### 2. 项目 → `assets/js/main.js` 的 `PROJECTS`

```js
const PROJECTS = [
  {
    img: 'assets/images/your-cover.png', // 可省略，省略则为纯文字卡片
    imageFit: 'cover',                   // 省略时图片按 contain 完整显示
    gallery: ['assets/images/shot-1.jpg'], // 可省略；封面下方的小图，点击新标签页看原图
    titleKey: 'projects.item1.title',    // 文案键，写到 lang/*.json
    descKey: 'projects.item1.desc',
    tags: ['Tag A', 'Tag B'],
    links: [
      { href: 'https://github.com/you/repo', labelKey: 'projects.links.code', icon: 'github' },
      { href: 'https://example.com', label: 'Live demo', icon: 'globe' },
    ],
  },
];
```

`icon` 可选：`link`、`external`、`code`、`globe`、`video`、`book`、`mail`、`doc`、`github`（`assets/js/main.js` 顶部 `ICONS`）。

### 3. 时间轴 → `TIMELINE_EVENTS` + 文案

数组里放文案键，展示顺序即数组顺序：

```js
const TIMELINE_EVENTS = ['timeline.event1', 'timeline.event2'];
```

在 `lang/zh.json` 与 `lang/en.json` 中补齐：

```json
"timeline": {
  "title": "时间轴",
  "event1": { "date": "2026.01", "title": "标题", "desc": "描述" }
}
```

### 4. 技术栈 → `TECH_STACK`

```js
const TECH_STACK = [
  { categoryKey: 'skills.embedded', items: [{ name: 'C/C++', icon: 'code' }] },
];
```

`skills.embedded` 等分类名同样写在两份语言文件里。

### 5. 联系方式 → `CONTACT_LINKS`

```js
const CONTACT_LINKS = [{ href: 'mailto:you@example.com', labelKey: 'contact.email', icon: 'mail' }];
```

`mailto:` 之外的链接会在新标签页打开。

### 6. 文章

两步：在 `posts/index.json` 登记一条，正文写进 `posts/<slug>.md`。

```json
[
  {
    "slug": "hello-world",
    "date": "2026-12-08",
    "tags": ["随笔"],
    "title": { "zh": "第一篇文章", "en": "First post" },
    "desc": { "zh": "摘要", "en": "Summary" },
    "external": ""
  }
]
```

- `title` / `desc` 可写纯字符串（中英共用），也可写 `{ "zh": "...", "en": "..." }`。
- 填了 `external` 即为外链文章：标题直接跳外链，卡片上另有「阅读」进入站内页（若同时给了 `slug`）。
- 只做外链、不建站内页时，可以省略 `slug`，此时卡片只提供「原文」按钮。

正文文件名：

- `posts/<slug>.zh.md` / `posts/<slug>.en.md` —— 分语言正文，优先读取；
- `posts/<slug>.md` —— 两种语言共用的回退正文。

正文只写 Markdown，不要再写标题（标题取自清单）。

支持的 Markdown：标题 `#`~`######`、**加粗**、*斜体*、~~删除线~~、`行内代码`、围栏代码块、链接、图片、引用、无序/有序列表（单层）、分隔线、简单管道表格。不支持内嵌 HTML 与嵌套列表。

## 主题与语言

- 主题：`<html data-theme="light|dark">`，切换结果存 `localStorage.theme`；首屏内联脚本先恢复，避免闪白。
- 语言：`lang/zh.json` / `lang/en.json`，选择存 `localStorage.lang`；首次访问按浏览器语言判断。
- 切换语言会派发 `window` 事件 `i18nLoaded`，首页与详情页据此重绘。

## 空数据处理

数据为空时区块骨架保留、不渲染卡片；`intro.title`、`intro.desc`、页脚文字为空时自动隐藏，不会留下空占位。

## 部署到 GitHub Pages

本站所有资源均为相对路径，用户站点与项目站点都能直接用，**不要**改成 `/assets/...` 这类绝对路径。

1. 新建仓库：用户站点用 `<你的用户名>.github.io`，项目站点用任意名（地址为 `https://<用户名>.github.io/<仓库名>/`）。
2. 关联并推送：

   ```powershell
   git remote add origin https://github.com/<用户名>/<仓库名>.git
   git branch -M main
   git push -u origin main
   ```

3. 仓库 **Settings → Pages → Build and deployment**：Source 选 `Deploy from a branch`，Branch 选 `main`、目录选 `/(root)`，保存。
4. 等待 Actions 完成，访问 Pages 给出的地址。

绑定自定义域名：在仓库根目录加 `CNAME` 文件（内容为域名，无协议无斜杠），到域名服务商加 `CNAME` 记录指向 `<用户名>.github.io`，再在 Pages 里开启 `Enforce HTTPS`。

## 取舍说明

- 无构建、无 npm 依赖，新增文章只需写 Markdown 并登记一条清单。
- 不使用 Font Awesome 等外部 CDN，图标全部内联 SVG，离线与国内网络都不会缺图标。
- 语言切换只覆盖界面与文案层；正文按 `<slug>.<lang>.md` 提供，缺省回退到 `<slug>.md`。
