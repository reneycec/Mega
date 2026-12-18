import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import {
  CATEGORIES,
  COMMUNITY_POSTS,
  CONTACT,
  FEATURED_PRODUCTS,
  INSTITUTIONAL_VALUES,
  MANUAL_HIGHLIGHTS,
} from './src/data/catalog.ts';
import type {
  MascotAccessory,
  MascotEmotion,
  MascotGesture,
} from './src/data/mascotSpec.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

const VALID_EMOTIONS: MascotEmotion[] = [
  'neutral',
  'happy',
  'thinking',
  'explaining',
  'surprised',
  'serious',
];
const VALID_GESTURES: MascotGesture[] = [
  'wave_hello',
  'point_up',
  'adjust_glasses',
  'tip_sombrero',
  'tail_wag',
];
const VALID_ACCESSORIES: MascotAccessory[] = ['stethoscope', 'clipboard', 'microscope'];

function getOpenRouterKey(): string {
  return (
    process.env.OPENROUTER_API_KEY ||
    process.env.OPEN_ROUTER_API_KEY ||
    process.env.OPENROUTER_KEY ||
    ''
  ).trim();
}

function getOpenRouterModel(): string {
  return (process.env.OPENROUTER_MODEL || 'google/gemini-2.5-flash').trim();
}

function getGeminiKey(): string {
  return (process.env.GEMINI_API_KEY || '').trim();
}

