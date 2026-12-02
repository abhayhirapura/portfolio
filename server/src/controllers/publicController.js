import { getPublicContent } from '../services/content.js';
import { asyncHandler } from '../utils/helpers.js';

export const getPortfolio = asyncHandler(async (req, res) => {
  const content = await getPublicContent();
  res.set('Cache-Control', 'no-store');
  res.json({ content });
});
