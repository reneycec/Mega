import {
  BookOpen,
  CheckCircle2,
  GraduationCap,
  Share2,
  Snowflake,
} from 'lucide-react';
import {
  COMMUNITY_POSTS,
  INSTITUTIONAL_VALUES,
  type CommunityPost,
} from '../data/catalog';

interface CommunitySectionProps {
  onSharePost: (post: CommunityPost) => void;
}

function PostIcon({ name, className }: { name: CommunityPost['iconName']; className?: string }) {
  switch (name) {
    case 'graduation':
      return <GraduationCap className={className} aria-hidden="true" />;
    case 'snowflake':
      return <Snowflake className={className} aria-hidden="true" />;
    case 'book':
      return <BookOpen className={className} aria-hidden="true" />;
  }
}

const ACCENT_TEXT: Record<CommunityPost['accent'], string> = {
  blue: 'text-primary',
  green: 'text-whatsapp',
  deep: 'text-deep',
};

export function CommunitySection({ onSharePost }: CommunitySectionProps) {
  return (
    <section id="comunidad" className="bg-deep text-on-deep py-12 lg:py-[72px]">
      <div className="max-w-[1200px] mx-auto px-4 lg:px-6 flex flex-col gap-8 lg:gap-10">
        {/* Indicadores de trayectoria */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 flex flex-col gap-3">
            <p className="font-label text-[13px] font-bold tracking-wide text-teal">
              Respaldo institucional
            </p>
            <h2 className="font-headline text-[26px] leading-[32px] lg:text-[36px] lg:leading-[42px] font-extrabold text-on-deep text-balance">
              Más de 25 años impulsando la medicina reproductiva
            </h2>
            <p className="font-body text-[15px] lg:text-[16px] leading-relaxed text-mist">
              Compartimos contenido técnico, actualizaciones científicas y guías prácticas para nuestra comunidad de especialistas en toda Latinoamérica.
            </p>
          </div>

          <div className="lg:col-span-6 grid grid-cols-3 gap-3 lg:gap-4">
            <div className="bg-surface/10 border border-teal/40 rounded-card p-3.5 lg:p-5 text-center">
              <p className="font-display text-[24px] lg:text-[32px] font-extrabold text-on-deep leading-none tabular-nums">
                +25
              </p>
              <p className="font-label text-[12px] lg:text-[13px] text-mist mt-2">
                Años de experiencia
              </p>
            </div>
            <div className="bg-surface/10 border border-teal/40 rounded-card p-3.5 lg:p-5 text-center">
              <p className="font-display text-[24px] lg:text-[32px] font-extrabold text-on-deep leading-none tabular-nums">
                2000
              </p>
              <p className="font-label text-[12px] lg:text-[13px] text-mist mt-2">
                Año de fundación
              </p>
            </div>
            <div className="bg-surface/10 border border-teal/40 rounded-card p-3.5 lg:p-5 text-center">
              <p className="font-display text-[24px] lg:text-[32px] font-extrabold text-on-deep leading-none tabular-nums">
                100%
              </p>
              <p className="font-label text-[12px] lg:text-[13px] text-mist mt-2">
                Enfoque clínico B2B
              </p>
            </div>
          </div>
        </div>

        {/* Valores institucionales (tomados de la versión de respaldo) */}
        <ul
          aria-label="Valores institucionales"
          className="flex flex-wrap items-center gap-x-6 gap-y-2.5 border-y border-teal/30 py-4"
        >
          {INSTITUTIONAL_VALUES.map((value) => (
            <li
              key={value}
              className="inline-flex items-center gap-2 font-body text-[14px] lg:text-[15px] text-mist"
            >
              <CheckCircle2 className="w-4 h-4 text-teal shrink-0" aria-hidden="true" />
              <span>{value}</span>
            </li>
          ))}
        </ul>

        {/* Feed educativo de redes sociales */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6">
          {COMMUNITY_POSTS.map((post) => (
            <article
              key={post.id}
              className="bg-surface text-on-surface rounded-card p-5 lg:p-6 flex flex-col justify-between gap-5"
            >
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2 text-[13px] font-label text-on-surface-variant">
                  <span className={`inline-flex items-center gap-1.5 font-bold ${ACCENT_TEXT[post.accent]}`}>
                    <PostIcon name={post.iconName} className="w-4 h-4 shrink-0" />
                    <span>{post.topic}</span>
                  </span>
                  <span>{post.handle}</span>
                </div>
                <h3 className="font-headline text-[17px] lg:text-[18px] leading-snug font-bold text-deep">
                  {post.title}
                </h3>
                <p className="font-body text-[15px] leading-relaxed text-on-surface-variant">
                  {post.excerpt}
                </p>
              </div>

              <div className="flex items-center justify-between gap-3 pt-3 border-t border-outline-variant/60">
                <a
                  href={post.networkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-label text-[14px] font-bold text-primary hover:underline underline-offset-4 whitespace-nowrap"
                >
                  {post.networkLabel}
                </a>
                <button
                  type="button"
                  onClick={() => onSharePost(post)}
                  className="inline-flex items-center gap-1 font-label text-[13px] font-semibold text-deep hover:text-primary px-2 py-1 rounded-input focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-primary transition-colors"
                >
                  <Share2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Compartir</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
