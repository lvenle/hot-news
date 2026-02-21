#!/bin/bash
# 部署脚本 - 推送到 GitHub

set -e

echo "🚀 Hot News Aggregator 部署脚本"
echo "================================"

# 检查是否在正确的目录
if [ ! -f "package.json" ]; then
    echo "❌ 错误：请在 hot-news 目录下运行此脚本"
    exit 1
fi

# 读取 GitHub 用户名
echo ""
read -p "请输入你的 GitHub 用户名: " GITHUB_USER

if [ -z "$GITHUB_USER" ]; then
    echo "❌ 用户名不能为空"
    exit 1
fi

# 更新 package.json 中的仓库地址
echo "📦 更新配置..."
sed -i.bak "s|lvenle|$GITHUB_USER|g" package.json
sed -i.bak "s|lvenle|$GITHUB_USER|g" README.md
rm -f package.json.bak README.md.bak

# 初始化 git（如果不存在）
if [ ! -d ".git" ]; then
    echo "🔧 初始化 Git 仓库..."
    git init
fi

# 添加所有文件
echo "📁 添加文件..."
git add .

# 提交
echo "💾 提交更改..."
git commit -m "Initial commit: Hot News Aggregator v2.0" || echo "已提交"

# 添加远程仓库（如果不存在）
if ! git remote | grep -q "origin"; then
    echo "🔗 添加远程仓库..."
    git remote add origin "https://github.com/$GITHUB_USER/hot-news.git"
fi

# 推送到 GitHub
echo "☁️ 推送到 GitHub..."
git branch -M main
git push -u origin main -f || echo "⚠️ 推送失败，请检查 GitHub 仓库是否存在"

echo ""
echo "✅ 部署完成！"
echo ""
echo "📋 下一步操作："
echo "1. 在 GitHub 创建仓库: https://github.com/new"
echo "   仓库名: hot-news"
echo "   不要勾选 README 和 .gitignore"
echo ""
echo "2. 启用 GitHub Pages:"
echo "   Settings → Pages → Source → GitHub Actions"
echo ""
echo "3. 配置飞书推送（可选）:"
echo "   Settings → Secrets → New repository secret"
echo "   添加 FEISHU_WEBHOOK 和 FEISHU_ENABLED"
echo ""
echo "4. 访问你的热点页面:"
echo "   https://$GITHUB_USER.github.io/hot-news/"
echo ""
echo "5. 手动运行测试:"
echo "   Actions → Hot News Aggregator → Run workflow"
