import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CatProfile, CatActionType } from '../types';
import { playPetChime, playMeowSound } from '../utils/sound';

interface CatAvatarProps {
  cat: CatProfile;
  currentAction: CatActionType;
  purrGauge: number;
  onPet: () => void;
  onActionComplete?: () => void;
}

interface FloatingParticle {
  id: number;
  x: number;
  y: number;
  text: string;
}

export const CatAvatar: React.FC<CatAvatarProps> = ({
  cat,
  currentAction,
  purrGauge,
  onPet,
}) => {
  const [isBlinking, setIsBlinking] = useState(false);
  const [particles, setParticles] = useState<FloatingParticle[]>([]);
  const [isHovering, setIsHovering] = useState(false);
  const [isPettingDragging, setIsPettingDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const lastPetTime = useRef<number>(0);

  // Periodic blinking effect
  useEffect(() => {
    const blinkInterval = setInterval(() => {
      setIsBlinking(true);
      setTimeout(() => setIsBlinking(false), 200);
    }, 4500 + Math.random() * 2000);

    return () => clearInterval(blinkInterval);
  }, []);

  // Handle petting particle spawn
  const spawnHeart = (clientX: number, clientY: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    const symbols = ['💖', '🐾', '✨', '💕', '🌸', '✨'];
    const text = symbols[Math.floor(Math.random() * symbols.length)];

    const newParticle: FloatingParticle = {
      id: Date.now() + Math.random(),
      x,
      y,
      text,
    };

    setParticles((prev) => [...prev.slice(-15), newParticle]);

    // Play soft chime
    playPetChime();

    // Occasional sweet meow when purr is high
    if (Math.random() > 0.65) {
      playMeowSound(cat.personality === 'tsundere' ? 'tsundere' : 'soft');
    }
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    setIsPettingDragging(true);
    spawnHeart(e.clientX, e.clientY);
    onPet();
    lastPetTime.current = Date.now();
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isPettingDragging) return;
    const now = Date.now();
    if (now - lastPetTime.current > 180) {
      spawnHeart(e.clientX, e.clientY);
      onPet();
      lastPetTime.current = now;
    }
  };

  const handlePointerUp = () => {
    setIsPettingDragging(false);
  };

  const isEating = currentAction === 'eating';
  const isPlaying = currentAction === 'playing';
  const isSleeping = currentAction === 'sleeping';
  const isPetting = currentAction === 'petting' || isPettingDragging || currentAction === 'happy_purr';

  // Cat color schemes
  const v = cat.visual;

  return (
    <div
      ref={containerRef}
      id="cat-stage"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
      className="relative w-full max-w-sm h-72 sm:h-80 mx-auto select-none cursor-pointer flex items-center justify-center touch-none group"
      title="고양이를 클릭하거나 쓰다듬어(드래그) 보세요! 🐾"
    >
      {/* Soft glowing ambient circle */}
      <div
        className="absolute w-56 h-56 sm:w-64 sm:h-64 rounded-full filter blur-2xl opacity-60 transition-all duration-700 pointer-events-none"
        style={{
          backgroundColor: cat.themeColor.accent,
        }}
      />

      {/* Cozy Mat / Cushion under cat */}
      <div className="absolute bottom-4 sm:bottom-6 w-52 sm:w-60 h-10 bg-[#F2E8DA]/80 border border-[#EADDCA] rounded-full shadow-inner transform -translate-x-1" />

      {/* Floating Petting Particles */}
      <AnimatePresence>
        {particles.map((p) => (
          <motion.div
            key={p.id}
            initial={{ opacity: 1, scale: 0.6, y: p.y, x: p.x }}
            animate={{ opacity: 0, scale: 1.4, y: p.y - 65, x: p.x + (Math.random() * 30 - 15) }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.1, ease: 'easeOut' }}
            className="absolute pointer-events-none text-xl sm:text-2xl z-40 font-bold drop-shadow-sm"
          >
            {p.text}
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Sleep Zzz Particles */}
      {isSleeping && (
        <div className="absolute top-8 right-12 z-30 pointer-events-none">
          <motion.div
            animate={{
              y: [-10, -45],
              x: [0, 15],
              opacity: [0, 1, 0],
              scale: [0.8, 1.3],
            }}
            transition={{ duration: 2.2, repeat: Infinity }}
            className="text-stone-600 font-hand text-2xl font-bold"
          >
            Zzz...
          </motion.div>
        </div>
      )}

      {/* Eating Bowl / Treat Animation */}
      {isEating && (
        <motion.div
          initial={{ scale: 0, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1 bg-white/90 px-3 py-1.5 rounded-full shadow-md border border-amber-200"
        >
          <span className="text-xl animate-bounce">🐟</span>
          <span className="text-xs font-bold text-amber-900 font-hand">냠냠 챱챱!</span>
        </motion.div>
      )}

      {/* Toy Animation */}
      {isPlaying && (
        <motion.div
          animate={{
            x: [-40, 40, -20, 30, 0],
            y: [-10, -40, -15, -35, -20],
            rotate: [0, 25, -20, 15, 0],
          }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-12 left-1/2 -translate-x-1/2 z-30 text-3xl pointer-events-none drop-shadow"
        >
          🪶
        </motion.div>
      )}

      {/* Cat Interactive Character SVG */}
      <motion.div
        animate={
          isSleeping
            ? { y: [0, 2, 0], scale: [1, 0.99, 1] }
            : isPlaying
            ? { y: [0, -18, 0, -10, 0], rotate: [0, 4, -4, 2, 0] }
            : isEating
            ? { y: [0, 6, 0, 4, 0] }
            : isPetting
            ? { y: [0, -4, 0], rotate: [0, 1, -1, 0] }
            : { y: [0, -4, 0] }
        }
        transition={{
          duration: isPlaying ? 0.9 : isPetting ? 0.3 : 3.5,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className={`relative z-20 w-52 sm:w-60 h-52 sm:h-60 transition-transform duration-200 ${
          purrGauge > 50 ? 'animate-purr' : ''
        }`}
      >
        <svg
          viewBox="0 0 200 200"
          className="w-full h-full filter drop-shadow-md overflow-visible"
        >
          <defs>
            {/* Soft fur shading gradient */}
            <linearGradient id={`grad-${cat.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={v.baseCoat} />
              <stop offset="100%" stopColor={v.baseCoat} stopOpacity="0.88" />
            </linearGradient>

            {/* Blush Gradient */}
            <radialGradient id="blush">
              <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#f43f5e" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* 1. Cat Tail (Animated wag) */}
          <g className="animate-tail-wag origin-bottom-right">
            <path
              d="M 140 145 C 175 140, 190 100, 175 75 C 168 63, 155 70, 160 82 C 170 105, 150 130, 130 140 Z"
              fill={v.furPattern === 'tuxedo' ? '#0f172a' : v.patchColor1 || v.baseCoat}
            />
            {/* Tail tip */}
            {v.furPattern === 'calico' && (
              <path
                d="M 175 75 C 168 63, 155 70, 160 82 C 167 92, 172 85, 175 75 Z"
                fill="#292524"
              />
            )}
            {v.furPattern === 'tuxedo' && (
              <circle cx="168" cy="74" r="7" fill="#ffffff" />
            )}
          </g>

          {/* 2. Cat Body */}
          <path
            d="M 60 140 C 50 115, 60 80, 100 80 C 140 80, 150 115, 140 140 C 135 155, 65 155, 60 140 Z"
            fill={`url(#grad-${cat.id})`}
          />

          {/* Calico / Tabby / Tuxedo Body Markings */}
          {v.furPattern === 'calico' && (
            <>
              {/* Orange patch on shoulder */}
              <path
                d="M 65 110 C 60 95, 75 88, 88 92 C 80 110, 70 120, 65 110 Z"
                fill={v.patchColor1}
              />
              {/* Black patch on side */}
              <path
                d="M 125 105 C 140 98, 145 118, 135 132 C 122 130, 120 115, 125 105 Z"
                fill={v.patchColor2}
              />
            </>
          )}

          {v.furPattern === 'tabby' && (
            <g stroke={v.patchColor1} strokeWidth="3.5" strokeLinecap="round" opacity="0.6">
              <path d="M 65 105 Q 80 112 70 125" />
              <path d="M 135 105 Q 120 112 130 125" />
              <path d="M 72 90 Q 85 96 78 105" />
              <path d="M 128 90 Q 115 96 122 105" />
            </g>
          )}

          {/* 3. White Belly / Chest */}
          <ellipse cx="100" cy="125" rx="25" ry="18" fill={v.bellyColor} />

          {/* 4. Cat Front Paws (with cute pink pads when happy) */}
          <g>
            <ellipse cx="80" cy="148" rx="12" ry="7" fill={v.bellyColor} />
            <ellipse cx="120" cy="148" rx="12" ry="7" fill={v.bellyColor} />
            {/* Claws / toes lines */}
            <path d="M 76 146 L 76 151 M 84 146 L 84 151" stroke="#cbd5e1" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M 116 146 L 116 151 M 124 146 L 124 151" stroke="#cbd5e1" strokeWidth="1.5" strokeLinecap="round" />
          </g>

          {/* 5. Cat Ears */}
          {/* Left Ear */}
          <g className="transition-transform duration-300">
            <path
              d="M 58 60 L 45 22 C 55 24, 75 38, 78 50 Z"
              fill={v.furPattern === 'calico' ? v.patchColor1 : v.baseCoat}
            />
            {/* Inner Ear */}
            <path d="M 60 55 L 50 28 C 57 30, 70 42, 73 48 Z" fill={v.earColor} />
          </g>

          {/* Right Ear */}
          <g className="transition-transform duration-300">
            <path
              d="M 142 60 L 155 22 C 145 24, 125 38, 122 50 Z"
              fill={v.furPattern === 'calico' ? v.patchColor2 : v.furPattern === 'tuxedo' ? '#0f172a' : v.baseCoat}
            />
            {/* Inner Ear */}
            <path d="M 140 55 L 150 28 C 143 30, 130 42, 127 48 Z" fill={v.earColor} />
          </g>

          {/* 6. Cat Head */}
          <circle cx="100" cy="65" r="42" fill={`url(#grad-${cat.id})`} />

          {/* Head Markings */}
          {v.furPattern === 'calico' && (
            <>
              {/* Orange forehead patch */}
              <path
                d="M 70 36 C 60 45, 62 60, 72 65 C 80 50, 85 40, 70 36 Z"
                fill={v.patchColor1}
              />
              {/* Black right forehead patch */}
              <path
                d="M 130 36 C 140 45, 138 60, 128 65 C 120 50, 115 40, 130 36 Z"
                fill={v.patchColor2}
              />
            </>
          )}

          {v.furPattern === 'tabby' && (
            <g stroke={v.patchColor1} strokeWidth="3" strokeLinecap="round" opacity="0.7">
              {/* Tabby M on forehead */}
              <path d="M 90 40 L 95 48 L 100 42 L 105 48 L 110 40" fill="none" />
              <path d="M 64 62 Q 74 65 67 72" fill="none" />
              <path d="M 136 62 Q 126 65 133 72" fill="none" />
            </g>
          )}

          {v.furPattern === 'tuxedo' && (
            <path
              d="M 75 75 L 100 50 L 125 75 L 120 100 L 80 100 Z"
              fill="#ffffff"
            />
          )}

          {/* 7. Cheeks & Blush */}
          <circle cx="75" cy="72" r="10" fill="url(#blush)" />
          <circle cx="125" cy="72" r="10" fill="url(#blush)" />

          {/* 8. Eyes */}
          {isSleeping || (isPetting && !isHovering) ? (
            /* Happy / Sleepy closed eyes ( ^ ^ ) */
            <g stroke="#3f3f46" strokeWidth="3" strokeLinecap="round" fill="none">
              <path d="M 76 64 Q 85 54 94 64" />
              <path d="M 106 64 Q 115 54 124 64" />
            </g>
          ) : isBlinking ? (
            /* Blinking closed slit */
            <g stroke="#3f3f46" strokeWidth="3" strokeLinecap="round" fill="none">
              <path d="M 76 64 L 94 64" />
              <path d="M 106 64 L 124 64" />
            </g>
          ) : (
            /* Expressive open anime eyes */
            <g>
              {/* Left Eye */}
              <circle cx="85" cy="62" r="9" fill={v.eyeColor} />
              <circle cx="85" cy="62" r="6" fill="#18181b" />
              {/* Sparkle highlights */}
              <circle cx="82" cy="59" r="3" fill="#ffffff" />
              <circle cx="87" cy="65" r="1.5" fill="#ffffff" />

              {/* Right Eye */}
              <circle cx="115" cy="62" r="9" fill={v.eyeColor} />
              <circle cx="115" cy="62" r="6" fill="#18181b" />
              {/* Sparkle highlights */}
              <circle cx="112" cy="59" r="3" fill="#ffffff" />
              <circle cx="117" cy="65" r="1.5" fill="#ffffff" />
            </g>
          )}

          {/* 9. Cute Nose */}
          <polygon
            points="97,71 103,71 100,75"
            fill={v.noseColor}
          />

          {/* 10. Cat Mouth (W shape) */}
          {isEating ? (
            /* Chewing open mouth */
            <ellipse cx="100" cy="79" rx="4" ry="3" fill="#fb7185" />
          ) : (
            /* Gentle :3 mouth */
            <path
              d="M 94 77 Q 97 81 100 76 Q 103 81 106 77"
              stroke="#52525b"
              strokeWidth="2.2"
              strokeLinecap="round"
              fill="none"
            />
          )}

          {/* 11. Whiskers */}
          <g stroke="#71717a" strokeWidth="1.5" strokeLinecap="round" opacity="0.65">
            {/* Left Whiskers */}
            <line x1="68" y1="73" x2="48" y2="70" />
            <line x1="68" y1="76" x2="46" y2="78" />
            <line x1="68" y1="79" x2="50" y2="86" />

            {/* Right Whiskers */}
            <line x1="132" y1="73" x2="152" y2="70" />
            <line x1="132" y1="76" x2="154" y2="78" />
            <line x1="132" y1="79" x2="150" y2="86" />
          </g>

          {/* Collar & Bell */}
          <path
            d="M 76 96 Q 100 106 124 96"
            stroke={cat.themeColor.primary}
            strokeWidth="5"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="100" cy="103" r="5" fill="#fbbf24" stroke="#d97706" strokeWidth="1" />
          <circle cx="100" cy="104" r="1.5" fill="#78350f" />
        </svg>
      </motion.div>

      {/* Floating Action Tip Indicator */}
      <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-stone-800/80 backdrop-blur-xs text-white text-xs px-3 py-1 rounded-full whitespace-nowrap pointer-events-none flex items-center gap-1.5 shadow-sm font-hand">
        <span>🐾</span>
        <span>손을 대거나 문지르면 기분 좋게 골골송을 불러요!</span>
      </div>
    </div>
  );
};
