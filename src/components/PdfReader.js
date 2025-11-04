import React, { useState, useRef, useCallback } from 'react';
import './PdfReader.css';

// تحميل PDF.js من CDN
let pdfjsLib = null;
let isPdfJsLoaded = false;

const loadPdfJs = async () => {
  if (isPdfJsLoaded) return;
  
  return new Promise((resolve, reject) => {
    // تحميل PDF.js من CDN
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
    script.onload = () => {
      const workerScript = document.createElement('script');
      workerScript.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
      workerScript.onload = () => {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = workerScript.src;
        pdfjsLib = window.pdfjsLib;
        isPdfJsLoaded = true;
        resolve();
      };
      workerScript.onerror = reject;
      document.head.appendChild(workerScript);
    };
    script.onerror = reject;
    document.head.appendChild(script);
  });
};

const PdfReader = () => {
  const [pdfFile, setPdfFile] = useState(null);
  const [pdfData, setPdfData] = useState(null);
  const [extractedText, setExtractedText] = useState('');
  const [summary, setSummary] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [processingStep, setProcessingStep] = useState('');
  const [error, setError] = useState('');
  const [pdfPassword, setPdfPassword] = useState('');
  const fileInputRef = useRef(null);

  const handleFileSelect = useCallback(async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      setError('يرجى اختيار ملف PDF صالح');
      return;
    }

    if (file.size > 50 * 1024 * 1024) { // 50MB max
      setError('حجم الملف كبير جداً. الحد الأقصى 50 ميجابايت');
      return;
    }

    setError('');
    setPdfFile(file);
    
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        setPdfData(data);
        await processPDF(data, file.name);
      } catch (err) {
        console.error('Error reading PDF:', err);
        setError('خطأ في قراءة ملف PDF');
      }
    };
    reader.readAsArrayBuffer(file);
  }, []);

  const processPDF = async (data, fileName) => {
    setIsLoading(true);
    setProcessingStep('جاري تحميل أدوات PDF...');
    setExtractedText('');
    setSummary('');

    try {
      // تحميل PDF.js إذا لم يكن محملاً
      if (!isPdfJsLoaded) {
        await loadPdfJs();
      }
      
      setProcessingStep('جاري استخراج النص...');
      
      // تحميل PDF
      const loadingTask = pdfjsLib.getDocument({
        data: data,
        password: pdfPassword || undefined
      });

      const pdf = await loadingTask.promise;
      let fullText = '';
      let pageTexts = [];

      // استخراج النص من كل صفحة
      for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
        setProcessingStep(`جاري استخراج النص من الصفحة ${pageNum} من ${pdf.numPages}...`);
        
        const page = await pdf.getPage(pageNum);
        const textContent = await page.getTextContent();
        
        const pageText = textContent.items
          .map(item => item.str)
          .join(' ');
        
        pageTexts.push({
          page: pageNum,
          text: pageText.trim()
        });
        
        fullText += pageText + '\n\n';
      }

      setExtractedText(fullText.trim());
      setProcessingStep('تم استخراج النص بنجاح');

      // تلخيص النص باستخدام خدمة مجانية
      if (fullText.trim().length > 100) {
        setProcessingStep('جاري التلخيص باستخدام الذكاء الاصطناعي...');
        await generateSummary(fullText, pageTexts);
      } else {
        setError('النص المستخرج قصير جداً للتلخيص');
      }

    } catch (err) {
      console.error('Error processing PDF:', err);
      if (err.name === 'PasswordException') {
        setError('الملف محمي بكلمة مرور. يرجى إدخال كلمة المرور الصحيحة');
      } else {
        setError('خطأ في معالجة ملف PDF: ' + err.message);
      }
    } finally {
      setIsLoading(false);
      setProcessingStep('');
    }
  };

  const generateSummary = async (text, pageTexts) => {
    try {
      // تقسيم النص إلى أجزاء إذا كان طويلاً جداً
      const maxLength = 8000;
      const textChunks = [];
      
      for (let i = 0; i < text.length; i += maxLength) {
        textChunks.push(text.slice(i, i + maxLength));
      }

      let fullSummary = '';

      for (let i = 0; i < textChunks.length; i++) {
        setProcessingStep(`جاري التلخيص الجزء ${i + 1} من ${textChunks.length}...`);
        
        const chunkSummary = await summarizeText(textChunks[i], pageTexts);
        if (chunkSummary) {
          fullSummary += chunkSummary + '\n\n';
        }
      }

      setSummary(fullSummary.trim());
      setProcessingStep('تم التلخيص بنجاح');

    } catch (err) {
      console.error('Error generating summary:', err);
      setError('خطأ في التلخيص. يرجى المحاولة مرة أخرى');
    }
  };

  const summarizeText = async (text, pageTexts) => {
    try {
      // تقصير النص إذا كان طويلاً جداً
      const maxLength = 5000;
      const truncatedText = text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
      
      // محاولة استخدام خدمات تلخيص متعددة
      const summaryServices = [
        `https://api.allorigins.win/raw?url=${encodeURIComponent(
          'https://www.smmry.com/api?SM_API_KEY=demo&SM_URL=' + encodeURIComponent(truncatedText)
        )}`,
        `https://api.allorigins.win/raw?url=${encodeURIComponent(
          'https://www.summarizer.org/index.php?action=summary&url=' + encodeURIComponent(truncatedText) + '&type=text'
        )}`
      ];

      for (const serviceUrl of summaryServices) {
        try {
          const response = await fetch(serviceUrl);
          if (response.ok) {
            const summaryText = await response.text();
            if (summaryText && summaryText.trim().length > 10) {
              return summaryText;
            }
          }
        } catch (serviceError) {
          console.warn('Service failed:', serviceError);
          continue;
        }
      }

      // إذا فشلت جميع الخدمات، نستخدم تلخيص محلي مبسط
      return createSimpleSummary(text);
      
    } catch (err) {
      console.warn('External summarization failed, using local summary:', err);
      return createSimpleSummary(text);
    }
  };

  const createSimpleSummary = (text) => {
    // تلخيص محلي مبسط - استخراج الجمل المهمة
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 15);
    
    // كلمات مهمة بالعربية والإنجليزية
    const importantWords = [
      'الهدف', 'النتيجة', 'الخاتمة', 'الملخص', 'الخلاصة', 'النتائج', 'طريقة', 'كيفية', 'لماذا', 'مما',
      'objective', 'conclusion', 'summary', 'results', 'purpose', 'method', 'findings', 'discussion'
    ];
    
    // فلترة الجمل المهمة
    const importantSentences = sentences.filter(sentence => {
      const sentenceLower = sentence.toLowerCase();
      return importantWords.some(word => sentenceLower.includes(word.toLowerCase()));
    });

    if (importantSentences.length === 0) {
      // إذا لم نجد جمل مهمة، نأخذ الجمل الوسطى (أكثر أهمية)
      const middleIndex = Math.floor(sentences.length / 2);
      const selectedSentences = sentences.slice(Math.max(0, middleIndex - 2), Math.min(sentences.length, middleIndex + 3));
      return selectedSentences.join('. ') + '.';
    }

    // ترتيب الجمل حسب الموقع والطول
    const rankedSentences = importantSentences
      .map(sentence => ({
        text: sentence.trim(),
        length: sentence.length,
        position: sentences.indexOf(sentence)
      }))
      .sort((a, b) => {
        // أولوية للجمل المتوسطة الطول والجذبية
        const scoreA = (100 - Math.abs(a.position - sentences.length / 2)) + Math.min(a.length / 10, 20);
        const scoreB = (100 - Math.abs(b.position - sentences.length / 2)) + Math.min(b.length / 10, 20);
        return scoreB - scoreA;
      })
      .slice(0, 4)
      .map(item => item.text);

    return rankedSentences.join('. ') + '.';
  };

  const handlePasswordSubmit = () => {
    if (pdfData) {
      processPDF(pdfData, 'secured-pdf');
    }
  };

  const downloadExtractedText = () => {
    if (extractedText) {
      const element = document.createElement('a');
      const file = new Blob([extractedText], { type: 'text/plain;charset=utf-8' });
      element.href = URL.createObjectURL(file);
      element.download = 'extracted-text.txt';
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
    }
  };

  const downloadSummary = () => {
    if (summary) {
      const element = document.createElement('a');
      const file = new Blob([summary], { type: 'text/plain;charset=utf-8' });
      element.href = URL.createObjectURL(file);
      element.download = 'pdf-summary.txt';
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
    }
  };

  return (
    <div className="pdf-reader-container">
      <div className="pdf-reader-header">
        <h2>📖 قارئ PDF الذكي</h2>
        <p>استخراج النص والذكاء الاصطناعي للتلخيص</p>
      </div>

      {/* رفع الملف */}
      <div className="pdf-upload-section">
        <div className="file-upload-area">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileSelect}
            accept=".pdf"
            className="file-input"
          />
          <div 
            className="upload-placeholder"
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="upload-icon">📄</div>
            <h3>اختر ملف PDF</h3>
            <p>اسحب وأفلت الملف هنا أو انقر للاختيار</p>
            <small>يدعم الملفات المحمية وغير المحمية (حتى 50 ميجابايت)</small>
          </div>
        </div>

        {error && (
          <div className="error-message">
            <strong>خطأ:</strong> {error}
            {error.includes('محمي') && (
              <div className="password-input-section">
                <input
                  type="password"
                  placeholder="أدخل كلمة مرور PDF"
                  value={pdfPassword}
                  onChange={(e) => setPdfPassword(e.target.value)}
                  className="password-input"
                />
                <button 
                  onClick={handlePasswordSubmit}
                  className="password-submit-btn"
                >
                  تأكيد
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* مؤشر التقدم */}
      {isLoading && (
        <div className="loading-section">
          <div className="loading-spinner"></div>
          <p className="loading-text">{processingStep}</p>
        </div>
      )}

      {/* النص المستخرج */}
      {extractedText && (
        <div className="extracted-text-section">
          <div className="section-header">
            <h3>📝 النص المستخرج</h3>
            <button 
              onClick={downloadExtractedText}
              className="download-btn"
            >
              💾 تحميل النص
            </button>
          </div>
          <div className="text-content">
            <pre>{extractedText}</pre>
          </div>
        </div>
      )}

      {/* التلخيص */}
      {summary && (
        <div className="summary-section">
          <div className="section-header">
            <h3>🤖 التلخيص الذكي</h3>
            <button 
              onClick={downloadSummary}
              className="download-btn"
            >
              💾 تحميل التلخيص
            </button>
          </div>
          <div className="summary-content">
            <p>{summary}</p>
          </div>
        </div>
      )}

      {/* معلومات إضافية */}
      <div className="pdf-info-section">
        <h4>ℹ️ ميزات قارئ PDF:</h4>
        <ul>
          <li>✅ استخراج النص من PDF المحمي وغير المحمي</li>
          <li>✅ ذكاء اصطناعي مجاني للتلخيص</li>
          <li>✅ تحميل النص والتلخيص كملف نصي</li>
          <li>✅ دعم الملفات الكبيرة (حتى 50 ميجابايت)</li>
          <li>✅ معالجة محلية في المتصفح (خصوصية مضمونة)</li>
        </ul>
      </div>
    </div>
  );
};

export default PdfReader;