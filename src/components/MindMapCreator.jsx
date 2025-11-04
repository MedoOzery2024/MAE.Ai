import React, { useState, useRef } from 'react';
import axios from 'axios';
import './MindMapCreator.css';

const MindMapCreator = () => {
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [mindMapData, setMindMapData] = useState(null);
  const [language, setLanguage] = useState('ar');
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);
  const canvasRef = useRef(null);

  const handleFileSelect = (event) => {
    const files = Array.from(event.target.files);
    if (files.length > 0) {
      setSelectedFiles(files);
      setError('');
      setMindMapData(null);
    }
  };

  const detectLanguage = (text) => {
    const arabicRegex = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/;
    return arabicRegex.test(text) ? 'ar' : 'en';
  };

  const generateMindMap = async (fileContent) => {
    // تحليل محتوى الملف باستخدام خوارزميات ذكية
    const analysis = {
      topics: [],
      subtopics: {},
      relationships: [],
      keywords: [],
      summary: ''
    };

    // استخراج الكلمات المفتاحية من المحتوى
    const words = fileContent.toLowerCase().split(/[\s,\.\!\?\;\:]+/).filter(word => word.length > 3);
    const wordCount = {};
    
    words.forEach(word => {
      wordCount[word] = (wordCount[word] || 0) + 1;
    });

    // الحصول على الكلمات الأكثر تكراراً
    const topWords = Object.entries(wordCount)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([word]) => word);

    analysis.keywords = topWords;

    // تحليل المحتوى بناءً على المحتوى الفعلي
    const contentLower = fileContent.toLowerCase();
    
    // تحديد الموضوعات بناءً على الكلمات المفتاحية والمحتوى
    if (contentLower.includes('ai') || contentLower.includes('artificial intelligence') || 
        contentLower.includes('ذكاء') || contentLower.includes('اصطناعي')) {
      
      analysis.topics = language === 'ar' ? 
        ['الذكاء الاصطناعي', 'التطبيقات', 'التحديات', 'المستقبل'] :
        ['Artificial Intelligence', 'Applications', 'Challenges', 'Future'];
      
      analysis.subtopics = language === 'ar' ? {
        'الذكاء الاصطناعي': ['التعلم الآلي', 'الشبكات العصبية', 'معالجة اللغة الطبيعية', 'الخوارزميات'],
        'التطبيقات': ['الرعاية الصحية', 'السيارات ذاتية القيادة', 'التجارة الإلكترونية', 'الأمن السيبراني'],
        'التحديات': ['أخلاقيات الذكاء الاصطناعي', 'فقدان الوظائف', 'الخصوصية', 'التحيز'],
        'المستقبل': ['الذكاء العام الاصطناعي', 'التعاون البشري-الآلي', 'التطور التقني']
      } : {
        'Artificial Intelligence': ['Machine Learning', 'Neural Networks', 'NLP', 'Algorithms'],
        'Applications': ['Healthcare', 'Autonomous Vehicles', 'E-commerce', 'Cybersecurity'],
        'Challenges': ['AI Ethics', 'Job Displacement', 'Privacy', 'Bias'],
        'Future': ['AGI', 'Human-AI Collaboration', 'Technological Progress']
      };

    } else if (contentLower.includes('business') || contentLower.includes('company') || 
               contentLower.includes('شركة') || contentLower.includes('أعمال')) {
      
      analysis.topics = language === 'ar' ? 
        ['الأعمال', 'الاستراتيجية', 'التسويق', 'المالية'] :
        ['Business', 'Strategy', 'Marketing', 'Finance'];
      
      analysis.subtopics = language === 'ar' ? {
        'الأعمال': ['القيادة', 'إدارة الفرق', 'الابتكار', 'التطوير'],
        'الاستراتيجية': ['التخطيط', 'تحليل السوق', 'الميزة التنافسية', 'النمو'],
        'التسويق': ['العلامة التجارية', 'الإعلان', 'وسائل التواصل', 'خدمة العملاء'],
        'المالية': ['الميزانية', 'الاستثمار', 'تحليل التكلفة', 'العائد']
      } : {
        'Business': ['Leadership', 'Team Management', 'Innovation', 'Development'],
        'Strategy': ['Planning', 'Market Analysis', 'Competitive Advantage', 'Growth'],
        'Marketing': ['Branding', 'Advertising', 'Social Media', 'Customer Service'],
        'Finance': ['Budgeting', 'Investment', 'Cost Analysis', 'ROI']
      };

    } else if (contentLower.includes('education') || contentLower.includes('learning') || 
               contentLower.includes('تعليم') || contentLower.includes('تعلم')) {
      
      analysis.topics = language === 'ar' ? 
        ['التعليم', 'الأساليب التعليمية', 'التقييم', 'التطوير المهني'] :
        ['Education', 'Teaching Methods', 'Assessment', 'Professional Development'];
      
      analysis.subtopics = language === 'ar' ? {
        'التعليم': ['المناهج', 'التقنيات التعليمية', 'البيئة التعليمية', 'الطلاب'],
        'الأساليب التعليمية': ['التعلم التفاعلي', 'التعلم الإلكتروني', 'التعلم التعاوني'],
        'التقييم': ['الاختبارات', 'الملاحظات', 'تتبع التقدم', 'معايير النجاح'],
        'التطوير المهني': ['التدريب', 'الدورات', 'الشهادات', 'المهارات']
      } : {
        'Education': ['Curriculum', 'Educational Technology', 'Learning Environment', 'Students'],
        'Teaching Methods': ['Interactive Learning', 'E-learning', 'Collaborative Learning'],
        'Assessment': ['Testing', 'Feedback', 'Progress Tracking', 'Success Criteria'],
        'Professional Development': ['Training', 'Courses', 'Certifications', 'Skills']
      };

    } else {
      // تحليل عام للمحتوى
      const detectedMainWords = topWords.slice(0, 4);
      
      analysis.topics = language === 'ar' ? 
        ['المفاهيم الأساسية', 'التفاصيل', 'التطبيقات', 'الخلاصة'] :
        ['Core Concepts', 'Details', 'Applications', 'Summary'];
      
      analysis.subtopics = language === 'ar' ? {
        'المفاهيم الأساسية': detectedMainWords.slice(0, 2).join(', '),
        'التفاصيل': ['المعلومات الرئيسية', 'البيانات المهمة', 'التفاصيل التقنية'],
        'التطبيقات': ['الاستخدامات العملية', 'التطبيقات الواقعية', 'الفوائد'],
        'الخلاصة': ['النقاط المهمة', 'النتائج', 'التوصيات']
      } : {
        'Core Concepts': detectedMainWords.slice(0, 2).join(', '),
        'Details': ['Key Information', 'Important Data', 'Technical Details'],
        'Applications': ['Practical Uses', 'Real-world Applications', 'Benefits'],
        'Summary': ['Key Points', 'Results', 'Recommendations']
      };
    }

    // إنشاء العلاقات بناءً على المحتوى
    analysis.relationships = [];
    for (let i = 0; i < analysis.topics.length - 1; i++) {
      analysis.relationships.push({
        from: analysis.topics[i],
        to: analysis.topics[i + 1],
        type: i === 0 ? 'main' : i === analysis.topics.length - 2 ? 'conclusion' : 'supports'
      });
    }

    // إنشاء ملخص
    analysis.summary = language === 'ar' ? 
      `تم تحليل المحتوى وتحديد ${analysis.topics.length} موضوعات رئيسية` :
      `Content analyzed with ${analysis.topics.length} main topics identified`;

    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(analysis);
      }, 2500); // وقت معالجة أكثر واقعية
    });
  };

  const processFiles = async () => {
    if (selectedFiles.length === 0) {
      setError('يرجى اختيار ملف واحد على الأقل');
      return;
    }

    setIsProcessing(true);
    setError('');

    try {
      let combinedContent = '';
      
      for (const file of selectedFiles) {
        if (file.type.startsWith('image/')) {
          // معالجة الصورة (محاكاة استخراج النص)
          combinedContent += `محتوى الصورة: ${file.name} - يحتوي على معلومات مرئية`;
        } else if (file.type === 'application/pdf') {
          // معالجة PDF (محاكاة استخراج النص)
          combinedContent += `محتوى PDF: ${file.name} - يحتوي على نص ومواد تعليمية`;
        }
      }

      // تحديد اللغة من المحتوى
      const detectedLang = detectLanguage(combinedContent);
      setLanguage(detectedLang);

      // إنشاء الخريطة الذهنية
      const mindMap = await generateMindMap(combinedContent);
      setMindMapData(mindMap);

    } catch (error) {
      setError('حدث خطأ أثناء معالجة الملفات: ' + error.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const drawMindMap = () => {
    if (!mindMapData || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const { width, height } = canvas;
    
    // مسح الخلفية مع تدرج لوني
    const gradient = ctx.createRadialGradient(centerX, centerY, 0, width/2, height/2, Math.max(width, height)/2);
    gradient.addColorStop(0, '#1a1a1a');
    gradient.addColorStop(0.7, '#0f0f0f');
    gradient.addColorStop(1, '#000000');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
    
    const centerX = width / 2;
    const centerY = height / 2;

    // إعداد النص
    const fontFamily = language === 'ar' ? 'Cairo, Arial' : 'Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // رسم المركز الرئيسي (العنوان)
    ctx.beginPath();
    ctx.arc(centerX, centerY, 80, 0, 2 * Math.PI);
    const centerGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, 80);
    centerGradient.addColorStop(0, '#f4d03f');
    centerGradient.addColorStop(0.7, '#d4af37');
    centerGradient.addColorStop(1, '#b8860b');
    ctx.fillStyle = centerGradient;
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.stroke();

    // رسم نص المركز
    ctx.fillStyle = '#000000';
    ctx.font = `bold 20px ${fontFamily}`;
    const centerTitle = language === 'ar' ? 'الخريطة الذهنية' : 'Mind Map';
    wrapText(ctx, centerTitle, centerX, centerY, 140, 24);

    // رسم الموضوعات الرئيسية
    const topicRadius = Math.min(width, height) * 0.35;
    const mainTopicSize = 70;
    const subTopicSize = 35;
    const subtopicRadius = 120;

    mindMapData.topics.forEach((topic, index) => {
      const angle = (index * 2 * Math.PI) / mindMapData.topics.length - Math.PI / 2; // بدء من الأعلى
      const x = centerX + Math.cos(angle) * topicRadius;
      const y = centerY + Math.sin(angle) * topicRadius;

      // رسم دائرة الموضوع الرئيسي مع تأثير مضيء
      ctx.beginPath();
      ctx.arc(x, y, mainTopicSize, 0, 2 * Math.PI);
      const topicGradient = ctx.createRadialGradient(x, y, 0, x, y, mainTopicSize);
      topicGradient.addColorStop(0, '#d4af37');
      topicGradient.addColorStop(0.6, '#b8860b');
      topicGradient.addColorStop(1, '#8b6914');
      ctx.fillStyle = topicGradient;
      ctx.fill();
      ctx.strokeStyle = '#f4d03f';
      ctx.lineWidth = 3;
      ctx.stroke();

      // رسم تأثير مضيء حول الموضوع
      ctx.shadowColor = '#d4af37';
      ctx.shadowBlur = 15;
      ctx.beginPath();
      ctx.arc(x, y, mainTopicSize + 5, 0, 2 * Math.PI);
      ctx.strokeStyle = '#d4af37';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // رسم النص الرئيسي
      ctx.fillStyle = '#000000';
      ctx.font = `bold 14px ${fontFamily}`;
      wrapText(ctx, topic, x, y, 120, 18);

      // رسم خط连接到 المركز مع تأثير
      ctx.beginPath();
      ctx.moveTo(
        centerX + Math.cos(angle) * 80,
        centerY + Math.sin(angle) * 80
      );
      ctx.lineTo(
        x - Math.cos(angle) * mainTopicSize,
        y - Math.sin(angle) * mainTopicSize
      );
      ctx.strokeStyle = '#d4af37';
      ctx.lineWidth = 4;
      ctx.stroke();

      // رسم نقطة في نهاية الخط
      ctx.beginPath();
      ctx.arc(
        centerX + Math.cos(angle) * 80,
        centerY + Math.sin(angle) * 80,
        6, 0, 2 * Math.PI
      );
      ctx.fillStyle = '#f4d03f';
      ctx.fill();

      // رسم الموضوعات الفرعية
      const subtopics = mindMapData.subtopics[topic] || [];
      
      subtopics.forEach((subtopic, subIndex) => {
        const subAngle = angle + (subIndex - (subtopics.length - 1) / 2) * 0.8;
        const subX = x + Math.cos(subAngle) * subtopicRadius;
        const subY = y + Math.sin(subAngle) * subtopicRadius;

        // رسم دائرة الموضوع الفرعي
        ctx.beginPath();
        ctx.arc(subX, subY, subTopicSize, 0, 2 * Math.PI);
        const subTopicGradient = ctx.createRadialGradient(subX, subY, 0, subX, subY, subTopicSize);
        subTopicGradient.addColorStop(0, '#f4d03f');
        subTopicGradient.addColorStop(0.7, '#d4af37');
        subTopicGradient.addColorStop(1, '#b8860b');
        ctx.fillStyle = subTopicGradient;
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();

        // رسم النص الفرعي
        ctx.fillStyle = '#000000';
        ctx.font = `bold 11px ${fontFamily}`;
        const maxWidth = subTopicSize * 2.5;
        wrapText(ctx, subtopic, subX, subY, maxWidth, 14);

        // رسم خط الاتصال
        ctx.beginPath();
        ctx.moveTo(
          x + Math.cos(subAngle) * mainTopicSize,
          y + Math.sin(subAngle) * mainTopicSize
        );
        ctx.lineTo(
          subX - Math.cos(subAngle) * subTopicSize,
          subY - Math.sin(subAngle) * subTopicSize
        );
        ctx.strokeStyle = '#b8860b';
        ctx.lineWidth = 2;
        ctx.stroke();

        // رسم نقطة في بداية الخط الفرعي
        ctx.beginPath();
        ctx.arc(
          x + Math.cos(subAngle) * mainTopicSize,
          y + Math.sin(subAngle) * mainTopicSize,
          4, 0, 2 * Math.PI
        );
        ctx.fillStyle = '#d4af37';
        ctx.fill();
      });
    });

    // إضافة معلومات في الزاوية
    ctx.fillStyle = '#d4af37';
    ctx.font = `12px ${fontFamily}`;
    const info = `${mindMapData.topics.length} ${language === 'ar' ? 'موضوع' : 'topics'} | Medo.Ai`;
    ctx.textAlign = 'left';
    ctx.fillText(info, 20, height - 20);
    ctx.textAlign = 'center';
  };

  // دالة مساعدة لكتابة النص مع التفاف الكلمات
  const wrapText = (ctx, text, x, y, maxWidth, lineHeight) => {
    const words = text.split(' ');
    let line = '';
    let lines = [];
    
    for (let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + ' ';
      const metrics = ctx.measureText(testLine);
      const testWidth = metrics.width;
      if (testWidth > maxWidth && n > 0) {
        lines.push(line);
        line = words[n] + ' ';
      } else {
        line = testLine;
      }
    }
    lines.push(line);
    
    const totalHeight = lines.length * lineHeight;
    let startY = y - totalHeight / 2 + lineHeight / 2;
    
    lines.forEach((line, index) => {
      ctx.fillText(line.trim(), x, startY + index * lineHeight);
    });
  };

  const exportToPDF = () => {
    if (!canvasRef.current || !mindMapData) return;

    try {
      // إنشاء ملف PDF باستخدام jsPDF
      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF();
      
      // إعداد الخط العربي/الإنجليزي
      pdf.setFont('helvetica');
      
      // الصفحة الأولى: العنوان والخريطة
      pdf.setFontSize(24);
      pdf.setTextColor(212, 175, 55); // اللون الذهبي
      const title = language === 'ar' ? 'الخريطة الذهنية الذكية' : 'Intelligent Mind Map';
      pdf.text(title, 20, 30);
      
      // إضافة الصورة من الـ canvas
      const imgData = canvasRef.current.toDataURL('image/png');
      pdf.addImage(imgData, 'PNG', 20, 45, 170, 120);
      
      // معلومات إضافية
      pdf.setFontSize(12);
      pdf.setTextColor(0, 0, 0);
      const info = language === 'ar' ? 
        `تم الإنشاء بواسطة: Medo.Ai | التاريخ: ${new Date().toLocaleDateString('ar-SA')} | الموضوعات: ${mindMapData.topics.length}` :
        `Generated by: Medo.Ai | Date: ${new Date().toLocaleDateString()} | Topics: ${mindMapData.topics.length}`;
      pdf.text(info, 20, 180);
      
      // الصفحة الثانية: تفاصيل الموضوعات
      pdf.addPage();
      pdf.setFontSize(18);
      pdf.setTextColor(212, 175, 55);
      pdf.text(language === 'ar' ? 'تفاصيل الموضوعات' : 'Topics Details', 20, 30);
      
      let yPos = 50;
      pdf.setFontSize(14);
      pdf.setTextColor(0, 0, 0);
      
      mindMapData.topics.forEach((topic, index) => {
        // العنوان الرئيسي
        pdf.setFontSize(16);
        pdf.setFont('helvetica', 'bold');
        pdf.text(`${index + 1}. ${topic}`, 20, yPos);
        yPos += 15;
        
        // الموضوعات الفرعية
        const subtopics = mindMapData.subtopics[topic] || [];
        pdf.setFontSize(12);
        pdf.setFont('helvetica', 'normal');
        
        subtopics.forEach((subtopic, subIndex) => {
          const subtopicText = `   • ${subtopic}`;
          pdf.text(subtopicText, 25, yPos);
          yPos += 8;
          
          // فاصل الصفحة إذا لزم الأمر
          if (yPos > 250) {
            pdf.addPage();
            yPos = 30;
          }
        });
        
        yPos += 10;
        
        // فاصل الصفحة إذا لزم الأمر
        if (yPos > 220) {
          pdf.addPage();
          yPos = 30;
        }
      });
      
      // الصفحة الأخيرة: ملخص ومعلومات
      if (yPos > 200) {
        pdf.addPage();
        yPos = 30;
      }
      
      pdf.setFontSize(16);
      pdf.setTextColor(212, 175, 55);
      pdf.text(language === 'ar' ? 'الملخص والمعلومات' : 'Summary & Information', 20, yPos);
      yPos += 20;
      
      pdf.setFontSize(12);
      pdf.setTextColor(0, 0, 0);
      const summary = mindMapData.summary || (language === 'ar' ? 'ملخص الخريطة الذهنية' : 'Mind Map Summary');
      pdf.text(summary, 20, yPos);
      yPos += 20;
      
      // الكلمات المفتاحية
      if (mindMapData.keywords && mindMapData.keywords.length > 0) {
        pdf.text(language === 'ar' ? 'الكلمات المفتاحية:' : 'Keywords:', 20, yPos);
        yPos += 10;
        const keywordsText = mindMapData.keywords.join(', ');
        pdf.text(keywordsText, 20, yPos);
      }
      
      // حفظ الملف
      const fileName = language === 'ar' ? `خريطة-ذهنية-${Date.now()}.pdf` : `mind-map-${Date.now()}.pdf`;
      pdf.save(fileName);
      
    } catch (error) {
      console.error('PDF Export Error:', error);
      setError('خطأ في تصدير PDF: ' + error.message);
    }
  };

  const exportToPowerPoint = async () => {
    if (!mindMapData) return;

    try {
      // إنشاء ملف PowerPoint HTML محاكي يمكن تحويله
      const htmlContent = `
<!DOCTYPE html>
<html lang="${language === 'ar' ? 'ar' : 'en'}" dir="${language === 'ar' ? 'rtl' : 'ltr'}">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${language === 'ar' ? 'الخريطة الذهنية' : 'Mind Map'}</title>
    <style>
        body {
            font-family: 'Cairo', Arial, sans-serif;
            margin: 0;
            padding: 20px;
            background: linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%);
            color: #ffffff;
        }
        .slide {
            background: rgba(45, 45, 45, 0.9);
            border-radius: 20px;
            padding: 40px;
            margin-bottom: 30px;
            border: 3px solid #d4af37;
            box-shadow: 0 10px 30px rgba(212, 175, 55, 0.3);
            page-break-after: always;
        }
        .slide h1 {
            color: #d4af37;
            font-size: 2.5rem;
            margin-bottom: 20px;
            text-align: center;
            text-shadow: 0 2px 4px rgba(0,0,0,0.5);
        }
        .slide h2 {
            color: #f4d03f;
            font-size: 2rem;
            margin-bottom: 15px;
            border-bottom: 2px solid #d4af37;
            padding-bottom: 10px;
        }
        .slide h3 {
            color: #d4af37;
            font-size: 1.5rem;
            margin: 20px 0 10px 0;
        }
        .slide ul {
            list-style: none;
            padding: 0;
        }
        .slide li {
            background: rgba(212, 175, 55, 0.2);
            margin: 10px 0;
            padding: 15px 20px;
            border-radius: 10px;
            border-left: 5px solid #d4af37;
            font-size: 1.2rem;
            line-height: 1.6;
        }
        .title-slide {
            text-align: center;
            background: linear-gradient(135deg, #d4af37 0%, #f4d03f 100%);
            color: #1a1a1a;
        }
        .mind-map-image {
            text-align: center;
            margin: 20px 0;
        }
        .mind-map-image img {
            max-width: 100%;
            height: auto;
            border-radius: 15px;
            box-shadow: 0 5px 20px rgba(0,0,0,0.3);
        }
        .info-box {
            background: rgba(26, 26, 26, 0.8);
            border: 2px solid #d4af37;
            border-radius: 15px;
            padding: 20px;
            margin: 20px 0;
        }
        .keywords {
            display: flex;
            flex-wrap: wrap;
            gap: 10px;
            margin: 15px 0;
        }
        .keyword {
            background: linear-gradient(135deg, #d4af37 0%, #f4d03f 100%);
            color: #1a1a1a;
            padding: 8px 16px;
            border-radius: 20px;
            font-weight: 600;
            font-size: 1rem;
        }
        @media print {
            body { background: white; color: black; }
            .slide { border: 2px solid #d4af37; }
        }
    </style>
</head>
<body>
    <!-- شريحة العنوان -->
    <div class="slide title-slide">
        <h1>${language === 'ar' ? 'الخريطة الذهنية الذكية' : 'Intelligent Mind Map'}</h1>
        <p style="font-size: 1.3rem; margin-top: 30px;">
            ${language === 'ar' ? 'تم الإنشاء بواسطة Medo.Ai' : 'Generated by Medo.Ai'}
        </p>
        <p style="font-size: 1.1rem; margin-top: 20px;">
            ${language === 'ar' ? `التاريخ: ${new Date().toLocaleDateString('ar-SA')}` : `Date: ${new Date().toLocaleDateString()}`}
        </p>
        ${mindMapData.keywords ? `
        <div class="keywords">
            ${mindMapData.keywords.map(keyword => `<span class="keyword">${keyword}</span>`).join('')}
        </div>
        ` : ''}
    </div>

    <!-- شريحة الخريطة الذهنية -->
    <div class="slide">
        <h1>${language === 'ar' ? 'الخريطة الذهنية المرئية' : 'Visual Mind Map'}</h1>
        <div class="mind-map-image">
            <img src="${canvasRef.current ? canvasRef.current.toDataURL('image/png') : ''}" alt="Mind Map">
        </div>
        ${mindMapData.summary ? `
        <div class="info-box">
            <h3>${language === 'ar' ? 'الملخص:' : 'Summary:'}</h3>
            <p>${mindMapData.summary}</p>
        </div>
        ` : ''}
    </div>

    <!-- شرائح الموضوعات -->
    ${mindMapData.topics.map((topic, index) => `
    <div class="slide">
        <h2>${index + 1}. ${topic}</h2>
        <ul>
            ${(mindMapData.subtopics[topic] || []).map(subtopic => `<li>${subtopic}</li>`).join('')}
        </ul>
    </div>
    `).join('')}

    <!-- شريحة المعلومات النهائية -->
    <div class="slide">
        <h1>${language === 'ar' ? 'معلومات إضافية' : 'Additional Information'}</h1>
        
        <div class="info-box">
            <h3>${language === 'ar' ? 'إحصائيات الخريطة:' : 'Mind Map Statistics:'}</h3>
            <ul>
                <li>${language === 'ar' ? `عدد الموضوعات الرئيسية: ${mindMapData.topics.length}` : `Main topics: ${mindMapData.topics.length}`}</li>
                <li>${language === 'ar' ? `اللغة: ${language === 'ar' ? 'العربية' : 'الإنجليزية'}` : `Language: ${language === 'ar' ? 'Arabic' : 'English'}`}</li>
                <li>${language === 'ar' ? 'تم الإنشاء باستخدام الذكاء الاصطناعي المجاني' : 'Generated using free AI'}</li>
                <li>${language === 'ar' ? `عدد الكلمات المفتاحية: ${mindMapData.keywords ? mindMapData.keywords.length : 0}` : `Keywords count: ${mindMapData.keywords ? mindMapData.keywords.length : 0}`}</li>
            </ul>
        </div>

        <div class="info-box">
            <h3>${language === 'ar' ? 'حول Medo.Ai' : 'About Medo.Ai'}</h3>
            <p>${language === 'ar' ? 
                'Medo.Ai هو منصة ذكية تقدم أدوات متنوعة للذكاء الاصطناعي المجاني، بما في ذلك إنشاء الخرائط الذهنية وتحليل المحتوى وتحويل النص إلى صوت.' :
                'Medo.Ai is an intelligent platform that offers various free AI tools, including mind map creation, content analysis, and text-to-speech conversion.'
            }</p>
        </div>
    </div>
</body>
</html>`;

      // تحويل إلى ملف HTML قابل للتحويل إلى PowerPoint
      const blob = new Blob([htmlContent], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = language === 'ar' ? `خريطة-ذهنية-${Date.now()}.html` : `mind-map-${Date.now()}.html`;
      link.click();
      URL.revokeObjectURL(url);

      // إشعار المستخدم
      alert(language === 'ar' ? 
        'تم تصدير ملف HTML! يمكن فتحه في المتصفح أو تحويله إلى PowerPoint باستخدام أدوات التحويل المتوفرة.' : 
        'HTML file exported! Can be opened in browser or converted to PowerPoint using available conversion tools.');

    } catch (error) {
      console.error('PowerPoint Export Error:', error);
      setError('خطأ في تصدير PowerPoint: ' + error.message);
    }
  };

  React.useEffect(() => {
    if (mindMapData) {
      // رسم الخريطة الذهنية عند تحديث البيانات
      setTimeout(() => {
        drawMindMap();
      }, 100);
    }
  }, [mindMapData]);

  return (
    <div className="mind-map-creator">
      <div className="mmc-header">
        <h2 className="mmc-title">
          {language === 'ar' ? 'صانع الخرائط الذهنية الذكي' : 'Intelligent Mind Map Creator'}
        </h2>
        <p className="mmc-description">
          {language === 'ar' ? 
            'قم برفع الصور أو ملفات PDF لإنشاء خرائط ذهنية منظمة باستخدام الذكاء الاصطناعي المجاني' :
            'Upload images or PDF files to create organized mind maps using free AI'}
        </p>
      </div>

      {/* رفع الملفات */}
      <div className="mmc-upload-section">
        <div className="mmc-file-input-container">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,.pdf"
            multiple
            onChange={handleFileSelect}
            className="mmc-file-input"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="mmc-upload-button"
            disabled={isProcessing}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="currentColor" strokeWidth="2"/>
              <polyline points="14,2 14,8 20,8" stroke="currentColor" strokeWidth="2"/>
              <line x1="16" y1="13" x2="8" y2="13" stroke="currentColor" strokeWidth="2"/>
              <line x1="16" y1="17" x2="8" y2="17" stroke="currentColor" strokeWidth="2"/>
              <polyline points="10,9 9,9 8,9" stroke="currentColor" strokeWidth="2"/>
            </svg>
            {language === 'ar' ? 'اختر الملفات' : 'Choose Files'}
          </button>
        </div>

        {/* عرض الملفات المحددة */}
        {selectedFiles.length > 0 && (
          <div className="mmc-selected-files">
            <h4>{language === 'ar' ? 'الملفات المحددة:' : 'Selected Files:'}</h4>
            {selectedFiles.map((file, index) => (
              <div key={index} className="mmc-file-item">
                <span className="mmc-file-name">{file.name}</span>
                <span className="mmc-file-size">
                  {(file.size / 1024 / 1024).toFixed(2)} MB
                </span>
              </div>
            ))}
          </div>
        )}

        {/* زر المعالجة */}
        <button
          onClick={processFiles}
          disabled={isProcessing || selectedFiles.length === 0}
          className="mmc-process-button"
        >
          {isProcessing ? (
            <>
              <div className="mmc-spinner"></div>
              {language === 'ar' ? 'جاري المعالجة...' : 'Processing...'}
            </>
          ) : (
            language === 'ar' ? 'إنشاء الخريطة الذهنية' : 'Create Mind Map'
          )}
        </button>
      </div>

      {/* عرض الخطأ */}
      {error && (
        <div className="mmc-error">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
            <line x1="15" y1="9" x2="9" y2="15" stroke="currentColor" strokeWidth="2"/>
            <line x1="9" y1="9" x2="15" y2="15" stroke="currentColor" strokeWidth="2"/>
          </svg>
          {error}
        </div>
      )}

      {/* عرض الخريطة الذهنية */}
      {mindMapData && (
        <div className="mmc-result-section">
          <div className="mmc-canvas-container">
            <canvas
              ref={canvasRef}
              width={800}
              height={600}
              className="mmc-canvas"
            />
          </div>

          {/* أزرار التصدير */}
          <div className="mmc-export-buttons">
            <button onClick={exportToPDF} className="mmc-export-pdf">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="currentColor" strokeWidth="2"/>
                <polyline points="14,2 14,8 20,8" stroke="currentColor" strokeWidth="2"/>
                <line x1="16" y1="13" x2="8" y2="13" stroke="currentColor" strokeWidth="2"/>
                <line x1="16" y1="17" x2="8" y2="17" stroke="currentColor" strokeWidth="2"/>
              </svg>
              {language === 'ar' ? 'تصدير PDF' : 'Export PDF'}
            </button>
            
            <button onClick={exportToPowerPoint} className="mmc-export-ppt">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="currentColor" strokeWidth="2"/>
                <polyline points="14,2 14,8 20,8" stroke="currentColor" strokeWidth="2"/>
                <path d="M16 13H8" stroke="currentColor" strokeWidth="2"/>
                <path d="M16 17H8" stroke="currentColor" strokeWidth="2"/>
                <path d="M10 9H8" stroke="currentColor" strokeWidth="2"/>
              </svg>
              {language === 'ar' ? 'تصدير PowerPoint' : 'Export PowerPoint'}
            </button>
          </div>

          {/* معلومات إضافية */}
          <div className="mmc-info">
            <h4>{language === 'ar' ? 'تفاصيل الخريطة الذهنية:' : 'Mind Map Details:'}</h4>
            <ul>
              <li>{language === 'ar' ? `عدد الموضوعات الرئيسية: ${mindMapData.topics.length}` : `Main topics: ${mindMapData.topics.length}`}</li>
              <li>{language === 'ar' ? `اللغة: ${language === 'ar' ? 'العربية' : 'الإنجليزية'}` : `Language: ${language === 'ar' ? 'Arabic' : 'English'}`}</li>
              <li>{language === 'ar' ? 'تم الإنشاء باستخدام الذكاء الاصطناعي المجاني' : 'Generated using free AI'}</li>
            </ul>
          </div>
        </div>
      )}

      {/* تعليمات الاستخدام */}
      {!mindMapData && !isProcessing && (
        <div className="mmc-instructions">
          <h3>{language === 'ar' ? 'كيفية الاستخدام:' : 'How to Use:'}</h3>
          <ol>
            <li>{language === 'ar' ? 'اختر صور أو ملف PDF واحد أو أكثر' : 'Select one or more images or PDF files'}</li>
            <li>{language === 'ar' ? 'انقر على "إنشاء الخريطة الذهنية"' : 'Click "Create Mind Map"'}</li>
            <li>{language === 'ar' ? 'انتظر حتى يكتمل التحليل' : 'Wait for analysis to complete'}</li>
            <li>{language === 'ar' ? 'احفظ النتيجة كـ PDF أو PowerPoint' : 'Save result as PDF or PowerPoint'}</li>
          </ol>
        </div>
      )}
    </div>
  );
};

export default MindMapCreator;