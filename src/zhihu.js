const axios = require('axios');
const cheerio = require('cheerio');

/**
 * 知乎热榜抓取模块
 * 
 * 由于知乎需要登录态，提供以下方案：
 * 1. 使用 zhihu-hot-api（第三方 API）
 * 2. 使用本地 cookie（需要用户配置）
 * 3. 使用 RSS 订阅
 * 4. 使用网页缓存服务
 */

// 知乎热榜配置
const ZHIHU_CONFIG = {
  // 方案1：知乎官方 API（需要 Cookie）
  official: {
    url: 'https://www.zhihu.com/api/v3/feed/topstory/hot-lists/total',
    params: { limit: 10 }
  },
  
  // 方案2：知乎热榜网页（需要解析 HTML）
  web: {
    url: 'https://www.zhihu.com/hot'
  },
  
  // 方案3：第三方 API 服务
  thirdParty: {
    // 一些可用的第三方接口
    apis: [
      'https://www.zhihu.com/api/v3/feed/topstory/hot-lists/total?limit=10',
      // 可以添加其他镜像服务
    ]
  }
};

/**
 * 方案1：使用 Cookie 抓取知乎热榜
 * 需要用户先从浏览器获取 Cookie
 */
async function fetchZhihuWithCookie(cookie) {
  if (!cookie) {
    console.log('⚠️ 未提供知乎 Cookie，跳过');
    return [];
  }
  
  try {
    console.log('📡 使用 Cookie 获取知乎热榜...');
    
    const response = await axios.get(ZHIHU_CONFIG.official.url, {
      params: ZHIHU_CONFIG.official.params,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Referer': 'https://www.zhihu.com/hot',
        'Cookie': cookie,
        'Accept': 'application/json, text/plain, */*',
        'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
        'x-requested-with': 'fetch'
      },
      timeout: 15000
    });
    
    const items = response.data.data || [];
    
    return items.slice(0, 10).map((item, index) => {
      const target = item.target || {};
      const title = target.title || '无标题';
      const id = target.id || '';
      const url = id ? `https://www.zhihu.com/question/${id}` : '';
      const hot = target.detail_text || item.detail_text || '';
      const excerpt = target.excerpt || '';
      
      return {
        rank: index + 1,
        title: title,
        url: url,
        hot: hot,
        excerpt: excerpt ? excerpt.substring(0, 100) : '',
        id: id
      };
    });
    
  } catch (error) {
    console.error('❌ 知乎 Cookie 方式获取失败:', error.message);
    if (error.response?.status === 401) {
      console.log('💡 提示：Cookie 可能已过期，需要重新获取');
    }
    return [];
  }
}

/**
 * 方案2：通过 RSS 订阅获取（部分可用）
 */
async function fetchZhihuRSS() {
  try {
    console.log('📡 尝试 RSS 方式获取知乎热榜...');
    
    // 知乎每日精选 RSS
    const Parser = require('rss-parser');
    const parser = new Parser({
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36'
      }
    });
    
    // 知乎日报 RSS
    const feed = await parser.parseURL('https://www.zhihu.com/rss');
    
    return feed.items.slice(0, 10).map((item, index) => ({
      rank: index + 1,
      title: item.title || '无标题',
      url: item.link || '',
      hot: '',
      excerpt: item.contentSnippet ? item.contentSnippet.substring(0, 100) : ''
    }));
    
  } catch (error) {
    console.error('❌ 知乎 RSS 获取失败:', error.message);
    return [];
  }
}

/**
 * 方案3：模拟浏览器请求（带完整 headers）
 */
