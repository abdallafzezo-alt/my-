import 'dotenv/config';
import { GoogleGenAI } from '@google/genai';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const MODEL_NAME = 'gemini-4-hydrogen';

interface ChatMessageInput {
  role: 'user' | 'model';
  text: string;
}

interface ChatRequestBody {
  messages?: ChatMessageInput[];
  subjectTitle?: string;
  pageTitle?: string;
  pageContent?: string;
}

function createGeminiClient() {
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function mapGeminiError(error: unknown): { status: number; message: string } {
  const errObj = error as { status?: number; message?: string };
  const rawMessage = errObj?.message || 'حدث خطأ غير متوقع أثناء الاتصال بـ Gemini.';
  const status = typeof errObj?.status === 'number' ? errObj.status : 500;

  if (
    status === 403 ||
    status === 400 ||
    rawMessage.includes('API_KEY_INVALID') ||
    rawMessage.includes('PERMISSION_DENIED')
  ) {
    return {
      status: status === 400 ? 400 : 403,
      message:
        'تعذر التحقق من مفتاح Gemini API. يرجى التأكد من إعداد GEMINI_API_KEY في لوحة Settings > Secrets.',
    };
  }

  if (status === 429 || rawMessage.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message:
        'تم تجاوز حد الاستخدام المتاح حالياً لخدمة Gemini API. يرجى المحاولة بعد قليل أو مراجعة الحصة في Settings > Secrets.',
    };
  }

  if (status === 404 || rawMessage.includes('NOT_FOUND')) {
    return {
      status: 404,
      message: `النموذج المطلوب (${MODEL_NAME}) غير متاح حالياً.`,
    };
  }

  return {
    status: 500,
    message: rawMessage,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/gemini/chat', async (req: Request, res: Response) => {
    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({
        error:
          'مفتاح GEMINI_API_KEY غير متوفر على الخادم. يرجى إعداده في لوحة Settings > Secrets.',
      });
      return;
    }

    const body = req.body as ChatRequestBody;
    const messages = Array.isArray(body?.messages) ? body.messages : [];
    const lastMessage = messages[messages.length - 1];

    if (!lastMessage || lastMessage.role !== 'user' || !lastMessage.text?.trim()) {
      res.status(400).json({ error: 'يرجى كتابة سؤال صالح للمساعد الذكي.' });
      return;
    }

    const systemParts = [
      'أنت المساعد الأكاديمي الذكي لتطبيق «سكاشن التعاون الزراعي» الخاص بطلاب المعهد العالي للتعاون الزراعي.',
      'أجب دائماً باللغة العربية الفصحى المبسطة والواضحة وبأسلوب تعليمي منظم (نقاط مرقمة أو فقرات قصيرة مع إبراز المصطلحات المهمة).',
      'اجعل الإجابة مركزة ومفيدة للطالب (نحو 80 إلى 220 كلمة) ما لم يطلب الطالب شرحاً مطولاً.',
      'عند الإجابة عن أسئلة المنهج، التزم بالمعلومات العلمية الواردة في سياق السكشن المرفق ولا تختلق أرقاماً أو نسباً غير دقيقة.',
    ];

    if (body.subjectTitle) {
      systemParts.push(`المادة الحالية: ${body.subjectTitle}.`);
    }
    if (body.pageTitle) {
      systemParts.push(`عنوان الصفحة الحالية: ${body.pageTitle}.`);
    }
    if (body.pageContent) {
      systemParts.push(`محتوى الصفحة المرجعي:\n${body.pageContent.slice(0, 3500)}`);
    }

    const history = messages.slice(0, -1).map((m) => ({
      role: m.role === 'model' ? 'model' : 'user',
      parts: [{ text: String(m.text || '').slice(0, 2000) }],
    }));

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');

    try {
      const ai = createGeminiClient();
      const chat = ai.chats.create({
        model: MODEL_NAME,
        config: {
          systemInstruction: systemParts.join('\n\n'),
        },
        history,
      });

      const streamResponse = await chat.sendMessageStream({
        message: lastMessage.text.trim(),
      });

      for await (const chunk of streamResponse) {
        const chunkText = chunk.text;
        if (chunkText) {
          res.write(`data: ${JSON.stringify({ text: chunkText })}\n\n`);
        }
      }

      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (error) {
      const mapped = mapGeminiError(error);
      res.write(`data: ${JSON.stringify({ error: mapped.message })}\n\n`);
      res.end();
    }
  });

  const isProduction = process.env.NODE_ENV === 'production';

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distPath, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
