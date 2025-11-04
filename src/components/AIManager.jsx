import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import './AIManager.css';

const AIManagerComponent = () => {
  const [activeMode, setActiveMode] = useState('chat'); // chat, image, pdf, code, questions
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [uploadedImage, setUploadedImage] = useState(null);
  const [uploadedPDF, setUploadedPDF] = useState(null);
  const [questionLevel, setQuestionLevel] = useState('متوسط'); // سهل, متوسط, صعب
  const [currentQuestions, setCurrentQuestions] = useState([]);
  const [currentAnswers, setCurrentAnswers] = useState({});
  const [showAnswers, setShowAnswers] = useState({});
  const fileInputRef = useRef(null);
  const pdfInputRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const addMessage = (content, isUser = false, type = 'text') => {
    const newMessage = {
      id: Date.now(),
      content,
      isUser,
      type,
      timestamp: new Date().toLocaleTimeString('ar-SA')
    };
    setMessages(prev => [...prev, newMessage]);
  };

  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (file && file.type.startsWith('image/')) {
      setUploadedImage(file);
      const reader = new FileReader();
      reader.onload = () => {
        addMessage(`تم تحميل الصورة: ${file.name}`, true);
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePDFUpload = (event) => {
    const file = event.target.files[0];
    if (file && file.type === 'application/pdf') {
      setUploadedPDF(file);
      addMessage(`تم تحميل ملف PDF: ${file.name}`, true);
    }
  };

  const sendMessage = async () => {
    if (!inputMessage.trim() && !uploadedImage && !uploadedPDF) return;

    const userMessage = inputMessage || 'تحليل الملف المرفوع';
    addMessage(userMessage, true);
    setInputMessage('');
    setIsLoading(true);

    try {
      let response;
      const formData = new FormData();
      
      if (uploadedImage) {
        formData.append('image', uploadedImage);
        formData.append('prompt', userMessage);
        response = await axios.post('/api/ai/analyze-image', formData);
      } else if (uploadedPDF) {
        formData.append('pdf', uploadedPDF);
        formData.append('prompt', userMessage);
        response = await axios.post('/api/ai/analyze-pdf', formData);
      } else {
        response = await axios.post('/api/ai/chat', { message: userMessage });
      }

      addMessage(response.data.response, false);
      setUploadedImage(null);
      setUploadedPDF(null);
    } catch (error) {
      addMessage('عذراً، حدث خطأ في الاتصال. يرجى المحاولة مرة أخرى.', false);
    } finally {
      setIsLoading(false);
    }
  };

  const generateQuestions = async () => {
    if (!uploadedImage && !uploadedPDF) {
      addMessage('يرجى رفع صورة أو ملف PDF أولاً لتوليد الأسئلة.', false);
      return;
    }

    setIsLoading(true);
    try {
      const formData = new FormData();
      if (uploadedImage) {
        formData.append('image', uploadedImage);
      } else {
        formData.append('pdf', uploadedPDF);
      }
      formData.append('level', questionLevel);
      formData.append('type', 'generate-questions');

      const response = await axios.post('/api/ai/generate-questions', formData);
      
      if (response.data.questions) {
        setCurrentQuestions(response.data.questions);
        setActiveMode('questions');
        addMessage(`تم توليد أسئلة من مستوى ${questionLevel}. يمكنك الآن الإجابة عليها.`, false);
      } else {
        addMessage('فشل في توليد الأسئلة. يرجى المحاولة مرة أخرى.', false);
      }
    } catch (error) {
      addMessage('حدث خطأ في توليد الأسئلة. يرجى المحاولة مرة أخرى.', false);
    } finally {
      setIsLoading(false);
    }
  };

  const checkAnswers = async () => {
    setIsLoading(true);
    try {
      const formData = new FormData();
      if (uploadedImage) {
        formData.append('image', uploadedImage);
      } else {
        formData.append('pdf', uploadedPDF);
      }
      formData.append('questions', JSON.stringify(currentQuestions));
      formData.append('answers', JSON.stringify(currentAnswers));

      const response = await axios.post('/api/ai/check-answers', formData);
      
      if (response.data.results) {
        const results = response.data.results;
        const newShowAnswers = {};
        
        results.forEach((result, index) => {
          newShowAnswers[index] = result.correct;
        });
        
        setShowAnswers(newShowAnswers);
        addMessage(`تم فحص الإجابات. النتيجة: ${results.filter(r => r.correct).length}/${results.length}`, false);
      }
    } catch (error) {
      addMessage('حدث خطأ في فحص الإجابات. يرجى المحاولة مرة أخرى.', false);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCodeAnalysis = async (code, language, action) => {
    setIsLoading(true);
    try {
      const response = await axios.post('/api/ai/code-analysis', {
        code,
        language,
        action
      });
      
      addMessage(response.data.response, false);
    } catch (error) {
      addMessage('حدث خطأ في تحليل الكود. يرجى المحاولة مرة أخرى.', false);
    } finally {
      setIsLoading(false);
    }
  };

  const modes = [
    { id: 'chat', label: 'محادثة ذكية', icon: '💬' },
    { id: 'image', label: 'تحليل الصور', icon: '🖼️' },
    { id: 'pdf', label: 'تحليل PDF', icon: '📄' },
    { id: 'code', label: 'تحليل الكود', icon: '💻' },
    { id: 'questions', label: 'الاختبارات', icon: '📝' }
  ];

  return (
    <div className="ai-manager">
      <div className="ai-header">
        <h2>🧠 مساعد الذكاء الاصطناعي</h2>
        <p>تحليل الصور، الملفات، الأكواد، وإجابة جميع استفساراتك</p>
      </div>

      <div className="mode-selector">
        {modes.map(mode => (
          <button
            key={mode.id}
            className={`mode-button ${activeMode === mode.id ? 'active' : ''}`}
            onClick={() => setActiveMode(mode.id)}
          >
            <span className="mode-icon">{mode.icon}</span>
            <span className="mode-label">{mode.label}</span>
          </button>
        ))}
      </div>

      <div className="ai-content">
        {activeMode === 'chat' && (
          <div className="chat-mode">
            <div className="chat-messages">
              {messages.map(message => (
                <div key={message.id} className={`message ${message.isUser ? 'user' : 'ai'}`}>
                  <div className="message-content">
                    {message.content}
                  </div>
                  <div className="message-time">{message.timestamp}</div>
                </div>
              ))}
              {isLoading && (
                <div className="message ai loading">
                  <div className="typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
            <div className="chat-input">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="اكتب رسالتك هنا..."
                onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
              />
              <button onClick={sendMessage} disabled={isLoading}>
                إرسال
              </button>
            </div>
          </div>
        )}

        {activeMode === 'image' && (
          <div className="image-mode">
            <div className="upload-section">
              <h3>تحليل الصور بالذكاء الاصطناعي</h3>
              <div className="file-upload">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  ref={fileInputRef}
                  style={{ display: 'none' }}
                />
                <button 
                  className="upload-button"
                  onClick={() => fileInputRef.current?.click()}
                >
                  📷 رفع صورة
                </button>
                {uploadedImage && (
                  <div className="uploaded-file">
                    <img 
                      src={URL.createObjectURL(uploadedImage)} 
                      alt="Uploaded" 
                      className="preview-image"
                    />
                    <p>{uploadedImage.name}</p>
                  </div>
                )}
              </div>
            </div>
            <div className="analysis-section">
              <textarea
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="اكتب أسئلتك حول الصورة هنا..."
                rows="4"
              />
              <button 
                onClick={sendMessage}
                disabled={isLoading || !uploadedImage}
                className="analyze-button"
              >
                {isLoading ? 'جاري التحليل...' : 'تحليل الصورة'}
              </button>
            </div>
          </div>
        )}

        {activeMode === 'pdf' && (
          <div className="pdf-mode">
            <div className="upload-section">
              <h3>تحليل ملفات PDF بالذكاء الاصطناعي</h3>
              <div className="file-upload">
                <input
                  type="file"
                  accept=".pdf"
                  onChange={handlePDFUpload}
                  ref={pdfInputRef}
                  style={{ display: 'none' }}
                />
                <button 
                  className="upload-button"
                  onClick={() => pdfInputRef.current?.click()}
                >
                  📄 رفع PDF
                </button>
                {uploadedPDF && (
                  <div className="uploaded-file">
                    <div className="pdf-icon">📄</div>
                    <p>{uploadedPDF.name}</p>
                  </div>
                )}
              </div>
            </div>
            <div className="analysis-section">
              <textarea
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="اكتب أسئلتك حول محتوى PDF هنا..."
                rows="4"
              />
              <button 
                onClick={sendMessage}
                disabled={isLoading || !uploadedPDF}
                className="analyze-button"
              >
                {isLoading ? 'جاري التحليل...' : 'تحليل PDF'}
              </button>
              <button 
                onClick={generateQuestions}
                disabled={isLoading || !uploadedPDF}
                className="generate-questions-button"
              >
                توليد أسئلة من المستوى
              </button>
            </div>
          </div>
        )}

        {activeMode === 'code' && (
          <div className="code-mode">
            <h3>تحليل وتصحيح الأكواد البرمجية</h3>
            <div className="code-input-section">
              <select 
                className="language-select"
                onChange={(e) => setInputMessage(`اللغة: ${e.target.value}`)}
                defaultValue=""
              >
                <option value="">اختر لغة البرمجة</option>
                <option value="javascript">JavaScript</option>
                <option value="python">Python</option>
                <option value="java">Java</option>
                <option value="cpp">C++</option>
                <option value="html">HTML</option>
                <option value="css">CSS</option>
                <option value="sql">SQL</option>
              </select>
              <textarea
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="الصق الكود هنا مع وصف المطلوب (تصحيح، تحسين، شرح)..."
                rows="10"
                className="code-textarea"
              />
              <div className="code-actions">
                <button 
                  onClick={() => handleCodeAnalysis(inputMessage, 'javascript', 'analyze')}
                  disabled={isLoading}
                >
                  تحليل الكود
                </button>
                <button 
                  onClick={() => handleCodeAnalysis(inputMessage, 'javascript', 'fix')}
                  disabled={isLoading}
                >
                  تصحيح الأخطاء
                </button>
                <button 
                  onClick={() => handleCodeAnalysis(inputMessage, 'javascript', 'explain')}
                  disabled={isLoading}
                >
                  شرح الكود
                </button>
                <button 
                  onClick={() => handleCodeAnalysis(inputMessage, 'javascript', 'optimize')}
                  disabled={isLoading}
                >
                  تحسين الأداء
                </button>
              </div>
            </div>
          </div>
        )}

        {activeMode === 'questions' && (
          <div className="questions-mode">
            <div className="level-selector">
              <h3>مستوى الأسئلة</h3>
              <select 
                value={questionLevel}
                onChange={(e) => setQuestionLevel(e.target.value)}
              >
                <option value="سهل">سهل</option>
                <option value="متوسط">متوسط</option>
                <option value="صعب">صعب</option>
              </select>
              <button 
                onClick={generateQuestions}
                disabled={isLoading || (!uploadedImage && !uploadedPDF)}
              >
                توليد أسئلة جديدة
              </button>
            </div>
            
            {currentQuestions.length > 0 && (
              <div className="questions-list">
                <h4>الأسئلة ({currentQuestions.length})</h4>
                {currentQuestions.map((question, index) => (
                  <div key={index} className="question-item">
                    <div className="question-text">
                      <strong>السؤال {index + 1}:</strong> {question.question}
                    </div>
                    <textarea
                      value={currentAnswers[index] || ''}
                      onChange={(e) => setCurrentAnswers(prev => ({
                        ...prev,
                        [index]: e.target.value
                      }))}
                      placeholder="اكتب إجابتك هنا..."
                      rows="3"
                    />
                    {showAnswers[index] !== undefined && (
                      <div className={`answer-result ${showAnswers[index] ? 'correct' : 'incorrect'}`}>
                        {showAnswers[index] ? '✅ إجابة صحيحة' : `❌ إجابة خاطئة. الجواب الصحيح: ${question.answer}`}
                      </div>
                    )}
                  </div>
                ))}
                <div className="questions-actions">
                  <button 
                    onClick={checkAnswers}
                    disabled={isLoading}
                  >
                    فحص الإجابات
                  </button>
                  <button 
                    onClick={() => {
                      setCurrentQuestions([]);
                      setCurrentAnswers({});
                      setShowAnswers({});
                    }}
                  >
                    مسح الأسئلة
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AIManagerComponent;