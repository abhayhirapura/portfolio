import {
  personal,
  projects,
  experience,
  education,
  skillGroups,
  socials,
  faqs,
} from '../../../shared/portfolioContent.js';

export const defaultProjects = projects.map((project, index) => ({
  ...project,
  order: index + 1,
  published: true,
  screenshot: project.screenshot || null,
  liveUrl: project.liveUrl || null,
  githubUrl: project.githubUrl || null,
}));

export const defaultContent = {
  personal: { ...personal },
  experience,
  education,
  skills: skillGroups,
  socials,
  faqs,
  features: {
    intro: true,
    lamp: true,
    terminal: true,
    assistant: true,
    analytics: true,
    sound: true,
  },
};
