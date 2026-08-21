import React from 'react';
import { CatMoodState, CatProfile } from '../types';
import { motion } from 'motion/react';
import { Heart, Sparkles, Award, Zap } from 'lucide-react';

interface CatGrowthBarProps {
  cat: CatProfile;
  moodState: CatMoodState;
  onQuickPet?: () => void;
}

export const CatGrowthBar: React.FC<CatGrowthBarProps> = ({
  cat,
  moodState,
}) => {
  const happiness = Math.min(100, Math.max(0, moodState.happiness));
  const affection = Math.min(100, Math.max(0, moodState.affection));
  const purrGauge = Math.min(100, Math.max(0, moodState.purrGauge));
  const exp = Math.min(100, Math.max(0, moodState.exp));
  const level = moodState.level || 1;

  // Mood descriptive status
  const getSatisfactionStatus = () => {
    if (happiness >= 90) return { label: '최고로 행복하다냥! 💖', color: 'text-rose-600 bg-rose-50 border-rose-200' };
    if (happiness >= 70) return { label: '기분 아주 좋다냥 🐾', color: 'text-amber-600 bg-amber-50 border-amber-200' };
    if (happiness >= 40) return { label: '나른하고 평온하다냥 💤', color: 'text-emerald-600 bg-emerald-50 border-emerald-200' };
    return { label: '집사의 관심이 필요하다냥 🐟', color: 'text-stone-600 bg-stone-50 border-stone-200' };
  };

  const satisfactionInfo = getSatisfactionStatus();

  return (
    <div className="w-full max-w-xl mx-auto my-3 bg-[#FAF9F6] border border-[#F2E8DA] rounded-2xl p-3.5 sm:p-4 shadow-xs space-y-3">
      {/* Top Row: Satisfaction & EXP Quick Overview */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        {/* Left: Satisfaction Badge */}
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-xl bg-[#FFF9F0] border border-[#FFEDD5] flex items-center justify-center text-sm shadow-2xs">
            💖
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-[#4A443F]">{cat.name} 만족도</span>
              <span className="text-xs font-extrabold text-[#D97706]">{happiness}%</span>
            </div>
          </div>
        </div>

        {/* Right: Master Level & Exp Badge */}
        <div className="flex items-center gap-2 bg-white px-3 py-1 rounded-xl border border-[#F2E8DA] shadow-2xs">
          <Award className="w-3.5 h-3.5 text-[#FFB347]" />
          <span className="text-xs font-bold text-[#4A443F]">Lv. {level} 집사</span>
          <span className="text-[11px] font-semibold text-[#A6998E]">({exp}/100 EXP)</span>
        </div>
      </div>

      {/* Progress Bars Grid (Satisfaction & Exp) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {/* 1. Cat Happiness & Satisfaction Bar */}
        <div className="bg-white p-2.5 rounded-xl border border-[#F2E8DA] shadow-2xs space-y-1.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-semibold text-[#4A443F] flex items-center gap-1">
              <Heart className="w-3 h-3 text-rose-500 fill-rose-500" />
              <span>행복 & 친밀 지수</span>
            </span>
            <span className="font-bold text-rose-600">{happiness} / 100</span>
          </div>
          <div className="w-full h-2.5 bg-[#F2E8DA] rounded-full overflow-hidden relative">
            <motion.div
              className="h-full bg-gradient-to-r from-rose-400 to-[#FF8C69] rounded-full"
              initial={false}
              animate={{ width: `${happiness}%` }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
            />
          </div>
          <div className="flex justify-between items-center text-[10px] text-[#A6998E]">
            <span>친밀도 {affection}%</span>
            <span className={`px-1.5 py-0.2 rounded-md font-medium text-[9px] border ${satisfactionInfo.color}`}>
              {satisfactionInfo.label}
            </span>
          </div>
        </div>

        {/* 2. Purr & Master Exp Bar */}
        <div className="bg-white p-2.5 rounded-xl border border-[#F2E8DA] shadow-2xs space-y-1.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-semibold text-[#4A443F] flex items-center gap-1">
              <Zap className="w-3 h-3 text-amber-500 fill-amber-500" />
              <span>골골송 & 경험치</span>
            </span>
            <span className="font-bold text-[#D97706]">{exp} EXP</span>
          </div>
          <div className="w-full h-2.5 bg-[#F2E8DA] rounded-full overflow-hidden relative">
            <motion.div
              className="h-full bg-gradient-to-r from-[#FFB347] to-[#F59E0B] rounded-full"
              initial={false}
              animate={{ width: `${exp}%` }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
            />
          </div>
          <div className="flex justify-between items-center text-[10px] text-[#A6998E]">
            <span className="flex items-center gap-1">
              <span>골골 게이지:</span>
              <span className="font-bold text-amber-600">{purrGauge}%</span>
            </span>
            <span className="text-[9px] font-medium text-[#FF8C69]">
              {purrGauge >= 90 ? '골골송 MAX 🐾' : `+${100 - exp} EXP 시 레벨업`}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
