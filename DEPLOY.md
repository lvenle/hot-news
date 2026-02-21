# 🚀 部署指南

## 方式一：一键部署（推荐）

### 1. 在 GitHub 创建仓库

访问：https://github.com/new

- Repository name: `hot-news`
- Description: `热点新闻聚合系统`
- 选择 **Public**（Public 才能使用免费 GitHub Pages）
- ❌ 不要勾选 "Add a README file"
- ❌ 不要勾选 "Add .gitignore"
- ❌ 不要勾选 "Choose a license"
- 点击 **Create repository**

### 2. 推送代码到 GitHub

在终端执行：

```bash
cd ~/Projects/hot-news

# 初始化 git
git init

# 添加所有文件
git add .

# 提交
git commit -m "Initial commit: Hot News Aggregator v2.0"

# 添加远程仓库（替换 YOUR_USERNAME 为你的 GitHub 用户名）
git remote add origin https://github.com/YOUR_USERNAME/hot-news.git

# 推送
git branch -M main
git push -u origin main
```

### 3. 启用 GitHub Pages

1. 打开仓库页面 → Settings → Pages
2. Source 选择 **GitHub Actions**
3. 保存

### 4. 配置飞书推送（可选）

**步骤1：创建飞书机器人**
1. 打开飞书，进入任意群聊
2. 群设置 → 群机器人 → 添加机器人
3. 选择 "自定义机器人"
4. 复制 Webhook 地址

**步骤2：添加到 GitHub Secrets**
1. 仓库页面 → Settings → Secrets and variables → Actions
2. 点击 **New repository secret**
3. 添加两个 secret：
   - Name: `FEISHU_ENABLED`，Value: `true`
   - Name: `FEISHU_WEBHOOK`，Value: 你的 Webhook URL

### 5. 测试运行

1. 仓库页面 → Actions → Hot News Aggregator
2. 点击 **Run workflow**
3. 等待运行完成（约1-2分钟）
4. 访问你的页面：`https://YOUR_USERNAME.github.io/hot-news/`

---

## 方式二：使用部署脚本

```bash
cd ~/Projects/hot-news
chmod +x deploy.sh
./deploy.sh
```

按提示输入 GitHub 用户名即可。

---

## ✅ 验证部署成功

**检查清单：**
- [ ] 代码已推送到 GitHub
- [ ] GitHub Actions 运行成功（显示绿色 ✓）
- [ ] GitHub Pages 已启用
- [ ] 能访问 `https://[用户名].github.io/hot-news/`
- [ ] 页面显示最新热点数据

---

## 🔧 常见问题

### 1. Actions 运行失败

**原因：** GitHub Actions 可能需要授权

**解决：**
- Settings → Actions → General
- Workflow permissions 选择 "Read and write permissions"
- 勾选 "Allow GitHub Actions to create and approve pull requests"

### 2. 页面 404

**原因：** GitHub Pages 需要几分钟部署

**解决：**
- 等待 2-5 分钟
- 检查 Settings → Pages 显示 "Your site is live"

### 3. 飞书推送失败

**原因：** Webhook 配置错误

**解决：**
- 检查 Secrets 是否正确设置
- 在飞书群中测试机器人是否正常工作

---

## 📱 如何使用

### 查看热点
1. 浏览器访问你的页面
2. 或等待飞书定时推送

### 手动更新
1. 进入 Actions → Hot News Aggregator
2. 点击 "Run workflow"
3. 等待完成

### 修改定时频率
编辑 `.github/workflows/fetch.yml`：

```yaml
# 每小时运行
schedule:
  - cron: '0 * * * *'

# 或每2小时
schedule:
  - cron: '0 */2 * * *'

# 或每天特定时间（早8点、午12点、晚6点）
schedule:
  - cron: '0 8,12,18 * * *'
```

---

## 🎉 完成！

你的热点聚合系统现在：
- ✅ 每小时自动抓取6个平台的热点
- ✅ 生成精美的 Web 页面
- ✅ 推送到飞书（如果配置了）
- ✅ 完全免费，无需服务器

有任何问题随时问我！
