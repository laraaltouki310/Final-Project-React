# نماء

تطبيق عربي RTL لمتابعة المصاريف والميزانيات، مبني باستخدام React وTypeScript وTailwind CSS.

## التشغيل

```bash
npm install
npm run dev
```

`npm run build` يشغّل فحص TypeScript ثم ينشئ نسخة الإنتاج في `dist`.

## API

من دون `VITE_API_URL` يعمل التطبيق محلياً ويحفظ الحسابات والبيانات في `localStorage` على الجهاز الحالي. عند إدخال بريد جديد وكلمة مرور في صفحة الدخول، ينشئ التطبيق الحساب المحلي تلقائياً من دون الحاجة إلى التسجيل أولاً. استخدمي البريد وكلمة المرور نفسيهما في المرات التالية. كلمات المرور تُخزّن محلياً كهاش PBKDF2، وهذا الوضع ليس بديلاً عن خادم إنتاجي. لتوصيل خادم، انسخي `.env.example` إلى `.env` وضعي رابط API في `VITE_API_URL`؛ عندها يتولى الخادم التحقق من الحسابات، وقد يتطلب التسجيل المسبق.

يدعم عميل API المسارات التالية:

- `POST /auth/register` و`POST /auth/login` بصيغة `{ user, token }`
- `POST /auth/forgot-password`
- `GET /expenses` و`POST /expenses` و`DELETE /expenses/:id`
- `GET /budgets` و`POST /budgets` و`PUT /budgets/:id` و`DELETE /budgets/:id`
- `GET /notifications` و`PATCH /notifications/read`

يرسل العميل رمز الجلسة في ترويسة `Authorization: Bearer <token>`. إرسال رسائل استعادة كلمة المرور فعلياً يتطلب إعداد خدمة بريد على الخادم.
