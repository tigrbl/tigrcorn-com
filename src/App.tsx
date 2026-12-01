import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './pages/Home';
import Platform from './pages/Platform';
import Protocols from './pages/Protocols';
import Operations from './pages/Operations';
import Proof from './pages/Proof';
import Releases from './pages/Releases';
import Articles from './pages/Articles';
import NotFound from './pages/NotFound';
import { normalizeRoute, updatePageHead } from './siteMetadata';

export default function App({ initialPath = typeof window === 'undefined' ? '/' : window.location.pathname }: { initialPath?: string }) {
  const [currentPath, setCurrentPath] = React.useState(() => normalizeRoute(initialPath));

  // Listen to popstate event (back/forward browser buttons)
  React.useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(normalizeRoute(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Standard Navigate helper
  const navigate = (path: string) => {
    window.history.pushState(null, '', path);
    setCurrentPath(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  React.useEffect(() => updatePageHead(currentPath), [currentPath]);

  // Page Routing selection
  const renderPage = () => {
    if (currentPath === '/' || currentPath === '') {
      return <Home onNavigate={navigate} />;
    }
    if (currentPath === '/platform/') {
      return <Platform onNavigate={navigate} />;
    }
    if (currentPath === '/protocols/') {
      return <Protocols />;
    }
    if (currentPath === '/operations/') {
      return <Operations />;
    }
    if (currentPath === '/proof/') {
      return <Proof onNavigate={navigate} />;
    }
    if (currentPath === '/releases/') {
      return <Releases />;
    }
    if (currentPath.startsWith('/articles/')) {
      return <Articles currentPath={currentPath} onNavigate={navigate} />;
    }
    return <NotFound onNavigate={navigate} />;
  };

  return (
    <div id="tigrcorn-app-root" className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-orange-500/30 selection:text-orange-200">

      {/* Dynamic Header */}
      <Header currentPath={currentPath} onNavigate={navigate} />

      {/* Main Page Area with Route Transitions */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPath}
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.15, ease: 'easeInOut' }}
          >
            {renderPage()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Dynamic Footer */}
      <Footer onNavigate={navigate} />

    </div>
  );
}
