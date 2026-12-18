import { useState } from 'react';
import {
  ArrowRight,
  Check,
  Cpu,
  FlaskConical,
  Microscope,
  Package,
  Snowflake,
  Syringe,
} from 'lucide-react';
import { CATEGORIES, type CategoryItem, type CategoryKey } from '../data/catalog';

interface CategoriesSectionProps {
  onSelectQuote: (category: CategoryKey, note: string) => void;
}

function CategoryIcon({ name, className }: { name: CategoryItem['iconName']; className?: string }) {
  switch (name) {
    case 'microscope':
      return <Microscope className={className} aria-hidden="true" />;
    case 'flask':
      return <FlaskConical className={className} aria-hidden="true" />;
    case 'snowflake':
      return <Snowflake className={className} aria-hidden="true" />;
    case 'package':
      return <Package className={className} aria-hidden="true" />;
    case 'cpu':
      return <Cpu className={className} aria-hidden="true" />;
    case 'syringe':
      return <Syringe className={className} aria-hidden="true" />;
  }
}

export function CategoriesSection({ onSelectQuote }: CategoriesSectionProps) {
  const [selectedId, setSelectedId] = useState<CategoryKey | null>(null);
  const activeCategory = CATEGORIES.find((c) => c.id === selectedId) ?? null;

  return (
    <section id="categorias" className="bg-surface py-12 lg:py-[72px]">
      <div className="max-w-[1200px] mx-auto px-4 lg:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div className="flex flex-col gap-1.5">
            <p className="font-label text-[13px] font-bold tracking-wide text-deep">
              Catálogo especializado
            </p>
            <h2 className="font-headline text-[26px] leading-[32px] lg:text-[36px] lg:leading-[42px] font-extrabold text-deep text-balance">
              Explora nuestras líneas de productos
            </h2>
          </div>
          <p className="font-body text-[15px] lg:text-[16px] text-on-surface-variant max-w-md">
            Selecciona una categoría para conocer su alcance y prellenar tu solicitud de cotización con nuestro equipo técnico.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 lg:gap-4">
          {CATEGORIES.map((category) => {
            const isSelected = selectedId === category.id;
            return (
              <button
                key={category.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => {
                  setSelectedId((prev) => (prev === category.id ? null : category.id));
                }}
                className={`group flex flex-col items-center text-center gap-3 p-4 rounded-card border transition-colors duration-150 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-primary focus-visible:outline-offset-2 ${
                  isSelected
                    ? 'bg-mist border-primary'
                    : 'bg-surface-variant border-outline-variant hover:border-primary hover:bg-mist'
                }`}
              >
                <span
                  className={`w-11 h-11 lg:w-12 lg:h-12 rounded-full flex items-center justify-center transition-colors duration-150 ${
                    isSelected
                      ? 'bg-primary text-on-primary'
                      : 'bg-mist text-primary group-hover:bg-primary group-hover:text-on-primary'
                  }`}
                >
                  <CategoryIcon name={category.iconName} className="w-5 h-5 lg:w-6 lg:h-6" />
                </span>
                <span className="font-label text-[13px] lg:text-[15px] font-bold text-deep leading-snug">
                  {category.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Panel de detalle desplegable al seleccionar una categoría */}
        {activeCategory && (
          <div className="mt-6 rounded-card bg-mist border border-outline-variant p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex flex-col gap-3 max-w-2xl">
              <div className="flex items-center gap-2.5 text-deep">
                <CategoryIcon name={activeCategory.iconName} className="w-5 h-5 text-primary shrink-0" />
                <h3 className="font-headline text-[20px] font-extrabold text-deep">
                  {activeCategory.label}
                </h3>
              </div>
              <p className="font-body text-[15px] lg:text-[16px] text-on-surface-variant leading-relaxed">
                {activeCategory.summary}
              </p>
              <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1">
                {activeCategory.includes.map((item) => (
                  <li
                    key={item}
                    className="inline-flex items-center gap-1.5 font-label text-[14px] font-semibold text-deep"
                  >
                    <Check className="w-4 h-4 text-whatsapp shrink-0" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onSelectQuote(activeCategory.id, activeCategory.defaultNote)}
                className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 py-2.5 rounded-button bg-primary text-on-primary font-label text-[15px] font-bold whitespace-nowrap hover:opacity-90 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-primary focus-visible:outline-offset-2 transition-opacity duration-150"
              >
                <span>Cotizar esta línea</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
