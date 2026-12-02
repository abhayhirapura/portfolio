import mongoose from 'mongoose';

const TYPES = [
  'page_view',
  'project_view',
  'project_click',
  'resume_view',
  'resume_download',
  'contact_submitted',
  'recruiter_mode',
];

const analyticsEventSchema = new mongoose.Schema(
  {
    type: { type: String, required: true, enum: TYPES, index: true },
    label: { type: String, maxlength: 120, default: '' },
    path: { type: String, maxlength: 240, default: '/' },
    deviceCategory: { type: String, enum: ['desktop', 'tablet', 'mobile', 'unknown'], default: 'unknown' },
    createdAt: { type: Date, default: Date.now, expires: '400d' },
  },
  { versionKey: false },
);

analyticsEventSchema.index({ createdAt: -1 });

export const AnalyticsEvent =
  mongoose.models.AnalyticsEvent || mongoose.model('AnalyticsEvent', analyticsEventSchema);

export const ANALYTICS_TYPES = TYPES;
