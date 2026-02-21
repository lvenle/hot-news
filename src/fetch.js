const axios = require('axios');
const cheerio = require('cheerio');
const Parser = require('rss-parser');
const fs = require('fs');
const path = require('path');
const { fetchZhihu } = require('./zhihu');

const rssParser = new Parser({
  timeout: 10000,
  headers: {
    'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36'
  }
});

// 配置
const CONFIG = {
  sources: {
    weibo: {
      name: '微博热搜',
      url: 'https://weibo.com/ajax/side/hotSearch',
      icon: '📱'
    },
    reddit: {
      name: 'Reddit World News',
      url: 'https://www.reddit.com/r/worldnews/top/.json?limit=15&t=day',
      icon: '🌍'
    },
    hackernews: {
      name: 'Hacker News',
      url: 'https://hacker-news.firebaseio.com/v0/topstories.json',
      icon: '💻'
    },
    github: {
      name: 'GitHub Trending',
      url: 'https://github.com/trending',
      icon: '🐙'
    },
    bilibili: {
      name: 'B站热门',
      url: 'https://api.bilibili.com/x/web-interface/ranking/v2?rid=0&type=all',
      icon: '📺'
    },
    producthunt: {
      name: 'Product Hunt',
      rss: 'https://www.producthunt.com/feed',
      icon: '🚀'
    },
    zhihu: {
      name: '知乎热榜',
      url: 'https://www.zhihu.com/hot',
      icon: '📚',
      requiresCookie: true
    }
  },
  feishu: {
    enabled: process.env.FEISHU_ENABLED === 'true',
    webhook: process.env.FEISHU_WEBHOOK || ''
  },
  outputDir: process.env.GITHUB_WORKSPACE ? './docs' : './docs',
  keepDays: 7
};

function getCurrentTime() {
  return new Date().toLocaleString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    month: 'short',
    day: 'numeric',
    hour12: false
  });
}

function getISOTime() {
  return new Date().toISOString();
}

// 数据抓取函数
async function fetchWeibo() {
  try {
    console.log('📡 获取微博热搜...');
    const response = await axios.get(CONFIG.sources.weibo.url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
        'Referer': 'https://weibo.com/hot/search'
      },
      timeout: 15000
    });
    
    const hotList = response.data.data?.realtime || [];
    return hotList.slice(0, 10).map((item, index) => ({
      rank: index + 1,
      title: item.note || '无标题',
      url: `https://s.weibo.com/weibo?q=${encodeURIComponent(item.note || '')}`,
      hot: item.num ? `${(item.num / 10000).toFixed(1)}万` : '',
      tag: item.category || ''
    }));
  } catch (error) {
    console.error('❌ 微博获取失败:', error.message);
    return [];
  }
}

async function fetchReddit() {
  try {
    console.log('📡 获取 Reddit...');
    const response = await axios.get(CONFIG.sources.reddit.url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36'
      },
      timeout: 15000
    });
    
    const posts = response.data.data?.children || [];
    return posts.slice(0, 10).map((post, index) => {
      const data = post.data || {};
      return {
        rank: index + 1,
        title: data.title || 'No Title',
        url: `https://reddit.com${data.permalink || ''}`,
        score: (data.score || 0).toLocaleString(),
        comments: (data.num_comments || 0).toLocaleString()
      };
    });
  } catch (error) {
    console.error('❌ Reddit 获取失败:', error.message);
    return [];
  }
}

async function fetchHN() {
  try {
    console.log('📡 获取 Hacker News...');
    const response = await axios.get(CONFIG.sources.hackernews.url, { timeout: 10000 });
    const topIds = response.data.slice(0, 8);
    
    const stories = [];
    for (const id of topIds) {
      try {
        const storyRes = await axios.get(
          `https://hacker-news.firebaseio.com/v0/item/${id}.json`,
          { timeout: 5000 }
        );
        const story = storyRes.data;
        if (story && story.title) {
          stories.push({
            rank: stories.length + 1,
            title: story.title,
            url: story.url || `https://news.ycombinator.com/item?id=${id}`,
            score: story.score || 0,
            comments: story.descendants || 0
          });
        }
      } catch (e) {}
    }
    return stories;
  } catch (error) {
    console.error('❌ HN 获取失败:', error.message);
    return [];
  }
}

