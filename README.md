# 🔥 Hot News Aggregator

热点新闻聚合系统 - 自动抓取多平台热点，支持飞书推送和 Web 展示。

[![Hot News](https://github.com/lvenle/hot-news/actions/workflows/fetch.yml/badge.svg)](https://github.com/lvenle/hot-news/actions/workflows/fetch.yml)
[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-Live-blue)](https://lvenle.github.io/hot-news/)

## 🎯 功能特性

- **📚 知乎热榜** - 知乎热门话题（[需配置 Cookie](ZHIHU_SETUP.md)）
- **📱 微博热搜** - 实时获取微博热门话题 ([使用说明](WEIBO_SETUP.md))
- **🌍 Reddit** - 国际新闻热点
- **💻 Hacker News** - 技术圈热门讨论
- **🐙 GitHub Trending** - 热门开源项目
- **📺 B站热门** - 视频热门排行
- **🚀 Product Hunt** - 新产品发现
- **📲 飞书推送** - 自动推送到手机
- **🌐 Web 展示** - GitHub Pages 在线查看

## ⏰ 更新频率

每天 **7:00 - 21:00**，整点自动更新（共15次）

## 🚀 快速部署

### 1. Fork 本仓库

点击右上角 "Fork" 按钮，将仓库复制到你的账号下。

### 2. 启用 GitHub Pages

1. 进入仓库 Settings → Pages
2. Source 选择 "GitHub Actions"
3. 保存

### 3. 配置飞书推送（可选）

1. 在飞书群中添加自定义机器人，获取 Webhook URL
2. 在你的仓库中设置 Secrets：
   - `FEISHU_ENABLED`: `true`
   - `FEISHU_WEBHOOK`: 你的 Webhook URL

Settings → Secrets and variables → Actions → New repository secret

### 4. 手动触发测试

进入 Actions → Hot News Aggregator → Run workflow

### 5. 访问你的热点页面

部署完成后，访问：
```
https://[你的用户名].github.io/hot-news/
```

## 📁 项目结构

```
.
├── .github/
│   └── workflows/
│       └── fetch.yml      # GitHub Actions 工作流
├── src/
│   └── fetch.js           # 主爬虫脚本
├── docs/                  # 生成的网页文件
│   ├── index.html         # 主页面
│   ├── index.md           # Markdown 版本
│   └── latest.json        # 最新数据
├── package.json
└── README.md
```

## 🔧 本地开发

```bash
# 克隆仓库
git clone https://github.com/lvenle/hot-news.git
cd hot-news

# 安装依赖
npm install

# 本地运行
npm start

# 查看输出
open docs/index.html
```

## 📝 环境变量

| 变量 | 说明 | 必需 |
|------|------|------|
| `ZHIHU_COOKIE` | 知乎登录 Cookie（获取热榜必需）| 否 |
| `FEISHU_ENABLED` | 是否启用飞书推送 | 否 |
| `FEISHU_WEBHOOK` | 飞书机器人 Webhook | 否 |
| `GITHUB_WORKSPACE` | GitHub Actions 工作目录 | 否 |

### 📚 知乎 Cookie 配置（可选）

知乎热榜需要登录状态才能访问，你可以通过以下步骤获取 Cookie：

1. 登录 https://www.zhihu.com/hot
2. 按 F12 打开开发者工具 → Network 标签
3. 刷新页面，找到 `topstory/hot-lists` 请求
4. 右键 → Copy → Copy as cURL (bash)
5. 提取其中的 `Cookie: ` 后的字符串

然后在 GitHub Secrets 中添加：
- Name: `ZHIHU_COOKIE`
- Value: 复制的 Cookie 字符串

> ⚠️ Cookie 有过期时间，需要定期更新（通常 1-3 个月）

## 🎨 自定义

### 添加新的数据源

编辑 `src/fetch.js`，添加新的抓取函数：

```javascript
async function fetchNewSource() {
  // 你的抓取逻辑
  return [{ rank: 1, title: '...', url: '...' }];
}
```

然后在 `main()` 中调用并处理数据。

### 修改定时频率

编辑 `.github/workflows/fetch.yml`：

```yaml
schedule:
  - cron: '0 * * * *'  # 每小时
  - cron: '0 */2 * * *' # 每2小时
```

Cron 表达式参考：[crontab.guru](https://crontab.guru/)

## 📄 许可证

MIT License - 自由使用和修改

## 💖 致谢

- 数据源：微博、Reddit、Hacker News、GitHub、B站、Product Hunt
- 托管：GitHub Actions + GitHub Pages

---

<p align="center">Made with ❤️ by Hot News Bot</p>
