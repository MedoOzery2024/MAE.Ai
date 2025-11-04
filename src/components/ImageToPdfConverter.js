import React, { useState, useRef } from 'react';
import './ImageToPdfConverter.css';

const ImageToPdfConverter = () => {
  const [images, setImages] = useState([]);
  const [pdfName, setPdfName] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const fileInputRef = useRef(null);
  const dropZoneRef = useRef(null);

  const handleImageUpload = (files) => {
    setError('');
    const validImages = Array.from(files).filter(file => 
      file.type.startsWith('image/')
    );
    
    if (validImages.length === 0) {
      setError('يرجى اختيار ملفات صور صحيحة');
      return;
    }

    const newImages = validImages.map(file => ({
      id: Date.now() + Math.random(),
      file: file,
      name: file.name,
      size: file.size,
      url: URL.createObjectURL(file)
    }));

    setImages(prev => [...prev, ...newImages]);
  };

  const handleFileSelect = (event) => {
    const files = Array.from(event.target.files);
    handleImageUpload(files);
    event.target.value = '';
  };

  const handleDrop = (event) => {
    event.preventDefault();
    event.stopPropagation();
    const files = Array.from(event.dataTransfer.files);
    handleImageUpload(files);
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    event.stopPropagation();
  };

  const removeImage = (id) => {
    setImages(prev => {
      const imageToRemove = prev.find(img => img.id === id);
      if (imageToRemove) {
        URL.revokeObjectURL(imageToRemove.url);
      }
      return prev.filter(img => img.id !== id);
    });
  };

  const clearAllImages = () => {
    images.forEach(img => URL.revokeObjectURL(img.url));
    setImages([]);
  };

  const convertToPDF = async () => {
    if (images.length === 0) {
      setError('يرجى إضافة صور أولاً');
      return;
    }

    if (!pdfName.trim()) {
      setError('يرجى إدخال اسم الملف');
      return;
    }

    setIsProcessing(true);
    setError('');
    setSuccess('');

    try {
      // إنشاء canvas للرسم
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      // تحميل أول صورة لتحديد الأبعاد
      const firstImage = new Image();
      firstImage.src = images[0].url;
      
      await new Promise((resolve, reject) => {
        firstImage.onload = resolve;
        firstImage.onerror = reject;
      });

      const pageWidth = firstImage.width;
      const pageHeight = firstImage.height;
      
      canvas.width = pageWidth;
      canvas.height = pageHeight * images.length;

      let yOffset = 0;

      // رسم كل صورة
      for (let i = 0; i < images.length; i++) {
        const img = new Image();
        img.src = images[i].url;
        
        await new Promise((resolve, reject) => {
          img.onload = resolve;
          img.onerror = reject;
        });

        ctx.drawImage(img, 0, yOffset, pageWidth, pageHeight);
        yOffset += pageHeight;
      }

      // تحويل Canvas إلى PDF باستخدام بيانات Blob
      canvas.toBlob((blob) => {
        if (blob) {
          // إنشاء رابط للتحميل
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `${pdfName}.pdf`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(url);
          
          setSuccess('تم تحويل الصور إلى PDF بنجاح!');
          
          // حفظ معلومات الملف محلياً للعرض والحذف
          savePdfInfo({
            name: pdfName,
            size: blob.size,
            date: new Date().toISOString(),
            blob: blob,
            id: Date.now()
          });
          
          clearAllImages();
          setPdfName('');
        } else {
          throw new Error('فشل في إنشاء PDF');
        }
      }, 'application/pdf');

    } catch (error) {
      console.error('Error converting images:', error);
      setError('حدث خطأ أثناء تحويل الصور: ' + error.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const savePdfInfo = (pdfInfo) => {
    // حفظ معلومات PDF في localStorage للعرض والحذف
    const savedPdfs = JSON.parse(localStorage.getItem('medo-ai-pdfs') || '[]');
    savedPdfs.push({
      ...pdfInfo,
      // إزالة Blob من localStorage، نحتفظ به في الذاكرة
      hasBlob: true
    });
    
    // الاحتفاظ بأحدث 50 PDF فقط
    if (savedPdfs.length > 50) {
      savedPdfs.splice(0, savedPdfs.length - 50);
    }
    
    localStorage.setItem('medo-ai-pdfs', JSON.stringify(savedPdfs));
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('ar-SA');
  };

  return (
    <div className="image-to-pdf-converter">
      <div className="converter-header">
        <h2>تحويل الصور إلى PDF</h2>
        <p>ارفع عدة صور واحولها إلى ملف PDF واحد غير محمي</p>
      </div>

      {/* منطقة رفع الصور */}
      <div 
        ref={dropZoneRef}
        className="drop-zone"
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onClick={() => fileInputRef.current?.click()}
      >
        <div className="drop-zone-content">
          <div className="upload-icon">📸</div>
          <p className="drop-zone-text">
            اضغط هنا أو اسحب الصور إلى هنا
          </p>
          <p className="drop-zone-hint">
            يمكنك رفع عدة صور دفعة واحدة
          </p>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*"
          onChange={handleFileSelect}
          style={{ display: 'none' }}
        />
      </div>

      {/* عرض الصور المرفوعة */}
      {images.length > 0 && (
        <div className="images-section">
          <h3>الصور المرفوعة ({images.length})</h3>
          <div className="images-grid">
            {images.map((image) => (
              <div key={image.id} className="image-item">
                <img src={image.url} alt={image.name} />
                <div className="image-info">
                  <p className="image-name">{image.name}</p>
                  <p className="image-size">{formatFileSize(image.size)}</p>
                </div>
                <button 
                  className="remove-btn"
                  onClick={() => removeImage(image.id)}
                  title="حذف الصورة"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
          <div className="actions">
            <button 
              className="clear-all-btn"
              onClick={clearAllImages}
            >
              حذف جميع الصور
            </button>
          </div>
        </div>
      )}

      {/* إعدادات PDF */}
      {images.length > 0 && (
        <div className="pdf-settings">
          <h3>إعدادات PDF</h3>
          <div className="input-group">
            <label htmlFor="pdfName">اسم الملف:</label>
            <input
              id="pdfName"
              type="text"
              value={pdfName}
              onChange={(e) => setPdfName(e.target.value)}
              placeholder="أدخل اسم ملف PDF"
              className="pdf-name-input"
            />
          </div>
          <button 
            className="convert-btn"
            onClick={convertToPDF}
            disabled={isProcessing || !pdfName.trim()}
          >
            {isProcessing ? 'جاري التحويل...' : 'تحويل إلى PDF'}
          </button>
        </div>
      )}

      {/* رسائل الحالة */}
      {error && (
        <div className="error-message">
          ⚠️ {error}
        </div>
      )}

      {success && (
        <div className="success-message">
          ✅ {success}
        </div>
      )}

      {/* قسم الملفات المحفوظة */}
      <SavedPdfsSection />
    </div>
  );
};

// مكون القسم الفرعي لعرض وحذف الملفات المحفوظة
const SavedPdfsSection = () => {
  const [savedPdfs, setSavedPdfs] = useState([]);
  const [showSaved, setShowSaved] = useState(false);

  React.useEffect(() => {
    loadSavedPdfs();
    const interval = setInterval(loadSavedPdfs, 5000); // تحديث كل 5 ثوانٍ
    return () => clearInterval(interval);
  }, []);

  const loadSavedPdfs = () => {
    try {
      const saved = JSON.parse(localStorage.getItem('medo-ai-pdfs') || '[]');
      setSavedPdfs(saved);
    } catch (error) {
      console.error('Error loading saved PDFs:', error);
    }
  };

  const downloadPdf = (pdfInfo) => {
    try {
      const link = document.createElement('a');
      link.href = `data:application/pdf;base64,${btoa(pdfInfo.content)}`;
      link.download = `${pdfInfo.name}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Error downloading PDF:', error);
      alert('حدث خطأ أثناء تحميل الملف');
    }
  };

  const deletePdf = (id) => {
    if (window.confirm('هل أنت متأكد من حذف هذا الملف نهائياً؟')) {
      const updated = savedPdfs.filter(pdf => pdf.id !== id);
      setSavedPdfs(updated);
      localStorage.setItem('medo-ai-pdfs', JSON.stringify(updated));
    }
  };

  const clearAllSaved = () => {
    if (window.confirm('هل أنت متأكد من حذف جميع الملفات المحفوظة نهائياً؟')) {
      setSavedPdfs([]);
      localStorage.removeItem('medo-ai-pdfs');
    }
  };

  return (
    <div className="saved-pdfs-section">
      <div className="section-header">
        <h3>الملفات المحفوظة</h3>
        <button 
          className="toggle-btn"
          onClick={() => setShowSaved(!showSaved)}
        >
          {showSaved ? 'إخفاء' : 'عرض'} ({savedPdfs.length})
        </button>
      </div>

      {showSaved && savedPdfs.length > 0 && (
        <div className="saved-pdfs-list">
          <div className="list-header">
            <button 
              className="clear-all-btn small"
              onClick={clearAllSaved}
            >
              حذف جميع الملفات
            </button>
          </div>
          
          {savedPdfs.map((pdf) => (
            <div key={pdf.id} className="pdf-item">
              <div className="pdf-info">
                <h4>{pdf.name}</h4>
                <p className="pdf-meta">
                  {pdf.date ? new Date(pdf.date).toLocaleString('ar-SA') : 'غير محدد'} | 
                  {pdf.size ? formatFileSize(pdf.size) : 'غير محدد'}
                </p>
              </div>
              <div className="pdf-actions">
                <button 
                  className="download-btn"
                  onClick={() => downloadPdf(pdf)}
                  title="تحميل الملف"
                >
                  📥 تحميل
                </button>
                <button 
                  className="delete-btn"
                  onClick={() => deletePdf(pdf.id)}
                  title="حذف الملف"
                >
                  🗑️ حذف
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showSaved && savedPdfs.length === 0 && (
        <div className="empty-state">
          لا توجد ملفات محفوظة
        </div>
      )}
    </div>
  );
};

const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export default ImageToPdfConverter;