#!/bin/bash

echo "🔧 اختبار البناء لموقع Medo.Ai"
echo "======================================="

echo "📦 تنظيف التبعيات السابقة..."
rm -rf node_modules package-lock.json

echo "🔄 تثبيت التبعيات..."
npm install --legacy-peer-deps

if [ $? -eq 0 ]; then
    echo "✅ تم تثبيت التبعيات بنجاح!"
else
    echo "❌ فشل في تثبيت التبعيات"
    exit 1
fi

echo "🏗️ بناء المشروع..."
npm run build

if [ $? -eq 0 ]; then
    echo "✅ تم بناء المشروع بنجاح!"
    echo "📁 ملفات البناء متوفرة في مجلد build/"
    echo ""
    echo "🚀 المشروع جاهز للنشر على Vercel!"
    echo "📝 خطوات النشر:"
    echo "   1. ارفع الكود إلى GitHub"
    echo "   2. اربط Vercel بحساب GitHub"
    echo "   3. اختر المشروع"
    echo "   4. سيتم بناء ونشر المشروع تلقائياً"
else
    echo "❌ فشل في بناء المشروع"
    exit 1
fi

echo ""
echo "🎯 ملفات التكوين المحدثة:"
echo "   • package.json: تم تحديث lucide-react إلى 0.552.0"
echo "   • vercel.json: تم إضافة إعدادات النشر"
echo "   • .gitignore: جاهز للاستبعاد الصحيح"

echo ""
echo "✨ تم إعداد كل شيء بنجاح للنشر!"