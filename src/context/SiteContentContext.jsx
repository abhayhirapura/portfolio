import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api';
import {
  personal as fallbackPersonal,
  projects as fallbackProjects,
  experience as fallbackExperience,
  education as fallbackEducation,
  skillGroups as fallbackSkills,
  socials as fallbackSocials,
  faqs as fallbackFaqs,
} from '../data/portfolio';

const SiteContentContext = createContext(null);

function mergePersonal(base, incoming) {
  return incoming ? { ...base, ...incoming } : base;
}

export function SiteContentProvider({ children }) {
  const [remote, setRemote] = useState(null);
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    let cancelled = false;
    api
      .getPortfolio()
      .then((data) => {
        if (cancelled) return;
        if (data?.content) {
          setRemote(data.content);
          setStatus('live');
        } else {
          setStatus('fallback');
        }
      })
      .catch(() => {
        if (!cancelled) setStatus('fallback');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo(() => {
    const content = remote || {};
    const projects = Array.isArray(content.projects) && content.projects.length >= 4
      ? content.projects
      : fallbackProjects;
    return {
      status,
      personal: mergePersonal(fallbackPersonal, content.personal),
      projects,
      experience: Array.isArray(content.experience) && content.experience.length
        ? content.experience
        : fallbackExperience,
      education: Array.isArray(content.education) && content.education.length
        ? content.education
        : fallbackEducation,
      skills: Array.isArray(content.skills) && content.skills.length ? content.skills : fallbackSkills,
      socials: Array.isArray(content.socials) && content.socials.length ? content.socials : fallbackSocials,
      faqs: Array.isArray(content.faqs) && content.faqs.length ? content.faqs : fallbackFaqs,
      features: content.features || {},
      refresh: async () => {
        try {
          const data = await api.getPortfolio();
          if (data?.content) {
            setRemote(data.content);
            setStatus('live');
          }
        } catch {
          setStatus('fallback');
        }
      },
    };
  }, [remote, status]);

  return <SiteContentContext.Provider value={value}>{children}</SiteContentContext.Provider>;
}

export function useSiteContent() {
  const ctx = useContext(SiteContentContext);
  if (!ctx) throw new Error('useSiteContent must be used inside SiteContentProvider');
  return ctx;
}
