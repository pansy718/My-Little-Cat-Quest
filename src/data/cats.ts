import { CatProfile, InventoryItem } from '../types';

export const CAT_PROFILES: CatProfile[] = [
  {
    id: 'calico_dalkong',
    name: '달콩이',
    breed: '삼색이',
    personality: 'tsundere',
    personalityLabel: '새침하지만 따뜻한 츤데레',
    catchphrase: '흥, 딱히 널 기다린 건 아니다냥... 옆에 있어주마!',
    intro: '새침 도도한 눈빛 뒤에 숨겨진 퐁퐁 솟는 따뜻함! 가끔 꼬리로 툭 건드리며 은근슬쩍 위로해주는 삼색 고양이 달콩이에요.',
    endingPhrase: ['~냥!', '~냐앙', '~흥!'],
    themeColor: {
      primary: '#ea580c', // Warm Amber/Orange
      secondary: '#78350f',
      accent: '#fed7aa',
      lightBg: '#fff7ed',
      badgeBg: '#ffedd5',
    },
    visual: {
      baseCoat: '#ffffff',
      furPattern: 'calico',
      patchColor1: '#f97316', // Orange patch
      patchColor2: '#292524', // Black patch
      eyeColor: '#10b981', // Emerald green
      earColor: '#fbcfe8',
      bellyColor: '#ffffff',
      noseColor: '#fb7185',
    },
    favoriteTreat: '바삭 멸치 스낵 & 연어볼',
    favoriteToy: '깃털 오뎅꼬치',
    comfortQuote: '너 오늘 애썼다는 거 내가 제일 잘 안다냥. 그러니 푹 쉬어라냥!',
  },
  {
    id: 'cheese_nabi',
    name: '나비',
    breed: '치즈태비',
    personality: 'gentle',
    personalityLabel: '느긋하고 포근한 힐러',
    catchphrase: '햇살 아래서 골골송 부르자냥~ 집사야 오늘도 수고했어!',
    intro: '햇볕에 바싹 말린 솜이불처럼 따스하고 다정한 치즈 고양이 나비예요. 곁에 머물며 끊임없는 골골송으로 당신의 마음에 평화를 선물해요.',
    endingPhrase: ['~골골', '~냥~', '~냐앙'],
    themeColor: {
      primary: '#d97706', // Golden Honey
      secondary: '#92400e',
      accent: '#fef3c7',
      lightBg: '#fefce8',
      badgeBg: '#fef08a',
    },
    visual: {
      baseCoat: '#fbbf24', // Warm Cheese
      furPattern: 'tabby',
      patchColor1: '#d97706', // Amber stripes
      eyeColor: '#f59e0b', // Golden Amber
      earColor: '#fde68a',
      bellyColor: '#fef3c7',
      noseColor: '#f43f5e',
    },
    favoriteTreat: '말랑 닭가슴살 츄르',
    favoriteToy: '반짝 레이저 빛',
    comfortQuote: '세상이 조금 버거울 땐, 내 푹신한 배를 보고 한숨 돌리라냥~',
  },
  {
    id: 'tuxedo_cookie',
    name: '쿠키',
    breed: '턱시도 코숏',
    personality: 'curious',
    personalityLabel: '호기심 가득한 꼬마 탐험가',
    catchphrase: '저기 반짝이는 건 뭐냥?! 같이 신나는 모험 가자냥!',
    intro: '말쑥한 턱시도와 찹쌀떡 양말을 신은 호기심 대장 쿠키예요! 모든 것에 눈을 반짝이며 당신의 하루에 통통 튀는 기운을 불어넣어 줘요.',
    endingPhrase: ['~야옹!', '~냥?!', '~냐앙!'],
    themeColor: {
      primary: '#475569', // Slate
      secondary: '#0f172a',
      accent: '#e2e8f0',
      lightBg: '#f8fafc',
      badgeBg: '#cbd5e1',
    },
    visual: {
      baseCoat: '#1e293b', // Deep Dark Tuxedo
      furPattern: 'tuxedo',
      patchColor1: '#ffffff', // White chest & paws
      eyeColor: '#eab308', // Bright Yellow
      earColor: '#fecdd3',
      bellyColor: '#ffffff',
      noseColor: '#1e293b',
    },
    favoriteTreat: '참치 캣닢 젤리',
    favoriteToy: '딸랑방울 쥐돌이 인형',
    comfortQuote: '우울한 일은 내가 냥냥펀치로 뻥 날려버리겠다냥!',
  },
  {
    id: 'cream_bbosong',
    name: '뽀송이',
    breed: '크림 페르시안',
    personality: 'fluffy',
    personalityLabel: '우아하고 나른한 솜구름',
    catchphrase: '몽실몽실 구름 위를 걷는 기분으로 푹 쉬어보자냥...',
    intro: '깃털처럼 부드러운 털결과 우아한 눈빛을 지닌 크림빛 고양이 뽀송이에요. 조용한 공간에서 당신의 숨소리에 맞춰 차분한 위로를 전해요.',
    endingPhrase: ['~냐앙...', '~골골...', '~냥'],
    themeColor: {
      primary: '#9333ea', // Soft Lavender Plum
      secondary: '#581c87',
      accent: '#f3e8ff',
      lightBg: '#faf5ff',
      badgeBg: '#e9d5ff',
    },
    visual: {
      baseCoat: '#fef08a', // Cream/Soft Ivory
      furPattern: 'cream',
      patchColor1: '#fae8ff',
      eyeColor: '#38bdf8', // Aqua Blue
      earColor: '#f5d0fe',
      bellyColor: '#ffffff',
      noseColor: '#f472b6',
    },
    favoriteTreat: '연어 밀크 푸딩',
    favoriteToy: '부드러운 양모볼',
    comfortQuote: '아무것도 하지 않아도 괜찮다냥. 그저 존재하는 것만으로도 소중하다냥.',
  },
];

