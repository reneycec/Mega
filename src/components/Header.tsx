import { useEffect, useState } from 'react';
import { ExternalLink, Menu, MessageCircle, X } from 'lucide-react';
import { CONTACT, buildWhatsAppUrl } from '../data/catalog';

interface HeaderProps {
  activeSection: string;
}

const NAV_LINKS = [
  { id: 'inicio', label: 'Inicio', href: '#inicio' },
  { id: 'categorias', label: 'Categorías', href: '#categorias' },
  { id: 'manual-cursos', label: 'Manual y Cursos', href: '#manual-cursos' },
  { id: 'contacto', label: 'Contacto', href: '#contacto' },
];

export function Header({ activeSection }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const headerWaUrl = buildWhatsAppUrl(
    'Hola MegaFértil, me gustaría solicitar una cotización.'
  );

  return (
    <header className="sticky top-0 z-40 bg-surface border-b-[4px] border-teal">
      <div className="max-w-[1200px] mx-auto px-4 lg:px-6 py-3 lg:py-4 flex items-center justify-between gap-4 lg:gap-8">
        {/* Logotipo MegaFértil fiel al diseño de Stitch */}
        <a
          href="#inicio"
          aria-label="MegaFértil, productos para reproducción asistida"
          className="inline-flex items-center gap-2.5 shrink-0 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-primary focus-visible:outline-offset-2 rounded-input"
        >
          <span
            className="w-11 h-11 lg:w-14 lg:h-14 rounded-full border-[4px] lg:border-[5px] border-teal bg-surface flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <span className="font-logo text-[10px] lg:text-[13px] font-extrabold leading-none tracking-tight text-center">
              <span className="text-brand-pink">Mega</span>
              <span className="text-brand-sky">Fértil</span>
            </span>
          </span>
          <span className="hidden sm:inline-block font-caption text-[11px] lg:text-[13px] font-semibold text-deep max-w-[128px] leading-snug">
            Productos para reproducción asistida
          </span>
        </a>

        {/* Navegación principal escritorio */}
        <nav
          aria-label="Navegación principal"
          className="hidden lg:flex items-center gap-6"
        >
          {NAV_LINKS.slice(0, 3).map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.id}
                href={link.href}
                className={`font-label text-[15px] font-semibold whitespace-nowrap shrink-0 px-1 py-1 rounded-input transition-colors duration-150 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-primary focus-visible:outline-offset-2 ${
                  isActive
                    ? 'text-primary underline decoration-2 underline-offset-8'
                    : 'text-on-surface hover:text-primary'
                }`}
              >
                {link.label}
              </a>
            );
          })}
          <a
            href={CONTACT.mercadoLibreUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-label text-[15px] font-semibold text-on-surface hover:text-primary whitespace-nowrap shrink-0 px-1 py-1 rounded-input transition-colors duration-150 inline-flex items-center gap-1 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-primary focus-visible:outline-offset-2"
          >
            <span>Mercado Libre</span>
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
          </a>
          <a
            href="#contacto"
            className={`font-label text-[15px] font-semibold whitespace-nowrap shrink-0 px-1 py-1 rounded-input transition-colors duration-150 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-primary focus-visible:outline-offset-2 ${
              activeSection === 'contacto'
                ? 'text-primary underline decoration-2 underline-offset-8'
                : 'text-on-surface hover:text-primary'
            }`}
          >
            Contacto
          </a>
        </nav>

        {/* CTA WhatsApp + botón de menú móvil */}
        <div className="flex items-center gap-2 shrink-0">
          <a
            href={headerWaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 min-h-[40px] lg:min-h-[48px] px-3.5 lg:px-6 py-2 rounded-button bg-whatsapp text-white font-label text-[13px] lg:text-[15px] font-bold whitespace-nowrap shrink-0 hover:bg-whatsapp-hover focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-primary focus-visible:outline-offset-2 transition-colors duration-150"
          >
            <MessageCircle className="w-4 h-4 lg:w-5 lg:h-5" aria-hidden="true" />
            <span className="hidden sm:inline">Cotizar por WhatsApp</span>
            <span className="sm:hidden">Cotizar</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-menu-drawer"
            className="lg:hidden inline-flex items-center justify-center w-[40px] h-[40px] rounded-button border border-outline text-deep hover:bg-mist focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-primary transition-colors duration-150"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Menú desplegable móvil */}
      {mobileMenuOpen && (
        <nav
          id="mobile-menu-drawer"
          aria-label="Navegación móvil"
          className="lg:hidden border-t border-outline-variant bg-surface px-4 py-3 flex flex-col gap-1"
        >
          {NAV_LINKS.slice(0, 3).map((link) => (
            <a
              key={link.id}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className={`py-2.5 px-2 rounded-input font-label text-[15px] font-semibold transition-colors ${
                activeSection === link.id
                  ? 'bg-mist text-primary'
                  : 'text-on-surface hover:text-primary hover:bg-surface-variant'
              }`}
            >
              {link.label}
            </a>
          ))}
          <a
            href={CONTACT.mercadoLibreUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setMobileMenuOpen(false)}
            className="py-2.5 px-2 rounded-input font-label text-[15px] font-semibold text-primary inline-flex items-center gap-1.5 hover:bg-surface-variant"
          >
            <span>Mercado Libre</span>
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
          </a>
          <a
            href="#contacto"
            onClick={() => setMobileMenuOpen(false)}
            className={`py-2.5 px-2 rounded-input font-label text-[15px] font-semibold transition-colors ${
              activeSection === 'contacto'
                ? 'bg-mist text-primary'
                : 'text-on-surface hover:text-primary hover:bg-surface-variant'
            }`}
          >
            Contacto
          </a>
        </nav>
      )}
    </header>
  );
}
