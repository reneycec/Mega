import { CONTACT } from '../data/catalog';

interface FooterProps {
  onOpenPrivacy: () => void;
}

export function Footer({ onOpenPrivacy }: FooterProps) {
  return (
    <footer className="bg-teal text-on-teal pb-20 lg:pb-24">
      <div className="max-w-[1200px] mx-auto px-4 lg:px-6 py-6 flex flex-col sm:flex-row flex-wrap items-center justify-between gap-4 text-center sm:text-left">
        <p className="font-body text-[14px] font-semibold text-on-teal">
          MEGAFÉRTIL | © 2000–2026 Derechos reservados · Puebla, México
        </p>
        <div className="flex flex-wrap items-center justify-center gap-5 lg:gap-6">
          <a
            href="#inicio"
            className="font-body text-[14px] font-semibold text-on-teal hover:underline underline-offset-4"
          >
            Inicio
          </a>
          <a
            href="#productos"
            className="font-body text-[14px] font-semibold text-on-teal hover:underline underline-offset-4"
          >
            Productos
          </a>
          <a
            href="#manual-cursos"
            className="font-body text-[14px] font-semibold text-on-teal hover:underline underline-offset-4"
          >
            Manual y Cursos
          </a>
          <button
            type="button"
            onClick={onOpenPrivacy}
            className="font-body text-[14px] font-semibold text-on-teal underline underline-offset-4 hover:opacity-80 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-primary rounded-input"
          >
            Aviso de privacidad
          </button>
        </div>
        <div className="flex sm:hidden items-center justify-center gap-4 text-[13px] font-semibold">
          <a
            href={CONTACT.social.facebook}
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            Facebook
          </a>
          <a
            href={CONTACT.social.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            Instagram
          </a>
          <a
            href={CONTACT.social.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            LinkedIn
          </a>
        </div>
      </div>
    </footer>
  );
}