export const INITIAL_INVENTORY: InventoryItem[] = [
  {
    id: 'churu',
    name: '연어 츄르',
    icon: '🐟',
    category: 'snack',
    count: 5,
    description: '고양이가 제일 좋아하는 마성의 촉촉한 연어 츄르',
    happinessBonus: 20,
    affectionBonus: 15,
    action: 'eating',
  },
  {
    id: 'dried_fish',
    name: '바삭 멸치',
    icon: '🦐',
    category: 'snack',
    count: 3,
    description: '칼슘이 풍부하고 고소하게 건조된 바삭 멸치',
    happinessBonus: 15,
    affectionBonus: 10,
    action: 'eating',
  },
  {
    id: 'catnip_leaf',
    name: '유기농 캣닢잎',
    icon: '🌿',
    category: 'snack',
    count: 2,
    description: '향긋한 향으로 기분을 붕 뜨게 만드는 마법의 허브',
    happinessBonus: 30,
    affectionBonus: 20,
    action: 'eating',
  },
  {
    id: 'feather_wand',
    name: '깃털 낚싯대',
    icon: '🪶',
    category: 'toy',
    count: 1,
    description: '살랑살랑 흔들면 냥냥펀치 본능을 깨우는 깃털 장난감',
    happinessBonus: 25,
    affectionBonus: 15,
    action: 'playing',
  },
  {
    id: 'laser_pointer',
    name: '도트 레이저',
    icon: '🔴',
    category: 'toy',
    count: 1,
    description: '벽과 바닥을 날아다니는 신기한 빨간 점',
    happinessBonus: 20,
    affectionBonus: 12,
    action: 'playing',
  },
  {
    id: 'grooming_brush',
    name: '하트 빗',
    icon: '🪮',
    category: 'toy',
    count: 1,
    description: '부드럽게 털을 빗어주면 절로 골골송이 나오는 힐링 브러시',
    happinessBonus: 25,
    affectionBonus: 25,
    action: 'happy_purr',
  },
];
