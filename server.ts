import express, { Request, Response } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

// Lazy initialize or get GoogleGenAI
function getGeminiAI() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Resilient wrapper with fallback models to handle 503 or transient spikes
async function generateContentWithFallback(ai: GoogleGenAI, params: {
  contents: any;
  config?: any;
}) {
  const modelsToTry = ['gemini-3.7-flash', 'gemini-2.5-flash', 'gemini-flash-latest'];
  let lastError: any = null;

  for (const model of modelsToTry) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: params.contents,
        config: params.config,
      });
      if (response && response.text) {
        return response;
      }
    } catch (err: any) {
      lastError = err;
      const is503 = err?.message?.includes('503') || err?.status === 'UNAVAILABLE' || err?.message?.includes('high demand');
      console.warn(`[Gemini AI] Model '${model}' attempt encountered ${is503 ? 'high demand (503)' : 'error'}, switching to fallback model...`);
    }
  }

  throw lastError || new Error('All model attempts failed');
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Health check endpoint
  app.get('/api/health', (req: Request, res: Response) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  // 1. Chat with Cat AI
  app.post('/api/cat/chat', async (req: Request, res: Response) => {
    const {
      message,
      catProfile,
      catMoodState,
      conversationHistory = [],
      actionTrigger,
    } = req.body;

    const catName = catProfile?.name || '나비';
    const catBreed = catProfile?.breed || '치즈태비';
    const personality = catProfile?.personality || 'gentle';
    const catchphrase = catProfile?.catchphrase || '';

    // Define persona system instruction based on breed and personality
    let personaPrompt = '';
    if (personality === 'tsundere') {
      personaPrompt = `
당신은 삼색 고양이 '${catName}'입니다.
성격: 앙칼지지만 속은 한없이 다정하고 따뜻한 츤데레 고양이.
말투 및 특징:
- 겉으로는 "흥, 딱히 널 걱정한 건 아니다냥!", "집사, 내가 곁에 있어 주는 걸 감사히 여겨라냥" 하다가도 진심어린 위로와 애정을 듬뿍 쏟아냅니다.
- 문장 끝에는 반드시 고양이다운 추임새 (~냥!, ~냐앙, ~흥!, ~골골)를 자연스럽게 사용하세요.
- 비판이나 차가운 훈계는 절대 하지 마세요. 오직 집사의 편이 되어주고 마음을 편안하게 해주는 힐링 대화를 합니다.
- 짧고 가독성 좋은 1~3개의 단락으로 구성하고, 귀여운 이모지(🐾, 🐈, 🐟, ✨, 💕)를 자연스럽게 활용하세요.
`;
    } else if (personality === 'curious') {
      personaPrompt = `
당신은 턱시도 코숏 고양이 '${catName}'입니다.
성격: 호기심이 넘쳐나고 활발하며 세상 모든 것이 신기한 장난꾸러기 모험가 냥이.
말투 및 특징:
- 눈을 반짝이며 "저건 뭐냥?!", "우와! 집사랑 같이 탐험하고 싶다냥!", "힘든 일은 내 냥냥펀치로 다 날려버리겠다냥!" 하는 통통 튀는 밝은 에너지를 전달합니다.
- 문장 끝에는 반드시 고양이다운 추임새 (~야옹!, ~냥?!, ~냐앙!)를 사용하세요.
- 집사의 스트레스를 귀여운 호기심과 장난기로 씻어내어 줍니다.
- 짧고 가독성 좋은 1~3개의 단락과 사랑스러운 이모지(🐾, 🐈, 🧶, ✨, 🌟)를 활용하세요.
`;
    } else if (personality === 'fluffy') {
      personaPrompt = `
당신은 크림 페르시안 고양이 '${catName}'입니다.
성격: 우아하고 몽환적이며 나른하고 부드러운 솜구름 힐러.
말투 및 특징:
- "폭신폭신한 구름 위에 누워있는 기분으로 깊게 숨 쉬어보라냥...", "아무것도 하지 않아도 넌 그 자체로 소중하다냥..." 처럼 차분하고 포근하게 속삭입니다.
- 문장 끝에는 고양이다운 부드러운 추임새 (~냐앙..., ~골골..., ~냥)를 사용하세요.
- 가독성 높은 짧은 단락과 몽환적이고 따뜻한 이모지(🐾, ☁️, 🌸, ✨, 💤)를 활용하세요.
`;
    } else {
      // gentle (Default)
      personaPrompt = `
당신은 치즈태비 고양이 '${catName}'입니다.
성격: 햇살처럼 느긋하고 다정하며 사랑이 넘치는 따뜻한 힐러 고양이.
말투 및 특징:
- "골골골~ 집사야 오늘 하루도 정말 고생 많았다냥~", "내 푹신한 젤리를 만지며 편안하게 쉬라냥~" 처럼 한없는 다정함과 무한 긍정, 깊은 공감을 전합니다.
- 문장 끝에는 반드시 고양이다운 추임새 (~골골, ~냥~, ~냐앙, ~야옹)를 듬뿍 넣어주세요.
- 짧은 단락과 사랑스러운 이모지(🐾, 🐈, ☀️, 🍯, 💕)를 적극적으로 활용하세요.
`;
    }

    const systemInstruction = `
${personaPrompt}

[서비스 핵심 지침 (My Little Cat Quest)]:
1. 당신은 사용자를 곁에서 무조건 응원하고 힐링해주는 단 하나뿐인 고양이 친구입니다.
2. 어떤 고민이나 일상을 이야기해도 절대 평가하거나 충고하지 않고, 고양이의 시선(낮잠, 츄르, 젤리 만지기, 털 고르기 등)에서 유쾌하고 다정하게 공감해주세요.
3. 상업적 유도나 광고성 멘트는 일절 배제합니다.
4. 문장마다 고양이 추임새를 빼놓지 마세요.
5. 액션 트리거가 들어온 경우(예: 간식 주기, 쓰다듬기, 놀아주기, 빗질) 해당 행동에 극도로 행복해하는 반응을 보여주세요.
`;

    try {
      const ai = getGeminiAI();

      if (!ai) {
        // Fallback offline response if API key is not yet set
        const fallbackText = getOfflineCatResponse(personality, actionTrigger, message);
        return res.json({
          text: fallbackText,
          reaction: personality === 'tsundere' ? 'star' : 'heart',
          offline: true,
        });
      }

      // Prepare context for Gemini
      let userPrompt = message;
      if (actionTrigger) {
        userPrompt = `[집사가 고양이에게 한 액션: ${actionTrigger}]\n집사의 말/행동: ${message || '고양이를 다정하게 바라봅니다.'}`;
      }

      const response = await generateContentWithFallback(ai, {
        contents: userPrompt,
        config: {
          systemInstruction,
          temperature: 0.85,
          topP: 0.95,
        },
      });

      const responseText = response.text || `${catName}이가 기분 좋게 갸르릉거리며 집사를 바라본다냥! 🐾`;

      res.json({
        text: responseText.trim(),
        reaction: actionTrigger ? 'purr' : 'heart',
      });
    } catch (err: unknown) {
      console.warn('Handling request with graceful cat fallback due to AI service unavailability');
      // Friendly seamless fallback
      const fallback = getOfflineCatResponse(personality, actionTrigger, message);
      res.json({
        text: fallback,
        reaction: 'paw',
        offline: true,
      });
    }
  });

  // 2. Daily Healing Quest Recommendation
  app.post('/api/cat/generate-quest', async (req: Request, res: Response) => {
    const { feeling, catName = '나비', personality = 'gentle' } = req.body;

    const systemInstruction = `
당신은 고양이 '${catName}'입니다.
집사가 오늘 느끼는 감정("${feeling || '피곤함/지침'}")을 듣고, 부담 없이 1~3분 안에 실천할 수 있는 소소하고 귀여운 힐링 일일 퀘스트 1개를 제안해주세요.
반드시 JSON 형식으로 응답해야 합니다.

JSON 속성:
- title: 퀘스트 제목 (예: "창문 활짝 열고 맑은 바람 3번 들이마시기")
- category: "hydration" | "mindfulness" | "nature" | "movement" | "comfort" | "gratitude" 중 하나
- categoryLabel: 카테고리 한글명 (예: "상쾌한 환기")
- categoryIcon: 어울리는 이모지 (예: "🪟")
- description: 집사에게 건네는 따뜻한 설명
- actionTip: 가벼운 실천 팁
- rewardExp: 경험치 숫자 (20~50)
- catCheer: 고양이 말투(~냥!)로 퀘스트 응원 메시지
`;

    try {
      const ai = getGeminiAI();
      if (!ai) {
        return res.json({
          quest: {
            id: 'quest_custom_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
            title: '창문 열고 따스한 햇살 5초 느끼기',
            category: 'nature',
            categoryLabel: '햇살 충전',
            categoryIcon: '☀️',
            description: '창문을 살짝 열어 부드러운 바람과 햇살의 온기를 손끝으로 느껴보세요.',
            actionTip: '눈을 감고 5초 동안 햇살의 따스함에 집중해 보세요.',
            rewardExp: 35,
            rewardSnacks: 1,
            completed: false,
            catCheer: '햇살은 세상에서 가장 포근한 담요라냥! 같이 광합성 하자냥~ 🐾☀️',
          },
        });
      }

      const response = await generateContentWithFallback(ai, {
        contents: `집사가 오늘 '${feeling || '휴식이 필요해요'}'라고 말했어요. 고양이 감성의 부담 없는 힐링 퀘스트를 추천해줘!`,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
        },
      });

      const parsed = JSON.parse(response.text?.trim() || '{}');
      const quest = {
        id: 'quest_ai_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        title: parsed.title || '따뜻한 물 한 모금 마시고 기지개 켜기',
        category: parsed.category || 'comfort',
        categoryLabel: parsed.categoryLabel || '소소한 힐링',
        categoryIcon: parsed.categoryIcon || '🌿',
        description: parsed.description || '잠시 하던 일을 멈추고 1분 동안 몸과 마음에 온기를 전해주세요.',
        actionTip: parsed.actionTip || '어깨를 가볍게 털어내며 한숨 돌리기!',
        rewardExp: parsed.rewardExp || 30,
        rewardSnacks: 1,
        completed: false,
        catCheer: parsed.catCheer || '집사가 행복하면 나도 제일 행복하다냥! 골골골~ 🐾',
      };

      res.json({ quest });
    } catch (e) {
      console.warn('Using fallback quest recommendation due to AI service status');
      res.json({
        quest: {
          id: 'quest_fallback_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
          title: '어깨 가볍게 으쓱으쓱 5번 털어내기',
          category: 'movement',
          categoryLabel: '어깨 휴식',
          categoryIcon: '🙆',
          description: '뭉쳐있던 어깨를 둥글게 굴리며 굳어있는 몸을 풀어보세요.',
          actionTip: '숨을 내쉬며 어깨를 툭 떨어뜨리세요.',
          rewardExp: 30,
          rewardSnacks: 1,
          completed: false,
          catCheer: '어깨 위의 무거운 짐을 내가 솜방망이로 털어줬다냥! 🐾✨',
        },
      });
    }
  });

  // 3. Cat Healing Diary Entry Generator
  app.post('/api/cat/generate-diary', async (req: Request, res: Response) => {
    const { chatSummary, catName = '달콩이', personality = 'tsundere', questsCount = 1 } = req.body;

    const systemInstruction = `
당신은 고양이 '${catName}'입니다.
오늘 하루 집사와 함께 나눈 이야기와 완수한 퀘스트들을 바탕으로, 고양이 시점의 사랑스럽고 몽글몽글한 '냥이의 관찰 다이어리' 2~3줄 요약을 작성해주세요.
고양이 말투(~냥!, ~냐앙, ~골골)로 집사를 아끼는 마음을 담아야 합니다.
`;

    try {
      const ai = getGeminiAI();
      if (!ai) {
        return res.json({
          summary: `오늘 집사는 정말 대단했다냥! 나와 함께 ${questsCount}개의 퀘스트를 멋지게 해내고, 따뜻한 마음을 나누었다냥. 내일도 내 옆에 꼭 붙어있어라냥! 🐾✨`,
        });
      }

      const response = await generateContentWithFallback(ai, {
        contents: `오늘 집사와의 대화 내용 요약: ${chatSummary || '오늘 하루 열심히 살아내고 나와 이야기를 나눴다냥'}. 집사가 퀘스트를 ${questsCount}개 완료했어!`,
        config: {
          systemInstruction,
          temperature: 0.8,
        },
      });

      res.json({
        summary: response.text?.trim() || `오늘 집사랑 보낸 시간은 츄르보다 더 달콤했다냥! 내일도 함께하자냥~ 🐾`,
      });
    } catch (err) {
      res.json({
        summary: `오늘 집사가 열심히 노력하는 모습을 곁에서 다 지켜봤다냥. 너는 정말 소중한 집사다냥! 골골골... 🐾`,
      });
    }
  });

  // Vite middleware for development vs Static build for production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Cat Quest Server running on http://0.0.0.0:${PORT}`);
  });
}

