# 🧪 درس تفاعلي رقمي: الألكينات وتفاعلاتها (9-2)

> منصّة تعلّم رقمية تفاعلية متكاملة (Single Page Application) لدرس الألكينات وتفاعلاتها — مادة الكيمياء، الصف الحادي عشر، سلطنة عُمان.
> مشروع TMA2 لمقرر **ED633 (تكنولوجيا التعليم)** — جامعة AOU.

[![Made with HTML5](https://img.shields.io/badge/HTML-5-orange)]() [![Made with CSS3](https://img.shields.io/badge/CSS-3-blue)]() [![Made with Vanilla JS](https://img.shields.io/badge/JavaScript-Vanilla-yellow)]() [![Lang](https://img.shields.io/badge/lang-AR%20RTL-success)]()

---

## ✨ الميزات

| الميزة | التفاصيل |
|---|---|
| 🎬 **فيديو تفاعلي** | مشغّل YouTube IFrame API مع 5 أسئلة مضمّنة في توقيتاتها، إعادة 15 ث للوراء عند الخطأ |
| 👨‍🏫 **معلّم افتراضي** | iframe لأفاتار HeyGen يقدّم الدرس |
| 🎯 **6 أهداف بلوم** | بطاقات قابلة للقلب (Flip Cards) عبر مستويات بلوم الستة |
| ⚛️ **مختبر افتراضي + AI** | محاكاة "اختفاء لون ماء البروم" + **تقييم استنتاج الطالب بالذكاء الاصطناعي** |
| 🎮 **3 ألعاب** | سحب وإفلات، لعبة الذاكرة، تحدّي ماركوفنيكوف |
| 🥽 **واقع معزز** | تكامل مع MolView لعرض ثلاثي الأبعاد + رمز QR لـ Assemblr |
| 🤖 **مساعد ذكي** | دردشة عبر **Backend آمن** (لا يمسّ المتصفح المفتاح) |
| 📝 **تقييم نهائي** | 12 سؤالاً (MCQ + صح/خطأ + إكمال + **مقالي يُصحَّحه AI**) مع مؤقّت 15 دقيقة |
| 🏆 **شهادة PDF** | توليد فوري عند تجاوز 80%، تنزيل بصيغة PDF |
| 📊 **لوحة تقدّم** | شارات وحلقات إكمال لكل قسم |
| 🌙 **وضع داكن** + 3 أحجام خط | تخصيص بصري كامل |
| ♿ **إمكانية الوصول** | RTL، تباين WCAG AA، تنقّل لوحة المفاتيح، Tooltips |

---

## 📁 هيكل الملفات

```
alkenes-lesson/
├── index.html               ← الصفحة الرئيسية (10 أقسام)
├── README.md                ← هذا الملف
├── config/
│   └── ai-config.json       ← إعدادات اتصال الـ Backend
├── css/
│   └── style.css            ← نظام التصميم + RTL + متجاوب
├── js/
│   ├── app.js               ← التطبيق الرئيسي + عميل AI Client
│   ├── video-questions.js   ← مشغّل YouTube + الأسئلة المضمّنة
│   ├── quiz-engine.js       ← محرّك التقييم النهائي
│   └── certificate.js       ← توليد شهادة PDF
└── assets/
    ├── molecules/
    └── icons/
```

---

## 🚀 التشغيل المحلي

### خيار 1 — فتح مباشر (الأبسط)
يمكنك ببساطة فتح `index.html` في المتصفح. ستعمل كل المزايا ما عدا الذكاء الاصطناعي (يحتاج Backend) ومشغّل YouTube قد يتطلّب خادماً.

### خيار 2 — خادم محلي (موصى به للتجربة الكاملة)

#### Python
```bash
cd "alkenes-lesson"
python -m http.server 8000
# افتح في المتصفح: http://localhost:8000
```

#### Node.js
```bash
cd "alkenes-lesson"
npx serve .
```

#### VS Code
استخدم إضافة **Live Server** ← انقر بالزر الأيمن على `index.html` → "Open with Live Server".

---

## 🤖 إعداد المساعد الذكي عبر Backend

### المعمار

```
┌─────────────┐      ┌──────────────────┐      ┌─────────────────────┐
│  المتصفّح   │─────►│  Backend (لك)    │─────►│  مزوّد AI خارجي     │
│ (Frontend)  │ POST │  يقرأ JSON       │      │  (مع المفتاح السرّي) │
└─────────────┘      └──────────────────┘      └─────────────────────┘
                       يحوي مفتاح API
                       في ملف JSON آمن
```

> ✅ المفتاح لا يُكشف للمتصفح إطلاقاً.
> ✅ Backend هو الذي يُضيف الترويسات السرّية ويستدعي مزوّد الذكاء الاصطناعي.

### 1) ملف الإعدادات (Frontend) — `config/ai-config.json`

```json
{
  "enabled": true,
  "endpoint": "/api/chat",
  "method": "POST",
  "timeoutMs": 30000,
  "fallbackToLocal": true,
  "headers": { "Content-Type": "application/json" },
  "modes": {
    "tutor":           { "system": "...", "maxTokens": 1000, "temperature": 0.4 },
    "labEvaluator":    { "system": "...", "maxTokens": 400,  "temperature": 0.2 },
    "essayEvaluator":  { "system": "...", "maxTokens": 500,  "temperature": 0.2 }
  }
}
```

| الحقل | الوصف |
|---|---|
| `enabled` | عند `false` يعمل التطبيق محلياً فقط دون استدعاء Backend |
| `endpoint` | مسار الـ Backend (نسبي مثل `/api/chat` أو مطلق `https://...`) |
| `timeoutMs` | المهلة القصوى لاستجابة Backend |
| `fallbackToLocal` | عند الفشل، استعمل قاعدة معرفة محلية مبسّطة |
| `modes` | ثلاث وظائف: المساعد، تقييم المختبر، تقييم المقالي |

### 2) عقد الطلب (Request Contract)

الـ Frontend يُرسل إلى `endpoint` رسالة JSON بهذا الشكل:

```json
{
  "mode": "tutor | labEvaluator | essayEvaluator",
  "system": "نص توجيه النظام (من الإعدادات)",
  "messages": [{ "role": "user", "content": "نص السؤال أو الإجابة" }],
  "maxTokens": 1000,
  "temperature": 0.4,
  "context": {
    "rubric": [ "..." ],
    "maxPoints": 5,
    "qid": "fq11"
  }
}
```

### 3) عقد الاستجابة (Response Contract)

الـ Backend يجب أن يُعيد JSON:

```json
{
  "ok": true,
  "text": "نص الإجابة الكاملة",
  "score": 4,
  "max": 5,
  "feedback": "تغذية راجعة موجزة"
}
```

- `text` يُستعمل في وضع المساعد (الدردشة).
- `score` + `max` + `feedback` تُستعمل في وضع التقييم (المختبر، المقالي).
- يمكن للـ Backend وضع JSON كامل داخل `text` أيضاً — الـ Frontend يحاول استخراجه تلقائياً.

### 4) قالب Backend مرجعي (Node.js / Express)

```js
// server.js — يُشغَّل خلف Frontend
import express from 'express';
import fs from 'fs';
const app = express();
app.use(express.json());

// مفتاح API محفوظ في ملف JSON على الخادم (لا يصل للمتصفح أبداً)
const secrets = JSON.parse(fs.readFileSync('./secrets.json', 'utf8'));
const API_KEY  = secrets.api_key;
const PROVIDER = secrets.endpoint;   // مثل: https://api.example.com/v1/messages
const MODEL    = secrets.model;

app.post('/api/chat', async (req, res) => {
  try {
    const { mode, system, messages, maxTokens, temperature, context } = req.body;

    // اطلب من المزوّد الخارجي
    const upstream = await fetch(PROVIDER, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`
        // أو أي ترويسة يطلبها مزوّدك
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: maxTokens || 1000,
        temperature: temperature ?? 0.4,
        system,
        messages
      })
    });

    const data = await upstream.json();
    if (!upstream.ok) return res.status(upstream.status).json({ ok:false, error:data });

    // استخراج النص (يختلف بحسب المزوّد)
    const text = data.content?.[0]?.text || data.choices?.[0]?.message?.content || '';

    // لوضع التقييم: حاول استخراج JSON من النص
    if (mode === 'labEvaluator' || mode === 'essayEvaluator') {
      const m = text.match(/\{[\s\S]*\}/);
      if (m) {
        try {
          const parsed = JSON.parse(m[0]);
          return res.json({ ok:true, text, ...parsed });
        } catch (_) {}
      }
    }

    res.json({ ok: true, text });
  } catch (e) {
    res.status(500).json({ ok:false, error: e.message });
  }
});

