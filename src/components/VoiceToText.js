import React, { useState, useRef, useCallback, useEffect } from 'react';
import './VoiceToText.css';

const VoiceToText = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [summary, setSummary] = useState('');
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioUrl, setAudioUrl] = useState('');
  const [audioName, setAudioName] = useState('');
  const [recordings, setRecordings] = useState([]);
  const [currentSession, setCurrentSession] = useState('');
  const [status, setStatus] = useState('جاهز للتسجيل');
  const [error, setError] = useState('');

  const recognitionRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const intervalRef = useRef(null);

  // Initialize Speech Recognition
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'ar-SA'; // Arabic language
      
      recognitionRef.current.onstart = () => {
        setIsListening(true);
        setStatus('جاري الاستماع...');
      };

      recognitionRef.current.onresult = (event) => {
        let finalTranscript = '';
        let interim = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          if (result.isFinal) {
            finalTranscript += result[0].transcript + ' ';
          } else {
            interim += result[0].transcript;
          }
        }

        setTranscript(prev => prev + finalTranscript);
        setInterimTranscript(interim);
      };

      recognitionRef.current.onerror = (event) => {
        setError(`خطأ في التعرف على الكلام: ${event.error}`);
        setIsListening(false);
        setStatus('خطأ في الاتصال');
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
        if (isRecording) {
          // Auto-restart if still recording
          setTimeout(() => {
            if (recognitionRef.current && isRecording) {
              recognitionRef.current.start();
            }
          }, 100);
        } else {
          setStatus('تم إيقاف الاستماع');
        }
      };
    } else {
      setError('التعرف على الكلام غير مدعوم في هذا المتصفح');
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [isRecording]);

  const startRecording = async () => {
    try {
      setError('');
      setTranscript('');
      setInterimTranscript('');
      setCurrentSession('');
      
      // Request microphone access
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        } 
      });
      
      mediaStreamRef.current = stream;

      // Setup MediaRecorder for audio file
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm'
      });
      
      const audioChunks = [];
      
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunks.push(event.data);
        }
      };
      
      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
        setAudioBlob(audioBlob);
        const url = URL.createObjectURL(audioBlob);
        setAudioUrl(url);
        setAudioName(`تسجيل_${new Date().toLocaleDateString('ar-SA')}_${new Date().toLocaleTimeString('ar-SA').replace(/:/g, '-')}.webm`);
        
        // Clean up stream
        if (mediaStreamRef.current) {
          mediaStreamRef.current.getTracks().forEach(track => track.stop());
        }
      };
      
      mediaRecorderRef.current = mediaRecorder;
      
      // Start recording and speech recognition
      mediaRecorder.start();
      if (recognitionRef.current) {
        recognitionRef.current.start();
      }
      
      setIsRecording(true);
      setStatus('جاري التسجيل والاستخراج...');
      
      // Show timer
      let seconds = 0;
      intervalRef.current = setInterval(() => {
        seconds++;
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        setCurrentSession(`${minutes}:${remainingSeconds.toString().padStart(2, '0')}`);
      }, 1000);
      
    } catch (err) {
      setError('خطأ في الوصول للميكروفون: ' + err.message);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
    
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    
    setIsRecording(false);
    setIsListening(false);
    setStatus('تم إيقاف التسجيل');
  };

  const saveRecording = () => {
    if (audioBlob && audioName) {
      const url = URL.createObjectURL(audioBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = audioName;
      a.click();
      URL.revokeObjectURL(url);
      
      // Add to recordings list
      const newRecording = {
        id: Date.now(),
        name: audioName,
        url: URL.createObjectURL(audioBlob),
        blob: audioBlob,
        transcript: transcript,
        timestamp: new Date().toLocaleString('ar-SA')
      };
      
      setRecordings(prev => [newRecording, ...prev]);
      setStatus('تم حفظ التسجيل');
    }
  };

  const deleteRecording = (id) => {
    setRecordings(prev => prev.filter(rec => rec.id !== id));
    setStatus('تم حذف التسجيل');
  };

  const summarizeText = async (text) => {
    if (!text.trim()) {
      setSummary('لا يوجد نص للتلخيص');
      return;
    }

    setStatus('جاري التلخيص...');
    
    try {
      // Try multiple free summarization services
      let summaryText = '';
      
      // Try first service
      try {
        const response = await fetch('https://api.allorigins.win/get?url=' + encodeURIComponent('https://www.smmry.com/api?SM_API_INPUT=' + encodeURIComponent(text).substring(0, 4000)));
        const data = await response.json();
        if (data.contents) {
          summaryText = data.contents;
        }
      } catch (e) {
        console.log('First service failed');
      }
      
      // Try second service if first failed
      if (!summaryText) {
        try {
          const response = await fetch('https://api.allorigins.win/get?url=' + encodeURIComponent('https://www.smmry.com/api?SM_API_INPUT=' + encodeURIComponent(text).substring(0, 4000)));
          const data = await response.json();
          if (data.contents && data.contents.length > 10) {
            summaryText = data.contents;
          }
        } catch (e) {
          console.log('Second service failed');
        }
      }
      
      // Fallback to local summarization
      if (!summaryText) {
        summaryText = createLocalSummary(text);
      }
      
      setSummary(summaryText);
      setStatus('تم التلخيص بنجاح');
      
    } catch (err) {
      setSummary(createLocalSummary(text));
      setStatus('تم التلخيص محلياً');
    }
  };

  const createLocalSummary = (text) => {
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 10);
    
    // Arabic keywords for important sentences
    const importantWords = [
      'الهدف', 'النتيجة', 'الخاتمة', 'الملخص', 'الخلاصة', 'النتائج',
      'المطلوب', 'الشرح', 'التفسير', 'الخلاصة', 'الاستنتاج',
      'المهم', 'الأساسي', 'الأساسي', 'الأساسي',
      'الحل', 'الطريقة', 'المثال', 'التوضيح'
    ];
    
    const importantSentences = sentences.filter(sentence => 
      importantWords.some(word => sentence.includes(word))
    );
    
    if (importantSentences.length > 0) {
      return 'الملخص الرئيسي:\n' + importantSentences.slice(0, 5).join('\n') + '\n\n' +
             'النقاط المهمة:\n' + sentences.slice(0, 3).join('\n');
    } else {
      return 'الملخص:\n' + sentences.slice(0, 3).join('\n') + '\n\n' +
             'التفاصيل:\n' + sentences.slice(3, 6).join('\n');
    }
  };

  const clearTranscript = () => {
    setTranscript('');
    setInterimTranscript('');
    setSummary('');
    setCurrentSession('');
    setStatus('تم مسح النص');
  };

  return (
    <div className="voice-to-text-container">
      <div className="section-header">
        <h2>🎤 استخراج النصوص من الميكروفون</h2>
        <p>قم بتسجيل صوتك واستخراج النص وتلخيصه تلقائياً</p>
      </div>

      <div className="status-bar">
        <div className={`status-indicator ${isRecording ? 'recording' : ''} ${isListening ? 'listening' : ''}`}>
          {isRecording ? '🔴' : '⚫'} {status}
        </div>
        {currentSession && (
          <div className="timer">
            🕐 {currentSession}
          </div>
        )}
      </div>

      {error && (
        <div className="error-message">
          ❌ {error}
        </div>
      )}

      <div className="controls-section">
        <div className="main-controls">
          <button 
            className={`control-button record-button ${isRecording ? 'recording' : ''}`}
            onClick={isRecording ? stopRecording : startRecording}
            disabled={!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)}
          >
            {isRecording ? '⏹️ إيقاف التسجيل' : '🎤 بدء التسجيل'}
          </button>
          
          <button 
            className="control-button"
            onClick={() => summarizeText(transcript)}
            disabled={!transcript.trim()}
          >
            📝 تلخيص النص
          </button>
          
          <button 
            className="control-button"
            onClick={clearTranscript}
            disabled={!transcript.trim()}
          >
            🗑️ مسح النص
          </button>
        </div>

        {audioBlob && (
          <div className="audio-controls">
            <h3>الملف الصوتي</h3>
            <div className="audio-info">
              <input 
                type="text" 
                value={audioName}
                onChange={(e) => setAudioName(e.target.value)}
                placeholder="اسم الملف الصوتي"
                className="audio-name-input"
              />
              <audio controls src={audioUrl} className="audio-player" />
            </div>
            <button 
              className="control-button save-button"
              onClick={saveRecording}
            >
              💾 حفظ التسجيل
            </button>
          </div>
        )}
      </div>

      <div className="transcript-section">
        <h3>النص المستخرج</h3>
        <div className="transcript-display">
          {transcript}
          {interimTranscript && <span className="interim-text">{interimTranscript}</span>}
        </div>
      </div>

      {summary && (
        <div className="summary-section">
          <h3>الملخص</h3>
          <div className="summary-display">
            {summary}
          </div>
          <DocumentGenerator transcript={transcript} summary={summary} />
        </div>
      )}

      {recordings.length > 0 && (
        <div className="recordings-list">
          <h3>التسجيلات المحفوظة ({recordings.length})</h3>
          {recordings.map(recording => (
            <div key={recording.id} className="recording-item">
              <div className="recording-info">
                <h4>{recording.name}</h4>
                <p>التاريخ: {recording.timestamp}</p>
                <audio controls src={recording.url} className="audio-player-small" />
              </div>
              <button 
                className="delete-button"
                onClick={() => deleteRecording(recording.id)}
              >
                🗑️ حذف
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default VoiceToText;