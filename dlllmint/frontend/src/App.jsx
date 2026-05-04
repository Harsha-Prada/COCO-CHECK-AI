import React, { useState, useEffect, useRef } from 'react';
import { Camera, AlertCircle, CheckCircle, Leaf, MessageSquare, Send, X, ArrowLeft, RefreshCw, AlertTriangle, Shield, Zap, Eye, TreePalm, Image as ImageIcon } from 'lucide-react';
import { detectDisease, askAdvisor } from './api';
import diseasesData from '../../data/diseases.json';

const getLocalizedDiseaseName = (diseaseName, lang) => {
  if (!diseaseName || diseaseName === 'unknown' || diseaseName === 'not_coconut') return diseaseName;
  // Fallback to case-insensitive match if exact match not found
  if (lang === 'tamil') {
    if (diseasesData[diseaseName] && diseasesData[diseaseName].name_ta) {
      return diseasesData[diseaseName].name_ta;
    }
    const key = Object.keys(diseasesData).find(k => k.toLowerCase() === diseaseName.toLowerCase());
    if (key && diseasesData[key].name_ta) {
      return diseasesData[key].name_ta;
    }
  }
  return diseaseName;
};

// ===== Floating Coconut Elements Component =====
const FloatingElements = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none">
    {/* Floating coconuts and leaves */}
    <span className="absolute text-5xl md:text-[8rem] animate-float opacity-30" style={{ top: '8%', left: '5%' }}>🥥</span>
    <span className="absolute text-4xl md:text-[6rem] animate-float-slow opacity-25" style={{ top: '15%', right: '8%', animationDelay: '1s' }}>🌴</span>
    <span className="absolute text-6xl md:text-[7rem] animate-float-reverse opacity-20" style={{ top: '60%', left: '3%', animationDelay: '2s' }}>🍃</span>
    <span className="absolute text-5xl md:text-[6rem] animate-float opacity-30" style={{ top: '75%', right: '10%', animationDelay: '3s' }}>🥥</span>
    <span className="absolute text-3xl md:text-[5rem] animate-float-slow opacity-20" style={{ top: '40%', right: '3%', animationDelay: '0.5s' }}>🌿</span>
    <span className="absolute text-5xl md:text-[7rem] animate-float-reverse opacity-20" style={{ top: '30%', left: '8%', animationDelay: '1.5s' }}>🌴</span>

    {/* Gradient orbs */}
    <div className="absolute w-96 h-96 rounded-full bg-emerald-400/20 blur-[100px] -top-20 -left-20 animate-float-slow" />
    <div className="absolute w-80 h-80 rounded-full bg-teal-300/20 blur-[80px] -bottom-10 -right-10 animate-float" />
    <div className="absolute w-64 h-64 rounded-full bg-emerald-300/20 blur-[60px] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-float-reverse" />
  </div>
);

// ===== Animated Particle Dots =====
const ParticleDots = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none">
    {[...Array(20)].map((_, i) => (
      <div
        key={i}
        className="absolute w-1.5 h-1.5 rounded-full bg-emerald-500/40 animate-float"
        style={{
          top: `${Math.random() * 100}%`,
          left: `${Math.random() * 100}%`,
          animationDelay: `${Math.random() * 5}s`,
          animationDuration: `${4 + Math.random() * 4}s`,
        }}
      />
    ))}
  </div>
);

