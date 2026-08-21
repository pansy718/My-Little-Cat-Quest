import React from 'react';
import { AmbienceSoundType } from '../types';
import { Volume2 } from 'lucide-react';
import { motion } from 'motion/react';

interface AmbienceModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentAmbience: AmbienceSoundType;
  onSelectAmbience: (type: AmbienceSoundType) => void;
}

const AMBIENCE_OPTIONS: {
  type: AmbienceSoundType;
  name: string;
  desc: string;
  icon: string;
  tag: string;
}[] = [
  {
    type: 'purr',
    name: '포근한 고양이 골골송',
    desc: '마음을 편안하게 해주는 40Hz 주파수의 잔잔한 그르릉 진동음',
    icon: '🐱',
    tag: '스트레스 완화',
  },
  {
    type: 'rain',
    name: '창가에 내리는 잔잔한 빗소리',
    desc: '촉촉한 빗방울이 유리창을 톡톡 두드리는 자연의 백색 소음',
    icon: '🌧️',
    tag: '집중 & 수면',
  },
  {
    type: 'fireplace',
    name: '타닥타닥 따스한 모닥불',
    desc: '벽난로 장작이 은은하게 타오르며 온기를 전하는 소리',
    icon: '🪵',
    tag: '따스한 안정',
  },
  {
    type: 'cozy_room',
    name: '아늑한 고양이 다락방',
    desc: '평화로운 오후의 햇살이 머무는 조용하고 차분한 공간 앰비언스',
    icon: '☕',
    tag: '깊은 쉼표',
  },
  {
    type: 'none',
    name: '소리 끄기 (무음)',
    desc: '조용한 상태에서 고양이와의 대화에만 집중합니다.',
    icon: '🔇',
    tag: '음소거',
  },
];

export const AmbienceModal: React.FC<AmbienceModalProps> = ({
  isOpen,
  onClose,
  currentAmbience,
  onSelectAmbience,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-white rounded-[2rem] sm:rounded-[2.5rem] max-w-md w-full p-6 shadow-2xl border border-[#F2E8DA] space-y-4"
      >
        <div className="flex justify-between items-center border-b border-[#F2E8DA] pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#FFF9F0] border border-[#FFEDD5] flex items-center justify-center text-[#D97706]">
              <Volume2 className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold text-[#4A443F]">
              힐링 ASMR & 앰비언스 사운드
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-[#A6998E] hover:text-[#4A443F] text-sm font-bold p-1 rounded-full hover:bg-[#FAF9F6] transition-colors"
          >
            ✕
          </button>
        </div>

        <p className="text-xs text-[#A6998E]">
          마음을 정화해주는 백색소음과 고양이 골골송을 배경음으로 켜두고 편안하게 머물러보세요.
        </p>

        <div className="space-y-2">
          {AMBIENCE_OPTIONS.map((item) => {
            const isSelected = currentAmbience === item.type;
            return (
              <button
                key={item.type}
                onClick={() => {
                  onSelectAmbience(item.type);
                }}
                className={`w-full p-3.5 rounded-2xl text-left border transition-all flex items-center justify-between cursor-pointer ${
                  isSelected
                    ? 'bg-[#FFF9F0] border-[#FFB347] ring-2 ring-[#FFB347]/20 shadow-xs'
                    : 'bg-[#FAF9F6] hover:bg-white border-[#F2E8DA]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{item.icon}</span>
                  <div>
                    <p className="text-xs font-bold text-[#4A443F]">{item.name}</p>
                    <p className="text-[11px] text-[#A6998E]">{item.desc}</p>
                  </div>
                </div>
                <span
                  className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                    isSelected
                      ? 'bg-[#FFB347] text-white shadow-2xs'
                      : 'bg-white text-[#A6998E] border border-[#F2E8DA]'
                  }`}
                >
                  {isSelected ? '재생 중' : item.tag}
                </span>
              </button>
            );
          })}
        </div>

        <div className="pt-2 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-2xl bg-[#FFB347] hover:bg-[#F59E0B] text-white text-xs font-bold shadow-xs cursor-pointer"
          >
            확인
          </button>
        </div>
      </motion.div>
    </div>
  );
};

