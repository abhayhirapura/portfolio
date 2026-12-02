import { useEffect, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import QuickDock from './components/layout/QuickDock';
import ScrollProgress from './components/layout/ScrollProgress';
import CustomCursor from './components/CustomCursor';
import StudioEntrance from './components/intro/StudioEntrance';
import CommandPalette from './components/CommandPalette';
import FloatingAssistant from './components/assistant/FloatingAssistant';
import Home from './pages/Home';
import ProjectDetail from './pages/ProjectDetail';
import Recruiter from './pages/Recruiter';
import Privacy from './pages/Privacy';
import Admin from './pages/Admin';
import NotFound from './pages/NotFound';

export default function App() {
  const location = useLocation();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const isHome = location.pathname === '/';
  const isAdmin = location.pathname.startsWith('/admin');

  useEffect(() => {
    const onKey = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPaletteOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname]);

  return (
    <>
      <ScrollProgress />
      <CustomCursor />
      {!isAdmin ? <StudioEntrance /> : null}
      {!isAdmin ? <Navbar onOpenPalette={() => setPaletteOpen(true)} /> : null}

      <div id="main" className="min-h-screen">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/projects/:slug" element={<ProjectDetail />} />
          <Route path="/recruiter" element={<Recruiter />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>

      {!isAdmin ? <Footer /> : null}
      {isHome && !isAdmin ? <QuickDock onOpenPalette={() => setPaletteOpen(true)} /> : null}
      {!isAdmin ? <FloatingAssistant /> : null}
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </>
  );
}