export default function App() {
  const [screen, setScreen] = useState('landing');
  const [selectedImage, setSelectedImage] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showChatbot, setShowChatbot] = useState(false);
  const [language, setLanguage] = useState('english');
  const [detectedDisease, setDetectedDisease] = useState(null);
  const [isUnknown, setIsUnknown] = useState(false);
  const [isNotCoconut, setIsNotCoconut] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [userInput, setUserInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const translations = {
    english: {
      appName: 'CocoCheck',
      tagline: 'AI-Powered Disease Detection',
      subtitle: 'Identify coconut tree diseases instantly using AI analysis',
      uploadBtn: 'Scan Coconut Tree',
      cameraBtn: 'Take Photo',
      galleryBtn: 'Upload Gallery',
      tip1: 'Good lighting', tip2: 'Clear focus', tip3: 'Full tree part view',
      analyzing: 'Analyzing Image...',
      detectBtn: 'Detect Disease',
      resTitle: 'Diagnosis Result',
      severity: 'Severity: High',
      chatBtn: 'Talk to AI Advisor',
      resetBtn: 'Scan Again',
      advisor: 'Agri-AI Advisor',
      welcome: (d) => `Hello! I detected ${d} on your coconut tree. How can I help?`,
      q1: '💊 How to treat this?',
      q2: '🛡️ Prevention tips?',
      inputPlh: 'Ask about treatment...',
      error: 'Connection error. Ensure server is running.',
      feat1Title: 'Instant Detection', feat1Desc: 'AI-powered analysis in seconds',
      feat2Title: 'Expert Advice', feat2Desc: 'Get treatment recommendations',
      feat3Title: '9 Diseases', feat3Desc: 'Comprehensive coverage',
      unknownTitle: 'Unable to Identify',
      unknownMessage: 'The image quality may be insufficient. Please upload a clear, well-lit photo of the affected area.',
      unknownRetry: 'Try Again',
      unknownTips: 'Tips for better results:',
      unknownTip1: '📸 Ensure good lighting',
      unknownTip2: '🍃 Focus on the affected area',
      unknownTip3: '📏 Get close enough to see details',
      notCoconutTitle: 'Kindly focus on the affected part.',
      notCoconutMessage: 'The affected area could not be identified.Please upload a clear, well-lit photo of the affected area.',
      notCoconutTip: 'Ensure good lighting and clear focus for accurate detection.',
      notCoconutRetry: 'Upload Another Photo',
    },
    tamil: {
      appName: 'தென்னை பரிசோதனை',
      tagline: 'AI மூலம் நோய் கண்டறிதல்',
      subtitle: 'AI பகுப்பாய்வு மூலம் தென்னை மர நோய்களைக் கண்டறியவும்',
      uploadBtn: 'மரத்தை ஸ்கேன் செய்க',
      cameraBtn: 'புகைப்படம் எடு',
      galleryBtn: 'கேலரியிலிருந்து எடு',
      tip1: 'நல்ல வெளிச்சம்', tip2: 'தெளிவான கவனம்', tip3: 'முழு பகுதி காட்சி',
      analyzing: 'படத்தை பகுப்பாய்வு செய்கிறது...',
      detectBtn: 'நோயைக் கண்டறி',
      resTitle: 'பரிசோதனை முடிவு',
      severity: 'தீவிரம்: அதிகம்',
      chatBtn: 'AI ஆலோசகரிடம் பேசு',
      resetBtn: 'மீண்டும் ஸ்கேன் செய்க',
      advisor: 'வேளாண் AI ஆலோசகர்',
      welcome: (d) => `வணக்கம்! உங்கள் தென்னை மரத்தில் ${d} கண்டறியப்பட்டது. நான் எப்படி உதவ முடியும்?`,
      q1: '💊 சிகிச்சை முறைகள்?',
      q2: '🛡️ தடுப்பு முறைகள்?',
      inputPlh: 'கேள்வியைக் கேளுங்கள்...',
      error: 'இணைப்பு தோல்வி. சர்வர் இயங்குகிறதா என பார்க்கவும்.',
      feat1Title: 'உடனடி கண்டறிதல்', feat1Desc: 'சில நொடிகளில் AI பகுப்பாய்வு',
      feat2Title: 'நிபுணர் ஆலோசனை', feat2Desc: 'சிகிச்சை பரிந்துரைகள்',
      feat3Title: '9 நோய்கள்', feat3Desc: 'முழுமையான கண்டறிதல்',
      unknownTitle: 'அடையாளம் காண இயலவில்லை',
      unknownMessage: 'படத்தின் தரம் போதுமானதாக இல்லை. பாதிக்கப்பட்ட பகுதியின் தெளிவான புகைப்படத்தை பதிவேற்றவும்.',
      unknownRetry: 'மீண்டும் முயற்சிக்கவும்',
      unknownTips: 'சிறந்த முடிவுகளுக்கான உதவிக்குறிப்புகள்:',
      unknownTip1: '📸 நல்ல வெளிச்சத்தை உறுதிப்படுத்தவும்',
      unknownTip2: '🍃 பாதிக்கப்பட்ட பகுதியில் கவனம் செலுத்தவும்',
      unknownTip3: '📏 விவரங்களைக் காண போதுமான அளவு நெருங்கவும்',
      notCoconutTitle: 'பாதிக்கப்பட்ட பகுதியில் கவனம் செலுத்தவும்.',
      notCoconutMessage: 'படத்தின் தரம் போதுமானதாக இல்லை. பாதிக்கப்பட்ட பகுதியின் தெளிவான புகைப்படத்தை பதிவேற்றவும்.',
      notCoconutTip: 'துல்லியமான கண்டறிதலுக்கு நல்ல வெளிச்சம் மற்றும் தெளிவான கவனம் உறுதிப்படுத்தவும்.',
      notCoconutRetry: 'மற்றொரு புகைப்படத்தை பதிவேற்றவும்',
    }
  };

  const t = translations[language];

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onload = (event) => {
        setSelectedImage(event.target.result);
        setScreen('upload');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDetect = async () => {
    setIsProcessing(true);
    try {
      const data = await detectDisease(imageFile);
      if (data.isNotCoconut) {
        setIsNotCoconut(true);
        setIsUnknown(false);
        setDetectedDisease('not_coconut');
        setScreen('result');
        setChatMessages([]);
      } else if (data.isUnknown) {
        setIsNotCoconut(false);
        setIsUnknown(true);
        setDetectedDisease('unknown');
        setScreen('result');
        setChatMessages([]);
      } else {
        setIsNotCoconut(false);
        setIsUnknown(false);
        setDetectedDisease(data.disease_name);
        setScreen('result');
        const localizedName = getLocalizedDiseaseName(data.disease_name, language);
        setChatMessages([{ role: 'ai', content: t.welcome(localizedName) }]);
      }
    } catch (err) {
      alert(`${t.error}\n\nDetails: ${err.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSendMessage = async (msgOverride = null) => {
    if (isUnknown || isNotCoconut) return;
    const text = msgOverride || userInput;
    if (!text.trim() || isChatLoading) return;
    const history = [...chatMessages, { role: 'user', content: text }];
    setChatMessages(history);
    setUserInput('');
    setIsChatLoading(true);
    try {
      const data = await askAdvisor(detectedDisease, text, language);
      setChatMessages([...history, { role: 'ai', content: data.answer }]);
    } catch (err) {
      setChatMessages([...history, { role: 'ai', content: `${t.error} ${err.message}` }]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleReset = () => {
    setSelectedImage(null);
    setImageFile(null);
    setDetectedDisease(null);
    setIsUnknown(false);
    setIsNotCoconut(false);
    setChatMessages([]);
    setScreen('landing');
    setShowChatbot(false);
  };

  // ===== RENDER =====
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-emerald-500/30 overflow-x-hidden">

      {/* ==================== LANDING SCREEN ==================== */}
      {screen === 'landing' && (
        <div className="min-h-screen relative flex flex-col items-center justify-center p-6 bg-gradient-to-br from-emerald-50 via-teal-50 to-slate-100">
          <FloatingElements />
          <ParticleDots />

          {/* Language Toggle */}
          <div className="absolute top-6 right-6 z-20 glass rounded-full p-1 flex shadow-sm">
            {['english', 'tamil'].map(l => (
              <button
                key={l}
                onClick={() => setLanguage(l)}
                className={`px-5 py-2.5 rounded-full text-xs font-bold tracking-wide transition-all duration-300 ${language === l
                  ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-lg shadow-emerald-500/30'
                  : 'text-emerald-700/70 hover:text-emerald-900'
                  }`}
              >
                {l === 'english' ? 'EN' : 'தமிழ்'}
              </button>
            ))}
          </div>

          {/* Hero Content */}
          <div className="relative z-10 flex flex-col items-center max-w-lg">
            {/* Logo */}
            <div className="relative mb-8 animate-slide-up">
              <div className="absolute inset-0 w-28 h-28 bg-emerald-500/20 rounded-3xl blur-xl animate-pulse-glow" />
              <div className="w-28 h-28 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-3xl flex items-center justify-center shadow-2xl shadow-emerald-500/30 relative">
                <Leaf className="w-14 h-14 text-white drop-shadow-md" />
              </div>
            </div>

            {/* Title */}
            <h1 className="text-6xl md:text-7xl font-black tracking-tight text-center mb-3 animate-slide-up" style={{ animationDelay: '0.1s', opacity: 0 }}>
              <span className="bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-800 bg-clip-text text-transparent drop-shadow-sm">
                {t.appName}
              </span>
            </h1>

            {/* Tagline with shimmer */}
            <div className="animate-slide-up" style={{ animationDelay: '0.2s', opacity: 0 }}>
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-emerald-800 text-xs font-semibold tracking-wider uppercase mb-6 shadow-sm">
                <Zap size={12} className="text-emerald-600" />
                {t.tagline}
              </span>
            </div>

            <p className="text-slate-600 font-medium text-center text-sm md:text-base mb-10 max-w-sm animate-slide-up" style={{ animationDelay: '0.3s', opacity: 0 }}>
              {t.subtitle}
            </p>

            {/* CTA Button */}
            {/* CTA Buttons */}
            <div className="w-full max-w-xs flex flex-col gap-3 animate-slide-up" style={{ animationDelay: '0.4s', opacity: 0 }}>
              {/* Camera Button */}
              <label className="w-full cursor-pointer group">
                <input type="file" accept="image/*" capture="environment" onChange={handleImageSelect} className="hidden" />
                <div className="relative bg-gradient-to-r from-emerald-500 to-emerald-600 text-white py-4 rounded-2xl flex items-center justify-center gap-3 font-bold text-base md:text-lg shadow-xl shadow-emerald-500/25 btn-glow overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent shimmer" />
                  <Camera size={22} className="relative z-10 drop-shadow-sm" />
                  <span className="relative z-10">{t.cameraBtn}</span>
                </div>
              </label>

              {/* Gallery Button */}
              <label className="w-full cursor-pointer group">
                <input type="file" accept="image/*" onChange={handleImageSelect} className="hidden" />
                <div className="relative bg-white border border-emerald-100 text-emerald-600 hover:bg-emerald-50 py-4 rounded-2xl flex items-center justify-center gap-3 font-bold text-base md:text-lg shadow-sm transition-all btn-glow overflow-hidden">
                  <ImageIcon size={22} className="relative z-10" />
                  <span className="relative z-10">{t.galleryBtn}</span>
                </div>
              </label>
            </div>

            {/* Feature Cards */}
            <div className="grid grid-cols-3 gap-3 mt-12 w-full max-w-sm animate-slide-up" style={{ animationDelay: '0.6s', opacity: 0 }}>
              {[
                { icon: <Zap size={18} />, title: t.feat1Title, desc: t.feat1Desc },
                { icon: <Shield size={18} />, title: t.feat2Title, desc: t.feat2Desc },
                { icon: <Eye size={18} />, title: t.feat3Title, desc: t.feat3Desc },
              ].map((f, i) => (
                <div key={i} className="glass rounded-2xl p-4 text-center group hover:bg-white/80 transition-all duration-300 shadow-sm hover:shadow-md">
                  <div className="text-emerald-600 mx-auto mb-2 flex justify-center group-hover:scale-110 transition-transform">{f.icon}</div>
                  <p className="text-emerald-900 text-[10px] font-bold uppercase tracking-wider mb-1">{f.title}</p>
                  <p className="text-slate-500 text-[9px]">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================== UPLOAD SCREEN ==================== */}
      {screen === 'upload' && (
        <div className="min-h-screen relative bg-gradient-to-br from-emerald-50 via-slate-50 to-teal-50 p-6 flex flex-col">
          <FloatingElements />

          <div className="relative z-10 max-w-md mx-auto w-full flex-1 flex flex-col">
            {/* Back Button */}
            <button onClick={handleReset} className="self-start mb-6 p-3 glass rounded-2xl text-emerald-700 hover:text-emerald-900 transition-colors animate-fade-in shadow-sm hover:shadow-md bg-white/50">
              <ArrowLeft size={22} />
            </button>

            {/* Image Preview */}
            <div className="relative rounded-3xl overflow-hidden shadow-2xl shadow-emerald-500/20 mb-8 animate-scale-in bg-white p-2">
              <div className="w-full relative rounded-2xl overflow-hidden aspect-square">
                <div className="absolute inset-0 rounded-2xl ring-2 ring-emerald-500/20 z-10 pointer-events-none" />
                <img src={selectedImage} className="w-full h-full object-cover" alt="Preview" />

                {/* Processing Overlay */}
                {isProcessing && (
                  <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-md flex flex-col items-center justify-center text-white text-center z-20">
                    {/* Scanning Line */}
                    <div className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent animate-scanning z-30" />
                    <div className="relative">
                      <div className="w-20 h-20 rounded-full border-4 border-emerald-500/30 border-t-emerald-400 animate-spin mb-6" />
                      <div className="absolute inset-0 w-20 h-20 rounded-full border-4 border-transparent border-b-teal-300/80 animate-spin-slow" />
                    </div>
                    <p className="text-lg font-bold tracking-widest text-emerald-300 drop-shadow-md">{t.analyzing}</p>
                    <div className="flex gap-1 mt-3">
                      {[0, 1, 2].map(i => (
                        <div key={i} className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce-soft" style={{ animationDelay: `${i * 0.15}s` }} />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Tips */}
            <div className="flex gap-2 mb-6 animate-slide-up" style={{ animationDelay: '0.2s', opacity: 0 }}>
              {[t.tip1, t.tip2, t.tip3].map((tip, i) => (
                <div key={i} className="flex-1 glass bg-white/60 rounded-xl py-2.5 px-3 text-center shadow-sm">
                  <p className="text-[10px] font-bold text-emerald-800">{tip}</p>
                </div>
              ))}
            </div>

            {/* Detect Button */}
            <button
              onClick={handleDetect}
              disabled={isProcessing}
              className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 text-white py-5 rounded-2xl text-lg font-bold shadow-2xl shadow-emerald-500/25 btn-glow disabled:opacity-50 disabled:cursor-not-allowed relative overflow-hidden animate-slide-up"
              style={{ animationDelay: '0.3s', opacity: 0 }}
            >
              <div className="absolute inset-0 shimmer bg-white/10" />
              <span className="relative z-10 tracking-wide">{t.detectBtn}</span>
            </button>
          </div>
        </div>
      )}

      {/* ==================== RESULT SCREEN ==================== */}
      {screen === 'result' && (
        <div className="min-h-screen relative bg-gradient-to-br from-emerald-50 to-slate-100 p-6 flex flex-col">
          <FloatingElements />

          <div className="relative z-10 max-w-md mx-auto w-full flex-1 flex flex-col">

            {/* ===== NOT COCONUT (Purple/Violet) ===== */}
            {isNotCoconut ? (
              <div className="flex-1 flex flex-col justify-center animate-slide-up">
                <div className="text-center mb-8">
                  <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-2xl shadow-purple-500/30 mb-6">
                    <AlertTriangle size={36} className="text-white drop-shadow-md" />
                  </div>
                  <h2 className="text-3xl font-black text-slate-800 mb-2">{t.notCoconutTitle}</h2>
                  <div className="w-16 h-1 bg-gradient-to-r from-violet-500 to-purple-500 mx-auto rounded-full" />
                </div>

                <div className="glass bg-white/80 rounded-3xl p-8 mb-6 border-l-4 border-violet-500 animate-scale-in shadow-md" style={{ animationDelay: '0.2s', opacity: 0 }}>
                  <p className="text-slate-600 font-medium text-sm leading-relaxed mb-4">{t.notCoconutMessage}</p>
                  <div className="bg-violet-50 rounded-2xl p-4 border border-violet-100">
                    <p className="text-xs text-violet-800 font-bold">💡 {t.notCoconutTip}</p>
                  </div>
                </div>

                <button onClick={handleReset} className="w-full bg-gradient-to-r from-violet-500 to-purple-600 text-white py-5 rounded-2xl text-lg font-bold shadow-2xl shadow-purple-500/25 btn-glow animate-slide-up" style={{ animationDelay: '0.4s', opacity: 0 }}>
                  {t.notCoconutRetry}
                </button>
              </div>

            ) : isUnknown ? (
              /* ===== UNKNOWN DISEASE (Amber/Orange) ===== */
              <div className="flex-1 flex flex-col justify-center animate-slide-up">
                <div className="text-center mb-8">
                  <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-2xl shadow-amber-500/30 mb-6">
                    <AlertTriangle size={36} className="text-white drop-shadow-md" />
                  </div>
                  <h2 className="text-3xl font-black text-slate-800 mb-2">{t.unknownTitle}</h2>
                  <div className="w-16 h-1 bg-gradient-to-r from-amber-400 to-orange-500 mx-auto rounded-full" />
                </div>

                <div className="glass bg-white/80 rounded-3xl p-8 mb-6 border-l-4 border-amber-500 animate-scale-in shadow-md" style={{ animationDelay: '0.2s', opacity: 0 }}>
                  <p className="text-slate-600 font-medium text-sm leading-relaxed mb-4">{t.unknownMessage}</p>
                  <div className="bg-amber-50 rounded-2xl p-4 border border-amber-100">
                    <p className="font-bold text-amber-800 text-xs uppercase tracking-wider mb-3">{t.unknownTips}</p>
                    <div className="space-y-1.5 text-xs font-medium text-amber-700/80">
                      <p>{t.unknownTip1}</p>
                      <p>{t.unknownTip2}</p>
                      <p>{t.unknownTip3}</p>
                    </div>
                  </div>
                </div>

                <button onClick={handleReset} className="w-full bg-gradient-to-r from-amber-400 to-orange-500 text-white py-5 rounded-2xl text-lg font-bold shadow-2xl shadow-amber-500/25 btn-glow animate-slide-up" style={{ animationDelay: '0.4s', opacity: 0 }}>
                  {t.unknownRetry}
                </button>
              </div>

            ) : (
              /* ===== DISEASE DETECTED (Success) ===== */
              <div className="flex-1 flex flex-col justify-center animate-slide-up">
                <div className="text-center mb-8">
                  <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-2xl shadow-emerald-500/30 mb-6 animate-pulse-glow">
                    <CheckCircle size={36} className="text-white drop-shadow-md" />
                  </div>
                  <h2 className="text-2xl font-bold text-slate-500 mb-2">{t.resTitle}</h2>
                  <div className="w-16 h-1 bg-gradient-to-r from-emerald-400 to-teal-400 mx-auto rounded-full" />
                </div>

                {/* Disease Card */}
                <div className="glass bg-white/80 rounded-3xl p-8 mb-6 border-l-4 border-rose-500 animate-scale-in relative overflow-hidden shadow-md" style={{ animationDelay: '0.2s', opacity: 0 }}>
                  <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                  <h3 className="text-3xl font-black text-rose-600 mb-4 leading-tight break-words uppercase relative z-10 drop-shadow-sm">
                    {getLocalizedDiseaseName(detectedDisease, language)}
                  </h3>
                  <div className="inline-flex items-center gap-2 py-2 px-4 bg-rose-50 text-rose-600 rounded-full text-xs font-bold uppercase tracking-widest border border-rose-100">
                    <AlertCircle size={14} /> {t.severity}
                  </div>
                </div>

                {/* Action Buttons */}
                <button
                  onClick={() => setShowChatbot(true)}
                  className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white py-5 rounded-2xl text-lg font-bold shadow-2xl shadow-blue-500/25 flex items-center justify-center gap-3 mb-4 btn-glow animate-slide-up"
                  style={{ animationDelay: '0.4s', opacity: 0 }}
                >
                  <MessageSquare size={22} className="drop-shadow-md" /> {t.chatBtn}
                </button>

                <button
                  onClick={handleReset}
                  className="w-full py-4 text-emerald-600 font-bold glass bg-white/40 shadow-sm rounded-2xl hover:bg-white/80 transition-all animate-slide-up"
                  style={{ animationDelay: '0.5s', opacity: 0 }}
                >
                  {t.resetBtn}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== CHAT OVERLAY ==================== */}
      {showChatbot && !isUnknown && !isNotCoconut && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-end justify-center animate-fade-in">
          <div className="bg-white w-full max-w-xl h-[92vh] rounded-t-[3rem] shadow-2xl flex flex-col overflow-hidden border-t border-slate-100 animate-slide-up">
            {/* Chat Header */}
            <div className="px-8 py-6 flex items-center justify-between border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-500/30">
                  <MessageSquare size={22} />
                </div>
                <div>
                  <h4 className="font-bold text-lg text-slate-800 leading-none">{t.advisor}</h4>
                  <p className="text-emerald-600 font-medium text-xs mt-1">Online</p>
                </div>
              </div>
              <button onClick={() => setShowChatbot(false)} className="p-3 bg-white border border-slate-100 rounded-2xl text-slate-400 hover:text-slate-700 hover:bg-slate-50 shadow-sm transition-colors">
                <X size={20} />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 no-scrollbar bg-slate-50/30">
              {chatMessages.map((m, i) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-slide-up`}>
                  <div className={`max-w-[85%] p-5 rounded-3xl text-sm leading-relaxed font-medium ${m.role === 'user'
                    ? 'bg-gradient-to-br from-emerald-500 to-emerald-600 text-white rounded-tr-lg shadow-md shadow-emerald-500/20'
                    : 'bg-white border border-slate-100 shadow-sm text-slate-700 rounded-tl-lg'
                    }`}>
                    {m.content}
                  </div>
                </div>
              ))}
              {isChatLoading && (
                <div className="flex justify-start animate-fade-in">
                  <div className="bg-white border border-slate-100 shadow-sm p-5 rounded-3xl rounded-tl-lg flex gap-1.5">
                    {[0, 1, 2].map(i => (
                      <div key={i} className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce-soft" style={{ animationDelay: `${i * 0.15}s` }} />
                    ))}
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Chat Input */}
            <div className="p-6 border-t border-slate-100 bg-white">
              <div className="flex gap-2 overflow-x-auto pb-4 no-scrollbar">
                {[t.q1, t.q2].map((opt, i) => (
                  <button key={i} onClick={() => handleSendMessage(opt)} className="whitespace-nowrap px-5 py-2.5 bg-emerald-50 border border-emerald-100 text-emerald-700 text-xs font-bold rounded-full hover:bg-emerald-100 transition-all shadow-sm">
                    {opt}
                  </button>
                ))}
              </div>
              <form className="flex gap-3" onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }}>
                <input
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  placeholder={t.inputPlh}
                  className="flex-1 bg-slate-50 border border-slate-200 shadow-inner rounded-2xl px-5 py-4 text-sm text-slate-800 placeholder-slate-400 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500/50 transition-all"
                />
                <button type="submit" disabled={!userInput.trim() || isChatLoading} className="bg-gradient-to-br from-emerald-500 to-emerald-600 text-white p-4 rounded-2xl shadow-lg shadow-emerald-500/20 disabled:opacity-50 btn-glow">
                  <Send size={20} />
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}