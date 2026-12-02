import { AnalyticsEvent } from '../models/AnalyticsEvent.js';
import { asyncHandler, deviceCategory } from '../utils/helpers.js';

export const trackEvent = asyncHandler(async (req, res) => {
  const payload = req.validated;
  await AnalyticsEvent.create({
    type: payload.type,
    label: payload.label,
    path: payload.path,
    deviceCategory: deviceCategory(req.get('user-agent') || ''),
  });
  res.status(202).json({ ok: true });
});
