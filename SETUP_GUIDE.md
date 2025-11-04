# Medo.Ai - دليل التشغيل والتطوير

## 🚀 التشغيل السريع

### الخوادم المطلوبة:
1. **الخادم الأمامي**: http://localhost:3000
2. **الخادم الخلفي**: http://localhost:3001

### أوامر التشغيل:
```bash
# الخادم الخلفي
cd /workspace/medo-ai && node server.js

# الخادم الأمامي (في terminal آخر)
cd /workspace/medo-ai && npm start
```

## 🎨 التصميم الجديد

### نظام الألوان:
- **الأساسي**: أسود غامق (#0f0f23, #1a1a2e)
- **الثانوي**: ذهبي (#FFD700, #FFA500)
- **خلفيات**: تدرجات مع blur effects

### المميزات الجديدة:
1. **نظام البطاقات**: كل قسم في بطاقة منفصلة
2. **أيقونات SVG**: تصميم احترافي ومتجاوب
3. **تأثيرات بصرية**: hover effects, shadows, animations
4. **تصميم متجاوب**: يعمل على جميع الأجهزة
5. **واجهة RTL**: دعم كامل للغة العربية

## 📱 الأقسام المتاحة

### 1. الساعة والتاريخ 🕐
- عرض الوقت والتاريخ الحالي
- تصميم clock رقمي حديث
- التاريخ الميلادي والهجري

### 2. تحويل الصور إلى PDF 📄
- رفع صور متعددة
- تحويل إلى PDF عالي الجودة
- معاينة النتائج

### 3. قارئ PDF 📖
- عرض وقراءة ملفات PDF
- تنقل بين الصفحات
- تكبير وتصغير

### 4. ضغط PDF 📦
- تقليل حجم ملفات PDF
- حفظ جودة المستند
- معاينة النتائج

### 5. استخراج النص من الصوت 🎤
- تحويل الصوت إلى نص
- دعم العربية والإنجليزية
- عرض النص المستخرج

### 6. قاعدة البيانات المتقدمة 🗄️
- إدارة البيانات
- تخزين واسترجاع
- واجهة متقدمة

### 7. مساعد الذكاء الاصطناعي 🧠
- **المحادثة الذكية**: دردشة مع AI
- **تحليل الصور**: شرح محتوى الصور
- **تحليل PDF**: فهم وتحليل المستندات
- **تحليل الكود**: تصحيح وتحسين الأكواد
- **إنشاء الاختبارات**: أسئلة من المحتوى
- **حل المشاكل**: مساعدة في المحاسبة والعلوم

## 🛠️ التطوير والنشر

### متطلبات النظام:
- Node.js 16+
- npm أو yarn
- متصفح حديث

### متغيرات البيئة:
```env
PORT=3001
FRONTEND_URL=http://localhost:3000
MAX_FILE_SIZE=104857600
MAX_FILES_PER_REQUEST=10
ENABLE_AI_PROCESSING=true
```

### بناء للنشر:
```bash
# بناء الإنتاج
npm run build

# تشغيل الخادم الخلفي
node server.js
```

## 📂 هيكل المشروع

```
medo-ai/
├── src/
│   ├── components/          # المكونات
│   ├── App.js              # التطبيق الرئيسي
│   └── App.css             # التصميم الرئيسي
├── database/               # قاعدة البيانات
├── public/                 # الملفات العامة
├── server.js              # الخادم الخلفي
└── package.json           # Dependencies
```

## 🎯 المزايا التقنية

### Frontend:
- React 18
- CSS Grid & Flexbox
- SVG Icons
- Responsive Design
- RTL Support

### Backend:
- Node.js HTTP Server
- CORS Support
- File Upload Handling
- API Routes

### Design System:
- Black & Gold Theme
- Glass Morphism Effects
- Smooth Animations
- Modern UI/UX

## 🔧 استكشاف الأخطاء

### مشاكل شائعة:

#### 1. عدم تشغيل الخادم:
```bash
# إعادة تثبيت dependencies
npm install

# تنظيف الـ cache
npm start -- --reset-cache
```

#### 2. مشاكل CORS:
- تأكد من تشغيل الخادم الخلفي على المنفذ 3001
- تحقق من إعدادات CORS في server.js

#### 3. مشاكل الملفات:
- تأكد من صحة مسار الملفات
- تحقق من permissions

## 📞 الدعم والمساعدة

### مصادر مفيدة:
- [React Documentation](https://reactjs.org/docs)
- [Node.js Guide](https://nodejs.org/docs)
- [CSS Grid Guide](https://css-tricks.com/snippets/css/complete-guide-grid/)

### ملفات مساعدة:
- `README.md` - دليل المشروع
- `AI_SECTION_REPORT.md` - تقرير قسم الذكاء الاصطناعي
- `DATABASE_GUIDE.md` - دليل قاعدة البيانات

---

**تم التطوير بواسطة:** محمود محمد محمود أبو الفتوح أحمد العزيري  
**النسخة:** 2.0.0  
**تاريخ التحديث:** 2025-11-05
