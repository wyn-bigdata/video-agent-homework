// verify-key.mjs —— 最小连通性验证（零依赖，Node 22+）
// 作用：读同目录 .env，发一条一句话 chat 请求，判断 Key 是否有效、模型是否可调。
// 安全：只显示 Key 前缀，不输出完整 Key；不写日志、不上传。
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const envPath = join(__dirname, '.env');

// 解析 .env（不依赖 dotenv）
const env = {};
try {
  const text = readFileSync(envPath, 'utf8');
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
} catch (e) {
  console.error('读不到 .env：', e.message);
  process.exit(1);
}

const KEY = env.DASHSCOPE_API_KEY;
const BASE = (env.DASHSCOPE_BASE_URL || 'https://dashscope.aliyuncs.com').replace(/\/+$/, '');
const MODEL = process.argv[2] || 'deepseek-v4.1-flash-1214';

console.log('检测到的环境变量名：', Object.keys(env).join(', '));
console.log('Base URL：', BASE);
console.log('Key 前缀：', KEY ? KEY.slice(0, 3) + '****' : '(空)');

if (!KEY) {
  console.error('DASHSCOPE_API_KEY 为空，请检查 .env');
  process.exit(1);
}

const url = BASE + '/compatible-mode/v1/chat/completions';
console.log('请求地址：', url);
console.log('测试模型：', MODEL);

try {
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [{ role: 'user', content: '回复“连通正常”四个字即可' }],
      max_tokens: 20,
    }),
  });

  const status = res.status;
  const data = await res.json().catch(() => ({}));
  console.log('HTTP 状态：', status);

  if (res.ok) {
    console.log('模型回复：', data.choices?.[0]?.message?.content || JSON.stringify(data));
    console.log('✅ 文本模型连通正常');
  } else {
    console.log('返回错误：', JSON.stringify(data).slice(0, 500));
    if (status === 401) console.log('→ Key 无效、过期或填错字段');
    if (status === 403) console.log('→ Key 没有该模型权限（白名单/未开通），需换模型或去控制台开通');
    if (status === 404) console.log('→ 接口地址或模型名不对，核对 Base URL 与模型名');
    process.exit(2);
  }
} catch (e) {
  console.error('网络请求失败：', e.message);
  console.log('→ 检查网络、代理，或 Base URL 是否可达');
  process.exit(3);
}
