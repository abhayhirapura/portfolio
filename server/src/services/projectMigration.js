import { defaultProjects } from '../config/defaultContent.js';
import { Project } from '../models/Project.js';

const ROSTERNEX_METADATA = {
  slug: 'rosternex',
  name: 'RosterNex',
  category: 'Smart Roster Management System',
  status: 'Live',
  year: '2026',
  tagline: 'Constraint-aware scheduling for D2C operations teams.',
  description:
    'A full-stack roster management platform for constraint-aware scheduling, conflict resolution, workflow approvals and operational dashboards.',
  longDescription:
    'RosterNex is a production-quality scheduling platform for D2C brand operations pods. It turns staffing rules, availability, leave, skills and capacity into explainable roster recommendations, then guides teams through conflict resolution, review and publication.',
  tech: [
    'React',
    'TypeScript',
    'Vite',
    'Tailwind CSS',
    'Node.js',
    'Express.js',
    'MongoDB',
    'Mongoose',
    'Zod',
    'JWT',
    'Playwright',
  ],
  liveUrl: 'https://rosternex.vercel.app/',
  githubUrl: 'https://github.com/abhayhirapura/RosterNex',
  accent: 'violet',
  implemented: [
    'Constraint-aware scheduling engine with staffing, skills, availability, leave and capacity rules',
    'Company, pod, brand, process and employee roster views',
    'Conflict center with severity, explanations and backup recommendations',
    'Draft, review, approval and publication workflow with version history and audit log',
    'Role-based access for operations managers, pod leads and employees',
    'CSV export, holidays, weekend shading and interactive roster editing',
  ],
  planned: [],
  problem:
    'Operations teams need rosters that respect staffing rules, employee availability, skills, leave, capacity and shift constraints without hiding uncovered work or forcing manual spreadsheet reconciliation.',
  solution:
    'RosterNex separates calendar expansion, eligibility, assignment, validation and repair recommendations so teams can generate a roster, understand every conflict and publish an auditable schedule.',
  architecture: [
    'React and TypeScript client with TanStack Query, React Router and Tailwind CSS',
    'Express and TypeScript API with server-side validation and JWT authentication',
    'MongoDB with Mongoose models for employees, pods, rules, rosters, conflicts and audit history',
    'Deterministic scheduling engine with independent validation and backup ranking',
    'Playwright, Vitest and Supertest coverage across UI, API and scheduling logic',
  ],
  contribution:
    'Built the full-stack scheduling product, including the constraint-aware engine, API boundaries, dashboards, role-based access, conflict workflows, persistence and deployment setup.',
  challenges: [
    'Keeping scheduling decisions explainable when multiple constraints compete',
    'Separating generated recommendations from human approvals and exception repairs',
    'Maintaining roster integrity through review, publication, reopening and version history',
  ],
  limitations: [
    'Scheduling quality depends on accurate operating rules, employee availability and staffing inputs',
    'The free hosting tier can introduce a cold-start delay after inactivity',
  ],
  future: [
    'More targeted repair scenarios for availability and preference exceptions',
    'Expanded browser coverage for leave requests through publication',
  ],
  statusNote: 'Live application and public repository are available and were checked.',
};

const VIVAMATE = defaultProjects.find((project) => project.slug === 'vivamate-ai');

export async function migrateProjects() {
  if (!VIVAMATE) return { rosterUpdated: 0, vivaCreated: 0, vivaUpdated: 0 };

  const roster = await Project.findOne({
    $or: [
      { slug: 'rosternex' },
      { slug: 'vivamate-ai', name: /^RosterNex$/i },
      { name: /^RosterNex$/i },
    ],
  });

  let rosterUpdated = 0;
  if (roster) {
    const conflictingSlug = await Project.exists({ slug: 'rosternex', _id: { $ne: roster._id } });
    if (!conflictingSlug || roster.slug === 'rosternex') {
      const result = await Project.updateOne({ _id: roster._id }, { $set: ROSTERNEX_METADATA });
      rosterUpdated = result.modifiedCount;
    }
  }

  const existingViva = await Project.findOne({
    $or: [{ slug: 'vivamate-ai' }, { name: /^VivaMate AI$/i }],
  });
  if (!existingViva) {
    await Project.create({
      ...VIVAMATE,
      order: Math.max(5, Number(VIVAMATE.order) || 5),
      published: true,
      featured: false,
    });
    return { rosterUpdated, vivaCreated: 1, vivaUpdated: 0 };
  }

  const vivaResult = await Project.updateOne(
    { _id: existingViva._id },
    {
      $set: {
        slug: 'vivamate-ai',
        name: VIVAMATE.name,
        category: VIVAMATE.category,
        status: VIVAMATE.status,
        year: VIVAMATE.year,
        tagline: VIVAMATE.tagline,
        description: VIVAMATE.description,
        longDescription: VIVAMATE.longDescription,
        tech: VIVAMATE.tech,
        liveUrl: VIVAMATE.liveUrl,
        githubUrl: VIVAMATE.githubUrl,
        accent: VIVAMATE.accent,
        implemented: VIVAMATE.implemented,
        planned: VIVAMATE.planned,
        problem: VIVAMATE.problem,
        solution: VIVAMATE.solution,
        architecture: VIVAMATE.architecture,
        contribution: VIVAMATE.contribution,
        challenges: VIVAMATE.challenges,
        limitations: VIVAMATE.limitations,
        future: VIVAMATE.future,
        statusNote: VIVAMATE.statusNote,
        published: true,
      },
    },
  );

  return { rosterUpdated, vivaCreated: 0, vivaUpdated: vivaResult.modifiedCount };
}
