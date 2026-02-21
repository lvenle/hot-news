# 📚 知乎热榜配置指南

知乎热榜需要登录状态才能访问。以下是详细的配置步骤。

---

## 🎯 获取知乎 Cookie

### 方法 1：浏览器开发者工具（推荐）

**步骤 1：** 登录知乎
1. 打开浏览器，访问 https://www.zhihu.com
2. 登录你的知乎账号
3. 访问 https://www.zhihu.com/hot

**步骤 2：** 打开开发者工具
1. 按 `F12` 或右键选择 "检查"
2. 切换到 **Network**（网络）标签
3. 按 `Ctrl+R` 刷新页面

**步骤 3：** 找到 API 请求
1. 在 Network 面板中，找到名称包含 `hot-lists` 的请求
2. 如果没有，在过滤器中输入 `api` 或 `hot`
3. 点击该请求

**步骤 4：** 复制 Cookie
1. 在右侧面板中选择 **Headers**（标头）
2. 找到 **Request Headers**（请求标头）
3. 找到 `cookie:` 字段
4. 复制整个 cookie 字符串（通常很长）

**步骤 5：** 保存 Cookie
将复制的内容保存下来，下一步会用到。

---

### 方法 2：控制台直接获取

**步骤 1：** 登录知乎并访问热榜页面
```
https://www.zhihu.com/hot
```

**步骤 2：** 打开开发者工具控制台
按 `F12` → Console（控制台）

**步骤 3：** 输入以下代码并回车
```javascript
document.cookie
```

**步骤 4：** 复制输出的字符串
这就是你的 Cookie。

> ⚠️ 注意：这种方式获取的 Cookie 可能不完整，建议优先使用 **方法 1**

---

## 🔧 配置到 GitHub Secrets

**步骤 1：** 打开你的 GitHub 仓库
```
https://github.com/你的用户名/hot-news
```

**步骤 2：** 进入 Secrets 设置
1. 点击 **Settings**（设置）
2. 在左侧菜单中选择 **Secrets and variables** → **Actions**
3. 点击 **New repository secret**（新建仓库密钥）

**步骤 3：** 添加 ZHIHU_COOKIE
- **Name**: `ZHIHU_COOKIE`
- **Secret**: 粘贴你复制的 Cookie 字符串
- 点击 **Add secret**

**步骤 4：** 测试运行
1. 进入 **Actions** 标签
2. 选择 **Hot News Aggregator**
3. 点击 **Run workflow**
4. 等待运行完成
5. 查看日志，应该能看到 "✅ 知乎热榜获取成功"

---

## ⚠️ 注意事项

### Cookie 有效期
- 知乎 Cookie 通常有效期为 **1-3 个月**
- 当你修改密码或退出登录时，Cookie 会失效
- 建议每 2 个月更新一次 Cookie

### 隐私安全
- **不要** 将你的 Cookie 分享给他人
- Cookie 包含你的登录凭证，泄露可能导致账号被盗
- 只在私有仓库中使用此功能

### 更新 Cookie
当 Cookie 过期时，重复上述步骤获取新的 Cookie，然后在 GitHub Secrets 中更新。

---

## 🐛 故障排除

### 问题：知乎热榜获取失败

**可能原因：**
1. Cookie 未设置或已过期
2. Cookie 格式不正确
3. 知乎 API 变更

**解决方法：**
1. 检查 GitHub Secrets 中是否已设置 `ZHIHU_COOKIE`
2. 重新获取 Cookie 并更新
3. 检查 GitHub Actions 日志中的错误信息

### 问题：Cookie 太长无法保存

**解决方法：**
GitHub Secrets 支持最多 48KB 的字符串，知乎 Cookie 通常不会超出此限制。如果确实太长，可以尝试：
1. 只复制关键字段（如 `_xsrf`, `z_c0`, `d_c0` 等）
2. 删除不必要的字段

---

## 💡 替代方案

如果你不想配置 Cookie，系统会自动跳过知乎热榜，只显示其他数据源（微博、Reddit 等）。

你也可以考虑使用以下替代方案：
- 增加更多的 RSS 数据源
- 使用其他不需要登录的国内新闻源

---

## 📸 截图示例

### 在 Network 面板中找到请求
```
Name          Status  Type    Size
hot-lists     200     xhr     12.3 KB
```

### Headers 中的 Cookie 字段
```
cookie: _xsrf=xxx; z_c0=xxx; d_c0=xxx; ...
```

---

如有问题，请提交 Issue 或查看项目文档。
