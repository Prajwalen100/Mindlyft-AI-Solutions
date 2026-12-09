import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import Lenis from 'lenis';
import { CollaborationModal } from './components/CollaborationModal';
import { Footer } from './components/Footer';
import { ScrollProgressBar } from './components/MotionPrimitives';
import { Navbar } from './components/Navbar';
import { RouteTransitionLoader } from './components/RouteTransitionLoader';
import { VisualCanvasRuntime } from './components/VisualCanvasRuntime';
import { AuthProvider } from './context/AuthContext';
import { CmsProvider, useCms } from './context/CmsContext';
import { ClientCaseStudyPage } from './pages/ClientCaseStudyPage';
import { DepartmentDetailPage } from './pages/DepartmentDetailPage';
import { HomePage } from './pages/HomePage';
import { LegalPage } from './pages/LegalPage';
import { LoginPage } from './pages/LoginPage';
import { PortalPage } from './pages/PortalPage';
import { PortfolioPage } from './pages/PortfolioPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ProductsPage } from './pages/ProductsPage';
import { RegisterPage } from './pages/RegisterPage';
import { RnDPage } from './pages/RnDPage';
import { ServicesPage } from './pages/ServicesPage';
import { TeamPage } from './pages/TeamPage';

function getCurrentRoute(): string {
  return window.location.pathname || '/';
}

// The overlay stays up at least this long so quick hops still read as a
// deliberate transition rather than a flicker.
const MIN_LOADER_MS = 620;

/** Resolves on the frame after the browser has painted the current commit. */
function afterNextPaint(run: () => void) {
  window.requestAnimationFrame(() => window.requestAnimationFrame(run));
}

