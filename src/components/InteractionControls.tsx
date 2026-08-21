import React, { useState } from 'react';
import { CatProfile, InventoryItem, CatActionType } from '../types';
import { playSnackMunchSound, playMeowSound, playPetChime } from '../utils/sound';
import { motion, AnimatePresence } from 'motion/react';

interface InteractionControlsProps {
  cat: CatProfile;
  inventory: InventoryItem[];
  currentAction: CatActionType;
  onPerformAction: (action: CatActionType, snackItem?: InventoryItem) => void;
  onFeedItem: (item: InventoryItem) => void;
}

export const InteractionControls: React.FC<InteractionControlsProps> = ({
  cat,
  inventory,
  currentAction,
  onPerformAction,
  onFeedItem,
}) => {
  const [showSnackMenu, setShowSnackMenu] = useState(false);
  const [showToyMenu, setShowToyMenu] = useState(false);

  const snacks = inventory.filter((item) => item.category === 'snack');
  const toys = inventory.filter((item) => item.category === 'toy');

  const isAnyMenuOpen = showSnackMenu || showToyMenu;

  const handleFeed = (item: InventoryItem) => {
    if (item.count <= 0) return;
    playSnackMunchSound();
    playMeowSound('sweet');
    onFeedItem(item);
    setShowSnackMenu(false);
  };

  const handleToy = (item: InventoryItem) => {
    playMeowSound('cheerful');
    onPerformAction('playing');
    setShowToyMenu(false);
  };

  const handlePet = () => {
    playPetChime();
    playMeowSound(cat.personality === 'tsundere' ? 'tsundere' : 'soft');
    onPerformAction('petting');
  };

  const handleSleep = () => {
    playMeowSound('soft');
    onPerformAction('sleeping');
  };

  return (
    <div className={`w-full relative ${isAnyMenuOpen ? 'z-[70]' : 'z-20'}`}>
      {/* Global Click-Outside Overlay Backdrop when dropdown is active */}
      {isAnyMenuOpen && (
        <div
          className="fixed inset-0 z-[75] bg-black/10 transition-opacity"
          onClick={() => {
            setShowSnackMenu(false);
            setShowToyMenu(false);
          }}
        />
      )}

      {/* Primary Action Buttons */}
      <div className="grid grid-cols-4 gap-2 sm:gap-3 max-w-lg mx-auto relative z-[76]">
        {/* 1. Feed Snack */}
        <div className="relative">
          <button
            id="btn-action-snack"
            onClick={() => {
              setShowSnackMenu(!showSnackMenu);
              setShowToyMenu(false);
            }}
            className={`w-full py-3 px-2 sm:py-3.5 sm:px-3 rounded-2xl flex flex-col items-center justify-center gap-1 text-xs font-bold transition-all shadow-sm cursor-pointer ${
              showSnackMenu || currentAction === 'eating'
                ? 'bg-[#F59E0B] text-white ring-2 ring-[#FFB347]/50 scale-102'
                : 'bg-[#FFB347] hover:bg-[#F59E0B] text-white'
            }`}
          >
            <span className="text-xl">🐟</span>
            <span>간식 주기</span>
            <span className="text-[10px] opacity-90 font-normal">
              {snacks.reduce((acc, cur) => acc + cur.count, 0)}개 보유
            </span>
          </button>

          {/* Snack Selection Popover */}
          <AnimatePresence>
            {showSnackMenu && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute bottom-full mb-3 left-0 w-72 sm:w-80 bg-white rounded-2xl p-3.5 shadow-2xl border-2 border-[#FFB347] z-[85]"
              >
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#F2E8DA]">
                  <span className="text-xs font-bold text-[#4A443F] flex items-center gap-1.5">
                    <span className="text-base">🐟</span>
                    <span>맛있는 간식 주기</span>
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-[#A6998E]">퀘스트로 보충</span>
                    <button
                      onClick={() => setShowSnackMenu(false)}
                      className="w-5 h-5 rounded-full bg-[#FAF9F6] text-[#A6998E] hover:text-[#4A443F] flex items-center justify-center text-xs font-bold cursor-pointer"
                      title="닫기"
                    >
                      ✕
                    </button>
                  </div>
                </div>
                <div className="space-y-1.5 max-h-52 overflow-y-auto pr-0.5">
                  {snacks.map((snack) => (
                    <button
                      key={snack.id}
                      id={`btn-snack-${snack.id}`}
                      disabled={snack.count <= 0}
                      onClick={() => handleFeed(snack)}
                      className={`w-full p-2.5 rounded-xl text-left flex items-center justify-between text-xs transition-all cursor-pointer ${
                        snack.count > 0
                          ? 'hover:bg-[#FFF9F0] border border-[#F2E8DA] hover:border-[#FFB347]'
                          : 'opacity-40 cursor-not-allowed bg-stone-50'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{snack.icon}</span>
                        <div>
                          <p className="font-semibold text-[#4A443F]">{snack.name}</p>
                          <p className="text-[10px] text-[#A6998E]">{snack.description}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-[#D97706] bg-[#FFF9F0] px-2 py-0.5 rounded-full text-[11px]">
                          x{snack.count}
                        </span>
                        <p className="text-[9px] text-[#FF8C69] mt-0.5 font-medium">+{snack.happinessBonus} 행복</p>
                      </div>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* 2. Pet / Groom */}
        <button
          id="btn-action-pet"
          onClick={handlePet}
          className={`w-full py-3 px-2 sm:py-3.5 sm:px-3 rounded-2xl flex flex-col items-center justify-center gap-1 text-xs font-bold transition-all shadow-sm cursor-pointer ${
            currentAction === 'petting' || currentAction === 'happy_purr'
              ? 'bg-[#EA580C] text-white ring-2 ring-[#FF8C69]/50 scale-102'
              : 'bg-[#FF8C69] hover:bg-[#EA580C] text-white'
          }`}
        >
          <span className="text-xl">🐾</span>
          <span>쓰다듬기</span>
          <span className="text-[10px] opacity-90 font-normal">골골송 UP</span>
        </button>

        {/* 3. Play Toy */}
        <div className="relative">
          <button
            id="btn-action-play"
            onClick={() => {
              setShowToyMenu(!showToyMenu);
              setShowSnackMenu(false);
            }}
            className={`w-full py-3 px-2 sm:py-3.5 sm:px-3 rounded-2xl flex flex-col items-center justify-center gap-1 text-xs font-bold transition-all shadow-sm cursor-pointer ${
              showToyMenu || currentAction === 'playing'
                ? 'bg-[#0EA5E9] text-white ring-2 ring-[#87CEEB]/50 scale-102'
                : 'bg-[#87CEEB] hover:bg-[#0EA5E9] text-white'
            }`}
          >
            <span className="text-xl">🪶</span>
            <span>놀아주기</span>
            <span className="text-[10px] opacity-90 font-normal">스트레스 해소</span>
          </button>

          {/* Toy Selection Popover */}
          <AnimatePresence>
            {showToyMenu && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute bottom-full mb-3 right-0 sm:right-auto sm:left-1/2 sm:-translate-x-1/2 w-72 sm:w-80 bg-white rounded-2xl p-3.5 shadow-2xl border-2 border-[#87CEEB] z-[85]"
              >
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#F2E8DA]">
                  <span className="text-xs font-bold text-[#4A443F] flex items-center gap-1.5">
                    <span className="text-base">🪶</span>
                    <span>신나는 장난감</span>
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-[#A6998E]">무제한 놀이</span>
                    <button
                      onClick={() => setShowToyMenu(false)}
                      className="w-5 h-5 rounded-full bg-[#FAF9F6] text-[#A6998E] hover:text-[#4A443F] flex items-center justify-center text-xs font-bold cursor-pointer"
                      title="닫기"
                    >
                      ✕
                    </button>
                  </div>
                </div>
                <div className="space-y-1.5 max-h-52 overflow-y-auto pr-0.5">
                  {toys.map((toy) => (
                    <button
                      key={toy.id}
                      id={`btn-toy-${toy.id}`}
                      onClick={() => handleToy(toy)}
                      className="w-full p-2.5 rounded-xl text-left flex items-center justify-between text-xs transition-all hover:bg-[#F0F9FF] border border-[#F2E8DA] hover:border-[#87CEEB] cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{toy.icon}</span>
                        <div>
                          <p className="font-semibold text-[#4A443F]">{toy.name}</p>
                          <p className="text-[10px] text-[#A6998E]">{toy.description}</p>
                        </div>
                      </div>
                      <span className="font-bold text-[#0284C7] bg-[#E0F2FE] px-2 py-0.5 rounded-full text-[10px]">
                        놀기
                      </span>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* 4. Rest / Sleep */}
        <button
          id="btn-action-sleep"
          onClick={handleSleep}
          className={`w-full py-3 px-2 sm:py-3.5 sm:px-3 rounded-2xl flex flex-col items-center justify-center gap-1 text-xs font-bold transition-all shadow-sm cursor-pointer ${
            currentAction === 'sleeping'
              ? 'bg-[#8B5CF6] text-white ring-2 ring-[#A78BFA]/50 scale-102'
              : 'bg-[#A78BFA] hover:bg-[#8B5CF6] text-white'
          }`}
        >
          <span className="text-xl">💤</span>
          <span>낮잠 재우기</span>
          <span className="text-[10px] opacity-90 font-normal">포근한 휴식</span>
        </button>
      </div>
    </div>
  );
};

