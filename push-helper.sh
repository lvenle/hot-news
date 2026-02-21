#!/bin/bash
# GitHub 推送助手脚本

echo "🚀 Hot News Aggregator - GitHub 推送助手"
echo "=========================================="
echo ""
echo "GitHub 地址: https://github.com/lvenle/hot-news"
echo ""

# 检查是否已安装 gh CLI
if command -v gh &> /dev/null; then
    echo "✅ 检测到 GitHub CLI (gh)"
    echo ""
    read -p "是否使用 GitHub CLI 推送? (y/n): " use_gh
    
    if [ "$use_gh" = "y" ] || [ "$use_gh" = "Y" ]; then
        echo ""
        echo "📋 步骤:"
        echo "1. 确保已通过 'gh auth login' 登录"
        echo "2. 运行以下命令:"
        echo ""
        echo "   cd ~/Projects/hot-news"
        echo "   gh repo create hot-news --public --source=. --push"
        echo ""
        echo "或手动推送:"
        echo "   git push -u origin main"
        echo ""
        exit 0
    fi
fi

# 方法2: 使用 Personal Access Token
echo "📋 方法一：使用 Personal Access Token (推荐)"
echo ""
echo "步骤 1: 在 GitHub 创建 Personal Access Token"
echo "   访问: https://github.com/settings/tokens/new"
echo "   勾选 'repo' 权限"
echo "   点击 Generate token"
echo "   复制生成的 token"
echo ""
echo "步骤 2: 使用 token 推送"
echo "   cd ~/Projects/hot-news"
echo "   git remote set-url origin https://TOKEN@github.com/lvenle/hot-news.git"
echo "   (将 TOKEN 替换为你的实际 token)"
echo "   git push -u origin main"
echo ""

# 方法3: SSH 方式
echo "📋 方法二：使用 SSH (已配置 SSH 密钥的用户)"
echo ""
echo "   cd ~/Projects/hot-news"
echo "   git remote set-url origin git@github.com:lvenle/hot-news.git"
echo "   git push -u origin main"
echo ""

# 方法4: 手动上传
echo "📋 方法三：手动上传 (最简单)"
echo ""
echo "步骤 1: 在 GitHub 创建空仓库"
echo "   访问: https://github.com/new"
echo "   Repository name: hot-news"
echo "   选择 Public"
echo "   ❌ 不要勾选 Add a README"
echo "   点击 Create repository"
echo ""
echo "步骤 2: 下载并解压项目文件"
echo "   项目文件位置: ~/Projects/hot-news/"
echo "   压缩包位置: ~/hot-news.bundle"
echo ""
echo "步骤 3: 上传文件"
echo "   在 GitHub 仓库页面点击 'uploading an existing file'"
echo "   拖拽上传所有文件"
echo "   点击 Commit changes"
echo ""

echo "=========================================="
echo ""
echo "💡 推荐使用 方法一 (Personal Access Token)"
echo ""
echo "完成后，记得在 GitHub 启用 GitHub Pages:"
echo "   Settings → Pages → Source → GitHub Actions"
echo ""
