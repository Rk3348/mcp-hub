import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  Send,
  Paperclip,
  Camera,
  CheckCircle,
  Tag,
  ThumbsUp,
  RotateCcw,
  Sparkles,
  Phone,
  Mic,
  X,
  Clock,
  ShieldCheck,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { ChatMessage, ScreenId } from '../../types';
import { INITIAL_MESSAGES } from '../../data/mockData';

interface NegotiationChatProps {
  setCurrentScreen: (screen: ScreenId) => void;
  farmerName?: string;
  farmerLocation?: string;
  farmerAvatar?: string;
}

export const NegotiationChat: React.FC<NegotiationChatProps> = ({
  setCurrentScreen,
  farmerName = '',
  farmerLocation = 'Nashik, MH',
  farmerAvatar,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [inputText, setInputText] = useState('');
  const [isCounterModalOpen, setIsCounterModalOpen] = useState(false);
  const [counterPrice, setCounterPrice] = useState(33);
  const [isRecording, setIsRecording] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const defaultAvatar = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80';
  const activeAvatar = farmerAvatar !== undefined ? farmerAvatar : defaultAvatar;

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = () => {
    if (!inputText.trim()) return;

    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      conversationId: 'conv-freshfoods',
      senderId: 'buyer-1',
      senderName: 'Fresh Foods Pvt Ltd',
      senderRole: 'buyer',
      text: inputText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isSentByMe: true,
    };

    setMessages((prev) => [...prev, newMsg]);
    setInputText('');

    // Simulate smart auto-reply from farmer after 1.5s
    setTimeout(() => {
      const replies = [
        "Sounds fair! We can arrange crate loading at our Lasalgaon farm gate.",
        "Got your message. Let me prepare the APMC gate inspection pass for your pickup.",
        "Sure, I'll ensure moisture levels are below 10% and packed in sanitized crates.",
      ];
      const randomReply = replies[Math.floor(Math.random() * replies.length)];

      const autoReply: ChatMessage = {
        id: `msg-reply-${Date.now()}`,
        conversationId: 'conv-freshfoods',
        senderId: 'farmer-rajesh',
        senderName: farmerName,
        senderRole: 'farmer',
        text: randomReply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isSentByMe: false,
      };
      setMessages((prev) => [...prev, autoReply]);
    }, 1500);
  };

  const handleAcceptOffer = (offerId?: string) => {
    setMessages((prev) =>
      prev.map((msg) => {
        if (msg.isOfferCard && msg.offerData) {
          return {
            ...msg,
            offerData: { ...msg.offerData, status: 'accepted' },
          };
        }
        return msg;
      })
    );

    confetti({ particleCount: 100, spread: 80, origin: { y: 0.6 } });

    const confirmationMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      conversationId: 'conv-freshfoods',
      senderId: 'buyer-1',
      senderName: 'Fresh Foods Pvt Ltd',
      senderRole: 'buyer',
      text: '🎉 Offer accepted! Payment escrow initiated via MCP Hub APMC desk. Pickup scheduled for Aug 31.',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isSentByMe: true,
    };
    setMessages((prev) => [...prev, confirmationMsg]);
  };

  const handleSendCounterOffer = () => {
    setIsCounterModalOpen(false);

    const counterMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      conversationId: 'conv-freshfoods',
      senderId: 'buyer-1',
      senderName: 'Fresh Foods Pvt Ltd',
      senderRole: 'buyer',
      text: 'Proposed counter offer:',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isOfferCard: true,
      offerData: {
        offerId: `off-${Date.now()}`,
        cropTitle: 'Tomatoes - Hybrid F1',
        quantity: 200,
        unit: 'kg',
        pricePerKg: counterPrice,
        totalAmount: counterPrice * 200,
        delivery: 'Pickup by Buyer van',
        validUntil: 'Aug 31, 2026',
        status: 'countered',
      },
      isSentByMe: true,
    };

    setMessages((prev) => [...prev, counterMsg]);
  };

  const quickReplies = [
    'Can you share photos of the packed crates?',
    'What is the moisture level & brix?',
    'Deal agreed at ₹34/kg! Sending driver details.',
    'Can pickup tomorrow at 10 AM.',
  ];

  return (
    <div className="max-w-3xl mx-auto flex flex-col h-[calc(100vh-120px)] bg-white border border-[#e2e8f0] rounded-2xl shadow-[0_2px_4px_rgba(52,73,94,0.06)] overflow-hidden">
      {/* Chat Top Header matching spec */}
      <div className="bg-white border-b border-gray-100 px-4 py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setCurrentScreen('dashboard')}
            className="p-2 rounded-full hover:bg-gray-100 text-gray-700 transition cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="relative">
            <div className="w-10 h-10 rounded-full overflow-hidden border border-gray-200 bg-emerald-50 flex items-center justify-center">
              {activeAvatar ? (
                <img
                  src={activeAvatar}
                  alt={farmerName}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-full h-full bg-[#036c42] text-white font-bold text-sm flex items-center justify-center">
                  {farmerName ? farmerName.charAt(0).toUpperCase() : 'F'}
                </div>
              )}
            </div>
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-green-500 ring-2 ring-white"></span>
          </div>

          <div>
            <div className="flex items-center gap-1.5">
              <h2 className="text-sm font-bold text-[#051d30]">{farmerName}</h2>
              <CheckCircle className="w-4 h-4 text-[#006397]" />
            </div>
            <p className="text-[11px] text-[#64748b] flex items-center gap-1">
              📍 {farmerLocation} • <span className="text-[#036c42] font-semibold">Online</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsCounterModalOpen(true)}
            className="px-3 py-1.5 rounded-lg bg-[#fff7ed] text-[#944a00] border border-[#fed7aa] text-xs font-bold hover:bg-[#ffedd5] flex items-center gap-1 cursor-pointer"
          >
            <Tag className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Counter Offer</span>
          </button>
          <a
            href="tel:+919823145678"
            className="p-2 rounded-full bg-[#edf4ff] text-[#006397] hover:bg-[#d9eaff] transition cursor-pointer"
            title="Call Farmer"
          >
            <Phone className="w-4 h-4" />
          </a>
        </div>
      </div>

      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#f8fafc]">
        {/* Verification banner */}
        <div className="bg-[#eaf4ee] border border-[#c6e9d4] rounded-xl p-3 flex items-center justify-between text-xs text-[#036c42] shadow-xs">
          <div className="flex items-center gap-2 font-semibold">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>MCP Hub Escrow Protection is Active for this trade</span>
          </div>
          <span className="font-bold">APMC Verified</span>
        </div>

        {messages.map((msg) => {
          return (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.isSentByMe ? 'items-end' : 'items-start'} space-y-1`}
            >
              {/* Message text bubble or Offer Card */}
              {msg.isOfferCard && msg.offerData ? (
                <div className="max-w-sm w-full bg-[#fff7ed] border-2 border-[#fc8f34] rounded-2xl p-4 shadow-sm space-y-3">
                  <div className="flex items-center justify-between border-b border-[#fed7aa] pb-2">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[#944a00] flex items-center gap-1.5">
                      <Tag className="w-4 h-4 text-[#fc8f34]" />
                      OFFICIAL COUNTER OFFER
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      msg.offerData.status === 'accepted' ? 'bg-green-600 text-white' : 'bg-[#fc8f34] text-white'
                    }`}>
                      {msg.offerData.status.toUpperCase()}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-xs text-gray-700">
                    <div className="font-bold text-sm text-[#051d30]">{msg.offerData.cropTitle}</div>
                    <div className="flex justify-between">
                      <span>Quantity:</span>
                      <span className="font-bold">{msg.offerData.quantity} {msg.offerData.unit}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Rate:</span>
                      <span className="font-bold text-[#036c42]">₹{msg.offerData.pricePerKg}/kg</span>
                    </div>
                    <div className="flex justify-between text-sm font-extrabold text-[#036c42] border-t border-[#fed7aa] pt-1">
                      <span>Total Amount:</span>
                      <span>₹{msg.offerData.totalAmount.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between text-[11px] text-gray-500">
                      <span>Logistics:</span>
                      <span>{msg.offerData.delivery}</span>
                    </div>
                  </div>

                  {msg.offerData.status === 'pending' || msg.offerData.status === 'countered' ? (
                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#fed7aa]">
                      <button
                        onClick={() => handleAcceptOffer(msg.offerData?.offerId)}
                        className="py-2 rounded-xl bg-[#036c42] hover:bg-[#025835] text-white text-xs font-bold shadow-xs flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                        Accept Deal
                      </button>
                      <button
                        onClick={() => setIsCounterModalOpen(true)}
                        className="py-2 rounded-xl border border-[#944a00] hover:bg-white text-[#944a00] text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Counter
                      </button>
                    </div>
                  ) : (
                    <div className="bg-[#eaf4ee] text-[#036c42] text-xs font-bold text-center py-2 rounded-xl">
                      ✓ Deal Closed & Agreement Generated
                    </div>
                  )}
                </div>
              ) : (
                <div
                  className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm max-w-[85%] leading-relaxed shadow-xs ${
                    msg.isSentByMe
                      ? 'bg-[#036c42] text-white rounded-br-none'
                      : 'bg-white border border-[#e2e8f0] text-[#051d30] rounded-bl-none'
                  }`}
                >
                  {msg.text}
                </div>
              )}

              <span className="text-[10px] text-gray-400 px-1">
                {msg.timestamp}
              </span>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick suggestions strip */}
      <div className="px-3 py-1.5 bg-white border-t border-gray-100 flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0">
        <span className="text-[11px] font-semibold text-gray-400 whitespace-nowrap flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-[#fc8f34]" /> Quick:
        </span>
        {quickReplies.map((qr, i) => (
          <button
            key={i}
            onClick={() => setInputText(qr)}
            className="px-2.5 py-1 rounded-full text-[11px] bg-[#edf4ff] text-[#006397] hover:bg-[#e3efff] whitespace-nowrap transition cursor-pointer font-medium"
          >
            {qr}
          </button>
        ))}
      </div>

      {/* Sticky Input Bar matching spec */}
      <div className="bg-white p-3 border-t border-gray-100 flex items-center gap-2 shrink-0">
        <button
          onClick={() => {
            const sample = "Attached 3 photo batches of 20kg harvest crates.";
            setInputText(sample);
          }}
          className="p-2 rounded-full hover:bg-gray-100 text-gray-500 transition cursor-pointer"
          title="Attach photo/documents"
        >
          <Camera className="w-5 h-5" />
        </button>

        <button
          onClick={() => setInputText("Attached APMC Quality Grade Inspection Certificate.")}
          className="p-2 rounded-full hover:bg-gray-100 text-gray-500 transition cursor-pointer"
          title="Attach certificate"
        >
          <Paperclip className="w-5 h-5" />
        </button>

        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
          placeholder="Type message or counter price..."
          className="flex-1 px-4 py-2.5 rounded-full border border-gray-300 text-xs sm:text-sm focus:border-[#036c42] outline-none"
        />

        <button
          onClick={() => setIsRecording(!isRecording)}
          className={`p-2 rounded-full transition cursor-pointer ${
            isRecording ? 'bg-red-500 text-white animate-pulse' : 'hover:bg-gray-100 text-gray-500'
          }`}
          title="Voice Note"
        >
          <Mic className="w-5 h-5" />
        </button>

        <button
          onClick={handleSendMessage}
          disabled={!inputText.trim()}
          className="w-10 h-10 rounded-full bg-[#036c42] disabled:opacity-40 hover:bg-[#025835] text-white flex items-center justify-center transition shadow-xs cursor-pointer"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>

      {/* Quick Counter Modal */}
      {isCounterModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#051d30]">Submit Counter Price</h3>
              <button onClick={() => setIsCounterModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  Proposed Price per kg (₹)
                </label>
                <input
                  type="number"
                  value={counterPrice}
                  onChange={(e) => setCounterPrice(Number(e.target.value))}
                  className="w-full px-3 py-2 border rounded-xl font-bold text-lg text-[#036c42] outline-none"
                />
              </div>

              <div className="bg-[#f8fafc] p-3 rounded-xl text-xs space-y-1">
                <div className="flex justify-between">
                  <span>Batch Volume:</span>
                  <span className="font-bold">200 kg</span>
                </div>
                <div className="flex justify-between text-sm font-extrabold text-[#036c42]">
                  <span>New Contract Total:</span>
                  <span>₹{(counterPrice * 200).toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setIsCounterModalOpen(false)}
                className="px-3 py-2 rounded-xl border text-xs font-semibold text-gray-600"
              >
                Cancel
              </button>
              <button
                onClick={handleSendCounterOffer}
                className="px-4 py-2 rounded-xl bg-[#036c42] text-white text-xs font-bold"
              >
                Send Counter Offer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
