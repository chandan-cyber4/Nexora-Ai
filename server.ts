import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is not configured. Please set it in Settings > Secrets.');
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

function getErrorStatusAndMessage(err: unknown): { status: number; message: string } {
  const anyErr = err as { status?: number; message?: string };
  const msg = anyErr?.message || 'Unexpected AI service error.';
  if (msg.includes('GEMINI_API_KEY')) {
    return { status: 400, message: msg };
  }
  const status = typeof anyErr?.status === 'number' && anyErr.status >= 400 ? anyErr.status : 500;
  return { status, message: msg };
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  // 1. AI Study Assistant Chat
  app.post('/api/ai/chat', async (req: Request, res: Response) => {
    try {
      const { message, history = [], subject = 'General', studentProfile } = req.body as {
        message?: string;
        history?: Array<{ role: 'user' | 'model'; text: string }>;
        subject?: string;
        studentProfile?: { name?: string; program?: string };
      };

      if (!message || !message.trim()) {
        res.status(400).json({ error: 'Message is required.' });
        return;
      }

      const ai = getAiClient();
      const profileLine = studentProfile?.name
        ? `Student: ${studentProfile.name} (${studentProfile.program || 'B.Tech CSE · Sem 5'}).`
        : 'Student: B.Tech CSE · Sem 5.';

      const chat = ai.chats.create({
        model: 'gemini-4-hydrogen',
        config: {
          systemInstruction:
            `You are NEXORA AI Study Assistant, a concise, accurate academic tutor. ${profileLine} Current focus subject: ${subject}. Give clear step-by-step explanations, concrete examples, formulas when relevant, and actionable study tips. Keep formatting crisp with clean headings and bullet points.`,
        },
        history: history.map((h) => ({
          role: h.role,
          parts: [{ text: h.text }],
        })),
      });

      const result = await chat.sendMessage({ message: message.trim() });
      res.json({ reply: result.text || 'I could not generate a response.' });
    } catch (err) {
      const { status, message } = getErrorStatusAndMessage(err);
      res.status(status).json({ error: message });
    }
  });

  // 2. Smart Study Planner — AI Schedule Generator
  app.post('/api/ai/plan', async (req: Request, res: Response) => {
    try {
      const { goal, subject = 'Computer Science', availableHours = 3, day = 6 } = req.body as {
        goal?: string;
        subject?: string;
        availableHours?: number;
        day?: number;
      };

      if (!goal || !goal.trim()) {
        res.status(400).json({ error: 'Study goal is required.' });
        return;
      }

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Break down the study goal "${goal.trim()}" for ${subject} into 3 concrete, actionable study tasks that fit within ${availableHours} hours on December ${day}, 2026.`,
        config: {
          systemInstruction:
            'You are an academic study planner. Produce realistic, specific study tasks with crisp titles, due time windows, and priority levels.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              tasks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    subject: { type: Type.STRING },
                    dueLabel: { type: Type.STRING },
                    priority: { type: Type.STRING },
                    durationMinutes: { type: Type.INTEGER },
                  },
                  required: ['title', 'subject', 'dueLabel', 'priority', 'durationMinutes'],
                },
              },
            },
            required: ['tasks'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{"tasks":[]}').trim());
      res.json(parsed);
    } catch (err) {
      const { status, message } = getErrorStatusAndMessage(err);
      res.status(status).json({ error: message });
    }
  });

  // 3. AI Notes Generator
  app.post('/api/ai/notes', async (req: Request, res: Response) => {
    try {
      const { topic, subject = 'Computer Science', depth = 'Exam Prep' } = req.body as {
        topic?: string;
        subject?: string;
        depth?: string;
      };

      if (!topic || !topic.trim()) {
        res.status(400).json({ error: 'Topic is required.' });
        return;
      }

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Generate structured study notes for "${topic.trim()}" in ${subject} tailored for "${depth}". Include a crisp summary, 4 key concepts, 2 worked examples or formulas, and 3 flashcard Q&As.`,
        config: {
          systemInstruction:
            'You create crisp university-grade study notes with clear definitions, accurate formulas, and active-recall flashcards.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              summary: { type: Type.STRING },
              keyConcepts: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    heading: { type: Type.STRING },
                    detail: { type: Type.STRING },
                  },
                  required: ['heading', 'detail'],
                },
              },
              formulasOrExamples: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              flashcards: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    question: { type: Type.STRING },
                    answer: { type: Type.STRING },
                  },
                  required: ['question', 'answer'],
                },
              },
            },
            required: ['title', 'summary', 'keyConcepts', 'formulasOrExamples', 'flashcards'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (err) {
      const { status, message } = getErrorStatusAndMessage(err);
      res.status(status).json({ error: message });
    }
  });

  // 4. AI Quiz Studio Generator
  app.post('/api/ai/quiz', async (req: Request, res: Response) => {
    try {
      const { topic, subject = 'Computer Science', difficulty = 'Intermediate', count = 5 } = req.body as {
        topic?: string;
        subject?: string;
        difficulty?: string;
        count?: number;
      };

      if (!topic || !topic.trim()) {
        res.status(400).json({ error: 'Quiz topic is required.' });
        return;
      }

      const safeCount = Math.max(3, Math.min(8, Number(count) || 5));
      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Create a ${safeCount}-question multiple-choice quiz on "${topic.trim()}" (${subject}) at ${difficulty} university difficulty.`,
        config: {
          systemInstruction:
            'Generate unambiguous multiple-choice questions with exactly 4 options, a 0-based correctIndex, and a concise explanation for the correct answer.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              quizTitle: { type: Type.STRING },
              questions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    question: { type: Type.STRING },
                    options: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    correctIndex: { type: Type.INTEGER },
                    explanation: { type: Type.STRING },
                  },
                  required: ['question', 'options', 'correctIndex', 'explanation'],
                },
              },
            },
            required: ['quizTitle', 'questions'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{"quizTitle":"","questions":[]}').trim());
      res.json(parsed);
    } catch (err) {
      const { status, message } = getErrorStatusAndMessage(err);
      res.status(status).json({ error: message });
    }
  });

  // 5. English Learning Lab Evaluator
  app.post('/api/ai/english-feedback', async (req: Request, res: Response) => {
    try {
      const { prompt, responseText, mode = 'Speaking Script' } = req.body as {
        prompt?: string;
        responseText?: string;
        mode?: string;
      };

      if (!responseText || !responseText.trim()) {
        res.status(400).json({ error: 'Please enter or record a practice response first.' });
        return;
      }

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Evaluate this ${mode} response for the prompt "${prompt || 'Academic & Technical Fluency'}":\n\n"${responseText.trim()}"`,
        config: {
          systemInstruction:
            'You are an academic English coach. Provide constructive clarity, grammar, and vocabulary feedback, a 0-100 fluency rating, 3 specific improvements, and a polished rewritten version.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              fluencyScore: { type: Type.INTEGER },
              clarityLabel: { type: Type.STRING },
              strengths: { type: Type.STRING },
              improvements: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              polishedVersion: { type: Type.STRING },
            },
            required: ['fluencyScore', 'clarityLabel', 'strengths', 'improvements', 'polishedVersion'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (err) {
      const { status, message } = getErrorStatusAndMessage(err);
      res.status(status).json({ error: message });
    }
  });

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
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NEXORA AI server running on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
