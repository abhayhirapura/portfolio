import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    status: { type: String, enum: ['Live', 'In Development', 'Completed', 'Archived'], default: 'In Development' },
    year: { type: String, default: '' },
    tagline: { type: String, default: '' },
    description: { type: String, default: '' },
    longDescription: { type: String, default: '' },
    tech: [{ type: String }],
    accent: { type: String, default: 'amber' },
    liveUrl: { type: String, default: null },
    githubUrl: { type: String, default: null },
    screenshot: { type: String, default: null },
    order: { type: Number, default: 0, index: true },
    featured: { type: Boolean, default: false, index: true },
    implemented: [{ type: String }],
    planned: [{ type: String }],
    problem: { type: String, default: '' },
    solution: { type: String, default: '' },
    architecture: [{ type: String }],
    contribution: { type: String, default: '' },
    challenges: [{ type: String }],
    limitations: [{ type: String }],
    future: [{ type: String }],
    statusNote: { type: String, default: '' },
    published: { type: Boolean, default: true, index: true },
  },
  { timestamps: true },
);

projectSchema.index({ order: 1, published: 1 });

export const Project = mongoose.models.Project || mongoose.model('Project', projectSchema);
