import { defaultContent, defaultProjects } from '../config/defaultContent.js';
import { SiteContent } from '../models/SiteContent.js';
import { Project } from '../models/Project.js';

export async function getStoredContent() {
  const record = await SiteContent.findOne({ key: 'main' }).lean();
  return record?.content || null;
}

export async function getPublicContent() {
  const [stored, projects] = await Promise.all([
    getStoredContent(),
    Project.find({ published: true }).sort({ order: 1 }).lean(),
  ]);

  const content = {
    ...defaultContent,
    ...(stored || {}),
    personal: { ...defaultContent.personal, ...(stored?.personal || {}) },
    features: { ...defaultContent.features, ...(stored?.features || {}) },
  };

  return {
    ...content,
    projects:
      projects.length > 0
        ? projects.map((project) => ({
            ...project,
            _id: project._id.toString(),
          }))
        : defaultProjects,
  };
}

export async function saveContent(patch) {
  const existing = await SiteContent.findOne({ key: 'main' });
  const current = existing?.content || { ...defaultContent };

  const next = {
    ...current,
    ...patch,
    personal: { ...(current.personal || {}), ...(patch.personal || {}) },
    features: { ...(current.features || {}), ...(patch.features || {}) },
  };

  if (existing) {
    existing.content = next;
    existing.version += 1;
    await existing.save();
    return next;
  }

  const created = await SiteContent.create({ key: 'main', content: next, version: 1 });
  return created.content;
}
