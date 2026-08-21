import React from 'react';
import { CatProfile, CatMoodState, AmbienceSoundType } from '../types';
import { CAT_PROFILES } from '../data/cats';
import { Volume2, VolumeX, Sparkles, Heart, Flame, Music, HelpCircle } from 'lucide-react';

interface MoodStatusHeaderProps {
  currentCat: CatProfile;
  moodState: CatMoodState;
  onSelectCat: (cat: CatProfile) => void;
  ambience: AmbienceSoundType;
  onToggleAmbience: () => void;
  onOpenAmbienceModal: () => void;
  onOpenGuideModal: () => void;
}

export const MoodStatusHeader: React.FC<MoodStatusHeaderProps> = ({
  currentCat,
  moodState,
  onSelectCat,
  ambience,
  onOpenAmbienceModal,
  onOpenGuideModal,
}) => {
  return (
    <header className="w-full bg-white/70 backdrop-blur-md border-b border-[#EADDCA] sticky top-0 z-30 shadow-xs">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3">
        {/* Top row: Brand & Profile Badges + Actions */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          {/* Logo & Cat Selector */}
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 bg-[#FFB347] rounded-xl flex items-center justify-center text-white text-xl shadow-sm shrink-0">
                🐾
              </div>
              <div>
                <h1 className="font-bold text-lg sm:text-xl tracking-tight text-[#4A443F] flex items-center gap-1.5 font-sans">
                  <span>마이 리틀 캣 퀘스트</span>
                </h1>
                <p className="text-[11px] text-[#A6998E] hidden sm:block font-medium">
                  다정한 고양이와 함께하는 힐링 케어 & 대화
                </p>
              </div>
            </div>

            {/* Quick Cat Switcher */}
            <div className="flex items-center gap-1 bg-[#F9F5F0] p-1 rounded-full border border-[#F2E8DA]">
              {CAT_PROFILES.map((cat) => {
                const isSelected = cat.id === currentCat.id;
                return (
                  <button
                    key={cat.id}
                    id={`btn-select-cat-${cat.id}`}
                    onClick={() => onSelectCat(cat)}
                    className={`px-3 py-1 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                      isSelected
                        ? 'bg-white text-[#4A443F] shadow-sm border border-[#EADDCA]'
                        : 'text-[#A6998E] hover:text-[#4A443F] hover:bg-white/60'
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: isSelected ? '#FFB347' : '#A6998E' }}
                    />
                    <span className="whitespace-nowrap">{cat.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Master Level Progress & Ambience / Guide Controls */}
          <div className="flex items-center gap-3 sm:gap-5">
            {/* Master Level Indicator */}
            <div className="flex flex-col items-end">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-semibold text-[#A6998E] uppercase tracking-widest">
                  Lv. {moodState.level} 집사
                </span>
                <span className="text-[10px] text-[#FFB347] font-bold">({moodState.exp}/100)</span>
              </div>
              <div className="w-28 sm:w-36 h-2 bg-[#EADDCA] rounded-full mt-1 overflow-hidden">
                <div
                  className="h-full bg-[#FFB347] transition-all duration-500 rounded-full"
                  style={{ width: `${Math.min(100, Math.max(10, moodState.exp))}%` }}
                />
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-1.5">
              {/* Ambience Button */}
              <button
                id="btn-ambience-toggle"
                onClick={onOpenAmbienceModal}
                className={`px-3 py-1.5 rounded-2xl text-xs font-semibold border transition-all flex items-center gap-1.5 cursor-pointer shadow-xs ${
                  ambience !== 'none'
                    ? 'bg-[#FFF9F0] text-[#D97706] border-[#FFEDD5]'
                    : 'bg-white text-[#4A443F] border-[#F2E8DA] hover:bg-[#FAF9F6]'
                }`}
                title="힐링 앰비언스 사운드 (빗소리, 골골송, 모닥불)"
              >
                {ambience !== 'none' ? (
                  <Volume2 className="w-3.5 h-3.5 text-[#D97706] animate-pulse" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5 text-[#A6998E]" />
                )}
                <span className="hidden sm:inline">
                  {ambience === 'none' ? '배경음' : ambience === 'purr' ? '골골송' : ambience === 'rain' ? '빗소리' : ambience === 'fireplace' ? '모닥불' : '아늑한 방'}
                </span>
              </button>

              {/* Guide Button */}
              <button
                id="btn-guide"
                onClick={onOpenGuideModal}
                className="w-8 h-8 rounded-full bg-white text-[#A6998E] hover:text-[#4A443F] hover:bg-[#FAF9F6] transition-all border border-[#F2E8DA] flex items-center justify-center cursor-pointer shadow-xs"
                title="이용 가이드 & 페르소나 안내"
              >
                <HelpCircle className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

