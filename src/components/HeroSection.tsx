import {
  FlaskConical,
  Headphones,
  MessageCircle,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import { ASSETS, CONTACT, buildWhatsAppUrl } from '../data/catalog';
import { ResilientImage } from './ResilientImage';

export function HeroSection() {
  const heroWaUrl = buildWhatsAppUrl(
    'Hola MegaFértil, solicito cotización para mi laboratorio.'
  );

  return (
    <section
      id="inicio"
      className="bg-gradient-to-b from-mist to-surface border-b border-outline-variant/40"
    >
      <div className="max-w-[1200px] mx-auto px-4 lg:px-6 py-10 lg:py-[72px]">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch gap-8 lg:gap-12">
          {/* Propuesta de valor */}
          <div className="lg:col-span-6 flex flex-col justify-center gap-5">
            <p className="font-label text-[13px] font-bold tracking-wide text-deep">
              Empresa mexicana · Desde el año 2000
            </p>

            <h1 className="font-display text-[32px] leading-[38px] lg:text-[54px] lg:leading-[60px] font-extrabold tracking-[-0.5px] text-primary text-balance">
              Soluciones clínicas para reproducción asistida
            </h1>

            <p className="font-body text-[16px] leading-[26px] lg:text-[20px] lg:leading-[31px] text-on-surface-variant max-w-prose text-pretty">
              Proveemos reactivos estandarizados, criotermos, equipo de
              laboratorio y capacitación especializada para clínicas de
              fertilidad, laboratorios de andrología y embriólogos en todo
              México.
            </p>

            {/* Imagen en móvil antes de los botones para reproducir la vista móvil */}
            <div className="lg:hidden bg-surface rounded-card p-3 shadow-card border border-outline-variant/60">
              <ResilientImage
                src={ASSETS.heroLab}
                alt="Laboratorio clínico de andrología y reproducción asistida equipado con microscopio y reactivos"
                className="w-full h-[220px] object-cover rounded-input"
              />
            </div>

            {/* Botones de acción */}
            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1">
              <a
                href={heroWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-7 py-2.5 rounded-button bg-whatsapp text-white font-label text-[15px] lg:text-[16px] font-bold whitespace-nowrap hover:bg-whatsapp-hover focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-primary focus-visible:outline-offset-2 transition-colors duration-150"
              >
                <MessageCircle className="w-5 h-5" aria-hidden="true" />
                <span>Cotizar por WhatsApp</span>
              </a>

              <a
                href={CONTACT.mercadoLibreUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-7 py-2.5 rounded-button bg-surface border-2 border-primary text-primary font-label text-[15px] lg:text-[16px] font-bold whitespace-nowrap hover:bg-mist focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-primary focus-visible:outline-offset-2 transition-colors duration-150"
              >
                <ShoppingBag className="w-5 h-5" aria-hidden="true" />
                <span>Comprar en Mercado Libre</span>
              </a>
            </div>

            {/* Indicadores de respaldo */}
            <ul className="flex flex-wrap items-center gap-x-6 gap-y-2.5 pt-2">
              <li className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-5 h-5 text-whatsapp shrink-0" aria-hidden="true" />
                <span className="font-label text-[15px] font-semibold text-deep">
                  Rigor científico
                </span>
              </li>
              <li className="inline-flex items-center gap-1.5">
                <Truck className="w-5 h-5 text-whatsapp shrink-0" aria-hidden="true" />
                <span className="font-label text-[15px] font-semibold text-deep">
                  Entregas seguras
                </span>
              </li>
              <li className="inline-flex items-center gap-1.5">
                <Headphones className="w-5 h-5 text-whatsapp shrink-0" aria-hidden="true" />
                <span className="font-label text-[15px] font-semibold text-deep">
                  Asesoría B2B directa
                </span>
              </li>
            </ul>
          </div>

          {/* Imagen científica moderna escritorio */}
          <div className="hidden lg:flex lg:col-span-6">
            <div className="w-full bg-surface rounded-hero-card p-4 shadow-hero border border-outline-variant/60 flex flex-col">
              <div className="flex-1 min-h-[340px] overflow-hidden rounded-panel">
                <ResilientImage
                  src={ASSETS.heroLab}
                  alt="Laboratorio clínico de andrología y reproducción asistida equipado con microscopio y reactivos"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex items-center justify-between gap-4 pt-4 px-2">
                <div className="flex items-center gap-2">
                  <FlaskConical className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
                  <span className="font-label text-[15px] font-semibold text-deep">
                    Insumos y equipo para andrología
                  </span>
                </div>
                <span className="font-caption text-[13px] font-bold text-deep tabular-nums whitespace-nowrap">
                  +25 años
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
