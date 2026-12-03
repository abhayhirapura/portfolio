import { Admin } from '../models/Admin.js';
import { Message } from '../models/Message.js';
import { Project } from '../models/Project.js';
import { AnalyticsEvent } from '../models/AnalyticsEvent.js';
import { getPublicContent, saveContent } from '../services/content.js';
import { sendContactNotification, sendReply } from '../services/email.js';
import { saveUpload } from '../services/storage.js';
import { clearAuthCookie, setAuthCookie, signToken } from '../middleware/auth.js';
import { asyncHandler, ApiError, sanitizeText } from '../utils/helpers.js';

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.validated;
  const admin = await Admin.findOne({ email: email.toLowerCase() }).select('+passwordHash');

  if (!admin) throw new ApiError(401, 'Invalid email or password.', 'INVALID_CREDENTIALS');

  if (admin.lockedUntil && admin.lockedUntil.getTime() > Date.now()) {
    throw new ApiError(423, 'Account temporarily locked after repeated failed attempts.', 'ACCOUNT_LOCKED');
  }

  const valid = await admin.verifyPassword(password);
  if (!valid) {
    admin.failedAttempts += 1;
    if (admin.failedAttempts >= 5) {
      admin.lockedUntil = new Date(Date.now() + 15 * 60 * 1000);
      admin.failedAttempts = 0;
    }
    await admin.save();
    throw new ApiError(401, 'Invalid email or password.', 'INVALID_CREDENTIALS');
  }

  admin.failedAttempts = 0;
  admin.lockedUntil = null;
  admin.lastLoginAt = new Date();
  await admin.save();

  setAuthCookie(res, signToken(admin));
  res.json({ admin: admin.toSafeJSON() });
});

export const logout = asyncHandler(async (req, res) => {
  clearAuthCookie(res);
  res.json({ ok: true });
});

export const me = asyncHandler(async (req, res) => {
  res.json({
    admin: {
      id: req.admin._id.toString(),
      email: req.admin.email,
      name: req.admin.name,
      role: req.admin.role,
      lastLoginAt: req.admin.lastLoginAt,
    },
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.validated;
  const admin = await Admin.findById(req.admin._id).select('+passwordHash');
  if (!admin) throw new ApiError(404, 'Admin account not found.', 'NOT_FOUND');

  const valid = await admin.verifyPassword(currentPassword);
  if (!valid) throw new ApiError(401, 'Current password is incorrect.', 'INVALID_PASSWORD');

  admin.passwordHash = await Admin.hashPassword(newPassword);
  admin.tokenVersion += 1;
  admin.failedAttempts = 0;
  admin.lockedUntil = null;
  await admin.save();

  setAuthCookie(res, signToken(admin));
  res.json({ ok: true });
});

export const listMessages = asyncHandler(async (req, res) => {
  const { status = 'all', q = '' } = req.query;
  const filter = {};
  if (status === 'unread') filter.read = false;
  if (status === 'archived') filter.archived = true;
  if (status === 'all') filter.archived = false;

  if (q && String(q).trim()) {
    const safe = escapeRegex(sanitizeText(String(q)).slice(0, 80));
    const regex = new RegExp(safe, 'i');
    filter.$or = [{ subject: regex }, { message: regex }, { fullName: regex }, { email: regex }];
  }

  const messages = await Message.find(filter).sort({ createdAt: -1 }).limit(200);
  res.json({ messages: messages.map((message) => message.toAdminJSON()) });
});

export const updateMessage = asyncHandler(async (req, res) => {
  const patch = req.validated;
  const message = await Message.findByIdAndUpdate(req.params.id, patch, { new: true });
  if (!message) throw new ApiError(404, 'Message not found.', 'NOT_FOUND');
  res.json({ message: message.toAdminJSON() });
});

export const deleteMessage = asyncHandler(async (req, res) => {
  const message = await Message.findByIdAndDelete(req.params.id);
  if (!message) throw new ApiError(404, 'Message not found.', 'NOT_FOUND');
  res.json({ ok: true });
});

export const replyToMessage = asyncHandler(async (req, res) => {
  const message = await Message.findById(req.params.id);
  if (!message) throw new ApiError(404, 'Message not found.', 'NOT_FOUND');

  const result = await sendReply({
    to: message.email,
    subject: `Re: ${message.subject}`,
    body: req.validated.body,
  });

  message.replies.push({
    body: req.validated.body,
    provider: result.provider || null,
    status: result.status === 'sent' ? 'sent' : 'failed',
  });
  await message.save();

  if (result.status !== 'sent') {
    throw new ApiError(502, result.error || 'Reply could not be delivered.', 'REPLY_FAILED');
  }
  res.json({ ok: true });
});

export const retryNotification = asyncHandler(async (req, res) => {
  const message = await Message.findById(req.params.id);
  if (!message) throw new ApiError(404, 'Message not found.', 'NOT_FOUND');

  const result = await sendContactNotification(message);
  message.notification = {
    status: result.status,
    provider: result.provider,
    error: result.error || null,
    attempts: (message.notification?.attempts || 0) + 1,
    lastAttemptAt: new Date(),
  };
  await message.save();

  res.json({ notification: message.notification });
});

export const listProjects = asyncHandler(async (req, res) => {
  const projects = await Project.find().sort({ order: 1 });
  res.json({ projects });
});

function slugify(value) {
  return String(value).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);
}

export const createProject = asyncHandler(async (req, res) => {
  const payload = { ...req.validated };
  const slug = slugify(payload.slug || payload.name);
  if (!slug) throw new ApiError(422, 'Project name must contain letters or numbers.', 'INVALID_SLUG');
  if (await Project.exists({ slug })) throw new ApiError(409, 'A project with this slug already exists.', 'SLUG_EXISTS');

  const project = await Project.create({
    ...payload,
    slug,
    accent: payload.accent || 'amber',
    screenshot: null,
    longDescription: payload.longDescription || payload.description,
  });
  res.status(201).json({ project });
});

export const updateProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) throw new ApiError(404, 'Project not found.', 'NOT_FOUND');

  if (req.validated.slug && req.validated.slug !== project.slug) {
    const conflict = await Project.exists({ slug: req.validated.slug, _id: { $ne: project._id } });
    if (conflict) throw new ApiError(409, 'A project with this slug already exists.', 'SLUG_EXISTS');
  }

  Object.entries(req.validated).forEach(([key, value]) => {
    if (value !== undefined) project[key] = value;
  });
  await project.save();
  res.json({ project });
});

