import { useEffect } from 'react';
import { MessageCircle, X } from 'lucide-react';
import {
  CONTACT,
  type CategoryKey,
  type ProductItem,
  buildWhatsAppUrl,
} from '../data/catalog';
import { ResilientImage } from './ResilientImage';

interface ProductSheetModalProps {
  product: ProductItem | null;
  onClose: () => void;
  onRequestQuote: (category: CategoryKey, note: string) => void;
}

export function ProductSheetModal({
  product,
  onClose,
  onRequestQuote,
}: ProductSheetModalProps) {
  useEffect(() => {
    if (!product) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const waPdfUrl = buildWhatsAppUrl(
    `Hola MegaFértil, solicito la ficha técnica en PDF de ${product.name}.`
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-deep/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-sheet-title"
      onClick={onClose}
    >
      <div
        className="bg-surface text-on-surface rounded-card border border-outline-variant shadow-panel w-full max-w-2xl max-h-[90vh] overflow-y-auto flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-deep text-on-deep px-6 py-4 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="font-caption text-[12px] font-semibold text-teal">
              Ficha técnica · {product.category}
            </p>
            <h2
              id="product-sheet-title"
              className="font-headline text-[22px] font-extrabold truncate"
            >
              {product.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ficha técnica"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full text-on-deep hover:bg-surface/15 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-teal shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 flex flex-col gap-5">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
            <div className="sm:col-span-5 bg-mist/60 p-3 rounded-card">
              <ResilientImage
                src={product.image}
                alt={product.imageAlt}
                fallbackLabel={product.name}
                className="w-full h-[170px] object-cover rounded-input"
              />
            </div>
            <p className="sm:col-span-7 font-body text-[15px] lg:text-[16px] leading-relaxed text-on-surface-variant">
              {product.description}
            </p>
          </div>

          <dl className="divide-y divide-outline-variant border-y border-outline-variant text-[15px]">
            <div className="py-3 grid grid-cols-1 sm:grid-cols-[150px_1fr] gap-1 sm:gap-4">
              <dt className="font-label font-bold text-deep">Aplicación</dt>
              <dd className="font-body text-on-surface-variant">{product.specs.application}</dd>
            </div>
            <div className="py-3 grid grid-cols-1 sm:grid-cols-[150px_1fr] gap-1 sm:gap-4">
              <dt className="font-label font-bold text-deep">Principio</dt>
              <dd className="font-body text-on-surface-variant">{product.specs.principle}</dd>
            </div>
            <div className="py-3 grid grid-cols-1 sm:grid-cols-[150px_1fr] gap-1 sm:gap-4">
              <dt className="font-label font-bold text-deep">Presentación</dt>
              <dd className="font-body text-on-surface-variant">{product.specs.presentation}</dd>
            </div>
            <div className="py-3 grid grid-cols-1 sm:grid-cols-[150px_1fr] gap-1 sm:gap-4">
              <dt className="font-label font-bold text-deep">Almacenamiento</dt>
              <dd className="font-body text-on-surface-variant">{product.specs.storage}</dd>
            </div>
            <div className="py-3 grid grid-cols-1 sm:grid-cols-[150px_1fr] gap-1 sm:gap-4">
              <dt className="font-label font-bold text-deep">Flujo clínico</dt>
              <dd className="font-body text-on-surface-variant">{product.specs.workflow}</dd>
            </div>
          </dl>

          <p className="font-body text-[14px] text-deep bg-mist px-4 py-3 rounded-input">
            La ficha técnica en PDF de {product.name} está disponible bajo solicitud directa por WhatsApp o mediante el formulario de cotización.
          </p>

          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
            <button
              type="button"
              onClick={() => {
                onClose();
                onRequestQuote(product.category, product.quoteNote);
              }}
              className="inline-flex items-center justify-center min-h-[46px] px-6 py-2.5 rounded-button bg-primary text-on-primary font-label text-[15px] font-bold hover:opacity-90 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-primary"
            >
              Cotizar {product.name}
            </button>
            <a
              href={waPdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 py-2.5 rounded-button bg-whatsapp text-white font-label text-[15px] font-bold hover:bg-whatsapp-hover focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-primary"
            >
              <MessageCircle className="w-5 h-5" aria-hidden="true" />
              <span>Pedir PDF por WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

interface PrivacyModalProps {
  open: boolean;
  onClose: () => void;
}

export function PrivacyModal({ open, onClose }: PrivacyModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-deep/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-surface text-on-surface rounded-card border border-outline-variant shadow-panel w-full max-w-xl max-h-[85vh] overflow-y-auto flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-deep text-on-deep px-6 py-4 flex items-center justify-between gap-4">
          <h2 id="privacy-modal-title" className="font-headline text-[20px] font-extrabold">
            Aviso de privacidad
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar aviso de privacidad"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full text-on-deep hover:bg-surface/15 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-teal shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 flex flex-col gap-4 font-body text-[15px] leading-relaxed text-on-surface-variant">
          <p>
            En <strong className="text-deep">{CONTACT.company}</strong>, con domicilio en{' '}
            {CONTACT.address}, protegemos los datos de contacto proporcionados por clínicas,
            laboratorios y especialistas en fertilidad.
          </p>
          <p>
            La información ingresada en el formulario de cotización se utiliza únicamente para
            atender solicitudes comerciales, compartir fichas técnicas, confirmar disponibilidad de
            reactivos o equipos y dar seguimiento a pedidos y capacitaciones.
          </p>
          <p>
            Para consultas sobre tus datos o solicitudes de actualización, puedes escribirnos a{' '}
            <a href={`mailto:${CONTACT.email}`} className="text-primary underline underline-offset-2">
              {CONTACT.email}
            </a>{' '}
            o comunicarte al teléfono {CONTACT.phoneDisplay}.
          </p>
          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center min-h-[44px] px-6 py-2 rounded-button bg-primary text-on-primary font-label text-[15px] font-bold hover:opacity-90 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-primary"
            >
              Entendido
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