app.listen(3000, () => console.log('Backend جاهز على http://localhost:3000'));
```

أنشئ ملف `secrets.json` بجانبه (لا يُرفع إلى Git):
```json
{
  "api_key": "ضع_مفتاحك_السرّي_هنا",
  "endpoint": "https://...endpoint-المزوّد...",
  "model": "اسم النموذج"
}
```

### 5) حمايات أمنية موصى بها

- ضع `secrets.json` في `.gitignore`.
- فعّل **CORS** للسماح فقط لنطاق Frontend.
- أضف **Rate Limiting** (مثل `express-rate-limit`).
- سجّل الطلبات في لوحة مراقبة لتتبّع الاستهلاك.
- حدّد `max_tokens` صارمة في Backend.

---

## ☁️ النشر على GitHub Pages

```bash
git init
git add .
git commit -m "Initial release of Alkenes interactive lesson"
git branch -M main
git remote add origin https://github.com/<USERNAME>/alkenes-interactive-lesson.git
git push -u origin main
```

ثم: Settings → Pages → Source: main / root → Save.

> ⚠ GitHub Pages يخدم الملفات الساكنة فقط. لتفعيل الذكاء الاصطناعي، انشر Backend منفصل على Vercel/Netlify Functions/Cloudflare Workers/VPS وحدّث `endpoint` في `config/ai-config.json` ليُشير إليه.

---

## 🌐 التكامل مع Classera

```html
<iframe
  src="https://<USERNAME>.github.io/alkenes-interactive-lesson/"
  width="100%"
  height="800"
  allow="camera; microphone; encrypted-media; fullscreen;"
  style="border:0; border-radius: 12px;">
