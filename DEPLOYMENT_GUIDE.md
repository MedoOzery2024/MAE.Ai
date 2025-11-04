# دليل النشر والتثبيت - Medo.Ai v2.0

## نظرة عامة
هذا الدليل يشرح كيفية إعداد ونشر مشروع Medo.Ai على بيئات مختلفة، من التطوير المحلي إلى الإنتاج.

## متطلبات النظام

### متطلبات المطور:
- **Node.js**: الإصدار 18.0 أو أحدث
- **npm**: الإصدار 8.0 أو أحدث (يأتي مع Node.js)
- **Git**: لإدارة الإصدارات
- **متصفح حديث**: Chrome, Firefox, Safari, Edge

### متطلبات الخادم:
- **مساحة تخزين**: 500 MB على الأقل
- **Bandwidth**: حسب حجم المستخدمين المتوقع
- **SSL Certificate**: مطلوب للميكروفون والميزات الصوتية
- **PHP/Node.js**: للخدمات الخلفية (اختياري)

## التثبيت والإعداد

### الخطوة 1: تحميل المشروع
```bash
# استنساخ المشروع (إذا كان على Git)
git clone [repository-url]
cd medo-ai

# أو تحميل الملفات واستخراجها
```

### الخطوة 2: تثبيت التبعيات
```bash
# تثبيت جميع المكتبات المطلوبة
npm install

# أو استخدام yarn
yarn install
```

### الخطوة 3: إعدادات البيئة
```bash
# إنشاء ملف البيئة (اختياري)
cp .env.example .env.local
```

## التشغيل في بيئة التطوير

### بدء الخادم المحلي:
```bash
npm start
```

**سيتم تشغيل التطبيق على**: `http://localhost:3000`

### ميزات التطوير:
- 🔄 **Hot Reload**: تحديث تلقائي عند تغيير الملفات
- 🐛 **Debug Mode**: عرض الأخطاء التفصيلية
- 📱 **Mobile Preview**: معاينة على الأجهزة المحمولة

## البناء للإنتاج

### بناء المشروع:
```bash
npm run build
```

**الملفات المبنية ستتوفر في**: `/build/`

### محتويات مجلد build:
```
build/
├── index.html              # الصفحة الرئيسية المبنية
├── asset-manifest.json     # قائمة الأصول
├── static/
│   ├── css/               # ملفات CSS مضغوطة
│   │   └── main.[hash].css
│   ├── js/                # ملفات JavaScript مضغوطة
│   │   ├── main.[hash].js
│   │   └── [chunks].js
│   └── media/             # الصور والملفات الثابتة
│       └── [assets]
├── favicon.ico
├── logo192.png
├── logo512.png
├── manifest.json
└── robots.txt
```

### تحسين البناء:
```bash
# بناء مع تحسينات إضافية
npm run build -- --production

# أو استخدام متغيرات البيئة
NODE_ENV=production npm run build
```

## خيارات النشر

### 1. النشر على Netlify

#### الطريقة الأوتوماتيكية:
```bash
# رفع مجلد build إلى Netlify
# أو ربط المشروع بـ GitHub for automatic deploys
```

#### الملف التكوين (netlify.toml):
```toml
[build]
  publish = "build"
  command = "npm run build"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[build.environment]
  NODE_VERSION = "18"
```

### 2. النشر على Vercel

#### التكوين (vercel.json):
```json
{
  "version": 2,
  "builds": [
    {
      "src": "package.json",
      "use": "@vercel/static-build"
    }
  ],
  "routes": [
    {
      "src": "/static/(.*)",
      "headers": { "cache-control": "s-maxage=31536000,immutable" },
      "dest": "/static/$1"
    },
    {
      "src": "/(.*)",
      "dest": "/index.html"
    }
  ]
}
```

### 3. النشر على GitHub Pages

#### ملف workflow (.github/workflows/deploy.yml):
```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v2
    
    - name: Setup Node.js
      uses: actions/setup-node@v2
      with:
        node-version: '18'
        
    - name: Install dependencies
      run: npm install
      
    - name: Build
      run: npm run build
      
    - name: Deploy to GitHub Pages
      uses: peaceiris/actions-gh-pages@v3
      with:
        github_token: ${{ secrets.GITHUB_TOKEN }}
        publish_dir: ./build
```

### 4. النشر على خادم VPS

#### إعداد Nginx:
```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    root /path/to/medo-ai/build;
    index index.html;
    
    # دعم SPA routing
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    # ضغط الملفات
    gzip on;
    gzip_types text/plain text/css application/json application/javascript;
    
    # إعدادات الأمان
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;
}
```

#### سكريبت النشر:
```bash
#!/bin/bash
# deploy.sh

echo "🚀 بدء عملية النشر..."

# تحديث الكود
git pull origin main

# تثبيت التبعيات
npm install

# بناء المشروع
npm run build

# نسخ الملفات للخادم
rsync -avz build/ user@server:/var/www/html/

echo "✅ تم النشر بنجاح!"
```

## إعدادات الأمان