function AppShell() {
  const prefersReduced = useReducedMotion();
  const { previewMode } = useCms();
  const [route, setRoute] = useState<string>(getCurrentRoute);
  const [isRouting, setIsRouting] = useState(false);
  const loaderStartedAt = useRef(0);
  const hideTimer = useRef<number | undefined>(undefined);
  const [collabOpen, setCollabOpen] = useState(false);
  const [collabTopic, setCollabTopic] = useState('Start a Project');

  useEffect(() => {
    const onPopState = () => {
      const next = getCurrentRoute();
      if (next === route) return;
      // Back/forward lands on a fresh page too, so cover that mount as well.
      setIsRouting(true);
      loaderStartedAt.current = performance.now();
      afterNextPaint(() => setRoute(next));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [route]);

  useEffect(() => {
    if (prefersReduced) return;

    const lenis = new Lenis({
      autoRaf: true,
      anchors: true,
      respectReducedMotion: true,
      stopInertiaOnNavigate: true,
    });

    return () => lenis.destroy();
  }, [prefersReduced]);

  useEffect(() => {
    if (!window.location.hash) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [route]);

  // Hide the preloader only after the new page has painted, honouring the
  // minimum on-screen time so it never flashes.
  useEffect(() => {
    if (!isRouting) return;
    let cancelled = false;

    afterNextPaint(() => {
      if (cancelled) return;
      const elapsed = performance.now() - loaderStartedAt.current;
      const wait = Math.max(0, MIN_LOADER_MS - elapsed);
      hideTimer.current = window.setTimeout(() => setIsRouting(false), wait);
    });

    return () => {
      cancelled = true;
      window.clearTimeout(hideTimer.current);
    };
  }, [route, isRouting]);

  useEffect(() => () => window.clearTimeout(hideTimer.current), []);

  const navigate = useCallback((rawPath: string) => {
    const [pathname, hash] = rawPath.split('#');
    const targetPath = pathname || '/';
    // Keep the admin's preview and edit flags while moving between pages inside the editor.
    const params = new URLSearchParams(window.location.search);
    const keepParams = new URLSearchParams();
    if (params.get('cmsPreview') === '1') keepParams.set('cmsPreview', '1');
    if (params.get('cmsEdit') === '1') keepParams.set('cmsEdit', '1');
    const queryStr = keepParams.toString() ? '?' + keepParams.toString() : '';

    const isCrossPage = window.location.pathname !== targetPath;

    if (isCrossPage) {
      window.history.pushState({}, '', targetPath + queryStr + (hash ? '#' + hash : ''));
      // Show the loader first and only swap the page on a later frame: the
      // overlay is then already painted when the new page blocks the thread.
      setIsRouting(true);
      loaderStartedAt.current = performance.now();
      afterNextPaint(() => setRoute(targetPath));
    }

    if (hash) {
      // On a cross-page jump the target section only exists once the new page
      // has mounted behind the loader, so wait for the overlay to clear.
      window.setTimeout(() => {
        const el = document.getElementById(hash);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, isCrossPage ? MIN_LOADER_MS + 80 : 90);
    } else if (!isCrossPage) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  const openCollab = useCallback((topic = 'Start a Project') => {
    setCollabTopic(topic);
    setCollabOpen(true);
  }, []);

  const isVisualEditMode = Boolean(
    previewMode && new URLSearchParams(window.location.search).get('cmsEdit') === '1'
  );

  const hasDarkHero =
    route === '/' ||
    route === '/portfolio' ||
    route.startsWith('/case-studies/') ||
    route === '/products' ||
    route.startsWith('/products/') ||
    route === '/services' ||
    route === '/rd' ||
    route.startsWith('/departments/') ||
    route === '/team' ||
    route === '/login' ||
    route === '/register';

  const renderPage = () => {
    if (route === '/') {
      return <HomePage onNavigate={navigate} onOpenCollab={openCollab} />;
    }
    if (route === '/portfolio') {
      return <PortfolioPage onNavigate={navigate} onOpenCollab={openCollab} />;
    }
    if (route === '/products') {
      return <ProductsPage onNavigate={navigate} onOpenCollab={openCollab} />;
    }
    if (route === '/services') {
      return <ServicesPage onOpenCollab={openCollab} />;
    }
    if (route === '/rd') {
      return <RnDPage onNavigate={navigate} onOpenCollab={openCollab} />;
    }
    if (route === '/team') {
      return <TeamPage onOpenCollab={openCollab} />;
    }
    if (route === '/register') {
      return <RegisterPage onNavigate={navigate} />;
    }
    if (route === '/login') {
      return <LoginPage onNavigate={navigate} />;
    }
    if (route === '/portal') {
      return <PortalPage onNavigate={navigate} onOpenCollab={openCollab} />;
    }
    if (route === '/privacy') {
      return <LegalPage type="privacy" onNavigate={navigate} />;
    }
    if (route === '/terms') {
      return <LegalPage type="terms" onNavigate={navigate} />;
    }
    if (route === '/cookies') {
      return <LegalPage type="cookies" onNavigate={navigate} />;
    }
    if (route.startsWith('/departments/')) {
      const slug = route.replace('/departments/', '').trim();
      return <DepartmentDetailPage slug={slug} onNavigate={navigate} onOpenCollab={openCollab} />;
    }
    if (route.startsWith('/case-studies/')) {
      const slug = route.replace('/case-studies/', '').trim();
      return <ClientCaseStudyPage slug={slug} onNavigate={navigate} onOpenCollab={openCollab} />;
    }
    if (route.startsWith('/products/')) {
      const slug = route.replace('/products/', '').trim();
      return <ProductDetailPage slug={slug} onNavigate={navigate} onOpenCollab={openCollab} />;
    }
    return <HomePage onNavigate={navigate} onOpenCollab={openCollab} />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0B0F26]">
      <ScrollProgressBar />
      <Navbar currentPath={route} onNavigate={navigate} hasDarkHero={hasDarkHero} />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={route}
            initial={prefersReduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReduced ? undefined : { opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            {renderPage()}
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer onNavigate={navigate} />

      <CollaborationModal
        open={collabOpen}
        defaultTopic={collabTopic}
        onClose={() => setCollabOpen(false)}
      />

      <VisualCanvasRuntime route={route} isVisualEditMode={isVisualEditMode} onNavigate={navigate} />

      <RouteTransitionLoader active={isRouting} />
    </div>
  );
}

export default function App() {
  return (
    <CmsProvider>
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </CmsProvider>
  );
}
