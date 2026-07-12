<<<<<<< HEAD
# CareerPilot AI

منصة عربية متكاملة لإدارة رحلة البحث عن عمل، صُممت كمشروع Portfolio احترافي يثبت مهارات Full Stack المطلوبة في سوق العمل.

## ما الذي يقدمه المشروع؟

- واجهة عربية responsive مبنية بـ Next.js وReact.
- REST API مستقل بـ Node.js وExpress وTypeScript.
- PostgreSQL مع migrations وبيانات تجريبية.
- JWT Authentication وتشفير كلمات المرور بـ bcrypt.
- صلاحيات Role-based للمستخدم والمدير.
- تحليل وصف الوظائف بواسطة OpenAI API، مع fallback تجريبي عند غياب المفتاح.
- Validation باستخدام Zod على كل مدخلات الـ API.
- اختبارات Vitest وSupertest.
- Docker Compose لتشغيل المنظومة كاملة.
- ملفات جاهزة للنشر وتهيئة GitHub Actions.

## التشغيل الأسرع باستخدام Docker

```bash
cp .env.example .env
docker compose up --build
```

افتح `http://localhost:3000` وسجّل الدخول بالحساب التجريبي:

- البريد: `demo@careerpilot.dev`
- كلمة المرور: `Demo123!`

## التشغيل المحلي أثناء التطوير

يتطلب Node.js 20+ وPostgreSQL.

```bash
npm install
cp .env.example .env
npm run db:migrate
npm run db:seed
npm run dev
```

الواجهة تعمل على `http://localhost:3000` والـ API على `http://localhost:4000`.

## أهم مسارات API

| Method | Endpoint | الصلاحية |
|---|---|---|
| POST | `/api/auth/register` | عام |
| POST | `/api/auth/login` | عام |
| GET | `/api/auth/me` | مستخدم |
| GET/POST | `/api/applications` | مستخدم |
| PATCH/DELETE | `/api/applications/:id` | مالك الطلب |
| POST | `/api/ai/analyze-job` | مستخدم |
| GET | `/api/admin/users` | مدير فقط |
| GET | `/api/admin/stats` | مدير فقط |

## الاختبارات والبناء

```bash
npm test
npm run build
```

## النشر

- انشر PostgreSQL والـ API عبر Render باستخدام `render.yaml`.
- انشر واجهة Next.js عبر Vercel واضبط `NEXT_PUBLIC_API_URL` على رابط الـ API.
- أضف `OPENAI_API_KEY` و`JWT_SECRET` كـ secrets، ولا ترفع ملف `.env` إلى GitHub.

## هيكل المشروع

```text
app/                 Next.js UI
server/              Express API
  db/                PostgreSQL migration + seed
  middleware/        Auth, roles, errors
  routes/            REST endpoints
.github/workflows/   CI pipeline
Dockerfile           Web/API multi-stage images
docker-compose.yml   Local full stack
```
=======
# full-stack-2
>>>>>>> a1dc6d6eed63d25beda99f55443feb5123311cd7
