import { BookOpen, CheckCircle2, MessageCircle } from 'lucide-react';
import {
  ASSETS,
  MANUAL_HIGHLIGHTS,
  type CategoryKey,
  buildWhatsAppUrl,
} from '../data/catalog';
import { ResilientImage } from './ResilientImage';

interface ManualCoursesSectionProps {
  onSelectQuote: (category: CategoryKey, note: string) => void;
}

export function ManualCoursesSection({ onSelectQuote }: ManualCoursesSectionProps) {
  const waUrl = buildWhatsAppUrl(
    'Hola MegaFértil, solicito informes sobre el Manual y cursos.'
  );

  return (
    <section id="manual-cursos" className="bg-surface py-12 lg:py-[72px]">
      <div className="max-w-[1200px] mx-auto px-4 lg:px-6">
        <div className="bg-mist rounded-hero-card p-5 sm:p-6 lg:p-8 border border-outline-variant/60 grid grid-cols-1 lg:grid-cols-12 items-stretch gap-6 lg:gap-8">
          <div className="lg:col-span-5 flex">
            <ResilientImage
              src={ASSETS.manual}
              alt="Manual para el análisis del semen humano y material de capacitación especializada"
              fallbackLabel="Manual para el análisis del semen humano"
              className="w-full h-[220px] sm:h-[280px] lg:h-full object-cover rounded-panel shadow-card"
            />
          </div>

          <div className="lg:col-span-7 flex flex-col justify-center gap-4">
            <p className="font-label text-[13px] font-bold tracking-wide text-deep">
              Formación y referencia clínica
            </p>
            <h2 className="font-headline text-[24px] leading-[30px] lg:text-[36px] lg:leading-[42px] font-extrabold text-deep text-balance">
              Manual para el análisis del semen humano y capacitación especializada
            </h2>
            <p className="font-body text-[15px] lg:text-[16px] leading-relaxed text-on-surface-variant text-pretty">
              Fortalece los protocolos de tu laboratorio con nuestro manual técnico de consulta y cursos prácticos impartidos para embriólogos, químicos y especialistas en andrología.
            </p>

            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              {MANUAL_HIGHLIGHTS.map((highlight) => (
                <li
                  key={highlight}
                  className="inline-flex items-center gap-2 font-label text-[15px] font-semibold text-deep"
                >
                  <CheckCircle2 className="w-5 h-5 text-whatsapp shrink-0" aria-hidden="true" />
                  <span>{highlight}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() =>
                  onSelectQuote(
                    'Manual o cursos',
                    'Solicito informes sobre el Manual para el análisis del semen humano y próximos cursos.'
                  )
                }
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-7 py-2.5 rounded-button bg-primary text-on-primary font-label text-[15px] lg:text-[16px] font-bold whitespace-nowrap hover:opacity-90 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-primary focus-visible:outline-offset-2 transition-opacity duration-150"
              >
                <BookOpen className="w-5 h-5" aria-hidden="true" />
                <span>Solicitar informes</span>
              </button>

              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-2.5 rounded-button bg-whatsapp text-white font-label text-[15px] font-bold whitespace-nowrap hover:bg-whatsapp-hover focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-primary focus-visible:outline-offset-2 transition-colors duration-150"
              >
                <MessageCircle className="w-5 h-5" aria-hidden="true" />
                <span>Preguntar por WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
