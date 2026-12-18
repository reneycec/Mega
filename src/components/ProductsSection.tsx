import { ExternalLink, FileText } from 'lucide-react';
import { FEATURED_PRODUCTS, type CategoryKey, type ProductItem } from '../data/catalog';
import { ResilientImage } from './ResilientImage';

interface ProductsSectionProps {
  onSelectQuote: (category: CategoryKey, note: string) => void;
  onOpenSheet: (product: ProductItem) => void;
}

const DOT_COLOR_CLASS: Record<ProductItem['accentColor'], string> = {
  red: 'bg-product-red',
  blue: 'bg-primary',
  green: 'bg-product-green',
};

export function ProductsSection({ onSelectQuote, onOpenSheet }: ProductsSectionProps) {
  return (
    <section
      id="productos"
      className="bg-mist/60 py-12 lg:py-[72px] border-y border-outline-variant/40"
    >
      <div className="max-w-[1200px] mx-auto px-4 lg:px-6">
        <div className="flex flex-col gap-1.5 max-w-2xl mb-8">
          <p className="font-label text-[13px] font-bold tracking-wide text-deep">
            Reactivos de alta precisión
          </p>
          <h2 className="font-headline text-[26px] leading-[32px] lg:text-[36px] lg:leading-[42px] font-extrabold text-deep text-balance">
            Productos destacados
          </h2>
          <p className="font-body text-[15px] lg:text-[16px] text-on-surface-variant">
            Disponibles bajo cotización directa para clínicas y laboratorios, o compra inmediata en nuestra tienda oficial de Mercado Libre.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {FEATURED_PRODUCTS.map((product) => (
            <article
              key={product.id}
              className="bg-surface rounded-card border border-outline-variant/70 shadow-card overflow-hidden flex flex-col"
            >
              <div className="bg-mist/50 p-4">
                <ResilientImage
                  src={product.image}
                  alt={product.imageAlt}
                  fallbackLabel={product.name}
                  className="w-full h-[200px] lg:h-[220px] object-cover rounded-input"
                />
              </div>

              <div className="p-5 lg:p-6 flex-1 flex flex-col justify-between gap-5">
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center justify-between gap-2 text-[13px] font-caption font-semibold text-deep">
                    <span>{product.category}</span>
                    <span
                      className={`w-3 h-3 rounded-full shrink-0 ${DOT_COLOR_CLASS[product.accentColor]}`}
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="font-headline text-[22px] lg:text-[24px] font-extrabold text-deep">
                    {product.name}
                  </h3>
                  <p className="font-body text-[15px] lg:text-[16px] leading-relaxed text-on-surface-variant">
                    {product.description}
                  </p>
                </div>

                <div className="flex flex-col gap-2.5 pt-4 border-t border-outline-variant/60">
                  <button
                    type="button"
                    onClick={() => onSelectQuote(product.category, product.quoteNote)}
                    className="inline-flex items-center justify-center min-h-[46px] px-4 py-2.5 rounded-button bg-primary text-on-primary font-label text-[15px] font-bold hover:opacity-90 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-primary focus-visible:outline-offset-2 transition-opacity duration-150"
                  >
                    Solicitar cotización
                  </button>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenSheet(product)}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2 rounded-button bg-surface border border-outline text-deep font-label text-[14px] font-bold whitespace-nowrap hover:bg-mist focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-primary transition-colors duration-150"
                    >
                      <FileText className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                      <span>Ficha técnica</span>
                    </button>

                    <a
                      href={product.mercadoLibreUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2 rounded-button bg-surface border border-outline text-primary font-label text-[14px] font-bold whitespace-nowrap hover:bg-mist focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-primary transition-colors duration-150"
                    >
                      <span>Mercado Libre</span>
                      <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
