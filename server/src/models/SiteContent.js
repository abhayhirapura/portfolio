import mongoose from 'mongoose';

const siteContentSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: 'main', index: true },
    content: { type: mongoose.Schema.Types.Mixed, required: true },
    version: { type: Number, default: 1 },
  },
  { timestamps: true, minimize: false },
);

export const SiteContent = mongoose.models.SiteContent || mongoose.model('SiteContent', siteContentSchema);
