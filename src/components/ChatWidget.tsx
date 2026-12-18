import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ChevronDown,
  ChevronUp,
  FileText,
  MessageCircle,
  RotateCcw,
  Send,
  X,
} from 'lucide-react';
import { type CategoryKey, buildWhatsAppUrl } from '../data/catalog';
import {
  MASCOT_EMOTION_LABELS,
  MASCOT_SPEC,
  type MascotAccessory,
  type MascotEmotion,
  type MascotGesture,
} from '../data/mascotSpec';
import { MascotAvatar3D } from './MascotAvatar3D';

interface ChatMessage {
  id: string;
  role: 'assistant' | 'user';
  text: string;
  isError?: boolean;
}

interface ChatWidgetProps {
  onGoToQuote: (category: CategoryKey, note: string) => void;
}

const WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  text: '¡Qué gusto saludarte! Soy el Dr. Espermatín Charrosky, asistente oficial de MegaFértil. Con más de 25 años impulsando la medicina reproductiva en México, aquí te oriento sobre nuestros reactivos Espermavit, Espermacon y Espermaform, nuestras líneas de catálogo, el Manual para el análisis del semen humano y cotizaciones B2B. ¿Cómo apoyamos hoy a tu laboratorio?',
};

const QUICK_REPLIES = [
  '¿Qué productos ofrece MegaFértil?',
  'Información de Espermavit, Espermacon y Espermaform',
  'Manual y cursos especializados',
  'Horarios y Sucursal Puebla',
] as const;

const INTERACT_GESTURES: MascotGesture[] = [
  'wave_hello',
  'tip_sombrero',
  'tail_wag',
  'adjust_glasses',
  'point_up',
];