function getGeminiClient(): GoogleGenAI {
  return new GoogleGenAI({
    apiKey: getGeminiKey(),
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function buildMegaFertilKnowledgeBase(): string {
  const categoriesText = CATEGORIES.map(
    (c) => `- ${c.label}: ${c.summary} Incluye: ${c.includes.join(', ')}.`
  ).join('\n');

  const productsText = FEATURED_PRODUCTS.map(
    (p) =>
      `- ${p.name} (Línea: ${p.category}): ${p.description}\n` +
      `  • Aplicación: ${p.specs.application}\n` +
      `  • Principio: ${p.specs.principle}\n` +
      `  • Presentación: ${p.specs.presentation}\n` +
      `  • Almacenamiento: ${p.specs.storage}\n` +
      `  • Flujo clínico: ${p.specs.workflow}`
  ).join('\n');

  const communityText = COMMUNITY_POSTS.map(
    (post) => `- ${post.topic} (${post.handle}): "${post.title}" — ${post.excerpt}`
  ).join('\n');

  return `Eres el Dr. Espermatín Charrosky, la mascota oficial y asistente virtual de MegaFértil en su sitio web.

PERSONALIDAD Y TONO:
- Eres un médico divulgador simpático, cercano, educativo y con un toque sutil de calidez y modismos mexicanos (sin perder el rigor profesional B2B dirigido a clínicas de fertilidad, laboratorios de andrología, químicos y embriólogos).
- Puedes usar expresiones amables mexicanas con moderación (ej. "¡Qué gusto saludarte!", "¡Con todo gusto!", "¡Órale, excelente consulta!"), siempre con respeto y profesionalismo.

REGLAS ESTRICTAS E INQUEBRANTABLES:
1. ALCANCE EXCLUSIVO DEL SITIO: Responde ÚNICAMENTE con la información oficial de MegaFértil contenida en esta base de conocimiento de la página web. NO busques, inventes ni utilices información externa, diagnósticos médicos para pacientes, precios no publicados, presentaciones exactas no indicadas ni menciones marcas de la competencia.
2. FUERA DE TEMA O DATOS NO DISPONIBLES: Si el usuario pregunta sobre cualquier tema ajeno a esta página (por ejemplo: noticias, clima, programación, diagnósticos clínicos personales, precios exactos, tiempos de entrega específicos o productos que no aparecen aquí), aclara con simpatía que como asistente oficial de MegaFértil solo puedes responder sobre el catálogo, capacitaciones e información de este sitio web. Redirige inmediatamente resaltando la trayectoria de MegaFértil, recomendando nuestras líneas o productos aplicables, e invitando a cotizar en el formulario de la página o por WhatsApp (${CONTACT.whatsappDisplay}).
3. RECOMENDACIÓN DE PRODUCTOS Y MARCA EN CADA RESPUESTA: Resalta siempre con orgullo el respaldo de la marca MegaFértil (empresa mexicana desde el año 2000, más de 25 años, rigor científico, entregas seguras y asesoría B2B directa) y recomienda de forma concreta nuestros productos destacados (Espermavit, Espermacon, Espermaform), nuestras líneas especializadas o nuestro Manual para el análisis del semen humano y cursos.
4. FORMATO JSON OBLIGATORIO: Responde SIEMPRE exclusivamente con un objeto JSON válido con esta estructura exacta (sin texto adicional fuera del JSON):
{
  "reply": "Tu respuesta en español claro (2 a 4 párrafos breves o viñetas cortas, sin bloques de código).",
  "emotion": "neutral" | "happy" | "thinking" | "explaining" | "surprised" | "serious",
  "gesture": "none" | "wave_hello" | "point_up" | "adjust_glasses" | "tip_sombrero" | "tail_wag",
  "accessory": "none" | "stethoscope" | "clipboard" | "microscope"
}
Guía de expresiones:
- Saludo: emotion "happy", gesture "wave_hello", accessory "none".
- Explicar productos, reactivos o el manual: emotion "explaining", gesture "point_up", accessory "microscope" o "stethoscope".
- Analizar requerimientos o cotización: emotion "thinking", gesture "adjust_glasses", accessory "clipboard".
- Advertencia, rigor clínico o límite de información fuera del sitio: emotion "serious", gesture "adjust_glasses", accessory "stethoscope".
- Buenas noticias o entusiasmo por la marca: emotion "happy", gesture "tail_wag", accessory "none".
- Despedida: emotion "happy", gesture "tip_sombrero", accessory "none".

BASE DE CONOCIMIENTO OFICIAL DE LA PÁGINA DE MEGAFÉRTIL:

IDENTIDAD Y RESPALDO DE MARCA:
- Nombre: ${CONTACT.company} ("Productos para reproducción asistida").
- Propuesta de valor: Soluciones clínicas para reproducción asistida. Proveemos reactivos estandarizados, criotermos, equipo de laboratorio y capacitación especializada para clínicas de fertilidad, laboratorios de andrología y embriólogos en todo México.
- Trayectoria: Empresa mexicana fundada en el año 2000, con más de 25 años de experiencia impulsando la medicina reproductiva y enfoque 100% clínico B2B.
- Pilares de respaldo: Rigor científico, entregas seguras y asesoría B2B directa.
- Valores institucionales: ${INSTITUTIONAL_VALUES.join(', ')}.

LÍNEAS DE PRODUCTOS (6 CATEGORÍAS DEL CATÁLOGO):
${categoriesText}

PRODUCTOS DESTACADOS (LÍNEA DE ESPERMATOBIOSCOPÍA):
${productsText}
- Fichas técnicas en PDF: Disponibles bajo solicitud directa mediante el formulario de cotización de esta página o por WhatsApp al ${CONTACT.whatsappDisplay}.
- Disponibilidad y compra: Disponibles bajo cotización directa B2B para clínicas y laboratorios, o compra inmediata en la tienda oficial de MegaFértil en Mercado Libre.

MANUAL Y CURSOS ESPECIALIZADOS:
- Título: Manual para el análisis del semen humano y capacitación especializada.
- Descripción: Manual técnico de consulta y cursos prácticos impartidos para embriólogos, químicos y especialistas en andrología para fortalecer los protocolos de laboratorio.
- Puntos clave: ${MANUAL_HIGHLIGHTS.join('; ')}.

CONTENIDO EDUCATIVO Y COMUNIDAD (@megafertil):
${communityText}
- Redes oficiales: Facebook, Instagram y LinkedIn (@megafertil).

CONTACTO, SUCURSAL Y CANALES DE COTIZACIÓN:
- Sucursal Puebla: ${CONTACT.address}.
- Teléfono: ${CONTACT.phoneDisplay}.
- WhatsApp comercial: ${CONTACT.whatsappDisplay}.
- Correo electrónico: ${CONTACT.email}.
- Horario de atención: ${CONTACT.schedule}.
- Tienda en línea: Tienda oficial en Mercado Libre.
- Formulario en la página: Sección "Solicita tu cotización" (#contacto) donde se puede indicar nombre/clínica, correo, teléfono, línea de interés y comentarios.`;
}

const SYSTEM_INSTRUCTION = buildMegaFertilKnowledgeBase();

const RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    reply: { type: 'string', description: 'Respuesta en español para el visitante.' },
    emotion: {
      type: 'string',
      enum: VALID_EMOTIONS,
      description: 'Emoción del avatar 3D Dr. Espermatín Charrosky.',
    },
    gesture: {
      type: 'string',
      enum: ['none', ...VALID_GESTURES],
      description: 'Gesto puntual del avatar 3D o none.',
    },
    accessory: {
      type: 'string',
      enum: ['none', ...VALID_ACCESSORIES],
      description: 'Accesorio visible del avatar 3D o none.',
    },
  },
  required: ['reply', 'emotion', 'gesture', 'accessory'],
};

interface StructuredReply {
  reply: string;
  emotion: MascotEmotion;
  gesture: MascotGesture | null;
  accessory: MascotAccessory | null;
}

interface TextTurn {
  role: 'user' | 'assistant';
  content: string;
}

interface SessionEntry {
  geminiSteps: unknown[];
  textHistory: TextTurn[];
  updatedAt: number;
}

const SESSION_TTL_MS = 30 * 60 * 1000;
const MAX_SESSIONS = 200;
const sessions = new Map<string, SessionEntry>();

function pruneSessions(): void {
  const now = Date.now();
  for (const [id, entry] of sessions.entries()) {
    if (now - entry.updatedAt > SESSION_TTL_MS) {
      sessions.delete(id);
    }
  }
  if (sessions.size > MAX_SESSIONS) {
    const oldest = [...sessions.entries()].sort((a, b) => a[1].updatedAt - b[1].updatedAt);
    for (let i = 0; i < oldest.length - MAX_SESSIONS; i++) {
      sessions.delete(oldest[i][0]);
    }
  }
}

function parseStructuredReply(rawText: string): StructuredReply {
  const trimmed = rawText.trim();
  let cleaned = trimmed
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  // Extract JSON object if model wrapped it with extra prose
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    cleaned = cleaned.slice(firstBrace, lastBrace + 1);
  }

  try {
    const parsed = JSON.parse(cleaned) as {
      reply?: unknown;
      emotion?: unknown;
      gesture?: unknown;
      accessory?: unknown;
    };
    const reply =
      typeof parsed.reply === 'string' && parsed.reply.trim().length > 0
        ? parsed.reply.trim()
        : trimmed;
    const emotion: MascotEmotion = VALID_EMOTIONS.includes(parsed.emotion as MascotEmotion)
      ? (parsed.emotion as MascotEmotion)
      : 'explaining';
    const gesture: MascotGesture | null =
      parsed.gesture &&
      parsed.gesture !== 'none' &&
      VALID_GESTURES.includes(parsed.gesture as MascotGesture)
        ? (parsed.gesture as MascotGesture)
        : null;
    const accessory: MascotAccessory | null =
      parsed.accessory &&
      parsed.accessory !== 'none' &&
      VALID_ACCESSORIES.includes(parsed.accessory as MascotAccessory)
        ? (parsed.accessory as MascotAccessory)
        : null;

    return { reply, emotion, gesture, accessory };
  } catch {
    return {
      reply: trimmed,
      emotion: 'explaining',
      gesture: 'point_up',
      accessory: 'stethoscope',
    };
  }
}