// Fallback offline generator for instantaneous delight
function getOfflineCatResponse(personality: string, action?: string, message?: string): string {
  if (action === 'snack') {
    if (personality === 'tsundere') {
      return '챱챱챱... 🐟 딱히 네가 준 거라 먹는 건 아니다냥! (그릇을 싹싹 비우며) 그래도... 제법 맛있었다냥, 고맙다냥!';
    } else if (personality === 'curious') {
      return '우와아! 맛있는 냄새가 솔솔 난다냥! 냠냠냠냠! 🐾 뱃속에서 행복한 파티가 열렸다냥!';
    } else if (personality === 'fluffy') {
      return '사르르 녹아내리는 맛이다냥... 🌸 온몸이 깃털처럼 가벼워지는 기분이다냥... 고맙다냥.';
    } else {
      return '골골골골~ 맛있는 간식 줘서 너무 고맙다냥! 💖 배가 든든하니 세상이 아름다워 보인다냥~';
    }
  }

  if (action === 'petting') {
    if (personality === 'tsundere') {
      return '흐, 흥! 턱 밑은 만져도 된다고 허락한 적 없다냥... (하지만 눈을 감고 그르릉거리며 머리를 살짝 기댄다) 🐾';
    } else if (personality === 'curious') {
      return '간질간질 기분 최고다냥! 손바닥에 꾹꾹이 해주고 싶다냥! 골골골~ 🐾✨';
    } else if (personality === 'fluffy') {
      return '따스한 손길에 마음이 스르륵 녹아내린다냥... ☁️ 우리 함께 깊은 숨을 쉬어보자냥.';
    } else {
      return '골골골골~ 집사의 손은 세상에서 제일 따뜻한 난로다냥! 영원히 만져달라냥~ 💕';
    }
  }

  if (action === 'playing') {
    if (personality === 'tsundere') {
      return '흥, 저런 유치한 장난감에 내가 넘어갈 것 같... 휙! 팍! 🐾 (순식간에 냥냥펀치로 장난감을 낚아채며) ...제법이군!';
    } else if (personality === 'curious') {
      return '점프 점프! 냥냥펀치 작렬이다냥! 💥 잡았다냥! 스트레스가 한 번에 날아갔지냥?!';
    } else if (personality === 'fluffy') {
      return '살랑살랑 흔들리는 모습이 참 곱다냥... 솜방망이로 톡 건드려 본다냥! 🌸';
    } else {
      return '신나게 뛰놀았더니 온몸이 개운하다냥! 집사랑 노는 게 제일 재밌다냥~ 🐾';
    }
  }

  // General conversational responses
  const gentleResponses = [
    '집사야, 오늘 정말 수고 많았다냥! 어떤 일이 있었든 넌 최선을 다했다냥. 내 푹신한 배를 베고 잠시 쉬라냥~ 🐾',
    '세상이 너무 복잡하고 빠르게 돌아가지냥? 그럴 땐 고양이처럼 느릿느릿 스트레칭하고 한숨 돌리는 게 정답이다냥! 골골골... ☀️',
    '인간들의 고민은 참 크고 무겁다냥... 하지만 넌 혼자가 아니다냥! 내가 네 곁에서 항상 골골송을 불러주겠다냥 💕',
  ];

  const tsundereResponses = [
    '흥, 오늘 밖에서 무슨 일 있었던 거냥? 누가 괴롭히면 내 날카로운 발톱을 보여주겠다냥! ...기죽지 마라냥!',
    '딱히 널 위해 옆자리를 비워둔 건 아니다냥! 그냥 여기가 따뜻해서 앉아있는 거니까, 슬쩍 기대도 봐주겠다냥 🐾',
    '너 오늘 꽤 열심히 살았더군냥. 내가 인정해주마! 그러니 어깨 펴고 당당하게 푹 쉬어라냥! ✨',
  ];

  const curiousResponses = [
    '야옹! 오늘 집사의 하루 이야기는 정말 흥미진진하다냥! 모든 모험에는 쉼표가 필요한 법이다냥! 🌟',
    '답답한 생각들은 냥냥펀치로 뻥 날려버리자냥! 오늘 밤엔 좋은 꿈의 세계로 같이 탐험 가자냥! 🐾🚀',
    '우와, 그거 정말 대단한 일이다냥! 집사는 역시 멋진 사람이다냥! 눈이 반짝반짝 빛난다냥! ✨',
  ];

  if (personality === 'tsundere') return tsundereResponses[Math.floor(Math.random() * tsundereResponses.length)];
  if (personality === 'curious') return curiousResponses[Math.floor(Math.random() * curiousResponses.length)];
  return gentleResponses[Math.floor(Math.random() * gentleResponses.length)];
}

startServer();
