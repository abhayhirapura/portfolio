import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    status: { type: String, enum: ['pending', 'sent', 'failed', 'skipped'], default: 'pending' },
    provider: { type: String, default: null },
    error: { type: String, default: null },
    attempts: { type: Number, default: 0 },
    lastAttemptAt: { type: Date, default: null },
  },
  { _id: false },
);

const messageSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 200 },
    subject: { type: String, required: true, trim: true, maxlength: 200 },
    message: { type: String, required: true, trim: true, maxlength: 4000 },
    company: { type: String, trim: true, maxlength: 160, default: '' },
    reason: { type: String, trim: true, maxlength: 120, default: '' },
    read: { type: Boolean, default: false, index: true },
    archived: { type: Boolean, default: false, index: true },
    fingerprint: { type: String, index: true, select: false },
    deviceCategory: { type: String, enum: ['desktop', 'tablet', 'mobile', 'unknown'], default: 'unknown' },
    notification: { type: notificationSchema, default: () => ({}) },
    replies: [
      {
        body: { type: String, maxlength: 4000 },
        sentAt: { type: Date, default: Date.now },
        provider: { type: String, default: null },
        status: { type: String, enum: ['sent', 'failed'], default: 'sent' },
      },
    ],
  },
  { timestamps: true },
);

messageSchema.index({ createdAt: -1 });
messageSchema.index({ subject: 'text', message: 'text', fullName: 'text', email: 'text' });

messageSchema.methods.toAdminJSON = function toAdminJSON() {
  return {
    _id: this._id.toString(),
    fullName: this.fullName,
    email: this.email,
    subject: this.subject,
    message: this.message,
    company: this.company,
    reason: this.reason,
    read: this.read,
    archived: this.archived,
    notification: this.notification,
    replies: this.replies,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

export const Message = mongoose.models.Message || mongoose.model('Message', messageSchema);
