import React, { useState, useRef, useEffect } from 'react';
import './FileManager.css';

const FileManager = () => {
  const [currentUser, setCurrentUser] = useState(null);
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [userFiles, setUserFiles] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [analysisResults, setAnalysisResults] = useState({});
  const [activeTab, setActiveTab] = useState('auth'); // auth, upload, files, analysis
  
  const fileInputRef = useRef(null);
  const dropZoneRef = useRef(null);

  // تحميل ملفات المستخدم عند تسجيل الدخول
  useEffect(() => {
    if (currentUser) {
      loadUserFiles();
    }
  }, [currentUser]);

  const handleAuth = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:3001/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: isLogin ? 'login' : 'register',
          username,
          password,
          confirmPassword: !isLogin ? confirmPassword : undefined
        })
      });
      
      const data = await response.json();
      
      if (data.success) {
        setCurrentUser(data.user);
        setActiveTab('upload');
        alert(data.message);
      } else {
        alert(data.message);
      }
    } catch (error) {
      alert('خطأ في الاتصال بالخادم');
    }
  };

  const handleLogout = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'logout',
          userId: currentUser.id
        })
      });
      
      const data = await response.json();
      
      if (data.success) {
        setCurrentUser(null);
        setUserFiles([]);
        setActiveTab('auth');
      }
    } catch (error) {
      alert('خطأ في تسجيل الخروج');
    }
  };

  const handleDeleteAccount = async () => {
    if (window.confirm('هل أنت متأكد من حذف الحساب؟ سيتم حذف جميع ملفاتك')) {
      try {
        const response = await fetch('http://localhost:3001/api/auth', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: currentUser.id
          })
        });
        
        const data = await response.json();
        
        if (data.success) {
          alert('تم حذف الحساب بنجاح');
          handleLogout();
        } else {
          alert(data.message);
        }
      } catch (error) {
        alert('خطأ في حذف الحساب');
      }
    }
  };

  const loadUserFiles = async () => {
    try {
      const response = await fetch(`http://localhost:3001/api/files/${currentUser.id}`);
      const data = await response.json();
      
      if (data.success) {
        setUserFiles(data.files);
      }
    } catch (error) {
      console.error('خطأ في تحميل الملفات:', error);
    }
  };

  const handleFileSelect = (files) => {
    const validFiles = Array.from(files).filter(file => {
      const validTypes = [
        'image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/bmp',
        'application/pdf', 'text/plain', 'application/msword', 
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-powerpoint',
        'application/vnd.openxmlformats-officedocument.presentationml.presentation'
      ];
      return validTypes.includes(file.type);
    });
    
    setSelectedFiles(prev => [...prev, ...validFiles]);
  };

  const removeFile = (index) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const uploadFiles = async () => {
    if (selectedFiles.length === 0) return;
    
    setIsUploading(true);
    setUploadProgress(0);
    
    try {
      const formData = new FormData();
      formData.append('userId', currentUser.id);
      
      selectedFiles.forEach((file, index) => {
        formData.append(`file_${index}`, file);
      });
      
      const xhr = new XMLHttpRequest();
      
      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const progress = Math.round((e.loaded / e.total) * 100);
          setUploadProgress(progress);
        }
      });
      
      xhr.onload = async () => {
        if (xhr.status === 200) {
          const response = JSON.parse(xhr.responseText);
          if (response.success) {
            alert('تم رفع الملفات بنجاح!');
            setSelectedFiles([]);
            loadUserFiles();
            setActiveTab('files');
          } else {
            alert(response.message);
          }
        }
        setIsUploading(false);
      };
      
      xhr.onerror = () => {
        alert('خطأ في رفع الملفات');
        setIsUploading(false);
      };
      
      xhr.open('POST', 'http://localhost:3001/api/files/upload');
      xhr.send(formData);
      
    } catch (error) {
      alert('خطأ في رفع الملفات');
      setIsUploading(false);
    }
  };

  const deleteFile = async (fileId) => {
    if (window.confirm('هل تريد حذف هذا الملف؟')) {
      try {
        const response = await fetch(`http://localhost:3001/api/files/${fileId}`, {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: currentUser.id })
        });
        
        const data = await response.json();
        
        if (data.success) {
          alert('تم حذف الملف بنجاح');
          loadUserFiles();
        } else {
          alert(data.message);
        }
      } catch (error) {
        alert('خطأ في حذف الملف');
      }
    }
  };

  const downloadFile = (file) => {
    const link = document.createElement('a');
    link.href = `data:${file.file_type};base64,${file.file_data}`;
    link.download = file.original_filename;
    link.click();
  };

  const analyzeFile = async (fileId, fileType, fileName) => {
    try {
      const file = userFiles.find(f => f.id === fileId);
      if (!file) return;
      
      const response = await fetch('http://localhost:3001/api/ai/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileId,
          fileType,
          fileName,
          fileData: file.file_data
        })
      });
      
      const data = await response.json();
      
      if (data.success) {
        setAnalysisResults(prev => ({
          ...prev,
          [fileId]: data.analysis
        }));
        setActiveTab('analysis');
      } else {
        alert(data.message);
      }
    } catch (error) {
      alert('خطأ في تحليل الملف');
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    handleFileSelect(files);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  // واجهة تسجيل الدخول والتسجيل
  const AuthForm = () => (
    <div className="auth-container">
      <div className="auth-header">
        <h2>{isLogin ? 'تسجيل الدخول' : 'إنشاء حساب جديد'}</h2>
      </div>
      
      <form onSubmit={handleAuth} className="auth-form">
        <div className="form-group">
          <label>اسم المستخدم</label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="أدخل اسم المستخدم"
            required
            dir="rtl"
          />
        </div>
        
        <div className="form-group">
          <label>كلمة المرور</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="أدخل كلمة المرور"
            required
            dir="rtl"
          />
        </div>
        
        {!isLogin && (
          <div className="form-group">
            <label>تأكيد كلمة المرور</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="أعد إدخال كلمة المرور"
              required
              dir="rtl"
            />
          </div>
        )}
        
        <button type="submit" className="auth-button">
          {isLogin ? 'تسجيل الدخول' : 'إنشاء الحساب'}
        </button>
        
        <button 
          type="button" 
          className="switch-auth-button"
          onClick={() => setIsLogin(!isLogin)}
        >
          {isLogin ? 'لا تملك حساب؟ إنشاء حساب جديد' : 'لديك حساب بالفعل؟ تسجيل الدخول'}
        </button>
      </form>
    </div>
  );

  // واجهة رفع الملفات
  const UploadInterface = () => (
    <div className="upload-container">
      <div className="upload-header">
        <h3>رفع الملفات</h3>
        <p>يمكن رفع الصور بجميع أنواعها، ملفات PDF، ومستندات Word و PowerPoint</p>
      </div>
      
      <div 
        ref={dropZoneRef}
        className="drop-zone"
        onDrop={handleDrop}
        onDragOver={handleDragOver}
      >
        <div className="drop-zone-content">
          <div className="upload-icon">📁</div>
          <h4>اسحب الملفات هنا أو انقر للاختيار</h4>
          <p>أنواع الملفات المدعومة: صور (JPG, PNG, GIF, WebP, BMP)، PDF، Word، PowerPoint</p>
          <button 
            className="select-files-button"
            onClick={() => fileInputRef.current.click()}
          >
            اختيار الملفات
          </button>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".jpg,.jpeg,.png,.gif,.webp,.bmp,.pdf,.doc,.docx,.ppt,.pptx,.txt"
            onChange={(e) => handleFileSelect(e.target.files)}
            style={{ display: 'none' }}
          />
        </div>
      </div>
      
      {selectedFiles.length > 0 && (
        <div className="selected-files">
          <h4>الملفات المحددة ({selectedFiles.length})</h4>
          <div className="files-list">
            {selectedFiles.map((file, index) => (
              <div key={index} className="file-item">
                <span className="file-name">{file.name}</span>
                <span className="file-size">{(file.size / 1024 / 1024).toFixed(2)} MB</span>
                <button 
                  className="remove-file-button"
                  onClick={() => removeFile(index)}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
          
          <button 
            className="upload-button"
            onClick={uploadFiles}
            disabled={isUploading}
          >
            {isUploading ? 'جاري الرفع...' : `رفع ${selectedFiles.length} ملف`}
          </button>
          
          {isUploading && (
            <div className="upload-progress">
              <div className="progress-bar">
                <div 
                  className="progress-fill"
                  style={{ width: `${uploadProgress}%` }}
                ></div>
              </div>
              <span>{uploadProgress}%</span>
            </div>
          )}
        </div>
      )}
    </div>
  );

  // واجهة إدارة الملفات
  const FilesInterface = () => (
    <div className="files-container">
      <div className="files-header">
        <h3>ملفاتي ({userFiles.length})</h3>
        <button 
          className="refresh-button"
          onClick={loadUserFiles}
        >
          تحديث
        </button>
      </div>
      
      {userFiles.length === 0 ? (
        <div className="empty-files">
          <div className="empty-icon">📄</div>
          <h4>لا توجد ملفات</h4>
          <p>قم برفع ملفاتك من تبويب رفع الملفات</p>
        </div>
      ) : (
        <div className="files-grid">
          {userFiles.map((file) => (
            <div key={file.id} className="file-card">
              <div className="file-icon">
                {file.file_type.startsWith('image/') ? '🖼️' : 
                 file.file_type === 'application/pdf' ? '📄' :
                 file.file_type.includes('word') ? '📝' :
                 file.file_type.includes('powerpoint') ? '📊' : '📄'}
              </div>
              <div className="file-info">
                <h4 className="file-name" title={file.original_filename}>
                  {file.original_filename}
                </h4>
                <p className="file-size">{(file.file_size / 1024 / 1024).toFixed(2)} MB</p>
                <p className="file-date">
                  {new Date(file.upload_date).toLocaleDateString('ar-EG')}
                </p>
              </div>
              <div className="file-actions">
                <button 
                  className="download-button"
                  onClick={() => downloadFile(file)}
                  title="تحميل"
                >
                  ⬇️
                </button>
                <button 
                  className="analyze-button"
                  onClick={() => analyzeFile(file.id, file.file_type, file.original_filename)}
                  title="تحليل بالذكاء الاصطناعي"
                >
                  🤖
                </button>
                <button 
                  className="delete-button"
                  onClick={() => deleteFile(file.id)}
                  title="حذف"
                >
                  🗑️
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  // واجهة تحليل الملفات
  const AnalysisInterface = () => (
    <div className="analysis-container">
      <div className="analysis-header">
        <h3>تحليل الملفات بالذكاء الاصطناعي</h3>
        <p>تم تحليل ملفاتك باستخدام تقنيات الذكاء الاصطناعي المتقدمة</p>
      </div>
      
      {Object.keys(analysisResults).length === 0 ? (
        <div className="empty-analysis">
          <div className="analysis-icon">🤖</div>
          <h4>لا توجد تحليلات</h4>
          <p>قم بتحليل ملفاتك من تبويب الملفات</p>
        </div>
      ) : (
        <div className="analysis-grid">
          {Object.entries(analysisResults).map(([fileId, analysis]) => {
            const file = userFiles.find(f => f.id === parseInt(fileId));
            return (
              <div key={fileId} className="analysis-card">
                <div className="analysis-header-card">
                  <h4>{file?.original_filename}</h4>
                  <span className="analysis-type">{analysis.type}</span>
                </div>
                <div className="analysis-content">
                  <div className="analysis-section">
                    <h5>📋 الملخص</h5>
                    <p>{analysis.summary}</p>
                  </div>
                  <div className="analysis-section">
                    <h5>🏷️ الكلمات المفتاحية</h5>
                    <div className="keywords">
                      {analysis.keywords.map((keyword, index) => (
                        <span key={index} className="keyword">{keyword}</span>
                      ))}
                    </div>
                  </div>
                  {analysis.entities && (
                    <div className="analysis-section">
                      <h5>👥 الكيانات المذكورة</h5>
                      <div className="entities">
                        {analysis.entities.map((entity, index) => (
                          <span key={index} className="entity">{entity}</span>
                        ))}
                      </div>
                    </div>
                  )}
                  {analysis.sentiment && (
                    <div className="analysis-section">
                      <h5>😊 المشاعر</h5>
                      <span className="sentiment">{analysis.sentiment}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  if (!currentUser) {
    return (
      <div className="file-manager-container">
        <AuthForm />
      </div>
    );
  }

  return (
    <div className="file-manager-container">
      <div className="user-panel">
        <div className="user-info">
          <h3>مرحباً، {currentUser.username}</h3>
          <p>مستوى التخزين: {userFiles.length} ملف</p>
        </div>
        <div className="user-actions">
          <button className="manage-account-button" onClick={handleLogout}>
            تسجيل الخروج
          </button>
          <button className="delete-account-button" onClick={handleDeleteAccount}>
            حذف الحساب
          </button>
        </div>
      </div>
      
      <div className="tabs-container">
        <div className="tabs">
          <button 
            className={`tab ${activeTab === 'upload' ? 'active' : ''}`}
            onClick={() => setActiveTab('upload')}
          >
            📤 رفع الملفات
          </button>
          <button 
            className={`tab ${activeTab === 'files' ? 'active' : ''}`}
            onClick={() => setActiveTab('files')}
          >
            📁 ملفاتي ({userFiles.length})
          </button>
          <button 
            className={`tab ${activeTab === 'analysis' ? 'active' : ''}`}
            onClick={() => setActiveTab('analysis')}
          >
            🤖 التحليل ({Object.keys(analysisResults).length})
          </button>
        </div>
      </div>
      
      <div className="content-container">
        {activeTab === 'upload' && <UploadInterface />}
        {activeTab === 'files' && <FilesInterface />}
        {activeTab === 'analysis' && <AnalysisInterface />}
      </div>
    </div>
  );
};

export default FileManager;