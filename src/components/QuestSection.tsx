import React, { useState } from 'react';
import { HealingQuest, CatProfile } from '../types';
import { playQuestSuccessFanfare, playMeowSound } from '../utils/sound';
import confetti from 'canvas-confetti';
import { Check, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface QuestSectionProps {
  cat: CatProfile;
  quests: HealingQuest[];
  onToggleQuest: (questId: string) => void;
  onAddCustomQuest: (quest: HealingQuest) => void;
}

export const QuestSection: React.FC<QuestSectionProps> = ({
  cat,
  quests,
  onToggleQuest,
  onAddCustomQuest,
}) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [userFeeling, setUserFeeling] = useState('');
  const [showAiModal, setShowAiModal] = useState(false);
  const [completedCheer, setCompletedCheer] = useState<{ text: string; catName: string } | null>(null);

  const completedCount = quests.filter((q) => q.completed).length;
  const progressPercent = Math.round((completedCount / (quests.length || 1)) * 100);

  const handleQuestClick = (quest: HealingQuest) => {
    if (!quest.completed) {
      // Trigger fanfare & confetti
      playQuestSuccessFanfare();
      playMeowSound('cheerful');

      confetti({
        particleCount: 65,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#FFB347', '#FF8C69', '#87CEEB', '#10B981'],
      });

      setCompletedCheer({
        text: quest.catCheer,
        catName: cat.name,
      });

      setTimeout(() => {
        setCompletedCheer(null);
      }, 5000);
    }
    onToggleQuest(quest.id);
  };

  const handleGenerateAiQuest = async () => {
    setIsGenerating(true);
    try {
      const res = await fetch('/api/cat/generate-quest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          feeling: userFeeling || '피곤하고 쉬고 싶어요',
          catName: cat.name,
          personality: cat.personality,
        }),
      });
      const data = await res.json();
      if (data.quest) {
        onAddCustomQuest(data.quest);
        setShowAiModal(false);
        setUserFeeling('');
        playMeowSound('sweet');
      }
    } catch (e) {
      console.error('Failed to generate quest', e);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="w-full bg-white rounded-[2rem] sm:rounded-[2.5rem] border border-[#F2E8DA] p-5 sm:p-6 shadow-sm space-y-4">
      {/* Header & Progress */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h2 className="text-xs sm:text-sm font-bold text-[#A6998E] uppercase tracking-wider flex items-center gap-2">
            <span>오늘의 힐링 퀘스트</span>
            <span className="w-2 h-2 rounded-full bg-[#10B981]" />
          </h2>
          <p className="text-xs text-[#4A443F] font-medium mt-0.5">
            나를 돌보는 작은 쉼표 ({completedCount}/{quests.length} 완료)
          </p>
        </div>

        <button
          id="btn-open-ai-quest"
          onClick={() => setShowAiModal(true)}
          className="bg-[#FFF9F0] hover:bg-[#FFEDD5] text-[#D97706] border border-[#FFEDD5] px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all shadow-2xs cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#FFB347]" />
          <span>맞춤 추천</span>
        </button>
      </div>

      {/* Sleek Progress Track Banner */}
      <div className="bg-[#FAF9F6] rounded-2xl p-3 border border-[#F2E8DA] flex items-center justify-between gap-3">
        <div className="flex-1 space-y-1.5">
          <div className="flex justify-between text-xs font-semibold">
            <span className="text-[#A6998E]">퀘스트 달성률</span>
            <span className="text-[#D97706] font-bold">{progressPercent}%</span>
          </div>
          <div className="w-full h-2.5 bg-[#F2E8DA] rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 0.4 }}
              className="h-full bg-linear-to-r from-[#FFB347] to-[#FF8C69] rounded-full"
            />
          </div>
        </div>
        {progressPercent === 100 && (
          <div className="shrink-0 text-xl animate-bounce" title="오늘 모든 퀘스트 완료!">
            🏆
          </div>
        )}
      </div>

      {/* Cat Cheer Alert Banner */}
      <AnimatePresence>
        {completedCheer && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.95 }}
            className="bg-[#FFF9F0] border border-[#FFEDD5] rounded-2xl p-3.5 text-xs text-[#4A443F] flex items-center gap-3 shadow-xs"
          >
            <span className="text-2xl">🐾</span>
            <div className="flex-1">
              <span className="font-bold block text-[11px] text-[#D97706]">{completedCheer.catName}의 축하 칭찬</span>
              <p className="font-medium text-xs sm:text-sm text-[#4A443F] mt-0.5">{completedCheer.text}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Quest Item List */}
      <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
        {quests.map((quest) => (
          <div
            key={quest.id}
            onClick={() => handleQuestClick(quest)}
            className={`p-3.5 rounded-2xl transition-all flex items-start justify-between gap-3 cursor-pointer group select-none ${
              quest.completed
                ? 'bg-[#FAF9F6] border border-transparent hover:border-[#FFB347] opacity-80'
                : 'bg-white border-2 border-[#FFB347] shadow-xs hover:shadow-md'
            }`}
          >
            <div className="flex items-start gap-3">
              {/* Checkbox circle matching Sleek Interface */}
              <div
                className={`w-6 h-6 rounded-full border-2 border-[#FFB347] flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                  quest.completed ? 'bg-[#FFB347] text-white' : 'bg-transparent text-transparent'
                }`}
              >
                <Check className="w-3.5 h-3.5 stroke-[3]" />
              </div>

              <div className="space-y-0.5">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-xs">{quest.categoryIcon}</span>
                  <span
                    className={`text-xs sm:text-sm font-bold ${
                      quest.completed ? 'line-through text-[#A6998E]' : 'text-[#4A443F]'
                    }`}
                  >
                    {quest.title}
                  </span>
                  <span className="text-[10px] bg-[#FAF9F6] text-[#A6998E] px-2 py-0.5 rounded-full border border-[#F2E8DA]">
                    {quest.categoryLabel}
                  </span>
                </div>
                <p className="text-[11px] text-[#A6998E] leading-snug">{quest.description}</p>
                <p className="text-[10px] text-[#D97706] font-medium">💡 {quest.actionTip}</p>
              </div>
            </div>

            {/* Rewards Tag */}
            <div className="shrink-0 text-right space-y-1">
              <span className="inline-block bg-[#FFF9F0] text-[#D97706] text-[10px] font-bold px-2 py-0.5 rounded-full border border-[#FFEDD5] whitespace-nowrap">
                +{quest.rewardExp} EXP
              </span>
              <span className="block text-[10px] text-[#FF8C69] font-semibold">
                🐟 +{quest.rewardSnacks}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* AI Quest Recommender Modal */}
      <AnimatePresence>
        {showAiModal && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-[2rem] max-w-md w-full p-6 shadow-2xl border border-[#F2E8DA] space-y-4"
            >
              <div className="flex justify-between items-center border-b border-[#F2E8DA] pb-3">
                <h3 className="text-base font-bold text-[#4A443F] flex items-center gap-2">
                  <span>✨</span>
                  <span>{cat.name}의 기분 맞춤 퀘스트 추천</span>
                </h3>
                <button
                  onClick={() => setShowAiModal(false)}
                  className="text-[#A6998E] hover:text-[#4A443F] text-sm font-bold p-1 rounded-full hover:bg-[#FAF9F6]"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-2.5">
                <label className="text-xs font-semibold text-[#4A443F] block">
                  지금 어떤 상태이신가요? (예: 눈이 침침해요, 마음이 답답해요, 지쳐요)
                </label>
                <input
                  type="text"
                  value={userFeeling}
                  onChange={(e) => setUserFeeling(e.target.value)}
                  placeholder="오늘 나의 기분이나 상태를 적어주세요..."
                  className="w-full bg-[#FAF9F6] border border-[#F2E8DA] rounded-2xl px-4 py-3 text-xs focus:ring-2 focus:ring-[#FFB347]/30 focus:border-[#FFB347] focus:outline-none"
                />

                <div className="flex gap-1.5 flex-wrap pt-1">
                  {['너무 지치고 피곤해요', '스트레스가 쌓였어요', '잠시 멍때리고 싶어요', '기분전환이 필요해요'].map((f) => (
                    <button
                      key={f}
                      onClick={() => setUserFeeling(f)}
                      className="text-[11px] bg-[#FAF9F6] hover:bg-[#FFF9F0] text-[#4A443F] hover:text-[#D97706] px-3 py-1 rounded-full border border-[#F2E8DA] hover:border-[#FFB347] transition-colors cursor-pointer"
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  onClick={() => setShowAiModal(false)}
                  className="px-4 py-2 rounded-2xl text-xs font-semibold text-[#A6998E] hover:bg-[#FAF9F6] cursor-pointer"
                >
                  취소
                </button>
                <button
                  onClick={handleGenerateAiQuest}
                  disabled={isGenerating}
                  className="bg-[#FFB347] hover:bg-[#F59E0B] text-white px-5 py-2.5 rounded-2xl text-xs font-bold shadow-sm flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                >
                  {isGenerating ? (
                    <>
                      <Sparkles className="w-3.5 h-3.5 animate-spin" />
                      <span>생각하는 중냥...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>퀘스트 생성</span>
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

