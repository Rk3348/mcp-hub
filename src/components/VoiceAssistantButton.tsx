import React, { useState } from 'react';
import { Volume2, VolumeX, Sparkles } from 'lucide-react';
import { Language } from '../utils/translations';

interface VoiceAssistantButtonProps {
  language: Language;
  textToSpeak?: string;
}

export const VoiceAssistantButton: React.FC<VoiceAssistantButtonProps> = ({ language, textToSpeak }) => {
  const [isSpeaking, setIsSpeaking] = useState(false);

  const handleSpeak = () => {
    if (!('speechSynthesis' in window)) {
      alert('Speech synthesis is not supported in your browser.');
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const defaultTexts: Record<Language, string> = {
      en: "Welcome to AgriConnect Government MCP Hub. Check live mandi prices across Maharashtra, sell directly to bulk buyers with secure escrow, or join farmer cooperative pools for better prices.",
      hi: "एग्रीकनेक्ट सरकारी पोर्टल में आपका स्वागत है। महाराष्ट्र भर में लाइव मंडी भाव देखें, एस्क्रो सुरक्षा के साथ सीधे थोक खरीदारों को अपनी फसल बेचें, या बेहतर मुनाफे के लिए किसान समूह (कोऑपरेटिव) में शामिल हों।",
      mr: "अॅग्रीकनेक्ट शासकीय पोर्टलवर आपले स्वागत आहे. महाराष्ट्रातील विविध बाजार समितींचे लाईक भाव तपासा, एस्क्रो सुरक्षिततेसह थेट खरेदीदारांना शेतमाल विका, किंवा अधिक नफ्यासाठी शेतकरी गटात (कोऑपरेटिव्ह) सहभागी व्हा."
    };

    const text = textToSpeak || defaultTexts[language];
    const utterance = new SpeechSynthesisUtterance(text);
    
    if (language === 'hi') {
      utterance.lang = 'hi-IN';
    } else if (language === 'mr') {
      utterance.lang = 'mr-IN';
    } else {
      utterance.lang = 'en-IN';
    }

    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
  };

  return (
    <button
      onClick={handleSpeak}
      title={isSpeaking ? "Stop Voice Assistant" : "Listen in Audio"}
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition shadow-xs cursor-pointer ${
        isSpeaking
          ? 'bg-amber-500 text-white animate-pulse'
          : 'bg-[#eaf4ee] text-[#036c42] hover:bg-[#d8edd0] border border-[#036c42]/20'
      }`}
    >
      {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
      <span className="hidden sm:inline">
        {isSpeaking ? (language === 'hi' ? 'बोलना बंद करें' : language === 'mr' ? 'आवाज थांबवा' : 'Stop Audio') : (language === 'hi' ? 'ऑडियो सुनें' : language === 'mr' ? 'ऑडिओ ऐका' : 'Voice Guide')}
      </span>
      <Sparkles className="w-3 h-3 text-amber-500" />
    </button>
  );
};
