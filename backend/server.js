/**
 * ============================================================
 *  Backend آمن للمساعد الذكي — درس الألكينات وتفاعلاتها
 *  مدرسة الإمام محمد بن عبدالله الخليلي
 * ============================================================
 *
 *  وظيفته:
 *   1) يستقبل طلبات POST من الـ Frontend (الواجهة).
 *   2) يقرأ المفتاح السرّي من secrets.json (لا يُكشف للمتصفح).
 *   3) يستدعي مزوّد الذكاء الاصطناعي ويعيد الردّ.
 *
 *  التشغيل المحلي:
 *   1) cd backend
 *   2) npm install
 *   3) cp secrets.json.example secrets.json   (أو انسخه يدوياً)
 *   4) عدِّل secrets.json وضع مفتاحك
 *   5) npm start
 *   6) ضع endpoint = "http://localhost:3000/api/chat" في config/ai-config.json
 * ============================================================
 */

import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/* ---------- 1) تحميل الأسرار ---------- */
const secretsPath = path.join(__dirname, 'secrets.json');
if (!fs.existsSync(secretsPath)) {
  console.error('\n❌ ملف secrets.json غير موجود!');
  console.error('انسخ secrets.json.example إلى secrets.json وضع مفتاحك السرّي.\n');
  process.exit(1);
}
const secrets = JSON.parse(fs.readFileSync(secretsPath, 'utf8'));

if (!secrets.apiKey || secrets.apiKey === 'PASTE_YOUR_API_KEY_HERE') {
  console.error('\n❌ لم تضع مفتاح API الفعلي في secrets.json!\n');
  process.exit(1);
}

/* ---------- 2) تهيئة Express ---------- */
const app = express();
const PORT = secrets.port || process.env.PORT || 3000;

app.use(express.json({ limit: '64kb' }));
app.use(cors({
  origin: (origin, callback) => {
    // السماح للطلبات بدون origin (مثل اختبار curl)
    if (!origin) return callback(null, true);
    const allowed = secrets.cors?.allowedOrigins || [];
    if (allowed.includes('*') || allowed.includes(origin)) return callback(null, true);
    callback(new Error(`الأصل ${origin} غير مسموح به`));
  },
  methods: ['POST', 'OPTIONS'],
  credentials: false
}));

/* ---------- 3) Rate Limiting بسيط داخل الذاكرة ---------- */
const requestLog = new Map();
function rateLimit(req, res, next) {
  const limit = secrets.rateLimit?.perMinutePerIp || 30;
  const ip = req.ip || req.connection.remoteAddress || 'unknown';
  const now = Date.now();
  const window = 60 * 1000;
  const list = (requestLog.get(ip) || []).filter(t => now - t < window);
  if (list.length >= limit) {
    return res.status(429).json({ ok: false, error: 'تجاوزت حدّ الطلبات المسموح. حاول بعد دقيقة.' });
  }
  list.push(now);
  requestLog.set(ip, list);
  next();
}

/* ---------- 4) بناء ترويسات الـ Provider ---------- */
function buildUpstreamHeaders() {
  const headers = { 'Content-Type': 'application/json', ...(secrets.extraHeaders || {}) };
  // تنظيف حقول التعليق
  delete headers._note;
  const auth = secrets.authHeader || { type: 'bearer', name: 'Authorization', prefix: 'Bearer ' };
  if (auth.type === 'bearer') {
    headers[auth.name || 'Authorization'] = (auth.prefix || 'Bearer ') + secrets.apiKey;
  } else if (auth.type === 'x-api-key') {
    headers[auth.name || 'x-api-key'] = secrets.apiKey;
  } else if (auth.type === 'custom') {
    headers[auth.name] = (auth.prefix || '') + secrets.apiKey;
  }
  return headers;
}

/* ---------- 5) تحويل البنية لتلائم مزوّدك ---------- */
function buildUpstreamBody({ system, messages, maxTokens, temperature }) {
  // النموذج التالي يفترض API بصيغة messages (شائعة عند معظم المزوّدين الحديثين)
  // إن كان مزوّدك يستخدم بنية مختلفة، عدِّل هذه الدالة فقط.
  return {
    model: secrets.model,
    max_tokens: maxTokens || 1000,
    temperature: temperature ?? 0.4,
    system: system || undefined,
    messages: messages || []
  };
}

/* ---------- 6) استخراج النص من ردّ المزوّد ---------- */
function extractText(data) {
  // أنماط شائعة:
  if (data?.content?.[0]?.text) return data.content[0].text;            // Anthropic-like
  if (data?.choices?.[0]?.message?.content) return data.choices[0].message.content;  // OpenAI-like
  if (data?.message?.content) return data.message.content;
  if (typeof data?.text === 'string') return data.text;
  if (typeof data === 'string') return data;
  return '';
}

/* ---------- 7) محاولة استخراج JSON من النص (لتقييم المختبر/المقالي) ---------- */
function tryParseJSON(text) {
  if (!text) return null;
  const m = text.match(/\{[\s\S]*\}/);
  if (!m) return null;
  try { return JSON.parse(m[0]); } catch (_) { return null; }
}

/* ---------- 8) المسار الرئيسي ---------- */
app.post('/api/chat', rateLimit, async (req, res) => {
  try {
    const { mode, system, messages, maxTokens, temperature, context } = req.body || {};

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ ok: false, error: 'حقل messages مطلوب وهو مصفوفة.' });
    }

    const upstreamRes = await fetch(secrets.endpoint, {
      method: 'POST',
      headers: buildUpstreamHeaders(),
      body: JSON.stringify(buildUpstreamBody({ system, messages, maxTokens, temperature }))
    });

    const data = await upstreamRes.json().catch(() => ({}));
    if (!upstreamRes.ok) {
      console.error(`[upstream ${upstreamRes.status}]`, JSON.stringify(data).slice(0, 200));
      return res.status(upstreamRes.status).json({
        ok: false,
        error: data?.error?.message || data?.error || `HTTP ${upstreamRes.status}`
      });
    }

    const text = extractText(data);

    // وضع التقييم: حاول استخراج JSON من النص لإرجاع score/feedback
    if (mode === 'labEvaluator' || mode === 'essayEvaluator') {
      const parsed = tryParseJSON(text);
      if (parsed) {
        return res.json({ ok: true, text, ...parsed });
      }
    }

    res.json({ ok: true, text });
  } catch (e) {
    console.error('[error]', e);
    res.status(500).json({ ok: false, error: e.message || 'خطأ داخلي في الخادم' });
  }
});

/* ---------- 9) فحص الحياة ---------- */
app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    service: 'alkenes-ai-backend',
    school: 'مدرسة الإمام محمد بن عبدالله الخليلي',
    timestamp: new Date().toISOString()
  });
});

/* ---------- 10) الإقلاع ---------- */
app.listen(PORT, () => {
  console.log('\n✅ Backend جاهز');
  console.log(`   المسار: http://localhost:${PORT}/api/chat`);
  console.log(`   فحص: http://localhost:${PORT}/api/health`);
  console.log(`   مزوّد: ${secrets.endpoint}`);
  console.log(`   نموذج: ${secrets.model}`);
  console.log(`   نطاقات مسموحة: ${(secrets.cors?.allowedOrigins || []).join(', ')}\n`);
});
