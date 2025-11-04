import React, { useState } from 'react';
import DigitalClock from './components/DigitalClock';
import DateDisplay from './components/DateDisplay';
import ImageToPdfConverter from './components/ImageToPdfConverter';
import PdfReader from './components/PdfReader';
import PdfResizer from './components/PdfResizer';
import VoiceToText from './components/VoiceToText';
import DatabaseManagerComponent from './components/DatabaseManager';
import AIManagerComponent from './components/AIManager';
import QuestionGenerator from './components/QuestionGenerator';
import MindMapCreator from './components/MindMapCreator';
import TextToSpeech from './components/TextToSpeech';
import FileManager from './components/FileManager';
import { 
  ClockIcon, 
  ImageToPdfIcon, 
  PdfReaderIcon, 
  PdfCompressorIcon, 
  VoiceToTextIcon, 
  DatabaseIcon, 
  AIcon, 
  QuestionGeneratorIcon,
  MindMapCreatorIcon,
  TextToSpeechIcon, 
  FileManagerIcon,
  MedoLogo 
} from './components/Icons';
import './App.css';

function App() {
  const [activeCard, setActiveCard] = useState(null);

  const cards = [
    { 
      id: 'clock', 
      title: 'الساعة والتاريخ', 
      icon: ClockIcon, 
      component: 'clock',
      description: 'عرض الوقت والتاريخ الحالي',
      color: 'from-amber-500 to-orange-600'
    },
    { 
      id: 'converter', 
      title: 'تحويل الصور إلى PDF', 
      icon: ImageToPdfIcon, 
      component: 'converter',
      description: 'تحويل الصور إلى ملفات PDF عالية الجودة',
      color: 'from-blue-500 to-indigo-600'
    },
    { 
      id: 'reader', 
      title: 'قارئ PDF', 
      icon: PdfReaderIcon, 
      component: 'reader',
      description: 'قراءة وعرض ملفات PDF',
      color: 'from-green-500 to-emerald-600'
    },
    { 
      id: 'resizer', 
      title: 'ضغط PDF', 
      icon: PdfCompressorIcon, 
      component: 'resizer',
      description: 'ضغط وتقليل حجم ملفات PDF',
      color: 'from-purple-500 to-violet-600'
    },
    { 
      id: 'voice', 
      title: 'استخراج النص من الصوت', 
      icon: VoiceToTextIcon, 
      component: 'voice',
      description: 'تحويل التسجيلات الصوتية إلى نص',
      color: 'from-pink-500 to-rose-600'
    },
    { 
      id: 'database', 
      title: 'قاعدة البيانات المتقدمة', 
      icon: DatabaseIcon, 
      component: 'database',
      description: 'إدارة وتخزين البيانات بشكل متقدم',
      color: 'from-cyan-500 to-teal-600'
    },
    { 
      id: 'ai', 
      title: 'مساعد الذكاء الاصطناعي', 
      icon: AIcon, 
      component: 'ai',
      description: 'مساعد ذكي لتحليل المحتوى وحل المشاكل',
      color: 'from-indigo-500 to-purple-600'
    },
    { 
      id: 'questions', 
      title: 'مولد الأسئلة التفاعلي', 
      icon: QuestionGeneratorIcon, 
      component: 'questions',
      description: 'إنشاء أسئلة تفاعلية وثابتة من الصور والملفات',
      color: 'from-yellow-500 to-orange-600'
    },
    { 
      id: 'mindmap', 
      title: 'صانع الخرائط الذهنية', 
      icon: MindMapCreatorIcon, 
      component: 'mindmap',
      description: 'إنشاء خرائط ذهنية منظمة من الصور وملفات PDF',
      color: 'from-teal-500 to-cyan-600'
    },
    { 
      id: 'texttospeech', 
      title: 'محول النص إلى صوت', 
      icon: TextToSpeechIcon, 
      component: 'texttospeech',
      description: 'تحويل النص والصور وملفات PDF إلى ملفات صوتية بصيغ حديثة',
      color: 'from-lime-500 to-green-600'
    },
    { 
      id: 'filemanager', 
      title: 'إدارة الملفات المتقدمة', 
      icon: FileManagerIcon, 
      component: 'filemanager',
      description: 'رفع وإدارة وحفظ وتحليل الملفات بالذكاء الاصطناعي',
      color: 'from-slate-500 to-gray-600'
    }
  ];

  const renderActiveComponent = (componentType) => {
    switch (componentType) {
      case 'converter':
        return <ImageToPdfConverter />;
      case 'reader':
        return <PdfReader />;
      case 'resizer':
        return <PdfResizer />;
      case 'voice':
        return <VoiceToText />;
      case 'database':
        return <DatabaseManagerComponent />;
      case 'ai':
        return <AIManagerComponent />;
      case 'questions':
        return <QuestionGenerator />;
      case 'mindmap':
        return <MindMapCreator />;
      case 'texttospeech':
        return <TextToSpeech />;
      case 'filemanager':
        return <FileManager />;
      case 'clock':
      default:
        return (
          <div className="time-date-modern">
            <DigitalClock />
            <DateDisplay />
          </div>
        );
    }
  };

  const openCard = (card) => {
    setActiveCard(card);
  };

  const closeCard = () => {
    setActiveCard(null);
  };

  return (
    <div className="App">
      {/* Header */}
      <div className="header-modern">
        <div className="logo-container">
          <MedoLogo className="medo-logo" />
          <h1 className="site-title">Medo.Ai</h1>
        </div>
        <div className="developer-info-modern">
          <strong>المطور:</strong> محمود محمد محمود أبو الفتوح أحمد العزيري
        </div>
      </div>
      
      {/* Cards Grid */}
      {!activeCard ? (
        <div className="cards-container">
          <h2 className="cards-title">أقسام الموقع</h2>
          <div className="cards-grid">
            {cards.map((card) => {
              const IconComponent = card.icon;
              return (
                <div
                  key={card.id}
                  className="feature-card"
                  onClick={() => openCard(card)}
                >
                  <div className={`card-icon-bg ${card.color}`}>
                    <IconComponent className="card-icon" />
                  </div>
                  <h3 className="card-title">{card.title}</h3>
                  <p className="card-description">{card.description}</p>
                  <div className="card-arrow">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="arrow-icon">
                      <path d="M9 18l6-6-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Active Card Modal */
        <div className="card-modal-overlay" onClick={closeCard}>
          <div className="card-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-section">
                <div className={`modal-icon-bg ${activeCard.color}`}>
                  <activeCard.icon className="modal-icon" />
                </div>
                <div>
                  <h2 className="modal-title">{activeCard.title}</h2>
                  <p className="modal-description">{activeCard.description}</p>
                </div>
              </div>
              <button className="close-button" onClick={closeCard}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" strokeWidth="2"/>
                  <line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" strokeWidth="2"/>
                </svg>
              </button>
            </div>
            <div className="modal-content">
              {renderActiveComponent(activeCard.component)}
            </div>
          </div>
        </div>
      )}
      
      {/* Footer */}
      <div className="footer-modern">
        <p>© 2025 Medo.Ai - جميع الحقوق محفوظة</p>
      </div>
    </div>
  );
}

export default App;
