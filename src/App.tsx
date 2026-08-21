import React, { useState, useEffect, useRef } from 'react';
import {
  CatProfile,
  CatMoodState,
  ChatMessage,
  HealingQuest,
  InventoryItem,
  CatDiaryEntry,
  AmbienceSoundType,
  CatActionType,
} from './types';
import { CAT_PROFILES, INITIAL_INVENTORY } from './data/cats';
import { INITIAL_QUESTS } from './data/quests';
import { playAmbience, playMeowSound, playSnackMunchSound, playPetChime } from './utils/sound';
import { createUniqueId } from './utils/id';
import { MoodStatusHeader } from './components/MoodStatusHeader';
import { CatAvatar } from './components/CatAvatar';
import { CatGrowthBar } from './components/CatGrowthBar';
import { InteractionControls } from './components/InteractionControls';
import { CatAIChatView } from './components/CatAIChatView';
import { QuestSection } from './components/QuestSection';
import { HealingDiaryModal } from './components/HealingDiaryModal';
import { AmbienceModal } from './components/AmbienceModal';
import { GuideModal } from './components/GuideModal';
import { MessageSquareHeart, CheckSquare, BookOpen, Sparkles, Heart } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function App() {
  // 1. Current Selected Cat Profile
  const [selectedCat, setSelectedCat] = useState<CatProfile>(() => {
    const saved = localStorage.getItem('cat_quest_current_cat');
    if (saved) {
      const found = CAT_PROFILES.find((c) => c.id === saved);
      if (found) return found;
    }
    return CAT_PROFILES[0]; // Default to 삼색이 달콩
  });

  // 2. Cat Mood States (Keyed by Cat ID)
  const [moodStates, setMoodStates] = useState<Record<string, CatMoodState>>(() => {
    const saved = localStorage.getItem('cat_quest_mood_states');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.warn(e);
      }
    }
    const initial: Record<string, CatMoodState> = {};
    CAT_PROFILES.forEach((cat) => {
      initial[cat.id] = {
        happiness: 75,
        affection: 60,
        energy: 85,
        purrGauge: 40,
        currentAction: 'idle',
        level: 1,
        exp: 20,
        streakDays: 1,
      };
    });
    return initial;
  });

  // 3. Inventory Items
  const [inventory, setInventory] = useState<InventoryItem[]>(() => {
    const saved = localStorage.getItem('cat_quest_inventory');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.warn(e);
      }
    }
    return INITIAL_INVENTORY;
  });

  // 4. Daily Quests
  const [quests, setQuests] = useState<HealingQuest[]>(() => {
    const saved = localStorage.getItem('cat_quest_daily_quests');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.warn(e);
      }
    }
    return INITIAL_QUESTS;
  });

  // 5. Chat History (Keyed by Cat ID)
  const [chatHistories, setChatHistories] = useState<Record<string, ChatMessage[]>>(() => {
    const saved = localStorage.getItem('cat_quest_chat_histories');
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as Record<string, ChatMessage[]>;
        const seenIds = new Set<string>();
        const sanitized: Record<string, ChatMessage[]> = {};
        for (const [catId, msgs] of Object.entries(parsed)) {
          sanitized[catId] = msgs.map((m) => {
            if (!m.id || seenIds.has(m.id)) {
              const uniqueId = createUniqueId(m.sender || 'msg');
              seenIds.add(uniqueId);
              return { ...m, id: uniqueId };
            }
            seenIds.add(m.id);
            return m;
          });
        }
        return sanitized;
      } catch (e) {
        console.warn(e);
      }
    }
    const initial: Record<string, ChatMessage[]> = {};
    CAT_PROFILES.forEach((cat) => {
      initial[cat.id] = [
        {
          id: createUniqueId('welcome_' + cat.id),
          sender: 'cat',
          text: `야옹! 반갑다냥 집사야~ 🐾 나는 ${cat.name}이다냥!\n"${cat.catchphrase}"\n오늘 어떤 하루를 보냈는지 편하게 이야기해주라냥!`,
          timestamp: Date.now(),
          reaction: 'heart',
        },
      ];
    });
    return initial;
  });

  // 6. Diary Records
  const [diaryEntries, setDiaryEntries] = useState<CatDiaryEntry[]>(() => {
    const saved = localStorage.getItem('cat_quest_diary_entries');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.warn(e);
      }
    }
    return [
      {
        id: createUniqueId('diary_init_1'),
        date: new Date().toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', weekday: 'short' }),
        catId: 'calico_dalkong',
        catName: '달콩이',
        userTopic: '마이 리틀 캣 퀘스트의 첫 만남',
        catSummary: '새로운 집사를 만났다냥! 앞으로 매일매일 맛있는 간식도 먹고 힐링 퀘스트도 함께 해나갈 거다냥~ 🐾',
        moodStamp: 'happy',
        questsDone: 1,
      },
    ];
  });

  // 7. Active Navigation Tab (Mobile / Single view toggle: 'chat' | 'quests')
  const [activeTab, setActiveTab] = useState<'chat' | 'quests'>('chat');

  // 8. Modals
  const [isDiaryOpen, setIsDiaryOpen] = useState(false);
  const [isAmbienceOpen, setIsAmbienceOpen] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);

  // 9. Sound Ambience
  const [ambience, setAmbience] = useState<AmbienceSoundType>('none');
  const [isChatThinking, setIsChatThinking] = useState(false);

  const actionTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Current cat's state
  const currentMood = moodStates[selectedCat.id] || {
    happiness: 70,
    affection: 50,
    energy: 80,
    purrGauge: 30,
    currentAction: 'idle',
    level: 1,
    exp: 0,
    streakDays: 1,
  };

  const currentMessages = chatHistories[selectedCat.id] || [];

  // Persistence to localStorage
  useEffect(() => {
    localStorage.setItem('cat_quest_current_cat', selectedCat.id);
  }, [selectedCat]);

  useEffect(() => {
    localStorage.setItem('cat_quest_mood_states', JSON.stringify(moodStates));
  }, [moodStates]);

  useEffect(() => {
    localStorage.setItem('cat_quest_inventory', JSON.stringify(inventory));
  }, [inventory]);

  useEffect(() => {
    localStorage.setItem('cat_quest_daily_quests', JSON.stringify(quests));
  }, [quests]);

  useEffect(() => {
    localStorage.setItem('cat_quest_chat_histories', JSON.stringify(chatHistories));
  }, [chatHistories]);

  useEffect(() => {
    localStorage.setItem('cat_quest_diary_entries', JSON.stringify(diaryEntries));
  }, [diaryEntries]);

  // Handle Ambience playback
  const handleSelectAmbience = (type: AmbienceSoundType) => {
    setAmbience(type);
    playAmbience(type);
  };

  const handleToggleAmbienceQuick = () => {
    if (ambience === 'none') {
      handleSelectAmbience('purr');
    } else {
      handleSelectAmbience('none');
    }
  };

  // Cat Switch
  const handleSelectCat = (cat: CatProfile) => {
    setSelectedCat(cat);
    playMeowSound(cat.personality === 'tsundere' ? 'tsundere' : 'sweet');
  };

  // Update Cat Mood helper (supports functional updater or partial object)
  const updateCatMood = (
    catId: string,
    updater: Partial<CatMoodState> | ((current: CatMoodState) => Partial<CatMoodState>)
  ) => {
    setMoodStates((prev) => {
      const current = prev[catId] || {
        happiness: 75,
        affection: 60,
        energy: 85,
        purrGauge: 40,
        currentAction: 'idle',
        level: 1,
        exp: 20,
        streakDays: 1,
      };

      const updates = typeof updater === 'function' ? updater(current) : updater;

      let newExp = current.exp + (updates.exp !== undefined ? updates.exp : 0);
      let newLevel = updates.level !== undefined ? updates.level : current.level;
      if (newExp >= 100) {
        newLevel += Math.floor(newExp / 100);
        newExp = newExp % 100;
        // Level up celebration!
        confetti({
          particleCount: 60,
          spread: 80,
          origin: { y: 0.6 },
        });
      }

      return {
        ...prev,
        [catId]: {
          ...current,
          ...updates,
          happiness: Math.min(
            100,
            Math.max(
              0,
              updates.happiness !== undefined ? updates.happiness : current.happiness
            )
          ),
          affection: Math.min(
            100,
            Math.max(
              0,
              updates.affection !== undefined ? updates.affection : current.affection
            )
          ),
          purrGauge: Math.min(
            100,
            Math.max(
              0,
              updates.purrGauge !== undefined ? updates.purrGauge : current.purrGauge
            )
          ),
          level: newLevel,
          exp: newExp,
        },
      };
    });
  };

  // Set action with auto reset to idle
  const setCatAction = (action: CatActionType, duration = 3500) => {
    if (actionTimeoutRef.current) {
      clearTimeout(actionTimeoutRef.current);
    }
    updateCatMood(selectedCat.id, { currentAction: action });
    actionTimeoutRef.current = setTimeout(() => {
      updateCatMood(selectedCat.id, { currentAction: 'idle' });
    }, duration);
  };

  // Interactive Petting on Cat
  const handlePetCat = () => {
    setCatAction('petting', 2500);
    updateCatMood(selectedCat.id, (prev) => ({
      happiness: Math.min(100, prev.happiness + 3),
      affection: Math.min(100, prev.affection + 3),
      purrGauge: Math.min(100, prev.purrGauge + 8),
      exp: 3,
    }));
  };

  // Trigger care actions
  const handlePerformAction = async (action: CatActionType) => {
    setCatAction(action, 3500);

    let actionLabel = '쓰다듬기';
    if (action === 'playing') actionLabel = '장난감 놀아주기';
    if (action === 'sleeping') actionLabel = '낮잠 재우기';
    if (action === 'eating') actionLabel = '간식 주기';

    updateCatMood(selectedCat.id, (prev) => ({
      happiness: Math.min(100, prev.happiness + (action === 'playing' ? 12 : action === 'sleeping' ? 8 : 10)),
      affection: Math.min(100, prev.affection + 8),
      purrGauge: Math.min(100, prev.purrGauge + 15),
      exp: action === 'playing' ? 10 : action === 'sleeping' ? 6 : 8,
    }));

    // Send AI trigger message for dynamic cat speech response
    await requestCatAiSpeech(`[액션: ${actionLabel}]`, action === 'eating' ? 'snack' : action === 'playing' ? 'playing' : 'petting');
  };

  // Feed Snack Item
  const handleFeedItem = async (item: InventoryItem) => {
    // Decrease inventory count
    setInventory((prev) =>
      prev.map((i) => (i.id === item.id ? { ...i, count: Math.max(0, i.count - 1) } : i))
    );

    setCatAction('eating', 4000);
    updateCatMood(selectedCat.id, (prev) => ({
      happiness: Math.min(100, prev.happiness + item.happinessBonus),
      affection: Math.min(100, prev.affection + item.affectionBonus),
      purrGauge: Math.min(100, prev.purrGauge + 20),
      exp: 15,
    }));

    // Post to chat
    const actionText = `${selectedCat.name}에게 ${item.name}을(를) 선물했습니다! 🐟`;
    addSystemMessage(actionText);

    // Call Cat AI
    await requestCatAiSpeech(`[집사가 맛있는 ${item.name}을(를) 주었음!]`, 'snack');
  };

  // Add system message
  const addSystemMessage = (text: string) => {
    const sysMsg: ChatMessage = {
      id: createUniqueId('sys'),
      sender: 'system',
      text,
      timestamp: Date.now(),
    };
    setChatHistories((prev) => ({
      ...prev,
      [selectedCat.id]: [...(prev[selectedCat.id] || []), sysMsg],
    }));
  };

  // Request Cat AI Speech
  const requestCatAiSpeech = async (userPrompt: string, actionTrigger?: string) => {
    setIsChatThinking(true);
    try {
      const res = await fetch('/api/cat/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userPrompt,
          catProfile: selectedCat,
          catMoodState: currentMood,
          actionTrigger,
        }),
      });
      const data = await res.json();
      const catMsg: ChatMessage = {
        id: createUniqueId('cat'),
        sender: 'cat',
        text: data.text || `${selectedCat.name}이가 꼬리를 살랑이며 기분 좋게 그르릉거린다냥! 🐾`,
        timestamp: Date.now(),
        reaction: data.reaction || 'heart',
      };

      setChatHistories((prev) => ({
        ...prev,
        [selectedCat.id]: [...(prev[selectedCat.id] || []), catMsg],
      }));

      playMeowSound(selectedCat.personality === 'tsundere' ? 'tsundere' : 'sweet');
    } catch (e) {
      console.error(e);
    } finally {
      setIsChatThinking(false);
    }
  };

  // User sends text in chat
  const handleSendMessage = async (text: string) => {
    const userMsg: ChatMessage = {
      id: createUniqueId('user'),
      sender: 'user',
      text,
      timestamp: Date.now(),
    };

    setChatHistories((prev) => ({
      ...prev,
      [selectedCat.id]: [...(prev[selectedCat.id] || []), userMsg],
    }));

    // Slight affection boost for conversation
    updateCatMood(selectedCat.id, {
      affection: Math.min(100, currentMood.affection + 3),
      exp: 4,
    });

    await requestCatAiSpeech(text);
  };

  // Clear chat
  const handleClearChat = () => {
    const welcomeMsg: ChatMessage = {
      id: createUniqueId('welcome'),
      sender: 'cat',
      text: `야옹! 새로운 대화를 시작하자냥~ 🐾 편하게 마음속 이야기를 들려주라냥!`,
      timestamp: Date.now(),
      reaction: 'sparkle',
    };
    setChatHistories((prev) => ({
      ...prev,
      [selectedCat.id]: [welcomeMsg],
    }));
  };

  // Toggle Quest
  const handleToggleQuest = (questId: string) => {
    setQuests((prev) =>
      prev.map((q) => {
        if (q.id === questId) {
          const nextState = !q.completed;
          if (nextState) {
            // Reward EXP & snacks
            updateCatMood(selectedCat.id, (prevMood) => ({
              exp: q.rewardExp,
              happiness: Math.min(100, prevMood.happiness + 15),
              affection: Math.min(100, prevMood.affection + 12),
              purrGauge: Math.min(100, prevMood.purrGauge + 15),
            }));
            // Add snacks to inventory
            setInventory((inv) =>
              inv.map((i) => (i.id === 'churu' ? { ...i, count: i.count + q.rewardSnacks } : i))
            );
            addSystemMessage(`퀘스트 [${q.title}] 완료! +${q.rewardExp} EXP & 연어 츄르 ${q.rewardSnacks}개 획득! 🌟`);
          }
          return {
            ...q,
            completed: nextState,
            completedAt: nextState ? new Date().toISOString() : undefined,
          };
        }
        return q;
      })
    );
  };

  // Add custom quest
  const handleAddCustomQuest = (newQuest: HealingQuest) => {
    const questWithUniqueId = {
      ...newQuest,
      id: newQuest.id || createUniqueId('quest'),
    };
    setQuests((prev) => [questWithUniqueId, ...prev]);
    addSystemMessage(`새로운 맞춤 힐링 퀘스트 [${newQuest.title}] 추가되었다냥! 🐾`);
  };

  // Save today's diary
  const handleSaveTodayDiary = (summary: string) => {
    const completedCount = quests.filter((q) => q.completed).length;
    const newEntry: CatDiaryEntry = {
      id: createUniqueId('diary'),
      date: new Date().toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', weekday: 'short' }),
      catId: selectedCat.id,
      catName: selectedCat.name,
      userTopic: '오늘의 힐링 케어 & 대화',
      catSummary: summary,
      moodStamp: 'happy',
      questsDone: completedCount,
    };
    setDiaryEntries((prev) => [newEntry, ...prev]);
  };

  return (
    <div className="min-h-screen bg-[#FEFBF6] flex flex-col text-[#4A443F] selection:bg-[#FFEDD5]">
      {/* 1. Status Bar & Cat Selection */}
      <MoodStatusHeader
        currentCat={selectedCat}
        moodState={currentMood}
        onSelectCat={handleSelectCat}
        ambience={ambience}
        onToggleAmbience={handleToggleAmbienceQuick}
        onOpenAmbienceModal={() => setIsAmbienceOpen(true)}
        onOpenGuideModal={() => setIsGuideOpen(true)}
      />

      {/* 2. Main Content Stage */}
      <main className="flex-1 max-w-5xl w-full mx-auto p-3 sm:p-5 flex flex-col gap-4 sm:gap-5">
        {/* Top Interactive Cat Playground */}
        <section
          className="w-full rounded-[2rem] sm:rounded-[2.5rem] p-5 sm:p-6 bg-white border border-[#F2E8DA] shadow-sm relative overflow-visible flex flex-col items-center justify-center transition-colors duration-500"
        >
          {/* Top Quick Actions Bar (Diary, Quests) */}
          <div className="w-full flex items-center justify-between gap-2 mb-2 z-10">
            <div className="flex items-center gap-1.5 bg-[#FAF9F6] px-3.5 py-1.5 rounded-full text-xs font-bold text-[#4A443F] shadow-2xs border border-[#F2E8DA]">
              <span>{selectedCat.breed}</span>
              <span className="text-[#A6998E]">•</span>
              <span style={{ color: selectedCat.themeColor.primary }}>{selectedCat.name}</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                id="btn-open-diary"
                onClick={() => setIsDiaryOpen(true)}
                className="bg-[#FAF9F6] hover:bg-white text-[#4A443F] hover:text-[#D97706] border border-[#F2E8DA] hover:border-[#FFB347] px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#FFB347]" />
                <span>관찰 다이어리 ({diaryEntries.length})</span>
              </button>
            </div>
          </div>

          {/* Interactive Speech Bubble Card */}
          <div className="relative z-20 my-1 text-center max-w-md w-full px-2">
            <div className="bg-[#4A443F] text-white px-5 sm:px-6 py-2.5 sm:py-3 rounded-2xl text-xs sm:text-sm font-medium shadow-md relative inline-block text-center max-w-[95%]">
              <p className="leading-snug">
                {currentMood.currentAction === 'petting'
                  ? `골골송 발동 중냥... (${currentMood.purrGauge}% 🐾)`
                  : currentMood.currentAction === 'eating'
                  ? '냠냠! 집사가 준 간식이 최고다냥~ 🐟'
                  : currentMood.currentAction === 'playing'
                  ? '잡았다냥! 깃털 장난감 너무 재미있다냥! 🪶'
                  : currentMood.currentAction === 'sleeping'
                  ? 'Zzz... 푹신하고 따뜻해서 노곤노곤하다냥... 💤'
                  : selectedCat.catchphrase}
              </p>
              {/* Little down arrow for speech bubble */}
              <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-[#4A443F] rotate-45" />
            </div>
          </div>

          {/* Interactive Animated SVG Cat Character */}
          <CatAvatar
            cat={selectedCat}
            currentAction={currentMood.currentAction}
            purrGauge={currentMood.purrGauge}
            onPet={handlePetCat}
          />

          {/* Dynamic Satisfaction & EXP Progress Bar Card */}
          <CatGrowthBar cat={selectedCat} moodState={currentMood} />

          {/* Bottom Care & Interaction Buttons */}
          <div className="w-full mt-1 relative z-30">
            <InteractionControls
              cat={selectedCat}
              inventory={inventory}
              currentAction={currentMood.currentAction}
              onPerformAction={handlePerformAction}
              onFeedItem={handleFeedItem}
            />
          </div>
        </section>

        {/* Responsive Dual Layout (Chat & Quests) */}
        {/* Mobile Tab Switcher */}
        <div className="flex md:hidden bg-[#F2E8DA]/60 p-1 rounded-2xl border border-[#F2E8DA]">
          <button
            onClick={() => setActiveTab('chat')}
            className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'chat'
                ? 'bg-white text-[#4A443F] shadow-xs'
                : 'text-[#A6998E] hover:text-[#4A443F]'
            }`}
          >
            <MessageSquareHeart className="w-4 h-4 text-[#FFB347]" />
            <span>힐링 대화</span>
          </button>
          <button
            onClick={() => setActiveTab('quests')}
            className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'quests'
                ? 'bg-white text-[#4A443F] shadow-xs'
                : 'text-[#A6998E] hover:text-[#4A443F]'
            }`}
          >
            <CheckSquare className="w-4 h-4 text-[#10B981]" />
            <span>일일 퀘스트 ({quests.filter((q) => q.completed).length}/{quests.length})</span>
          </button>
        </div>

        {/* Content Grids */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-5 flex-1">
          {/* Left / Primary: Cat AI Chat View */}
          <div className={`md:col-span-7 flex flex-col ${activeTab === 'chat' ? 'block' : 'hidden md:block'}`}>
            <CatAIChatView
              cat={selectedCat}
              moodState={currentMood}
              messages={currentMessages}
              isThinking={isChatThinking}
              onSendMessage={handleSendMessage}
              onClearChat={handleClearChat}
            />
          </div>

          {/* Right / Secondary: Daily Healing Quests */}
          <div className={`md:col-span-5 flex flex-col ${activeTab === 'quests' ? 'block' : 'hidden md:block'}`}>
            <QuestSection
              cat={selectedCat}
              quests={quests}
              onToggleQuest={handleToggleQuest}
              onAddCustomQuest={handleAddCustomQuest}
            />
          </div>
        </div>
      </main>

      {/* 3. Footer */}
      <footer className="w-full py-4 text-center text-[#A6998E] text-xs border-t border-[#F2E8DA] bg-white/60 mt-6">
        <p className="font-medium text-xs text-[#4A443F]">
          🐾 마이 리틀 캣 퀘스트 • 따뜻한 위로와 소소한 쉼표를 전합니다
        </p>
      </footer>

      {/* 4. Modals */}
      <HealingDiaryModal
        isOpen={isDiaryOpen}
        onClose={() => setIsDiaryOpen(false)}
        currentCat={selectedCat}
        diaryEntries={diaryEntries}
        quests={quests}
        onSaveTodayDiary={handleSaveTodayDiary}
      />

      <AmbienceModal
        isOpen={isAmbienceOpen}
        onClose={() => setIsAmbienceOpen(false)}
        currentAmbience={ambience}
        onSelectAmbience={handleSelectAmbience}
      />

      <GuideModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
      />
    </div>
  );
}