async function fetchGitHub() {
  try {
    console.log('📡 获取 GitHub Trending...');
    const response = await axios.get('https://github.com/trending', {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
        'Accept': 'text/html'
      },
      timeout: 15000
    });
    
    const $ = cheerio.load(response.data);
    const repos = [];
    
    $('article.Box-row').each((index, element) => {
      if (index >= 8) return;
      
      const $el = $(element);
      const link = $el.find('h2 a').attr('href');
      const title = $el.find('h2 a').text().trim().replace(/\s+/g, '');
      const description = $el.find('p').text().trim();
      const starsText = $el.find('a[href$="stargazers"]').text().trim();
      const lang = $el.find('[itemprop="programmingLanguage"]').text().trim();
      
      if (title && link) {
        repos.push({
          rank: index + 1,
          title: title,
          url: `https://github.com${link}`,
          description: description ? description.substring(0, 60) : '',
          stars: starsText || '0',
          language: lang || 'Unknown'
        });
      }
    });
    
    return repos;
  } catch (error) {
    console.error('❌ GitHub 获取失败:', error.message);
    return [];
  }
}

async function fetchBilibili() {
  try {
    console.log('📡 获取 B站热门...');
    const response = await axios.get(CONFIG.sources.bilibili.url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
        'Referer': 'https://www.bilibili.com'
      },
      timeout: 15000
    });
    
    const list = response.data.data?.list || [];
    return list.slice(0, 10).map((item, index) => ({
      rank: index + 1,
      title: item.title || '无标题',
      url: `https://www.bilibili.com/video/${item.bvid}`,
      author: item.owner?.name || '',
      views: item.stat?.view ? `${(item.stat.view / 10000).toFixed(1)}万` : '0',
      hot: item.score || 0
    }));
  } catch (error) {
    console.error('❌ B站获取失败:', error.message);
    return [];
  }
}

async function fetchProductHunt() {
  try {
    console.log('📡 获取 Product Hunt...');
    const feed = await rssParser.parseURL(CONFIG.sources.producthunt.rss);
    
    return feed.items.slice(0, 8).map((item, index) => ({
      rank: index + 1,
      title: item.title || 'No Title',
      url: item.link || '',
      description: item.contentSnippet ? item.contentSnippet.substring(0, 80) : '',
      votes: ''
    }));
  } catch (error) {
    console.error('❌ Product Hunt 获取失败:', error.message);
    return [];
  }
}

// 数据处理和存储
function ensureOutputDir() {
  const dir = CONFIG.outputDir;
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return dir;
}

function saveJSON(data) {
  const dir = ensureOutputDir();
  const filename = `hot-news-${new Date().toISOString().split('T')[0]}.json`;
  const filepath = path.join(dir, filename);
  
  fs.writeFileSync(filepath, JSON.stringify(data, null, 2), 'utf-8');
  console.log(`💾 数据已保存: ${filepath}`);
  
  const latestPath = path.join(dir, 'latest.json');
  fs.writeFileSync(latestPath, JSON.stringify(data, null, 2), 'utf-8');
  
  return filepath;
}