export const deleteProject = asyncHandler(async (req, res) => {
  const project = await Project.findByIdAndDelete(req.params.id);
  if (!project) throw new ApiError(404, 'Project not found.', 'NOT_FOUND');
  res.json({ ok: true, id: project._id.toString() });
});

export const uploadProjectImage = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'No image uploaded.', 'NO_FILE');
  const project = await Project.findById(req.params.id);
  if (!project) throw new ApiError(404, 'Project not found.', 'NOT_FOUND');

  const saved = await saveUpload(req.file, 'projects');
  project.screenshot = saved.url;
  await project.save();
  res.json({ url: saved.url, project });
});

export const getContent = asyncHandler(async (req, res) => {
  const content = await getPublicContent();
  res.json({ content });
});

export const updateContent = asyncHandler(async (req, res) => {
  const content = await saveContent(req.validated);
  res.json({ content });
});

export const uploadResume = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'No PDF uploaded.', 'NO_FILE');
  if (req.file.mimetype !== 'application/pdf') {
    throw new ApiError(415, 'Resume must be a PDF.', 'UNSUPPORTED_TYPE');
  }
  const saved = await saveUpload(req.file, 'resume');
  await saveContent({ personal: { resumeUrl: saved.url } });
  res.json({ url: saved.url, size: saved.size });
});

export const getAnalytics = asyncHandler(async (req, res) => {
  const since = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);

  const [pageViews, projectViews, resumeDownloads, messages, unread, breakdown, popularProjects, trend] =
    await Promise.all([
      AnalyticsEvent.countDocuments({ type: 'page_view' }),
      AnalyticsEvent.countDocuments({ type: 'project_view' }),
      AnalyticsEvent.countDocuments({ type: 'resume_download' }),
      Message.countDocuments(),
      Message.countDocuments({ read: false, archived: false }),
      AnalyticsEvent.aggregate([{ $group: { _id: '$type', count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
      AnalyticsEvent.aggregate([
        { $match: { type: 'project_view', label: { $nin: ['', null] } } },
        { $group: { _id: '$label', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 5 },
      ]),
      AnalyticsEvent.aggregate([
        { $match: { createdAt: { $gte: since } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
    ]);

  res.json({
    totals: { pageViews, projectViews, resumeDownloads, messages, unread },
    breakdown,
    popularProjects,
    trend,
    generatedAt: new Date().toISOString(),
  });
});
