import { useEffect, useState, type FormEvent, type RefObject } from 'react';
import { CheckCircle2, MessageCircle, ShoppingBag } from 'lucide-react';
import {
  CONTACT,
  QUOTE_OPTIONS,
  type CategoryKey,
  buildWhatsAppUrl,
} from '../data/catalog';

export interface SavedQuoteRecord {
  folio: string;
  nombre: string;
  correo: string;
  telefono: string;
  interes: CategoryKey;
  comentarios: string;
  submittedAt: string;
}

interface ContactSectionProps {
  selectedCategory: CategoryKey;
  prefilledNote: string;
  prefillVersion: number;
  nameInputRef: RefObject<HTMLInputElement | null>;
}

const STORAGE_KEY = 'megafertil_last_quote';

export function ContactSection({
  selectedCategory,
  prefilledNote,
  prefillVersion,
  nameInputRef,
}: ContactSectionProps) {
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [telefono, setTelefono] = useState('');
  const [interes, setInteres] = useState<CategoryKey>(selectedCategory);
  const [comentarios, setComentarios] = useState(prefilledNote);
  const [errors, setErrors] = useState<{ nombre?: string; correo?: string }>({});
  const [lastSubmitted, setLastSubmitted] = useState<SavedQuoteRecord | null>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as SavedQuoteRecord) : null;
    } catch {
      return null;
    }
  });
  const [justSubmitted, setJustSubmitted] = useState(false);

  useEffect(() => {
    if (prefillVersion > 0) {
      setInteres(selectedCategory);
      if (prefilledNote) {
        setComentarios(prefilledNote);
      }
      setJustSubmitted(false);
    }
  }, [selectedCategory, prefilledNote, prefillVersion]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: { nombre?: string; correo?: string } = {};

    if (!nombre.trim()) {
      nextErrors.nombre = 'Por favor ingresa tu nombre o clínica.';
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!correo.trim() || !emailPattern.test(correo.trim())) {
      nextErrors.correo = 'Ingresa un correo electrónico válido.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    const folio = `MF-${String(Date.now()).slice(-6)}`;
    const record: SavedQuoteRecord = {
      folio,
      nombre: nombre.trim(),
      correo: correo.trim(),
      telefono: telefono.trim(),
      interes,
      comentarios: comentarios.trim(),
      submittedAt: new Date().toLocaleDateString('es-MX', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      }),
    };

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
    } catch {
      // Ignore storage quota errors
    }

    setLastSubmitted(record);
    setJustSubmitted(true);
    setNombre('');
    setCorreo('');
    setTelefono('');
    setComentarios('');
  };

  const directWaUrl = buildWhatsAppUrl(
    `Hola MegaFértil, me interesa cotizar: ${interes}.${comentarios.trim() ? ` ${comentarios.trim()}` : ''}`
  );

  const submittedWaUrl = lastSubmitted
    ? buildWhatsAppUrl(
        `Hola MegaFértil, envié mi solicitud folio ${lastSubmitted.folio} para ${lastSubmitted.interes}. Nombre/Clínica: ${lastSubmitted.nombre}. Correo: ${lastSubmitted.correo}.${lastSubmitted.comentarios ? ` Comentarios: ${lastSubmitted.comentarios}` : ''}`
      )
    : directWaUrl;

  return (
    <section id="contacto" className="bg-mist text-on-mist py-12 lg:py-[72px]">
      <div className="max-w-[1200px] mx-auto px-4 lg:px-6">
        <div className="flex flex-col gap-1.5 max-w-2xl mb-8">
          <p className="font-label text-[13px] font-bold tracking-wide text-deep">
            Atención comercial B2B
          </p>
          <h2 className="font-headline text-[26px] leading-[32px] lg:text-[36px] lg:leading-[42px] font-extrabold text-deep text-balance">
            Solicita tu cotización
          </h2>
          <p className="font-body text-[15px] lg:text-[16px] text-on-surface-variant">
            Cuéntanos qué insumos o equipos requiere tu clínica y nuestro equipo en Puebla te responderá a la brevedad.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Formulario de cotización */}
          <div className="lg:col-span-7 bg-surface text-on-surface rounded-card p-5 sm:p-6 lg:p-8 shadow-card">
            <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="nombre" className="font-label text-[15px] font-semibold text-on-surface">
                  Nombre o clínica / laboratorio
                </label>
                <input
                  ref={nameInputRef}
                  id="nombre"
                  name="nombre"
                  type="text"
                  required
                  value={nombre}
                  onChange={(e) => {
                    setNombre(e.target.value);
                    if (errors.nombre) setErrors((prev) => ({ ...prev, nombre: undefined }));
                  }}
                  aria-invalid={Boolean(errors.nombre)}
                  aria-describedby={errors.nombre ? 'nombre-error' : undefined}
                  placeholder="Dra. Sofía Hernández / Laboratorio Clínico"
                  className={`w-full min-h-[48px] px-4 py-2.5 rounded-input border-[1.5px] bg-surface text-on-surface font-body text-[16px] placeholder:text-on-surface-variant/70 focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 transition-colors ${
                    errors.nombre ? 'border-error' : 'border-outline'
                  }`}
                />
                {errors.nombre && (
                  <span id="nombre-error" role="alert" className="font-body text-[14px] text-error">
                    {errors.nombre}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="correo" className="font-label text-[15px] font-semibold text-on-surface">
                    Correo electrónico
                  </label>
                  <input
                    id="correo"
                    name="correo"
                    type="email"
                    required
                    inputMode="email"
                    value={correo}
                    onChange={(e) => {
                      setCorreo(e.target.value);
                      if (errors.correo) setErrors((prev) => ({ ...prev, correo: undefined }));
                    }}
                    aria-invalid={Boolean(errors.correo)}
                    aria-describedby={errors.correo ? 'correo-error' : undefined}
                    placeholder="laboratorio@clinica.mx"
                    className={`w-full min-h-[48px] px-4 py-2.5 rounded-input border-[1.5px] bg-surface text-on-surface font-body text-[16px] placeholder:text-on-surface-variant/70 focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 transition-colors ${
                      errors.correo ? 'border-error' : 'border-outline'
                    }`}
                  />
                  {errors.correo && (
                    <span id="correo-error" role="alert" className="font-body text-[14px] text-error">
                      {errors.correo}
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="telefono" className="font-label text-[15px] font-semibold text-on-surface">
                    Teléfono / WhatsApp
                  </label>
                  <input
                    id="telefono"
                    name="telefono"
                    type="tel"
                    inputMode="tel"
                    value={telefono}
                    onChange={(e) => setTelefono(e.target.value)}
                    placeholder="222 000 0000"
                    className="w-full min-h-[48px] px-4 py-2.5 rounded-input border-[1.5px] border-outline bg-surface text-on-surface font-body text-[16px] placeholder:text-on-surface-variant/70 focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 transition-colors"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="interes" className="font-label text-[15px] font-semibold text-on-surface">
                  Línea o producto de interés
                </label>
                <select
                  id="interes"
                  name="interes"
                  value={interes}
                  onChange={(e) => setInteres(e.target.value as CategoryKey)}
                  className="w-full min-h-[48px] px-4 py-2.5 rounded-input border-[1.5px] border-outline bg-surface text-on-surface font-body text-[16px] focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 transition-colors"
                >
                  {QUOTE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="comentarios" className="font-label text-[15px] font-semibold text-on-surface">
                  Comentarios
                </label>
                <textarea
                  id="comentarios"
                  name="comentarios"
                  rows={3}
                  value={comentarios}
                  onChange={(e) => setComentarios(e.target.value)}
                  placeholder="Indícanos productos, cantidades aproximadas o ciudad de envío."
                  className="w-full px-4 py-2.5 rounded-input border-[1.5px] border-outline bg-surface text-on-surface font-body text-[16px] placeholder:text-on-surface-variant/70 focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 transition-colors"
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1">
                <button
                  type="submit"
                  className="inline-flex items-center justify-center min-h-[48px] px-7 py-2.5 rounded-button bg-primary text-on-primary font-label text-[16px] font-bold whitespace-nowrap hover:opacity-90 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-primary focus-visible:outline-offset-2 transition-opacity duration-150"
                >
                  Enviar solicitud
                </button>
                <a
                  href={directWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-2.5 rounded-button bg-whatsapp text-white font-label text-[15px] font-bold whitespace-nowrap hover:bg-whatsapp-hover focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-primary focus-visible:outline-offset-2 transition-colors duration-150"
                >
                  <MessageCircle className="w-5 h-5" aria-hidden="true" />
                  <span>Cotizar por WhatsApp</span>
                </a>
              </div>

              {justSubmitted && lastSubmitted && (
                <div
                  role="status"
                  className="rounded-input bg-mist border border-teal p-4 text-deep flex flex-col gap-2"
                >
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-5 h-5 text-whatsapp shrink-0 mt-0.5" aria-hidden="true" />
                    <p className="font-body text-[15px]">
                      Solicitud recibida con folio{' '}
                      <span className="font-bold tabular-nums">{lastSubmitted.folio}</span>.
                      Nuestro equipo de ventas en Puebla te contactará a la brevedad.
                    </p>
                  </div>
                  <div>
                    <a
                      href={submittedWaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-label text-[14px] font-bold text-whatsapp hover:underline underline-offset-4"
                    >
                      <MessageCircle className="w-4 h-4" aria-hidden="true" />
                      <span>Compartir esta solicitud por WhatsApp para atención inmediata</span>
                    </a>
                  </div>
                </div>
              )}

              {!justSubmitted && lastSubmitted && (
                <p className="font-body text-[13px] text-on-surface-variant pt-1">
                  Última solicitud guardada en este navegador: folio{' '}
                  <span className="font-semibold text-deep tabular-nums">{lastSubmitted.folio}</span>
                  {' · '}
                  {lastSubmitted.interes}
                  {' · '}
                  {lastSubmitted.submittedAt}
                </p>
              )}
            </form>
          </div>

          {/* Datos de contacto Puebla */}
          <aside className="lg:col-span-5 bg-surface text-on-surface rounded-card p-5 sm:p-6 lg:p-8 shadow-card flex flex-col gap-6">
            <div className="flex flex-col gap-1.5">
              <h3 className="font-headline text-[20px] font-bold text-deep">
                Sucursal Puebla
              </h3>
              <p className="font-body text-[16px] text-on-surface-variant">
                {CONTACT.address}
              </p>
            </div>

            <div className="border-t border-outline-variant pt-5 flex flex-col gap-2">
              <h3 className="font-headline text-[20px] font-bold text-deep">
                Informes y ventas
              </h3>
              <ul className="flex flex-col gap-1.5 font-body text-[15px] lg:text-[16px] text-on-surface">
                <li>
                  <span className="font-semibold">Teléfono: </span>
                  <a
                    href={CONTACT.phoneHref}
                    className="text-primary underline underline-offset-2 hover:opacity-80 tabular-nums"
                  >
                    {CONTACT.phoneDisplay}
                  </a>
                </li>
                <li>
                  <span className="font-semibold">WhatsApp: </span>
                  <a
                    href={buildWhatsAppUrl('Hola MegaFértil, solicito información.')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-whatsapp font-bold underline underline-offset-2 hover:opacity-80 tabular-nums"
                  >
                    {CONTACT.whatsappDisplay}
                  </a>
                </li>
                <li>
                  <span className="font-semibold">Correo: </span>
                  <a
                    href={`mailto:${CONTACT.email}`}
                    className="text-primary underline underline-offset-2 hover:opacity-80"
                  >
                    {CONTACT.email}
                  </a>
                </li>
              </ul>
            </div>

            <div className="border-t border-outline-variant pt-5 flex flex-col gap-1.5">
              <h3 className="font-headline text-[20px] font-bold text-deep">
                Horario de atención
              </h3>
              <p className="font-body text-[15px] lg:text-[16px] text-on-surface-variant">
                {CONTACT.schedule}
              </p>
            </div>

            <div className="border-t border-outline-variant pt-5 flex flex-col gap-3">
              <h3 className="font-headline text-[20px] font-bold text-deep">
                Canales oficiales
              </h3>
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={CONTACT.mercadoLibreUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-button bg-mist text-deep font-label text-[14px] font-bold whitespace-nowrap hover:bg-primary hover:text-on-primary transition-colors duration-150"
                >
                  <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Mercado Libre</span>
                </a>
                <a
                  href={CONTACT.social.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center px-3.5 py-2 rounded-button bg-mist text-deep font-label text-[14px] font-bold whitespace-nowrap hover:bg-primary hover:text-on-primary transition-colors duration-150"
                >
                  Facebook
                </a>
                <a
                  href={CONTACT.social.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center px-3.5 py-2 rounded-button bg-mist text-deep font-label text-[14px] font-bold whitespace-nowrap hover:bg-primary hover:text-on-primary transition-colors duration-150"
                >
                  Instagram
                </a>
                <a
                  href={CONTACT.social.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center px-3.5 py-2 rounded-button bg-mist text-deep font-label text-[14px] font-bold whitespace-nowrap hover:bg-primary hover:text-on-primary transition-colors duration-150"
                >
                  LinkedIn
                </a>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
