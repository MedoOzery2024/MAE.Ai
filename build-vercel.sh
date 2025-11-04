#!/bin/bash

echo "🔧 بناء متقدم لموقع Medo.Ai"
echo "======================================"

echo "🧹 تنظيف الملفات السابقة..."
rm -rf node_modules package-lock.json

echo "📦 تثبيت التبعيات مع حل مشاكل ajv-keywords..."
npm ci --legacy-peer-deps --prefer-offline

if [ $? -ne 0 ]; then
    echo "⚠️ فشل في npm ci، جاري المحاولة مع npm install..."
    npm install --legacy-peer-deps --prefer-offline
fi

echo "🔧 إعداد بيئات البناء..."
export NODE_OPTIONS="--max_old_space_size=8192"
export GENERATE_SOURCEMAP=false
export SKIP_PREFLIGHT_CHECK=true
export CI=false

echo "🏗️ بناء المشروع مع حل مشاكل ajv-keywords..."
NODE_OPTIONS="--max_old_space_size=8192" npm run build --production

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ تم بناء المشروع بنجاح!"
    echo "📁 ملفات البناء متوفرة في مجلد: build/"
    echo "🚀 المشروع جاهز للنشر على Vercel!"
    echo ""
    echo "📊 إحصائيات البناء:"
    echo "   • حجم build/: $(du -sh build/ 2>/dev/null | cut -f1)"
    echo "   • عدد الملفات: $(find build/ -type f | wc -l)"
    echo ""
    echo "✨ استخدم هذه الأوامر للنشر:"
    echo "   git add ."
    echo "   git commit -m 'Fix ajv-keywords and build issues'"
    echo "   git push origin main"
else
    echo ""
    echo "❌ فشل في بناء المشروع"
    echo "🔍 مشاكل محتملة:"
    echo "   • مشاكل في ajv-keywords"
    echo "   • ذاكرة غير كافية"
    echo "   • تعارضات في التبعيات"
    echo ""
    echo "💡 الحلول:"
    echo "   • جرب زيادة NODE_OPTIONS"
    echo "   • استخدم npm ci --force"
    echo "   • تحقق من ملف package.json"
    exit 1
fi