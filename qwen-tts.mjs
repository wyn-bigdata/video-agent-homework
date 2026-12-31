// qwen-tts.mjs —— 百炼语音合成（TTS）脚本，零依赖，Node 22+
// 用法：
//   node qwen-tts.mjs "要合成的文本" --out out/demo.wav
//   node qwen-tts.mjs "文本" --out out/demo.wav --voice longanlingxin_v3.1 --speed 1.0
// 配置从同目录 .env 读取：DASHSCOPE_API_KEY、DASHSCOPE_BASE_URL、DASHSCOPE_WORKSPACE_ID（可选）、DASHSCOPE_TTS_URL（可选，完整端点覆盖）
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, extname } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));

// ---------- 解析 .env ----------
const env = {};
try {
  const text = readFileSync(join(__dirname, '.env'), 'utf8');
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
} catch (e) {
  console.error('读不到 .env：', e.message);
  process.exit(1);
}

const KEY = env.DASHSCOPE_API_KEY;
if (!KEY) {
  console.error('DASHSCOPE_API_KEY 为空，请检查 .env');
  process.exit(1);
}

// ---------- 解析命令行参数 ----------
const argv = process.argv.slice(2);
const options = {};
const positional = [];
for (let i = 0; i < argv.length; i++) {
  if (argv[i].startsWith('--')) {
    const k = argv[i].slice(2);
    const next = argv[i + 1];
    if (next && !next.startsWith('--')) {
      options[k] = next;
      i++;
    } else {
      options[k] = true;
    }
  } else {
    positional.push(argv[i]);
  }
}

const spoken = positional[0];
const outFile = options.out || 'out/demo.wav';
const voice = options.voice || 'longanlingxin_v3.1';
const model = options.model || 'qwen-audio-3.1-tts-plus';
const speed = parseFloat(options.speed || '1.0');
const format = extname(outFile).replace('.', '') || 'wav';

if (!spoken || !spoken.trim()) {
  console.error('用法：node qwen-tts.mjs "要合成的文本" --out out/demo.wav');
  process.exit(1);
}

// ---------- 拼接 TTS 端点 ----------
const BASE = (env.DASHSCOPE_BASE_URL || 'https://dashscope.aliyuncs.com').replace(/\/+$/, '');
const WS = env.DASHSCOPE_WORKSPACE_ID;
let ttsUrl;
if (env.DASHSCOPE_TTS_URL) {
  ttsUrl = env.DASHSCOPE_TTS_URL;
} else if (WS) {
  ttsUrl = `https://${WS}.cn-beijing.maas.aliyuncs.com/api/v1/services/audio/tts/SpeechSynthesizer`;
} else {
  ttsUrl = `${BASE}/api/v1/services/audio/tts/SpeechSynthesizer`;
}

console.log('TTS 模型：', model);
console.log('音色：', voice);
console.log('输出文件：', outFile);
console.log('请求地址：', ttsUrl);

const body = {
  model,
  input: {
    text: spoken,
    voice,
    format,
    sample_rate: 24000,
    rate: speed,
  },
};

let res;
try {
  res = await fetch(ttsUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
} catch (e) {
  console.error('网络请求失败：', e.message);
  process.exit(3);
}

const data = await res.json().catch(() => ({}));

if (!res.ok) {
  console.log('HTTP 状态：', res.status);
  console.log('返回错误：', JSON.stringify(data).slice(0, 600));
  if (res.status === 401) console.log('→ Key 无效或过期');
  if (res.status === 403) console.log('→ Key 无该模型/音色权限，或需开通 TTS');
  if (res.status === 404) console.log('→ 端点不对：可在 .env 补 DASHSCOPE_WORKSPACE_ID，或用 DASHSCOPE_TTS_URL 指定完整地址');
  process.exit(2);
}

// 非流式：output.audio.url 是音频地址；个别情况返回 base64 data
const audio = data?.output?.audio || {};
mkdirSync(dirname(join(__dirname, outFile)), { recursive: true });
const outPath = join(__dirname, outFile);

if (audio.url) {
  const audioRes = await fetch(audio.url);
  if (!audioRes.ok) {
    console.error('音频下载失败，状态：', audioRes.status);
    process.exit(4);
  }
  const buf = Buffer.from(await audioRes.arrayBuffer());
  writeFileSync(outPath, buf);
  console.log('✅ 配音已保存：', outPath, `(${buf.length} 字节)`);
} else if (audio.data) {
  const buf = Buffer.from(audio.data, 'base64');
  writeFileSync(outPath, buf);
  console.log('✅ 配音已保存（base64）：', outPath, `(${buf.length} 字节)`);
} else {
  console.error('返回里没有音频 URL 或数据：', JSON.stringify(data).slice(0, 600));
  process.exit(5);
}