function generateMarkdown(data) {
  const time = getCurrentTime();
  let md = `# 🔥 热点聚合 | ${time}\n\n`;
  md += `> 更新时间: ${getISOTime()}\n\n`;
  
  if (data.zhihu?.length > 0) {
    md += `## 📚 知乎热榜 Top 10\n\n`;
    data.zhihu.forEach(item => {
      md += `${item.rank}. [${item.title}](${item.url})`;
      if (item.hot) md += ` 🔥${item.hot}`;
      md += '\n';
    });
    md += '\n';
  }
  
  if (data.weibo?.length > 0) {
    md += `## 📱 微博热搜 Top 10\n\n`;
    data.weibo.forEach(item => {
      md += `${item.rank}. [${item.title}](${item.url})`;
      if (item.hot) md += ` 🔥${item.hot}`;
      md += '\n';
    });
    md += '\n';
  }
  
  if (data.reddit?.length > 0) {
    md += `## 🌍 Reddit World News Top 10\n\n`;
    data.reddit.forEach(item => {
      md += `${item.rank}. [${item.title}](${item.url})\n`;
      md += `   👍 ${item.score} 💬 ${item.comments}\n`;
    });
    md += '\n';
  }
  
  if (data.hackernews?.length > 0) {
    md += `## 💻 Hacker News Top 8\n\n`;
    data.hackernews.forEach(item => {
      md += `${item.rank}. [${item.title}](${item.url})\n`;
      md += `   ⬆️ ${item.score} 💬 ${item.comments}\n`;
    });
    md += '\n';
  }
  
  if (data.github?.length > 0) {
    md += `## 🐙 GitHub Trending Top 8\n\n`;
    data.github.forEach(item => {
      md += `${item.rank}. [${item.title}](${item.url})\n`;
      if (item.description) md += `   ${item.description}\n`;
      md += `   ⭐ ${item.stars} 📝 ${item.language}\n`;
    });
    md += '\n';
  }
  
  if (data.bilibili?.length > 0) {
    md += `## 📺 B站热门 Top 10\n\n`;
    data.bilibili.forEach(item => {
      md += `${item.rank}. [${item.title}](${item.url})\n`;
      md += `   👤 ${item.author} ▶️ ${item.views}\n`;
    });
    md += '\n';
  }
  
  if (data.producthunt?.length > 0) {
    md += `## 🚀 Product Hunt Top 8\n\n`;
    data.producthunt.forEach(item => {
      md += `${item.rank}. [${item.title}](${item.url})\n`;
      if (item.description) md += `   ${item.description}\n`;
    });
    md += '\n';
  }
  
  md += `---\n`;
  md += `*由 Hot News Aggregator 自动生成*\n`;
  
  return md;
}

function saveMarkdown(md) {
  const dir = ensureOutputDir();
  const filepath = path.join(dir, 'index.md');
  fs.writeFileSync(filepath, md, 'utf-8');
  console.log(`📝 Markdown 已保存: ${filepath}`);
  return filepath;
}

