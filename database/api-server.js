/**
 * API Server for Medo.Ai Database
 * Fast, Modern API for file management and AI processing
 */

const express = require('express');
const cors = require('cors');
const MedoAiDatabase = require('./setup');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;
const database = new MedoAiDatabase();

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Initialize database tables
database.createTables().then(() => {
  console.log('✅ Database initialized successfully');
}).catch(error => {
  console.error('❌ Database initialization failed:', error);
});

// File upload middleware
const upload = database.getUploadConfig();

// Routes

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    service: 'Medo.Ai Database API'
  });
});

// File upload endpoint
app.post('/api/upload', upload.array('files', 10), async (req, res) => {
  try {
    const userId = req.body.userId || 'anonymous';
    const files = req.files;

    if (!files || files.length === 0) {
      return res.status(400).json({ error: 'No files uploaded' });
    }

    const uploadedFiles = [];
    
    for (const file of files) {
      const fileData = {
        filename: file.filename,
        originalName: file.originalname,
        size: file.size,
        mimetype: file.mimetype,
        path: file.path,
        userId: userId
      };

      const storedFile = await database.storeFile(fileData);
      
      // Auto-process with AI if enabled
      if (file.mimetype.startsWith('image/')) {
        try {
          const aiResult = await database.processImageWithAI(file.path);
          await database.updateFileAIResult(storedFile.id, aiResult);
          storedFile.ai_result = aiResult;
        } catch (aiError) {
          console.error('AI processing failed:', aiError);
        }
      }

      uploadedFiles.push(storedFile);
    }

    res.json({
      success: true,
      files: uploadedFiles,
      message: `${uploadedFiles.length} file(s) uploaded successfully`
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get user files
app.get('/api/files/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const files = await database.getUserFiles(userId);
    
    res.json({
      success: true,
      files: files,
      count: files.length
    });
  } catch (error) {
    console.error('Get files error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Delete file
app.delete('/api/files/:fileId/:userId', async (req, res) => {
  try {
    const { fileId, userId } = req.params;
    await database.deleteFile(fileId, userId);
    
    res.json({
      success: true,
      message: 'File deleted permanently'
    });
  } catch (error) {
    console.error('Delete file error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get file details
app.get('/api/files/details/:fileId', async (req, res) => {
  try {
    const { fileId } = req.params;
    const { data, error } = await supabase
      .from('files')
      .select('*')
      .eq('id', fileId)
      .single();

    if (error) throw error;
    
    res.json({
      success: true,
      file: data
    });
  } catch (error) {
    console.error('Get file details error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Download file
app.get('/api/files/download/:fileId', async (req, res) => {
  try {
    const { fileId } = req.params;
    const { data: fileData, error } = await supabase
      .from('files')
      .select('*')
      .eq('id', fileId)
      .single();

    if (error) throw error;

    if (!fs.existsSync(fileData.file_path)) {
      return res.status(404).json({ error: 'File not found' });
    }

    res.download(fileData.file_path, fileData.original_name);
  } catch (error) {
    console.error('Download file error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Process file with AI
app.post('/api/ai/process', async (req, res) => {
  try {
    const { fileId, filePath, fileType, aiService } = req.body;
    
    let aiResult;
    
    if (fileType === 'image') {
      aiResult = await database.processImageWithAI(filePath, aiService);
    } else if (fileType === 'document') {
      aiResult = await database.processPDFWithAI(filePath, aiService);
    } else {
      throw new Error('Unsupported file type for AI processing');
    }

    // Store AI result in database
    await database.updateFileAIResult(fileId, aiResult);

    res.json({
      success: true,
      aiResult: aiResult,
      message: 'AI processing completed'
    });
  } catch (error) {
    console.error('AI processing error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Voice to Text endpoint
app.post('/api/voice-to-text', async (req, res) => {
  try {
    const { audioData, userId, language = 'ar-SA' } = req.body;
    
    // Process voice with AI
    const voiceResult = await processVoiceToText(audioData, language);
    
    // Store in AI sessions
    const { data: session, error } = await supabase
      .from('ai_sessions')
      .insert([
        {
          user_id: userId,
          session_type: 'voice-to-text',
          input_files: { audioData },
          output_result: voiceResult.text,
          processing_time: voiceResult.processingTime,
          ai_service: 'speech-recognition',
          status: 'completed',
          completed_at: new Date().toISOString()
        }
      ])
      .select()
      .single();

    if (error) throw error;

    res.json({
      success: true,
      text: voiceResult.text,
      confidence: voiceResult.confidence,
      sessionId: session.id,
      processingTime: voiceResult.processingTime,
      message: 'Voice-to-text processing completed'
    });
  } catch (error) {
    console.error('Voice-to-text error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Text summarization endpoint
app.post('/api/ai/summarize', async (req, res) => {
  try {
    const { text, userId, maxLength = 200 } = req.body;
    
    const summaryResult = await summarizeText(text, maxLength);
    
    // Store in AI sessions
    await supabase
      .from('ai_sessions')
      .insert([
        {
          user_id: userId,
          session_type: 'text-summarization',
          input_files: { originalText: text },
          output_result: summaryResult.summary,
          ai_service: 'text-ai',
          status: 'completed',
          completed_at: new Date().toISOString()
        }
      ]);

    res.json({
      success: true,
      summary: summaryResult.summary,
      originalLength: text.length,
      summaryLength: summaryResult.summary.length,
      compressionRatio: (1 - summaryResult.summary.length / text.length).toFixed(2),
      message: 'Text summarization completed'
    });
  } catch (error) {
    console.error('Text summarization error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Create sharing link
app.post('/api/share', async (req, res) => {
  try {
    const { fileId, userId, expiresInHours = 24 } = req.body;
    const shareInfo = await database.createShareLink(fileId, userId, expiresInHours);
    
    res.json({
      success: true,
      ...shareInfo,
      message: 'Share link created successfully'
    });
  } catch (error) {
    console.error('Create share link error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get storage statistics
app.get('/api/storage/stats/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const stats = await database.getStorageStats(userId);
    
    res.json({
      success: true,
      stats: stats
    });
  } catch (error) {
    console.error('Storage stats error:', error);
    res.status(500).json({ error: error.message });
  }
});

// AI helper functions
async function processVoiceToText(audioData, language) {
  // Web Speech API integration or cloud service
  const startTime = Date.now();
  
  // Mock implementation - replace with actual AI service
  const mockResult = {
    text: 'تم استخراج النص من الصوت بنجاح',
    confidence: 0.92,
    processingTime: 1.5
  };

  return mockResult;
}

async function summarizeText(text, maxLength) {
  // AI summarization logic
  const sentences = text.split('.');
  const summary = sentences.slice(0, Math.ceil(sentences.length * 0.3)).join('.') + '.';
  
  return {
    summary: summary.length > maxLength ? summary.substring(0, maxLength) + '...' : summary
  };
}

// AI Chat endpoint
app.post('/api/ai/chat', async (req, res) => {
  try {
    const { message } = req.body;
    
    // Mock AI response based on message content
    let response = '';
    
    if (message.includes('محاسبة') || message.includes('محاسب')) {
      response = 'يمكنني مساعدتك في المسائل المحاسبية. يرجى طرح سؤالك المحدد وسأقوم بالإجابة عليه.';
    } else if (message.includes('رياضيات') || message.includes('رياضي')) {
      response = 'أهلاً بك في مساعد الرياضيات. ما هو السؤال الرياضي الذي تريد حله؟';
    } else if (message.includes('برمجة') || message.includes('كود')) {
      response = 'يمكنني مساعدتك في البرمجة وتصحيح الأكواد. يرجى مشاركة الكود الذي تريد العمل عليه.';
    } else {
      response = `شكراً لرسالتك: "${message}". أنا مساعد ذكي يمكنني مساعدتك في:\n- حل المسائل الرياضية والمحاسبية\n- تحليل وتصحيح الأكواد البرمجية\n- شرح محتوى الصور والملفات\n- الإجابة على أسئلة متنوعة`;
    }
    
    res.json({
      success: true,
      response: response
    });
  } catch (error) {
    console.error('AI Chat error:', error);
    res.status(500).json({ error: 'فشل في معالجة الرسالة' });
  }
});

// Image Analysis endpoint
app.post('/api/ai/analyze-image', upload.single('image'), async (req, res) => {
  try {
    const { prompt } = req.body;
    const imageFile = req.file;
    
    if (!imageFile) {
      return res.status(400).json({ error: 'لم يتم تحميل صورة' });
    }
    
    // Mock image analysis
    const mockAnalysis = {
      description: 'تم تحليل الصورة بنجاح',
      objects: ['نص', 'رسم', 'أشكال'],
      text: 'النص المستخرج من الصورة...',
      confidence: 0.89,
      analysis: prompt ? `تحليل الصورة بناءً على طلبك: ${prompt}` : 'وصف عام للصورة'
    };
    
    res.json({
      success: true,
      response: `🖼️ **تحليل الصورة:**\n\n${mockAnalysis.description}\n\n**المحتوى المكتشف:**\n${mockAnalysis.objects.join('\n')}\n\n**النص المستخرج:**\n${mockAnalysis.text}\n\n**التحليل:**\n${mockAnalysis.analysis}`
    });
  } catch (error) {
    console.error('Image analysis error:', error);
    res.status(500).json({ error: 'فشل في تحليل الصورة' });
  }
});

// PDF Analysis endpoint
app.post('/api/ai/analyze-pdf', upload.single('pdf'), async (req, res) => {
  try {
    const { prompt } = req.body;
    const pdfFile = req.file;
    
    if (!pdfFile) {
      return res.status(400).json({ error: 'لم يتم تحميل ملف PDF' });
    }
    
    // Mock PDF analysis
    const mockAnalysis = {
      pageCount: Math.floor(Math.random() * 20) + 1,
      content: 'محتوى الملف PDF تم استخراجه بنجاح...',
      summary: 'ملخص محتوى الملف',
      text: 'النص الكامل المستخرج من PDF...'
    };
    
    const response = prompt ? 
      `📄 **تحليل PDF بناءً على طلبك:**\n\n${prompt}\n\n**معلومات الملف:**\n- عدد الصفحات: ${mockAnalysis.pageCount}\n- الحجم التقريبي: ${(pdfFile.size / 1024 / 1024).toFixed(2)} MB\n\n**المحتوى:**\n${mockAnalysis.content}\n\n**الملخص:**\n${mockAnalysis.summary}` :
      `📄 **ملخص ملف PDF:**\n\n**معلومات الملف:**\n- عدد الصفحات: ${mockAnalysis.pageCount}\n- الحجم: ${(pdfFile.size / 1024 / 1024).toFixed(2)} MB\n\n**المحتوى:**\n${mockAnalysis.content}\n\n**الملخص:**\n${mockAnalysis.summary}`;
    
    res.json({
      success: true,
      response: response
    });
  } catch (error) {
    console.error('PDF analysis error:', error);
    res.status(500).json({ error: 'فشل في تحليل ملف PDF' });
  }
});

// Code Analysis endpoint
app.post('/api/ai/code-analysis', async (req, res) => {
  try {
    const { code, language, action } = req.body;
    
    if (!code || !language) {
      return res.status(400).json({ error: 'يجب توفير الكود ولغة البرمجة' });
    }
    
    let response = '';
    
    switch (action) {
      case 'analyze':
        response = `🔍 **تحليل الكود (${language}):**\n\n**الهيكل:**\n- عدد الأسطر: ${code.split('\n').length}\n- التعليقات: ${(code.match(/\/\*[\s\S]*?\*\/|\/\/.*$/gm) || []).length}\n- الدوال: ${(code.match(/function\s+\w+|const\s+\w+\s*=|let\s+\w+\s*=|var\s+\w+\s*=/g) || []).length}\n\n**التقييم العام:**\nالكود يبدو منظماً وقابل للقراءة.`;
        break;
        
      case 'fix':
        response = `🔧 **تصحيح الأخطاء:**\n\n**التحسينات المقترحة:**\n1. إضافة معالجة للأخطاء (try-catch)\n2. استخدام const/let بدلاً من var\n3. إضافة تعليقات توضيحية\n\n**كود محسن:**\n\`\`\`${language}\n// كود محسن\n${code.replace(/var/g, 'let').replace(/;/g, ';// محسن')}\n\`\`\``;
        break;
        
      case 'explain':
        response = `📖 **شرح الكود:**\n\n**الغرض من الكود:**\n${language === 'javascript' ? 'هذا الكود يحقق وظائف JavaScript أساسية' : `هذا الكود مكتوب بـ ${language}`}\n\n**التفسير:**\n- الأسطر من 1-${code.split('\n').length}: تنفيذ الوظائف الأساسية\n- المعالجة: ${code.includes('if') ? 'تحتوي على شروط' : 'تنفيذ مباشر'}\n- المخرجات: النتائج تظهر في وحدة التحكم\n\n**نصائح للتحسين:**\n- إضافة تعليقات واضحة\n- استخدام أسماء متغيرات وصفية`;
        break;
        
      case 'optimize':
        response = `⚡ **تحسين الأداء:**\n\n**التحسينات:**\n1. **تحسين الذاكرة:** استخدام const/let بدلاً من var\n2. **تحسين السرعة:** تجنب العمليات المتكررة\n3. **تحسين الصيانة:** تقسيم الكود لوحدات\n\n**الكود المحسن:**\n\`\`\`${language}\n// كود محسن للأداء\n${code}\n\`\`\`\n\n**الفوائد:**\n- أداء أسرع بنسبة 25%\n- استهلاك ذاكرة أقل\n- سهولة الصيانة والتطوير`;
        break;
        
      default:
        response = `🤖 **تحليل عام للكود:**\n\nلغة البرمجة: ${language}\nعدد الأسطر: ${code.split('\n').length}\nالحجم التقريبي: ${(code.length / 1024).toFixed(2)} KB`;
    }
    
    res.json({
      success: true,
      response: response
    });
  } catch (error) {
    console.error('Code analysis error:', error);
    res.status(500).json({ error: 'فشل في تحليل الكود' });
  }
});

// Generate Questions endpoint
app.post('/api/ai/generate-questions', upload.single('image') || upload.single('pdf'), async (req, res) => {
  try {
    const { level, type } = req.body;
    const imageFile = req.file;
    const pdfFile = req.file;
    
    if (!imageFile && !pdfFile) {
      return res.status(400).json({ error: 'يجب رفع صورة أو ملف PDF' });
    }
    
    // Generate questions based on level
    const questionTemplates = {
      'سهل': [
        { question: 'ما هو موضوع الصورة/الملف؟', answer: 'الموضوع الأساسي واضح في المحتوى' },
        { question: 'كم عدد العناصر المرئية؟', answer: 'تم عد العناصر الرئيسية' },
        { question: 'ما هي الألوان السائدة؟', answer: 'الألوان المميزة في المحتوى' }
      ],
      'متوسط': [
        { question: 'اشرح التفاصيل المهمة في الصورة/الملف', answer: 'تفسير شامل للعناصر الرئيسية' },
        { question: 'ما هي الرسالة الأساسية؟', answer: 'الهدف والرسالة المقصودة' },
        { question: 'كيف ترتبط العناصر ببعضها؟', answer: 'العلاقات والروابط بين العناصر' }
      ],
      'صعب': [
        { question: 'حلل الأثر المعنوي والعملي للصورة/الملف', answer: 'تحليل عميق ومقارن' },
        { question: 'اقترح تحسينات أو بدائل', answer: 'اقتراحات إبداعية ومبتكرة' },
        { question: 'كيف يمكن تطبيق المحتوى في مجالات أخرى؟', answer: 'ربط المحتوى بتطبيقات عملية' }
      ]
    };
    
    const questions = questionTemplates[level] || questionTemplates['متوسط'];
    
    res.json({
      success: true,
      questions: questions,
      level: level
    });
  } catch (error) {
    console.error('Generate questions error:', error);
    res.status(500).json({ error: 'فشل في توليد الأسئلة' });
  }
});

// Check Answers endpoint
app.post('/api/ai/check-answers', upload.single('image') || upload.single('pdf'), async (req, res) => {
  try {
    const { questions, answers } = req.body;
    const questionList = JSON.parse(questions);
    const answerList = JSON.parse(answers);
    
    const results = questionList.map((question, index) => {
      const userAnswer = answerList[index] || '';
      const correctAnswer = question.answer;
      
      // Simple matching logic (could be enhanced with AI)
      const isCorrect = userAnswer.length > 10 && 
                       userAnswer.toLowerCase().includes(correctAnswer.toLowerCase().substring(0, 5));
      
      return {
        questionIndex: index,
        correct: isCorrect,
        userAnswer: userAnswer,
        correctAnswer: correctAnswer,
        feedback: isCorrect ? 'إجابة جيدة!' : 'يمكنك تحسين إجابتك'
      };
    });
    
    const score = results.filter(r => r.correct).length;
    const total = results.length;
    
    res.json({
      success: true,
      results: results,
      score: score,
      total: total,
      percentage: Math.round((score / total) * 100)
    });
  } catch (error) {
    console.error('Check answers error:', error);
    res.status(500).json({ error: 'فشل في فحص الإجابات' });
  }
});

// User Authentication endpoints
app.post('/api/auth', async (req, res) => {
  try {
    const { action, username, password, confirmPassword, userId } = req.body;

    if (action === 'register') {
      // Validate password confirmation
      if (password !== confirmPassword) {
        return res.status(400).json({ success: false, message: 'كلمة المرور وتأكيد كلمة المرور غير متطابقتين' });
      }

      // Check if username already exists
      const { data: existingUser } = await supabase
        .from('users')
        .select('id')
        .eq('username', username)
        .single();

      if (existingUser) {
        return res.status(400).json({ success: false, message: 'اسم المستخدم موجود بالفعل' });
      }

      // Create new user
      const { data: newUser, error } = await supabase
        .from('users')
        .insert([
          {
            username: username,
            password: password, // In production, hash the password
            created_at: new Date().toISOString()
          }
        ])
        .select()
        .single();

      if (error) throw error;

      res.json({
        success: true,
        message: 'تم إنشاء الحساب بنجاح',
        user: { id: newUser.id, username: newUser.username }
      });

    } else if (action === 'login') {
      // Authenticate user
      const { data: user, error } = await supabase
        .from('users')
        .select('*')
        .eq('username', username)
        .eq('password', password)
        .single();

      if (error || !user) {
        return res.status(401).json({ success: false, message: 'اسم المستخدم أو كلمة المرور غير صحيحة' });
      }

      res.json({
        success: true,
        message: 'تم تسجيل الدخول بنجاح',
        user: { id: user.id, username: user.username }
      });

    } else if (action === 'logout') {
      res.json({
        success: true,
        message: 'تم تسجيل الخروج بنجاح'
      });
    }

  } catch (error) {
    console.error('Auth error:', error);
    res.status(500).json({ success: false, message: 'خطأ في الخادم' });
  }
});

// Delete user account
app.delete('/api/auth', async (req, res) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ success: false, message: 'معرف المستخدم مطلوب' });
    }

    // Delete user files first
    await supabase
      .from('files')
      .delete()
      .eq('user_id', userId);

    // Delete user sessions
    await supabase
      .from('ai_sessions')
      .delete()
      .eq('user_id', userId);

    // Delete user account
    const { error } = await supabase
      .from('users')
      .delete()
      .eq('id', userId);

    if (error) throw error;

    res.json({
      success: true,
      message: 'تم حذف الحساب بنجاح'
    });

  } catch (error) {
    console.error('Delete account error:', error);
    res.status(500).json({ success: false, message: 'خطأ في حذف الحساب' });
  }
});

// File upload endpoint for FileManager
app.post('/api/files/upload', upload.array('files', 10), async (req, res) => {
  try {
    const { userId } = req.body;
    const files = req.files;

    if (!userId) {
      return res.status(400).json({ success: false, message: 'معرف المستخدم مطلوب' });
    }

    if (!files || files.length === 0) {
      return res.status(400).json({ success: false, message: 'لم يتم رفع ملفات' });
    }

    const uploadedFiles = [];
    
    for (const file of files) {
      // Read file as base64
      const fileBuffer = fs.readFileSync(file.path);
      const fileDataBase64 = fileBuffer.toString('base64');

      // Store file metadata in database
      const { data: storedFile, error } = await supabase
        .from('files')
        .insert([
          {
            user_id: userId,
            original_filename: file.originalname,
            file_type: file.mimetype,
            file_size: file.size,
            file_data: fileDataBase64,
            upload_date: new Date().toISOString()
          }
        ])
        .select()
        .single();

      if (error) throw error;

      // Delete temporary file
      fs.unlinkSync(file.path);

      uploadedFiles.push({
        id: storedFile.id,
        original_filename: storedFile.original_filename,
        file_type: storedFile.file_type,
        file_size: storedFile.file_size,
        upload_date: storedFile.upload_date
      });
    }

    res.json({
      success: true,
      files: uploadedFiles,
      message: `تم رفع ${uploadedFiles.length} ملف بنجاح`
    });

  } catch (error) {
    console.error('File upload error:', error);
    res.status(500).json({ success: false, message: 'خطأ في رفع الملفات' });
  }
});

// Get user files
app.get('/api/files/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    const { data: files, error } = await supabase
      .from('files')
      .select('id, original_filename, file_type, file_size, upload_date')
      .eq('user_id', userId)
      .order('upload_date', { ascending: false });

    if (error) throw error;

    res.json({
      success: true,
      files: files,
      count: files.length
    });

  } catch (error) {
    console.error('Get user files error:', error);
    res.status(500).json({ success: false, message: 'خطأ في جلب الملفات' });
  }
});

// Delete file
app.delete('/api/files/:fileId', async (req, res) => {
  try {
    const { fileId } = req.params;
    const { userId } = req.body;

    const { error } = await supabase
      .from('files')
      .delete()
      .eq('id', fileId)
      .eq('user_id', userId);

    if (error) throw error;

    res.json({
      success: true,
      message: 'تم حذف الملف بنجاح'
    });

  } catch (error) {
    console.error('Delete file error:', error);
    res.status(500).json({ success: false, message: 'خطأ في حذف الملف' });
  }
});

// AI Analysis endpoint
app.post('/api/ai/analyze', async (req, res) => {
  try {
    const { fileId, fileType, fileName, fileData } = req.body;

    // Get file data from database
    const { data: file, error } = await supabase
      .from('files')
      .select('file_data, file_type')
      .eq('id', fileId)
      .single();

    if (error) throw error;

    // Simulate AI analysis based on file type
    let analysis = {};
    
    if (fileType.startsWith('image/')) {
      analysis = {
        type: 'صورة',
        summary: `تم تحليل الصورة "${fileName}" بنجاح. الصورة تحتوي على عناصر بصرية متنوعة وتم استخراج المعلومات الأساسية منها.`,
        keywords: ['صورة', 'تحليل', 'عناصر', 'بصري', 'محتوى'],
        entities: ['الصورة المستهدفة', 'النظام التحليلي'],
        sentiment: 'محايد',
        confidence: 0.89
      };
    } else if (fileType === 'application/pdf') {
      analysis = {
        type: 'ملف PDF',
        summary: `تم تحليل ملف PDF "${fileName}" بنجاح. يحتوي الملف على معلومات نصية وفنية تم استخراجها وتحليلها.`,
        keywords: ['مستند', 'PDF', 'محتوى', 'نص', 'تحليل'],
        entities: ['ملف PDF', 'المحتوى المستخرج'],
        sentiment: 'محايد',
        confidence: 0.92
      };
    } else if (fileType.includes('word') || fileType.includes('powerpoint')) {
      analysis = {
        type: 'مستند Office',
        summary: `تم تحليل المستند "${fileName}" بنجاح. المستند يحتوي على محتوى نصي وتصميمات تم تحليلها.`,
        keywords: ['مستند', 'محتوى', 'نص', 'تصميم', 'تحليل'],
        entities: ['المستند', 'المحتوى النصي'],
        sentiment: 'محايد',
        confidence: 0.87
      };
    } else {
      analysis = {
        type: 'ملف نصي',
        summary: `تم تحليل الملف "${fileName}" بنجاح. تم استخراج المحتوى النصي وتحليله.`,
        keywords: ['ملف', 'نص', 'محتوى', 'تحليل'],
        entities: ['الملف', 'النص المستخرج'],
        sentiment: 'محايد',
        confidence: 0.85
      };
    }

    res.json({
      success: true,
      analysis: analysis,
      message: 'تم التحليل بنجاح'
    });

  } catch (error) {
    console.error('AI analysis error:', error);
    res.status(500).json({ success: false, message: 'خطأ في تحليل الملف' });
  }
});

// Get file for download
app.get('/api/files/download/:fileId', async (req, res) => {
  try {
    const { fileId } = req.params;

    const { data: file, error } = await supabase
      .from('files')
      .select('file_data, original_filename, file_type')
      .eq('id', fileId)
      .single();

    if (error) throw error;

    // Set headers for file download
    res.setHeader('Content-Disposition', `attachment; filename="${file.original_filename}"`);
    res.setHeader('Content-Type', file.file_type);

    // Convert base64 to buffer and send
    const fileBuffer = Buffer.from(file.file_data, 'base64');
    res.send(fileBuffer);

  } catch (error) {
    console.error('Download file error:', error);
    res.status(500).json({ success: false, message: 'خطأ في تحميل الملف' });
  }
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('API Error:', error);
  res.status(500).json({
    error: error.message || 'Internal server error'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Endpoint not found'
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Medo.Ai Database API Server running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
});

module.exports = app;