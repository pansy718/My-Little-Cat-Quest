import React, { useState, useRef, useEffect } from 'react';
import { CatProfile, ChatMessage, CatMoodState } from '../types';
import { playMeowSound } from '../utils/sound';
import { Send, Sparkles, RefreshCw, Volume2 } from 'lucide-react';
import { motion } from 'motion/react';

interface CatAIChatViewProps {
  cat: CatProfile;
  moodState: CatMoodState;
  messages: ChatMessage[];
  isThinking: boolean;
  onSendMessage: (text: string) => void;
  onClearChat: () => void;
}

const QUICK_PROMPTS = [
  '오늘 하루 너무 지치고 피곤했어...',
  '나 오늘 정말 열심히 했는데 칭찬해줘!',
  '마음이 답답한데 고양이식 위로가 필요해 🐾',
  '고양이들은 힘들 때 어떻게 마음을 푸냥?',
  '네 푹신한 젤리를 만지며 멍때리고 싶어 ✨',
];

export const CatAIChatView: React.FC<CatAIChatViewProps> = ({
  cat,
  messages,
  isThinking,
  onSendMessage,
  onClearChat,
}) => {
  const [inputText, setInputText] = useState('');
  const chatBottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isThinking]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isThinking) return;
    onSendMessage(inputText.trim());
    setInputText('');
  };

  const handleQuickPrompt = (prompt: string) => {
    if (isThinking) return;
    onSendMessage(prompt);
  };

  const handlePlayVoice = (text: string) => {
    playMeowSound(cat.personality === 'tsundere' ? 'tsundere' : 'sweet');
    // Web Speech API if supported in browser for friendly voice
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text.replace(/[🐾🐈✨💕🦐🐟🌿🪶💤☀️]/g, ''));
      utterance.lang = 'ko-KR';
      utterance.rate = 1.05;
      utterance.pitch = cat.personality === 'curious' ? 1.2 : cat.personality === 'fluffy' ? 0.95 : 1.1;
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="w-full flex flex-col h-full bg-white rounded-[2rem] sm:rounded-[2.5rem] border border-[#F2E8DA] shadow-sm overflow-hidden">
      {/* Chat Header */}
      <div className="px-5 py-3.5 bg-[#FAF9F6] border-b border-[#F2E8DA] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-sm shadow-xs border"
            style={{ backgroundColor: '#FFF9F0', borderColor: '#FFEDD5' }}
          >
            🐱
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-[#4A443F] text-sm sm:text-base">{cat.name}와의 힐링 대화</span>
              <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
            </div>
            <p className="text-[11px] text-[#A6998E] font-medium">{cat.personalityLabel}</p>
          </div>
        </div>

        <button
          onClick={onClearChat}
          className="text-[#A6998E] hover:text-[#4A443F] p-1.5 rounded-full hover:bg-white transition-colors text-xs flex items-center gap-1 cursor-pointer"
          title="대화 새로 시작하기"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span className="text-[11px] hidden sm:inline">새 대화</span>
        </button>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 p-4 sm:p-5 overflow-y-auto space-y-3.5 min-h-[220px] max-h-[360px] sm:max-h-[400px] bg-[#FEFBF6]/60">
        {messages.map((msg, idx) => {
          const isCat = msg.sender === 'cat';
          const isSystem = msg.sender === 'system';
          const messageKey = msg.id ? `${msg.id}_${idx}` : `msg_${idx}`;

          if (isSystem) {
            return (
              <div key={messageKey} className="flex justify-center my-2">
                <span className="bg-[#FFF9F0] text-[#D97706] text-[11px] px-3.5 py-1 rounded-full border border-[#FFEDD5] font-medium shadow-2xs">
                  {msg.text}
                </span>
              </div>
            );
          }

          return (
            <motion.div
              key={messageKey}
              initial={{ opacity: 0, y: 8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.2 }}
              className={`flex items-end gap-2.5 ${isCat ? 'justify-start' : 'justify-end'}`}
            >
              {/* Cat Avatar Icon */}
              {isCat && (
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center text-xs shrink-0 shadow-xs border border-[#F2E8DA] bg-white"
                >
                  🐾
                </div>
              )}

              {/* Message Bubble */}
              <div className="max-w-[82%] sm:max-w-[75%] space-y-1">
                <div
                  className={`px-4 py-3 rounded-2xl text-xs sm:text-[13px] leading-relaxed shadow-xs ${
                    isCat
                      ? 'bg-white text-[#4A443F] border border-[#F2E8DA] rounded-bl-xs font-normal'
                      : 'bg-[#FFB347] text-white rounded-br-xs font-medium'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                </div>

                {/* Cat Message Actions */}
                {isCat && (
                  <div className="flex items-center gap-2 px-1">
                    <button
                      onClick={() => handlePlayVoice(msg.text)}
                      className="text-[#A6998E] hover:text-[#D97706] transition-colors p-0.5 rounded text-[10px] flex items-center gap-0.5 cursor-pointer"
                      title="소리로 듣기"
                    >
                      <Volume2 className="w-3 h-3" />
                      <span>듣기</span>
                    </button>
                    <span className="text-[10px] text-[#A6998E]">
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}

        {/* Thinking Indicator */}
        {isThinking && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-2.5 text-[#A6998E] text-xs pl-1"
          >
            <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs shadow-xs border border-[#F2E8DA] bg-white animate-bounce">
              🐾
            </div>
            <div className="bg-white px-3.5 py-2.5 rounded-2xl rounded-bl-xs border border-[#F2E8DA] shadow-xs flex items-center gap-2">
              <span className="text-xs text-[#4A443F] font-medium">{cat.name}이가 갸르릉 고민하는 중</span>
              <span className="flex gap-1">
                <span className="w-1.5 h-1.5 bg-[#FFB347] rounded-full animate-pulse" />
                <span className="w-1.5 h-1.5 bg-[#FF8C69] rounded-full animate-pulse delay-100" />
                <span className="w-1.5 h-1.5 bg-[#D97706] rounded-full animate-pulse delay-200" />
              </span>
            </div>
          </motion.div>
        )}

        <div ref={chatBottomRef} />
      </div>

      {/* Quick Prompts Carousel */}
      <div className="px-4 py-2 bg-[#FAF9F6] border-t border-[#F2E8DA] overflow-x-auto flex items-center gap-2 no-scrollbar">
        <span className="text-[11px] font-bold text-[#A6998E] shrink-0 flex items-center gap-1 uppercase tracking-wider">
          <Sparkles className="w-3 h-3 text-[#FFB347]" /> 추천
        </span>
        {QUICK_PROMPTS.map((prompt, idx) => (
          <button
            key={idx}
            onClick={() => handleQuickPrompt(prompt)}
            disabled={isThinking}
            className="shrink-0 bg-white hover:bg-[#FFF9F0] text-[#4A443F] hover:text-[#D97706] border border-[#F2E8DA] hover:border-[#FFB347] px-3 py-1 rounded-full text-[11px] transition-all cursor-pointer whitespace-nowrap shadow-2xs font-medium"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Input Box */}
      <form onSubmit={handleSubmit} className="p-3 sm:p-3.5 bg-white border-t border-[#F2E8DA] flex items-center gap-2.5">
        <input
          type="text"
          id="chat-input"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder={`${cat.name}에게 고민이나 일상을 편하게 이야기해보세요... 🐾`}
          disabled={isThinking}
          className="flex-1 bg-[#FAF9F6] hover:bg-white focus:bg-white text-[#4A443F] text-xs sm:text-sm px-4 py-3 rounded-2xl border border-[#F2E8DA] focus:outline-none focus:ring-2 focus:ring-[#FFB347]/30 focus:border-[#FFB347] transition-all placeholder:text-[#A6998E]"
        />
        <button
          type="submit"
          id="btn-send-message"
          disabled={!inputText.trim() || isThinking}
          className="w-10 h-10 bg-[#FFB347] hover:bg-[#F59E0B] disabled:opacity-40 text-white rounded-2xl transition-all shadow-sm flex items-center justify-center cursor-pointer disabled:cursor-not-allowed shrink-0"
          title="메시지 전송"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};