function MiniMascotEmblem({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
      {/* Sombrero */}
      <ellipse cx="18" cy="12" rx="14" ry="4" fill="#1C1A1D" />
      <path d="M11 11 C12 4, 24 4, 25 11 Z" fill="#1C1A1D" />
      <ellipse
        cx="18"
        cy="11"
        rx="7.5"
        ry="1.2"
        fill="none"
        stroke="#F0F0F0"
        strokeWidth="1.3"
        strokeDasharray="2 1.5"
      />
      {/* Cabeza */}
      <ellipse cx="18" cy="21" rx="7.5" ry="8.5" fill="#F5F2EB" stroke="#1A1A1A" strokeWidth="1.4" />
      {/* Lentes */}
      <rect x="12" y="17.5" width="5" height="4" rx="1.2" fill="none" stroke="#141414" strokeWidth="1.2" />
      <rect x="19" y="17.5" width="5" height="4" rx="1.2" fill="none" stroke="#141414" strokeWidth="1.2" />
      <line x1="17" y1="19.5" x2="19" y2="19.5" stroke="#141414" strokeWidth="1.2" />
      <circle cx="14.5" cy="19.5" r="1.2" fill="#111111" />
      <circle cx="21.5" cy="19.5" r="1.2" fill="#111111" />
      {/* Sonrisa */}
      <path d="M14.5 24 Q18 27 21.5 24" fill="none" stroke="#1A1A1A" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

function renderMessageBlocks(text: string) {
  const lines = text.split('\n').filter((line) => line.trim().length > 0);
  return (
    <div className="flex flex-col gap-2">
      {lines.map((line, index) => {
        const trimmed = line.trim();
        const isBullet = /^[-•*]\s+/.test(trimmed);
        const cleaned = isBullet ? trimmed.replace(/^[-•*]\s+/, '') : trimmed;
        const cleanPlain = cleaned.replace(/\*\*(.*?)\*\*/g, '$1');

        if (isBullet) {
          return (
            <p key={index} className="pl-3 relative leading-relaxed">
              <span className="absolute left-0 text-primary font-bold" aria-hidden="true">
                ·
              </span>
              {cleanPlain}
            </p>
          );
        }

        return (
          <p key={index} className="leading-relaxed">
            {cleanPlain}
          </p>
        );
      })}
    </div>
  );
}

export function ChatWidget({ onGoToQuote }: ChatWidgetProps) {
  const [open, setOpen] = useState(false);
  const [stageExpanded, setStageExpanded] = useState(true);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string>('');

  // Mascot live state
  const [emotion, setEmotion] = useState<MascotEmotion>('happy');
  const [gesture, setGesture] = useState<MascotGesture | null>('wave_hello');
  const [gestureVersion, setGestureVersion] = useState(0);
  const [accessory, setAccessory] = useState<MascotAccessory | null>(null);
  const [talking, setTalking] = useState(false);
  const interactIndexRef = useRef(0);
  const talkTimerRef = useRef<number | null>(null);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const launcherRef = useRef<HTMLButtonElement | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const fabWaUrl = buildWhatsAppUrl('Hola MegaFértil, me gustaría cotizar.');

  const triggerTalking = (durationMs = 3200) => {
    setTalking(true);
    if (talkTimerRef.current) {
      window.clearTimeout(talkTimerRef.current);
    }
    talkTimerRef.current = window.setTimeout(() => {
      setTalking(false);
    }, durationMs);
  };

  useEffect(() => {
    return () => {
      if (talkTimerRef.current) {
        window.clearTimeout(talkTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (open) {
      setEmotion('happy');
      setGesture('wave_hello');
      setGestureVersion((v) => v + 1);
      setAccessory(null);
      triggerTalking(1600);
      inputRef.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading, open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        launcherRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const handleMascotClick = () => {
    const nextGesture = INTERACT_GESTURES[interactIndexRef.current % INTERACT_GESTURES.length];
    interactIndexRef.current += 1;
    setGesture(nextGesture);
    setGestureVersion((v) => v + 1);
    if (nextGesture === 'tail_wag' || nextGesture === 'wave_hello' || nextGesture === 'tip_sombrero') {
      setEmotion('happy');
    } else if (nextGesture === 'point_up') {
      setEmotion('explaining');
    } else {
      setEmotion('thinking');
    }
  };

  const sendMessage = async (rawText: string) => {
    const clean = rawText.trim();
    if (!clean || loading) return;

    const userMessage: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      text: clean,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);
    setEmotion('thinking');
    setGesture('adjust_glasses');
    setGestureVersion((v) => v + 1);
    setAccessory('clipboard');
    setTalking(false);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: clean, sessionId: sessionId || undefined }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        reply?: string;
        emotion?: MascotEmotion;
        gesture?: MascotGesture | null;
        accessory?: MascotAccessory | null;
        sessionId?: string;
        error?: string;
      };

      if (!response.ok || !data.reply) {
        throw new Error(
          data.error ||
            'No fue posible obtener una respuesta en este momento. Intenta de nuevo o contáctanos por WhatsApp al 221 358 8605.'
        );
      }

      if (data.sessionId) {
        setSessionId(data.sessionId);
      }

      setEmotion(data.emotion ?? 'explaining');
      setGesture(data.gesture ?? 'point_up');
      setGestureVersion((v) => v + 1);
      setAccessory(data.accessory ?? null);
      triggerTalking(Math.min(5000, Math.max(2000, data.reply.length * 16)));

      setMessages((prev) => [
        ...prev,
        {
          id: `a_${Date.now()}`,
          role: 'assistant',
          text: data.reply as string,
        },
      ]);
    } catch (err) {
      const errorText =
        err instanceof Error
          ? err.message
          : 'Error de conexión con el asistente. Intenta nuevamente.';
      setEmotion('serious');
      setGesture(null);
      setAccessory('stethoscope');
      setTalking(false);

      setMessages((prev) => [
        ...prev,
        {
          id: `e_${Date.now()}`,
          role: 'assistant',
          text: errorText,
          isError: true,
        },
      ]);
    } finally {
      setLoading(false);
      window.setTimeout(() => inputRef.current?.focus(), 50);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void sendMessage(input);
  };

  const handleReset = () => {
    const prevId = sessionId;
    setMessages([WELCOME_MESSAGE]);
    setSessionId('');
    setInput('');
    setEmotion('happy');
    setGesture('wave_hello');
    setGestureVersion((v) => v + 1);
    setAccessory(null);
    triggerTalking(1400);

    if (prevId) {
      void fetch('/api/chat/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: prevId }),
      }).catch(() => undefined);
    }
    inputRef.current?.focus();
  };

  const handleJumpToQuote = () => {
    setOpen(false);
    onGoToQuote(
      'Espermatobioscopía',
      'Solicito cotización tras consultar con el Dr. Espermatín Charrosky de MegaFértil.'
    );
  };

  const showQuickReplies = messages.length === 1 && !loading;

  return (
    <div className="fixed bottom-4 right-4 lg:bottom-6 lg:right-6 z-50 flex flex-col items-end gap-3">
      {/* Panel del asistente MegaFértil con Avatar 3D */}
      {open && (
        <section
          id="megafertil-chat-panel"
          role="dialog"
          aria-label={`${MASCOT_SPEC.personality.name} — Asistente oficial MegaFértil`}
          className="w-[calc(100vw-32px)] sm:w-[400px] max-h-[84dvh] bg-surface text-on-surface rounded-card shadow-panel border border-outline-variant overflow-hidden flex flex-col"
        >
          {/* Encabezado */}
          <header className="bg-deep text-on-deep px-4 py-3 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className="w-9 h-9 rounded-full bg-surface border-2 border-teal flex items-center justify-center shrink-0 overflow-hidden"
                aria-hidden="true"
              >
                <MiniMascotEmblem className="w-8 h-8" />
              </span>
              <div className="min-w-0">
                <h2 className="font-headline text-[15px] sm:text-[16px] font-bold leading-snug text-on-deep truncate">
                  {MASCOT_SPEC.personality.name}
                </h2>
                <p className="font-body text-[12px] text-mist truncate">
                  Asistente oficial MegaFértil · Catálogo B2B
                </p>
              </div>
            </div>

            <div className="flex items-center gap-0.5 shrink-0">
              <button
                type="button"
                onClick={() => setStageExpanded((prev) => !prev)}
                aria-label={stageExpanded ? 'Ocultar avatar 3D' : 'Mostrar avatar 3D'}
                title={stageExpanded ? 'Ocultar avatar 3D' : 'Mostrar avatar 3D'}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full text-on-deep hover:bg-surface/15 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-teal transition-colors"
              >
                {stageExpanded ? (
                  <ChevronUp className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <ChevronDown className="w-4 h-4" aria-hidden="true" />
                )}
              </button>

              {messages.length > 1 && (
                <button
                  type="button"
                  onClick={handleReset}
                  aria-label="Reiniciar conversación"
                  title="Reiniciar conversación"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-full text-on-deep hover:bg-surface/15 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-teal transition-colors"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  launcherRef.current?.focus();
                }}
                aria-label="Cerrar asistente MegaFértil"
                className="inline-flex items-center justify-center w-9 h-9 rounded-full text-on-deep hover:bg-surface/15 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-teal transition-colors"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          </header>

          {/* Escenario 3D interactivo de Dr. Espermatín Charrosky */}
          {stageExpanded && (
            <div className="relative h-[156px] sm:h-[176px] w-full bg-gradient-to-b from-mist via-surface-variant to-mist/70 border-b border-outline-variant/60 shrink-0 overflow-hidden">
              <MascotAvatar3D
                emotion={emotion}
                gesture={gesture}
                gestureVersion={gestureVersion}
                accessory={accessory}
                talking={talking}
                onInteract={handleMascotClick}
              />
              <div className="pointer-events-none absolute bottom-2 left-3 right-3 flex items-center justify-between text-[11px] font-label font-semibold text-deep">
                <span>{MASCOT_EMOTION_LABELS[emotion]}</span>
                <span className="text-on-surface-variant">Tócame para saludar</span>
              </div>
            </div>
          )}

          {/* Historial de mensajes */}
          <div
            aria-live="polite"
            className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 bg-surface min-h-[200px] max-h-[340px]"
          >
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`rounded-card px-4 py-3 font-body text-[14px] lg:text-[15px] max-w-[90%] ${
                    isUser
                      ? 'bg-primary text-on-primary rounded-tr-input self-end'
                      : msg.isError
                        ? 'bg-error/10 border border-error/30 text-error rounded-tl-input self-start'
                        : 'bg-mist text-on-mist rounded-tl-input self-start'
                  }`}
                >
                  {msg.isError ? (
                    <div className="flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                      <p className="leading-relaxed">{msg.text}</p>
                    </div>
                  ) : (
                    renderMessageBlocks(msg.text)
                  )}
                </div>
              );
            })}

            {showQuickReplies && (
              <div className="flex flex-col gap-2 pt-1">
                <p className="font-label text-[12px] font-semibold text-on-surface-variant">
                  Consultas frecuentes sobre MegaFértil:
                </p>
                <div className="flex flex-wrap gap-2">
                  {QUICK_REPLIES.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void sendMessage(prompt)}
                      className="text-left min-h-[36px] px-3 py-1.5 rounded-button border border-primary/70 bg-surface text-primary font-label text-[13px] font-semibold hover:bg-mist focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-primary transition-colors duration-150"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {loading && (
              <div className="bg-mist text-deep rounded-card rounded-tl-input px-4 py-3 self-start font-body text-[14px]">
                Dr. Espermatín está consultando el catálogo de MegaFértil...
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Accesos rápidos a cotización */}
          <div className="px-4 py-2 bg-surface-variant border-t border-outline-variant/70 flex items-center justify-between gap-2 text-[12px] shrink-0">
            <button
              type="button"
              onClick={handleJumpToQuote}
              className="inline-flex items-center gap-1.5 font-label font-bold text-primary hover:underline underline-offset-4 whitespace-nowrap"
            >
              <FileText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Ir a cotización</span>
            </button>
            <a
              href={fabWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-label font-bold text-whatsapp hover:underline underline-offset-4 whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>WhatsApp ventas</span>
            </a>
          </div>

          {/* Entrada de texto */}
          <form
            onSubmit={handleSubmit}
            className="border-t border-outline-variant p-3 bg-surface flex items-center gap-2 shrink-0"
          >
            <label htmlFor="megafertil-chat-input" className="sr-only">
              Escribe tu consulta sobre MegaFértil
            </label>
            <input
              ref={inputRef}
              id="megafertil-chat-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={1000}
              disabled={loading}
              placeholder="Pregunta sobre productos MegaFértil..."
              className="flex-1 min-h-[44px] px-3.5 py-2 rounded-input border-[1.5px] border-outline bg-surface text-on-surface font-body text-[15px] placeholder:text-on-surface-variant/70 focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Enviar consulta"
              className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-button bg-primary text-on-primary hover:opacity-90 disabled:opacity-45 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-primary transition-opacity duration-150 shrink-0"
            >
              <Send className="w-5 h-5" aria-hidden="true" />
            </button>
          </form>
        </section>
      )}

      {/* Barra flotante inferior derecha (WhatsApp + Dr. Espermatín) sin superposición */}
      <div className="flex items-center gap-2.5">
        {!open && (
          <a
            href={fabWaUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Cotizar por WhatsApp"
            className="inline-flex items-center gap-2 min-h-[48px] lg:min-h-[52px] px-4 py-2.5 rounded-full bg-whatsapp text-white font-label text-[14px] lg:text-[15px] font-bold shadow-fab whitespace-nowrap hover:bg-whatsapp-hover focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-primary focus-visible:outline-offset-2 transition-colors duration-150"
          >
            <MessageCircle className="w-5 h-5" aria-hidden="true" />
            <span>WhatsApp</span>
          </a>
        )}

        <button
          ref={launcherRef}
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-label={
            open
              ? 'Cerrar asistente Dr. Espermatín Charrosky'
              : 'Abrir asistente Dr. Espermatín Charrosky'
          }
          aria-expanded={open}
          aria-controls="megafertil-chat-panel"
          className="inline-flex items-center justify-center gap-2 min-h-[48px] lg:min-h-[52px] pl-2.5 pr-4 rounded-full bg-primary text-on-primary font-label text-[14px] lg:text-[15px] font-bold shadow-panel whitespace-nowrap hover:opacity-95 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-primary focus-visible:outline-offset-2 transition-opacity duration-150"
        >
          {open ? (
            <X className="w-5 h-5 ml-1.5" aria-hidden="true" />
          ) : (
            <>
              <span className="w-8 h-8 rounded-full bg-surface flex items-center justify-center shrink-0 overflow-hidden">
                <MiniMascotEmblem className="w-7 h-7" />
              </span>
              <span>Dr. Espermatín</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
