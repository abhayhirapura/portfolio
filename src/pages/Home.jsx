import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Hero from '../components/hero/Hero';
import About from '../sections/About';
import Skills from '../sections/Skills';
import Projects from '../sections/Projects';
import Experience from '../sections/Experience';
import Education from '../sections/Education';
import CodingProfiles from '../sections/CodingProfiles';
import DeveloperTerminal from '../sections/DeveloperTerminal';
import Assistant from '../sections/Assistant';
import ResumeSection from '../sections/ResumeSection';
import Contact from '../sections/Contact';
import { useAnalyticsPage } from '../hooks/useAnalytics';

export default function Home() {
  const location = useLocation();
  useAnalyticsPage('page_view', 'home');

  useEffect(() => {
    if (!location.hash) return;
    const id = location.hash.replace('#', '');
    const timer = setTimeout(() => {
      const el = document.getElementById(id);
      if (el) {
        const top = el.getBoundingClientRect().top + window.scrollY - 76;
        window.scrollTo({
          top,
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        });
      }
    }, 80);
    return () => clearTimeout(timer);
  }, [location.hash]);

  return (
    <>
      <Hero />
      <About />
      <Skills />
      <Projects />
      <Experience />
      <Education />
      <CodingProfiles />
      <DeveloperTerminal />
      <Assistant />
      <ResumeSection />
      <Contact />
    </>
  );
}