### HTTPS مطلوب للميزات الصوتية:
```nginx
# إعادة توجيه HTTP إلى HTTPS
server {
    listen 80;
    server_name your-domain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com;
    
    # شهادات SSL
    ssl_certificate /path/to/certificate.crt;
    ssl_certificate_key /path/to/private.key;
    
    # إعدادات الأمان
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512;
    ssl_prefer_server_ciphers off;
}
```

### سياسات المحتوى:
```html
<!-- في index.html -->
<meta http-equiv="Content-Security-Policy" 
      content="default-src 'self'; 
               script-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com https://cdn.jsdelivr.net;
               style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
               font-src 'self' https://fonts.gstatic.com;
               connect-src 'self' https://api.allorigins.win https://www.smmry.com;
               media-src 'self' blob:;
               worker-src 'self' https://cdnjs.cloudflare.com;">
```

## الإعدادات المتقدمة

### متغيرات البيئة:
```env
# .env.production
REACT_APP_API_URL=https://your-api-domain.com
REACT_APP_SENTRY_DSN=your-sentry-dsn
GENERATE_SOURCEMAP=false
REACT_APP_VERSION=2.0.0
```

### تحسين الأداء:
```bash
# في package.json
"scripts": {
  "build": "GENERATE_SOURCEMAP=false npm run build",
  "analyze": "npm run build && npx source-map-explorer 'build/static/js/*.js'"
}
```

## مراقبة الأداء

### إعداد Lighthouse:
```bash
# تشغيل Lighthouse
npx lighthouse http://localhost:3000 --output html --output-path ./lighthouse-report.html
```

### مراقبة الأخطاء:
```javascript
// في src/index.js
window.addEventListener('error', (e) => {
  console.error('Global error:', e.error);
  // إرسال التقارير لخادم المراقبة
});

window.addEventListener('unhandledrejection', (e) => {
  console.error('Unhandled promise rejection:', e.reason);
});
```

## النسخ الاحتياطية والاستعادة

### سكريبت النسخ الاحتياطية:
```bash
#!/bin/bash
# backup.sh

DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backups/medo-ai"

# إنشاء مجلد النسخ الاحتياطية
mkdir -p $BACKUP_DIR

# نسخ ملفات البناء
tar -czf $BACKUP_DIR/build_$DATE.tar.gz build/

# نسخ قاعدة البيانات (إن وجدت)
mysqldump -u user -p database_name > $BACKUP_DIR/db_$DATE.sql

# نسخ إعدادات الخادم
cp /etc/nginx/sites-available/medo-ai $BACKUP_DIR/nginx_$DATE.conf

echo "✅ تم إنشاء النسخة الاحتياطية: $DATE"
```

## استكشاف الأخطاء

### مشاكل شائعة وحلولها:

#### خطأ "Module not found":
```bash
# حل: حذف node_modules وإعادة التثبيت
rm -rf node_modules package-lock.json
npm install
```

#### خطأ في البناء:
```bash
# حل: زيادة الذاكرة المتاحة
NODE_OPTIONS="--max-old-space-size=4096" npm run build
```

#### مشاكل HTTPS:
```bash
# التأكد من شهادات SSL
openssl x509 -in certificate.crt -text -noout
```

#### مشاكل CORS:
```nginx
# إضافة رؤوس CORS
add_header 'Access-Control-Allow-Origin' '*';
add_header 'Access-Control-Allow-Methods' 'GET, POST, PUT, DELETE, OPTIONS';
add_header 'Access-Control-Allow-Headers' 'DNT,User-Agent,X-Requested-With,If-Modified-Since,Cache-Control,Content-Type,Range';
```

## الصيانة الدورية

### جدول الصيانة:
- **يومياً**: مراقبة الأداء والأخطاء
- **أسبوعياً**: تحديث التبعيات والترخيص
- **شهرياً**: مراجعة الأمان والنسخ الاحتياطية
- **ربع سنوي**: مراجعة البنية وإضافة ميزات جديدة

### سكريبت التحديث:
```bash
#!/bin/bash
# update.sh

echo "🔄 بدء التحديث الدوري..."

# تحديث Node.js dependencies
npm audit fix
npm update

# فحص الثغرات الأمنية
npm audit

# تنظيف الملفات المؤقتة
npm run build
rm -rf build/static/js/*.map

echo "✅ تم الانتهاء من التحديث"
```

## الدعم والمساعدة

### قنوات الدعم:
- 📧 **البريد الإلكتروني**: support@medo-ai.com
- 💬 **الدردشة المباشرة**: متوفرة في الموقع
- 📖 **الوثائق**: https://docs.medo-ai.com
- 🐛 **تقارير الأخطاء**: GitHub Issues

### الموارد الإضافية:
- [دليل React](https://reactjs.org/docs/)
- [دليل Create React App](https://create-react-app.dev/)
- [دليل Netlify](https://docs.netlify.com/)
- [دليل Vercel](https://vercel.com/docs)

---

**تم إعداد هذا الدليل بواسطة**: محمود محمد محمود أبو الفتوح أحمد العزيري  
**آخر تحديث**: 2025-11-05  
**الإصدار**: 2.0

**© 2025 Medo.Ai - دليل النشر الشامل**