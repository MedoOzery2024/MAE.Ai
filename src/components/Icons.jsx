import React from 'react';

export const ClockIcon = ({ className }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className={className}>
    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
    <path d="M12 6v6l4 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

export const ImageToPdfIcon = ({ className }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <polyline points="14,2 14,8 20,8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <image x="8" y="12" width="8" height="6" style={{fill: 'currentColor'}}/>
    <path d="M10 9l1 1 2-2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

export const PdfReaderIcon = ({ className }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <polyline points="14,2 14,8 20,8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <rect x="8" y="12" width="8" height="8" fill="currentColor" opacity="0.7"/>
    <rect x="8" y="12" width="3" height="8" fill="currentColor"/>
    <circle cx="17" cy="17" r="1" fill="currentColor"/>
  </svg>
);

export const PdfCompressorIcon = ({ className }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <polyline points="14,2 14,8 20,8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M7 15l2 2 2-2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M7 11l2 2 2-2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

export const VoiceToTextIcon = ({ className }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className={className}>
    <rect x="9" y="2" width="6" height="12" rx="2" ry="2" stroke="currentColor" strokeWidth="2"/>
    <line x1="12" y1="14" x2="12" y2="20" stroke="currentColor" strokeWidth="2"/>
    <line x1="8" y1="20" x2="16" y2="20" stroke="currentColor" strokeWidth="2"/>
    <line x1="10" y1="18" x2="14" y2="18" stroke="currentColor" strokeWidth="2"/>
    <path d="M19 11a7 7 0 0 1-14 0" stroke="currentColor" strokeWidth="2"/>
    <path d="M12 19v3" stroke="currentColor" strokeWidth="2"/>
  </svg>
);

export const DatabaseIcon = ({ className }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className={className}>
    <ellipse cx="12" cy="5" rx="9" ry="3" stroke="currentColor" strokeWidth="2"/>
    <path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5" stroke="currentColor" strokeWidth="2"/>
    <path d="M3 12c0 1.66 4.03 3 9 3s9-1.34 9-3" stroke="currentColor" strokeWidth="2"/>
  </svg>
);

export const AIcon = ({ className }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className={className}>
    <circle cx="12" cy="8" r="2" stroke="currentColor" strokeWidth="2"/>
    <path d="M12 14v8" stroke="currentColor" strokeWidth="2"/>
    <circle cx="6" cy="8" r="1" fill="currentColor"/>
    <circle cx="18" cy="8" r="1" fill="currentColor"/>
    <path d="M6 16c-1-1-1-3-1-5s0-4 1-5" stroke="currentColor" strokeWidth="2"/>
    <path d="M18 16c1-1 1-3 1-5s0-4-1-5" stroke="currentColor" strokeWidth="2"/>
    <path d="M8 12c0 1-1 2-2 3s-1 2 0 3 1 2 2 3" stroke="currentColor" strokeWidth="2"/>
    <path d="M16 12c0 1 1 2 2 3s1 2 0 3-1 2-2 3" stroke="currentColor" strokeWidth="2"/>
  </svg>
);

export const QuestionGeneratorIcon = ({ className }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className={className}>
    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
    <path d="M9 9h6v6H9z" stroke="currentColor" strokeWidth="1.5"/>
    <circle cx="9" cy="9" r="1" fill="currentColor"/>
    <circle cx="15" cy="9" r="1" fill="currentColor"/>
    <circle cx="12" cy="15" r="1" fill="currentColor"/>
    <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4" stroke="currentColor" strokeWidth="1.5"/>
  </svg>
);

export const MindMapCreatorIcon = ({ className }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className={className}>
    <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2"/>
    <circle cx="6" cy="6" r="2" stroke="currentColor" strokeWidth="2"/>
    <circle cx="18" cy="6" r="2" stroke="currentColor" strokeWidth="2"/>
    <circle cx="6" cy="18" r="2" stroke="currentColor" strokeWidth="2"/>
    <circle cx="18" cy="18" r="2" stroke="currentColor" strokeWidth="2"/>
    <path d="M9 6h6" stroke="currentColor" strokeWidth="2"/>
    <path d="M9 18h6" stroke="currentColor" strokeWidth="2"/>
    <path d="M6 9v6" stroke="currentColor" strokeWidth="2"/>
    <path d="M18 9v6" stroke="currentColor" strokeWidth="2"/>
    <path d="M8.5 7.5L11 10" stroke="currentColor" strokeWidth="2"/>
    <path d="M15.5 7.5L13 10" stroke="currentColor" strokeWidth="2"/>
    <path d="M8.5 16.5L11 14" stroke="currentColor" strokeWidth="2"/>
    <path d="M15.5 16.5L13 14" stroke="currentColor" strokeWidth="2"/>
  </svg>
);

export const TextToSpeechIcon = ({ className }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M12 2V22" stroke="currentColor" strokeWidth="2"/>
    <path d="M7 7H15C16.1 7 17 7.9 17 9V15C17 16.1 16.1 17 15 17H7C5.9 17 5 16.1 5 15V9C5 7.9 5.9 7 7 7Z" stroke="currentColor" strokeWidth="2"/>
    <path d="M19 10V12C19 15.9 15.9 19 12 19S5 15.9 5 12V10" stroke="currentColor" strokeWidth="2"/>
    <path d="M12 19V22" stroke="currentColor" strokeWidth="2"/>
  </svg>
);

export const FileManagerIcon = ({ className }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <polyline points="14,2 14,8 20,8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M8 13h2v2H8zM8 17h2v2H8zM12 13h4v2h-4zM12 17h4v2h-4z" fill="currentColor"/>
    <path d="M8 9h2v2H8zM12 9h2v2h-2z" fill="currentColor" opacity="0.7"/>
  </svg>
);

export const MedoLogo = ({ className }) => (
  <svg width="40" height="40" viewBox="0 0 64 64" className={className}>
    <defs>
      <linearGradient id="documentGradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style="stop-color:#d4af37;stop-opacity:1" />
        <stop offset="50%" style="stop-color:#f4d03f;stop-opacity:1" />
        <stop offset="100%" style="stop-color:#b8860b;stop-opacity:1" />
      </linearGradient>
      <linearGradient id="goldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFD700"/>
        <stop offset="50%" stopColor="#FFA500"/>
        <stop offset="100%" stopColor="#FF8C00"/>
      </linearGradient>
    </defs>
    
    <!-- Background Circle -->
    <circle cx="32" cy="32" r="30" fill="#0a0a0a" stroke="url(#goldGradient)" stroke-width="2"/>
    
    <!-- Document Shape -->
    <rect x="16" y="12" width="32" height="40" rx="4" fill="#0a0a0a" stroke="#d4af37" stroke-width="2"/>
    
    <!-- Document Fold -->
    <path d="M44 12L48 16L44 20V12Z" fill="url(#goldGradient)"/>
    
    <!-- Document Lines -->
    <rect x="20" y="22" width="24" height="2" fill="#d4af37" rx="1"/>
    <rect x="20" y="28" width="18" height="2" fill="#d4af37" rx="1"/>
    <rect x="20" y="34" width="20" height="2" fill="#d4af37" rx="1"/>
    <rect x="20" y="40" width="16" height="2" fill="#d4af37" rx="1"/>
    
    <!-- AI Brain Symbol -->
    <circle cx="32" cy="38" r="8" fill="none" stroke="#d4af37" stroke-width="2"/>
    <circle cx="32" cy="38" r="3" fill="#d4af37"/>
    
    <!-- AI Connections -->
    <circle cx="28" cy="34" r="1.5" fill="#d4af37"/>
    <circle cx="36" cy="34" r="1.5" fill="#d4af37"/>
    <circle cx="30" cy="42" r="1.5" fill="#d4af37"/>
    <circle cx="34" cy="42" r="1.5" fill="#d4af37"/>
  </svg>
);
