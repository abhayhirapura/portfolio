import { getPublicContent } from '../services/content.js';
import { askPortfolio } from '../services/ai.js';
import { asyncHandler } from '../utils/helpers.js';

export const ask = asyncHandler(async (req, res) => {
  const { question } = req.validated;
  const content = await getPublicContent();
  const answer = await askPortfolio(question, content);
  res.json({
    answer,
    grounded: true,
    disclaimer: 'Answers are generated from public portfolio content and may omit details. Verify anything critical via the contact details.',
  });
});