function generateHTML(data) {
  const time = getCurrentTime();
  
  const sections = [];
  
  if (data.zhihu?.length > 0) {
    sections.push(`
      <div class="section">
        <h2>📚 知乎热榜</h2>
        <ul>
          ${data.zhihu.map(item => `
            <li>
              <span class="rank">${item.rank}</span>
              <a href="${item.url}" target="_blank">${item.title}</a>
              ${item.hot ? `<span class="hot">${item.hot}</span>` : ''}
            </li>
          `).join('')}
        </ul>
      </div>
    `);
  }
  
  if (data.weibo?.length > 0) {
    sections.push(`
      <div class="section">
        <h2>📱 微博热搜</h2>
        <ul>
          ${data.weibo.map(item => `
            <li>
              <span class="rank">${item.rank}</span>
              <a href="${item.url}" target="_blank">${item.title}</a>
              ${item.hot ? `<span class="hot">${item.hot}</span>` : ''}
            </li>
          `).join('')}
        </ul>
      </div>
    `);
  }
  
  if (data.reddit?.length > 0) {
    sections.push(`
      <div class="section">
        <h2>🌍 Reddit World News</h2>
        <ul>
          ${data.reddit.map(item => `
            <li>
              <span class="rank">${item.rank}</span>
              <a href="${item.url}" target="_blank">${item.title}</a>
              <span class="meta">👍 ${item.score} 💬 ${item.comments}</span>
            </li>
          `).join('')}
        </ul>
      </div>
    `);
  }
  
  if (data.hackernews?.length > 0) {
    sections.push(`
      <div class="section">
        <h2>💻 Hacker News</h2>
        <ul>
          ${data.hackernews.map(item => `
            <li>
              <span class="rank">${item.rank}</span>
              <a href="${item.url}" target="_blank">${item.title}</a>
              <span class="meta">⬆️ ${item.score}</span>
            </li>
          `).join('')}
        </ul>
      </div>
    `);
  }
  
  if (data.github?.length > 0) {
    sections.push(`
      <div class="section">
        <h2>🐙 GitHub Trending</h2>
        <ul>
          ${data.github.map(item => `
            <li>
              <span class="rank">${item.rank}</span>
              <a href="${item.url}" target="_blank">${item.title}</a>
              ${item.description ? `<p class="desc">${item.description}</p>` : ''}
              <span class="meta">⭐ ${item.stars} 📝 ${item.language}</span>
            </li>
          `).join('')}
        </ul>
      </div>
    `);
  }
  
  if (data.bilibili?.length > 0) {
    sections.push(`
      <div class="section">
        <h2>📺 B站热门</h2>
        <ul>
          ${data.bilibili.map(item => `
            <li>
              <span class="rank">${item.rank}</span>
              <a href="${item.url}" target="_blank">${item.title}</a>
              <span class="meta">👤 ${item.author} ▶️ ${item.views}</span>
            </li>
          `).join('')}
        </ul>
      </div>
    `);
  }
  
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>🔥 热点聚合</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
      min-height: 100vh;
      color: #fff;
      padding: 20px;
    }
    .container { max-width: 1200px; margin: 0 auto; }
    header {
      text-align: center;
      padding: 40px 20px;
      background: rgba(255,255,255,0.05);
      border-radius: 20px;
      margin-bottom: 30px;
    }
    h1 {
      font-size: 3rem;
      background: linear-gradient(90deg, #00d4ff, #7b2cbf);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      margin-bottom: 10px;
    }
    .update-time {
      color: #888;
      font-size: 0.9rem;
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
      gap: 20px;
    }
    .section {
      background: rgba(255,255,255,0.05);
      border-radius: 15px;
      padding: 20px;
      border: 1px solid rgba(255,255,255,0.1);
    }
    .section h2 {
      font-size: 1.3rem;
      margin-bottom: 15px;
      color: #00d4ff;
      border-bottom: 2px solid rgba(0,212,255,0.3);
      padding-bottom: 10px;
    }
    ul { list-style: none; }
    li {
      padding: 12px 0;
      border-bottom: 1px solid rgba(255,255,255,0.05);
      display: flex;
      flex-wrap: wrap;
      align-items: flex-start;
      gap: 8px;
    }
    li:last-child { border-bottom: none; }
    .rank {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 24px;
      height: 24px;
      background: rgba(0,212,255,0.2);
      border-radius: 6px;
      font-size: 0.85rem;
      font-weight: bold;
      color: #00d4ff;
      flex-shrink: 0;
    }
    a {
      color: #fff;
      text-decoration: none;
      flex: 1;
      min-width: 200px;
      line-height: 1.5;
    }
    a:hover { color: #00d4ff; }
    .hot {
      background: linear-gradient(135deg, #ff6b6b, #ee5a6f);
      padding: 2px 8px;
      border-radius: 12px;
      font-size: 0.75rem;
      white-space: nowrap;
    }
    .meta {
      color: #888;
      font-size: 0.85rem;
      white-space: nowrap;
    }
    .desc {
      width: 100%;
      color: #aaa;
      font-size: 0.85rem;
      margin-top: 4px;
      padding-left: 32px;
    }
    footer {
      text-align: center;
      padding: 40px;
      color: #666;
      font-size: 0.85rem;
    }
    @media (max-width: 600px) {
      h1 { font-size: 2rem; }
      .grid { grid-template-columns: 1fr; }
    }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <h1>🔥 热点聚合</h1>
      <p class="update-time">更新时间: ${getISOTime()}</p>
    </header>
    <div class="grid">
      ${sections.join('')}
    </div>
    <footer>
      <p>由 Hot News Aggregator 自动生成 | 每小时更新</p>
    </footer>
  </div>
</body>
</html>`;
}

function saveHTML(html) {
  const dir = ensureOutputDir();
  const filepath = path.join(dir, 'index.html');
  fs.writeFileSync(filepath, html, 'utf-8');
  console.log(`🌐 HTML 已保存: ${filepath}`);
  return filepath;
}

function formatFeishuMessage(data) {
  const time = getCurrentTime();
  let message = `🔥 **热点聚合** | ${time}\n\n`;
  
  if (data.zhihu?.length > 0) {
    message += `📚 **知乎热榜 Top 5**\n`;
    data.zhihu.slice(0, 5).forEach(item => {
      message += `${item.rank}. ${item.title}`;
      if (item.hot) message += ` 🔥${item.hot}`;
      message += '\n';
    });
    message += '\n';
  }
  
  if (data.weibo?.length > 0) {
    message += `📱 **微博热搜 Top 5**\n`;
    data.weibo.slice(0, 5).forEach(item => {
      message += `${item.rank}. ${item.title}`;
      if (item.hot) message += ` 🔥${item.hot}`;
      message += '\n';
    });
    message += '\n';
  }
  
  if (data.reddit?.length > 0) {
    message += `🌍 **Reddit Top 5**\n`;
    data.reddit.slice(0, 5).forEach(item => {
      message += `${item.rank}. ${item.title.substring(0, 40)}...\n`;
    });
    message += '\n';
  }
  
  if (data.hackernews?.length > 0) {
    message += `💻 **HN Top 5**\n`;
    data.hackernews.slice(0, 5).forEach(item => {
      message += `${item.rank}. ${item.title.substring(0, 40)}...\n`;
    });
    message += '\n';
  }
  
  message += `📊 完整数据: https://lvenle.github.io/hot-news/\n`;
  
  return message;
}

async function pushToFeishu(message) {
  if (!CONFIG.feishu.enabled || !CONFIG.feishu.webhook) {
    console.log('ℹ️ 飞书推送未启用');
    return false;
  }
  
  try {
    console.log('📤 推送到飞书...');
    await axios.post(CONFIG.feishu.webhook, {
      msg_type: 'text',
      content: { text: message }
    }, { timeout: 10000 });
    
    console.log('✅ 飞书推送成功');
    return true;
  } catch (error) {
    console.error('❌ 飞书推送失败:', error.message);
    return false;
  }
}

// 主函数
async function main() {
  console.log('🚀 热点聚合系统启动\n');
  console.log(`📅 运行时间: ${getISOTime()}\n`);
  
  const results = {};
  
  try {
    // 从环境变量获取知乎 Cookie
    const zhihuCookie = process.env.ZHIHU_COOKIE;
    
    const [weibo, reddit, hackernews, github, bilibili, producthunt, zhihu] = await Promise.all([
      fetchWeibo(),
      fetchReddit(),
      fetchHN(),
      fetchGitHub(),
      fetchBilibili(),
      fetchProductHunt(),
      fetchZhihu(zhihuCookie)
    ]);
    
    results.weibo = weibo;
    results.reddit = reddit;
    results.hackernews = hackernews;
    results.github = github;
    results.bilibili = bilibili;
    results.producthunt = producthunt;
    results.zhihu = zhihu;
    results.timestamp = getISOTime();
    
    console.log('\n📊 获取结果:');
    console.log(`   微博热搜: ${weibo.length} 条`);
    console.log(`   知乎热榜: ${zhihu.length} 条 ${!zhihuCookie ? '(需配置 Cookie)' : ''}`);
    console.log(`   Reddit: ${reddit.length} 条`);
    console.log(`   HN: ${hackernews.length} 条`);
    console.log(`   GitHub: ${github.length} 条`);
    console.log(`   B站: ${bilibili.length} 条`);
    console.log(`   Product Hunt: ${producthunt.length} 条`);
    
    saveJSON(results);
    
    const md = generateMarkdown(results);
    saveMarkdown(md);
    
    const html = generateHTML(results);
    saveHTML(html);
    
    const feishuMsg = formatFeishuMessage(results);
    await pushToFeishu(feishuMsg);
    
    console.log('\n✅ 任务完成！');
    
  } catch (error) {
    console.error('❌ 任务失败:', error);
    process.exit(1);
  }
}

main();
