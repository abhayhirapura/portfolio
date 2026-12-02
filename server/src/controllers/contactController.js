import { createHash } from 'node:crypto';
import { Message } from '../models/Message.js';
import { sendContactNotification } from '../services/email.js';
import { asyncHandler, deviceCategory, sanitizeText } from '../utils/helpers.js';
import { logger } from '../utils/logger.js';

function fingerprint(payload) {
  return createHash('sha256')
    .update(`${payload.email.toLowerCase()}|${payload.subject.toLowerCase()}|${payload.message.toLowerCase()}`)
    .digest('hex');
}

export const createMessage = asyncHandler(async (req, res) => {
  const payload = req.validated;

  // Honeypot: silently accept without storing so bots do not learn.
  if (payload.website) {
    return res.status(202).json({ ok: true });
  }

  const normalized = {
    fullName: sanitizeText(payload.fullName),
    email: sanitizeText(payload.email).toLowerCase(),
    subject: sanitizeText(payload.subject),
    message: sanitizeText(payload.message),
    company: sanitizeText(payload.company || ''),
    reason: sanitizeText(payload.reason || ''),
  };

  const fp = fingerprint(normalized);
  const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);
  const duplicate = await Message.findOne({ fingerprint: fp, createdAt: { $gte: tenMinutesAgo } }).lean();
  if (duplicate) {
    return res.status(409).json({
      message: 'This message was already received moments ago. Please wait before sending it again.',
      code: 'DUPLICATE_MESSAGE',
    });
  }

  const doc = await Message.create({
    ...normalized,
    fingerprint: fp,
    deviceCategory: deviceCategory(req.get('user-agent') || ''),
    notification: { status: 'pending', attempts: 0 },
  });

  let notification;
  try {
    notification = await sendContactNotification(normalized);
  } catch (error) {
    logger.warn('Notification service threw unexpectedly', { message: error.message });
    notification = { status: 'failed', provider: null, error: 'Notification service error' };
  }

  doc.notification = {
    status: notification.status,
    provider: notification.provider,
    error: notification.error || null,
    attempts: 1,
    lastAttemptAt: new Date(),
  };
  await doc.save();

  res.status(201).json({
    ok: true,
    id: doc._id.toString(),
    notification: { status: doc.notification.status },
  });
});
