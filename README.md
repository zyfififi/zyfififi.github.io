# 翟一菲 · 个人主页与项目作品集

网站：<https://zhaiyifei.xin/>，原入口 <https://zyfififi.github.io/> 自动跳转。

个人主页包含求职方向、项目展示、教育背景、技术栈、实习与竞赛经历，以及 PDF / Word 简历下载。简历资料依据 [zyf-resume](https://github.com/zyfififi/zyf-resume)，照片与文档复用该仓库已公开的文件；没有额外公开电话号码或其他个人资料。

## 项目入口

| 项目 | 主入口 | 源码 |
| --- | --- | --- |
| 碳从哪里来 | [交互可视化网站](https://zhaiyifei.xin/Where-Carbon-Begins/) | [Where-Carbon-Begins](https://github.com/zyfififi/Where-Carbon-Begins) |
| 职引未来 | [静态前端演示](https://zhaiyifei.xin/projects/zhiyin/) | [zhiyin-career-platform](https://github.com/zyfififi/zhiyin-career-platform) |
| RAGFlow 多模态优化 | [飞书项目文档](https://ocnwmnyu8yxt.feishu.cn/wiki/XXxkwMtmIiRKx0k5O03cD18zn7c) | [ragflow-multimodal-optimization](https://github.com/zyfififi/ragflow-multimodal-optimization) |

原职引服务 `zhiyin.asia` 已暂停。演示站提供岗位样例筛选、职责详情、岗位—技能关系图和项目架构浏览，不连接原后端，不调用模型，不接收用户简历，也不模拟生成匹配评分。演示中的 7 个岗位来自原仓库的 `data/insert_7_positions.sql`；项目整体规模与演示样例明确区分。

RAGFlow 的 2.23s → 1.78s 与 −20.2% 来自项目 README 和性能记录，测试范围为 8 份素材，不构成普遍性能承诺。飞书文档权限由文档所有者管理，无法访问时可使用同卡片的 GitHub 链接查看公开说明。

## 本地预览

在仓库目录执行 `python -m http.server 8771` 后访问 <http://127.0.0.1:8771/>。也可以使用任意静态服务器。页面不需要构建、数据库或外部前端依赖。

## 发布

仓库名须为 `zyfififi.github.io`，GitHub Pages 来源设为 `main` 根目录。`.nojekyll` 保证直接发布静态文件。自定义域名为 `zhaiyifei.xin`，根目录 `CNAME` 文件需保留。账号下没有单独配置域名的项目站继承主站域名，路径仍为 `/Where-Carbon-Begins/` 等。

DNS 在阿里云管理：根域名的四条 A 记录分别指向 `185.199.108.153`、`185.199.109.153`、`185.199.110.153`、`185.199.111.153`；`www` 的 CNAME 指向 `zyfififi.github.io`。保留 GitHub 所有权验证 TXT 记录。HTTPS 证书由 GitHub 自动管理，首次签发和 DNS 缓存更新可能需要等待；证书就绪后在 Pages 启用 Enforce HTTPS。

简历源仓库和原项目仓库仍独立保留。更新简历内容时需要同步本页文字和 `assets/` 下的下载文档；不会自动从 README 拉取或同步。

## 文件

- `index.html`、`styles.css`、`site.js`：个人主页。
- `assets/`：既有照片、简历、碳可视化实景预览及代码绘制图标。
- `projects/zhiyin/`：独立静态交互演示。
- `THIRD_PARTY_NOTICES.md`：资料来源与许可说明。

手机与桌面均可浏览，支持键盘导航与系统减少动画偏好。没有分析埋点、表单提交或 API 密钥。
