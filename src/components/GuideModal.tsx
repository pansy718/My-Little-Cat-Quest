import React from 'react';
import { CAT_PROFILES } from '../data/cats';
import { Sparkles, HelpCircle } from 'lucide-react';
import { motion } from 'motion/react';

interface GuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GuideModal: React.FC<GuideModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-white rounded-[2rem] sm:rounded-[2.5rem] max-w-lg w-full max-h-[85vh] flex flex-col shadow-2xl border border-[#F2E8DA] overflow-hidden"
      >
        <div className="p-5 border-b border-[#F2E8DA] bg-[#FAF9F6] flex justify-between items-center">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#FFF9F0] border border-[#FFEDD5] flex items-center justify-center text-[#D97706]">
              <HelpCircle className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold text-[#4A443F]">
              마이 리틀 캣 퀘스트 이용 가이드 🐾
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-[#A6998E] hover:text-[#4A443F] text-sm font-bold p-1 rounded-full hover:bg-white transition-colors"
          >
            ✕
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4 text-xs text-[#4A443F] leading-relaxed bg-[#FEFBF6]/50">
          {/* Section 1: Intro */}
          <div className="bg-[#FFF9F0] border border-[#FFEDD5] rounded-2xl p-4 space-y-1">
            <h4 className="font-bold text-[#D97706] flex items-center gap-1.5 text-xs sm:text-sm">
              <span>🐱</span>
              <span>세상에서 가장 다정한 고양이들의 세계</span>
            </h4>
            <p className="text-xs text-[#4A443F] leading-relaxed">
              이곳은 당신의 지친 하루에 따스한 온기와 무조건적인 위로를 전하는 힐링 공간입니다. 복잡한 규칙이나 스트레스 없이, 귀여운 고양이와 교감하고 소소한 일일 퀘스트를 즐겨보세요.
            </p>
          </div>

          {/* Section 2: Cat Personas */}
          <div className="space-y-2.5">
            <h4 className="font-bold text-[#A6998E] uppercase tracking-wider text-xs flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#FFB347]" />
              <span>4마리의 매력적인 고양이 친구들</span>
            </h4>
            <div className="space-y-2">
              {CAT_PROFILES.map((cat) => (
                <div
                  key={cat.id}
                  className="p-3.5 rounded-2xl border border-[#F2E8DA] bg-white space-y-1 shadow-2xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#4A443F] flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.themeColor.primary }} />
                      {cat.name} ({cat.breed})
                    </span>
                    <span className="text-[10px] font-bold bg-[#FAF9F6] text-[#A6998E] px-2.5 py-0.5 rounded-full border border-[#F2E8DA]">
                      {cat.personalityLabel}
                    </span>
                  </div>
                  <p className="text-xs text-[#D97706] font-medium">
                    "{cat.catchphrase}"
                  </p>
                  <p className="text-[11px] text-[#A6998E]">{cat.intro}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Section 3: Interactions */}
          <div className="space-y-2.5">
            <h4 className="font-bold text-[#A6998E] uppercase tracking-wider text-xs flex items-center gap-1.5">
              <span>✨</span>
              <span>다양한 힐링 인터랙션</span>
            </h4>
            <ul className="space-y-2 text-[11px] pl-1">
              <li className="flex items-start gap-2">
                <span className="text-[#FFB347] font-bold">•</span>
                <span><strong>쓰다듬기 & 골골송:</strong> 화면의 고양이를 직접 클릭하거나 마우스/손가락으로 문지르면 하트 파티클과 함께 기분 좋은 골골송 사운드가 재생됩니다.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#FFB347] font-bold">•</span>
                <span><strong>간식 주기 & 장난감 놀이:</strong> 츄르, 바삭 멸치를 먹이고 깃털 낚싯대로 놀아주면 행복도와 친밀도가 쑥쑥 상승합니다.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#FFB347] font-bold">•</span>
                <span><strong>힐링 대화:</strong> 하루의 고민이나 일상을 털어놓으면 고양이의 시선에서 유쾌하고 따뜻한 위로와 공감을 전합니다.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#FFB347] font-bold">•</span>
                <span><strong>소소한 일일 퀘스트:</strong> '물 한 잔 마시기', '하늘 3초 바라보기' 등 1분 쉼표를 실천하고 칭찬 보상과 스탬프를 모아보세요.</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="p-3.5 bg-[#FAF9F6] border-t border-[#F2E8DA] flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-2xl bg-[#FFB347] hover:bg-[#F59E0B] text-white text-xs font-bold shadow-xs cursor-pointer"
          >
            알겠어요 🐾
          </button>
        </div>
      </motion.div>
    </div>
  );
};

