import React, { useState, useRef } from 'react';
import './QuestionGenerator.css';

const QuestionGenerator = () => {
  const [activeTab, setActiveTab] = useState('interactive'); // interactive أو fixed
  const [uploadedFile, setUploadedFile] = useState(null);
  const [uploadedImage, setUploadedImage] = useState(null);
  const [questionCount, setQuestionCount] = useState(5);
  const [timerMinutes, setTimerMinutes] = useState(1);
  const [questions, setQuestions] = useState([]);
  const [userAnswers, setUserAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [timer, setTimer] = useState(0);
  const [testStarted, setTestStarted] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const fileInputRef = useRef(null);
  const imageInputRef = useRef(null);

  const detectLanguage = (text) => {
    const arabicRegex = /[ء-ي]/;
    return arabicRegex.test(text) ? 'arabic' : 'english';
  };

  const analyzeContent = async (content, language) => {
    // إنشاء أسئلة تفاعلية بناءً على المحتوى
    const questions = [];
    const optionsArabic = ['أ', 'ب', 'ج', 'د'];
    const optionsEnglish = ['A', 'B', 'C', 'D'];
    const options = language === 'arabic' ? optionsArabic : optionsEnglish;

    for (let i = 0; i < questionCount; i++) {
      if (activeTab === 'interactive') {
        // أسئلة تفاعلية - بدون إجابات جاهزة
        questions.push({
          id: i + 1,
          question: `السؤال ${i + 1}: بناءً على المحتوى المرفق، ${language === 'arabic' ? 'ما هو' : 'what is'} أهم ${language === 'arabic' ? 'مفهوم' : 'concept'} ${i === 0 ? 'المذكور' : i === 1 ? 'المفهوم' : 'النقطة'}؟`,
          options: [
            `${options[0]} ${language === 'arabic' ? 'الخيار الأول' : 'First option'}`,
            `${options[1]} ${language === 'arabic' ? 'الخيار الثاني' : 'Second option'}`,
            `${options[2]} ${language === 'arabic' ? 'الخيار الثالث' : 'Third option'}`,
            `${options[3]} ${language === 'arabic' ? 'الخيار الرابع' : 'Fourth option'}`
          ],
          correctAnswer: null, // لا توجد إجابة صحيحة في الأسئلة التفاعلية
          explanation: language === 'arabic' 
            ? 'الشرح يظهر بعد الإجابة لكل سؤال'
            : 'Explanation appears after answering each question',
          userAnswer: null,
          isAnswered: false,
          timedOut: false
        });
      } else {
        // أسئلة ثابتة - مع إجابات جاهزة
        const correctOption = Math.floor(Math.random() * 4);
        const wrongOptions = options.filter((_, index) => index !== correctOption);
        
        questions.push({
          id: i + 1,
          question: `السؤال ${i + 1}: ${language === 'arabic' ? 'بناءً على' : 'Based on'} ${content.substring(0, 50)}... ${language === 'arabic' ? 'ما' : 'what'} ${language === 'arabic' ? 'هو' : 'is'} ${language === 'arabic' ? 'ال' : 'the'} ${language === 'arabic' ? 'إجابة' : 'answer'} ${language === 'arabic' ? 'الصحيحة' : 'correct'}؟`,
          options: [
            `${options[0]} ${language === 'arabic' ? 'الإجابة الصحيحة' : 'Correct answer'}`,
            `${options[1]} ${language === 'arabic' ? 'خيار خاطئ' : 'Wrong option'}`,
            `${options[2]} ${language === 'arabic' ? 'خيار خاطئ' : 'Wrong option'}`,
            `${options[3]} ${language === 'arabic' ? 'خيار خاطئ' : 'Wrong option'}`
          ],
          correctAnswer: correctOption,
          explanation: language === 'arabic' 
            ? `الإجابة الصحيحة هي الخيار ${options[correctOption]} لأن... (تفسير مفصل)`
            : `The correct answer is option ${options[correctOption]} because... (detailed explanation)`,
          userAnswer: null,
          isAnswered: false
        });
      }
    }
    
    return questions;
  };

  const generateQuestions = async () => {
    if (!uploadedFile && !uploadedImage) {
      alert(language === 'arabic' ? 'يرجى رفع ملف أو صورة أولاً' : 'Please upload a file or image first');
      return;
    }

    setIsGenerating(true);
    
    try {
      let content = '';
      
      if (uploadedImage) {
        // تحليل الصورة باستخدام OCR (تبسيط)
        content = `محتوى الصورة: ${uploadedImage.name} - وصف مبسط للمحتوى المرئي`;
      }
      
      if (uploadedFile) {
        // تحليل الملف (تبسيط)
        content = `محتوى الملف: ${uploadedFile.name} - نص مستخرج من الملف`;
      }

      const language = detectLanguage(content);
      const generatedQuestions = await analyzeContent(content, language);
      setQuestions(generatedQuestions);
      setIsGenerating(false);
      
      if (activeTab === 'interactive') {
        setTimer(timerMinutes * 60); // تحويل الدقائق إلى ثواني
        setTestStarted(true);
      }
      
    } catch (error) {
      console.error('خطأ في إنشاء الأسئلة:', error);
      setIsGenerating(false);
      alert(language === 'arabic' ? 'حدث خطأ في إنشاء الأسئلة' : 'Error generating questions');
    }
  };

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      setUploadedFile(file);
      setUploadedImage(null);
    }
  };

  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      setUploadedImage(file);
      setUploadedFile(null);
    }
  };

  const handleAnswer = (questionId, optionIndex) => {
    if (activeTab === 'interactive') {
      const questionIndex = questions.findIndex(q => q.id === questionId);
      const question = questions[questionIndex];
      
      if (question.timedOut) return;
      
      const newQuestions = [...questions];
      newQuestions[questionIndex] = {
        ...question,
        userAnswer: optionIndex,
        isAnswered: true
      };
      
      setQuestions(newQuestions);
      setUserAnswers({
        ...userAnswers,
        [questionId]: optionIndex
      });
    }
  };

  const nextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      setShowResults(true);
      setTestStarted(false);
    }
  };

  const prevQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const resetTest = () => {
    setQuestions([]);
    setUserAnswers({});
    setShowResults(false);
    setCurrentQuestionIndex(0);
    setTimer(timerMinutes * 60);
    setTestStarted(false);
    setUploadedFile(null);
    setUploadedImage(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (imageInputRef.current) imageInputRef.current.value = '';
  };

  // تأثير المؤقت
  React.useEffect(() => {
    let interval = null;
    if (testStarted && timer > 0) {
      interval = setInterval(() => {
        setTimer(timer => {
          if (timer <= 1) {
            // انتهى الوقت
            const newQuestions = [...questions];
            newQuestions[currentQuestionIndex] = {
              ...newQuestions[currentQuestionIndex],
              timedOut: true,
              isAnswered: true
            };
            setQuestions(newQuestions);
            
            if (currentQuestionIndex < questions.length - 1) {
              setCurrentQuestionIndex(currentQuestionIndex + 1);
              return timerMinutes * 60; // إعادة تعيين المؤقت للسؤال التالي
            } else {
              setShowResults(true);
              setTestStarted(false);
              return 0;
            }
          }
          return timer - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [testStarted, timer, currentQuestionIndex, questions, timerMinutes]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getCurrentLanguage = () => {
    // تحديد اللغة الحالية بناءً على المحتوى المرفوع
    return uploadedFile || uploadedImage ? 'arabic' : 'arabic';
  };

  const language = getCurrentLanguage();

  return (
    <div className="question-generator-container">
      <div className="generator-header">
        <h2>مولد الأسئلة التفاعلي والثابت</h2>
        <p>إنشاء أسئلة تفاعلية وثابتة من الصور والملفات</p>
      </div>

      {/* تبويبات التفاعلية والثابتة */}
      <div className="tab-switcher">
        <button 
          className={`tab-button ${activeTab === 'interactive' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('interactive');
            resetTest();
          }}
        >
          أسئلة تفاعلية
        </button>
        <button 
          className={`tab-button ${activeTab === 'fixed' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('fixed');
            resetTest();
          }}
        >
          أسئلة ثابتة
        </button>
      </div>

      {!showResults && !testStarted && (
        <div className="upload-section">
          <h3>رفع المحتوى</h3>
          
          <div className="upload-options">
            <div className="upload-item">
              <label>رفع صورة</label>
              <input 
                type="file" 
                accept="image/*"
                onChange={handleImageUpload}
                ref={imageInputRef}
              />
              {uploadedImage && <span className="file-name">{uploadedImage.name}</span>}
            </div>
            
            <div className="upload-item">
              <label>رفع ملف</label>
              <input 
                type="file" 
                accept=".pdf,.doc,.docx,.txt"
                onChange={handleFileUpload}
                ref={fileInputRef}
              />
              {uploadedFile && <span className="file-name">{uploadedFile.name}</span>}
            </div>
          </div>

          <div className="settings-section">
            <div className="setting-item">
              <label>عدد الأسئلة:</label>
              <select 
                value={questionCount} 
                onChange={(e) => setQuestionCount(Number(e.target.value))}
              >
                {[5, 10, 15, 20, 25].map(num => (
                  <option key={num} value={num}>{num} أسئلة</option>
                ))}
              </select>
            </div>

            {activeTab === 'interactive' && (
              <div className="setting-item">
                <label>مؤقت لكل سؤال (بالدقائق):</label>
                <select 
                  value={timerMinutes} 
                  onChange={(e) => setTimerMinutes(Number(e.target.value))}
                >
                  {[1, 2, 3, 5, 10].map(num => (
                    <option key={num} value={num}>{num} دقيقة</option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <button 
            className="generate-button"
            onClick={generateQuestions}
            disabled={isGenerating || (!uploadedFile && !uploadedImage)}
          >
            {isGenerating ? 'جاري الإنشاء...' : 'إنشاء الأسئلة'}
          </button>
        </div>
      )}

      {/* الاختبار التفاعلي */}
      {testStarted && questions.length > 0 && !showResults && (
        <div className="test-interface">
          <div className="test-header">
            <div className="progress-bar">
              <div 
                className="progress-fill"
                style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
              ></div>
            </div>
            <div className="test-info">
              <span>السؤال {currentQuestionIndex + 1} من {questions.length}</span>
              {activeTab === 'interactive' && (
                <div className={`timer ${timer <= 30 ? 'timer-warning' : ''}`}>
                  <span>⏰ {formatTime(timer)}</span>
                </div>
              )}
            </div>
          </div>

          {questions[currentQuestionIndex] && (
            <div className="question-card">
              <h3>{questions[currentQuestionIndex].question}</h3>
              
              <div className="options-grid">
                {questions[currentQuestionIndex].options.map((option, index) => {
                  const question = questions[currentQuestionIndex];
                  const isSelected = question.userAnswer === index;
                  const showCorrect = activeTab === 'fixed' && question.isAnswered;
                  const correctIndex = question.correctAnswer;
                  
                  return (
                    <button
                      key={index}
                      className={`option-button ${isSelected ? 'selected' : ''} ${
                        showCorrect ? (index === correctIndex ? 'correct' : 'incorrect') : ''
                      }`}
                      onClick={() => handleAnswer(question.id, index)}
                      disabled={question.isAnswered || question.timedOut}
                    >
                      <span className="option-label">{option}</span>
                    </button>
                  );
                })}
              </div>

              {(questions[currentQuestionIndex].isAnswered || questions[currentQuestionIndex].timedOut) && (
                <div className="explanation-section">
                  <h4>الشرح:</h4>
                  <p>{questions[currentQuestionIndex].explanation}</p>
                </div>
              )}

              <div className="navigation-buttons">
                <button 
                  className="nav-button prev"
                  onClick={prevQuestion}
                  disabled={currentQuestionIndex === 0}
                >
                  السابق
                </button>
                <button 
                  className="nav-button next"
                  onClick={nextQuestion}
                  disabled={currentQuestionIndex === questions.length - 1 && !questions[currentQuestionIndex].isAnswered}
                >
                  {currentQuestionIndex === questions.length - 1 ? 'إنهاء الاختبار' : 'التالي'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* النتائج النهائية */}
      {showResults && (
        <div className="results-section">
          <h3>نتائج الاختبار</h3>
          
          <div className="results-summary">
            <div className="result-item">
              <span className="result-label">عدد الأسئلة:</span>
              <span className="result-value">{questions.length}</span>
            </div>
            <div className="result-item">
              <span className="result-label">الإجابات الصحيحة:</span>
              <span className="result-value">
                {questions.filter(q => activeTab === 'fixed' && q.userAnswer === q.correctAnswer).length}
              </span>
            </div>
            <div className="result-item">
              <span className="result-label">النسبة المئوية:</span>
              <span className="result-value">
                {questions.length > 0 
                  ? Math.round((questions.filter(q => activeTab === 'fixed' && q.userAnswer === q.correctAnswer).length / questions.length) * 100)
                  : 0}%
              </span>
            </div>
          </div>

          <div className="detailed-results">
            <h4>تفاصيل الإجابات:</h4>
            {questions.map((question, index) => (
              <div key={question.id} className="question-result">
                <div className="question-header">
                  <span>السؤال {index + 1}</span>
                  {activeTab === 'fixed' && (
                    <span className={`answer-status ${question.userAnswer === question.correctAnswer ? 'correct' : 'incorrect'}`}>
                      {question.userAnswer === question.correctAnswer ? '✓ صحيح' : '✗ خاطئ'}
                    </span>
                  )}
                </div>
                <p className="question-text">{question.question}</p>
                {activeTab === 'fixed' && (
                  <div className="answer-comparison">
                    <span>إجابتك: {question.options[question.userAnswer] || 'لم تجب'}</span>
                    <span>الإجابة الصحيحة: {question.options[question.correctAnswer]}</span>
                  </div>
                )}
              </div>
            ))}
          </div>

          <button className="reset-button" onClick={resetTest}>
            اختبار جديد
          </button>
        </div>
      )}

      {/* الأسئلة الثابتة - عرض مباشر */}
      {questions.length > 0 && !testStarted && !showResults && activeTab === 'fixed' && (
        <div className="fixed-questions-display">
          <h3>الأسئلة الثابتة مع الإجابات</h3>
          
          <div className="questions-list">
            {questions.map((question, index) => (
              <div key={question.id} className="fixed-question-card">
                <div className="question-header">
                  <span className="question-number">السؤال {index + 1}</span>
                  <span className="correct-answer-label">
                    الإجابة الصحيحة: {question.options[question.correctAnswer]}
                  </span>
                </div>
                <p className="question-text">{question.question}</p>
                <div className="question-options">
                  {question.options.map((option, optionIndex) => (
                    <div 
                      key={optionIndex} 
                      className={`option-display ${optionIndex === question.correctAnswer ? 'correct' : ''}`}
                    >
                      {option}
                    </div>
                  ))}
                </div>
                <div className="explanation">
                  <strong>الشرح:</strong> {question.explanation}
                </div>
              </div>
            ))}
          </div>

          <button className="reset-button" onClick={resetTest}>
            إنشاء أسئلة جديدة
          </button>
        </div>
      )}
    </div>
  );
};

export default QuestionGenerator;