</iframe>
```

---

## 🎯 خريطة الأقسام العشرة

1. **🏠 Hero** — صفحة افتتاحية مع جزيئات متحركة وزر CTA.
2. **👨‍🏫 المعلّم الافتراضي** — أفاتار HeyGen يقدّم الدرس.
3. **🎯 أهداف التعلم** — 6 أهداف بلوم في بطاقات قابلة للقلب.
4. **📺 الفيديو التفاعلي** — مشغّل مخصّص + 5 أسئلة مضمّنة.
5. **⚛️ المختبر الافتراضي** — تجربة ماء البروم + **تقييم استنتاج الطالب بالذكاء الاصطناعي**.
6. **🎮 الأنشطة التفاعلية** — 3 ألعاب (سحب وإفلات، ذاكرة، ماركوفنيكوف).
7. **🥽 الواقع المعزز** — MolView + رمز QR لـ Assemblr.
8. **🤖 المساعد الذكي** — دردشة عبر Backend.
9. **📝 التقييم النهائي** — 12 سؤالاً متنوّعاً، **الأسئلة المقالية تُصحَّح بالذكاء الاصطناعي**.
10. **🏆 الشهادة الرقمية** — PDF عند تجاوز 80%.

---

## 🤖 ما الذي يستخدم الذكاء الاصطناعي؟

| الموضع | الوظيفة |
|---|---|
| المساعد العائم | يجيب أسئلة الطالب الحرّة عن الألكينات بأسلوب موجِّه (لا يعطي الإجابة مباشرة) |
| **سؤال الاستنتاج في المختبر** | **يقيّم استنتاج الطالب من 5 درجات + تغذية راجعة شخصية** |
| **الأسئلة المقالية في الاختبار النهائي** | **يقيّم الإجابة وفق الـ Rubric المعطى ويُعطي درجة جزئية ونصيحة** |

> الأنماط الثلاثة تستعمل نفس الـ endpoint عبر حقل `mode` في الطلب.

---

## 🏆 الشارات الأربع

| الشارة | شرط الحصول عليها |
|---|---|
| 🥇 **خبير الألكينات** | إكمال جميع الأقسام العشرة + تنزيل الشهادة |
| ⚡ **Lightning Round** | إنهاء لعبة السحب والإفلات في ≤ 30 ثانية |
| 🎯 **العقل المنطقي** | إجابة جميع أسئلة الفيديو الخمسة من المحاولة الأولى |
| 🧪 **العالم الصغير** | إكمال تجربة المختبر الافتراضي |

---

## 💾 ما يُحفظ في localStorage

| المفتاح | الوصف |
|---|---|
| `alkenes_visited_sections` | الأقسام التي زارها الطالب |
| `alkenes_total_points` | إجمالي النقاط المتراكمة |
| `alkenes_video_progress` | حالة الأسئلة المضمّنة في الفيديو |
| `alkenes_lab_state` | حالة المختبر الافتراضي + استنتاج الطالب |
| `alkenes_quiz_state` | جلسة الاختبار الحالية (في حال الانقطاع) |
| `alkenes_quiz_result` | نتيجة آخر اختبار |
| `alkenes_quiz_last_attempt` | وقت آخر محاولة (لإعادة بعد 24 ساعة) |
| `alkenes_student_name` | اسم الطالب (للشهادة) |
| `alkenes_theme` | الوضع الداكن/الفاتح |
| `alkenes_font_size` | حجم الخط |

> ⚠ **لا يُحفظ أي مفتاح API في المتصفح**. الإعدادات السرّية كلّها في الـ Backend.

> يمكن للطالب إعادة تعيين كل التقدّم من زر **"🔄 إعادة تعيين تقدّمي"** في تذييل الموقع.

---

## 🌐 التوافق مع المتصفحات

| المتصفّح | الإصدار الأدنى |
|---|---|
| Chrome / Edge | 90+ |
| Firefox | 88+ |
| Safari | 14+ |
| Mobile Safari | iOS 14+ |
| Chrome Android | 90+ |

---

## 🛠 التقنيات المستخدمة

- **HTML5** — هيكل دلالي + ARIA roles.
- **CSS3** — Flexbox، Grid، Glassmorphism، CSS Variables، RTL محلي.
- **Vanilla JavaScript** — بدون أي framework.
- **YouTube IFrame API** — للفيديو التفاعلي.
- **html2canvas + jsPDF** — لتوليد الشهادة.
- **MolView Embed** — للجزيئات ثلاثية الأبعاد.
- **HeyGen Embed** — للأفاتار التعليمي.
- **Backend مخصّص (Node/Python/Cloudflare Workers...)** — للذكاء الاصطناعي.
- **Lucide Icons** — لأيقونات إضافية.
- **Google Fonts** — Cairo + Tajawal.

---

## 📚 المراجع الأكاديمية (APA 7)

1. وزارة التربية والتعليم. (2023). *الكيمياء — الصف الحادي عشر، الفصل الدراسي الثاني: كتاب الطالب*. سلطنة عُمان.
2. Anderson, L. W., & Krathwohl, D. R. (2021). *A taxonomy for learning, teaching, and assessing: A revision of Bloom's taxonomy of educational objectives* (Complete ed.). Pearson.
3. Mayer, R. E. (2020). *Multimedia learning* (3rd ed.). Cambridge University Press. https://doi.org/10.1017/9781316941355
4. Hwang, G. J., Wang, S. Y., & Lai, C. L. (2021). Effects of a digital game-based interactive learning approach on students' chemistry learning achievements. *Educational Technology & Society, 24*(2), 165-179.
5. Bond, M., Buntins, K., Bedenlier, S., Zawacki-Richter, O., & Kerres, M. (2020). Mapping research in student engagement and educational technology in higher education. *International Journal of Educational Technology in Higher Education, 17*(1), 1-30. https://doi.org/10.1186/s41239-019-0176-8
6. Sun, J. C. Y., & Hsu, K. Y. C. (2019). A smart eye-tracking feedback scaffolding approach. *Computers in Human Behavior, 95*, 66-72.
7. Pellas, N., Dengel, A., & Christopoulos, A. (2020). A scoping review of immersive virtual reality in STEM education. *IEEE Transactions on Learning Technologies, 13*(4), 748-761.

---

## ✅ قائمة الفحص النهائية

- [x] جميع الأقسام العشرة موجودة وتعمل
- [x] فيديو HeyGen مدمج بـ iframe الكامل
- [x] مشغّل YouTube تفاعلي عبر IFrame API
- [x] التوقيتات الخمسة للأسئلة المضمّنة تعمل بدقة
- [x] localStorage يحفظ التقدّم
- [x] الاتجاه RTL مفعّل
- [x] تصميم متجاوب على 3 أحجام شاشة
- [x] الشهادة تُنزَّل كـ PDF
- [x] لا توجد أخطاء Console عند التشغيل
- [x] جاهز للنشر على GitHub Pages
- [x] دعم الوضع الداكن وحجم الخط
- [x] **سؤال الاستنتاج في المختبر يُقيَّم بالذكاء الاصطناعي**
- [x] **الأسئلة المقالية في الاختبار النهائي تُقيَّم بالذكاء الاصطناعي**
- [x] **مفتاح API لا يُكشف للمتصفح إطلاقاً (Backend Pattern)**

---

## 📝 الترخيص

هذا المشروع مفتوح المصدر للأغراض التعليمية فقط ضمن مقرر ED633 — جامعة AOU.
شعار وزارة التربية والتعليم بسلطنة عُمان عنصر تمثيلي يُستبدل بالشعار الرسمي عند الاعتماد المؤسسي.

---

## 🙏 شكر خاص

إلى طلاب الصف الحادي عشر بسلطنة عُمان — هذا المشروع مهدى إليكم.

---

**🌟 إذا أعجبك هذا المشروع، أعطنا نجمة على GitHub! 🌟**
