import { useCallback, useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { CategoriesSection } from './components/CategoriesSection';
import { ProductsSection } from './components/ProductsSection';
import { ManualCoursesSection } from './components/ManualCoursesSection';
import { CommunitySection } from './components/CommunitySection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { ChatWidget } from './components/ChatWidget';
import { PrivacyModal, ProductSheetModal } from './components/Modals';
import type { CategoryKey, CommunityPost, ProductItem } from './data/catalog';

const OBSERVED_SECTIONS = ['inicio', 'categorias', 'manual-cursos', 'contacto'];

export default function App() {
  const [activeSection, setActiveSection] = useState('inicio');
  const [selectedCategory, setSelectedCategory] = useState<CategoryKey>('Espermatobioscopía');
  const [prefilledNote, setPrefilledNote] = useState('');
  const [prefillVersion, setPrefillVersion] = useState(0);
  const [sheetProduct, setSheetProduct] = useState<ProductItem | null>(null);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const sections = OBSERVED_SECTIONS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.35, 0.6] }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  const handleSelectQuote = useCallback((category: CategoryKey, note: string) => {
    setSelectedCategory(category);
    setPrefilledNote(note);
    setPrefillVersion((v) => v + 1);

    const contactEl = document.getElementById('contacto');
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    window.setTimeout(() => {
      nameInputRef.current?.focus({ preventScroll: true });
    }, 450);
  }, []);

  const handleSharePost = useCallback(
    async (post: CommunityPost) => {
      const shareText = `${post.title} — ${post.handle}`;
      const shareData = {
        title: post.title,
        text: shareText,
        url: window.location.href,
      };

      if (navigator.share) {
        try {
          await navigator.share(shareData);
          return;
        } catch (err) {
          if (err instanceof Error && err.name === 'AbortError') return;
        }
      }

      try {
        await navigator.clipboard.writeText(`${shareText} · ${window.location.href}`);
        showToast('Enlace copiado para compartir');
      } catch {
        showToast(`Comparte: ${post.title}`);
      }
    },
    [showToast]
  );

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface font-body">
      <Header activeSection={activeSection} />

      <main className="flex-1">
        <HeroSection />
        <CategoriesSection onSelectQuote={handleSelectQuote} />
        <ProductsSection
          onSelectQuote={handleSelectQuote}
          onOpenSheet={setSheetProduct}
        />
        <ManualCoursesSection onSelectQuote={handleSelectQuote} />
        <CommunitySection onSharePost={handleSharePost} />
        <ContactSection
          selectedCategory={selectedCategory}
          prefilledNote={prefilledNote}
          prefillVersion={prefillVersion}
          nameInputRef={nameInputRef}
        />
      </main>

      <Footer onOpenPrivacy={() => setPrivacyOpen(true)} />

      <ChatWidget onGoToQuote={handleSelectQuote} />

      <ProductSheetModal
        product={sheetProduct}
        onClose={() => setSheetProduct(null)}
        onRequestQuote={handleSelectQuote}
      />

      <PrivacyModal open={privacyOpen} onClose={() => setPrivacyOpen(false)} />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 inline-flex items-center gap-2 px-4 py-2.5 rounded-button bg-deep text-on-deep font-label text-[14px] font-semibold shadow-panel whitespace-nowrap"
        >
          <Check className="w-4 h-4 text-teal shrink-0" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
