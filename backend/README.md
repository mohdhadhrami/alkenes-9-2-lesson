# 🔐 Backend الآمن لمساعد الكيمياء الذكي

> Backend بسيط بـ Node.js + Express يحفظ مفتاح API في **ملف `secrets.json`** بعيداً عن المتصفح.

---

## 📍 أين يُوضع المفتاح بالضبط؟

```
D:\Website\chemistry (9-2)\backend\secrets.json   ← هنا (الملف الذي ستُنشئه)
```

> ⚠ **لا تضعه أبداً** في:
> - أي ملف داخل `D:\Website\chemistry (9-2)\index.html`
> - أي ملف داخل `D:\Website\chemistry (9-2)\js\`
> - أي ملف داخل `D:\Website\chemistry (9-2)\config\`
> - أي مكان يمكن للمتصفح قراءته.

`secrets.json` لا يُرفع إلى Git (موجود في `.gitignore`)، ويبقى في خادمك فقط.

---

## 🛠 خطوات التشغيل (5 دقائق)

### 1) ثبِّت Node.js (مرّة واحدة)
حمِّل من [nodejs.org](https://nodejs.org) (الإصدار 18 أو أحدث).

### 2) ثبِّت الحزم

```bash
cd "D:\Website\chemistry (9-2)\backend"
npm install
```

### 3) أنشئ ملف `secrets.json`

انسخ ملف القالب:

```bash
copy secrets.json.example secrets.json
```

(أو على Linux/Mac: `cp secrets.json.example secrets.json`)

### 4) عدِّل `secrets.json` وضع مفتاحك

افتح `secrets.json` في محرّر نصوص وعدّل:

```json
{
  "apiKey": "ضع_مفتاحك_السرّي_هنا",
  "endpoint": "https://api.your-provider.com/v1/messages",
  "model": "اسم_النموذج",
  "authHeader": {
    "type": "bearer",
    "name": "Authorization",
    "prefix": "Bearer "
  },
  "extraHeaders": {},
  "cors": {
    "allowedOrigins": [
      "http://localhost:8000",
      "https://YOUR-USERNAME.github.io"
    ]
  },
  "rateLimit": { "perMinutePerIp": 30 },
  "port": 3000
}
```

### 5) شغّل الـ Backend

```bash
npm start
```

سترى:

```
✅ Backend جاهز
   المسار: http://localhost:3000/api/chat
   فحص: http://localhost:3000/api/health
```

### 6) فعّل الـ Frontend ليستدعيه

افتح `D:\Website\chemistry (9-2)\config\ai-config.json` وعدّل:

```json
{
  "enabled": true,
  "endpoint": "http://localhost:3000/api/chat",
  ...
}
```

شغّل الـ Frontend (مثلاً `python -m http.server 8000` في مجلد المشروع)، وافتح `http://localhost:8000`، ثم جرّب المساعد الذكي 🎉

---

## 🔌 أنماط المزوّدين الشائعة

اضبط `authHeader` في `secrets.json` بحسب مزوّدك:

### النمط 1: Bearer Token (شائع — معظم المزوّدين)

```json
"authHeader": {
  "type": "bearer",
  "name": "Authorization",
  "prefix": "Bearer "
}
```

### النمط 2: x-api-key

```json
"authHeader": {
  "type": "x-api-key",
  "name": "x-api-key"
}
```

### النمط 3: مخصّص

```json
"authHeader": {
  "type": "custom",
  "name": "X-Custom-Key",
  "prefix": ""
}
```

---

## 🧪 اختبار الـ Backend بدون Frontend

```bash
curl -X POST http://localhost:3000/api/chat ^
  -H "Content-Type: application/json" ^
  -d "{\"mode\":\"tutor\",\"messages\":[{\"role\":\"user\",\"content\":\"ما الألكينات؟\"}]}"
```

(على Linux/Mac استخدم `\` بدل `^` للسطر الجديد)

---

## ☁️ النشر على الإنترنت

عند جاهزيّتك للنشر، اختر إحدى المنصّات:

| المنصّة | المدة | الكلفة | متى تختارها |
|---|---|---|---|
| **Vercel** | 5 د | مجاني | الأسهل — ادفع المجلد كما هو |
| **Netlify Functions** | 5 د | مجاني | بديل ممتاز |
| **Cloudflare Workers** | 10 د | مجاني | الأسرع عالمياً |
| **Render.com** | 10 د | مجاني | يحاكي Node عادي |
| **VPS (DigitalOcean/Hetzner)** | 30 د | $4–5/شهر | تحكّم كامل |

### مثال نشر على Vercel

1. ارفع مجلد `backend/` إلى مستودع Git مستقل (لا تخلطه مع الـ Frontend).
2. ادخل [vercel.com](https://vercel.com) واربط المستودع.
3. في إعدادات Vercel، أضف **Environment Variables** بدل ملف `secrets.json`:
   - `API_KEY`
   - `ENDPOINT`
   - `MODEL`
   - وعدّل `server.js` لقراءة `process.env` بدل `secrets.json`.
4. بعد النشر، انسخ رابط Vercel (مثل `https://your-app.vercel.app`) وضعه في `config/ai-config.json` في الـ Frontend.

---

## 🔒 قائمة الفحص الأمنية

- [x] `secrets.json` مذكور في `.gitignore`
- [ ] لم تنسخ المفتاح في رسائل GitHub أو Slack أو سكرين شوت
- [ ] فعّلت `cors.allowedOrigins` بنطاق Frontend الصحيح فقط (لا تضع `*` على الإنتاج)
- [ ] الـ Backend خلف HTTPS عند النشر (Vercel/Netlify يفعلون ذلك تلقائياً)
- [ ] راقب استهلاك المفتاح من لوحة المزوّد بشكل دوري
- [ ] إذا تسرّب المفتاح بأي حال → احذفه فوراً من لوحة المزوّد وأنشئ آخر

---

## 🆘 مشاكل شائعة

### خطأ: `secrets.json غير موجود`
انسخ `secrets.json.example` إلى `secrets.json` وعدّله.

### خطأ: `الأصل http://… غير مسموح به`
أضف رابط Frontend إلى `secrets.json > cors.allowedOrigins`.

### الـ Frontend لا يستدعي الـ Backend
- تأكّد أنّ `enabled: true` في `config/ai-config.json`
- تأكّد أنّ `endpoint` يطابق الرابط الفعلي للـ Backend
- افتح Console المتصفّح وتحقّق من الأخطاء

### تجاوز حدّ الطلبات
ارفع `rateLimit.perMinutePerIp` في `secrets.json`.