async function fetchZhihuWithHeaders() {
  try {
    console.log('📡 尝试 Headers 方式获取知乎...');
    
    // 构建请求头
    const headers = {
      'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 Edg/120.0.0.0',
      'Accept': 'application/json, text/plain, */*',
      'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8,en-GB;q=0.7,en-US;q=0.6',
      'Accept-Encoding': 'gzip, deflate, br',
      'Referer': 'https://www.zhihu.com/hot',
      'Origin': 'https://www.zhihu.com',
      'Connection': 'keep-alive',
      'Sec-Fetch-Dest': 'empty',
      'Sec-Fetch-Mode': 'cors',
      'Sec-Fetch-Site': 'same-origin',
      'x-requested-with': 'fetch',
      'x-zse-93': '101_3_3.0',  // 知乎特有的验证头
      'Priority': 'u=1, i'
    };
    
    const response = await axios.get(ZHIHU_CONFIG.official.url, {
      params: { limit: 10 },
      headers: headers,
      timeout: 15000,
      decompress: true
    });
    
    const items = response.data.data || [];
    
    return items.slice(0, 10).map((item, index) => {
      const target = item.target || {};
      return {
        rank: index + 1,
        title: target.title || '无标题',
        url: `https://www.zhihu.com/question/${target.id || ''}`,
        hot: target.detail_text || item.detail_text || '',
        excerpt: target.excerpt ? target.excerpt.substring(0, 100) : ''
      };
    });
    
  } catch (error) {
    console.error('❌ 知乎 Headers 方式失败:', error.message);
    return [];
  }
}

/**
 * 方案4：通过缓存服务获取
 * 使用 jsdelivr 或其他 CDN 缓存服务
 */
async function fetchZhihuFromCache() {
  // 这是一个备用方案，如果有缓存服务可以使用
  console.log('📡 尝试从缓存获取知乎热榜...');
  return [];
}

/**
 * 主函数：智能获取知乎热榜
 * 按优先级尝试多种方式
 */
async function fetchZhihu(cookie = null) {
  console.log('📡 开始获取知乎热榜...');
  
  let results = [];
  
  // 优先尝试 Cookie 方式
  if (cookie) {
    results = await fetchZhihuWithCookie(cookie);
    if (results.length > 0) {
      console.log(`✅ 知乎热榜获取成功 (Cookie方式): ${results.length} 条`);
      return results;
    }
  }
  
  // 尝试 Headers 方式
  results = await fetchZhihuWithHeaders();
  if (results.length > 0) {
    console.log(`✅ 知乎热榜获取成功 (Headers方式): ${results.length} 条`);
    return results;
  }
  
  // 尝试 RSS 方式
  results = await fetchZhihuRSS();
  if (results.length > 0) {
    console.log(`✅ 知乎热榜获取成功 (RSS方式): ${results.length} 条`);
    return results;
  }
  
  console.log('⚠️ 知乎热榜获取失败，所有方式均不可用');
  return [];
}

/**
 * 获取知乎 Cookie 的说明
 */
function getCookieInstructions() {
  return `
【如何获取知乎 Cookie】

方法1：浏览器开发者工具
1. 登录 https://www.zhihu.com/hot
2. 按 F12 打开开发者工具 → Network 标签
3. 刷新页面
4. 找到请求: https://www.zhihu.com/api/v3/feed/topstory/hot-lists/total
5. 右键请求 → Copy → Copy as cURL (bash)
6. 从中提取 Cookie: 后面的字符串

方法2：控制台执行
1. 在知乎页面按 F12
2. 切换到 Console 标签
3. 输入: document.cookie
4. 复制输出的内容

配置方式：
环境变量: ZHIHU_COOKIE=你的cookie字符串
或修改配置文件添加 zhihuCookie 字段

注意：
- Cookie 有过期时间，需要定期更新
- 不要分享你的 Cookie，它包含登录凭证
- 建议只在私有项目中使用
`;
}

/**
 * 测试函数
 */
async function test() {
  console.log('🧪 测试知乎热榜抓取...\n');
  
  // 从环境变量获取 Cookie
  const cookie = process.env.ZHIHU_COOKIE;
  
  if (!cookie) {
    console.log('⚠️ 未设置 ZHIHU_COOKIE 环境变量\n');
    console.log(getCookieInstructions());
  }
  
  const results = await fetchZhihu(cookie);
  
  console.log('\n📊 结果:');
  if (results.length > 0) {
    results.forEach(item => {
      console.log(`${item.rank}. ${item.title} ${item.hot ? `(${item.hot})` : ''}`);
    });
  } else {
    console.log('❌ 未能获取知乎热榜');
  }
  
  return results;
}

// 导出模块
module.exports = {
  fetchZhihu,
  fetchZhihuWithCookie,
  fetchZhihuWithHeaders,
  fetchZhihuRSS,
  getCookieInstructions,
  test
};

// 如果直接运行此文件
if (require.main === module) {
  test();
}