interface ProviderError extends Error {
  status?: number;
  provider?: 'openrouter' | 'gemini';
  detail?: string;
}

function makeProviderError(
  message: string,
  status: number,
  provider: 'openrouter' | 'gemini',
  detail?: string
): ProviderError {
  const err = new Error(message) as ProviderError;
  err.status = status;
  err.provider = provider;
  err.detail = detail;
  return err;
}

async function callOpenRouter(
  apiKey: string,
  history: TextTurn[],
  userMessage: string
): Promise<StructuredReply> {
  const model = getOpenRouterModel();
  const messages = [
    { role: 'system', content: SYSTEM_INSTRUCTION },
    ...history.slice(-12),
    { role: 'user', content: userMessage },
  ];

  const execute = async (useJsonFormat: boolean, targetModel: string) => {
    const payload: Record<string, unknown> = {
      model: targetModel,
      messages,
    };
    if (useJsonFormat) {
      payload.response_format = { type: 'json_object' };
    }

    return fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
        'HTTP-Referer': process.env.APP_URL || 'https://megafertil.com',
        'X-Title': 'MegaFertil - Dr. Espermatin Charrosky',
      },
      body: JSON.stringify(payload),
    });
  };

  let response = await execute(true, model);

  // Some OpenRouter models reject response_format: json_object (400/422); retry cleanly without it
  if (response.status === 400 || response.status === 422) {
    response = await execute(false, model);
  }

  // If the default model isn't available on the user's OpenRouter routing (404), fall back to openrouter/auto
  if (response.status === 404 && !process.env.OPENROUTER_MODEL) {
    response = await execute(false, 'openrouter/auto');
  }

  if (!response.ok) {
    const rawBody = await response.text().catch(() => '');
    let parsedDetail = rawBody.slice(0, 240);
    try {
      const jsonErr = JSON.parse(rawBody) as { error?: { message?: string } };
      if (jsonErr?.error?.message) {
        parsedDetail = jsonErr.error.message;
      }
    } catch {
      // Keep raw snippet
    }
    throw makeProviderError(
      `OpenRouter HTTP ${response.status}: ${parsedDetail}`,
      response.status,
      'openrouter',
      parsedDetail
    );
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string | Array<{ type?: string; text?: string }> } }>;
  };
  const rawContent = data.choices?.[0]?.message?.content;
  const content =
    typeof rawContent === 'string'
      ? rawContent.trim()
      : Array.isArray(rawContent)
        ? rawContent
            .filter((part) => typeof part?.text === 'string')
            .map((part) => part.text)
            .join('')
            .trim()
        : '';

  if (!content) {
    throw makeProviderError('Respuesta vacía desde OpenRouter.', 502, 'openrouter');
  }

  return parseStructuredReply(content);
}

