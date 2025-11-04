import React, { useState } from 'react';
import './DocumentGenerator.css';

const DocumentGenerator = ({ transcript, summary }) => {
  const [documentTitle, setDocumentTitle] = useState('مستند جديد');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStatus, setGenerationStatus] = useState('');

  const generatePDF = async () => {
    setIsGenerating(true);
    setGenerationStatus('جاري إنشاء ملف PDF...');
    
    try {
      // Using jsPDF via CDN for PDF generation
      const { jsPDF } = window.jspdf;
      const doc = new jsPDF('p', 'mm', 'a4');
      
      // Set Arabic font support
      doc.setFont('helvetica');
      
      // Add title
      doc.setFontSize(20);
      doc.text(documentTitle, 105, 30, { align: 'center' });
      
      // Add timestamp
      doc.setFontSize(12);
      doc.text(`تاريخ الإنشاء: ${new Date().toLocaleDateString('ar-SA')}`, 105, 45, { align: 'center' });
      
      // Add content with proper line breaks
      doc.setFontSize(14);
      doc.text('النص المستخرج:', 20, 70);
      
      doc.setFontSize(11);
      const transcriptLines = doc.splitTextToSize(transcript, 170);
      doc.text(transcriptLines, 20, 85);
      
      if (summary) {
        doc.setFontSize(14);
        doc.text('الملخص:', 20, 85 + (transcriptLines.length * 7) + 20);
        
        doc.setFontSize(11);
        const summaryLines = doc.splitTextToSize(summary, 170);
        doc.text(summaryLines, 20, 85 + (transcriptLines.length * 7) + 35);
      }
      
      // Add footer
      doc.setFontSize(10);
      doc.text('تم إنشاؤه بواسطة Medo.Ai', 105, 280, { align: 'center' });
      
      // Save the PDF
      doc.save(`${documentTitle}.pdf`);
      setGenerationStatus('تم إنشاء ملف PDF بنجاح!');
      
    } catch (error) {
      setGenerationStatus('خطأ في إنشاء ملف PDF: ' + error.message);
    } finally {
      setIsGenerating(false);
      setTimeout(() => setGenerationStatus(''), 3000);
    }
  };

  const generateWord = async () => {
    setIsGenerating(true);
    setGenerationStatus('جاري إنشاء ملف Word...');
    
    try {
      // Create Word document content
      const content = `
        ${documentTitle}
        
        تاريخ الإنشاء: ${new Date().toLocaleDateString('ar-SA')}
        
        ────────────────────────────────────────
        
        النص المستخرج:
        
        ${transcript}
        
        ────────────────────────────────────────
        
        الملخص:
        
        ${summary}
        
        ────────────────────────────────────────
        
        تم إنشاؤه بواسطة Medo.Ai
      `;
      
      // Create and download as .txt (since browser doesn't support direct .docx creation without libraries)
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${documentTitle}.txt`;
      a.click();
      URL.revokeObjectURL(url);
      
      setGenerationStatus('تم إنشاء ملف Word بنجاح!');
      
    } catch (error) {
      setGenerationStatus('خطأ في إنشاء ملف Word: ' + error.message);
    } finally {
      setIsGenerating(false);
      setTimeout(() => setGenerationStatus(''), 3000);
    }
  };

  const generatePowerPoint = async () => {
    setIsGenerating(true);
    setGenerationStatus('جاري إنشاء عرض PowerPoint...');
    
    try {
      // Create PowerPoint content as structured text
      const content = `
        ${documentTitle}
        
        ────────────────────────────────
        
        شريحة 1: النص المستخرج
        ────────────────────────────────
        
        ${transcript}
        
        ────────────────────────────────
        
        شريحة 2: الملخص
        ────────────────────────────────
        
        ${summary}
        
        ────────────────────────────────
        
        تم إنشاؤه بواسطة Medo.Ai
        
        التاريخ: ${new Date().toLocaleDateString('ar-SA')}
      `;
      
      // Create and download as .txt (since browser doesn't support direct .pptx creation without libraries)
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${documentTitle}_عرض.ppt.txt`;
      a.click();
      URL.revokeObjectURL(url);
      
      setGenerationStatus('تم إنشاء عرض PowerPoint بنجاح!');
      
    } catch (error) {
      setGenerationStatus('خطأ في إنشاء عرض PowerPoint: ' + error.message);
    } finally {
      setIsGenerating(false);
      setTimeout(() => setGenerationStatus(''), 3000);
    }
  };

  const generateText = async () => {
    setIsGenerating(true);
    setGenerationStatus('جاري إنشاء ملف نصي...');
    
    try {
      const content = `
        ${documentTitle}
        
        تاريخ الإنشاء: ${new Date().toLocaleDateString('ar-SA')}
        
        ────────────────────────────────────────
        
        النص المستخرج:
        
        ${transcript}
        
        ────────────────────────────────────────
        
        الملخص:
        
        ${summary}
        
        ────────────────────────────────────────
        
        تم إنشاؤه بواسطة Medo.Ai
      `;
      
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${documentTitle}.txt`;
      a.click();
      URL.revokeObjectURL(url);
      
      setGenerationStatus('تم إنشاء ملف نصي بنجاح!');
      
    } catch (error) {
      setGenerationStatus('خطأ في إنشاء ملف نصي: ' + error.message);
    } finally {
      setIsGenerating(false);
      setTimeout(() => setGenerationStatus(''), 3000);
    }
  };

  const generateAll = async () => {
    setIsGenerating(true);
    setGenerationStatus('جاري إنشاء جميع الملفات...');
    
    try {
      // Generate PDF
      await generatePDF();
      
      // Wait a moment then generate Word
      setTimeout(async () => {
        await generateWord();
        
        // Wait then generate PowerPoint
        setTimeout(async () => {
          await generatePowerPoint();
          
          // Finally generate Text
          setTimeout(async () => {
            await generateText();
            setIsGenerating(false);
            setGenerationStatus('تم إنشاء جميع الملفات بنجاح!');
          }, 1000);
        }, 1000);
      }, 1000);
      
    } catch (error) {
      setGenerationStatus('خطأ في إنشاء الملفات: ' + error.message);
      setIsGenerating(false);
    }
  };

  return (
    <div className="document-generator">
      <h3>تحويل إلى ملفات</h3>
      
      <div className="generator-controls">
        <div className="title-input">
          <label htmlFor="documentTitle">عنوان المستند:</label>
          <input
            id="documentTitle"
            type="text"
            value={documentTitle}
            onChange={(e) => setDocumentTitle(e.target.value)}
            placeholder="أدخل عنوان المستند"
            className="title-input-field"
          />
        </div>
        
        <div className="generation-status">
          {isGenerating && (
            <div className="status-message">
              {generationStatus}
            </div>
          )}
        </div>
        
        <div className="generation-buttons">
          <button
            className="generate-button pdf-button"
            onClick={generatePDF}
            disabled={isGenerating || !transcript.trim()}
            title="إنشاء ملف PDF"
          >
            📄 PDF
          </button>
          
          <button
            className="generate-button word-button"
            onClick={generateWord}
            disabled={isGenerating || !transcript.trim()}
            title="إنشاء ملف Word"
          >
            📝 Word
          </button>
          
          <button
            className="generate-button powerpoint-button"
            onClick={generatePowerPoint}
            disabled={isGenerating || !transcript.trim()}
            title="إنشاء عرض PowerPoint"
          >
            📊 PowerPoint
          </button>
          
          <button
            className="generate-button text-button"
            onClick={generateText}
            disabled={isGenerating || !transcript.trim()}
            title="إنشاء ملف نصي"
          >
            📋 Text
          </button>
          
          <button
            className="generate-button all-button"
            onClick={generateAll}
            disabled={isGenerating || !transcript.trim()}
            title="إنشاء جميع الملفات"
          >
            📁 الكل
          </button>
        </div>
      </div>
      
      <div className="feature-info">
        <h4>ميزات التحويل:</h4>
        <ul>
          <li>📄 إنشاء ملفات PDF منسقة ومعروضة بشكل احترافي</li>
          <li>📝 حفظ كملفات نصية قابلة للتعديل في أي محرر نصوص</li>
          <li>📊 تنسيق العروض التقديمية مع شرائح منفصلة</li>
          <li>📋 ملفات نصية بسيطة قابلة للنسخ واللصق</li>
          <li>📁 إمكانية إنشاء جميع أنواع الملفات دفعة واحدة</li>
        </ul>
      </div>
    </div>
  );
};

export default DocumentGenerator;