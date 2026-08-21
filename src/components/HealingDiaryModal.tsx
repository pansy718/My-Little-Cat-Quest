import React, { useState } from 'react';
import { CatProfile, CatDiaryEntry, HealingQuest } from '../types';
import { BookOpen, Sparkles, Calendar, Award } from 'lucide-react';
import { motion } from 'motion/react';
import { playMeowSound } from '../utils/sound';

interface HealingDiaryModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentCat: CatProfile;
  diaryEntries: CatDiaryEntry[];
  quests: HealingQuest[];
  onSaveTodayDiary: (summary: string) => void;
}

const STAMPS = [
  { id: 'first_purr', label: '첫 골골송', icon: '🎵', desc: '고양이와 깊은 친밀도를 달성' },
  { id: 'hydration_master', label: '물 한 잔 힐링', icon: '💧', desc: '수분 충전 퀘스트 완료' },
  { id: 'sky_gazer', label: '하늘 구경꾼', icon: '☁️', desc: '3초 멍때리기 실천' },
  { id: 'snack_lover', label: '간식 요리사', icon: '🐟', desc: '고양이에게 맛있는 츄르 선물' },
  { id: 'daily_champion', label: '완벽한 쉼표', icon: '⭐', desc: '일일 퀘스트 모두 완료' },
];

export const HealingDiaryModal: React.FC<HealingDiaryModalProps> = ({
  isOpen,
  onClose,
  currentCat,
  diaryEntries,
  quests,
  onSaveTodayDiary,
}) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [customMemo, setCustomMemo] = useState('');

  if (!isOpen) return null;

  const completedQuestCount = quests.filter((q) => q.completed).length;

  const handleGenerateAiSummary = async () => {
    setIsGenerating(true);
    try {
      const res = await fetch('/api/cat/generate-diary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chatSummary: customMemo || '오늘 집사와 함께 편안한 대화를 나누고 퀘스트를 실천했다냥',
          catName: currentCat.name,
          personality: currentCat.personality,
          questsCount: completedQuestCount,
        }),
      });
      const data = await res.json();
      if (data.summary) {
        onSaveTodayDiary(data.summary);
        playMeowSound('sweet');
      }
    } catch (e) {
      console.error(e);
      onSaveTodayDiary(`오늘 집사는 나와 함께 ${completedQuestCount}개의 퀘스트를 완료하며 행복한 하루를 보냈다냥! 🐾`);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-white rounded-[2rem] sm:rounded-[2.5rem] max-w-lg w-full max-h-[85vh] flex flex-col shadow-2xl border border-[#F2E8DA] overflow-hidden"
      >
        {/* Modal Header */}
        <div className="p-5 border-b border-[#F2E8DA] bg-[#FAF9F6] flex justify-between items-center">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#FFF9F0] border border-[#FFEDD5] flex items-center justify-center text-[#D97706]">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#4A443F]">
                {currentCat.name}의 관찰 다이어리 & 스탬프 북
              </h2>
              <p className="text-[11px] text-[#A6998E]">소중한 하루의 기록을 모아둡니다</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-[#A6998E] hover:text-[#4A443F] text-sm font-bold p-1 rounded-full hover:bg-white transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 overflow-y-auto space-y-5 bg-[#FEFBF6]/50">
          {/* 1. Stamp Collection */}
          <div>
            <h3 className="text-xs font-bold text-[#A6998E] uppercase tracking-wider flex items-center gap-1.5 mb-2.5">
              <Award className="w-4 h-4 text-[#FFB347]" />
              <span>힐링 스탬프 컬렉션</span>
            </h3>
            <div className="grid grid-cols-5 gap-2">
              {STAMPS.map((stamp, idx) => {
                const isEarned = idx <= completedQuestCount;
                return (
                  <div
                    key={stamp.id}
                    className={`p-2.5 rounded-2xl border text-center transition-all flex flex-col items-center justify-center gap-1 ${
                      isEarned
                        ? 'bg-[#FFF9F0] border-[#FFEDD5] text-[#D97706] shadow-xs'
                        : 'bg-[#FAF9F6] border-[#F2E8DA] text-[#A6998E] opacity-50'
                    }`}
                    title={stamp.desc}
                  >
                    <span className="text-2xl">{stamp.icon}</span>
                    <span className="text-[10px] font-bold tracking-tight">{stamp.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 2. Write Today's Cat Entry */}
          <div className="bg-[#FFF9F0] border border-[#FFEDD5] rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#D97706] flex items-center gap-1.5">
                <span>📝</span>
                <span>오늘 하루 관찰 일기 기록하기</span>
              </span>
              <span className="text-[11px] text-[#A6998E]">
                완료 퀘스트: <strong className="text-[#D97706]">{completedQuestCount}개</strong>
              </span>
            </div>

            <textarea
              value={customMemo}
              onChange={(e) => setCustomMemo(e.target.value)}
              placeholder="오늘 어떤 하루를 보냈는지 짧게 남겨주시면, 고양이가 사랑스러운 일기글을 작성해줘요..."
              rows={2}
              className="w-full bg-white border border-[#FFEDD5] rounded-xl p-3 text-xs text-[#4A443F] placeholder:text-[#A6998E] focus:outline-none focus:ring-2 focus:ring-[#FFB347]/30 focus:border-[#FFB347]"
            />

            <div className="flex justify-end">
              <button
                onClick={handleGenerateAiSummary}
                disabled={isGenerating}
                className="bg-[#FFB347] hover:bg-[#F59E0B] text-white text-xs font-bold px-4 py-2 rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isGenerating ? '일기 적는 중냥...' : `${currentCat.name} 시점 일기 생성`}</span>
              </button>
            </div>
          </div>

          {/* 3. History Diary Logs */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-[#A6998E] uppercase tracking-wider flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-[#A6998E]" />
              <span>함께 쌓아온 추억 다이어리 ({diaryEntries.length})</span>
            </h3>

            {diaryEntries.length === 0 ? (
              <div className="text-center py-6 text-[#A6998E] text-xs bg-white rounded-2xl border border-[#F2E8DA]">
                아직 기록된 다이어리가 없어요. 위의 버튼을 눌러 첫 번째 일기를 기록해보세요! 🐾
              </div>
            ) : (
              diaryEntries.map((entry) => (
                <div
                  key={entry.id}
                  className="bg-white p-4 rounded-2xl border border-[#F2E8DA] shadow-xs space-y-1.5"
                >
                  <div className="flex items-center justify-between text-xs text-[#A6998E]">
                    <span className="font-bold text-[#4A443F] flex items-center gap-1">
                      <span>🐾</span>
                      <span>{entry.catName}의 일기</span>
                    </span>
                    <span>{entry.date}</span>
                  </div>
                  <p className="text-xs sm:text-[13px] text-[#4A443F] leading-relaxed font-medium">
                    "{entry.catSummary}"
                  </p>
                  <div className="pt-1 flex items-center gap-2 text-[10px] text-[#D97706]">
                    <span className="bg-[#FFF9F0] px-2.5 py-0.5 rounded-full border border-[#FFEDD5] font-semibold">
                      퀘스트 {entry.questsDone}개 완수
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-3.5 bg-[#FAF9F6] border-t border-[#F2E8DA] flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-white hover:bg-[#FAF9F6] text-[#4A443F] text-xs font-semibold border border-[#F2E8DA] cursor-pointer"
          >
            닫기
          </button>
        </div>
      </motion.div>
    </div>
  );
};