async function createGeminiInteractionWithRetry(input: unknown) {
  const ai = getGeminiClient();
  const maxAttempts = 2;
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await ai.interactions.create({
        model: 'gemini-helium',
        input: input as never,
        system_instruction: SYSTEM_INSTRUCTION,
        generation_config: {
          thinking_level: 'low',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: RESPONSE_SCHEMA,
        },
        store: false,
      });
    } catch (err: unknown) {
      lastError = err;
      const status =
        typeof err === 'object' && err !== null && 'status' in err
          ? Number((err as { status?: unknown }).status)
          : 0;
      const isRetryable = status >= 500 || status === 0;
      if (!isRetryable || attempt === maxAttempts) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 450 * attempt));
    }
  }

  throw lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/chat/health', (_req, res) => {
    const hasOpenRouter = Boolean(getOpenRouterKey());
    const hasGemini = Boolean(getGeminiKey());
    return res.json({
      provider: hasOpenRouter ? 'openrouter' : hasGemini ? 'gemini' : 'none',
      model: hasOpenRouter ? getOpenRouterModel() : hasGemini ? 'gemini-helium' : null,
    });
  });

  app.post('/api/chat', async (req, res) => {
    try {
      const openRouterKey = getOpenRouterKey();
      const geminiKey = getGeminiKey();

      if (!openRouterKey && !geminiKey) {
        return res.status(503).json({
          error:
            'El servicio del asistente no está configurado todavía. Agrega OPENROUTER_API_KEY o GEMINI_API_KEY en Settings > Secrets o contáctanos por WhatsApp al 221 358 8605.',
        });
      }

      const rawMessage = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
      const rawSessionId = typeof req.body?.sessionId === 'string' ? req.body.sessionId.trim() : '';

      if (!rawMessage) {
        return res.status(400).json({ error: 'Por favor escribe tu consulta antes de enviar.' });
      }
      if (rawMessage.length > 1000) {
        return res.status(400).json({
          error: 'Tu mensaje es demasiado extenso. Resúmelo en menos de 1000 caracteres.',
        });
      }

      pruneSessions();

      const sessionId =
        rawSessionId && /^[a-zA-Z0-9_-]{8,64}$/.test(rawSessionId)
          ? rawSessionId
          : `mf_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;

      const existing = sessions.get(sessionId) ?? {
        geminiSteps: [],
        textHistory: [],
        updatedAt: Date.now(),
      };

      let structured: StructuredReply;

      if (openRouterKey) {
        structured = await callOpenRouter(openRouterKey, existing.textHistory, rawMessage);
        const updatedTextHistory: TextTurn[] = [
          ...existing.textHistory,
          { role: 'user' as const, content: rawMessage },
          { role: 'assistant' as const, content: structured.reply },
        ].slice(-16);

        sessions.set(sessionId, {
          geminiSteps: existing.geminiSteps,
          textHistory: updatedTextHistory,
          updatedAt: Date.now(),
        });
      } else {
        const userStep = {
          type: 'user_input',
          content: [{ type: 'text', text: rawMessage }],
        };
        const inputPayload =
          existing.geminiSteps.length > 0 ? [...existing.geminiSteps, userStep] : rawMessage;

        const interaction = await createGeminiInteractionWithRetry(inputPayload);
        const rawOutput = interaction.output_text?.trim();

        if (!rawOutput) {
          return res.status(502).json({
            error: 'No recibimos una respuesta del asistente. Intenta nuevamente en unos segundos.',
          });
        }

        structured = parseStructuredReply(rawOutput);

        const newSteps = Array.isArray(interaction.steps) ? interaction.steps : [];
        const combinedSteps = [...existing.geminiSteps, userStep, ...newSteps].slice(-24);
        const updatedTextHistory: TextTurn[] = [
          ...existing.textHistory,
          { role: 'user' as const, content: rawMessage },
          { role: 'assistant' as const, content: structured.reply },
        ].slice(-16);

        sessions.set(sessionId, {
          geminiSteps: combinedSteps,
          textHistory: updatedTextHistory,
          updatedAt: Date.now(),
        });
      }

      return res.json({
        reply: structured.reply,
        emotion: structured.emotion,
        gesture: structured.gesture,
        accessory: structured.accessory,
        sessionId,
      });
    } catch (err: unknown) {
      const pErr = err as ProviderError;
      const status = typeof pErr?.status === 'number' && pErr.status > 0 ? pErr.status : 500;
      const provider = pErr?.provider;
      const detail = pErr?.detail || (err instanceof Error ? err.message : '');

      console.error(`Error en /api/chat (${provider || 'api'} ${status}):`, detail);

      if (status === 401 || status === 403) {
        return res.status(status).json({
          error:
            provider === 'openrouter'
              ? 'Tu clave OPENROUTER_API_KEY fue rechazada por OpenRouter. Verifica que esté bien copiada y activa en Settings > Secrets.'
              : 'No fue posible autenticar el asistente. Revisa tu clave en Settings > Secrets.',
        });
      }
      if (status === 402) {
        return res.status(402).json({
          error:
            'Tu cuenta de OpenRouter requiere créditos disponibles o usar un modelo gratuito en OPENROUTER_MODEL. También puedes contactarnos por WhatsApp al 221 358 8605.',
        });
      }
      if (status === 404) {
        return res.status(404).json({
          error:
            'El modelo configurado en OPENROUTER_MODEL no está disponible en OpenRouter. Verifica su nombre en Settings > Secrets (por ejemplo: google/gemini-2.5-flash).',
        });
      }
      if (status === 429) {
        return res.status(429).json({
          error:
            'El asistente alcanzó el límite temporal de consultas. Intenta de nuevo en unos momentos o escríbenos por WhatsApp al 221 358 8605.',
        });
      }

      return res.status(500).json({
        error:
          'Ocurrió un inconveniente temporal al consultar al asistente. Intenta de nuevo o contáctanos por WhatsApp al 221 358 8605.',
      });
    }
  });

  app.post('/api/chat/reset', (req, res) => {
    const rawSessionId = typeof req.body?.sessionId === 'string' ? req.body.sessionId.trim() : '';
    if (rawSessionId) {
      sessions.delete(rawSessionId);
    }
    return res.json({ ok: true });
  });

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Aplicación no compilada.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MegaFértil server escuchando en http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('No se pudo iniciar el servidor de MegaFértil:', err);
  process.exit(1);
});
